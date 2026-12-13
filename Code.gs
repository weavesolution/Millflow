/**
 * Millflow — Google Sheet backend (Apps Script)
 * SETUP (one time):
 *  1. Create a new Google Sheet → Extensions → Apps Script → paste this whole file → Save.
 *  2. Run the function "setup" once (allow permissions). It creates the tabs and the first admin (admin / admin123).
 *  3. Deploy → New deployment → Web app → Execute as: Me, Who has access: Anyone → Deploy. Copy the URL.
 *  4. Paste the URL in core.js → SCRIPT_URL, bump the version, and push to GitHub.
 *  Change the admin password from the app (Admin → Users) after first login.
 * Each phone sends only new entries and receives only changed rows (one request per sync) to save quota.
 */
const SS = SpreadsheetApp.getActiveSpreadsheet();
const COLS = {
  Gate: ['id', 'ts', 'type', 'vehicle', 'party', 'driver', 'gene', 'bags', 'by', 'sv', 'del'],
  Weighbridge: ['id', 'billNo', 'ts', 'party', 'gene', 'bags', 'gross', 'tare', 'net', 'vehicle', 'driver', 'from', 'to', 'voucher', 'by', 'sv', 'del'],
  Godam: ['id', 'ts', 'dir', 'outType', 'vehicle', 'party', 'gene', 'bags', 'weight', 'remarks', 'by', 'sv', 'del'],
  Users: ['username', 'password', 'name', 'role', 'active', 'token'],
  Masters: ['type', 'value']
};
const KEY = { gate: 'Gate', weigh: 'Weighbridge', godam: 'Godam' };
const ACCESS = { gate: ['gate'], weigh: ['weigh'], godam: ['godam'], admin: ['gate', 'weigh', 'godam'] };
const MTYPE = { genes: 'gene', parties: 'party', places: 'place' };

function setup() {
  Object.keys(COLS).forEach(n => {
    const sh = SS.getSheetByName(n) || SS.insertSheet(n);
    if (sh.getLastRow() === 0) { sh.appendRow(COLS[n]); sh.setFrozenRows(1); sh.getRange(1, 1, 1, COLS[n].length).setFontWeight('bold'); }
  });
  const u = SS.getSheetByName('Users');
  if (u.getLastRow() === 1) u.appendRow(['admin', 'admin123', 'Mill Owner', 'admin', true, '']);
  const m = SS.getSheetByName('Masters');
  if (m.getLastRow() === 1) {
    ['Dhan (Paddy)', 'Chawal (Rice)', 'Kanki (Broken rice)', 'Bhusi (Husk)', 'Kodha (Bran)'].forEach(g => m.appendRow(['gene', g]));
  }
  SS.getSheetByName('Gate').getRange('B:B').setNumberFormat('dd/mm/yyyy hh:mm');
  SS.getSheetByName('Weighbridge').getRange('C:C').setNumberFormat('dd/mm/yyyy hh:mm');
  SS.getSheetByName('Godam').getRange('B:B').setNumberFormat('dd/mm/yyyy hh:mm');
}

function doPost(e) {
  let out;
  try { out = route(JSON.parse(e.postData.contents)); } catch (err) { out = { ok: false, error: String(err) }; }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}
function doGet() { return ContentService.createTextOutput('Millflow backend is running'); }

function route(req) {
  if (req.action === 'login') return login(req.u, req.p);
  const user = auth(req.token);
  if (!user) return { ok: false, error: 'auth' };
  if (req.action === 'sync') return sync(user, req);
  return { ok: false, error: 'unknown action' };
}

/* ---------- helpers ---------- */
function table(name) { const sh = SS.getSheetByName(name); const v = sh.getDataRange().getValues(); const h = v.shift(); return { sh, h, v }; }
function obj(h, r) { const o = {}; h.forEach((k, i) => { let x = r[i]; if (x instanceof Date) x = x.getTime(); o[k] = x; }); return o; }
function safe(v) { return (typeof v === 'string' && /^[=+\-@]/.test(v)) ? "'" + v : v; }
const isActive = a => !(a === false || String(a).toLowerCase() === 'false');

/* ---------- auth ---------- */
function login(u, p) {
  const { sh, h, v } = table('Users');
  for (let i = 0; i < v.length; i++) {
    const o = obj(h, v[i]);
    if (String(o.username).trim().toLowerCase() === String(u).trim().toLowerCase() && String(o.password) === String(p) && isActive(o.active)) {
      let t = o.token;
      if (!t) { t = Utilities.getUuid(); sh.getRange(i + 2, h.indexOf('token') + 1).setValue(t); }
      const user = { u: String(o.username).toLowerCase(), name: o.name, role: o.role };
      CacheService.getScriptCache().put('t_' + t, JSON.stringify(user), 3600);
      return { ok: true, token: t, user, masters: masters(), mv: mv() };
    }
  }
  return { ok: false, error: 'Wrong username or password' };
}
function auth(token) {
  if (!token) return null;
  const c = CacheService.getScriptCache(), hit = c.get('t_' + token);
  if (hit) return JSON.parse(hit);
  const { h, v } = table('Users');
  const r = v.map(x => obj(h, x)).find(o => o.token === token && isActive(o.active));
  if (!r) return null;
  const user = { u: String(r.username).toLowerCase(), name: r.name, role: r.role };
  c.put('t_' + token, JSON.stringify(user), 3600);
  return user;
}

/* ---------- sync: apply this phone's changes, return what changed since last sync ---------- */
function sync(user, req) {
  const lock = LockService.getScriptLock(); lock.waitLock(25000);
  try {
    const now = Date.now(), ids = {};
    (req.ops || []).forEach(op => apply(user, op, now, ids));
    const res = { ok: true, now, rows: {} };
    const since = Number(req.since || 0);
    (ACCESS[user.role] || []).forEach(k => {
      const { h, v } = table(KEY[k]);
      res.rows[k] = v.filter(r => Number(r[h.indexOf('sv')]) > since).map(r => obj(h, r));
    });
    if (Number(req.mv) !== mv()) { res.masters = masters(); res.mv = mv(); }
    if (user.role === 'admin') res.users = users();
    return res;
  } finally { lock.releaseLock(); }
}
function apply(user, op, now, ids) {
  const admin = user.role === 'admin';
  if (op.op === 'add') {
    const name = KEY[op.k]; if (!name || (!admin && ACCESS[user.role].indexOf(op.k) < 0)) return;
    const sh = SS.getSheetByName(name);
    if (!ids[name]) ids[name] = new Set(sh.getLastRow() > 1 ? sh.getRange(2, 1, sh.getLastRow() - 1, 1).getValues().map(r => String(r[0])) : []);
    const r = op.row; if (ids[name].has(String(r.id))) return; // already saved (retry)
    r.sv = now; r.del = ''; r.by = user.u;
    sh.appendRow(COLS[name].map(k => k === 'ts' ? new Date(Number(r.ts)) : safe(r[k] === undefined ? '' : r[k])));
    ids[name].add(String(r.id));
  } else if (op.op === 'del' && admin) {
    const { sh, h, v } = table(KEY[op.k]);
    const i = v.findIndex(r => String(r[0]) === String(op.id));
    if (i >= 0) { sh.getRange(i + 2, h.indexOf('sv') + 1, 1, 2).setValues([[now, 1]]); }
  } else if (op.op === 'masters' && admin) {
    const sh = SS.getSheetByName('Masters'), rows = [];
    Object.keys(MTYPE).forEach(k => (op.data[k] || []).forEach(v => rows.push([MTYPE[k], safe(v)])));
    if (sh.getLastRow() > 1) sh.getRange(2, 1, sh.getLastRow() - 1, 2).clearContent();
    if (rows.length) sh.getRange(2, 1, rows.length, 2).setValues(rows);
    PropertiesService.getScriptProperties().setProperty('mv', String(now));
  } else if (op.op === 'user' && admin) {
    const { sh, h, v } = table('Users'), r = op.row;
    const i = v.findIndex(x => String(x[0]).toLowerCase() === String(r.u).toLowerCase());
    if (i >= 0) {
      const old = obj(h, v[i]);
      const pwChanged = r.p && r.p !== String(old.password);
      sh.getRange(i + 2, 1, 1, 6).setValues([[old.username, r.p || old.password, r.name, r.role, r.active, (pwChanged || !r.active) ? '' : old.token]]);
      if (pwChanged || !r.active) CacheService.getScriptCache().remove('t_' + old.token); // logs that user out
    } else if (r.p) sh.appendRow([r.u, r.p, r.name, r.role, r.active !== false, '']);
  }
}
function mv() { return Number(PropertiesService.getScriptProperties().getProperty('mv') || 1); }
function masters() {
  const m = { genes: [], parties: [], places: [] }, back = { gene: 'genes', party: 'parties', place: 'places' };
  table('Masters').v.forEach(r => { const k = back[r[0]]; if (k && r[1] !== '') m[k].push(String(r[1])); });
  return m;
}
function users() { const { h, v } = table('Users'); return v.map(r => obj(h, r)).map(o => ({ u: String(o.username).toLowerCase(), name: o.name, role: o.role, active: isActive(o.active) })); }

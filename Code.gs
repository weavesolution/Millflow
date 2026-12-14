/**
 * Millflow v1.1 — Google Sheet backend (Apps Script)
 * SETUP (one time):
 *  1. Create a new Google Sheet → Extensions → Apps Script → paste this whole file → Save.
 *  2. Run the function "setup" once (allow permissions incl. Google Drive). It creates the tabs and the first admin (admin / admin123).
 *  3. Deploy → New deployment → Web app → Execute as: Me, Who has access: Anyone → Deploy. Copy the URL.
 *  4. Paste the URL in core.js → SCRIPT_URL, bump the version, and push to GitHub.
 *  After code changes: Deploy → Manage deployments → Edit → New version (URL stays the same).
 * Photos are saved in a Drive folder "Millflow Photos" (view-by-link so the app can show them).
 * Each phone sends only new entries and receives only changed rows (one request per sync) to save quota.
 */
const SS = SpreadsheetApp.getActiveSpreadsheet();
const COLS = {
  Gate: ['id', 'ts', 'type', 'vehicle', 'party', 'driver', 'gene', 'bags', 'by', 'cancel', 'sv'],
  Weighbridge: ['id', 'billNo', 'dir', 'ts', 'party', 'gene', 'bags', 'gross', 'tare', 'net', 'vehicle', 'driver', 'from', 'to', 'voucher', 'photos', 'by', 'cancel', 'sv'],
  Godam: ['id', 'ts', 'dir', 'outType', 'godam', 'stack', 'vehicle', 'party', 'gene', 'bags', 'weight', 'remarks', 'photos', 'by', 'cancel', 'sv'],
  Users: ['username', 'password', 'name', 'role', 'active', 'token'],
  Masters: ['type', 'value']
};
const KEY = { gate: 'Gate', weigh: 'Weighbridge', godam: 'Godam' };
const ACCESS = { gate: ['gate'], weigh: ['weigh'], godam: ['godam'], admin: ['gate', 'weigh', 'godam'] };

function setup() {
  Object.keys(COLS).forEach(n => {
    const sh = SS.getSheetByName(n) || SS.insertSheet(n);
    if (sh.getLastRow() === 0) sh.appendRow(COLS[n]);
    else { // add any new columns from a newer version at the end
      const h = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0];
      COLS[n].filter(c => h.indexOf(c) < 0).forEach(c => sh.getRange(1, sh.getLastColumn() + 1).setValue(c));
    }
    sh.setFrozenRows(1); sh.getRange(1, 1, 1, sh.getLastColumn()).setFontWeight('bold');
  });
  const u = SS.getSheetByName('Users');
  if (u.getLastRow() === 1) u.appendRow(['admin', 'admin123', 'Mill Owner', 'admin', true, '']);
  const m = SS.getSheetByName('Masters');
  if (m.getLastRow() === 1) ['Dhan (Paddy)', 'Chawal (Rice)', 'Kanki (Broken rice)', 'Bhusi (Husk)', 'Kodha (Bran)'].forEach(g => m.appendRow(['gene', g]));
  folder();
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
  if (req.action === 'photo') return photo(req);
  return { ok: false, error: 'unknown action' };
}

/* ---------- helpers ---------- */
function table(name) { const sh = SS.getSheetByName(name); const v = sh.getDataRange().getValues(); const h = v.shift(); return { sh, h, v }; }
function obj(h, r) { const o = {}; h.forEach((k, i) => { let x = r[i]; if (x instanceof Date) x = x.getTime(); o[k] = x; }); return o; }
function safe(v) { return (typeof v === 'string' && /^[=+\-@]/.test(v)) ? "'" + v : v; }
const isActive = a => !(a === false || String(a).toLowerCase() === 'false');
function folder() {
  const p = PropertiesService.getScriptProperties(), id = p.getProperty('folder');
  if (id) { try { return DriveApp.getFolderById(id); } catch (e) {} }
  const f = DriveApp.createFolder('Millflow Photos'); p.setProperty('folder', f.getId()); return f;
}

/* ---------- auth ---------- */
function login(u, p) {
  const { sh, h, v } = table('Users');
  for (let i = 0; i < v.length; i++) {
    const o = obj(h, v[i]);
    if (String(o.username).trim().toLowerCase() === String(u).trim().toLowerCase() && String(o.password) === String(p) && isActive(o.active)) {
      let tk = o.token;
      if (!tk) { tk = Utilities.getUuid(); sh.getRange(i + 2, h.indexOf('token') + 1).setValue(tk); }
      const user = { u: String(o.username).toLowerCase(), name: o.name, role: o.role };
      CacheService.getScriptCache().put('t_' + tk, JSON.stringify(user), 3600);
      return { ok: true, token: tk, user, masters: masters(), mv: mv() };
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

/* ---------- photo upload → Drive ---------- */
function photo(req) {
  const blob = Utilities.newBlob(Utilities.base64Decode(req.data), 'image/jpeg', String(req.name || 'photo.jpg'));
  const f = folder().createFile(blob);
  try { f.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW); } catch (e) {}
  return { ok: true, id: f.getId() };
}

/* ---------- sync: apply this phone's changes, return what changed since last sync ---------- */
function sync(user, req) {
  const lock = LockService.getScriptLock(); lock.waitLock(25000);
  try {
    const now = Date.now(), cache = {};
    (req.ops || []).forEach(op => apply(user, op, now, cache));
    const res = { ok: true, now, rows: {} }, since = Number(req.since || 0);
    (ACCESS[user.role] || []).forEach(k => {
      const { h, v } = table(KEY[k]), si = h.indexOf('sv');
      res.rows[k] = v.filter(r => Number(r[si]) > since).map(r => obj(h, r));
    });
    if (Number(req.mv) !== mv()) { res.masters = masters(); res.mv = mv(); }
    if (user.role === 'admin') res.users = users();
    return res;
  } finally { lock.releaseLock(); }
}
function apply(user, op, now, cache) {
  const admin = user.role === 'admin', allowed = k => admin || (ACCESS[user.role] || []).indexOf(k) >= 0;
  if (op.op === 'add') {
    const name = KEY[op.k]; if (!name || !allowed(op.k)) return;
    const sh = SS.getSheetByName(name);
    if (!cache[name]) {
      const h = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0];
      cache[name] = { h, ids: new Set(sh.getLastRow() > 1 ? sh.getRange(2, h.indexOf('id') + 1, sh.getLastRow() - 1, 1).getValues().map(r => String(r[0])) : []) };
    }
    const c = cache[name], r = op.row; if (c.ids.has(String(r.id))) return; // already saved (retry)
    r.sv = now; r.by = user.u; r.cancel = '';
    sh.appendRow(c.h.map(k => k === 'ts' ? new Date(Number(r.ts)) : safe(r[k] === undefined ? '' : r[k])));
    c.ids.add(String(r.id));
  } else if (op.op === 'cancel' && allowed(op.k)) {
    const { sh, h, v } = table(KEY[op.k]), id = h.indexOf('id');
    const i = v.findIndex(r => String(r[id]) === String(op.id));
    if (i >= 0 && !v[i][h.indexOf('cancel')]) {
      sh.getRange(i + 2, h.indexOf('cancel') + 1).setValue(safe(String(op.text || 'Cancelled')));
      sh.getRange(i + 2, h.indexOf('sv') + 1).setValue(now);
    }
  } else if (op.op === 'masters' && admin) {
    const sh = SS.getSheetByName('Masters'), rows = [], d = op.data || {};
    (d.genes || []).forEach(x => rows.push(['gene', safe(x)]));
    (d.parties || []).forEach(x => rows.push(['party', safe(x)]));
    (d.places || []).forEach(x => rows.push(['place', safe(x)]));
    (d.godams || []).forEach(g => { rows.push(['godam', safe(g.name)]); (g.stacks || []).forEach(s => rows.push(['stack', g.name + '>>' + s])); });
    rows.push(['mill', JSON.stringify(d.mill || {})]);
    if (sh.getLastRow() > 1) sh.getRange(2, 1, sh.getLastRow() - 1, 2).clearContent();
    sh.getRange(2, 1, rows.length, 2).setValues(rows);
    PropertiesService.getScriptProperties().setProperty('mv', String(now));
  } else if (op.op === 'user' && admin) {
    const { sh, h, v } = table('Users'), r = op.row;
    const i = v.findIndex(x => String(x[0]).toLowerCase() === String(r.u).toLowerCase());
    if (i >= 0) {
      const old = obj(h, v[i]), pwChanged = r.p && r.p !== String(old.password);
      sh.getRange(i + 2, 1, 1, 6).setValues([[old.username, r.p || old.password, r.name, r.role, r.active, (pwChanged || !r.active) ? '' : old.token]]);
      if (pwChanged || !r.active) CacheService.getScriptCache().remove('t_' + old.token); // logs that user out
    } else if (r.p) sh.appendRow([r.u, r.p, r.name, r.role, r.active !== false, '']);
  }
}
function mv() { return Number(PropertiesService.getScriptProperties().getProperty('mv') || 1); }
function masters() {
  const m = { genes: [], parties: [], places: [], godams: [], mill: {} };
  table('Masters').v.forEach(r => {
    const tp = r[0], val = String(r[1]); if (val === '') return;
    if (tp === 'gene') m.genes.push(val); else if (tp === 'party') m.parties.push(val); else if (tp === 'place') m.places.push(val);
    else if (tp === 'godam') m.godams.push({ name: val, stacks: [] });
    else if (tp === 'stack') { const p = val.split('>>'), g = m.godams.find(x => x.name === p[0]); if (g) g.stacks.push(p[1]); }
    else if (tp === 'mill') { try { m.mill = JSON.parse(val); } catch (e) {} }
  });
  return m;
}
function users() { const { h, v } = table('Users'); return v.map(r => obj(h, r)).map(o => ({ u: String(o.username).toLowerCase(), name: o.name, role: o.role, active: isActive(o.active) })); }

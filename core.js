/* Millflow — shared core: styles, data, sync, menu. Designed & developed by Weave Solutions. */
(function () {
'use strict';
const VERSION = '1.0.0';
// After deploying Code.gs as a Web App, paste its URL here. Empty = prototype mode (data stays on this phone).
const SCRIPT_URL = '';

const DBK = 'millflow_db', SK = 'millflow_session', IK = 'millflow_install_x';
const ROLES = {
  gate:  { label: 'Gate Entry',     page: 'gate.html' },
  weigh: { label: 'Weighbridge',    page: 'weighbridge.html' },
  godam: { label: 'Godam Register', page: 'godam.html' },
  admin: { label: 'Admin',          page: 'admin.html' }
};

/* ---------- styles ---------- */
const CSS = `
:root{--g:#1f4d3a;--g2:#2d6a4f;--gold:#d9a441;--bg:#f6f3ea;--card:#fff;--ink:#1d2421;--mut:#6b7570;--line:#e7e1d3;--red:#b83227;--r:16px}
*{box-sizing:border-box;margin:0;padding:0}
html{-webkit-text-size-adjust:100%}
body{font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;background:var(--bg);color:var(--ink);-webkit-tap-highlight-color:transparent;min-height:100vh}
[hidden]{display:none!important}
a{color:var(--g)}
.top{position:sticky;top:0;z-index:5;background:var(--g);color:#fff;padding:10px 14px;padding-top:max(10px,env(safe-area-inset-top));display:flex;align-items:center;gap:12px;box-shadow:0 2px 10px rgba(0,0,0,.12)}
.top img{width:36px;height:36px;border-radius:10px}
.top h1{font-size:17px;font-weight:700;flex:1;line-height:1.15}
.top h1 small{display:block;font-weight:500;opacity:.7;font-size:12px}
.dot{width:9px;height:9px;border-radius:50%;background:#8fe3a5;flex:none}
.dot.off{background:var(--gold)}.dot.loc{background:#b9c2bd}
.ibtn{background:rgba(255,255,255,.12);border:0;color:#fff;width:38px;height:38px;border-radius:11px;font-size:20px;display:grid;place-items:center;text-decoration:none;cursor:pointer;flex:none}
main{max-width:760px;margin:0 auto;padding:14px 14px 100px}
.card{background:var(--card);border:1px solid var(--line);border-radius:var(--r);padding:16px;margin-bottom:14px;box-shadow:0 1px 2px rgba(0,0,0,.03)}
.card h2{font-size:15px;margin-bottom:6px;display:flex;justify-content:space-between;align-items:center;gap:8px}
.m{font-size:12.5px;color:var(--mut);font-weight:500}
label{display:block;font-size:12.5px;color:var(--mut);margin:12px 0 5px;font-weight:600}
input,select{width:100%;padding:12px;border:1px solid var(--line);border-radius:11px;font-size:16px;background:#fcfbf7;color:var(--ink);font-family:inherit;appearance:none;-webkit-appearance:none}
select{background-image:linear-gradient(45deg,transparent 50%,#6b7570 50%),linear-gradient(135deg,#6b7570 50%,transparent 50%);background-position:calc(100% - 18px) 52%,calc(100% - 13px) 52%;background-size:5px 5px;background-repeat:no-repeat;padding-right:32px}
input:focus,select:focus{outline:2px solid var(--gold);border-color:transparent;background:#fff}
input[readonly]{background:#f1eee5;color:var(--ink);font-weight:700}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:0 12px}
.grid3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:0 10px}
.seg{display:flex;background:#ece7da;border-radius:13px;padding:4px;gap:4px}
.seg button{flex:1;border:0;background:transparent;padding:11px 6px;border-radius:10px;font-size:15px;font-weight:650;color:var(--mut);cursor:pointer;font-family:inherit}
.seg button.on{background:var(--g);color:#fff;box-shadow:0 1px 4px rgba(0,0,0,.15)}
.seg.alt button.on{background:var(--gold);color:#1d2421}
.seg.sm button{font-size:13.5px;padding:9px 4px}
.btn{display:block;width:100%;padding:14px;border:0;border-radius:13px;background:var(--g);color:#fff;font-size:16px;font-weight:700;margin-top:18px;cursor:pointer;font-family:inherit}
.btn:active{transform:scale(.99);opacity:.9}
.btn.ghost{background:transparent;color:var(--g);border:1.5px solid var(--g)}
.btn.red{background:transparent;color:var(--red);border:1.5px solid #e6b7b2}
.btn.sm{display:inline-block;width:auto;padding:9px 14px;font-size:14px;margin:0}
.now{margin-top:14px;font-size:13px;color:var(--mut);display:flex;align-items:center;gap:6px}
.big{font-size:13px;color:var(--mut);display:flex;justify-content:space-between;align-items:center;background:#f1eee5;border-radius:11px;padding:10px 12px;margin-top:14px}
.big b{font-size:20px;color:var(--g)}
.list .it{display:flex;justify-content:space-between;gap:10px;padding:11px 0;border-top:1px solid var(--line)}
.list .it:first-child{border-top:0}
.it b{font-size:15px}.it .r{text-align:right;flex:none}
.tag{display:inline-block;font-size:11px;font-weight:700;padding:3px 9px;border-radius:20px;background:#e3f0e7;color:var(--g)}
.tag.out{background:#fbefd6;color:#8a5a00}.tag.wip{background:#e8e6f6;color:#4b3f9a}.tag.grey{background:#eee;color:#666}
.empty{color:var(--mut);font-size:14px;padding:14px 0;text-align:center}
.chips{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}
.chip{background:#f1eee5;border:1px solid var(--line);border-radius:20px;padding:7px 12px;font-size:13.5px;display:inline-flex;align-items:center;gap:8px;cursor:pointer;font-family:inherit;color:var(--ink)}
.chip.go{background:#fff7e6;border-color:#f0d49b}
.chip x{color:var(--red);font-weight:700;font-style:normal}
.row{display:flex;gap:8px;align-items:center}.row input{flex:1}
.tiles{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}
@media(min-width:620px){.tiles{grid-template-columns:repeat(4,1fr)}}
.tile{background:#fff;border:1px solid var(--line);border-radius:14px;padding:12px 14px}
.tile b{font-size:22px;display:block;color:var(--g)}.tile span{font-size:12px;color:var(--mut);font-weight:600}
.tbl{overflow:auto;max-height:65vh;border:1px solid var(--line);border-radius:12px;margin-top:12px;background:#fff}
table{border-collapse:collapse;width:100%;font-size:13px;white-space:nowrap}
th,td{padding:9px 10px;border-bottom:1px solid var(--line);text-align:left}
th{position:sticky;top:0;background:#f1eee5;font-size:12px;color:var(--mut);z-index:1}
td.n,th.n{text-align:right}
tfoot td{font-weight:700;background:#faf8f2;position:sticky;bottom:0}
.del{border:0;background:none;color:var(--red);font-size:16px;cursor:pointer}
.toast{position:fixed;left:50%;bottom:22px;transform:translate(-50%,10px);background:#1d2421;color:#fff;padding:11px 18px;border-radius:24px;font-size:14px;opacity:0;transition:.25s;pointer-events:none;z-index:60;max-width:90vw;text-align:center}
.toast.show{opacity:1;transform:translate(-50%,0)}
.shade{position:fixed;inset:0;background:rgba(20,25,22,.4);z-index:30;opacity:0;pointer-events:none;transition:.2s}
.shade.open{opacity:1;pointer-events:auto}
.sheet{position:fixed;left:0;right:0;bottom:0;background:#fff;border-radius:22px 22px 0 0;padding:20px 18px calc(20px + env(safe-area-inset-bottom));max-width:560px;margin:0 auto;transform:translateY(105%);transition:.25s;z-index:31;max-height:88vh;overflow:auto}
.sheet.open{transform:none}
.sheet h3{font-size:13px;color:var(--mut);margin:18px 0 8px;text-transform:uppercase;letter-spacing:.06em}
.who{display:flex;gap:12px;align-items:center}.who img{width:46px;height:46px;border-radius:12px}
.about{text-align:center;padding:16px 0 4px;border-top:1px solid var(--line);margin-top:18px}
.wlogo{display:inline-block}.wlogo img{height:44px;max-width:200px;object-fit:contain;transition:filter .2s,transform .2s}
.wlogo:hover img,.wlogo:active img{filter:brightness(.78);transform:scale(1.03)}
.banner{background:var(--gold);color:#1d2421;padding:10px 14px;display:flex;justify-content:space-between;align-items:center;gap:10px;font-size:14px;font-weight:650}
.banner button{background:#1d2421;color:#fff;border:0;border-radius:9px;padding:8px 12px;font-weight:700;font-family:inherit}
.install{display:flex;align-items:center;gap:10px;background:#fff7e6;border-color:#f0d49b}
.install p{flex:1;font-size:14px}
.err{color:var(--red);font-size:13.5px;margin-top:10px;min-height:18px}
`;
document.head.insertAdjacentHTML('beforeend', '<style>' + CSS + '</style>');

/* ---------- helpers ---------- */
const $ = (s, el = document) => el.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = n => String(n).padStart(2, '0');
const dayKey = ts => { const d = new Date(+ts); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
const fmtT = ts => { const d = new Date(+ts); let h = d.getHours(); const ap = h < 12 ? 'AM' : 'PM'; h = h % 12 || 12; return h + ':' + pad(d.getMinutes()) + ' ' + ap; };
const fmtD = ts => { const d = new Date(+ts); return pad(d.getDate()) + '/' + pad(d.getMonth() + 1) + '/' + d.getFullYear(); };
const fmtDT = ts => fmtD(ts) + ' ' + fmtT(ts);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const num = v => { const n = parseFloat(v); return isNaN(n) ? 0 : n; };
const fmtN = (n, d = 0) => Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: d, minimumFractionDigits: d });
const vno = s => String(s || '').toUpperCase().replace(/\s+/g, ' ').trim();

let toastT;
function toast(msg) {
  let t = $('#mfToast');
  if (!t) { t = document.createElement('div'); t.id = 'mfToast'; t.className = 'toast'; document.body.appendChild(t); }
  t.textContent = msg; t.classList.add('show');
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2200);
}

/* ---------- local database ---------- */
function read() { try { const d = JSON.parse(localStorage.getItem(DBK)); if (d && d.users) return d; } catch (e) {} return null; }
function save() { try { localStorage.setItem(DBK, JSON.stringify(db)); } catch (e) { toast('Phone storage is full'); } }
let db = read();
if (!db) { db = seed(); save(); }

function seed() {
  const masters = {
    genes: ['Dhan (Paddy)', 'Chawal (Rice)', 'Kanki (Broken rice)', 'Bhusi (Husk)', 'Kodha (Bran)'],
    parties: ['Shree Ram Traders', 'Agrawal Agro Foods', 'Mahamaya Rice Co.', 'Sahu Kisan Samiti', 'Durg Grain Mart'],
    places: ['Raipur', 'Durg', 'Dhamtari', 'Mahasamund', 'Bilaspur', 'Rajnandgaon', 'Mill (Self)']
  };
  const base = { masters, gate: [], weigh: [], godam: [], outbox: [], lastSync: 0, mv: 0,
    users: [{ u: 'admin', p: 'admin123', name: 'Mill Owner', role: 'admin', active: true }] };
  if (SCRIPT_URL) return base;
  base.users.push(
    { u: 'gate', p: 'gate123', name: 'Ramesh (Gate)', role: 'gate', active: true },
    { u: 'weigh', p: 'weigh123', name: 'Suresh (Kanta)', role: 'weigh', active: true },
    { u: 'godam', p: 'godam123', name: 'Accountant', role: 'godam', active: true });
  const now = Date.now(), H = 36e5, M = 6e4, G = masters.genes, P = masters.parties, PL = masters.places;
  const drivers = ['Rakesh Yadav', 'Sunil Verma', 'Manoj Sahu', 'Imran Khan', 'Dilip Patel'];
  const veh = ['CG04 AB 1234', 'CG07 CD 5521', 'CG06 EF 8890', 'CG04 GH 3321', 'CG10 JK 7766', 'CG04 LM 4410', 'CG05 NP 2208', 'CG04 QR 9015', 'CG08 ST 6672'];
  const trips = [[52, 1], [47, 1], [44, 0], [30, 1], [27, 1], [22, 0], [7, 1], [4, 0], [1.5, 1]];
  let bill = 1000, i = 0;
  for (const [ago, inward] of trips) {
    const t = now - ago * H, v = veh[i], p = P[i % 5], d = drivers[i % 5];
    const g = inward ? G[0] : G[1 + (i % 2)], bags = inward ? 320 + i * 15 : 220 + i * 10;
    const net = bags * (inward ? 40 : 50) + i * 17, tare = 8400 + i * 130, gross = tare + net, s = 'd' + i;
    if (inward) {
      base.gate.push({ id: s + 'a', ts: t, type: 'Aavak', vehicle: v, party: p, driver: d, gene: g, bags, by: 'gate' });
      base.weigh.push({ id: s + 'w', billNo: ++bill, ts: t + 20 * M, party: p, gene: g, bags, gross, tare, net, vehicle: v, driver: d, from: PL[i % 6], to: PL[6], voucher: 'WB' + (5200 + i), by: 'weigh' });
      base.godam.push({ id: s + 'g', ts: t + 55 * M, dir: 'In', outType: '', vehicle: v, party: p, gene: g, bags, weight: +(net / 100).toFixed(2), remarks: 'Stack ' + (1 + i % 3), by: 'godam' });
      if (ago > 2) base.gate.push({ id: s + 'b', ts: t + 90 * M, type: 'Jaavak', vehicle: v, party: p, driver: d, gene: g, bags: 0, by: 'gate' });
    } else {
      base.gate.push({ id: s + 'a', ts: t, type: 'Aavak', vehicle: v, party: p, driver: d, gene: g, bags: 0, by: 'gate' });
      base.godam.push({ id: s + 'g', ts: t + 40 * M, dir: 'Out', outType: 'Sale', vehicle: v, party: p, gene: g, bags, weight: +(net / 100).toFixed(2), remarks: '', by: 'godam' });
      base.weigh.push({ id: s + 'w', billNo: ++bill, ts: t + 60 * M, party: p, gene: g, bags, gross, tare, net, vehicle: v, driver: d, from: PL[6], to: PL[i % 6], voucher: 'WB' + (5200 + i), by: 'weigh' });
      base.gate.push({ id: s + 'b', ts: t + 80 * M, type: 'Jaavak', vehicle: v, party: p, driver: d, gene: g, bags, by: 'gate' });
    }
    i++;
  }
  // stock: opening rice/kanki + daily paddy consumption into WIP
  base.godam.push({ id: 'op1', ts: now - 70 * H, dir: 'In', outType: '', vehicle: '', party: 'Opening stock', gene: G[1], bags: 900, weight: 450, remarks: 'Opening', by: 'godam' });
  base.godam.push({ id: 'op2', ts: now - 70 * H, dir: 'In', outType: '', vehicle: '', party: 'Opening stock', gene: G[2], bags: 900, weight: 450, remarks: 'Opening', by: 'godam' });
  [50, 26, 3].forEach((ago, k) => base.godam.push({ id: 'c' + k, ts: now - ago * H, dir: 'Out', outType: 'Consumption', vehicle: '', party: '', gene: G[0], bags: 250, weight: 100, remarks: 'Milling', by: 'godam' }));
  ['gate', 'weigh', 'godam'].forEach(k => base[k].sort((a, b) => b.ts - a.ts));
  return base;
}

/* ---------- session ---------- */
const session = () => { try { return JSON.parse(localStorage.getItem(SK)); } catch (e) { return null; } };
const page = role => (ROLES[role] || ROLES.gate).page;

async function login(u, p) {
  u = String(u || '').trim().toLowerCase();
  if (!u || !p) throw new Error('Enter username and password');
  if (SCRIPT_URL) {
    const r = await post({ action: 'login', u, p });
    if (!r.ok) throw new Error(r.error || 'Login failed');
    if (db.lastUser && db.lastUser !== r.user.u) { db.gate = []; db.weigh = []; db.godam = []; db.users = []; db.lastSync = 0; }
    db.lastUser = r.user.u;
    if (r.masters) { db.masters = r.masters; db.mv = r.mv; }
    save();
    localStorage.setItem(SK, JSON.stringify(Object.assign({}, r.user, { token: r.token })));
    return r.user;
  }
  const x = db.users.find(x => x.u === u && x.p === p && x.active !== false);
  if (!x) throw new Error('Wrong username or password');
  localStorage.setItem(SK, JSON.stringify({ u: x.u, name: x.name, role: x.role, token: 'local' }));
  return x;
}
function logout() {
  if (db.outbox.length && !confirm(db.outbox.length + ' entries are not yet synced. Logout anyway? They will stay on this phone and sync after next login.')) return;
  localStorage.removeItem(SK); location.replace('index.html');
}

/* ---------- sync with Google Sheet (one call = push + pull, to save quota) ---------- */
let syncing = false, online = null, listeners = [];
const emit = () => listeners.forEach(f => { try { f(); } catch (e) { console.error(e); } });
async function post(body) {
  const r = await fetch(SCRIPT_URL, { method: 'POST', body: JSON.stringify(body) });
  return r.json();
}
async function sync(manual) {
  if (!SCRIPT_URL) { if (manual) toast('Prototype mode – sheet not connected'); return; }
  const s = session(); if (!s || syncing) return;
  syncing = true;
  try {
    const ops = db.outbox.slice();
    const r = await post({ action: 'sync', token: s.token, ops, since: db.lastSync || 0, mv: db.mv || 0 });
    if (!r.ok) { if (r.error === 'auth') { localStorage.removeItem(SK); location.replace('index.html'); } throw new Error(r.error); }
    db.outbox = db.outbox.slice(ops.length);
    if (r.masters) { db.masters = r.masters; db.mv = r.mv; }
    if (r.users) db.users = r.users;
    Object.keys(r.rows || {}).forEach(k => merge(k, r.rows[k]));
    db.lastSync = r.now; save(); online = true; emit();
    if (manual) toast('Synced');
  } catch (e) { online = false; if (manual) toast('Sync failed – will retry'); }
  syncing = false; setDot();
}
function merge(k, rows) {
  const arr = db[k];
  rows.forEach(r => {
    const i = arr.findIndex(x => String(x.id) === String(r.id));
    if (String(r.del) === '1') { if (i >= 0) arr.splice(i, 1); return; }
    if (i >= 0) arr[i] = r; else arr.push(r);
  });
  arr.sort((a, b) => b.ts - a.ts);
}
function setDot() {
  const d = $('#mfDot'); if (!d) return;
  d.className = 'dot' + (!SCRIPT_URL ? ' loc' : (online === false || db.outbox.length ? ' off' : ''));
  d.title = !SCRIPT_URL ? 'Prototype mode' : online === false ? 'Offline – ' + db.outbox.length + ' pending' : 'Synced';
}

/* ---------- data API ---------- */
function add(k, row) {
  const s = session();
  row.id = uid(); row.ts = row.ts || Date.now(); row.by = s ? s.u : '';
  db[k].unshift(row);
  if (SCRIPT_URL) db.outbox.push({ op: 'add', k, row });
  save(); emit(); setDot(); sync();
  return row;
}
function del(k, id) {
  const i = db[k].findIndex(r => r.id === id); if (i < 0) return;
  db[k].splice(i, 1);
  if (SCRIPT_URL) db.outbox.push({ op: 'del', k, id });
  save(); emit(); sync();
}
function setMasters(m) {
  db.masters = m;
  if (SCRIPT_URL) db.outbox.push({ op: 'masters', data: m });
  save(); emit(); sync();
}
function saveUser(u) {
  const i = db.users.findIndex(x => x.u === u.u);
  if (i >= 0) { const old = db.users[i]; db.users[i] = Object.assign({}, old, u, { p: u.p || old.p }); }
  else db.users.push(u);
  if (SCRIPT_URL) db.outbox.push({ op: 'user', row: { u: u.u, p: u.p || '', name: u.name, role: u.role, active: u.active !== false } });
  save(); emit(); sync();
}
function uniq(k, field, extra) {
  const seen = new Set(extra || []);
  db[k].forEach(r => { const v = r[field]; if (v) seen.add(v); });
  return [...seen];
}
function fill(id, arr) {
  let dl = document.getElementById(id);
  if (!dl) { dl = document.createElement('datalist'); dl.id = id; document.body.appendChild(dl); }
  dl.innerHTML = arr.map(v => '<option value="' + esc(v) + '">').join('');
}
function geneOptions(sel) {
  const cur = sel.value;
  sel.innerHTML = '<option value="">Select…</option>' + db.masters.genes.map(g => '<option>' + esc(g) + '</option>').join('');
  if (cur) sel.value = cur;
}
function stock() {
  const s = {};
  db.masters.genes.forEach(g => s[g] = { inB: 0, inQ: 0, saleB: 0, saleQ: 0, conB: 0, conQ: 0 });
  db.godam.forEach(r => {
    const x = s[r.gene] = s[r.gene] || { inB: 0, inQ: 0, saleB: 0, saleQ: 0, conB: 0, conQ: 0 };
    const b = num(r.bags), q = num(r.weight);
    if (r.dir === 'In') { x.inB += b; x.inQ += q; }
    else if (r.outType === 'Sale') { x.saleB += b; x.saleQ += q; }
    else { x.conB += b; x.conQ += q; }
  });
  Object.values(s).forEach(x => { x.stB = x.inB - x.saleB - x.conB; x.stQ = x.inQ - x.saleQ - x.conQ; });
  return s;
}
function inside() { // vehicles whose last gate entry is Aavak
  const last = {};
  db.gate.slice().sort((a, b) => a.ts - b.ts).forEach(r => last[vno(r.vehicle)] = r);
  return Object.values(last).filter(r => r.type === 'Aavak').sort((a, b) => b.ts - a.ts);
}
function seg(el, onChange) {
  const btns = [...el.querySelectorAll('button')];
  const set = v => { btns.forEach(b => b.classList.toggle('on', b.dataset.v === v)); el.dataset.v = v; };
  btns.forEach(b => b.addEventListener('click', () => { set(b.dataset.v); onChange && onChange(b.dataset.v); }));
  const on = btns.find(b => b.classList.contains('on')) || btns[0]; set(on.dataset.v);
  return { get: () => el.dataset.v, set };
}
function clock(el) { const f = () => el.textContent = fmtDT(Date.now()); f(); setInterval(f, 15000); }

/* ---------- PWA: service worker, install, update ---------- */
let deferred = null;
const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone;
const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
if ('serviceWorker' in navigator) window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; showInstall(); });
async function install() {
  if (deferred) { deferred.prompt(); await deferred.userChoice; deferred = null; $('#mfInstall') && $('#mfInstall').remove(); }
  else if (isIOS) toast('Tap Share ⬆ then "Add to Home Screen"');
  else toast('Use browser menu ⋮ → "Install app"');
}
function showInstall() {
  const main = $('main'); if (!main || !session() || standalone() || $('#mfInstall') || localStorage.getItem(IK)) return;
  if (!deferred && !isIOS) return;
  main.insertAdjacentHTML('afterbegin', '<div class="card install" id="mfInstall"><p><b>Install Millflow</b><br><span class="m">Open it like an app from your home screen</span></p><button class="btn sm" id="mfInsBtn">Install</button><button class="del" id="mfInsX" aria-label="Dismiss">✕</button></div>');
  $('#mfInsBtn').onclick = install;
  $('#mfInsX').onclick = () => { localStorage.setItem(IK, '1'); $('#mfInstall').remove(); };
}
async function checkUpdate(manual) {
  try {
    const m = await (await fetch('manifest.json?t=' + Date.now(), { cache: 'no-store' })).json();
    if (m.version && m.version !== VERSION) {
      if (!$('#mfUpd')) document.body.insertAdjacentHTML('afterbegin', '<div class="banner" id="mfUpd"><span>New version ' + esc(m.version) + ' is available</span><button id="mfUpdBtn">Upgrade now</button></div>');
      $('#mfUpdBtn').onclick = hardUpdate;
    } else if (manual) toast('You are on the latest version (' + VERSION + ')');
  } catch (e) { if (manual) toast('Offline – could not check'); }
}
async function hardUpdate() { // clears only app files, never your entries
  try {
    if (window.caches) for (const k of await caches.keys()) await caches.delete(k);
    if (navigator.serviceWorker) for (const r of await navigator.serviceWorker.getRegistrations()) await r.unregister();
  } catch (e) {}
  location.href = location.pathname + '?v=' + Date.now();
}

/* ---------- header + menu ---------- */
function init(role, onData) {
  const s = session();
  if (!s) { location.replace('index.html'); return null; }
  if (role !== s.role && s.role !== 'admin') { location.replace(page(s.role)); return null; }
  document.title = ROLES[role].label + ' · Millflow';
  const back = s.role === 'admin' && role !== 'admin';
  document.body.insertAdjacentHTML('afterbegin',
    '<header class="top">' + (back ? '<a class="ibtn" href="admin.html" aria-label="Back to admin">‹</a>' : '<img src="images/icon-192.png" alt="">') +
    '<h1>' + ROLES[role].label + '<small>Millflow · ' + esc(s.name) + '</small></h1><span class="dot" id="mfDot"></span>' +
    '<button class="ibtn" id="mfMenu" aria-label="Menu">☰</button></header>' +
    '<div class="shade" id="mfShade"></div><div class="sheet" id="mfSheet"></div>');
  $('#mfMenu').onclick = openMenu;
  $('#mfShade').onclick = closeMenu;
  if (onData) listeners.push(onData);
  setDot(); showInstall(); checkUpdate();
  sync(); setInterval(sync, 60000);
  window.addEventListener('online', () => sync());
  return s;
}
function closeMenu() { $('#mfSheet').classList.remove('open'); $('#mfShade').classList.remove('open'); }
function openMenu() {
  const s = session(), sh = $('#mfSheet');
  const status = !SCRIPT_URL ? 'Prototype mode – entries are saved on this phone only.'
    : (online === false ? 'Offline' : 'Connected') + ' · ' + (db.lastSync ? 'last sync ' + fmtT(db.lastSync) : 'not synced yet') + (db.outbox.length ? ' · ' + db.outbox.length + ' pending' : '');
  sh.innerHTML =
    '<div class="who"><img src="images/icon-192.png" alt=""><div><b>' + esc(s.name) + '</b><div class="m">@' + esc(s.u) + ' · ' + ROLES[s.role].label + '</div></div></div>' +
    '<h3>Data</h3><p class="m">' + status + '</p>' +
    (SCRIPT_URL ? '<button class="btn ghost" id="mfSync">Sync now</button>' : '') +
    '<h3>App</h3>' +
    (standalone() ? '' : '<button class="btn ghost" id="mfIns">Install Millflow on this phone</button>') +
    '<button class="btn ghost" id="mfUpdChk">Check for update</button>' +
    '<button class="btn red" id="mfOut">Logout</button>' +
    '<div class="about"><a class="wlogo" href="https://weavesolution.com/" target="_blank" rel="noopener"><img src="https://weavesolution.com/assets/logo.png" alt="Weave Solutions"></a>' +
    '<p class="m" style="margin-top:8px">Millflow v' + VERSION + ' · Designed &amp; developed by <a href="https://weavesolution.com/" target="_blank" rel="noopener">Weave Solutions</a></p></div>';
  $('#mfSync') && ($('#mfSync').onclick = () => { closeMenu(); sync(true); });
  $('#mfIns') && ($('#mfIns').onclick = () => { closeMenu(); install(); });
  $('#mfUpdChk').onclick = () => { closeMenu(); checkUpdate(true); };
  $('#mfOut').onclick = logout;
  sh.classList.add('open'); $('#mfShade').classList.add('open');
}

function resetDemo() { if (SCRIPT_URL) return; const s = seed(); Object.assign(db, s); save(); emit(); }

window.MF = {
  VERSION, ROLES, demo: !SCRIPT_URL, $, esc, dayKey, fmtD, fmtT, fmtDT, num, fmtN, vno, uid, toast,
  session, page, login, logout, init, sync, add, del, setMasters, saveUser, resetDemo,
  rows: k => db[k], masters: () => db.masters, users: () => db.users,
  uniq, fill, geneOptions, stock, inside, seg, clock, install
};
})();

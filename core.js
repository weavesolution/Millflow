/* Millflow — shared core: styles, language, data, photos, PDF slip, sync, menu. Designed & developed by Weave Solutions. */
(function () {
'use strict';
const VERSION = '1.2.0';
// After deploying Code.gs as a Web App, paste its URL here. Empty = prototype mode (data stays on this phone).
const SCRIPT_URL = '';

const DBK = 'millflow_db', SK = 'millflow_session', IK = 'millflow_install_x', LK = 'millflow_lang';
const ROLES = {
  gate:  { label: 'Gate Entry',     page: 'gate.html',        reg: 'gate' },
  weigh: { label: 'Weighbridge',    page: 'weighbridge.html', reg: 'weigh' },
  godam: { label: 'Godam Register', page: 'godam.html',       reg: 'godam' },
  admin: { label: 'Admin',          page: 'admin.html' }
};
const MILL = 'Mill (Self)';

/* ---------- styles ---------- */
const CSS = `
:root{--g:#1f4d3a;--g2:#2d6a4f;--gold:#d9a441;--bg:#f6f3ea;--card:#fff;--ink:#1d2421;--mut:#6b7570;--line:#e7e1d3;--red:#b83227;--r:16px}
*{box-sizing:border-box;margin:0;padding:0}
html{-webkit-text-size-adjust:100%}
body{font-family:system-ui,-apple-system,"Segoe UI",Roboto,"Noto Sans Devanagari",sans-serif;background:var(--bg);color:var(--ink);-webkit-tap-highlight-color:transparent;min-height:100vh}
[hidden]{display:none!important}
a{color:var(--g)}
.top{position:sticky;top:0;z-index:5;background:var(--g);color:#fff;padding:10px 14px;padding-top:max(10px,env(safe-area-inset-top));display:flex;align-items:center;gap:10px;box-shadow:0 2px 10px rgba(0,0,0,.12)}
.top img{width:36px;height:36px;border-radius:10px}
.top h1{font-size:17px;font-weight:700;flex:1;line-height:1.15}
.top h1 small{display:block;font-weight:500;opacity:.7;font-size:12px}
.dot{width:9px;height:9px;border-radius:50%;background:#8fe3a5;flex:none}
.dot.off{background:var(--gold)}.dot.loc{background:#b9c2bd}
.ibtn{background:rgba(255,255,255,.12);border:0;color:#fff;min-width:38px;height:38px;border-radius:11px;font-size:20px;display:grid;place-items:center;text-decoration:none;cursor:pointer;flex:none;padding:0 8px;font-family:inherit}
.ibtn.lang{font-size:14px;font-weight:700}
main{max-width:760px;margin:0 auto;padding:14px 14px 100px}
.card{background:var(--card);border:1px solid var(--line);border-radius:var(--r);padding:16px;margin-bottom:14px;box-shadow:0 1px 2px rgba(0,0,0,.03)}
.card h2,.sheet h2{font-size:15px;margin-bottom:6px;display:flex;justify-content:space-between;align-items:center;gap:8px}
.m{font-size:12.5px;color:var(--mut);font-weight:500}
label{display:block;font-size:12.5px;color:var(--mut);margin:12px 0 5px;font-weight:600}
input,select{width:100%;padding:12px;border:1px solid var(--line);border-radius:11px;font-size:16px;background:#fcfbf7;color:var(--ink);font-family:inherit;appearance:none;-webkit-appearance:none}
input[type=checkbox]{width:auto;appearance:auto;-webkit-appearance:auto}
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
.btn{display:block;width:100%;padding:14px;border:0;border-radius:13px;background:var(--g);color:#fff;font-size:16px;font-weight:700;margin-top:18px;cursor:pointer;font-family:inherit;text-align:center;text-decoration:none}
.btn:active{transform:scale(.99);opacity:.9}
.btn:disabled{opacity:.6}
.btn.ghost{background:transparent;color:var(--g);border:1.5px solid var(--g)}
.btn.gold{background:var(--gold);color:#1d2421}
.btn.red{background:transparent;color:var(--red);border:1.5px solid #e6b7b2}
.btn.sm{display:inline-block;width:auto;padding:9px 14px;font-size:14px;margin:0}
.btns{display:grid;grid-template-columns:1fr 1fr;gap:10px}.btns .btn{margin-top:12px}
.now{margin-top:14px;font-size:13px;color:var(--mut);display:flex;align-items:center;gap:6px}
.big{font-size:13px;color:var(--mut);display:flex;justify-content:space-between;align-items:center;background:#f1eee5;border-radius:11px;padding:10px 12px;margin-top:14px}
.big b{font-size:20px;color:var(--g)}
.list .it{display:flex;justify-content:space-between;gap:10px;padding:11px 0;border-top:1px solid var(--line);cursor:pointer}
.list .it:first-child{border-top:0}
.it b{font-size:15px}.it .r{text-align:right;flex:none}
.it.cx b,.it.cx .m{text-decoration:line-through;opacity:.55}
tr.cx td{text-decoration:line-through;color:#9aa19d}
tr[data-i]{cursor:pointer}tr[data-i]:hover td{background:#faf8f2}
.tag{display:inline-block;font-size:11px;font-weight:700;padding:3px 9px;border-radius:20px;background:#e3f0e7;color:var(--g);text-decoration:none!important}
.tag.out{background:#fbefd6;color:#8a5a00}.tag.wip{background:#e8e6f6;color:#4b3f9a}.tag.grey{background:#eee;color:#666}.tag.red{background:#fbe3e0;color:var(--red)}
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
.photos{display:flex;flex-wrap:wrap;gap:8px}
.ph{position:relative;width:74px;height:74px;border-radius:12px;overflow:hidden;background:#f1eee5;border:1px solid var(--line);flex:none}
.ph img{width:100%;height:100%;object-fit:cover;cursor:pointer}
.ph button{position:absolute;top:3px;right:3px;width:22px;height:22px;border-radius:50%;border:0;background:rgba(0,0,0,.55);color:#fff;font-size:12px;cursor:pointer}
.ph.add{display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:24px;color:var(--g);cursor:pointer;border-style:dashed;margin:0}
.ph.add span{font-size:10.5px;font-weight:600}
.kv{display:grid;grid-template-columns:auto 1fr;gap:7px 14px;font-size:14px;margin:12px 0}
.kv span{color:var(--mut);font-size:13px}
.cxbox{background:#fbe3e0;color:var(--red);border-radius:11px;padding:10px 12px;font-size:13.5px;font-weight:600;margin-top:8px}
.viewer{position:fixed;inset:0;background:rgba(0,0,0,.92);z-index:80;display:flex;align-items:center;justify-content:center}
.viewer img{max-width:100%;max-height:100%;object-fit:contain}
.viewer button{position:absolute;top:max(14px,env(safe-area-inset-top));right:14px;width:42px;height:42px;border-radius:50%;border:0;background:rgba(255,255,255,.18);color:#fff;font-size:20px}
.toast{position:fixed;left:50%;bottom:22px;transform:translate(-50%,10px);background:#1d2421;color:#fff;padding:11px 18px;border-radius:24px;font-size:14px;opacity:0;transition:.25s;pointer-events:none;z-index:90;max-width:90vw;text-align:center}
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
.sw{position:relative}
.sug{position:absolute;left:0;right:0;top:calc(100% + 4px);z-index:12;background:#fff;border:1px solid var(--line);border-radius:12px;box-shadow:0 10px 28px rgba(0,0,0,.14);max-height:270px;overflow:auto}
.sug button{display:flex;justify-content:space-between;align-items:center;gap:10px;width:100%;padding:11px 12px;border:0;border-top:1px solid var(--line);background:none;text-align:left;font-size:15px;font-family:inherit;color:var(--ink);cursor:pointer}
.sug button:first-child{border-top:0}.sug button:active{background:#f6f3ea}.sug b{font-weight:700}.sug small{color:var(--mut);font-size:12px;text-align:right}
.af{animation:af 1.4s}@keyframes af{0%,40%{background:#fff3d6;border-color:var(--gold)}}
.micbar{margin-bottom:14px}
.mic{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;padding:13px;border-radius:13px;border:1.5px dashed var(--gold);background:#fffaf0;color:#7a5200;font-size:15.5px;font-weight:700;font-family:inherit;cursor:pointer}
.mic .mi{font-size:20px}
.mic.on{background:var(--red);border:1.5px solid var(--red);color:#fff;animation:pulse 1.2s infinite}
@keyframes pulse{50%{box-shadow:0 0 0 7px rgba(184,50,39,.15)}}
.mt{margin-top:7px;font-size:12.5px;line-height:1.45}.mt i{color:var(--ink)}
.filled{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}.filled .tag{font-size:11.5px}
.err{color:var(--red);font-size:13.5px;margin-top:10px;min-height:18px}
`;
document.head.insertAdjacentHTML('beforeend', '<style>' + CSS + '</style>');

/* ---------- language (English / हिंदी) ---------- */
const HI = {
  'Gate Entry': 'गेट एंट्री', 'Weighbridge': 'धर्मकांटा', 'Godam Register': 'गोदाम रजिस्टर', 'Admin': 'एडमिन',
  'Username': 'यूज़रनेम', 'Password': 'पासवर्ड', 'Login': 'लॉगिन', 'Show': 'दिखाएं', 'Hide': 'छुपाएं', 'Checking…': 'जाँच हो रही है…',
  'Gate · Weighbridge · Godam — one app': 'गेट · धर्मकांटा · गोदाम — एक ऐप', 'Demo logins': 'डेमो लॉगिन', '(tap to fill)': '(भरने के लिए टैप करें)',
  'Enter username and password': 'यूज़रनेम और पासवर्ड डालें', 'Wrong username or password': 'गलत यूज़रनेम या पासवर्ड', 'No internet – please try again': 'इंटरनेट नहीं है – फिर कोशिश करें',
  'Aavak · In': 'आवक · अंदर', 'Jaavak · Out': 'जावक · बाहर', 'Aavak': 'आवक', 'Jaavak': 'जावक',
  'Vehicles inside — tap to fill': 'अंदर खड़ी गाड़ियाँ — भरने के लिए टैप करें',
  'Vehicle number': 'गाड़ी नंबर', 'Vehicle': 'गाड़ी', 'Party name': 'पार्टी का नाम', 'Party': 'पार्टी', 'Driver name': 'ड्राइवर का नाम', 'Driver': 'ड्राइवर',
  'Gene type': 'जिंस', 'Gene': 'जिंस', 'Quantity (bags)': 'मात्रा (बोरी)', 'No. of bags': 'बोरी संख्या', 'Bags': 'बोरी', 'bags': 'बोरी',
  'auto': 'स्वतः', 'Save entry': 'एंट्री सेव करें', 'Save Aavak': 'आवक सेव करें', 'Save Jaavak': 'जावक सेव करें', 'Today': 'आज', 'Select…': 'चुनें…',
  'No entries today': 'आज कोई एंट्री नहीं', 'in': 'अंदर', 'out': 'बाहर', 'inside': 'अंदर खड़ी', 'entries': 'एंट्री',
  'Inward': 'आवक', 'Outward': 'जावक', 'Bill no. (auto)': 'बिल नं. (स्वतः)', 'Bill no.': 'बिल नं.', 'Weighbridge voucher no.': 'कांटा वाउचर नं.', 'WB voucher': 'कांटा वाउचर',
  'Coming from': 'कहाँ से आया', 'Going to': 'कहाँ जा रहा', 'From': 'से', 'To': 'तक',
  'Gross weight (kg)': 'कुल वज़न (किलो)', 'Tare weight (kg)': 'खाली वज़न (किलो)', 'Net weight': 'शुद्ध वज़न', 'Gross kg': 'कुल किलो', 'Tare kg': 'खाली किलो', 'Net kg': 'शुद्ध किलो',
  'Save weighment': 'तौल सेव करें', 'slips': 'पर्ची', 'No weighments today': 'आज कोई तौल नहीं',
  'Stock in godam': 'गोदाम में स्टॉक', 'WIP = sent for consumption': 'WIP = खपत में भेजा', 'Qtl': 'क्विंटल', 'WIP qtl': 'WIP क्विंटल', 'Weight q': 'वज़न क्विंटल',
  'Sale to party': 'पार्टी को बिक्री', 'Consumption (WIP)': 'खपत (WIP)', 'Sale': 'बिक्री', 'Consumption': 'खपत', 'Out to': 'किसमें गया',
  'Weight (qtl)': 'वज़न (क्विंटल)', 'Remarks': 'टिप्पणी', 'Godam': 'गोदाम', 'Stack': 'स्टैक', 'All godams': 'सभी गोदाम', 'No stack': 'स्टैक नहीं',
  'Save inward': 'आवक सेव करें', 'Save sale': 'बिक्री सेव करें', 'Send to consumption': 'खपत में भेजें',
  'Inward saved': 'आवक सेव हुई', 'Sale saved': 'बिक्री सेव हुई', 'Sent to consumption (WIP)': 'खपत में भेजा गया', 'saved': 'सेव हुई',
  'Photos': 'फ़ोटो', 'Add photo': 'फ़ोटो जोड़ें', 'Supporting photos': 'सहायक फ़ोटो', 'Could not read photo': 'फ़ोटो नहीं खुली',
  'Cancel': 'रद्द करें', 'Cancelled': 'रद्द', 'Cancel this entry': 'यह एंट्री रद्द करें', 'Reason for cancelling': 'रद्द करने का कारण', 'Entry cancelled': 'एंट्री रद्द हुई',
  'Download PDF': 'PDF डाउनलोड', 'Share slip': 'पर्ची शेयर करें', 'Slip PDF': 'पर्ची PDF', 'Done': 'ठीक है', 'Close': 'बंद करें', 'Saved': 'सेव हुआ',
  'Date & time': 'तारीख और समय', 'By': 'द्वारा', 'Status': 'स्थिति', 'In/Out': 'आवक/जावक',
  'Data': 'डेटा', 'App': 'ऐप', 'Sync now': 'अभी सिंक करें', 'Install Millflow on this phone': 'इस फ़ोन में Millflow इंस्टॉल करें',
  'Check for update': 'अपडेट देखें', 'Logout': 'लॉगआउट', 'Language': 'भाषा', 'Install Millflow': 'Millflow इंस्टॉल करें',
  'Open it like an app from your home screen': 'होम स्क्रीन से ऐप की तरह खोलें', 'Install': 'इंस्टॉल',
  'Prototype mode – entries are saved on this phone only.': 'प्रोटोटाइप – एंट्री सिर्फ़ इसी फ़ोन में सेव हैं।',
  'Enter vehicle number': 'गाड़ी नंबर डालें', 'Enter party name': 'पार्टी का नाम डालें', 'Select gene type': 'जिंस चुनें', 'Select godam': 'गोदाम चुनें',
  'Enter gross and tare weight': 'कुल और खाली वज़न डालें', 'Gross must be more than tare': 'कुल वज़न खाली से ज़्यादा होना चाहिए', 'Enter bags or weight': 'बोरी या वज़न डालें',
  'This is more than the stock in this godam. Save anyway?': 'यह इस गोदाम के स्टॉक से ज़्यादा है। फिर भी सेव करें?',
  'Dashboard': 'डैशबोर्ड', 'Records': 'रिकॉर्ड', 'Masters': 'मास्टर', 'Users': 'यूज़र', 'Day summary': 'दिन का सारांश', 'Current godam stock': 'वर्तमान गोदाम स्टॉक',
  'Stock by godam (qtl)': 'गोदामवार स्टॉक (क्विंटल)', 'Vehicles inside now': 'अभी अंदर खड़ी गाड़ियाँ', 'Make an entry': 'एंट्री करें', 'Search': 'खोजें',
  'Export to Excel (CSV)': 'Excel (CSV) में निकालें', 'records': 'रिकॉर्ड', 'No records': 'कोई रिकॉर्ड नहीं', 'Total': 'कुल',
  'You are on the latest version': 'आप नए वर्ज़न पर हैं', 'is available': 'उपलब्ध है', 'Upgrade now': 'अभी अपग्रेड करें', 'New version': 'नया वर्ज़न',
  'Internet needed for PDF': 'PDF के लिए इंटरनेट चाहिए', 'Synced': 'सिंक हुआ',
  'Speak to fill': 'बोलकर भरें', 'Listening… tap to stop': 'सुन रहा है… रोकने के लिए टैप करें', 'Filled': 'भरा गया', 'e.g.': 'जैसे',
  'Could not understand, please try again': 'समझ नहीं आया, फिर से बोलें', 'Allow microphone access for Millflow': 'Millflow को माइक की अनुमति दें',
  'Check the details and tap Save': 'जानकारी जाँचें और सेव दबाएं', 'Filled from history': 'पिछली एंट्री से भरा', 'Type': 'प्रकार', 'Weight': 'वज़न', 'Voucher': 'वाउचर'
};
const lang = () => localStorage.getItem(LK) || 'en';
const t = s => (lang() === 'hi' && HI[s]) || s;
function applyLang(root) {
  (root || document).querySelectorAll('[data-t]').forEach(el => { if (!el.dataset.k) el.dataset.k = el.textContent.trim(); el.textContent = t(el.dataset.k); });
  (root || document).querySelectorAll('[data-tp]').forEach(el => { if (!el.dataset.kp) el.dataset.kp = el.placeholder; el.placeholder = t(el.dataset.kp); });
}
function toggleLang() { localStorage.setItem(LK, lang() === 'hi' ? 'en' : 'hi'); location.reload(); }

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
const live = r => !r.cancel;

let toastT;
function toast(msg) {
  let el = $('#mfToast');
  if (!el) { el = document.createElement('div'); el.id = 'mfToast'; el.className = 'toast'; document.body.appendChild(el); }
  el.textContent = msg; el.classList.add('show');
  clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), 2400);
}

/* ---------- local database ---------- */
function read() { try { const d = JSON.parse(localStorage.getItem(DBK)); if (d && d.users) return d; } catch (e) {} return null; }
function save() { try { localStorage.setItem(DBK, JSON.stringify(db)); } catch (e) { toast('Phone storage is full'); } }
let db = read();
if (!db) db = seed();
migrate(); save();

function migrate() { // upgrades data saved by older versions
  const m = db.masters;
  if (!m.godams) m.godams = SCRIPT_URL ? [] : [{ name: 'Godam 1', stacks: ['Stack A', 'Stack B'] }, { name: 'Godam 2', stacks: ['Stack A', 'Stack B'] }];
  if (!m.mill) m.mill = { name: SCRIPT_URL ? '' : 'Demo Rice Mill', address: SCRIPT_URL ? '' : 'Raipur, Chhattisgarh', phone: '', gstin: '' };
  db.weigh.forEach(r => { if (!r.dir) r.dir = r.to === MILL ? 'In' : 'Out'; });
  db.godam.forEach((r, i) => { if (r.godam === undefined) { r.godam = m.godams.length ? m.godams[i % m.godams.length].name : ''; r.stack = ''; } });
  db.ver = 2;
}

function seed() {
  const masters = {
    genes: ['Dhan (Paddy)', 'Chawal (Rice)', 'Kanki (Broken rice)', 'Bhusi (Husk)', 'Kodha (Bran)'],
    parties: ['Shree Ram Traders', 'Agrawal Agro Foods', 'Mahamaya Rice Co.', 'Sahu Kisan Samiti', 'Durg Grain Mart'],
    places: ['Raipur', 'Durg', 'Dhamtari', 'Mahasamund', 'Bilaspur', 'Rajnandgaon', MILL],
    godams: [{ name: 'Godam 1', stacks: ['Stack A', 'Stack B'] }, { name: 'Godam 2', stacks: ['Stack A', 'Stack B'] }],
    mill: { name: 'Demo Rice Mill', address: 'Industrial Area, Raipur, Chhattisgarh', phone: '', gstin: '' }
  };
  const base = { ver: 2, masters, gate: [], weigh: [], godam: [], outbox: [], lastSync: 0, mv: 0,
    users: [{ u: 'admin', p: 'admin123', name: 'Mill Owner', role: 'admin', active: true }] };
  if (SCRIPT_URL) { masters.parties = []; masters.godams = []; masters.mill = { name: '', address: '', phone: '', gstin: '' }; return base; }
  base.users.push(
    { u: 'gate', p: 'gate123', name: 'Ramesh (Gate)', role: 'gate', active: true },
    { u: 'weigh', p: 'weigh123', name: 'Suresh (Kanta)', role: 'weigh', active: true },
    { u: 'godam', p: 'godam123', name: 'Accountant', role: 'godam', active: true });
  const now = Date.now(), H = 36e5, M = 6e4, G = masters.genes, P = masters.parties, PL = masters.places;
  const GD = ['Godam 1', 'Godam 2'], ST = ['Stack A', 'Stack B'];
  const drivers = ['Rakesh Yadav', 'Sunil Verma', 'Manoj Sahu', 'Imran Khan', 'Dilip Patel'];
  const veh = ['CG04 AB 1234', 'CG07 CD 5521', 'CG06 EF 8890', 'CG04 GH 3321', 'CG10 JK 7766', 'CG04 LM 4410', 'CG05 NP 2208', 'CG04 QR 9015', 'CG08 ST 6672'];
  const trips = [[52, 1], [47, 1], [44, 0], [30, 1], [27, 1], [22, 0], [7, 1], [4, 0], [1.5, 1]];
  let bill = 1000, i = 0;
  for (const [ago, inward] of trips) {
    const t0 = now - ago * H, v = veh[i], p = P[i % 5], d = drivers[i % 5];
    const g = inward ? G[0] : G[1 + (i % 2)], bags = inward ? 320 + i * 15 : 220 + i * 10;
    const net = bags * (inward ? 40 : 50) + i * 17, tare = 8400 + i * 130, gross = tare + net, s = 'd' + i;
    const gd = inward ? GD[i % 2] : 'Godam 1', st = ST[i % 2];
    if (inward) {
      base.gate.push({ id: s + 'a', ts: t0, type: 'Aavak', vehicle: v, party: p, driver: d, gene: g, bags, by: 'gate' });
      base.weigh.push({ id: s + 'w', billNo: ++bill, dir: 'In', ts: t0 + 20 * M, party: p, gene: g, bags, gross, tare, net, vehicle: v, driver: d, from: PL[i % 6], to: MILL, voucher: 'WB' + (5200 + i), photos: '', by: 'weigh' });
      base.godam.push({ id: s + 'g', ts: t0 + 55 * M, dir: 'In', outType: '', godam: gd, stack: st, vehicle: v, party: p, gene: g, bags, weight: +(net / 100).toFixed(2), remarks: '', photos: '', by: 'godam' });
      if (ago > 2) base.gate.push({ id: s + 'b', ts: t0 + 90 * M, type: 'Jaavak', vehicle: v, party: p, driver: d, gene: g, bags: 0, by: 'gate' });
    } else {
      base.gate.push({ id: s + 'a', ts: t0, type: 'Aavak', vehicle: v, party: p, driver: d, gene: g, bags: 0, by: 'gate' });
      base.godam.push({ id: s + 'g', ts: t0 + 40 * M, dir: 'Out', outType: 'Sale', godam: gd, stack: st, vehicle: v, party: p, gene: g, bags, weight: +(net / 100).toFixed(2), remarks: '', photos: '', by: 'godam' });
      base.weigh.push({ id: s + 'w', billNo: ++bill, dir: 'Out', ts: t0 + 60 * M, party: p, gene: g, bags, gross, tare, net, vehicle: v, driver: d, from: MILL, to: PL[i % 6], voucher: 'WB' + (5200 + i), photos: '', by: 'weigh' });
      base.gate.push({ id: s + 'b', ts: t0 + 80 * M, type: 'Jaavak', vehicle: v, party: p, driver: d, gene: g, bags, by: 'gate' });
    }
    i++;
  }
  // one cancelled slip, to show how cancelling works
  base.weigh.push({ id: 'dxw', billNo: ++bill, dir: 'In', ts: now - 3 * H, party: P[1], gene: G[0], bags: 300, gross: 21000, tare: 8600, net: 12400, vehicle: 'CG04 XY 1111', driver: drivers[1], from: PL[0], to: MILL, voucher: 'WB5300', photos: '', by: 'weigh', cancel: 'Wrong vehicle number – re-entered (weigh, ' + fmtDT(now - 2.9 * H) + ')' });
  // opening stock + paddy sent to milling (WIP)
  [['Godam 1', 'Stack A', G[1], 900, 450], ['Godam 2', 'Stack B', G[1], 600, 300], ['Godam 1', 'Stack B', G[2], 900, 450]].forEach((o, k) =>
    base.godam.push({ id: 'op' + k, ts: now - 70 * H, dir: 'In', outType: '', godam: o[0], stack: o[1], vehicle: '', party: 'Opening stock', gene: o[2], bags: o[3], weight: o[4], remarks: 'Opening', photos: '', by: 'godam' }));
  [50, 26, 3].forEach((ago, k) => base.godam.push({ id: 'c' + k, ts: now - ago * H, dir: 'Out', outType: 'Consumption', godam: GD[k % 2], stack: 'Stack A', vehicle: '', party: '', gene: G[0], bags: 250, weight: 100, remarks: 'Milling', photos: '', by: 'godam' }));
  ['gate', 'weigh', 'godam'].forEach(k => base[k].sort((a, b) => b.ts - a.ts));
  return base;
}

/* ---------- session ---------- */
const session = () => { try { return JSON.parse(localStorage.getItem(SK)); } catch (e) { return null; } };
const page = role => (ROLES[role] || ROLES.gate).page;

async function login(u, p) {
  u = String(u || '').trim().toLowerCase();
  if (!u || !p) throw new Error(t('Enter username and password'));
  if (SCRIPT_URL) {
    const r = await post({ action: 'login', u, p });
    if (!r.ok) throw new Error(t(r.error || 'Login failed'));
    if (db.lastUser && db.lastUser !== r.user.u) { db.gate = []; db.weigh = []; db.godam = []; db.users = []; db.lastSync = 0; }
    db.lastUser = r.user.u;
    if (r.masters) { db.masters = r.masters; db.mv = r.mv; }
    save();
    localStorage.setItem(SK, JSON.stringify(Object.assign({}, r.user, { token: r.token })));
    return r.user;
  }
  const x = db.users.find(x => x.u === u && x.p === p && x.active !== false);
  if (!x) throw new Error(t('Wrong username or password'));
  localStorage.setItem(SK, JSON.stringify({ u: x.u, name: x.name, role: x.role, token: 'local' }));
  return x;
}
function logout() {
  if (db.outbox.length && !confirm(db.outbox.length + ' entries are not yet synced. Logout anyway? They will stay on this phone and sync after next login.')) return;
  localStorage.removeItem(SK); location.replace('index.html');
}

/* ---------- photos (compressed, kept in IndexedDB until uploaded to Google Drive) ---------- */
let idbP;
function idb() { return idbP || (idbP = new Promise((res, rej) => { const r = indexedDB.open('millflow', 1); r.onupgradeneeded = () => r.result.createObjectStore('photos'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); })); }
async function idbDo(mode, fn) { const d = await idb(); return new Promise((res, rej) => { const tx = d.transaction('photos', mode); const q = fn(tx.objectStore('photos')); tx.oncomplete = () => res(q && q.result); tx.onerror = () => rej(tx.error); }); }
const pPut = (k, b) => idbDo('readwrite', s => s.put(b, k)), pGet = k => idbDo('readonly', s => s.get(k)), pDel = k => idbDo('readwrite', s => s.delete(k));
function compress(file) {
  return new Promise((res, rej) => {
    const img = new Image();
    img.onload = () => {
      const s = Math.min(1, 1280 / Math.max(img.width, img.height)), c = document.createElement('canvas');
      c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(img.src);
      c.toBlob(b => b ? res(b) : rej(new Error('photo')), 'image/jpeg', 0.65);
    };
    img.onerror = rej; img.src = URL.createObjectURL(file);
  });
}
const refs = s => String(s || '').split(',').filter(Boolean);
async function photoSrc(ref) {
  if (ref.startsWith('d:')) return 'https://drive.google.com/thumbnail?id=' + encodeURIComponent(ref.slice(2)) + '&sz=w1600';
  try { const b = await pGet(ref.slice(2)); return b ? URL.createObjectURL(b) : ''; } catch (e) { return ''; }
}
function viewPhoto(src) {
  const v = document.createElement('div'); v.className = 'viewer';
  v.innerHTML = '<img src="' + esc(src) + '" alt=""><button aria-label="Close">✕</button>';
  v.onclick = () => v.remove(); document.body.appendChild(v);
}
async function showPhotos(el, s) {
  const list = refs(s); if (!list.length) { el.innerHTML = ''; return; }
  const srcs = await Promise.all(list.map(photoSrc));
  el.innerHTML = srcs.filter(Boolean).map(u => '<div class="ph"><img src="' + esc(u) + '" alt="" loading="lazy"></div>').join('') || '<span class="m">Photos not available offline</span>';
  el.querySelectorAll('img').forEach(i => i.onclick = () => viewPhoto(i.src));
}
function photoPicker(el, max = 4) {
  el = typeof el === 'string' ? $(el) : el; let list = [];
  const draw = () => {
    el.innerHTML = list.map((p, i) => '<div class="ph"><img src="' + p.url + '" alt=""><button type="button" data-i="' + i + '">✕</button></div>').join('') +
      (list.length < max ? '<label class="ph add">＋<span>' + t('Add photo') + '</span><input type="file" accept="image/*" multiple hidden></label>' : '');
    el.querySelectorAll('button').forEach(b => b.onclick = () => { URL.revokeObjectURL(list[b.dataset.i].url); list.splice(b.dataset.i, 1); draw(); });
    el.querySelectorAll('.ph img').forEach(i => i.onclick = () => viewPhoto(i.src));
    const inp = el.querySelector('input');
    if (inp) inp.onchange = async () => {
      for (const f of [...inp.files].slice(0, max - list.length)) { try { const b = await compress(f); list.push({ blob: b, url: URL.createObjectURL(b) }); } catch (e) { toast(t('Could not read photo')); } }
      draw();
    };
  };
  draw();
  return {
    async save() { const out = []; for (const p of list) { const k = 'p' + uid(); await pPut(k, p.blob); out.push('p:' + k); } return out.join(','); },
    clear() { list.forEach(p => URL.revokeObjectURL(p.url)); list = []; draw(); }
  };
}
const b64 = blob => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(',')[1]); r.onerror = rej; r.readAsDataURL(blob); });

/* ---------- sync with Google Sheet (photos first, then one call = push + pull) ---------- */
let syncing = false, online = null, listeners = [];
const emit = () => listeners.forEach(f => { try { f(); } catch (e) { console.error(e); } });
async function post(body) { const r = await fetch(SCRIPT_URL, { method: 'POST', body: JSON.stringify(body) }); return r.json(); }
async function uploadPhotos(s) {
  for (const op of db.outbox) {
    if (op.op !== 'add' || String(op.row.photos || '').indexOf('p:') < 0) continue;
    const list = refs(op.row.photos);
    for (let i = 0; i < list.length; i++) {
      if (!list[i].startsWith('p:')) continue;
      const k = list[i].slice(2), blob = await pGet(k);
      if (blob) {
        const r = await post({ action: 'photo', token: s.token, name: op.k + '_' + op.row.id + '_' + (i + 1) + '.jpg', data: await b64(blob) });
        if (!r.ok) throw new Error(r.error);
        list[i] = 'd:' + r.id;
      } else list[i] = '';
      op.row.photos = list.filter(Boolean).join(',');
      const lr = db[op.k].find(x => x.id === op.row.id); if (lr) lr.photos = op.row.photos;
      save(); if (blob) await pDel(k);
    }
  }
}
async function sync(manual) {
  if (!SCRIPT_URL) { if (manual) toast('Prototype mode – sheet not connected'); return; }
  const s = session(); if (!s || syncing) return;
  syncing = true;
  try {
    await uploadPhotos(s);
    const ops = db.outbox.slice();
    const r = await post({ action: 'sync', token: s.token, ops, since: db.lastSync || 0, mv: db.mv || 0 });
    if (!r.ok) { if (r.error === 'auth') { localStorage.removeItem(SK); location.replace('index.html'); } throw new Error(r.error); }
    db.outbox = db.outbox.slice(ops.length);
    if (r.masters) { db.masters = r.masters; db.mv = r.mv; }
    if (r.users) db.users = r.users;
    Object.keys(r.rows || {}).forEach(k => merge(k, r.rows[k]));
    db.lastSync = r.now; save(); online = true; emit();
    if (manual) toast(t('Synced'));
  } catch (e) { online = false; if (manual) toast('Sync failed – will retry'); }
  syncing = false; setDot();
}
function merge(k, rows) {
  const arr = db[k];
  rows.forEach(r => { const i = arr.findIndex(x => String(x.id) === String(r.id)); if (i >= 0) arr[i] = r; else arr.push(r); });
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
  if (SCRIPT_URL) db.outbox.push({ op: 'add', k, row: Object.assign({}, row) });
  save(); emit(); setDot(); sync();
  return row;
}
function canCancel(k, r) {
  const s = session(); if (!s || r.cancel) return false;
  return s.role === 'admin' || ((ROLES[s.role] || {}).reg === k && dayKey(r.ts) === dayKey(Date.now()));
}
function cancel(k, r) {
  const why = prompt(t('Reason for cancelling'));
  if (why === null) return false;
  if (!why.trim()) { toast(t('Reason for cancelling')); return false; }
  const s = session(), text = why.trim() + ' (' + s.u + ', ' + fmtDT(Date.now()) + ')';
  const x = db[k].find(y => y.id === r.id); if (x) x.cancel = text;
  if (SCRIPT_URL) db.outbox.push({ op: 'cancel', k, id: r.id, text });
  save(); emit(); sync(); toast(t('Entry cancelled'));
  return true;
}
function setMasters(m) { db.masters = m; if (SCRIPT_URL) db.outbox.push({ op: 'masters', data: m }); save(); emit(); sync(); }
function saveUser(u) {
  const i = db.users.findIndex(x => x.u === u.u);
  if (i >= 0) { const old = db.users[i]; db.users[i] = Object.assign({}, old, u, { p: u.p || old.p }); } else db.users.push(u);
  if (SCRIPT_URL) db.outbox.push({ op: 'user', row: { u: u.u, p: u.p || '', name: u.name, role: u.role, active: u.active !== false } });
  save(); emit(); sync();
}
function uniq(k, field, extra) { const seen = new Set(extra || []); db[k].forEach(r => { if (r[field]) seen.add(r[field]); }); return [...seen]; }
function fill(id, arr) {
  let dl = document.getElementById(id);
  if (!dl) { dl = document.createElement('datalist'); dl.id = id; document.body.appendChild(dl); }
  dl.innerHTML = arr.map(v => '<option value="' + esc(v) + '">').join('');
}
function options(sel, arr, first) {
  const cur = sel.value;
  sel.innerHTML = (first === false ? '' : '<option value="">' + esc(first || t('Select…')) + '</option>') + arr.map(g => '<option>' + esc(g) + '</option>').join('');
  if (cur && arr.indexOf(cur) >= 0) sel.value = cur;
}
const geneOptions = sel => options(sel, db.masters.genes);
const blank = () => ({ inB: 0, inQ: 0, saleB: 0, saleQ: 0, conB: 0, conQ: 0 });
function stock(godam, stack) { // per gene; godam/stack '' = all
  const s = {};
  db.masters.genes.forEach(g => s[g] = blank());
  db.godam.forEach(r => {
    if (!live(r) || (godam && r.godam !== godam) || (stack && r.stack !== stack)) return;
    const x = s[r.gene] = s[r.gene] || blank(), b = num(r.bags), q = num(r.weight);
    if (r.dir === 'In') { x.inB += b; x.inQ += q; } else if (r.outType === 'Sale') { x.saleB += b; x.saleQ += q; } else { x.conB += b; x.conQ += q; }
  });
  Object.values(s).forEach(x => { x.stB = x.inB - x.saleB - x.conB; x.stQ = x.inQ - x.saleQ - x.conQ; });
  return s;
}
function inside() { // vehicles whose last gate entry is Aavak
  const last = {};
  db.gate.filter(live).sort((a, b) => a.ts - b.ts).forEach(r => last[vno(r.vehicle)] = r);
  return Object.values(last).filter(r => r.type === 'Aavak').sort((a, b) => b.ts - a.ts);
}
function seg(el, onChange) {
  const btns = [...el.querySelectorAll('button')];
  const set = v => { btns.forEach(b => b.classList.toggle('on', b.dataset.v === v)); el.dataset.v = v; };
  btns.forEach(b => b.addEventListener('click', () => { set(b.dataset.v); onChange && onChange(b.dataset.v); }));
  set((btns.find(b => b.classList.contains('on')) || btns[0]).dataset.v);
  return { get: () => el.dataset.v, set };
}
function clock(el) { const f = () => el.textContent = fmtDT(Date.now()); f(); setInterval(f, 15000); }

/* ---------- history: most-used values (search boxes + vehicle autofill) ---------- */
let statsCache = null;
listeners.push(() => { statsCache = null; });
const inc = (o, k) => { if (k) o[k] = (o[k] || 0) + 1; };
const top = o => Object.keys(o || {}).sort((a, b) => o[b] - o[a])[0] || '';
function stats() {
  if (statsCache) return statsCache;
  const v = {}, cnt = { vehicle: {}, party: {}, driver: {}, place: {} };
  ['gate', 'weigh', 'godam'].forEach(k => db[k].forEach(r => {
    if (!live(r)) return;
    const veh = vno(r.vehicle);
    if (veh) { const x = v[veh] = v[veh] || { party: {}, driver: {} }; inc(x.party, r.party); inc(x.driver, r.driver); }
    inc(cnt.vehicle, veh); inc(cnt.party, r.party); inc(cnt.driver, r.driver);
    if (r.from !== MILL) inc(cnt.place, r.from); if (r.to !== MILL) inc(cnt.place, r.to);
  }));
  db.masters.parties.forEach(p => cnt.party[p] = cnt.party[p] || 0);
  db.masters.places.forEach(p => cnt.place[p] = cnt.place[p] || 0);
  return (statsCache = { v, cnt });
}
const compact = s => String(s || '').toLowerCase().replace(/[^a-z0-9ऀ-ॿ]/g, '');
// turns an input into a search box: suggestions while typing, most used first
function suggest(input, kind, onPick) {
  const w = document.createElement('div'); w.className = 'sw'; input.before(w); w.appendChild(input);
  const box = document.createElement('div'); box.className = 'sug'; box.hidden = true; w.appendChild(box);
  input.setAttribute('autocomplete', 'off'); input.removeAttribute('list');
  const show = () => {
    const q = input.value.trim().toLowerCase(), qc = compact(q), st = stats(), c = st.cnt[kind];
    let items = Object.keys(c);
    if (q) items = items.filter(x => kind === 'vehicle' ? compact(x).includes(qc) : x.toLowerCase().split(/\s+/).some(w => w.startsWith(q)) || x.toLowerCase().includes(q));
    items = items.filter(x => x.toLowerCase() !== q).sort((a, b) => c[b] - c[a]).slice(0, 6);
    box.innerHTML = items.map(x => '<button type="button" data-v="' + esc(x) + '"><b>' + esc(x) + '</b><small>' +
      (kind === 'vehicle' && st.v[x] ? esc(top(st.v[x].party)) : c[x] ? c[x] + '×' : '') + '</small></button>').join('');
    box.hidden = !items.length;
  };
  input.addEventListener('input', show); input.addEventListener('focus', show);
  input.addEventListener('blur', () => setTimeout(() => box.hidden = true, 180));
  box.addEventListener('pointerdown', e => e.preventDefault());
  box.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    input.value = b.dataset.v; box.hidden = true; delete input.dataset.auto;
    input.dispatchEvent(new Event('change')); onPick && onPick(b.dataset.v);
  });
}
// a known vehicle fills its most used party / driver (only empty or earlier auto-filled boxes)
function autoFill(vehicle, fields) {
  const x = stats().v[vno(vehicle)]; if (!x) return [];
  const done = [];
  Object.keys(fields).forEach(f => {
    const el = fields[f], val = top(x[f]); if (!el || !val) return;
    if (el.value.trim() && el.dataset.auto !== '1') return;
    el.value = val; el.dataset.auto = '1'; el.classList.remove('af'); void el.offsetWidth; el.classList.add('af'); done.push(f);
  });
  return done;
}
function watchVehicle(input, fields) {
  Object.values(fields).forEach(el => el && el.addEventListener('input', () => delete el.dataset.auto));
  input.addEventListener('change', () => { input.value = vno(input.value); if (autoFill(input.value, fields).length) toast(t('Filled from history')); });
}

/* ---------- voice quick-add: speak once, boxes get filled ---------- */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const NUMW = { zero: '0', oh: '0', one: '1', two: '2', three: '3', four: '4', five: '5', six: '6', seven: '7', eight: '8', nine: '9', ten: '10' };
const SYN = { dhaan: 'dhan', dhanya: 'dhan', chaawal: 'chawal', chaval: 'chawal', chawl: 'chawal', bhoosi: 'bhusi', bhusa: 'bhusi', bhoosa: 'bhusi', godown: 'godam', gowdown: 'godam', tear: 'tare', boriya: 'bori', bora: 'bori', bore: 'bori', bags: 'bag', katta: 'bag', kattha: 'bag' };
const GENERIC = new Set(['traders', 'trader', 'trading', 'co', 'company', 'rice', 'mill', 'mills', 'agro', 'foods', 'food', 'enterprises', 'enterprise', 'shree', 'shri', 'sri', 'and', 'the', 'pvt', 'ltd', 'industries', 'samiti', 'kisan', 'mart', 'godam']);
const STOPW = ['party', 'driver', 'vehicle', 'gaadi', 'gadi', 'truck', 'from', 'to', 'se', 'tak', 'bag', 'bori', 'quintal', 'quintals', 'qtl', 'kg', 'gross', 'tare', 'bhari', 'khali', 'voucher', 'godam', 'stack', 'remarks', 'remark', 'aavak', 'jaavak', 'inward', 'outward', 'in', 'out', 'sale', 'consumption', 'and', 'name'];
function vnorm(s) {
  s = ' ' + String(s).toLowerCase() + ' ';
  while (/(\d),(\d)/.test(s)) s = s.replace(/(\d),(\d)/g, '$1$2');
  s = s.replace(/[^a-z0-9.ऀ-ॿ]+/g, ' ').replace(/(\D)\.|\.(\D)/g, '$1 $2');
  s = s.split(' ').map(w => NUMW[w] || SYN[w] || w).join(' ');
  s = s.replace(/\b(double|triple) (\d)/g, (m, k, d) => d.repeat(k === 'double' ? 2 : 3));
  return ' ' + s.replace(/\s+/g, ' ').trim() + ' ';
}
const has = (s, words) => words.some(w => s.includes(' ' + w + ' '));
const firstAt = (s, words) => Math.min(...words.map(w => { const i = s.indexOf(' ' + w + ' '); return i < 0 ? 1e9 : i; }));
const title = s => s.replace(/\b[a-z]/g, c => c.toUpperCase());
function findVehicle(s, known) {
  const c = s.replace(/[^a-z0-9]/g, '');
  const k = known.map(v => [v, compact(v)]).filter(x => x[1].length >= 6).sort((a, b) => b[1].length - a[1].length).find(x => c.includes(x[1]));
  if (k) return k[0];
  const m = c.match(/([a-z]{2})(\d{1,2})([a-z]{1,3})(\d{3,4})/);
  return m ? (m[1] + ' ' + m[2].padStart(2, '0') + ' ' + m[3] + ' ' + m[4]).toUpperCase() : '';
}
function findKnown(s, list, loose) { // best list item whose words are heard
  let best = '', score = 0;
  list.forEach(item => {
    const words = item.toLowerCase().split(/[^a-z0-9ऀ-ॿ]+/).map(w => SYN[w] || w).filter(w => w.length > 1 || /\d/.test(w));
    if (!words.length) return;
    const hit = words.filter(w => s.includes(' ' + w + ' '));
    if (!hit.length || (!loose && !hit.some(w => !GENERIC.has(w)))) return;
    const sc = hit.length / words.length + hit.length * 0.01;
    if (sc > score && (loose || sc >= 0.5)) { score = sc; best = item; }
  });
  return best;
}
function after(s, keys, max, extraStop) {
  const i = firstAt(s, keys); if (i >= 1e9) return '';
  const rest = s.slice(i + 1).split(' ').slice(1), out = [];
  for (const w of rest) { if (!w || /\d/.test(w) || STOPW.includes(w) || (extraStop && extraStop.has(w)) || out.length >= max) break; out.push(w); }
  return out.join(' ');
}
const numBefore = (s, units) => { const m = s.match(new RegExp(' (\\d+(?:\\.\\d+)?) (?:' + units.join('|') + ') ')); return m ? +m[1] : null; };
const numAfter = (s, keys) => { const m = s.match(new RegExp(' (?:' + keys.join('|') + ') (?:weight |wajan |vajan |is )?(\\d+(?:\\.\\d+)?) ')); return m ? +m[1] : null; };
// pulls every field it can hear; pages decide which ones they use
function parseVoice(text) {
  const s = vnorm(text), st = stats(), m = db.masters, out = {};
  const geneWords = new Set(); m.genes.forEach(g => g.toLowerCase().split(/[^a-z]+/).forEach(w => w.length > 2 && geneWords.add(SYN[w] || w)));
  out.vehicle = findVehicle(s, Object.keys(st.cnt.vehicle));
  out.gene = findKnown(s, m.genes, true);
  out.bags = numBefore(s, ['bag', 'bori', 'packet', 'pack']) ?? numAfter(s, ['bag', 'bori']);
  out.weight = numBefore(s, ['quintal', 'quintals', 'qtl', 'kwintal', 'kuintal', 'kintal']);
  out.gross = numAfter(s, ['gross', 'bhari', 'loaded', 'full']);
  out.tare = numAfter(s, ['tare', 'khali', 'empty']);
  const vm = s.match(/ (?:voucher|parchi|slip) (?:no |number )?([a-z]{0,3} ?\d+) /); if (vm) out.voucher = vm[1].replace(' ', '').toUpperCase();
  let drv = after(s, ['driver', 'chalak', 'drivar'], 3, geneWords);
  if (drv) out.driver = findKnown(' ' + drv + ' ', Object.keys(st.cnt.driver), false) || title(drv);
  const pty = after(s, ['party', 'parti', 'firm'], 5, geneWords);
  const rest = drv ? s.replace(' ' + drv + ' ', ' ') : s;
  out.party = (pty && findKnown(' ' + pty + ' ', Object.keys(st.cnt.party))) || findKnown(rest, Object.keys(st.cnt.party)) || (pty ? title(pty) : '');
  const places = Object.keys(st.cnt.place);
  places.forEach(p => { const pl = ' ' + p.toLowerCase() + ' '; let i = s.indexOf(pl);
    while (i >= 0) { const nx = s.slice(i + pl.length).split(' ')[0], pv = s.slice(0, i).trim().split(' ').pop();
      if (nx === 'se' || pv === 'from') out.from = p; else if (nx === 'tak' || nx === 'ko' || pv === 'to') out.to = p;
      i = s.indexOf(pl, i + 1); } });
  if (!out.from) { const f = after(s, ['from'], 2, geneWords); if (f) out.from = title(f); }
  if (!out.to) { const f = after(s, ['to'], 2, geneWords); if (f) out.to = title(f); }
  const gd = findKnown(s, (m.godams || []).map(g => g.name)); if (gd) out.godam = gd;
  const sm = s.match(/ stack ([a-z0-9]+) /);
  if (sm) { const g = (m.godams || []).find(x => x.name === (out.godam || '')) || (m.godams || []).find(x => x.stacks.some(y => y.toLowerCase().split(' ').pop() === sm[1]));
    const sk = g && g.stacks.find(y => y.toLowerCase().split(' ').pop() === sm[1] || y.toLowerCase() === sm[1]); if (sk) { out.stack = sk; if (!out.godam) out.godam = g.name; } }
  const IN = ['aavak', 'avak', 'awak', 'aawak', 'aavaak', 'inward', 'in', 'entry', 'andar', 'aaya', 'aya', 'received', 'receive'];
  const OUT = ['jaavak', 'javak', 'jawak', 'jaawak', 'jaavaak', 'outward', 'out', 'exit', 'bahar', 'gaya', 'dispatch'];
  const iIn = firstAt(s, IN), iOut = firstAt(s, OUT);
  if (iIn < 1e9 || iOut < 1e9) out.dir = iIn < iOut ? 'In' : 'Out';
  if (has(s, ['sale', 'sold', 'sell', 'bikri', 'becha', 'bechi'])) { out.dir = 'Out'; out.outType = 'Sale'; }
  if (has(s, ['consumption', 'khapat', 'milling', 'wip', 'consume'])) { out.dir = 'Out'; out.outType = 'Consumption'; }
  const rm = s.match(/ (?:remark|remarks|note|tippani) (.+) $/); if (rm) out.remarks = rm[1].trim();
  Object.keys(out).forEach(k => { if (out[k] === '' || out[k] == null) delete out[k]; });
  return out;
}
// mic bar at the top of a form; onFill(fields) returns the labels it filled
function micBar(el, example, onFill) {
  el = typeof el === 'string' ? $(el) : el;
  if (!SR) { el.hidden = true; return; }
  el.className = 'micbar';
  el.innerHTML = '<button type="button" class="mic"><span class="mi">🎤</span><span class="ml">' + t('Speak to fill') + '</span></button><div class="mt m">' + t('e.g.') + ' “' + esc(example) + '”</div><div class="filled"></div>';
  const btn = $('.mic', el), mt = $('.mt', el), fl = $('.filled', el);
  let rec = null, text = '';
  btn.onclick = () => {
    if (rec) { rec.stop(); return; }
    rec = new SR(); rec.lang = 'en-IN'; rec.interimResults = true; rec.maxAlternatives = 1; text = '';
    btn.classList.add('on'); $('.ml', el).textContent = t('Listening… tap to stop'); fl.innerHTML = '';
    rec.onresult = ev => { text = [...ev.results].map(r => r[0].transcript).join(' '); mt.innerHTML = '<i>' + esc(text) + '</i>'; };
    rec.onerror = ev => { if (ev.error === 'not-allowed' || ev.error === 'service-not-allowed') toast(t('Allow microphone access for Millflow')); };
    rec.onend = () => {
      rec = null; btn.classList.remove('on'); $('.ml', el).textContent = t('Speak to fill');
      if (!text.trim()) return;
      const got = onFill(parseVoice(text)) || [];
      if (!got.length) { toast(t('Could not understand, please try again')); return; }
      fl.innerHTML = got.map(g => '<span class="tag">✓ ' + esc(t(g)) + '</span>').join('');
      toast(t('Check the details and tap Save'));
    };
    try { rec.start(); } catch (e) { rec = null; btn.classList.remove('on'); }
  };
}
// helper for pages: put a heard value into a box and flash it
function put(el, v) { if (v == null || v === '' || !el) return false; el.value = v; delete el.dataset.auto; el.classList.remove('af'); void el.offsetWidth; el.classList.add('af'); return true; }

/* ---------- register columns (records, detail, export) ---------- */
const COLS = {
  gate: [['ts', 'Date & time', 'dt'], ['type', 'In/Out', 'tr'], ['vehicle', 'Vehicle'], ['party', 'Party'], ['driver', 'Driver'], ['gene', 'Gene'], ['bags', 'Bags', 'n'], ['by', 'By']],
  weigh: [['billNo', 'Bill no.'], ['ts', 'Date & time', 'dt'], ['dir', 'In/Out', 'dir'], ['party', 'Party'], ['gene', 'Gene'], ['bags', 'Bags', 'n'], ['gross', 'Gross kg', 'n'], ['tare', 'Tare kg', 'n'], ['net', 'Net kg', 'n'], ['vehicle', 'Vehicle'], ['driver', 'Driver'], ['from', 'From'], ['to', 'To'], ['voucher', 'WB voucher'], ['by', 'By']],
  godam: [['ts', 'Date & time', 'dt'], ['dir', 'In/Out', 'dir'], ['outType', 'Out to', 'tr'], ['godam', 'Godam'], ['stack', 'Stack'], ['vehicle', 'Vehicle'], ['party', 'Party'], ['gene', 'Gene'], ['bags', 'Bags', 'n'], ['weight', 'Weight q', 'n2'], ['remarks', 'Remarks'], ['by', 'By']]
};
function cell(r, c) {
  const v = r[c[0]];
  if (c[2] === 'dt') return fmtDT(v);
  if (c[2] === 'n') return fmtN(v);
  if (c[2] === 'n2') return fmtN(v, 2);
  if (c[2] === 'dir') return v === 'In' ? t('Inward') : v === 'Out' ? t('Outward') : '';
  if (c[2] === 'tr') return v ? t(v) : '';
  return v == null ? '' : String(v);
}
const regTitle = { gate: 'Gate Entry', weigh: 'Weighbridge', godam: 'Godam Register' };
function detail(k, r) {
  const head = k === 'weigh' ? t('Bill no.') + ' ' + r.billNo : t(regTitle[k]);
  const html = '<h2>' + esc(head) + (r.cancel ? ' <span class="tag red">' + t('Cancelled') + '</span>' : '') + '</h2>' +
    (r.cancel ? '<div class="cxbox">' + esc(r.cancel) + '</div>' : '') +
    '<div class="kv">' + COLS[k].filter(c => c[0] !== 'billNo' && cell(r, c) !== '').map(c => '<span>' + esc(t(c[1])) + '</span><b>' + esc(cell(r, c)) + '</b>').join('') + '</div>' +
    (refs(r.photos).length ? '<label>' + t('Photos') + '</label><div class="photos" id="dPh"></div>' : '') +
    (k === 'weigh' ? '<div class="btns"><button class="btn ghost" id="dPdf">' + t('Download PDF') + '</button><button class="btn ghost" id="dShare">' + t('Share slip') + '</button></div>' : '') +
    (canCancel(k, r) ? '<button class="btn red" id="dCx">' + t('Cancel this entry') + '</button>' : '') +
    '<button class="btn" id="dClose">' + t('Close') + '</button>';
  openSheet(html);
  if ($('#dPh')) showPhotos($('#dPh'), r.photos);
  if ($('#dPdf')) { $('#dPdf').onclick = () => slip(r, false); $('#dShare').onclick = () => slip(r, true); }
  if ($('#dCx')) $('#dCx').onclick = () => { if (cancel(k, r)) closeSheet(); };
  $('#dClose').onclick = closeSheet;
}

/* ---------- weighbridge slip PDF (A5) ---------- */
function loadPDF() {
  return window.jspdf ? Promise.resolve() : new Promise((res, rej) => {
    const s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
    s.onload = res; s.onerror = () => rej(new Error('net')); document.head.appendChild(s);
  });
}
async function slip(r, share) {
  try { await loadPDF(); } catch (e) { return toast(t('Internet needed for PDF')); }
  const d = new window.jspdf.jsPDF({ unit: 'mm', format: 'a5' }), W = 148, m = db.masters.mill || {};
  const A = s => String(s == null ? '' : s).replace(/[^\x20-\x7E]/g, '');
  let y = 15;
  d.setFont('helvetica', 'bold'); d.setFontSize(16); d.setTextColor(31, 77, 58); d.text(A(m.name) || 'Rice Mill', W / 2, y, { align: 'center' }); y += 5.5;
  d.setFont('helvetica', 'normal'); d.setFontSize(8.5); d.setTextColor(90);
  [m.address, [m.phone ? 'Ph: ' + m.phone : '', m.gstin ? 'GSTIN: ' + m.gstin : ''].filter(Boolean).join('    ')].filter(Boolean)
    .forEach(l => d.splitTextToSize(A(l), W - 24).forEach(x => { d.text(x, W / 2, y, { align: 'center' }); y += 4; }));
  y += 2; d.setFillColor(31, 77, 58); d.roundedRect(10, y, W - 20, 9, 1.5, 1.5, 'F');
  d.setTextColor(255); d.setFont('helvetica', 'bold'); d.setFontSize(11);
  d.text('WEIGHBRIDGE SLIP  -  ' + (r.dir === 'Out' ? 'OUTWARD' : 'INWARD'), W / 2, y + 6, { align: 'center' }); y += 16;
  const rows = [['Bill No.', r.billNo, 'Date & time', fmtDT(r.ts)], ['Vehicle No.', r.vehicle, 'WB voucher', r.voucher || '-'], ['Party', r.party, 'Driver', r.driver || '-'],
    ['Gene / material', r.gene, 'No. of bags', fmtN(r.bags)], ['From', r.from || '-', 'To', r.to || '-']];
  rows.forEach(rw => {
    [[12, 0], [W / 2 + 3, 2]].forEach(([x, i]) => {
      d.setFont('helvetica', 'normal'); d.setFontSize(7.5); d.setTextColor(110); d.text(rw[i], x, y);
      d.setFont('helvetica', 'bold'); d.setFontSize(10.5); d.setTextColor(25); d.text(d.splitTextToSize(A(rw[i + 1]), W / 2 - 16)[0] || '-', x, y + 5);
    });
    y += 12;
  });
  y += 1; d.setDrawColor(210); d.setFillColor(246, 243, 234); d.roundedRect(10, y, W - 20, 27, 2, 2, 'FD');
  [['GROSS (kg)', r.gross], ['TARE (kg)', r.tare], ['NET (kg)', r.net]].forEach(([l, v], i) => {
    const x = 10 + (W - 20) / 6 * (2 * i + 1);
    d.setFont('helvetica', 'normal'); d.setFontSize(8); d.setTextColor(110); d.text(l, x, y + 9, { align: 'center' });
    d.setFont('helvetica', 'bold'); d.setFontSize(i === 2 ? 17 : 13); d.setTextColor(i === 2 ? 31 : 25, i === 2 ? 77 : 25, i === 2 ? 58 : 25);
    d.text(fmtN(v, 0).replace(/[^\x20-\x7E]/g, ''), x, y + 19, { align: 'center' });
  });
  y += 46; d.setDrawColor(150); d.setTextColor(90); d.setFont('helvetica', 'normal'); d.setFontSize(8.5);
  d.line(14, y, 58, y); d.line(W - 58, y, W - 14, y); d.text('Weighbridge operator', 36, y + 4.5, { align: 'center' }); d.text('Driver signature', W - 36, y + 4.5, { align: 'center' });
  if (r.cancel) {
    d.setTextColor(200, 40, 40); d.setFont('helvetica', 'bold'); d.setFontSize(46); d.text('CANCELLED', 30, 150, { angle: 30 });
    d.setFontSize(8.5); d.setFont('helvetica', 'normal'); d.text(d.splitTextToSize('Cancelled: ' + A(r.cancel), W - 24), 12, 172);
  }
  d.setFontSize(7); d.setTextColor(150); d.setFont('helvetica', 'normal'); d.text('Generated by Millflow  |  weavesolution.com', W / 2, 202, { align: 'center' });
  const name = 'Slip_' + r.billNo + '.pdf', blob = d.output('blob');
  if (share && navigator.canShare) {
    const f = new File([blob], name, { type: 'application/pdf' });
    if (navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f], title: name }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  }
  d.save(name);
}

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
  main.insertAdjacentHTML('afterbegin', '<div class="card install" id="mfInstall"><p><b>' + t('Install Millflow') + '</b><br><span class="m">' + t('Open it like an app from your home screen') + '</span></p><button class="btn sm" id="mfInsBtn">' + t('Install') + '</button><button class="del" id="mfInsX" aria-label="Dismiss">✕</button></div>');
  $('#mfInsBtn').onclick = install;
  $('#mfInsX').onclick = () => { localStorage.setItem(IK, '1'); $('#mfInstall').remove(); };
}
async function checkUpdate(manual) {
  try {
    const m = await (await fetch('manifest.json?t=' + Date.now(), { cache: 'no-store' })).json();
    if (m.version && m.version !== VERSION) {
      if (!$('#mfUpd')) document.body.insertAdjacentHTML('afterbegin', '<div class="banner" id="mfUpd"><span>' + t('New version') + ' ' + esc(m.version) + ' ' + t('is available') + '</span><button id="mfUpdBtn">' + t('Upgrade now') + '</button></div>');
      $('#mfUpdBtn').onclick = hardUpdate;
    } else if (manual) toast(t('You are on the latest version') + ' (' + VERSION + ')');
  } catch (e) { if (manual) toast('Offline – could not check'); }
}
async function hardUpdate() { // clears only app files, never your entries or photos
  try {
    if (window.caches) for (const k of await caches.keys()) await caches.delete(k);
    if (navigator.serviceWorker) for (const r of await navigator.serviceWorker.getRegistrations()) await r.unregister();
  } catch (e) {}
  location.href = location.pathname + '?v=' + Date.now();
}

/* ---------- header, sheet, menu ---------- */
function init(role, onData) {
  const s = session();
  if (!s) { location.replace('index.html'); return null; }
  if (role !== s.role && s.role !== 'admin') { location.replace(page(s.role)); return null; }
  document.title = t(ROLES[role].label) + ' · Millflow';
  const back = s.role === 'admin' && role !== 'admin';
  document.body.insertAdjacentHTML('afterbegin',
    '<header class="top">' + (back ? '<a class="ibtn" href="admin.html" aria-label="Back to admin">‹</a>' : '<img src="images/icon-192.png" alt="">') +
    '<h1>' + t(ROLES[role].label) + '<small>Millflow · ' + esc(s.name) + '</small></h1><span class="dot" id="mfDot"></span>' +
    '<button class="ibtn" id="mfMenu" aria-label="Menu">☰</button></header>' +
    '<div class="shade" id="mfShade"></div><div class="sheet" id="mfSheet"></div>');
  $('#mfMenu').onclick = openMenu; $('#mfShade').onclick = closeSheet;
  applyLang();
  if (onData) listeners.push(onData);
  setDot(); showInstall(); checkUpdate();
  sync(); setInterval(sync, 60000);
  window.addEventListener('online', () => sync());
  return s;
}
function openSheet(html) { const sh = $('#mfSheet'); sh.innerHTML = html; sh.scrollTop = 0; sh.classList.add('open'); $('#mfShade').classList.add('open'); }
function closeSheet() { $('#mfSheet').classList.remove('open'); $('#mfShade').classList.remove('open'); }
function openMenu() {
  const s = session();
  const status = !SCRIPT_URL ? t('Prototype mode – entries are saved on this phone only.')
    : (online === false ? 'Offline' : 'Connected') + ' · ' + (db.lastSync ? 'last sync ' + fmtT(db.lastSync) : 'not synced yet') + (db.outbox.length ? ' · ' + db.outbox.length + ' pending' : '');
  openSheet(
    '<div class="who"><img src="images/icon-192.png" alt=""><div><b>' + esc(s.name) + '</b><div class="m">@' + esc(s.u) + ' · ' + t(ROLES[s.role].label) + '</div></div></div>' +
    '<h3>' + t('Language') + '</h3><div class="seg sm" id="mfLs"><button data-v="en"' + (lang() === 'en' ? ' class="on"' : '') + '>English</button><button data-v="hi"' + (lang() === 'hi' ? ' class="on"' : '') + '>हिंदी</button></div>' +
    '<h3>' + t('Data') + '</h3><p class="m">' + status + '</p>' +
    (SCRIPT_URL ? '<button class="btn ghost" id="mfSync">' + t('Sync now') + '</button>' : '') +
    '<h3>' + t('App') + '</h3>' +
    (standalone() ? '' : '<button class="btn ghost" id="mfIns">' + t('Install Millflow on this phone') + '</button>') +
    '<button class="btn ghost" id="mfUpdChk">' + t('Check for update') + '</button>' +
    '<button class="btn red" id="mfOut">' + t('Logout') + '</button>' +
    '<div class="about"><a class="wlogo" href="https://weavesolution.com/" target="_blank" rel="noopener"><img src="https://weavesolution.com/assets/logo.png" alt="Weave Solutions"></a>' +
    '<p class="m" style="margin-top:8px">Millflow v' + VERSION + ' · Designed &amp; developed by <a href="https://weavesolution.com/" target="_blank" rel="noopener">Weave Solutions</a></p></div>');
  seg($('#mfLs'), v => { if (v !== lang()) toggleLang(); });
  $('#mfSync') && ($('#mfSync').onclick = () => { closeSheet(); sync(true); });
  $('#mfIns') && ($('#mfIns').onclick = () => { closeSheet(); install(); });
  $('#mfUpdChk').onclick = () => { closeSheet(); checkUpdate(true); };
  $('#mfOut').onclick = logout;
}

function resetDemo() { if (SCRIPT_URL) return; Object.assign(db, seed()); save(); emit(); }

window.MF = {
  VERSION, ROLES, COLS, MILL, demo: !SCRIPT_URL, $, esc, t, lang, toggleLang, applyLang, dayKey, fmtD, fmtT, fmtDT, num, fmtN, vno, uid, toast, live, cell,
  session, page, login, logout, init, sync, add, cancel, canCancel, setMasters, saveUser, resetDemo, detail, slip, openSheet, closeSheet,
  rows: k => db[k], masters: () => db.masters, users: () => db.users,
  uniq, fill, options, geneOptions, stock, inside, seg, clock, install, photoPicker, showPhotos, refs,
  suggest, watchVehicle, micBar, parseVoice, put
};
})();

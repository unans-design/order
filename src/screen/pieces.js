
const KEY = 'design-order-v2';
const COMMON_PASS = '----';   // 시제품용 직원 공용 비밀번호
const ADMIN_PASS = '----';    // 시제품용 관리자 비밀번호
const STATUS = ['접수', '발주완료', '보류', '취소'];
const DOW = '일월화수목금토';
const DAY = 86400000;
const BRANDS = [
  { id: 'jerong', name: '제롱쿠키', mono: '제', stores: [{ id: 'jerong-aewol', name: '제롱쿠키 애월' }] },
  { id: 'mipo', name: '미포집', mono: '미', soon: '지점 6곳 · 준비 중', stores: [] },
  { id: 'mumu', name: '후스후무무', mono: '후', soon: '준비 중', stores: [] }
];
const STORES = BRANDS.flatMap(b => b.stores);
const CATS = [['sticker', '스티커'], ['pkg', '패키지 품목'], ['uniform', '유니폼'], ['etc', '기타']];
function byCat(list) { return CATS.map(c => [c[0], c[1], list.filter(i => (CATS.some(x => x[0] === i.cat) ? i.cat : 'etc') === c[0])]).filter(g => g[2].length); }
const storeName = id => (STORES.find(s => s.id === id) || { name: id || '' }).name;

const ART = {
  sticker: '<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="24" fill="var(--lava)"/><circle cx="32" cy="32" r="17" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="3 4"/><text x="32" y="38" text-anchor="middle" font-size="16" font-weight="800" fill="#fff" font-family="sans-serif">J</text></svg>',
  seal: '<svg viewBox="0 0 64 64"><rect x="8" y="24" width="48" height="16" rx="3" fill="var(--lava)"/><rect x="26" y="24" width="12" height="16" fill="#fff" opacity=".35"/></svg>',
  card: '<svg viewBox="0 0 64 64"><rect x="10" y="16" width="44" height="30" rx="4" fill="var(--bg)" stroke="var(--lava)" stroke-width="2.5"/><circle cx="20" cy="26" r="4" fill="var(--lava)"/><path d="M28 25h18M28 31h14M16 38h30" stroke="var(--lava)" stroke-width="2" stroke-linecap="round" opacity=".6"/></svg>',
  box: '<svg viewBox="0 0 64 64"><path d="M10 26l22-10 22 10v20L32 56 10 46z" fill="var(--lava)"/><path d="M10 26l22 10 22-10M32 36v20" stroke="#fff" stroke-width="2" fill="none" opacity=".55"/></svg>',
  bag: '<svg viewBox="0 0 64 64"><path d="M24 24v-4a8 8 0 0116 0v4" stroke="var(--lava)" stroke-width="3" fill="none"/><path d="M14 24h36l-3 30H17z" fill="var(--lava)"/><circle cx="32" cy="38" r="5" fill="#fff" opacity=".8"/></svg>',
  pouch: '<svg viewBox="0 0 64 64"><path d="M18 14l4 3 4-3 4 3 4-3 4 3 4-3 4 3v34a3 3 0 01-3 3H21a3 3 0 01-3-3z" fill="var(--lava)" opacity=".85"/><rect x="24" y="30" width="16" height="12" rx="2" fill="#fff" opacity=".7"/></svg>',
  custom: '<svg viewBox="0 0 64 64"><rect x="14" y="14" width="36" height="36" rx="10" fill="none" stroke="var(--lava)" stroke-width="2.5" stroke-dasharray="4 4"/><path d="M32 24v16M24 32h16" stroke="var(--lava)" stroke-width="3" stroke-linecap="round"/></svg>'
};
const ICON = {
  back: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M15 5l-7 7 7 7" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  check: '<svg width="36" height="36" viewBox="0 0 24 24" fill="none"><path d="M5 12.5l4.5 4.5L19 7.5" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  lock: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none"><rect x="5" y="10" width="14" height="10" rx="3" fill="#fff"/><path d="M8 10V8a4 4 0 018 0v2" stroke="#fff" stroke-width="2"/></svg>',
  cam: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M4 8h3l2-3h6l2 3h3v11H4z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><circle cx="12" cy="13" r="3.5" stroke="currentColor" stroke-width="1.8"/></svg>'
};

/*SEED*/
function seedData(now) {
  const at = (d, h) => { const x = new Date(now - d * DAY); x.setHours(h || 11, 20, 0, 0); return x.getTime(); };
  const S = 'jerong-aewol';
  const items = [
    { id: 'i1', name: '로고 원형 스티커', spec: 'Ø40mm · 유광 아트지', unit: '롤', per: '1롤 500매', lead: 5, art: 'sticker', on: true, stores: [S], sort: 1 },
    { id: 'i2', name: '봉합 실링 스티커', spec: '20×60mm · 크라프트지', unit: '롤', per: '1롤 1,000매', lead: 5, art: 'seal', on: true, stores: [S], sort: 2 },
    { id: 'i3', name: '제품 설명 카드', spec: '90×55mm · 국문/영문 양면', unit: '묶음', per: '1묶음 500매', lead: 4, art: 'card', on: true, stores: [S], sort: 3 },
    { id: 'i4', name: '6구 선물 박스', spec: '180×120×45mm · 로고 박', unit: '묶음', per: '1묶음 50개', lead: 21, art: 'box', on: true, stores: [S], sort: 4 },
    { id: 'i5', name: '쇼핑백 (소)', spec: '200×250×100mm · 로고 1도', unit: '묶음', per: '1묶음 50장', lead: 14, art: 'bag', on: true, stores: [S], sort: 5 },
    { id: 'i6', name: '개별 포장 봉투', spec: 'OPP 70×100mm · 로고 인쇄', unit: '묶음', per: '1묶음 1,000장', lead: 10, art: 'pouch', on: true, stores: [S], sort: 6 }
  ];
  const it = id => items.find(i => i.id === id);
  const L = (id, q) => { const i = it(id); return { itemId: id, name: i.name, qty: q, unit: i.unit, lead: i.lead }; };
  const plan = [
    [85, '전갑순', [['i1', 2], ['i3', 1]]], [78, '김하늘', [['i5', 4]]], [66, '박도윤', [['i1', 2], ['i2', 2]]],
    [52, '전갑순', [['i3', 1], ['i6', 2]]], [47, '김하늘', [['i1', 3]]], [40, '박도윤', [['i4', 2], ['i5', 3]]],
    [29, '전갑순', [['i1', 2], ['i2', 2]]], [18, '김하늘', [['i3', 1], ['i5', 4]]], [10, '전갑순', [['i1', 2]]],
    [6, '박도윤', [['i6', 2], ['i2', 3]]], [1, '전갑순', [['i1', 2], ['i3', 1]], '주말 행사용이라 가능하면 빨리 부탁드려요'], [0, '김하늘', [['i4', 1]]]
  ];
  const orders = plan.map((p, k) => {
    const open = p[0] <= 1;
    return { id: 'o' + (1001 + k), no: 1001 + k, at: at(p[0], 10 + (k % 6)), store: S, who: p[1], memo: p[3] || '', status: open ? 0 : 1,
      doneAt: open ? 0 : at(p[0] - 1, 15), lines: p[2].map(l => L(l[0], l[1])) };
  });
  orders.push(
    { id: 'o1013', no: 1013, at: at(12, 13), store: S, who: '박도윤', memo: '', status: 2, doneAt: 0, holdAt: at(9, 16), lines: [L('i5', 2)],
      note: { type: 'hold', text: '사무장님 지침으로 쇼핑백 디자인 변경 확정 후 발주할게요. 잠시 대기 부탁드려요.', at: at(9, 16) } },
    { id: 'o1014', no: 1014, at: at(20, 10), store: S, who: '김하늘', memo: '', status: 3, doneAt: 0, cancelAt: at(15, 17), lines: [L('i4', 1)],
      note: { type: 'cancel', text: '이번 시즌 선물 박스는 기존 재고로 운영하기로 해서 취소합니다.', at: at(15, 17) } }
  );
  const staff = ['전갑순', '김하늘', '박도윤'].map((n, k) => ({ id: 's' + (k + 1), store: S, name: n }));
  const requests = [{ id: 'r1', at: at(0, 9), store: S, who: '박도윤', name: '크리스마스 한정 스티커', qty: '300매',
    desc: '12월 한정 패키지에 붙일 원형 스티커예요. 기존 로고 스티커와 같은 크기면 좋겠어요.', need: '', photo: '', state: 'wait' }];
  return { items, orders, staff, requests };
}
/*ENDSEED*/

/* ---------- storage: shared db when available, this device otherwise ---------- */
const COLS = ['items', 'staff', 'orders', 'requests'];
let D = { items: [], staff: [], orders: [], requests: [] };
let MODE = 'loading', db = null, writeBlocked = false;

function loadLocal() { try { const s = localStorage.getItem(KEY + '-data'); return s ? JSON.parse(s) : null; } catch (e) { return null; } }
function saveLocal() { try { localStorage.setItem(KEY + '-data', JSON.stringify(D)); } catch (e) { } }
function startLocal() { if (MODE === 'local') return; MODE = 'local'; D = loadLocal() || seedData(Date.now()); saveLocal(); render(); }

async function init() {
  render();
  const timer = setTimeout(() => { if (MODE === 'loading') startLocal(); }, 10000);
  try { db = (window.claude && window.claude.use) ? await window.claude.use('db') : null; } catch (e) { db = null; }
  if (!db) { clearTimeout(timer); return startLocal(); }
  const got = {};
  COLS.forEach(c => {
    db.collection(c).onSnapshot(s => {
      if (MODE === 'local') return;
      D[c] = s.docs.map(d => Object.assign({}, d.data(), { id: d.id }));
      got[c] = 1;
      if (MODE === 'loading' && Object.keys(got).length === COLS.length) { MODE = 'db'; clearTimeout(timer); }
      if (MODE === 'db') render();
    }, e => {
      if (MODE === 'loading') { clearTimeout(timer); startLocal(); } else toast('데이터를 불러오지 못했어요. 잠시 후 다시 열어 주세요');
    });
  });
}
async function put(col, id, obj) {
  const body = Object.assign({}, obj); delete body.id;
  if (MODE === 'db') {
    try { await db.collection(col).doc(id).set(body); return true; }
    catch (e) { dbErr(e); return false; }
  }
  const a = D[col], i = a.findIndex(x => x.id === id), v = Object.assign({}, body, { id });
  if (i >= 0) a[i] = v; else a.push(v);
  saveLocal(); render(); return true;
}
async function del(col, id) {
  if (MODE === 'db') { try { await db.collection(col).doc(id).delete(); return true; } catch (e) { dbErr(e); return false; } }
  D[col] = D[col].filter(x => x.id !== id); saveLocal(); render(); return true;
}
function dbErr(e) {
  const c = e && e.code;
  if (c === 'invalid_argument') { writeBlocked = true; toast('저장 권한이 없어요. 페이지 주인에게 편집 권한을 요청해 주세요'); }
  else if (c === 'quota_exceeded') toast('저장 공간이 가득 찼어요. 지난 기록을 정리해 주세요');
  else toast('저장하지 못했어요. 잠시 후 다시 시도해 주세요');
}
const newId = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const nextNo = () => D.orders.reduce((m, o) => Math.max(m, o.no || 0), 1000) + 1;

/* ---------- helpers ---------- */
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function safeImg(u) { return typeof u === 'string' && (/^data:image\/(png|jpe?g|gif|webp);base64,/.test(u) || /^img\/[a-z0-9_]+\.jpg$/.test(u)) ? u : ''; }
function addBiz(ts, n) { const r = new Date(ts); let c = 0; while (c < n) { r.setDate(r.getDate() + 1); const w = r.getDay(); if (w !== 0 && w !== 6) c++; } return r; }
function fmt(d) { d = new Date(d); return (d.getMonth() + 1) + '월 ' + d.getDate() + '일 (' + DOW[d.getDay()] + ')'; }
function fmtMD(d) { d = new Date(d); return (d.getMonth() + 1) + '.' + d.getDate(); }
function fmtShort(ts) { const d = new Date(ts); return (d.getMonth() + 1) + '.' + d.getDate() + ' ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); }
function fmtNeed(v) { if (!v) return ''; const d = new Date(v + 'T00:00:00'); return isNaN(d) ? esc(v) : fmt(d); }
function item(id) { return D.items.find(i => i.id === id); }
function art(it) { const p = it && safeImg(it.photo); return p ? '<img src="' + p + '" alt="">' : (ART[it && it.art] || ART.custom); }
function orderLead(o) { const ls = (o.lines || []).map(l => l.lead).filter(x => x != null); return ls.length && ls.length === o.lines.length ? Math.max.apply(null, ls) : null; }
function orderEta(o) { const l = orderLead(o); return l == null ? null : addBiz(o.status === 1 && o.doneAt ? o.doneAt : Date.now(), l); }
function lineQty(l) { return l.qtyText ? l.qtyText : nf(l.qty) + (l.unit || ''); }
function lineOpts(l) { return (l.opts || []).filter(x => x.qty > 0).map(x => esc(x.name) + ' ' + nf(x.qty)).join(' · '); }
function lineRow(l) { const o = lineOpts(l); return '<div><span>' + esc(l.name) + (o ? '<br><small style="color:var(--sub);font-size:12px">' + o + '</small>' : '') + '</span><span>' + esc(lineQty(l)) + '</span></div>'; }
function cartQty(id) { const c = V.cart[id]; return typeof c === 'object' && c ? Object.values(c).reduce((a, b) => a + b, 0) : (c || 0); }
function leadTxt(it) { return it.leadLabel ? '제작 ' + esc(it.leadLabel) : it.lead ? '제작 ' + esc(it.lead) + '일' : '제작 기간 확인 중'; }
function nf(n) { return Number(n || 0).toLocaleString('ko-KR'); }
const CARET = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M6 9l6 6 6-6" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function qChoices(it) { if (Array.isArray(it.choices) && it.choices.length) return it.choices.map(Number).filter(n => n > 0); const mn = it.min || 1; return Array.from({ length: 10 }, (_, i) => mn * (i + 1)); }
function qBtn(key, it, cur, label) {
  const open = V.qopen === key;
  let h = '<div class="qdd' + (cur ? ' on' : '') + (open ? ' open' : '') + '"><button class="qsel" data-act="qopen" data-k="' + esc(key) + '" aria-expanded="' + open + '" aria-label="' + esc(label) + ' 수량">' +
    '<span>' + (cur ? nf(cur) + esc(it.unit) : (it.min ? '<small>최소</small> ' + nf(it.min) + esc(it.unit) : '수량 고르기')) + '</span>' + CARET + '</button>';
  if (open) h += '<div class="qlist" role="listbox">' + qChoices(it).map(v => '<button role="option" aria-selected="' + (v === cur) + '" class="' + (v === cur ? 'on' : '') + '" data-act="qpick" data-k="' + esc(key) + '" data-v="' + v + '">' + nf(v) + esc(it.unit) + '</button>').join('') +
    (cur ? '<button class="none" data-act="qpick" data-k="' + esc(key) + '" data-v="0">빼기</button>' : '') + '</div>';
  return h + '</div>';
}
function qList() { return ''; }
function qMax(it) { return (it.min || 1) + (it.step || 1) * 50; }
function stepQ(it, cur, d) { const mn = it.min || 1, st = it.step || 1; if (d > 0) return cur ? Math.min(qMax(it), cur + st) : mn; return cur <= mn ? 0 : cur - st; }
function etaTxt(it) { return it.lead ? ' · 오늘 발주 시 <b>' + fmt(addBiz(Date.now(), it.lead)) + '</b>' + (it.leadPlus ? ' 이후' : '') + ' 도착 예정' : ''; }
const byAt = (a, b) => (b.at || 0) - (a.at || 0);
const sortItems = a => a.slice().sort((x, y) => (x.sort || 99) - (y.sort || 99) || String(x.name).localeCompare(y.name));

/* ---------- view state ---------- */
const LS = { get(k) { try { return JSON.parse(localStorage.getItem(KEY + k)); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(KEY + k, JSON.stringify(v)); } catch (e) { } }, del(k) { try { localStorage.removeItem(KEY + k); } catch (e) { } } };
let V = { app: 'staff', view: 'lock', tab: 'order', cart: {}, sheet: null, photo: '', last: null, err: '', toast: '',
  selStore: STORES[0].id, atab: 'orders', astore: 'all', ostat: 0, month: mkey(Date.now()), armDel: '' };
function mkey(ts) { const d = new Date(ts); return d.getFullYear() * 12 + d.getMonth(); }
let ME = LS.get('-me');
function route() {
  V.app = location.hash === '#admin' ? 'admin' : 'staff';
  V.sheet = null; V.err = '';
  if (V.app === 'admin') V.view = LS.get('-admin') ? 'admin' : 'alock';
  else V.view = ME ? 'store' : (LS.get('-pass') ? 'login' : 'lock');
  render(); window.scrollTo(0, 0);
}
window.addEventListener('hashchange', route);

function bar(title, back, right) {
  return '<header class="bar">' + (back ? '<button class="back" data-act="go" data-v="' + back + '" aria-label="뒤로">' + ICON.back + '</button>' : '') +
    '<span class="bar-title">' + title + '</span>' + (right || '') + '</header>';
}
function track(s) {
  return '<div class="track"><div class="bars"><i class="f"></i><i class="' + (s >= 1 ? 'f' : '') + '"></i></div><div class="labs"><span class="' + (s === 0 ? 'f' : '') + '">접수</span><span class="' + (s === 1 ? 'f' : '') + '">발주완료</span></div></div>';
}

/* ================= STAFF ================= */
function vLock() {
  return '<section class="lock"><div class="mark">' + ICON.lock + '</div>' +
    '<h1>디자인 물품 발주</h1><p class="lead">사내 전용 페이지예요.<br>공용 비밀번호를 입력해 주세요.</p>' +
    '<input id="pin" class="pin" type="password" inputmode="numeric" maxlength="8" autocomplete="off" aria-label="공용 비밀번호">' +
    '<p class="err">' + esc(V.err) + '</p><p class="hint">시제품 비밀번호는 0000이에요</p>' +
    '<div style="margin-top:auto;padding-top:24px"><button class="btn" data-act="unlock">확인</button></div></section>';
}
function vLogin() {
  let o = '';
  BRANDS.forEach(b => {
    if (b.soon) o += '<button class="opt" disabled><span class="mono off">' + b.mono + '</span><span><b>' + b.name + '</b><small>' + b.soon + '</small></span></button>';
    else b.stores.forEach(s => {
      const on = V.selStore === s.id;
      o += '<button class="opt' + (on ? ' on' : '') + '" data-act="selstore" data-v="' + s.id + '" aria-pressed="' + on + '"><span class="mono">' + b.mono + '</span><span><b>' + s.name + '</b><small>' + b.name + '</small></span><span class="radio"></span></button>';
    });
  });
  return '<section class="pad" style="padding-top:48px"><h1>업장과 이름을<br>알려 주세요</h1><p class="lead">디자인팀에 등록된 이름으로만 들어올 수 있어요.</p></section>' +
    '<div class="form"><div class="field"><span class="lab">업장</span><div class="opts">' + o + '</div></div>' +
    '<div class="field"><label for="l-name">이름</label><input id="l-name" autocomplete="name" placeholder="예: 전갑순"></div>' +
    '<p class="ferr" id="l-err">' + esc(V.err) + '</p></div>' +
    '<div class="cta-wrap"><button class="btn" data-act="login">들어가기</button></div>';
}
function myOrders() { return D.orders.filter(o => o.store === ME.store && o.who === ME.name); }
function noteActive(o) { return o.note && ((o.note.type === 'hold' && o.status === 2) || (o.note.type === 'cancel' && o.status === 3)); }
function noteBox(o) {
  if (!o.note || !o.note.text) return '';
  const c = o.note.type === 'cancel';
  return '<div class="notice' + (c ? ' cancel' : '') + (noteActive(o) ? '' : ' past') + '"><small>' + (c ? '취소 사유' : '디자인팀 안내') + ' · ' + fmtShort(o.note.at) + '</small>' + esc(o.note.text) + '</div>';
}
function myReqs() { return D.requests.filter(r => r.store === ME.store && r.who === ME.name && r.state === 'wait'); }

function vStore() {
  const n = myOrders().filter(o => o.status === 0 || o.status === 2).length + myReqs().length;
  let h = bar(esc(storeName(ME.store)), '', '<span class="me">' + esc(ME.name) + '</span><button class="link" data-act="logout">로그아웃</button>') +
    '<div class="seg" role="tablist"><button role="tab" class="' + (V.tab === 'order' ? 'on' : '') + '" data-act="tab" data-v="order">발주하기</button>' +
    '<button role="tab" class="' + (V.tab === 'history' ? 'on' : '') + '" data-act="tab" data-v="history">내 발주 내역' + (n ? ' <span class="badge">' + n + '</span>' : '') + '</button></div>';
  if (MODE === 'loading') return h + '<div class="loading">불러오는 중이에요</div>';
  if (V.tab === 'history') return h + vHistory();
  const list = sortItems(D.items.filter(i => i.on && (i.stores || []).includes(ME.store)));
  h += '<p class="note">제작 기간은 디자인팀이 발주완료한 날부터 영업일 기준이에요. 인쇄소에서 매장으로 바로 보내 드려요.</p>';
  if (!list.length) h += '<div class="empty">아직 등록된 품목이 없어요</div>';
  const groups = byCat(list);
  if (groups.length > 1) h = h.replace('<p class="note">', '<nav class="catnav" aria-label="카테고리">' + groups.map((g, k) => '<button class="' + (k === 0 ? 'on' : '') + '" data-act="jump" data-v="' + g[0] + '">' + g[1] + '</button>').join('') + '</nav><p class="note">');
  groups.forEach(g => {
  h += '<h2 class="cathd" id="cat-' + g[0] + '">' + g[1] + ' <small>' + g[2].length + '</small></h2><div class="items">';
  g[2].forEach(it => {
    const q = cartQty(it.id), hasOpt = (it.options || []).length > 0;
    let ctl;
    if (hasOpt) {
      const pick = q ? (it.options || []).filter(o => (V.cart[it.id] || {})[o.id] > 0).map(o => esc(o.name) + ' ' + nf(V.cart[it.id][o.id])).join(' · ') : '';
      ctl = q ? '<button class="add" style="background:var(--accent-soft);color:var(--accent)" data-act="opts" data-id="' + esc(it.id) + '">' + nf(q) + esc(it.unit) + ' · 변경</button>'
              : '<button class="add" data-act="opts" data-id="' + esc(it.id) + '">' + esc(it.optLabel || '종류') + ' 고르기</button>';
      if (pick) ctl = '<span style="flex-basis:100%;font-size:12px;color:var(--accent);font-weight:600">' + pick + '</span>' + ctl;
    } else ctl = qBtn('i:' + it.id, it, q, it.name);
    const chip = !it.lead ? '<span class="chip">일정 확인 중</span>' : '<span class="chip ' + (it.lead >= 14 ? 'warn' : 'blue') + '">' + (it.lead >= 14 ? '여유 있게 발주' : '빠른 제작') + '</span>';
    h += '<div class="item"><div class="tile" style="background:var(--bg);border:1px solid var(--line)">' + art(it) + '</div><div>' +
      '<div class="nm">' + esc(it.name) + '</div><div class="spec">' + esc(it.spec) + (it.per ? ' · ' + esc(it.per) : '') + '</div>' +
      '<div class="eta">' + leadTxt(it) + etaTxt(it) + '</div>' +
      '<div class="row">' + chip + ctl + '</div>' + (hasOpt ? '' : qList('i:' + it.id, it, q)) + '</div></div>';
  });
  h += '</div>';
  });
  h += '<button class="newreq" data-act="go" data-v="new"><span class="plus">+</span><span><b>찾는 품목이 없나요?</b><small>신규 발주로 내용과 사진을 보내 주세요</small></span></button>';
  const c = Object.keys(V.cart).filter(k => cartQty(k) > 0).length;
  h += '<div class="cta-wrap"><button class="btn" data-act="review"' + (c ? '' : ' disabled') + '>' + (c ? c + '개 품목 발주하기' : '품목을 담아 주세요') + '</button></div>';
  return h;
}
function staffOrderCard(o) {
  const eta = orderEta(o);
  let h = '<div class="card' + (o.status === 3 ? ' done' : '') + '"><div class="top"><span class="no">No.' + esc(o.no) + ' · ' + fmtShort(o.at) + '</span><span class="pill s' + o.status + '">' + STATUS[o.status] + '</span></div>';
  h += '<h3>' + esc(o.lines[0].name) + (o.lines.length > 1 ? ' 외 ' + (o.lines.length - 1) + '건' : '') + (o.fromReq ? ' <span class="chip lava">신규</span>' : '') + '</h3><div class="lines">';
  o.lines.forEach(l => { h += lineRow(l); });
  h += '</div>';
  if (o.status <= 1) {
    h += track(o.status);
    h += '<div class="who">' + (o.status === 1 ? '인쇄소에서 매장으로 바로 보내요 · ' + (eta ? '<b>' + fmt(eta) + '</b> 도착 예정' : '도착일은 디자인팀이 알려 드려요')
      : '디자인팀이 확인하고 있어요' + (eta ? ' · 지금 발주되면 ' + fmt(eta) + ' 도착' : '')) + '</div>';
  } else if (o.status === 2) h += '<div class="who">디자인팀이 발주를 잠시 멈췄어요. 다시 진행되면 발주완료로 바뀌어요.</div>';
  else h += '<div class="who">이 발주는 진행되지 않아요.</div>';
  h += noteBox(o);
  return h + '</div>';
}
function staffReqCard(r) {
  let h = '<div class="card"><div class="top"><span class="no">신규 요청 · ' + fmtShort(r.at) + '</span><span class="pill sr">검토 중</span></div><h3>' + esc(r.name) + '</h3>' +
    '<div class="lines"><div><span>필요 수량</span><span>' + esc(r.qty) + '</span></div>' + (r.need ? '<div><span>필요한 날짜</span><span>' + fmtNeed(r.need) + '</span></div>' : '') + '</div>';
  if (r.desc) h += '<div class="memo">' + esc(r.desc) + '</div>';
  const p = safeImg(r.photo); if (p) h += '<div class="photo"><img src="' + p + '" alt="참고 사진"></div>';
  return h + '</div>';
}
function vHistory() {
  const rs = myReqs().sort(byAt), os = myOrders().sort(byAt);
  if (!rs.length && !os.length) return '<div class="empty">아직 발주 내역이 없어요</div>';
  return '<div class="cards">' + rs.map(staffReqCard).join('') + os.map(staffOrderCard).join('') + '</div>';
}
function vNew() {
  return bar('신규 발주 요청', 'store') +
    '<section class="pad"><h1>어떤 품목이 필요하세요?</h1><p class="lead">디자인팀이 확인하고 진행 여부를 알려 드려요.</p></section>' +
    '<form class="form" id="nf" novalidate>' +
    '<div class="field"><label for="n-name">품목 이름 <em>*</em></label><input id="n-name" placeholder="예: 크리스마스 한정 스티커"></div>' +
    '<div class="field"><div class="two"><div><label for="n-qty">필요 수량 <em>*</em></label><input id="n-qty" placeholder="예: 300매"></div>' +
    '<div><label for="n-need">필요한 날짜</label><input id="n-need" type="date"></div></div></div>' +
    '<div class="field"><label for="n-desc">상세 내용</label><textarea id="n-desc" placeholder="크기, 용도, 참고할 기존 제품 등을 적어 주세요"></textarea></div>' +
    '<div class="field"><label for="n-photo">참고 사진</label><label class="upload" for="n-photo">' + (V.photo ? '<img src="' + V.photo + '" alt="첨부한 사진">' : ICON.cam + ' 사진 첨부하기') + '<input id="n-photo" type="file" accept="image/*"></label></div>' +
    '<p class="ferr" id="n-err"></p></form>' +
    '<p class="demo">' + esc(storeName(ME.store)) + ' · ' + esc(ME.name) + ' 이름으로 보내요</p>' +
    '<div class="cta-wrap"><button class="btn" data-act="sendreq">요청 보내기</button></div>';
}
function vDone() {
  const o = V.last;
  return '<section class="done"><div class="ck">' + ICON.check + '</div><h1>발주가<br>디자인팀에 전달됐어요</h1>' +
    '<p class="lead">진행 상황은 내 발주 내역에서 볼 수 있어요.</p>' +
    '<div class="box"><div><span>받는 업장</span><span>' + esc(storeName(o.store)) + '</span></div><div><span>발주 번호</span><span>No.' + o.no + '</span></div>' +
    '<div><span>품목</span><span>' + o.lines.length + '개</span></div></div></section>' +
    '<div class="cta-wrap"><div class="btn-row"><button class="btn ghost" data-act="go" data-v="store">계속 발주하기</button><button class="btn" data-act="hist">내역 보기</button></div></div>';
}
function sReview() {
  const lines = D.items.filter(i => cartQty(i.id) > 0);
  const leads = lines.map(i => i.lead).filter(Boolean);
  const maxLead = leads.length === lines.length ? Math.max.apply(null, leads) : null;
  let h = '<div class="grab"></div><h2>발주 내용을 확인해 주세요</h2>' +
    '<div class="dest"><div><span>받는 업장</span><b>' + esc(storeName(ME.store)) + '</b></div><div><span>요청자</span><b>' + esc(ME.name) + '</b></div></div><div class="olines">';
  lines.forEach(i => {
    const o = (i.options || []).filter(x => (V.cart[i.id] || {})[x.id] > 0).map(x => esc(x.name) + ' ' + nf(V.cart[i.id][x.id])).join(' · ');
    h += '<div class="oline"><span>' + esc(i.name) + '<small>' + (o ? o + '<br>' : '') + (i.per ? esc(i.per) + ' · ' : '') + leadTxt(i) + '</small></span><b>' + nf(cartQty(i.id)) + esc(i.unit) + '</b></div>';
  });
  h += '</div><div class="total"><span>오늘 발주완료되면 전체 도착</span><b>' + (maxLead ? fmt(addBiz(Date.now(), maxLead)) + (lines.some(i => i.leadPlus) ? ' 이후' : '') : '디자인팀이 알려 드려요') + '</b></div>' +
    '<form class="form" id="of" novalidate style="padding-top:18px"><div class="field"><label for="o-memo">메모</label><input id="o-memo" placeholder="디자인팀에 전할 말이 있으면 적어 주세요"></div></form>' +
    '<div class="cta-wrap"><div class="btn-row"><button class="btn ghost" data-act="close" style="flex:0 0 96px">취소</button><button class="btn" data-act="place">발주하기</button></div></div>';
  return h;
}
function sOpts(it) {
  const cur = V.optDraft;
  let total = 0, h = '<div class="grab"></div><h2>' + esc(it.optLabel || '종류') + '과 수량을 골라 주세요</h2><p class="sub">' + esc(it.name) + (it.per ? ' · ' + esc(it.per) : '') + '</p><div style="padding:12px 0 0">';
  (it.options || []).forEach(o => {
    const q = cur[o.id] || 0; total += q; const p = safeImg(o.photo);
    h += '<div style="padding:12px 20px;border-bottom:1px solid var(--line)"><div style="display:flex;align-items:flex-start;gap:12px">' + (p ? '<div class="tile" style="width:48px;height:48px;border-radius:14px;background:var(--bg);border:1px solid var(--line)"><img src="' + p + '" alt=""></div>' : '') +
      '<div class="t" style="flex:1;min-width:0"><b style="display:block;font-size:15px">' + esc(o.name) + '</b>' + (o.sub ? '<span style="font-size:13px;color:var(--sub)">' + esc(o.sub) + '</span>' : '') + '</div>' +
      qBtn('o:' + o.id, it, q, o.name) + '</div>' + qList('o:' + o.id, it, q) + '</div>';
  });
  return h + '</div><div class="cta-wrap"><div class="btn-row"><button class="btn ghost" data-act="close" style="flex:0 0 96px">닫기</button><button class="btn" data-act="optsave">' + (total ? '총 ' + nf(total) + esc(it.unit) + ' 담기' : '담지 않기') + '</button></div></div>';
}

/* ================= ADMIN ================= */
function vALock() {
  return '<section class="lock admin"><div class="mark">' + ICON.lock + '</div>' +
    '<h1>발주 관리자</h1><p class="lead">디자인팀 전용 화면이에요.<br>관리자 비밀번호를 입력해 주세요.</p>' +
    '<input id="apin" class="pin" type="password" inputmode="numeric" maxlength="8" autocomplete="off" aria-label="관리자 비밀번호">' +
    '<p class="err">' + esc(V.err) + '</p><p class="hint">시제품 관리자 비밀번호는 1234예요</p>' +
    '<div style="margin-top:auto;padding-top:24px"><button class="btn dark" data-act="aunlock">확인</button></div></section>';
}
const inStore = x => V.astore === 'all' || x.store === V.astore;
const oneStore = () => V.astore === 'all' ? STORES[0].id : V.astore;
const CHEV = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M7 10l5 5 5-5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function scopeNote() { return V.astore === 'all' ? '<p class="note">이 탭은 업장 하나씩 봐요. 지금은 ' + esc(STORES[0].name) + '을 보여 드려요.</p>' : ''; }
function sStore() {
  let h = '<div class="grab"></div><h2>어느 업장을 볼까요?</h2><div class="form" style="padding-top:16px"><div class="opts">' +
    '<button class="opt' + (V.astore === 'all' ? ' on' : '') + '" data-act="setstore" data-v="all"><span class="mono off">전</span><span><b>전체 업장</b><small>업장 ' + STORES.length + '곳</small></span><span class="radio"></span></button>';
  BRANDS.forEach(b => {
    if (b.soon) h += '<button class="opt" disabled><span class="mono off">' + b.mono + '</span><span><b>' + b.name + '</b><small>' + b.soon + '</small></span></button>';
    else b.stores.forEach(s => h += '<button class="opt' + (V.astore === s.id ? ' on' : '') + '" data-act="setstore" data-v="' + s.id + '"><span class="mono">' + b.mono + '</span><span><b>' + esc(s.name) + '</b><small>' + b.name + '</small></span><span class="radio"></span></button>');
  });
  return h + '</div></div><div style="height:24px"></div>';
}
function vAdmin() {
  const os = D.orders.filter(inStore), cm = mkey(Date.now());
  const n0 = os.filter(o => o.status === 0).length, n2 = os.filter(o => o.status === 2).length;
  const n1 = os.filter(o => o.status === 1 && o.doneAt && mkey(o.doneAt) === cm).length;
  const nr = D.requests.filter(r => r.state === 'wait' && inStore(r)).length;
  const isO = V.atab === 'orders';
  const sum = (b, label, tab, st, extra) => '<button class="sum' + (extra || '') + ((tab === 'orders' ? isO && V.ostat === st && (st !== 1 || V.month === cm) : V.atab === tab) ? ' on' : '') + '" data-act="sum" data-tab="' + tab + '" data-st="' + st + '"><b>' + b + '</b><span>' + label + '</span></button>';
  const tabs = [['orders', '발주', n0], ['requests', '신규', nr], ['cycle', '주기'], ['items', '품목'], ['staff', '직원']];
  let h = bar('발주 관리', '', '<button class="link" data-act="alogout">잠그기</button>');
  if (MODE === 'loading') return h + '<div class="loading">불러오는 중이에요</div>';
  h += '<div class="sums">' + sum(n0, '처리할<br>발주', 'orders', 0) + sum(n2, '보류 중', 'orders', 2, n2 ? ' alert' : '') + sum(n1, '이번 달<br>발주완료', 'orders', 1) + sum(nr, '신규<br>요청', 'requests', 0) + '</div>' +
    '<div class="scope"><button class="pick" data-act="pickstore" aria-haspopup="dialog"><b>' + (V.astore === 'all' ? '전체 업장' : esc(storeName(V.astore))) + '</b><small>업장 바꾸기</small>' + CHEV + '</button><hr>' +
    '<div class="seg five" role="tablist">' + tabs.map(t => '<button role="tab" class="' + (V.atab === t[0] ? 'on' : '') + '" data-act="atab" data-v="' + t[0] + '">' + t[1] + (t[2] ? ' <span class="badge">' + t[2] + '</span>' : '') + '</button>').join('') + '</div></div>';
  h += ({ orders: aOrders, requests: aRequests, cycle: aCycle, items: aItems, staff: aStaff })[V.atab]();
  if (MODE === 'local') h += '<div class="foot"><button data-act="reset">시제품 데이터 처음 상태로 되돌리기</button></div>';
  return h;
}
function aOrders() {
  const os = D.orders.filter(inStore);
  const cnt = s => os.filter(o => o.status === s).length;
  const pills = [[0, '접수'], [2, '보류'], [1, '발주완료'], [3, '취소']];
  let h = '<div class="chips">' + pills.map(p => '<button class="' + (V.ostat === p[0] ? 'on' : '') + '" data-act="ostat" data-v="' + p[0] + '">' + p[1] + ' ' + cnt(p[0]) + '</button>').join('') + '</div>';
  let list = os.filter(o => o.status === V.ostat);
  if (V.ostat === 1 || V.ostat === 3) {
    const tsOf = o => V.ostat === 1 ? o.doneAt : o.cancelAt;
    list = list.filter(o => tsOf(o) && mkey(tsOf(o)) === V.month).sort((a, b) => tsOf(b) - tsOf(a));
    const y = Math.floor(V.month / 12), m = V.month % 12 + 1;
    const lines = list.reduce((s, o) => s + o.lines.length, 0);
    h += '<div class="month"><button data-act="month" data-d="-1" aria-label="이전 달">‹</button><span>' + y + '년 ' + m + '월 <small>· ' + list.length + '건 · 품목 ' + lines + '개</small></span>' +
      '<button data-act="month" data-d="1" aria-label="다음 달"' + (V.month >= mkey(Date.now()) ? ' disabled' : '') + '>›</button></div>';
  } else if (V.ostat === 2) list.sort((a, b) => (a.holdAt || 0) - (b.holdAt || 0));
  else list.sort(byAt);
  const empty = { 0: '처리할 발주가 없어요', 2: '보류 중인 발주가 없어요', 1: '이 달에 발주완료한 내역이 없어요', 3: '이 달에 취소한 발주가 없어요' };
  if (!list.length) return h + '<div class="empty">' + empty[V.ostat] + '</div>';
  return h + '<div class="cards">' + list.map(adminOrderCard).join('') + '</div>';
}
function adminOrderCard(o) {
  let h = '<div class="card' + (o.status === 1 || o.status === 3 ? ' done' : '') + '"><div class="top"><span class="no">No.' + esc(o.no) + ' · ' + fmtShort(o.at) + ' 접수</span><span class="pill s' + o.status + '">' + STATUS[o.status] + '</span></div>' +
    '<h3>' + esc(storeName(o.store)) + (o.fromReq ? ' <span class="chip lava">신규</span>' : '') + '</h3><div class="lines">';
  o.lines.forEach(l => { h += lineRow(l); });
  let meta = '요청 <b>' + esc(o.who) + '</b>';
  if (o.status === 1) meta += ' · ' + fmtShort(o.doneAt) + ' 발주완료';
  if (o.status === 3 && o.cancelAt) meta += ' · ' + fmtShort(o.cancelAt) + ' 취소';
  if (o.status === 2 && o.holdAt) { const d = Math.max(0, Math.floor((Date.now() - o.holdAt) / DAY)); meta += ' · <span class="days' + (d >= 7 ? ' late' : '') + '">보류 ' + (d + 1) + '일째</span>'; }
  h += '</div><div class="who">' + meta + '</div>';
  if (o.memo) h += '<div class="memo">' + esc(o.memo) + '</div>';
  h += noteBox(o);
  const b = (act, label, cls, extra) => '<button class="btn-sm ' + cls + '" data-act="' + act + '" data-id="' + esc(o.id) + '"' + (extra || '') + '>' + label + '</button>';
  const acts = {
    0: delBtn(o) + b('reason', '보류', 'grey', ' data-k="hold"') + b('stat', '발주완료', 'solid'),
    2: delBtn(o) + b('stat', '발주완료', 'solid'),
    1: b('reason', '보류로 돌리기', 'grey', ' data-k="hold"'),
    3: delBtn(o) + b('reopen', '접수로 되돌리기', 'grey')
  };
  return h + '<div class="acts">' + acts[o.status] + '</div></div>';
}
function sReason(o, k) {
  const hold = k === 'hold';
  return '<div class="grab"></div><h2>' + (hold ? '보류하는 이유를 적어 주세요' : '취소하는 이유를 적어 주세요') + '</h2>' +
    '<p class="sub">No.' + esc(o.no) + ' · ' + esc(storeName(o.store)) + ' · 요청 ' + esc(o.who) + '<br>적은 내용은 요청한 직원의 발주 내역에 그대로 보여요.</p>' +
    '<form class="form" id="rf" novalidate data-id="' + esc(o.id) + '" data-k="' + k + '"><div class="field"><label for="r-text">' + (hold ? '보류 이유' : '취소 이유') + ' <em>*</em></label>' +
    '<textarea id="r-text" placeholder="' + (hold ? '예: 사무장님 지침으로 잠시 발주 대기합니다' : '예: 기존 재고로 운영하기로 해서 취소합니다') + '"></textarea></div><p class="ferr" id="r-err"></p></form>' +
    '<div class="cta-wrap"><div class="btn-row"><button class="btn ghost" data-act="close" style="flex:0 0 96px">닫기</button><button class="btn' + (hold ? '' : ' dark') + '" data-act="savereason">' + (hold ? '보류하기' : '발주 취소하기') + '</button></div></div>';
}
function aRequests() {
  const rs = D.requests.filter(inStore).sort((a, b) => (a.state !== 'wait') - (b.state !== 'wait') || byAt(a, b));
  let h = '';
  if (!rs.length) return h + '<div class="empty">신규 요청이 없어요</div>';
  return h + '<div class="cards">' + rs.map(r => {
    let c = '<div class="card' + (r.state === 'wait' ? '' : ' done') + '"><div class="top"><span class="no">' + fmtShort(r.at) + '</span><span class="pill sr">' + (r.state === 'wait' ? '검토 중' : r.state === 'fixed' ? '고정 품목 등록' : '이번만 진행') + '</span></div>' +
      '<h3>' + esc(r.name) + '</h3><div class="lines"><div><span>업장</span><span>' + esc(storeName(r.store)) + '</span></div><div><span>필요 수량</span><span>' + esc(r.qty) + '</span></div>' + (r.need ? '<div><span>필요한 날짜</span><span>' + fmtNeed(r.need) + '</span></div>' : '') + '</div>';
    if (r.desc) c += '<div class="memo">' + esc(r.desc) + '</div>';
    const p = safeImg(r.photo); if (p) c += '<div class="photo"><img src="' + p + '" alt="참고 사진"></div>';
    c += '<div class="who">요청 <b>' + esc(r.who) + '</b></div>';
    if (r.state === 'wait') c += '<div class="acts"><button class="btn-sm grey" data-act="once" data-id="' + esc(r.id) + '">이번만 진행</button><button class="btn-sm solid" data-act="fix" data-id="' + esc(r.id) + '">고정 품목으로 등록</button></div>';
    return c + '</div>';
  }).join('') + '</div>';
}
function cycleOf(store, it) {
  const ds = D.orders.filter(o => o.status !== 3 && o.store === store && (o.lines || []).some(l => l.itemId === it.id)).map(o => o.at).sort((a, b) => a - b);
  const qty = D.orders.filter(o => o.status !== 3 && o.store === store).reduce((s, o) => s + (o.lines || []).filter(l => l.itemId === it.id).reduce((t, l) => t + (l.qty || 0), 0), 0);
  const r = { it, ds, n: ds.length, last: ds[ds.length - 1] || null, avg: null, next: null, qty };
  if (ds.length >= 2) { r.avg = Math.round((ds[ds.length - 1] - ds[0]) / DAY / (ds.length - 1)); r.next = r.last + r.avg * DAY; }
  return r;
}
function aCycle() {
  const store = oneStore();
  const its = D.items.filter(i => (i.stores || []).includes(store));
  const now = Date.now(), from = now - 90 * DAY, to = now + 30 * DAY, pos = t => Math.max(0, Math.min(100, (t - from) / (to - from) * 100));
  const rows = its.map(it => cycleOf(store, it)).sort((a, b) => (a.next == null) - (b.next == null) || (a.next || 0) - (b.next || 0));
  let h = scopeNote() + '<p class="note">최근 90일 발주 기록으로 평균 간격을 계산했어요. 다음 예상일이 가까운 품목부터 보여요.</p>';
  if (!rows.length) return h + '<div class="empty">이 업장에 등록된 품목이 없어요</div>';
  h += '<div class="cards" style="padding-top:4px">';
  rows.forEach(r => {
    let chip = '<span class="chip">기록 부족</span>';
    if (r.next != null) {
      const dd = Math.round((r.next - now) / DAY);
      chip = dd < 0 ? '<span class="chip warn">예상일 ' + (-dd) + '일 지남</span>' : dd <= 7 ? '<span class="chip blue">' + (dd === 0 ? '오늘' : dd + '일 뒤') + ' 발주 예상</span>' : '<span class="chip ok">' + dd + '일 뒤 예상</span>';
    }
    let dots = '<i class="today" style="left:' + pos(now) + '%"></i>';
    r.ds.filter(t => t >= from).forEach(t => dots += '<i style="left:' + pos(t) + '%" title="' + fmt(t) + '"></i>');
    if (r.next != null && r.next <= to) dots += '<i class="next" style="left:' + pos(r.next) + '%" title="다음 예상 ' + fmt(r.next) + '"></i>';
    h += '<div class="cyc"><div class="hd"><div class="tile">' + art(r.it) + '</div><div><b>' + esc(r.it.name) + '</b><small>' + esc(r.it.per) + '</small></div>' + chip + '</div>' +
      '<div class="tl">' + dots + '</div><div class="tlab"><span>' + fmtMD(from) + '</span><span>오늘</span><span>' + fmtMD(to) + '</span></div>' +
      '<div class="stats"><div>평균 간격<b>' + (r.avg != null ? r.avg + '일' : '—') + '</b></div><div>마지막 발주<b>' + (r.last ? fmtMD(r.last) : '—') + '</b></div><div>다음 예상<b>' + (r.next ? fmtMD(r.next) : '—') + '</b></div></div>' +
      '<div class="who">지금까지 ' + r.n + '회 · 총 ' + nf(r.qty) + esc(r.it.unit) + '</div></div>';
  });
  return h + '</div>';
}
function aItems() {
  const store = oneStore();
  const its = sortItems(D.items.filter(i => (i.stores || []).includes(store)));
  let h = scopeNote() + '<p class="note">끄면 이 업장 발주 화면에서 숨겨져요. 지난 발주 기록은 그대로 남아요.</p>';
  if (!its.length) return h + '<div class="empty">등록된 품목이 없어요</div>';
  byCat(its).forEach(g => { h += '<div class="grp">' + g[1] + ' · ' + g[2].length + '</div>'; g[2].forEach(it => {
    h += '<div class="irow' + (it.on ? '' : ' off') + '"><div class="tile">' + art(it) + '</div><div class="t"><b>' + esc(it.name) + '</b><span>' + (it.per ? esc(it.per) + ' · ' : '') + leadTxt(it) + ((it.options || []).length ? ' · ' + esc(it.optLabel || '종류') + ' ' + it.options.length + '개' : '') + '</span></div>' +
      '<button class="sw' + (it.on ? ' on' : '') + '" role="switch" aria-checked="' + !!it.on + '" aria-label="' + esc(it.name) + ' 노출" data-act="toggle" data-id="' + esc(it.id) + '"></button></div>';
  }); });
  return h;
}
function aStaff() {
  const store = oneStore();
  const st = D.staff.filter(s => s.store === store).sort((a, b) => String(a.name).localeCompare(b.name, 'ko'));
  let h = scopeNote() + '<p class="note">여기 등록된 이름과 똑같이 입력해야 들어올 수 있어요. 지우면 바로 로그인이 막혀요.</p>' +
    '<div class="addrow"><input id="s-name" placeholder="새 직원 이름" aria-label="새 직원 이름"><button class="btn-sm solid" data-act="addstaff">등록</button></div><div class="grp">' + esc(storeName(store)) + ' · ' + st.length + '명</div>';
  if (!st.length) return h + '<div class="empty">등록된 직원이 없어요</div>';
  st.forEach(s => {
    const armed = V.armDel === s.id;
    h += '<div class="srow"><span class="av">' + esc(String(s.name).slice(0, 1)) + '</span><b>' + esc(s.name) + '</b><button class="btn-sm danger" data-act="delstaff" data-id="' + esc(s.id) + '">' + (armed ? '한 번 더 누르면 삭제' : '삭제') + '</button></div>';
  });
  return h;
}
function sFix(r) {
  return '<div class="grab"></div><h2>고정 품목으로 등록</h2><p class="sub">' + esc(storeName(r.store)) + ' 발주 화면에 바로 보여요. 이번 요청은 접수 목록으로 들어가요.</p>' +
    '<form class="form" id="ff" novalidate data-id="' + esc(r.id) + '">' +
    '<div class="field"><label for="f-name">품목 이름 <em>*</em></label><input id="f-name" value="' + esc(r.name) + '"></div>' +
    '<div class="field"><label for="f-spec">규격</label><input id="f-spec" placeholder="예: Ø40mm · 유광 아트지"></div>' +
    '<div class="field"><div class="two"><div><label for="f-unit">발주 단위 <em>*</em></label><input id="f-unit" placeholder="예: 롤"></div>' +
    '<div><label for="f-lead">제작 기간(영업일) <em>*</em></label><input id="f-lead" type="number" inputmode="numeric" min="1" max="60" placeholder="예: 5"></div></div></div>' +
    '<div class="field"><label for="f-per">단위 기준</label><input id="f-per" placeholder="예: 1롤 500매"></div>' +
    '<div class="field"><label for="f-cat">카테고리</label><select id="f-cat" style="width:100%;background:var(--ground);border-radius:14px;padding:15px 16px;font-size:16px;border:0">' + CATS.map(c => '<option value="' + c[0] + '"' + (c[0] === 'etc' ? ' selected' : '') + '>' + c[1] + '</option>').join('') + '</select></div><p class="ferr" id="f-err"></p></form>' +
    '<div class="cta-wrap"><div class="btn-row"><button class="btn ghost" data-act="close" style="flex:0 0 96px">취소</button><button class="btn" data-act="savefix">등록하기</button></div></div>';
}

/* ---------- render ---------- */
const app = document.getElementById('app');
let lastSheet = null, lastToast = '';
function render() {
  const shEl = app.querySelector('.sheet'), shTop = shEl ? shEl.scrollTop : 0, winY = window.scrollY;
  const anim = V.sheet && V.sheet !== lastSheet, tAnim = V.toast && V.toast !== lastToast;
  lastSheet = V.sheet; lastToast = V.toast;
  const map = { lock: vLock, login: vLogin, store: vStore, new: vNew, done: vDone, alock: vALock, admin: vAdmin };
  const keep = {};
  app.querySelectorAll('input[id]:not([type=file]),textarea[id]').forEach(e => keep[e.id] = e.value);
  const focus = document.activeElement && document.activeElement.id;
  let h = '<main>' + map[V.view]() + '</main>';
  if (V.sheet) h += '<div class="scrim' + (anim ? ' anim' : '') + '" data-act="scrim"><div class="sheet" role="dialog" aria-modal="true">' + V.sheet() + '</div></div>';
  if (V.toast) h += '<div class="toast' + (tAnim ? ' anim' : '') + '" role="status">' + esc(V.toast) + '</div>';
  app.innerHTML = h;
  if (!anim) { const s2 = app.querySelector('.sheet'); if (s2) s2.scrollTop = shTop; window.scrollTo(0, winY); }
  Object.entries(keep).forEach(([k, v]) => { const e = document.getElementById(k); if (e && !e.value) e.value = v; });
  if (focus) { const e = document.getElementById(focus); if (e) e.focus(); }
  else if (V.view === 'lock' || V.view === 'alock') { const p = document.getElementById(V.view === 'lock' ? 'pin' : 'apin'); p && p.focus(); }
}
function go(v) { V.view = v; V.sheet = null; V.err = ''; V.armDel = ''; if (v !== 'new') V.photo = ''; render(); window.scrollTo(0, 0); }
let tt;
function toast(m) { V.toast = m; render(); clearTimeout(tt); tt = setTimeout(() => { V.toast = ''; render(); }, 2200); }
function val(id) { const e = document.getElementById(id); return e ? e.value.trim() : ''; }
function clearField(id) { const e = document.getElementById(id); if (e) e.value = ''; }

app.addEventListener('click', e => {
  const t = e.target.closest('[data-act]');
  if (!t) return;
  const a = t.dataset.act, id = t.dataset.id;
  if (a !== 'cancel' && a !== 'delstaff') V.armDel = '';
  switch (a) {
    case 'scrim': if (e.target === t) { V.sheet = null; render(); } return;
    case 'go': return go(t.dataset.v);
    case 'unlock': return unlock();
    case 'selstore': V.selStore = t.dataset.v; return render();
    case 'login': return login();
    case 'logout': ME = null; LS.del('-me'); V.cart = {}; V.tab = 'order'; return go('login');
    case 'tab': V.tab = t.dataset.v; return render();
    case 'hist': V.tab = 'history'; return go('store');
    case 'qty': { const q = stepQ(item(id), V.cart[id] || 0, Number(t.dataset.d)); if (q) V.cart[id] = q; else delete V.cart[id]; return render(); }
    case 'jump': { const el = document.getElementById('cat-' + t.dataset.v); app.querySelectorAll('.catnav button').forEach(b => b.classList.toggle('on', b === t)); if (el) el.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }); return; }
    case 'qopen': {
      const k = t.dataset.k, box = t.closest('.qdd');
      app.querySelectorAll('.qdd.open').forEach(d => { d.classList.remove('open'); const l = d.querySelector('.qlist'); l && l.remove(); d.querySelector('.qsel').setAttribute('aria-expanded', 'false'); });
      if (V.qopen === k) { V.qopen = ''; return; }
      V.qopen = k;
      const it = k[0] === 'i' ? item(k.slice(2)) : item(V.optItem);
      const cur = k[0] === 'i' ? (V.cart[k.slice(2)] || 0) : (V.optDraft[k.slice(2)] || 0);
      const tmp = document.createElement('div'); tmp.innerHTML = qBtn(k, it, cur, '');
      const list = tmp.querySelector('.qlist');
      box.classList.add('open'); t.setAttribute('aria-expanded', 'true'); box.appendChild(list);
      const on = list.querySelector('.on'); if (on) list.scrollTop = on.offsetTop - 2;
      return;
    }
    case 'qpick': { const k = t.dataset.k, v = Number(t.dataset.v), oid = k.slice(2); V.qopen = '';
      if (k[0] === 'i') { if (v) V.cart[oid] = v; else delete V.cart[oid]; } else V.optDraft[oid] = v;
      return render(); }
    case 'opts': { const it = item(id); V.qopen = ''; V.optItem = id; V.optDraft = Object.assign({}, V.cart[id] || {}); V.sheet = () => sOpts(it); return render(); }
    case 'optq': { const o = t.dataset.o; V.optDraft[o] = stepQ(item(V.optItem), V.optDraft[o] || 0, Number(t.dataset.d)); return render(); }
    case 'optsave': { const d = {}; Object.entries(V.optDraft).forEach(([k, v]) => { if (v > 0) d[k] = v; }); if (Object.keys(d).length) V.cart[V.optItem] = d; else delete V.cart[V.optItem]; V.sheet = null; return render(); }
    case 'review': V.sheet = sReview; return render();
    case 'close': V.sheet = null; return render();
    case 'place': return place();
    case 'sendreq': return sendReq();
    case 'aunlock': return aunlock();
    case 'alogout': LS.del('-admin'); return go('alock');
    case 'atab': V.atab = t.dataset.v; return render();
    case 'astore': V.astore = t.dataset.v; return render();
    case 'ostat': V.ostat = Number(t.dataset.v); V.month = mkey(Date.now()); return render();
    case 'sum': V.atab = t.dataset.tab; if (V.atab === 'orders') { V.ostat = Number(t.dataset.st); V.month = mkey(Date.now()); } return render();
    case 'month': V.month = Math.min(mkey(Date.now()), V.month + Number(t.dataset.d)); return render();
    case 'pickstore': V.sheet = sStore; return render();
    case 'setstore': V.astore = t.dataset.v; V.sheet = null; return render();
    case 'stat': return setStat(id, 1);
    case 'reason': { const o = D.orders.find(x => x.id === id), k = t.dataset.k; V.sheet = () => sReason(o, k); render(); const ta = document.getElementById('r-text'); ta && ta.focus(); return; }
    case 'savereason': return saveReason();
    case 'reopen': return reopen(id);
    case 'toggle': { const it = item(id); return put('items', id, Object.assign({}, it, { on: !it.on })); }
    case 'once': return once(id);
    case 'fix': { const r = D.requests.find(x => x.id === id); V.sheet = () => sFix(r); return render(); }
    case 'savefix': return saveFix();
    case 'addstaff': return addStaff();
    case 'delstaff': if (V.armDel !== id) { V.armDel = id; return render(); } V.armDel = ''; return del('staff', id).then(ok => ok && toast('직원을 삭제했어요'));
    case 'reset': D = seedData(Date.now()); V.cart = {}; saveLocal(); return toast('처음 상태로 되돌렸어요');
  }
});
app.addEventListener('keydown', e => {
  if (e.key === 'Enter') {
    if (e.target.id === 'pin') unlock(); else if (e.target.id === 'apin') aunlock();
    else if (e.target.id === 'l-name') login(); else if (e.target.id === 's-name') addStaff();
  }
  if (e.key === 'Escape' && V.sheet) { V.sheet = null; render(); }
});
app.addEventListener('change', e => {
  if (e.target.id !== 'n-photo' || !e.target.files[0]) return;
  const img = new Image(), url = URL.createObjectURL(e.target.files[0]);
  img.onload = () => {
    const s = Math.min(1, 720 / Math.max(img.width, img.height)), c = document.createElement('canvas');
    c.width = Math.round(img.width * s); c.height = Math.round(img.height * s); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    V.photo = c.toDataURL('image/jpeg', 0.75); URL.revokeObjectURL(url); render();
  };
  img.onerror = () => { URL.revokeObjectURL(url); toast('이 사진은 열 수 없어요. 다른 사진을 골라 주세요'); };
  img.src = url;
});

function unlock() {
  if (val('pin') === COMMON_PASS) { LS.set('-pass', 1); go('login'); }
  else { V.err = '비밀번호가 맞지 않아요. 다시 입력해 주세요.'; clearField('pin'); render(); }
}
function aunlock() {
  if (val('apin') === ADMIN_PASS) { LS.set('-admin', 1); go('admin'); }
  else { V.err = '비밀번호가 맞지 않아요. 다시 입력해 주세요.'; clearField('apin'); render(); }
}
function login() {
  const name = val('l-name'), err = document.getElementById('l-err');
  if (MODE === 'loading') { err.textContent = '아직 불러오는 중이에요. 잠시 후 다시 눌러 주세요.'; return; }
  if (!name) { err.textContent = '이름을 입력해 주세요.'; return; }
  if (!D.staff.some(s => s.store === V.selStore && s.name === name)) {
    err.textContent = storeName(V.selStore) + '에 등록된 이름이 아니에요. 업장과 이름을 다시 확인해 주세요.'; return;
  }
  ME = { store: V.selStore, name }; LS.set('-me', ME); V.tab = 'order'; go('store');
}
async function place() {
  const lines = D.items.filter(i => cartQty(i.id) > 0).map(i => {
    const l = { itemId: i.id, name: i.name, qty: cartQty(i.id), unit: i.unit, lead: i.lead || null };
    if ((i.options || []).length) l.opts = i.options.filter(o => (V.cart[i.id] || {})[o.id] > 0).map(o => ({ id: o.id, name: o.name, qty: V.cart[i.id][o.id] }));
    return l;
  });
  const id = newId('o');
  const o = { no: nextNo(), at: Date.now(), store: ME.store, who: ME.name, memo: val('o-memo'), status: 0, doneAt: 0, lines };
  const btn = document.querySelector('[data-act="place"]'); if (btn) btn.disabled = true;
  if (!(await put('orders', id, o))) { if (btn) btn.disabled = false; return; }
  V.cart = {}; V.last = Object.assign({ id }, o); go('done');
}
async function sendReq() {
  const name = val('n-name'), qty = val('n-qty'), err = document.getElementById('n-err');
  if (!name) { err.textContent = '품목 이름을 적어 주세요.'; return document.getElementById('n-name').focus(); }
  if (!qty) { err.textContent = '필요 수량을 적어 주세요.'; return document.getElementById('n-qty').focus(); }
  const ok = await put('requests', newId('r'), { at: Date.now(), store: ME.store, who: ME.name, name, qty, desc: val('n-desc'), need: val('n-need'), photo: V.photo, state: 'wait' });
  if (!ok) return;
  V.photo = ''; V.tab = 'history'; go('store'); toast('신규 요청을 보냈어요');
}
async function setStat(id) {
  const o = D.orders.find(x => x.id === id);
  const ok = await put('orders', id, Object.assign({}, o, { status: 1, doneAt: Date.now() }));
  if (ok) toast('No.' + o.no + ' · 발주완료로 바꿨어요');
}
async function saveReason() {
  const f = document.getElementById('rf'), text = val('r-text'), k = f.dataset.k;
  if (!text) { document.getElementById('r-err').textContent = '이유를 적어 주세요. 요청한 직원이 이 내용을 보게 돼요.'; return; }
  const o = D.orders.find(x => x.id === f.dataset.id), now = Date.now();
  const log = (o.log || []).concat([{ type: k, text, at: now }]);
  const upd = k === 'hold' ? { status: 2, holdAt: now, doneAt: 0 } : { status: 3, cancelAt: now };
  const ok = await put('orders', o.id, Object.assign({}, o, upd, { note: { type: k, text, at: now }, log }));
  if (ok) { V.sheet = null; toast('No.' + o.no + ' · ' + (k === 'hold' ? '보류했어요' : '취소했어요')); }
}
async function reopen(id) {
  const o = D.orders.find(x => x.id === id);
  if (await put('orders', id, Object.assign({}, o, { status: 0, cancelAt: 0 }))) toast('No.' + o.no + ' · 접수로 되돌렸어요');
}
function reqOrder(r, line) {
  return { no: nextNo(), at: Date.now(), store: r.store, who: r.who, memo: r.desc || '', status: 0, doneAt: 0, lines: [line], fromReq: true };
}
async function once(id) {
  const r = D.requests.find(x => x.id === id);
  if (!(await put('orders', newId('o'), reqOrder(r, { name: r.name, qty: 0, qtyText: r.qty, unit: '', lead: null })))) return;
  await put('requests', id, Object.assign({}, r, { state: 'once' }));
  toast('접수 목록에 넣었어요');
}
async function saveFix() {
  const f = document.getElementById('ff'), r = D.requests.find(x => x.id === f.dataset.id), err = document.getElementById('f-err');
  const name = val('f-name'), unit = val('f-unit'), lead = parseInt(val('f-lead'), 10);
  if (!name || !unit || !(lead > 0)) { err.textContent = '품목 이름, 발주 단위, 제작 기간을 채워 주세요.'; return; }
  const iid = newId('i');
  const it = { name, cat: val('f-cat') || 'etc', spec: val('f-spec') || '규격 미정', unit, per: val('f-per') || '1' + unit, lead, art: 'custom', photo: safeImg(r.photo), on: true, stores: [r.store], sort: 50 };
  if (!(await put('items', iid, it))) return;
  await put('orders', newId('o'), reqOrder(r, { itemId: iid, name, qty: 0, qtyText: r.qty, unit, lead }));
  await put('requests', r.id, Object.assign({}, r, { state: 'fixed' }));
  V.sheet = null; toast('고정 품목으로 등록했어요');
}
async function addStaff() {
  const name = val('s-name'), store = V.astore === 'all' ? STORES[0].id : V.astore;
  if (!name) return toast('이름을 입력해 주세요');
  if (D.staff.some(s => s.store === store && s.name === name)) return toast('이미 등록된 이름이에요');
  clearField('s-name');
  if (await put('staff', newId('s'), { store, name })) toast(name + ' 님을 등록했어요');
}

let scrollTick = false;
window.addEventListener('scroll', () => {
  if (scrollTick) return; scrollTick = true;
  requestAnimationFrame(() => {
    scrollTick = false;
    const hs = app.querySelectorAll('.cathd'); if (!hs.length) return;
    let cur = hs[0].id; hs.forEach(h => { if (h.getBoundingClientRect().top < 130) cur = h.id; });
    app.querySelectorAll('.catnav button').forEach(b => b.classList.toggle('on', 'cat-' + b.dataset.v === cur));
  });
}, { passive: true });
route();
init();

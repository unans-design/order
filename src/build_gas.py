import json,base64,glob,os,re
HERE=os.path.dirname(os.path.abspath(__file__)); S=os.path.join(HERE,'screen'); DIST=os.path.join(HERE,'dist')
def rd(n): return open(os.path.join(S,n),encoding='utf-8').read()
L=rd('pieces.js').split('\n')
def lines(a,b): return '\n'.join(L[a-1:b])
top=lines(1,33).replace("const KEY = 'design-order-v2';","const KEY = 'jerong-order-g1';").replace("const COMMON_PASS = '----';   // 시제품용 직원 공용 비밀번호\n","").replace("const ADMIN_PASS = '----';    // 시제품용 관리자 비밀번호\n","")
helpers=lines(123,158)
staff1=lines(172,202)  # bar .. vLogin
staff2=lines(212,322)  # vStore .. sOpts
rend=lines(489,512)
adminbase=lines(324,488)
scroll=lines(677,686)
# images
IMG={}
for p in glob.glob(os.path.join(S,'img','*.jpg')):
    IMG['img/'+os.path.basename(p)]='data:image/jpeg;base64,'+base64.b64encode(open(p,'rb').read()).decode()
items=json.load(open(os.path.join(S,'items.json'),encoding='utf-8'))
used=set()
for it in items:
    used.add(it.get('photo',''))
    for o in it.get('options',[]) or []: used.add(o.get('photo',''))
IMG={k:v for k,v in IMG.items() if k in used}
custom=r'''
const ITEMS = __ITEMS__;
const IMG = __IMG__;
ITEMS.forEach(it => { it.photo = IMG[it.photo] || ''; (it.options || []).forEach(o => { o.photo = IMG[o.photo] || ''; }); });
let D = { items: ITEMS, orders: [], requests: [], staff: [] };
const SHEET_URL_ID = '17F1CY_nWDYWLFMzp7UWUSz4Zw9M-k1gSww7T3rncX20';
let MODE = 'ready';
let V = { view: 'lock', tab: 'order', cart: {}, sheet: null, photo: '', last: null, err: '', toast: '', selStore: STORES[0].id, histLoaded: false, histLoading: false, busy: false };
let ME = LS.get('-me');
function gs(fn) { const args = [].slice.call(arguments, 1); return new Promise((res, rej) => { const r = google.script.run.withSuccessHandler(res).withFailureHandler(rej); r[fn].apply(r, args); }); }
function auth() { return { store: ME.store, name: ME.name, pass: ME.pass }; }
const STMAP = { '접수': 0, '발주완료': 1, '보류': 2, '취소': 3 };
function myOrders() { return D.orders; }
function myReqs() { return D.requests.filter(r => !r.state || r.state === '검토 중'); }
function noteBox(o) {
  if (!o.comment) return '';
  const c = o.status === 3, active = o.status === 2 || o.status === 3;
  return '<div class="notice' + (c ? ' cancel' : '') + (active ? '' : ' past') + '"><small>' + (c ? '취소 사유' : '디자인팀 안내') + '</small>' + esc(o.comment) + '</div>';
}
function vLock() {
  return '<section class="lock"><div class="mark">' + ICON.lock + '</div>' +
    '<h1>디자인 물품 발주</h1><p class="lead">사내 전용 페이지예요.<br>공용 비밀번호를 입력해 주세요.</p>' +
    '<input id="pin" class="pin" type="password" inputmode="numeric" maxlength="8" autocomplete="off" aria-label="공용 비밀번호">' +
    '<p class="err">' + esc(V.err) + '</p>' +
    '<div style="margin-top:auto;padding-top:24px"><button class="btn" data-act="unlock">확인</button></div></section>';
}
async function loadHistory(force) {
  if (!ME || V.histLoading || (V.histLoaded && !force)) return;
  V.histLoading = true; render();
  try { const r = await gs('myOrders', auth()); D.orders = (r.orders || []).map(o => Object.assign(o, { status: STMAP[o.status] != null ? STMAP[o.status] : 0 })); D.requests = r.requests || []; V.histLoaded = true; }
  catch (e) { toast('내역을 불러오지 못했어요. 잠시 후 다시 시도해 주세요'); }
  V.histLoading = false; render();
}
'''
custom=custom.replace('__ITEMS__',json.dumps(items,ensure_ascii=False)).replace('__IMG__',json.dumps(IMG))
handlers=r'''
app.addEventListener('click', e => {
  const t = e.target.closest('[data-act]');
  if (!t) return;
  const a = t.dataset.act, id = t.dataset.id;
  switch (a) {
    case 'scrim': if (e.target === t) { V.sheet = null; render(); } return;
    case 'go': return go(t.dataset.v);
    case 'unlock': return unlock();
    case 'selstore': V.selStore = t.dataset.v; return render();
    case 'login': return login();
    case 'logout': ME = null; LS.del('-me'); V.cart = {}; V.tab = 'order'; D.orders = []; D.requests = []; V.histLoaded = false; return go('login');
    case 'tab': V.tab = t.dataset.v; render(); if (V.tab === 'history') loadHistory(true); return;
    case 'hist': V.tab = 'history'; go('store'); return loadHistory(true);
    case 'jump': { const el = document.getElementById('cat-' + t.dataset.v); app.querySelectorAll('.catnav button').forEach(b => b.classList.toggle('on', b === t)); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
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
    case 'optsave': { const d = {}; Object.entries(V.optDraft).forEach(([k, v]) => { if (v > 0) d[k] = v; }); if (Object.keys(d).length) V.cart[V.optItem] = d; else delete V.cart[V.optItem]; V.sheet = null; return render(); }
    case 'review': V.sheet = sReview; return render();
    case 'close': V.sheet = null; return render();
    case 'place': return place();
    case 'sendreq': return sendReq();
    case 'refresh': return loadHistory(true);
  }
});
app.addEventListener('keydown', e => {
  if (e.key === 'Enter') { if (e.target.id === 'pin') unlock(); else if (e.target.id === 'l-name') login(); }
  if (e.key === 'Escape' && V.sheet) { V.sheet = null; render(); }
});
app.addEventListener('change', e => {
  if (e.target.id !== 'n-photo' || !e.target.files[0]) return;
  const img = new Image(), url = URL.createObjectURL(e.target.files[0]);
  img.onload = () => {
    const s = Math.min(1, 1280 / Math.max(img.width, img.height)), c = document.createElement('canvas');
    c.width = Math.round(img.width * s); c.height = Math.round(img.height * s); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    V.photo = c.toDataURL('image/jpeg', 0.8); URL.revokeObjectURL(url); render();
  };
  img.onerror = () => { URL.revokeObjectURL(url); toast('이 사진은 열 수 없어요. 다른 사진을 골라 주세요'); };
  img.src = url;
});
async function unlock() {
  const p = val('pin'); if (!p) return;
  const btn = document.querySelector('[data-act="unlock"]'); if (btn) btn.disabled = true;
  let ok = false; try { ok = await gs('checkPass', p); } catch (e) { V.err = '연결이 불안정해요. 다시 눌러 주세요.'; render(); return; }
  if (ok) { V.pass = p; go('login'); } else { V.err = '비밀번호가 맞지 않아요. 다시 입력해 주세요.'; clearField('pin'); render(); }
}
async function login() {
  const name = val('l-name'), err = document.getElementById('l-err');
  if (!name) { err.textContent = '이름을 입력해 주세요.'; return; }
  const btn = document.querySelector('[data-act="login"]'); if (btn) btn.disabled = true;
  let r; try { r = await gs('login', { store: V.selStore, name: name, pass: V.pass }); } catch (e) { r = { ok: false, msg: '연결이 불안정해요. 다시 눌러 주세요.' }; }
  if (btn) btn.disabled = false;
  if (!r.ok) { err.textContent = r.msg === '등록된 이름이 아니에요' ? storeName(V.selStore) + '에 등록된 이름이 아니에요. 업장과 이름을 다시 확인해 주세요.' : r.msg; return; }
  ME = { store: V.selStore, name: name, pass: V.pass }; LS.set('-me', ME); V.tab = 'order'; go('store');
}
async function place() {
  if (V.busy) return; V.busy = true;
  const lines = D.items.filter(i => cartQty(i.id) > 0).map(i => {
    const l = { itemId: i.id, name: i.name, qty: cartQty(i.id), unit: i.unit, lead: i.lead || null };
    if ((i.options || []).length) l.opts = i.options.filter(o => (V.cart[i.id] || {})[o.id] > 0).map(o => ({ id: o.id, name: o.name, qty: V.cart[i.id][o.id] }));
    return l;
  });
  const btn = document.querySelector('[data-act="place"]'); if (btn) { btn.disabled = true; btn.textContent = '보내는 중…'; }
  try {
    const r = await gs('placeOrder', auth(), { lines: lines, memo: val('o-memo') });
    V.cart = {}; V.last = { no: r.no, store: ME.store, lines: lines }; V.histLoaded = false; V.busy = false; go('done');
  } catch (e) {
    V.busy = false; if (btn) { btn.disabled = false; btn.textContent = '발주하기'; }
    toast(String(e && e.message || '').indexOf('등록된') >= 0 || String(e && e.message || '').indexOf('비밀번호') >= 0 ? '로그인 정보가 바뀌었어요. 다시 로그인해 주세요' : '발주를 보내지 못했어요. 다시 눌러 주세요');
  }
}
async function sendReq() {
  if (V.busy) return;
  const name = val('n-name'), qty = val('n-qty'), err = document.getElementById('n-err');
  if (!name) { err.textContent = '품목 이름을 적어 주세요.'; return document.getElementById('n-name').focus(); }
  if (!qty) { err.textContent = '필요 수량을 적어 주세요.'; return document.getElementById('n-qty').focus(); }
  V.busy = true; const btn = document.querySelector('[data-act="sendreq"]'); if (btn) { btn.disabled = true; btn.textContent = '보내는 중…'; }
  try {
    await gs('sendRequest', auth(), { name: name, qty: qty, need: val('n-need'), desc: val('n-desc'), photo: V.photo || '' });
    V.busy = false; V.photo = ''; V.tab = 'history'; V.histLoaded = false; go('store'); toast('신규 요청을 보냈어요'); loadHistory(true);
  } catch (e) { V.busy = false; if (btn) { btn.disabled = false; btn.textContent = '요청 보내기'; } toast('요청을 보내지 못했어요. 다시 눌러 주세요'); }
}
'''
s2=staff2
# history view: loading + refresh
s2=s2.replace("""function vHistory() {
  const rs = myReqs().sort(byAt), os = myOrders().sort(byAt);""","""function vHistory() {
  if (V.histLoading && !V.histLoaded) return '<div class="loading">불러오는 중이에요</div>';
  const rs = myReqs().sort(byAt), os = myOrders().sort(byAt);""")
s2=s2.replace("""  if (!rs.length && !os.length) return '<div class="empty">아직 발주 내역이 없어요</div>';
  return '<div class="cards">'""","""  const rf = '<div style="display:flex;justify-content:flex-end;padding:12px 20px 0"><button class="btn-sm grey" data-act="refresh">' + (V.histLoading ? '새로고침 중…' : '새로고침') + '</button></div>';
  if (!rs.length && !os.length) return rf + '<div class="empty">아직 발주 내역이 없어요</div>';
  return rf + '<div class="cards">'""")
s2=s2.replace("if (MODE === 'loading') return h + '<div class=\"loading\">불러오는 중이에요</div>';\n","")
# store done: lines length ok; staffReqCard uses r.photo (link) - drop photo display
s2=s2.replace("""  const p = safeImg(r.photo); if (p) h += '<div class="photo"><img src="' + p + '" alt="참고 사진"></div>';\n  return h + '</div>';\n}\nfunction vHistory""","""  return h + '</div>';\n}\nfunction vHistory""")
rend2=rend.replace("const map = { lock: vLock, login: vLogin, store: vStore, new: vNew, done: vDone, alock: vALock, admin: vAdmin };","const map = { lock: vLock, login: vLogin, store: vStore, new: vNew, done: vDone, alock: vALock, admin: vAdmin };").replace("else if (V.view === 'lock' || V.view === 'alock') { const p = document.getElementById(V.view === 'lock' ? 'pin' : 'apin'); p && p.focus(); }","else if (V.view === 'lock') { const p = document.getElementById('pin'); p && p.focus(); }").replace("V.armDel = ''; ","")
staff1b=staff1.split('/* ================= STAFF ================= */')[0]+re.search(r'(function vLogin\(\) \{.*)',staff1,re.S).group(1)
staff1b=staff1b.replace("placeholder=\"예: 전갑순\"","placeholder=\"이름을 입력해 주세요\"")
js='\n'.join([top,helpers,custom,staff1b,s2,adminbase,rd('adm_overrides.js'),rend2,handlers,rd('adm_handlers.js'),rd('bundle.js'),scroll,
"var PAGE = '__PAGE__';\nif (PAGE === 'admin') { V.view = AD ? 'admin' : 'alock'; render(); if (AD) loadAdmin(); } else { V.view = ME ? 'store' : 'lock'; render(); }"])
css=rd('style.css')
html='<!DOCTYPE html>\n<html lang="ko">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<base target="_top">\n<title>디자인 물품 발주</title>\n<link rel="preconnect" href="https://fonts.googleapis.com">\n<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;500;600;700;800&display=swap" rel="stylesheet">\n<style>'+css+'</style>\n</head>\n<body>\n<div class="app" id="app"></div>\n<script>\n'+js+'\n</script>\n</body>\n</html>\n'
os.makedirs(DIST,exist_ok=True); open(os.path.join(DIST,'app.html'),'w',encoding='utf-8').write(html); print('dist/app.html 만들었어요 →', len(html), 'bytes')
print(len(html), len(IMG))

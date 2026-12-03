/* ================= ADMIN (Google) ================= */
let AD = null; // { name, pass }
try { AD = JSON.parse(sessionStorage.getItem(KEY + '-ad')); } catch (e) { AD = null; }
V.atab = 'orders'; V.astore = 'all'; V.ostat = 0; V.month = mkey(Date.now()); V.armDel = ''; V.adLoading = false; V.adLoaded = false;
function mkey(ts) { const d = new Date(ts); return d.getFullYear() * 12 + d.getMonth(); }
const storeIdOf = n => (STORES.find(s => s.name === n) || { id: n }).id;
function vALock() {
  return '<section class="lock admin"><div class="mark">' + ICON.lock + '</div>' +
    '<h1>발주 관리자</h1><p class="lead">디자인팀 전용 화면이에요.<br>관리자 이름과 비밀번호를 입력해 주세요.</p>' +
    '<div class="form" style="padding:28px 0 0"><div class="field"><label for="a-name">관리자 이름</label><input id="a-name" autocomplete="username"></div>' +
    '<div class="field"><label for="a-pass">비밀번호</label><input id="a-pass" type="password" inputmode="numeric" autocomplete="current-password"></div></div>' +
    '<p class="err" style="text-align:left">' + esc(V.err) + '</p>' +
    '<div style="margin-top:auto;padding-top:24px"><button class="btn dark" data-act="aunlock">들어가기</button></div></section>';
}
async function aunlock() {
  const name = val('a-name'), pass = val('a-pass');
  if (!name || !pass) { V.err = '이름과 비밀번호를 입력해 주세요.'; return render(); }
  const btn = document.querySelector('[data-act="aunlock"]'); if (btn) btn.disabled = true;
  let r; try { r = await gs('adminLogin', { name: name, pass: pass }); } catch (e) { r = { ok: false, msg: '연결이 불안정해요. 다시 눌러 주세요.' }; }
  if (!r.ok) { V.err = r.msg || '관리자 정보가 맞지 않아요.'; if (btn) btn.disabled = false; return render(); }
  AD = { name: name, pass: pass }; try { sessionStorage.setItem(KEY + '-ad', JSON.stringify(AD)); } catch (e) { }
  V.err = ''; V.view = 'admin'; render(); loadAdmin();
}
async function loadAdmin(silent) {
  if (!AD || V.adLoading) return;
  V.adLoading = true; if (!silent) render();
  try {
    const r = await gs('adminData', AD);
    D.orders = (r.orders || []).map(o => {
      const st = STMAP[o.status] != null ? STMAP[o.status] : 0, ts = o.changedAt || 0;
      return { id: String(o.no), no: o.no, at: o.at, store: storeIdOf(o.store), who: o.who, lines: o.lines && o.lines.length ? o.lines : [{ name: o.items || '품목', qty: 0, qtyText: o.detail || '' }],
        memo: o.memo, status: st, comment: o.comment, doneAt: st === 1 ? (ts || o.at) : 0, holdAt: st === 2 ? (ts || o.at) : 0, cancelAt: st === 3 ? (ts || o.at) : 0 };
    });
    D.requests = (r.requests || []).map(q => Object.assign(q, { id: String(q.row), store: storeIdOf(q.store) }));
    D.staff = (r.staff || []).map(s => ({ id: String(s.row), store: storeIdOf(s.store), name: s.name }));
    V.adLoaded = true;
  } catch (e) {
    if (String(e && e.message || '').indexOf('관리자') >= 0) { AD = null; try { sessionStorage.removeItem(KEY + '-ad'); } catch (x) { } V.view = 'alock'; V.err = '다시 로그인해 주세요.'; }
    else toast('목록을 불러오지 못했어요. 새로고침을 눌러 주세요');
  }
  V.adLoading = false; render();
}
function vAdmin() {
  const os = D.orders.filter(inStore), cm = mkey(Date.now());
  const n0 = os.filter(o => o.status === 0).length, n2 = os.filter(o => o.status === 2).length;
  const n1 = os.filter(o => o.status === 1 && o.doneAt && mkey(o.doneAt) === cm).length;
  const nr = D.requests.filter(r => r.state === '검토 중' && inStore(r)).length;
  const isO = V.atab === 'orders';
  const sum = (b, label, tab, st, extra) => '<button class="sum' + (extra || '') + ((tab === 'orders' ? isO && V.ostat === st && (st !== 1 || V.month === cm) : V.atab === tab) ? ' on' : '') + '" data-act="sum" data-tab="' + tab + '" data-st="' + st + '"><b>' + b + '</b><span>' + label + '</span></button>';
  const tabs = [['orders', '발주', n0], ['requests', '신규', nr], ['cycle', '주기'], ['staff', '직원']];
  let h = bar('발주 관리', '', '<button class="link" data-act="arefresh">' + (V.adLoading ? '불러오는 중…' : '새로고침') + '</button><button class="link" data-act="alogout">잠그기</button>');
  if (!V.adLoaded) return h + '<div class="loading">불러오는 중이에요</div>';
  h += '<div class="sums">' + sum(n0, '처리할<br>발주', 'orders', 0) + sum(n2, '보류 중', 'orders', 2, n2 ? ' alert' : '') + sum(n1, '이번 달<br>발주완료', 'orders', 1) + sum(nr, '신규<br>요청', 'requests', 0) + '</div>' +
    '<div class="scope"><button class="pick" data-act="pickstore" aria-haspopup="dialog"><b>' + (V.astore === 'all' ? '전체 업장' : esc(storeName(V.astore))) + '</b><small>업장 바꾸기</small>' + CHEV + '</button><hr>' +
    '<div class="seg" role="tablist">' + tabs.map(t => '<button role="tab" class="' + (V.atab === t[0] ? 'on' : '') + '" data-act="atab" data-v="' + t[0] + '">' + t[1] + (t[2] ? ' <span class="badge">' + t[2] + '</span>' : '') + '</button>').join('') + '</div></div>';
  h += ({ orders: aOrders, requests: aRequests, cycle: aCycle, staff: aStaff })[V.atab]();
  h += '<div class="foot"><a href="https://docs.google.com/spreadsheets/d/' + SHEET_URL_ID + '/edit" target="_blank" rel="noopener" style="font-size:13px;color:var(--faint)">구글 시트에서 전체 기록 보기</a></div>';
  return h;
}
const RSTATE = { '검토 중': 'sr', '진행': 's1', '보류': 's2', '반려': 's3' };
function aRequests() {
  const rs = D.requests.filter(inStore).sort((a, b) => (a.state !== '검토 중') - (b.state !== '검토 중') || byAt(a, b));
  if (!rs.length) return '<div class="empty">신규 요청이 없어요</div>';
  return '<div class="cards">' + rs.map(r => {
    const open = r.state === '검토 중' || r.state === '보류';
    let c = '<div class="card' + (open ? '' : ' done') + '"><div class="top"><span class="no">' + fmtShort(r.at) + '</span><span class="pill ' + (RSTATE[r.state] || 'sr') + '">' + esc(r.state || '검토 중') + '</span></div>' +
      '<h3>' + esc(r.name) + '</h3><div class="lines"><div><span>업장</span><span>' + esc(storeName(r.store)) + '</span></div><div><span>필요 수량</span><span>' + esc(r.qty) + '</span></div>' + (r.need ? '<div><span>필요한 날짜</span><span>' + fmtNeed(r.need) + '</span></div>' : '') + '</div>';
    if (r.desc) c += '<div class="memo">' + esc(r.desc) + '</div>';
    if (r.photo && /^https:\/\//.test(r.photo)) c += '<div class="who"><a href="' + esc(r.photo) + '" target="_blank" rel="noopener" style="color:var(--accent);font-weight:600">참고 사진 보기</a></div>';
    if (r.comment) c += '<div class="notice' + (r.state === '반려' ? ' cancel' : '') + '"><small>디자인팀 코멘트</small>' + esc(r.comment) + '</div>';
    c += '<div class="who">요청 <b>' + esc(r.who) + '</b></div>';
    if (open) c += '<div class="acts"><button class="btn-sm danger" data-act="rreason" data-id="' + esc(r.id) + '" data-k="반려">반려</button>' + (r.state !== '보류' ? '<button class="btn-sm grey" data-act="rreason" data-id="' + esc(r.id) + '" data-k="보류">보류</button>' : '') + '<button class="btn-sm solid" data-act="rgo" data-id="' + esc(r.id) + '">진행</button></div>';
    else c += '<div class="acts"><button class="btn-sm grey" data-act="rback" data-id="' + esc(r.id) + '">검토 중으로 되돌리기</button></div>';
    return c + '</div>';
  }).join('') + '</div>';
}
function sRReason(r, k) {
  return '<div class="grab"></div><h2>' + (k === '반려' ? '반려하는 이유를 적어 주세요' : '보류하는 이유를 적어 주세요') + '</h2>' +
    '<p class="sub">' + esc(r.name) + ' · ' + esc(storeName(r.store)) + ' · 요청 ' + esc(r.who) + '<br>적은 내용은 요청한 직원에게도 보여요.</p>' +
    '<form class="form" id="rrf" novalidate data-id="' + esc(r.id) + '" data-k="' + k + '"><div class="field"><label for="rr-text">이유 <em>*</em></label><textarea id="rr-text"></textarea></div><p class="ferr" id="rr-err"></p></form>' +
    '<div class="cta-wrap"><div class="btn-row"><button class="btn ghost" data-act="close" style="flex:0 0 96px">닫기</button><button class="btn' + (k === '반려' ? ' dark' : '') + '" data-act="saverreason">' + k + '하기</button></div></div>';
}
async function adCall(fn, args, okMsg) {
  try { await gs.apply(null, [fn, AD].concat(args)); if (okMsg) toast(okMsg); }
  catch (e) { toast('저장하지 못했어요. 다시 시도해 주세요'); }
  loadAdmin(true);
}
async function setStat(id) {
  const o = D.orders.find(x => x.id === id); if (!o) return;
  o.status = 1; o.doneAt = Date.now(); render();
  adCall('adminSetOrder', [o.no, '발주완료', null], 'No.' + o.no + ' · 발주완료로 바꿨어요');
}
async function saveReason() {
  const f = document.getElementById('rf'), text = val('r-text'), k = f.dataset.k;
  if (!text) { document.getElementById('r-err').textContent = '이유를 적어 주세요. 요청한 직원이 이 내용을 보게 돼요.'; return; }
  const o = D.orders.find(x => x.id === f.dataset.id);
  const st = k === 'hold' ? 2 : 3; o.status = st; o.comment = text; if (st === 2) o.holdAt = Date.now(); else o.cancelAt = Date.now();
  V.sheet = null; render();
  adCall('adminSetOrder', [o.no, st === 2 ? '보류' : '취소', text], 'No.' + o.no + ' · ' + (st === 2 ? '보류했어요' : '취소했어요'));
}
async function reopen(id) {
  const o = D.orders.find(x => x.id === id); if (!o) return;
  o.status = 0; render();
  adCall('adminSetOrder', [o.no, '접수', null], 'No.' + o.no + ' · 접수로 되돌렸어요');
}
async function addStaff() {
  const name = val('s-name'), store = oneStore();
  if (!name) return toast('이름을 입력해 주세요');
  if (D.staff.some(s => s.store === store && s.name === name)) return toast('이미 등록된 이름이에요');
  clearField('s-name');
  adCall('adminAddStaff', [storeName(store), name], name + ' 님을 등록했어요');
}

function delBtn(o) {
  const armed = V.armDel === 'o' + o.id;
  return '<button class="btn-sm danger" data-act="delorder" data-id="' + esc(o.id) + '">' + (armed ? '정말 삭제할까요?' : '삭제') + '</button>';
}

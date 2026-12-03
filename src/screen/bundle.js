/* ================= 품목별 상태 (묶음 발주) ================= */
(function () {
  const st = document.createElement('style');
  st.textContent =
    '.bl{margin-top:12px;display:flex;flex-direction:column}' +
    '.bl .bi{padding:12px 0;border-top:1px solid var(--line)}' +
    '.bl .bi:first-child{border-top:0;padding-top:4px}' +
    '.bl .bh{display:flex;justify-content:space-between;align-items:flex-start;gap:10px}' +
    '.bl .bh b{font-size:15px;font-weight:600;color:var(--text)}' +
    '.bl .bq{font-size:13px;color:var(--sub);margin-top:2px}' +
    '.bl .be{font-size:13px;color:var(--sub);margin-top:6px}' +
    '.bl .be b{color:var(--text);font-weight:600}' +
    '.bl .bn{margin-top:8px;padding:10px 12px;border-radius:10px;background:var(--warn-soft);font-size:13px}' +
    '.bl .bn.cancel{background:var(--ground)}' +
    '.bl .bn small{display:block;font-size:11px;font-weight:700;color:var(--warn);margin-bottom:2px}' +
    '.bl .bn.cancel small{color:var(--sub)}' +
    '.bsum{font-size:13px;color:var(--sub);margin-top:4px}' +
    '.btag{display:inline-block;font-size:12px;font-weight:600;color:var(--sub);background:var(--ground);border-radius:6px;padding:2px 7px;margin-left:6px;vertical-align:2px}' +
    '.aeta{font-size:13px;color:var(--sub);margin-top:6px}.aeta b{color:var(--text);font-weight:600}';
  document.head.appendChild(st);
})();

function bundleOf(no) { return String(no).split('-')[0]; }
function lineLeadLabel(l) { const it = l.itemId && item(l.itemId); return it && it.leadLabel ? it.leadLabel : (l.lead ? l.lead + '일' : ''); }
function linePlus(l) { const it = l.itemId && item(l.itemId); return !!(it && it.leadPlus); }
function lineEtaHtml(l, status, doneAt) {
  const lab = lineLeadLabel(l);
  if (status === 1) {
    if (!l.lead) return doneAt ? fmtShort(doneAt) + ' 발주완료 · 도착일은 디자인팀이 알려 드려요' : '발주완료';
    return fmtMD(doneAt) + ' 발주완료 · <b>' + fmt(addBiz(doneAt, l.lead)) + '</b>' + (linePlus(l) ? ' 이후' : '') + ' 도착 예정';
  }
  if (status === 0) return '디자인팀 확인 중' + (lab ? ' · 발주완료 후 약 ' + esc(lab) + ' 걸려요' : '');
  if (status === 2) return '잠시 멈췄어요. 다시 진행되면 발주완료로 바뀌어요.';
  return '진행하지 않아요.';
}

/* ---- 직원: 한 번에 넣은 발주는 카드 하나, 품목마다 상태와 도착일 ---- */
async function loadHistory(force) {
  if (!ME || V.histLoading || (V.histLoaded && !force)) return;
  V.histLoading = true; render();
  try {
    const r = await gs('myOrders', auth());
    const map = {}, list = [];
    (r.orders || []).forEach(row => {
      const b = bundleOf(row.no), st = STMAP[row.status] != null ? STMAP[row.status] : 0;
      if (!map[b]) { map[b] = { id: b, no: b, at: row.at, memo: row.memo, items: [] }; list.push(map[b]); }
      if (row.memo && !map[b].memo) map[b].memo = row.memo;
      (row.lines && row.lines.length ? row.lines : [{ name: '품목', qty: 0 }]).forEach(l => map[b].items.push({ l: l, status: st, comment: row.comment, doneAt: st === 1 ? (row.doneAt || row.at) : 0 }));
    });
    list.forEach(o => { o.lines = o.items.map(x => x.l); o.status = o.items.some(x => x.status === 0 || x.status === 2) ? 0 : o.items.some(x => x.status === 1) ? 1 : 3; });
    D.orders = list; D.requests = r.requests || []; V.histLoaded = true;
  } catch (e) { toast('내역을 불러오지 못했어요. 잠시 후 다시 시도해 주세요'); }
  V.histLoading = false; render();
}
function staffOrderCard(o) {
  const n = o.items.length, done = o.items.filter(x => x.status === 1).length, hold = o.items.filter(x => x.status === 2).length, live = o.items.filter(x => x.status !== 3).length;
  let pill, cls;
  if (!live) { pill = '취소'; cls = 's3'; }
  else if (done === live) { pill = '발주완료'; cls = 's1'; }
  else if (done) { pill = live + '개 중 ' + done + '개 발주완료'; cls = 's1'; }
  else if (hold === live) { pill = '보류'; cls = 's2'; }
  else { pill = '접수'; cls = 's0'; }
  let h = '<div class="card' + (!live ? ' done' : '') + '"><div class="top"><span class="no">No.' + esc(o.no) + ' · ' + fmtShort(o.at) + ' 발주</span><span class="pill ' + cls + '">' + pill + '</span></div>';
  h += '<h3>' + esc(o.lines[0].name) + (n > 1 ? ' 외 ' + (n - 1) + '건' : '') + '</h3>';
  if (n > 1) h += '<div class="bsum">품목마다 제작 기간이 달라서 따로 진행돼요.</div>';
  h += '<div class="bl">' + o.items.map(x => {
    const opts = lineOpts(x.l);
    let r = '<div class="bi"><div class="bh"><div><b>' + esc(x.l.name) + '</b><div class="bq">' + (opts ? opts + ' · ' : '') + esc(lineQty(x.l)) + '</div></div><span class="pill s' + x.status + '">' + STATUS[x.status] + '</span></div>' +
      '<div class="be">' + lineEtaHtml(x.l, x.status, x.doneAt) + '</div>';
    if (x.comment && (x.status === 2 || x.status === 3)) r += '<div class="bn' + (x.status === 3 ? ' cancel' : '') + '"><small>' + (x.status === 3 ? '취소 사유' : '디자인팀 안내') + '</small>' + esc(x.comment) + '</div>';
    return r + '</div>';
  }).join('') + '</div>';
  if (o.items.some(x => x.status === 1)) h += '<div class="who">발주완료된 품목은 인쇄소에서 매장으로 바로 보내요.</div>';
  if (o.memo) h += '<div class="memo">' + esc(o.memo) + '</div>';
  return h + '</div>';
}

/* ---- 관리자: 품목 한 줄이 카드 하나, 같은 묶음 표시 ---- */
function adminOrderCard(o) {
  const b = bundleOf(o.no), sibs = D.orders.filter(x => bundleOf(x.no) === b), multi = sibs.length > 1;
  let h = '<div class="card' + (o.status === 1 || o.status === 3 ? ' done' : '') + '"><div class="top"><span class="no">No.' + esc(o.no) + ' · ' + fmtShort(o.at) + ' 접수</span><span class="pill s' + o.status + '">' + STATUS[o.status] + '</span></div>' +
    '<h3>' + esc(storeName(o.store)) + (multi ? '<span class="btag">묶음 No.' + esc(b) + ' · ' + sibs.length + '개 품목</span>' : '') + '</h3><div class="lines">';
  o.lines.forEach(l => { h += lineRow(l); });
  h += '</div>';
  const l0 = o.lines[0] || {};
  if (o.status === 1 && l0.lead) h += '<div class="aeta">' + fmtMD(o.doneAt) + ' 발주완료 → <b>' + fmt(addBiz(o.doneAt, l0.lead)) + '</b>' + (linePlus(l0) ? ' 이후' : '') + ' 도착 예정</div>';
  else if (o.status === 0 || o.status === 2) { const lab = lineLeadLabel(l0); if (lab) h += '<div class="aeta">제작 ' + esc(lab) + ' · 오늘 발주완료하면 <b>' + fmt(addBiz(Date.now(), l0.lead || 0)) + '</b>' + (linePlus(l0) ? ' 이후' : '') + ' 도착</div>'; }
  let meta = '요청 <b>' + esc(o.who) + '</b>';
  if (o.status === 1) meta += ' · ' + fmtShort(o.doneAt) + ' 발주완료';
  if (o.status === 3 && o.cancelAt) meta += ' · ' + fmtShort(o.cancelAt) + ' 취소';
  if (o.status === 2 && o.holdAt) { const d = Math.max(0, Math.floor((Date.now() - o.holdAt) / DAY)); meta += ' · <span class="days' + (d >= 7 ? ' late' : '') + '">보류 ' + (d + 1) + '일째</span>'; }
  h += '<div class="who">' + meta + '</div>';
  if (o.memo && (!multi || sibs[0] === o)) h += '<div class="memo">' + esc(o.memo) + '</div>';
  h += noteBox(o);
  const btn = (act, label, cls, extra) => '<button class="btn-sm ' + cls + '" data-act="' + act + '" data-id="' + esc(o.id) + '"' + (extra || '') + '>' + label + '</button>';
  const acts = {
    0: delBtn(o) + btn('reason', '보류', 'grey', ' data-k="hold"') + btn('stat', '발주완료', 'solid'),
    2: delBtn(o) + btn('stat', '발주완료', 'solid'),
    1: btn('reason', '보류로 돌리기', 'grey', ' data-k="hold"'),
    3: delBtn(o) + btn('reopen', '접수로 되돌리기', 'grey')
  };
  return h + '<div class="acts">' + acts[o.status] + '</div></div>';
}

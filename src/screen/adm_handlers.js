app.addEventListener('click', e => {
  if (V.view !== 'admin' && V.view !== 'alock') return;
  const t = e.target.closest('[data-act]');
  if (!t) return;
  const a = t.dataset.act, id = t.dataset.id;
  if (a !== 'delstaff' && a !== 'delorder') V.armDel = '';
  switch (a) {
    case 'aunlock': return aunlock();
    case 'alogout': AD = null; try { sessionStorage.removeItem(KEY + '-ad'); } catch (x) { } V.view = 'alock'; return render();
    case 'arefresh': return loadAdmin();
    case 'atab': V.atab = t.dataset.v; return render();
    case 'ostat': V.ostat = Number(t.dataset.v); V.month = mkey(Date.now()); return render();
    case 'sum': V.atab = t.dataset.tab; if (V.atab === 'orders') { V.ostat = Number(t.dataset.st); V.month = mkey(Date.now()); } return render();
    case 'month': V.month = Math.min(mkey(Date.now()), V.month + Number(t.dataset.d)); return render();
    case 'pickstore': V.sheet = sStore; return render();
    case 'setstore': V.astore = t.dataset.v; V.sheet = null; return render();
    case 'stat': return setStat(id);
    case 'reason': { const o = D.orders.find(x => x.id === id), k = t.dataset.k; V.sheet = () => sReason(o, k); render(); return; }
    case 'savereason': return saveReason();
    case 'reopen': return reopen(id);
    case 'rreason': { const r = D.requests.find(x => x.id === id), k = t.dataset.k; V.sheet = () => sRReason(r, k); return render(); }
    case 'saverreason': { const f = document.getElementById('rrf'), text = val('rr-text'); if (!text) { document.getElementById('rr-err').textContent = '이유를 적어 주세요.'; return; }
      const r = D.requests.find(x => x.id === f.dataset.id); r.state = f.dataset.k; r.comment = text; V.sheet = null; render();
      return adCall('adminSetRequest', [r.row, r.name, f.dataset.k, text], f.dataset.k + '했어요'); }
    case 'rgo': { const r = D.requests.find(x => x.id === id); r.state = '진행'; render(); return adCall('adminSetRequest', [r.row, r.name, '진행', null], '진행으로 바꿨어요'); }
    case 'rback': { const r = D.requests.find(x => x.id === id); r.state = '검토 중'; render(); return adCall('adminSetRequest', [r.row, r.name, '검토 중', null], '검토 중으로 되돌렸어요'); }
    case 'delorder': { if (V.armDel !== 'o' + id) { V.armDel = 'o' + id; return render(); } V.armDel = ''; const o = D.orders.find(x => x.id === id); D.orders = D.orders.filter(x => x.id !== id); render(); return adCall('adminDelOrder', [o.no], 'No.' + o.no + ' 발주를 삭제했어요'); }
    case 'addstaff': return addStaff();
    case 'delstaff': { if (V.armDel !== id) { V.armDel = id; return render(); } V.armDel = ''; const s = D.staff.find(x => x.id === id); return adCall('adminDelStaff', [s.row || Number(id), s.name], s.name + ' 님을 삭제했어요'); }
    case 'scrim': case 'close': case 'jump': return;
  }
});
app.addEventListener('keydown', e => {
  if (e.key === 'Enter' && (e.target.id === 'a-pass' || e.target.id === 'a-name')) aunlock();
  if (e.key === 'Enter' && e.target.id === 's-name' && V.view === 'admin') addStaff();
});
setInterval(() => { if (V.view === 'admin' && !document.hidden && !V.sheet) loadAdmin(true); }, 60000);

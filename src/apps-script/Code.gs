// 디자인 물품 발주 — 제롱쿠키
// 화면 파일(발주앱_화면.html)은 구글 드라이브에서 같은 이름의 가장 최근 파일을 읽어 와요. 화면을 고칠 때는 새 파일만 올리면 되고, 다시 배포할 필요가 없어요.
const SHEET_ID = '17F1CY_nWDYWLFMzp7UWUSz4Zw9M-k1gSww7T3rncX20';
const HTML_NAME = '발주앱_화면.html';   // 드라이브에서 이 이름의 가장 최근 파일을 화면으로 써요
const PASS = '여기에_직원_공용_비밀번호';   // 직원 공용 비밀번호 (실제 값은 배포된 스크립트에만 있어요)
const NOTIFY = 'hello@unans.kr';     // 발주 알림 받을 메일
const PHOTO_FOLDER = '발주 신규요청 사진';
const TZ = 'Asia/Seoul';

function doGet(e) {
  const page = (e && e.parameter && e.parameter.page === 'admin') ? 'admin' : '';
  const it = DriveApp.getFilesByName(HTML_NAME);
  let file = null;
  while (it.hasNext()) { const f = it.next(); if (!f.isTrashed() && (!file || f.getLastUpdated() > file.getLastUpdated())) file = f; }
  const html = file.getBlob().getDataAsString('UTF-8').replace("'__PAGE__'", JSON.stringify(page));
  return HtmlService.createHtmlOutput(html)
    .setTitle(page === 'admin' ? '발주 관리자' : '디자인 물품 발주')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function ss_() { return SpreadsheetApp.openById(SHEET_ID); }
function storeName_(id) { return ({ 'jerong-aewol': '제롱쿠키 애월' })[id] || id; }
function nf_(n) { return Number(n || 0).toLocaleString('ko-KR'); }
function esc_(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

function check_(a) {
  if (!a || String(a.pass) !== PASS) throw new Error('비밀번호가 맞지 않아요');
  const store = storeName_(a.store), name = String(a.name || '').trim();
  const rows = ss_().getSheetByName('직원').getDataRange().getValues().slice(1);
  const ok = rows.some(function (r) { return String(r[0]).trim() === store && String(r[1]).trim() === name; });
  if (!ok) throw new Error('등록된 이름이 아니에요');
  return { store: store, name: name };
}

function checkPass(p) { return String(p) === PASS; }

function login(a) {
  try { check_(a); return { ok: true }; }
  catch (e) { return { ok: false, msg: e.message }; }
}

function lineText_(l) {
  if (l.opts && l.opts.length) return l.opts.map(function (o) { return o.name + ' ' + nf_(o.qty) + (l.unit || ''); }).join(', ') + ' (총 ' + nf_(l.qty) + (l.unit || '') + ')';
  return nf_(l.qty) + (l.unit || '');
}

function placeOrder(a, o) {
  const who = check_(a);
  const lines = (o && o.lines || []).filter(function (l) { return l && l.name && Number(l.qty) > 0; });
  if (!lines.length) throw new Error('담은 품목이 없어요');
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  let no;
  try {
    const sh = ss_().getSheetByName('발주');
    // 발주를 지워도 번호가 앞으로 돌아가지 않게, 마지막으로 쓴 번호를 따로 기억해요.
    const props = PropertiesService.getScriptProperties();
    let maxNo = Number(props.getProperty('LAST_NO') || 1003);
    const last = sh.getLastRow();
    if (last > 1) sh.getRange(2, 1, last - 1, 1).getValues().forEach(function (r) { const n = Number(String(r[0]).split('-')[0]); if (n > maxNo) maxNo = n; });
    no = maxNo + 1;
    props.setProperty('LAST_NO', String(no));
    // 품목마다 한 줄씩 기록해요. 여러 품목을 한 번에 넣으면 1004-1, 1004-2처럼 번호가 붙어요.
    const now = new Date();
    const rows = lines.map(function (l, i) {
      const id = lines.length > 1 ? no + '-' + (i + 1) : String(no);
      return [id, now, who.store, who.name, l.name, lineText_(l), String(o.memo || ''), '접수', '', JSON.stringify([l]), ''];
    });
    const start = sh.getLastRow() + 1;
    sh.getRange(start, 1, rows.length, 1).setNumberFormat('@');
    sh.getRange(start, 1, rows.length, 11).setValues(rows);
  } finally { lock.releaseLock(); }
  try {
    const rows = lines.map(function (l) { return '<tr><td style="padding:6px 12px 6px 0">' + esc_(l.name) + '</td><td style="padding:6px 0">' + esc_(lineText_(l)) + '</td></tr>'; }).join('');
    const subject = '[발주 No.' + no + '] ' + who.store + ' · ' + who.name + ' · ' + lines[0].name + (lines.length > 1 ? ' 외 ' + (lines.length - 1) + '건' : '');
    MailApp.sendEmail({
      to: NOTIFY,
      subject: subject,
      htmlBody: '<div style="font-family:sans-serif;font-size:14px;color:#191f28"><p><b>' + esc_(who.store) + '</b>에서 발주가 들어왔어요.</p>' +
        '<p>요청자: ' + esc_(who.name) + '<br>접수: ' + Utilities.formatDate(new Date(), TZ, 'yyyy.MM.dd HH:mm') + '</p>' +
        '<table style="border-collapse:collapse">' + rows + '</table>' +
        (o.memo ? '<p>메모: ' + esc_(o.memo) + '</p>' : '') +
        '<p><a href="https://docs.google.com/spreadsheets/d/' + SHEET_ID + '/edit">발주 시트 열기</a></p></div>'
    });
    toInbox_(subject);
  } catch (e) { console.error(e); }
  return { ok: true, no: no };
}

// 내 메일함으로 보낸 알림은 지메일이 보낸편지함에만 넣어서, 받은편지함으로 옮기고 안 읽음으로 표시해요.
function toInbox_(subject) {
  const q = 'in:sent newer_than:1d subject:"' + String(subject).replace(/"/g, '') + '"';
  for (let i = 0; i < 4; i++) {
    Utilities.sleep(1500);
    const th = GmailApp.search(q, 0, 1);
    if (th.length) { th[0].moveToInbox(); th[0].markUnread(); return; }
  }
}

function photoFolder_() {
  const it = DriveApp.getFoldersByName(PHOTO_FOLDER);
  return it.hasNext() ? it.next() : DriveApp.createFolder(PHOTO_FOLDER);
}

function sendRequest(a, r) {
  const who = check_(a);
  if (!r || !r.name || !r.qty) throw new Error('품목 이름과 수량을 적어 주세요');
  let link = '';
  if (r.photo && /^data:image\/(jpeg|png);base64,/.test(r.photo)) {
    const m = r.photo.match(/^data:(image\/\w+);base64,(.*)$/);
    const blob = Utilities.newBlob(Utilities.base64Decode(m[2]), m[1], Utilities.formatDate(new Date(), TZ, 'yyyyMMdd_HHmm') + '_' + who.name + '.jpg');
    link = photoFolder_().createFile(blob).getUrl();
  }
  ss_().getSheetByName('신규요청').appendRow([new Date(), who.store, who.name, String(r.name), String(r.qty), String(r.need || ''), String(r.desc || ''), link, '검토 중', '']);
  try {
    const subject = '[신규 요청] ' + who.store + ' · ' + who.name + ' · ' + r.name + ' (' + Utilities.formatDate(new Date(), TZ, 'MM.dd HH:mm') + ')';
    MailApp.sendEmail({
      to: NOTIFY,
      subject: subject,
      htmlBody: '<div style="font-family:sans-serif;font-size:14px;color:#191f28"><p><b>' + esc_(who.store) + '</b>에서 신규 품목 요청이 들어왔어요.</p>' +
        '<p>요청자: ' + esc_(who.name) + '<br>품목: ' + esc_(r.name) + '<br>수량: ' + esc_(r.qty) + (r.need ? '<br>필요한 날짜: ' + esc_(r.need) : '') + '</p>' +
        (r.desc ? '<p>내용: ' + esc_(r.desc) + '</p>' : '') + (link ? '<p><a href="' + link + '">참고 사진 보기</a></p>' : '') +
        '<p><a href="https://docs.google.com/spreadsheets/d/' + SHEET_ID + '/edit">시트 열기</a></p></div>'
    });
    toInbox_(subject);
  } catch (e) { console.error(e); }
  return { ok: true };
}

function myOrders(a) {
  const who = check_(a);
  const ss = ss_();
  const orders = ss.getSheetByName('발주').getDataRange().getValues().slice(1)
    .filter(function (r) { return r[0] && String(r[2]).trim() === who.store && String(r[3]).trim() === who.name; })
    .map(function (r) {
      let lines = [];
      try { lines = JSON.parse(r[9] || '[]'); } catch (e) { }
      if (!lines.length) lines = [{ name: String(r[4] || '품목'), qty: 0, qtyText: String(r[5] || '') }];
      return { no: String(r[0]), at: r[1] instanceof Date ? r[1].getTime() : 0, lines: lines, memo: String(r[6] || ''), status: String(r[7] || '접수'), comment: String(r[8] || ''), doneAt: String(r[7]) === '발주완료' && r[10] instanceof Date ? r[10].getTime() : 0 };
    }).slice(-60);
  const requests = ss.getSheetByName('신규요청').getDataRange().getValues().slice(1)
    .filter(function (r) { return r[0] && String(r[1]).trim() === who.store && String(r[2]).trim() === who.name; })
    .map(function (r) {
      return { at: r[0] instanceof Date ? r[0].getTime() : 0, name: String(r[3] || ''), qty: String(r[4] || ''), need: r[5] instanceof Date ? Utilities.formatDate(r[5], TZ, 'yyyy-MM-dd') : String(r[5] || ''), desc: String(r[6] || ''), state: String(r[8] || '검토 중') };
    }).slice(-30);
  return { orders: orders, requests: requests };
}

// 처음 한 번 실행해서 권한을 허용해요. 메일은 보내지 않아요.
function setupTest() {
  Logger.log('남은 메일 발송량: ' + MailApp.getRemainingDailyQuota());
  Logger.log('받은편지함 안 읽은 메일: ' + GmailApp.getInboxUnreadCount());
  Logger.log(ss_().getName());
}

// ---------------- 관리자 ----------------
const ADMIN_NAME = 'unans';
const ADMIN_PASS = '여기에_관리자_비밀번호';   // 실제 값은 배포된 스크립트에만 있어요

function adminCheck_(a) {
  if (!a || String(a.name).trim() !== ADMIN_NAME || String(a.pass) !== ADMIN_PASS) throw new Error('관리자 정보가 맞지 않아요');
}
function adminLogin(a) {
  try { adminCheck_(a); return { ok: true }; }
  catch (e) { return { ok: false, msg: e.message }; }
}
function ts_(v) { return v instanceof Date ? v.getTime() : 0; }

function adminData(a) {
  adminCheck_(a);
  const ss = ss_();
  const orders = ss.getSheetByName('발주').getDataRange().getValues().slice(1)
    .filter(function (r) { return r[0]; })
    .map(function (r) {
      let lines = [];
      try { lines = JSON.parse(r[9] || '[]'); } catch (e) { }
      return { no: String(r[0]), at: ts_(r[1]), store: String(r[2] || ''), who: String(r[3] || ''), items: String(r[4] || ''), detail: String(r[5] || ''), memo: String(r[6] || ''), status: String(r[7] || '접수'), comment: String(r[8] || ''), lines: lines, changedAt: ts_(r[10]) };
    });
  const requests = ss.getSheetByName('신규요청').getDataRange().getValues()
    .map(function (r, i) {
      return { row: i + 1, at: ts_(r[0]), store: String(r[1] || ''), who: String(r[2] || ''), name: String(r[3] || ''), qty: String(r[4] || ''), need: r[5] instanceof Date ? Utilities.formatDate(r[5], TZ, 'yyyy-MM-dd') : String(r[5] || ''), desc: String(r[6] || ''), photo: String(r[7] || ''), state: String(r[8] || '검토 중'), comment: String(r[9] || '') };
    }).slice(1).filter(function (q) { return q.at; });
  const staff = ss.getSheetByName('직원').getDataRange().getValues()
    .map(function (r, i) { return { row: i + 1, store: String(r[0] || '').trim(), name: String(r[1] || '').trim() }; })
    .slice(1).filter(function (s) { return s.name; });
  return { orders: orders, requests: requests, staff: staff };
}

function adminSetOrder(a, no, status, comment) {
  adminCheck_(a);
  if (['접수', '발주완료', '보류', '취소'].indexOf(status) < 0) throw new Error('상태 값이 맞지 않아요');
  const sh = ss_().getSheetByName('발주');
  const col = sh.getRange(1, 1, sh.getLastRow(), 1).getValues();
  for (let i = 1; i < col.length; i++) {
    if (String(col[i][0]) === String(no)) {
      sh.getRange(i + 1, 8).setValue(status);
      if (comment !== null && comment !== undefined) sh.getRange(i + 1, 9).setValue(String(comment));
      sh.getRange(i + 1, 11).setValue(new Date());
      return { ok: true };
    }
  }
  throw new Error('발주를 찾지 못했어요');
}

function adminSetRequest(a, row, name, state, comment) {
  adminCheck_(a);
  if (['검토 중', '진행', '보류', '반려'].indexOf(state) < 0) throw new Error('상태 값이 맞지 않아요');
  const sh = ss_().getSheetByName('신규요청');
  if (String(sh.getRange(row, 4).getValue()) !== String(name)) throw new Error('요청을 찾지 못했어요. 새로고침해 주세요');
  sh.getRange(row, 9).setValue(state);
  if (comment !== null && comment !== undefined) sh.getRange(row, 10).setValue(String(comment));
  sh.getRange(row, 11).setValue(new Date());
  return { ok: true };
}

function adminAddStaff(a, store, name) {
  adminCheck_(a);
  name = String(name || '').trim();
  if (!name) throw new Error('이름을 입력해 주세요');
  ss_().getSheetByName('직원').appendRow([String(store), name]);
  return { ok: true };
}

function adminDelOrder(a, no) {
  adminCheck_(a);
  const sh = ss_().getSheetByName('발주');
  const nos = sh.getRange(1, 1, sh.getLastRow(), 1).getValues();
  for (let i = nos.length - 1; i >= 1; i--) {
    if (String(nos[i][0]) === String(no)) { sh.deleteRow(i + 1); return { ok: true }; }
  }
  throw new Error('발주를 찾지 못했어요. 새로고침해 주세요');
}

function adminDelStaff(a, row, name) {
  adminCheck_(a);
  const sh = ss_().getSheetByName('직원');
  if (String(sh.getRange(row, 2).getValue()).trim() !== String(name)) throw new Error('직원을 찾지 못했어요. 새로고침해 주세요');
  sh.deleteRow(row);
  return { ok: true };
}

// 웹앱 배포용: 드라이브 「발주 웹앱 파일」 폴더의 파일들을 돌려줘요(같은 이름이면 가장 최근 것). 이미 공개되는 화면 파일만 들어 있는 폴더예요.
const WEB_FOLDER_ID = '1EHlvvWGPyWEtC8OOZgaO4HzYKdIYackR';
function webFiles() {
  const it = DriveApp.getFolderById(WEB_FOLDER_ID).getFiles(), pick = {};
  while (it.hasNext()) { const f = it.next(); if (f.isTrashed()) continue; const n = f.getName(); if (!pick[n] || f.getLastUpdated() > pick[n].getLastUpdated()) pick[n] = f; }
  const out = {};
  Object.keys(pick).forEach(function (n) { out[n] = Utilities.base64Encode(pick[n].getBlob().getBytes()); });
  return out;
}

// 웹앱(GitHub Pages)에서 부르는 창구예요. 화면이 {fn, args}를 보내면 결과를 JSON으로 돌려줘요.
const API_ = { checkPass: checkPass, login: login, placeOrder: placeOrder, sendRequest: sendRequest, myOrders: myOrders,
  adminLogin: adminLogin, adminData: adminData, adminSetOrder: adminSetOrder, adminSetRequest: adminSetRequest,
  adminAddStaff: adminAddStaff, adminDelOrder: adminDelOrder, adminDelStaff: adminDelStaff, webFiles: webFiles };
function doPost(e) {
  let out;
  try {
    const req = JSON.parse(e.postData.contents);
    const f = API_[req.fn];
    if (!f) throw new Error('알 수 없는 요청이에요');
    out = { ok: true, result: f.apply(null, req.args || []) };
  } catch (err) { out = { ok: false, error: String(err && err.message || err) }; }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

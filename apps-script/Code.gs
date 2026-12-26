/**
 * Nơi lưu chung cho trang theo dõi hóa chất XLN (bản 2, có kiểm tra đăng nhập).
 * Dán toàn bộ đoạn này vào https://script.google.com (Dự án mới), rồi Triển khai dưới dạng Ứng dụng web:
 *   Thực thi với tư cách: Tôi.  Người có quyền truy cập: Bất kỳ ai.
 * Dữ liệu lưu trong tệp "xln-du-lieu.json" trên Google Drive của người triển khai.
 * Mật khẩu chỉ kiểm tra ở đây; trình duyệt không bao giờ nhận được mã băm mật khẩu.
 */
var TEN_TEP = 'xln-du-lieu.json';
var MK_MAC_DINH = '123456';
var HAN_PHIEN = 7 * 24 * 3600 * 1000; // phiên đăng nhập 7 ngày

function props_() { return PropertiesService.getScriptProperties(); }
function tep_() {
  var id = props_().getProperty('fileId');
  if (id) { try { return DriveApp.getFileById(id); } catch (e) { } }
  return null;
}
function doc_() {
  var f = tep_();
  return f ? JSON.parse(f.getBlob().getDataAsString()) : { rev: 0, state: null, auth: {}, tokens: {} };
}
function ghi_(d) {
  var s = JSON.stringify(d), f = tep_();
  if (f) f.setContent(s);
  else { f = DriveApp.createFile(TEN_TEP, s, 'application/json'); props_().setProperty('fileId', f.getId()); }
  props_().setProperty('rev', String(d.rev));
  if (d.state && d.state.openDay) props_().setProperty('openDay', d.state.openDay);
}
function tra_(o) { o.kv = 2; return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function sha_(s) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, s, Utilities.Charset.UTF_8)
    .map(function (b) { return ('0' + (b & 255).toString(16)).slice(-2); }).join('');
}
function muoi_() { return Utilities.getUuid().replace(/-/g, '').slice(0, 16); }
function datMk_(d, uid, pw) { var s = muoi_(); d.auth[uid] = { salt: s, pw: sha_(s + '|' + pw) }; }
function dungMk_(d, uid, pw) { var a = d.auth[uid]; return !!a && a.pw === sha_(a.salt + '|' + pw); }
/* Bỏ dấu, chữ hoa, bỏ tiền tố EVNNĐQT/ (giống trang web) */
function khoa_(s) {
  return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D')
    .trim().toUpperCase().replace(/^EVNNDQT\s*[\/\\]\s*/, '');
}
/* Trả state cho trình duyệt: xóa salt và mã băm */
function sach_(st) {
  if (!st) return st;
  var c = JSON.parse(JSON.stringify(st));
  (c.users || []).forEach(function (u) { delete u.salt; delete u.pw; });
  return c;
}
function nguoi_(d, uid) { return (d.state.users || []).filter(function (u) { return u.id === uid; })[0]; }
function xacThuc_(d, tok) {
  var t = d.tokens[tok];
  if (!t || t.exp < Date.now()) return null;
  var u = nguoi_(d, t.uid);
  return u && u.on ? u : null;
}

function doGet(e) {
  var m = thangDangGhi_(), moc = new Date(thangSau_(m) + '-01T12:00:00+07:00').getTime();
  if (String(props_().getProperty('openDay') || '').slice(0, 7) > m && Date.now() >= moc) { // đến lúc sang tháng: làm trong khóa
    var lock = LockService.getScriptLock();
    if (lock.tryLock(1000)) { try { var d = doc_(); if (d.state) { ghiSheet_(d.state); } } catch (er) { props_().setProperty('ghiSheetLog', new Date().toISOString() + ' Lỗi: ' + er); } finally { lock.releaseLock(); } }
  }
  return tra_({ rev: Number(props_().getProperty('rev') || 0) }); // chỉ số phiên bản, không có dữ liệu
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(25000);
  try {
    var q = JSON.parse(e.postData.contents), d = doc_(), now = Date.now(), u;
    d.auth = d.auth || {}; d.tokens = d.tokens || {};
    for (var k in d.tokens) if (d.tokens[k].exp < now) delete d.tokens[k];

    if (q.a === 'init') { // chỉ một lần, khi nơi lưu còn trống
      if (d.state) return tra_({ ok: false, err: 'Nơi lưu chung đã có dữ liệu.' });
      var st = q.state; d.auth = {};
      (st.users || []).forEach(function (x) { if (x.salt && x.pw) d.auth[x.id] = { salt: x.salt, pw: x.pw }; else datMk_(d, x.id, MK_MAC_DINH); delete x.salt; delete x.pw; });
      d.state = st; d.rev = 1; ghi_(d);
      return tra_({ ok: true, rev: d.rev });
    }
    if (!d.state) return tra_({ ok: false, empty: true });

    if (q.a === 'login') {
      var kq = khoa_(q.u);
      u = (d.state.users || []).filter(function (x) { return khoa_(x.login) === kq; })[0];
      if (!u || !dungMk_(d, u.id, q.p)) return tra_({ ok: false, err: 'Tên đăng nhập hoặc mật khẩu không đúng.' });
      if (!u.on) return tra_({ ok: false, err: 'Tài khoản này đã bị khóa. Liên hệ người quản trị.' });
      var tok = Utilities.getUuid() + muoi_();
      d.tokens[tok] = { uid: u.id, exp: now + HAN_PHIEN }; ghi_(d);
      return tra_({ ok: true, tok: tok, uid: u.id, must: !!u.must, rev: d.rev, state: sach_(d.state), sheet: docSheetAnToan_(d.state) });
    }

    u = xacThuc_(d, q.tok);
    if (!u) return tra_({ ok: false, auth: false, err: 'Phiên đăng nhập đã hết, vui lòng đăng nhập lại.' });

    if (q.a === 'pull') return tra_({ ok: true, rev: d.rev, state: sach_(d.state), sheet: docSheetAnToan_(d.state) });

    if (q.a === 'xuat') { // tải file báo cáo đúng mẫu Google Sheet (cả tháng, hoặc một sheet ngày)
      var fid = fileThang_(String(q.m || '')); if (!fid) return tra_({ ok: false, err: 'Chưa có file Google Sheet của tháng ' + q.m + '.' });
      var url = 'https://docs.google.com/spreadsheets/d/' + fid + '/export?format=xlsx';
      if (q.ngay) { var sn = SpreadsheetApp.openById(fid).getSheetByName(String(q.ngay)); if (!sn) return tra_({ ok: false, err: 'Không có sheet ngày ' + q.ngay + '.' }); url += '&gid=' + sn.getSheetId(); }
      var rs = UrlFetchApp.fetch(url, { headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() }, muteHttpExceptions: true });
      if (rs.getResponseCode() !== 200) return tra_({ ok: false, err: 'Google không xuất được file (mã ' + rs.getResponseCode() + ').' });
      return tra_({ ok: true, b64: Utilities.base64Encode(rs.getContent()) });
    }

    if (q.a === 'logout') { delete d.tokens[q.tok]; ghi_(d); return tra_({ ok: true }); }

    if (q.a === 'setpw') {
      if (!dungMk_(d, u.id, q.p) && !(u.must && dungMk_(d, u.id, MK_MAC_DINH))) return tra_({ ok: false, err: 'Mật khẩu hiện tại không đúng.' });
      if (!q.np || q.np.length < 6 || q.np === MK_MAC_DINH) return tra_({ ok: false, err: 'Mật khẩu mới không hợp lệ.' });
      datMk_(d, u.id, q.np); u.must = false; d.rev++; ghi_(d);
      return tra_({ ok: true, rev: d.rev, state: sach_(d.state) });
    }

    if (q.a === 'resetpw') {
      if (u.role !== 'QT') return tra_({ ok: false, err: 'Chỉ tài khoản quản trị được đặt lại mật khẩu.' });
      var x = nguoi_(d, q.uid); if (!x) return tra_({ ok: false, err: 'Không có tài khoản này.' });
      datMk_(d, x.id, MK_MAC_DINH); x.must = true; d.rev++; ghi_(d);
      return tra_({ ok: true, rev: d.rev, state: sach_(d.state) });
    }

    if (q.a === 'push') {
      if (Number(q.rev) !== Number(d.rev)) return tra_({ ok: false, conflict: true, rev: d.rev, state: sach_(d.state) });
      var inc = q.state, old = {};
      (d.state.users || []).forEach(function (x) { old[x.id] = x; });
      var tenCu = {}; (d.state.users || []).forEach(function (x) { tenCu[x.name] = 1; tenCu[khoa_(x.login)] = 1; });
      // chỉ quản trị thêm tài khoản; riêng vận hành viên khu vực lò máy có sẵn trong danh sách của trang thì máy nào cũng bổ sung được
      if (u.role !== 'QT') inc.users = (inc.users || []).filter(function (x) { return old[x.id] || ((x.role === 'VHK' || x.role === 'TKLM') && x.must && x.on && !tenCu[x.name] && !tenCu[khoa_(x.login)]); });
      (inc.users || []).forEach(function (x) {
        delete x.salt; delete x.pw;
        var o = old[x.id];
        if (!o) { datMk_(d, x.id, MK_MAC_DINH); x.must = true; }       // tài khoản mới: mật khẩu mặc định
        else if (u.role !== 'QT') { x.role = o.role; x.on = o.on; x.must = o.must; x.login = o.login; if (o.area) x.area = o.area; else delete x.area; } // chỉ quản trị đổi quyền, khóa tài khoản
        else if (x.must && !o.must) datMk_(d, x.id, MK_MAC_DINH);       // quản trị đặt lại mật khẩu
      });
      if (u.role !== 'QT') (d.state.users || []).forEach(function (o) { if (!(inc.users || []).some(function (x) { return x.id === o.id; })) inc.users.push(o); });
      d.state = inc; d.rev++; ghi_(d);
      try { ghiSheet_(d.state); } catch (er) { props_().setProperty('ghiSheetLog', new Date().toISOString() + ' Lỗi: ' + er); }
      try { ghiKV_(d.state); } catch (er) { props_().setProperty('ghiKVLog', new Date().toISOString() + ' Lỗi: ' + er); }
      return tra_({ ok: true, rev: d.rev });
    }
    return tra_({ ok: false, err: 'Yêu cầu không hợp lệ.' });
  } finally {
    lock.releaseLock();
  }
}

/* ===== Ghi số liệu đã chốt trên web về file Google Sheets báo cáo =====
   Mỗi tháng một file, mỗi ngày một sheet tên "01".."31". Chỉ ghi ô nhập tay (không đụng ô công thức). */
var GHI_DE = true; // true: ngày chốt trên web thì ô nhập của ngày đó lấy theo web
var FILE_BAO_CAO = '1pbXNe1b7DtmE7NyvqYkM14zv4WKJ6wQffrsFvYg9qKg'; // file báo cáo đang dùng (ghi tháng hiện tại)
var THANG_DAU = '2026-12';
var BAT_DAU_GHI = '2026-12-23'; // chỉ ghi về Sheet các ngày từ đây trở đi; ngày trước đó Sheet là số gốc, không bao giờ ghi đè                                          // tháng file đang chứa khi bắt đầu dùng
/* File của một tháng: tháng đang ghi là file báo cáo; tháng đã qua là bản lưu trữ tạo lúc sang tháng */
function thangDangGhi_() { return props_().getProperty('thangDangGhi') || THANG_DAU; }
function fileThang_(m) {
  if (m === thangDangGhi_()) return FILE_BAO_CAO;
  return JSON.parse(props_().getProperty('luuTru') || '{}')[m] || null;
}
var KIEM_DONG = { 6: 'HCl', 20: 'HCl', 31: 'A-Polyme', 47: 'A-Polyme', 61: 'Coaguland' };
var BAN_DO = [ // [dòng, mã điểm trên web, cột mức cuối G, cột nhập I, cột sử dụng/xuất K]
  [6, 'BT_HCl', 'closeH', 'in'], [7, 'BT_NaOH', 'closeH', 'in'],
  [8, 'BT_APAM', null, 'in', 'out'], [9, 'BT_ALUM', null, 'in', 'out'], [10, 'BT_NaOCl', null, 'in', 'out'],
  [20, 'DEMI_HCl', 'closeH', 'in'], [21, 'DEMI_NaOH', 'closeH', 'in'],
  [31, 'WT_APAM', null, 'in', 'used'], [32, 'WT_ALUM', null, 'in', 'used'],
  [33, 'WT_NaOCl', 'closeH', 'in'], [34, 'WT_NaOH', 'closeH', 'in'], [38, 'PW_NaOCl', null, 'in'],
  [47, 'WWT_APAM', null, 'in', 'used'], [48, 'WWT_ALUM', null, 'in', 'used'],
  [49, 'WWT_HCl', 'closeH', 'in'], [50, 'WWT_NaOH', 'closeH', 'in'], [51, 'WWT_NaOCl', 'closeH', 'in'], [52, 'WWT_CPAM', null, 'in', 'used'],
  [61, 'NT_FeCl3', 'closeH', 'in'], [62, 'NT_HCl', 'closeH', 'in'], [63, 'NT_NaOH', 'closeH', 'in'], [64, 'NT_CHEL', 'closeH', 'in'], [65, 'NT_NaOCl', 'closeH', 'in']
];
var VAN_HANH = [[17, 'DEMI', { C: 'hA', D: 'qA', E: 'hB', F: 'qB', I: 'meter', M: 'lv' }], [28, 'WT', { C: 'hA', E: 'qA', G: 'hB', I: 'qB', M: 'lv' }]];
function lamTron_(v, u) { return u === 'kg' ? Math.round(v * 100) / 100 : Math.round(v * 1000) / 1000; }
/* Danh sách ô cần ghi cho một ngày đã chốt: [{a1, v}] */
function oNgay_(rep, truoc) {
  var out = [], rows = {};
  (rep.rows || []).forEach(function (r) { rows[r.id] = r; });
  BAN_DO.forEach(function (m) {
    var r = rows[m[1]]; if (!r) return;
    if (m[2] && r.closeH != null) out.push({ a1: 'G' + m[0], v: lamTron_(r.closeH, 'm') });
    if (m[3] && r[m[3]] != null) out.push({ a1: 'I' + m[0], v: lamTron_(r[m[3]], r.u) });
    if (m[4] && r[m[4]] != null) out.push({ a1: 'K' + m[0], v: lamTron_(r[m[4]], r.u) });
  });
  VAN_HANH.forEach(function (m) {
    var o = (rep.ops || {})[m[1]] || {};
    for (var c in m[2]) if (o[m[2][c]] != null && o[m[2][c]] !== '') out.push({ a1: c + m[0], v: Number(o[m[2][c]]) });
  });
  var lv0 = truoc && truoc.ops && truoc.ops.DEMI && truoc.ops.DEMI.lv; // mức bồn nước khử khoáng đầu ngày = cuối ngày hôm trước
  if (lv0 != null && lv0 !== '') out.push({ a1: 'L17', v: Number(lv0) });
  return out;
}
function ghiSheet_(st) {
  var sang = kiemTraSangThang_(st);
  var P = props_(), da = JSON.parse(P.getProperty('daGhi') || '{}'), log = [];
  var ngayWeb = {};
  (st.ev || []).forEach(function (e) { if (e.type === 'close' && !e.cancel && e.src !== 'sheet') ngayWeb[e.day] = true; });
  (st.closes || []).forEach(function (rep) {
    if (rep.old || !rep.closed || !ngayWeb[rep.day] || rep.day < BAT_DAU_GHI) return;
    var id = fileThang_(rep.day.slice(0, 7)); if (!id) return;
    var truoc = (st.closes || []).filter(function (x) { return !x.old && x.closed && x.day < rep.day; }).sort(function (a, b) { return a.day < b.day ? 1 : -1; })[0];
    var ds = oNgay_(rep, truoc), nho = da[rep.day] || {}, dau = JSON.stringify(ds);
    if (nho._ === dau) return;                 // ngày này không đổi từ lần ghi trước
    var sh = SpreadsheetApp.openById(id).getSheetByName(rep.day.slice(8));
    if (!sh) { log.push(rep.day + ': không có sheet'); return; }
    var vung = sh.getRange('A1:N70'), V = vung.getValues(), F = vung.getFormulas(), B = vung.getBackgrounds(), n = 0;
    for (var k in KIEM_DONG) if (String(V[k - 1][0]).indexOf(KIEM_DONG[k]) !== 0) { log.push(rep.day + ': sheet khác mẫu ở dòng ' + k); return; }
    ds.forEach(function (x) {
      var c = x.a1.charCodeAt(0) - 65, r = Number(x.a1.slice(1)) - 1;
      if (F[r][c] || String(B[r][c]).toLowerCase() !== '#ffff00') return; // chỉ ô nền vàng (ô nhập tay), không đụng ô có hàm
      var cu = V[r][c], trong = cu === '' || cu === 0 || cu === '0';
      var cuaWeb = nho[x.a1] != null && Number(cu) === Number(nho[x.a1]);
      if (!GHI_DE && !trong && !cuaWeb) return; // chế độ giữ số nhập tay
      if (trong || Number(cu) !== x.v) { sh.getRange(x.a1).setValue(x.v); n++; }
      nho[x.a1] = x.v;
    });
    nho._ = dau;
    da[rep.day] = nho; if (n) log.push(rep.day + ': ghi ' + n + ' ô');
  });
  P.setProperty('daGhi', JSON.stringify(da));
  if (sang) log.unshift(sang);
  P.setProperty('ghiSheetLog', new Date().toISOString() + ' ' + log.join('; '));
}

/* ===== Sổ hóa chất lò máy (dòng 75 trở xuống của sheet ngày) =====
   st.kv[ngày].c = { ô: giá trị } chỉ gồm ô nhập. Chỉ ghi ô nền vàng không có hàm; ô web đã xóa thì xóa trên Sheet nếu còn đúng số web ghi lần trước. */
var BAT_DAU_KV = '2026-12-26', KV_TU = 75, KV_DEN = 160;
function ghiKV_(st) {
  var P = props_(), da = JSON.parse(P.getProperty('daGhiKV') || '{}'), log = [], kv = st.kv || {}, cache = {};
  Object.keys(kv).sort().forEach(function (day) {
    if (day < BAT_DAU_KV) return;
    var id = fileThang_(day.slice(0, 7)); if (!id) return;
    var c = (kv[day] && kv[day].c) || {}, cu = da[day] || {}, dau = JSON.stringify(c);
    if (cu._ === dau) return;
    var ss = cache[id] || (cache[id] = SpreadsheetApp.openById(id)), sh = ss.getSheetByName(day.slice(8));
    if (!sh) { log.push(day + ': không có sheet'); return; }
    var vung = sh.getRange('A' + KV_TU + ':N' + KV_DEN), V = vung.getValues(), F = vung.getFormulas(), B = vung.getBackgrounds(), n = 0, moi = {};
    if (String(V[0][0]).indexOf('III.') !== 0) { log.push(day + ': sheet khác mẫu ở dòng ' + KV_TU); return; }
    var o = function (a1) { var r = Number(a1.slice(1)) - KV_TU, k = a1.charCodeAt(0) - 65; return r < 0 || r >= V.length || k < 0 || k > 13 || F[r][k] || String(B[r][k]).toLowerCase() !== '#ffff00' ? null : [r, k]; };
    Object.keys(c).forEach(function (a1) {
      var p = o(a1); if (!p) return;
      if (String(V[p[0]][p[1]]) !== String(c[a1])) { sh.getRange(a1).setValue(c[a1]); n++; }
      moi[a1] = c[a1];
    });
    Object.keys(cu).forEach(function (a1) {
      if (a1 === '_' || a1 in c) return; var p = o(a1);
      if (p && String(V[p[0]][p[1]]) === String(cu[a1])) { sh.getRange(a1).clearContent(); n++; }
    });
    moi._ = dau; da[day] = moi; if (n) log.push(day + ': ghi ' + n + ' ô lò máy');
  });
  P.setProperty('daGhiKV', JSON.stringify(da));
  P.setProperty('ghiKVLog', new Date().toISOString() + ' ' + log.join('; '));
}

/* ===== Sang tháng mới =====
   Khi ngày cuối tháng đã chốt (web đã mở ngày của tháng sau):
   1. Lưu một bản sao file báo cáo, tên có tháng, cùng thư mục (bản lưu trữ của tháng vừa xong).
   2. Xóa số ở các ô vàng của sheet 01..31 trong file đang dùng, giữ nguyên mọi hàm.
   3. Sheet 01 lấy số đầu tháng từ ngày cuối tháng trước (đúng các ô mà sheet 02 lấy từ sheet 01). */
function soNgay_(m) { var y = Number(m.slice(0, 4)), t = Number(m.slice(5, 7)); return new Date(Date.UTC(y, t, 0)).getUTCDate(); }
function thangSau_(m) { var y = Number(m.slice(0, 4)), t = Number(m.slice(5, 7)) + 1; if (t > 12) { t = 1; y++; } return y + '-' + ('0' + t).slice(-2); }
/* Chỉ sang tháng khi web đã chốt ngày cuối tháng VÀ đã quá 12h00 ngày 01 tháng sau,
   để ca trực kịp nhập tay các mục web chưa có của ngày cuối tháng. */
function kiemTraSangThang_(st) {
  var m = thangDangGhi_();
  if (!st || !st.openDay || st.openDay.slice(0, 7) <= m) return '';
  var t = thangSau_(m), moc = new Date(t + '-01T12:00:00+07:00');
  if (Date.now() < moc.getTime()) return '';
  return sangThang_();
}
function sangThang_() {
  var P = props_(), m = thangDangGhi_(), t = thangSau_(m), lt = JSON.parse(P.getProperty('luuTru') || '{}');
  var f = DriveApp.getFileById(FILE_BAO_CAO), ten = f.getName() + ' - THÁNG ' + m.slice(5, 7) + '-' + m.slice(0, 4);
  // 1. Bản lưu: nếu lần trước đã tạo (bị ngắt giữa chừng) thì dùng lại, không tạo bản thứ hai
  if (!lt[m]) {
    var ban = f.getParents().hasNext() ? f.makeCopy(ten, f.getParents().next()) : f.makeCopy(ten);
    lt[m] = ban.getId(); P.setProperty('luuTru', JSON.stringify(lt));
  }
  // 2. Kiểm tra bản lưu đủ sheet và có số ngày cuối tháng; không đạt thì dừng, không xóa gì
  var ss = SpreadsheetApp.openById(FILE_BAO_CAO), lu = SpreadsheetApp.openById(lt[m]), tenCuoi = ('0' + soNgay_(m)).slice(-2);
  var cuoiLu = lu.getSheetByName(tenCuoi), s02 = lu.getSheetByName('02');
  var Vc = cuoiLu ? cuoiLu.getRange('A1:N' + KV_DEN).getValues() : null;
  var loi = lu.getSheets().length !== ss.getSheets().length || !cuoiLu || !s02 ? 'thiếu sheet' : (Vc[5][6] === '' || Vc[5][6] == null ? 'chưa có số ngày ' + tenCuoi : '');
  if (loi) { // bỏ bản lưu hỏng vào thùng rác, lần sau tạo lại; file đang dùng chưa bị xóa gì
    DriveApp.getFileById(lt[m]).setTrashed(true); delete lt[m]; P.setProperty('luuTru', JSON.stringify(lt));
    throw new Error('Bản lưu tháng ' + m + ' ' + loi + ', chưa sang tháng.');
  }
  // 3. Số đầu tháng lấy từ bản lưu (không lấy từ file đang dùng, để chạy lại vẫn đúng)
  var F2 = s02.getRange('A1:N' + KV_DEN).getFormulas(), mang = {};
  for (var r = 0; r < KV_DEN; r++) for (var c = 0; c < 14; c++) {
    var k = /^='01'!([A-N])(\d+)$/.exec(F2[r][c] || '');
    if (k) mang[String.fromCharCode(65 + c) + (r + 1)] = Vc[Number(k[2]) - 1][k[1].charCodeAt(0) - 65];
  }
  // 4. Xóa ô vàng sheet 01..31 của file đang dùng, giữ hàm; sheet 01 nhận số đầu tháng
  ss.getSheets().forEach(function (sh) {
    if (!/^\d\d$/.test(sh.getName())) return;
    var vung = sh.getRange('A1:N' + KV_DEN), F = vung.getFormulas(), B = vung.getBackgrounds(), xoa = [];
    for (var r = 0; r < KV_DEN; r++) for (var c = 0; c < 14; c++) {
      var a1 = String.fromCharCode(65 + c) + (r + 1);
      if (F[r][c]) continue;
      if (sh.getName() === '01' && a1 in mang) { sh.getRange(a1).setValue(mang[a1]); continue; }
      if (String(B[r][c]).toLowerCase() === '#ffff00') xoa.push(a1);
    }
    if (xoa.length) sh.getRangeList(xoa).clearContent();
  });
  P.setProperty('thangDangGhi', t);
  var da = JSON.parse(P.getProperty('daGhi') || '{}'); for (var d in da) if (d.slice(0, 7) === t) delete da[d]; P.setProperty('daGhi', JSON.stringify(da));
  var dk = JSON.parse(P.getProperty('daGhiKV') || '{}'); for (var d2 in dk) if (d2.slice(0, 7) <= t) delete dk[d2]; P.setProperty('daGhiKV', JSON.stringify(dk));
  return 'Sang tháng ' + t + ', lưu trữ tháng ' + m + ': ' + ten;
}

/* Chạy tay trong trình soạn Apps Script để ghi lại toàn bộ (cũng dùng để cấp quyền Google Sheets lần đầu) */
function ghiSheetNgay() { ghiSheet_(doc_().state); Logger.log(props_().getProperty('ghiSheetLog')); }
function ghiKVNgay() { ghiKV_(doc_().state); Logger.log(props_().getProperty('ghiKVLog')); }

/* ===== Đọc các ngày ca trực đã nhập trong Google Sheets mà web chưa có =====
   Bắt đầu từ ngày đang mở trên web, đọc lần lượt đến ngày đầu tiên sheet chưa có mức bồn HCl tổng (G6). */
var O_DOC = ['G6', 'I6', 'G7', 'I7', 'I8', 'K8', 'I9', 'K9', 'I10', 'K10', 'C17', 'D17', 'E17', 'F17', 'I17', 'M17', 'G20', 'I20', 'G21', 'I21',
  'C28', 'E28', 'G28', 'I28', 'M28', 'I31', 'K31', 'I32', 'K32', 'G33', 'I33', 'G34', 'I34', 'I38', 'I47', 'K47', 'I48', 'K48', 'G49', 'I49', 'G50', 'I50', 'G51', 'I51', 'I52', 'K52',
  'I60', 'G61', 'I61', 'G62', 'I62', 'G63', 'I63', 'G64', 'I64', 'G65', 'I65'];
function ngaySau_(d) { var t = new Date(d + 'T12:00:00Z'); t.setUTCDate(t.getUTCDate() + 1); return t.toISOString().slice(0, 10); }
function docSheet_(st) {
  var out = [], day = st && st.openDay, cache = {};
  for (var i = 0; day && i < 7; i++) {
    var id = fileThang_(day.slice(0, 7)); if (!id) break;
    var ss = cache[id] || (cache[id] = SpreadsheetApp.openById(id)), sh = ss.getSheetByName(day.slice(8)); if (!sh) break;
    var V = sh.getRange('A1:N70').getValues(), ok = true;
    for (var k in KIEM_DONG) if (String(V[k - 1][0]).indexOf(KIEM_DONG[k]) !== 0) ok = false;
    if (!ok || V[5][6] === '' || V[5][6] == null) break;
    var c = {};
    O_DOC.forEach(function (a) { var v = V[Number(a.slice(1)) - 1][a.charCodeAt(0) - 65]; c[a] = (v === '' || v == null || isNaN(Number(v))) ? null : Number(v); });
    out.push({ d: day, c: c });
    day = ngaySau_(day);
  }
  return out;
}
function docSheetAnToan_(st) { try { return docSheet_(st); } catch (e) { props_().setProperty('docSheetLog', new Date().toISOString() + ' Lỗi: ' + e); return []; } }

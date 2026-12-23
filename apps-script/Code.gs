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
}
function tra_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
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
      return tra_({ ok: true, tok: tok, uid: u.id, must: !!u.must, rev: d.rev, state: sach_(d.state) });
    }

    u = xacThuc_(d, q.tok);
    if (!u) return tra_({ ok: false, auth: false, err: 'Phiên đăng nhập đã hết, vui lòng đăng nhập lại.' });

    if (q.a === 'pull') return tra_({ ok: true, rev: d.rev, state: sach_(d.state) });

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
      if (u.role !== 'QT') inc.users = (inc.users || []).filter(function (x) { return old[x.id]; }); // chỉ quản trị thêm tài khoản
      (inc.users || []).forEach(function (x) {
        delete x.salt; delete x.pw;
        var o = old[x.id];
        if (!o) { datMk_(d, x.id, MK_MAC_DINH); x.must = true; }       // tài khoản mới: mật khẩu mặc định
        else if (u.role !== 'QT') { x.role = o.role; x.on = o.on; x.must = o.must; x.login = o.login; } // chỉ quản trị đổi quyền, khóa tài khoản
        else if (x.must && !o.must) datMk_(d, x.id, MK_MAC_DINH);       // quản trị đặt lại mật khẩu
      });
      if (u.role !== 'QT') (d.state.users || []).forEach(function (o) { if (!(inc.users || []).some(function (x) { return x.id === o.id; })) inc.users.push(o); });
      d.state = inc; d.rev++; ghi_(d);
      return tra_({ ok: true, rev: d.rev });
    }
    return tra_({ ok: false, err: 'Yêu cầu không hợp lệ.' });
  } finally {
    lock.releaseLock();
  }
}

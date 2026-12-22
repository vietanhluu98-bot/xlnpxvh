/**
 * Nơi lưu chung cho trang theo dõi hóa chất XLN.
 * Dán toàn bộ đoạn này vào Google Sheets › Tiện ích mở rộng › Apps Script, rồi Triển khai dưới dạng Ứng dụng web.
 * Dữ liệu lưu trong 1 tệp "xln-du-lieu.json" trên Google Drive của người triển khai.
 */
var TEN_TEP = 'xln-du-lieu.json';

function tep_() {
  var p = PropertiesService.getScriptProperties(), id = p.getProperty('fileId');
  if (id) { try { return DriveApp.getFileById(id); } catch (e) { } }
  return null;
}
function doc_() {
  var f = tep_();
  return f ? JSON.parse(f.getBlob().getDataAsString()) : { rev: 0, t: 0, state: null };
}
function tra_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

/* GET ?m=rev : chỉ trả số phiên bản. GET : trả toàn bộ dữ liệu. */
function doGet(e) {
  if (e && e.parameter && e.parameter.m === 'rev') {
    var r = Number(PropertiesService.getScriptProperties().getProperty('rev') || 0);
    return tra_({ rev: r });
  }
  return tra_(doc_());
}

/* POST {rev, state}: chỉ ghi khi rev khớp bản đang lưu, tránh hai máy ghi đè nhau. */
function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(25000);
  try {
    var req = JSON.parse(e.postData.contents);
    var cur = doc_();
    if (Number(req.rev) !== Number(cur.rev)) return tra_({ ok: false, rev: cur.rev, state: cur.state });
    var nxt = { rev: cur.rev + 1, t: Date.now(), state: req.state };
    var s = JSON.stringify(nxt), f = tep_(), props = PropertiesService.getScriptProperties();
    if (f) f.setContent(s);
    else { f = DriveApp.createFile(TEN_TEP, s, 'application/json'); props.setProperty('fileId', f.getId()); }
    props.setProperty('rev', String(nxt.rev));
    return tra_({ ok: true, rev: nxt.rev });
  } finally {
    lock.releaseLock();
  }
}

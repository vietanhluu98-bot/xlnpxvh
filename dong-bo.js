/* Đồng bộ số liệu giữa các máy qua Google Apps Script (nơi lưu chung).
   SYNC_URL để trống thì trang chạy như cũ, lưu riêng trên từng máy. */
'use strict';
const SYNC_URL_MAC_DINH = '';
const SYNC_URL = store.get('xln_sync_url') || SYNC_URL_MAC_DINH;

const SYNC = { rev: Number(store.get('xln_rev') || 0), dirty: store.get('xln_dirty') === '1', ready: false, busy: false, timer: 0, last: 0, err: '' };
const syncSet = (rev, dirty) => { SYNC.rev = rev; SYNC.dirty = dirty; store.set('xln_rev', String(rev)); store.set('xln_dirty', dirty ? '1' : '0'); };

async function syncGet(revOnly) {
  const r = await fetch(SYNC_URL + (revOnly ? '?m=rev' : ''), { cache: 'no-store' });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  return r.json();
}
async function syncPost(state) {
  const r = await fetch(SYNC_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ rev: SYNC.rev, state }) });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  return r.json();
}
const dlgOpen = () => { const d = document.getElementById('dlg'); return d && d.open; };
function syncBadge() {
  const el = document.getElementById('syncst'); if (!el) return;
  el.textContent = SYNC.err ? 'Chưa đồng bộ được, sẽ thử lại' : SYNC.dirty ? 'Đang lưu lên máy chủ…' : 'Đã đồng bộ';
  el.className = 'sync ' + (SYNC.err ? 'bad' : SYNC.dirty ? 'wait' : 'ok');
}
/* Nhận bản trên máy chủ thay cho bản trong máy */
function syncTake(doc) {
  const raw = JSON.stringify(doc.state);
  store.set(KEY, raw); syncSet(doc.rev, false);
  load(); // bổ sung số từ Google Sheets nếu có bản mới hơn, hoặc tài khoản mới
  if (store.get(KEY) !== raw) syncSet(doc.rev, true);
}

async function syncPush() {
  if (!SYNC_URL || !SYNC.ready || SYNC.busy || !SYNC.dirty) return;
  SYNC.busy = true;
  try {
    const st = JSON.parse(store.get(KEY));
    const r = await syncPost(st);
    if (r.ok) { if (store.get(KEY) === JSON.stringify(st)) syncSet(r.rev, false); else { SYNC.rev = r.rev; store.set('xln_rev', String(r.rev)); } SYNC.err = ''; }
    else {
      syncTake({ rev: r.rev, state: r.state });
      SYNC.busy = false; render();
      toast('Máy khác vừa cập nhật số liệu. Trang đã tải số mới nhất, thao tác vừa rồi chưa được lưu, vui lòng làm lại.');
    }
  } catch (e) { SYNC.err = e.message; }
  SYNC.busy = false; syncBadge();
  if (SYNC.dirty && !SYNC.err) setTimeout(syncPush, 300);
}

async function syncPull(force) {
  if (!SYNC_URL || SYNC.busy) return;
  try {
    if (!force) { const h = await syncGet(true); if (h.rev <= SYNC.rev) { SYNC.err = ''; syncBadge(); if (SYNC.dirty) syncPush(); return; } }
    if (SYNC.dirty && SYNC.ready) { syncPush(); return; }
    const doc = await syncGet(false);
    if (!doc.state) { SYNC.rev = 0; syncSet(0, true); }            // máy chủ còn trống: gửi bản đang có lên
    else if (doc.rev !== SYNC.rev || !SYNC.ready) { syncTake(doc); if (!dlgOpen()) render(); }
    SYNC.err = '';
  } catch (e) { SYNC.err = e.message; }
  syncBadge();
}

if (SYNC_URL) {
  const save0 = save;
  save = function () { save0(); if (SYNC.ready) { syncSet(SYNC.rev, true); clearTimeout(SYNC.timer); SYNC.timer = setTimeout(syncPush, 400); syncBadge(); } };
  (async () => {
    await syncPull(true); SYNC.ready = true;
    if (SYNC.dirty) syncPush();
    setInterval(() => { if (!dlgOpen()) syncPull(false); }, 30000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden && !dlgOpen()) syncPull(false); });
  })();
  const sty = document.createElement('style');
  sty.textContent = '.sync{position:fixed;right:10px;bottom:8px;font-size:12px;padding:3px 8px;border-radius:10px;background:#eef3fb;color:#334;z-index:50}.sync.ok{background:#e6f4ea;color:#1e6b34}.sync.wait{background:#fff4d6;color:#7a5a00}.sync.bad{background:#fde7e7;color:#a12020}';
  document.head.appendChild(sty);
  const b = document.createElement('div'); b.id = 'syncst'; b.className = 'sync'; b.textContent = 'Đang tải số liệu chung…'; document.body.appendChild(b);
}

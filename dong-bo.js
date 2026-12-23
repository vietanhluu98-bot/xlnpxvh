/* Đồng bộ số liệu giữa các máy qua Google Apps Script (nơi lưu chung, có kiểm tra đăng nhập).
   SYNC_URL để trống thì trang chạy như cũ, lưu riêng trên từng máy. */
'use strict';
const SYNC_URL_MAC_DINH = 'https://script.google.com/macros/s/AKfycbzOul6VUcDocctxQ_ST71-fsy75vsHYay8rTW8_4fr59B2kd-IFTG4V-RYF5nDOjmGriw/exec';
const SYNC_URL = store.get('xln_sync_url') || SYNC_URL_MAC_DINH;
const SYNC_ON = !!SYNC_URL;

const tokS = { get: () => { try { return sessionStorage.getItem('xln_tok'); } catch (e) { return null; } }, set: v => { try { v ? sessionStorage.setItem('xln_tok', v) : sessionStorage.removeItem('xln_tok'); } catch (e) { } } };
const SYNC = { rev: Number(store.get('xln_rev') || 0), dirty: store.get('xln_dirty') === '1', ready: false, busy: false, timer: 0, err: '' };
const syncSet = (rev, dirty) => { SYNC.rev = rev; SYNC.dirty = dirty; store.set('xln_rev', String(rev)); store.set('xln_dirty', dirty ? '1' : '0'); };
const dlgOpen = () => { const d = document.getElementById('dlg'); return d && d.open; };

async function api(a, body) {
  const r = await fetch(SYNC_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ a, tok: tokS.get(), ...body }) });
  if (!r.ok) throw new Error('Không kết nối được máy chủ (HTTP ' + r.status + ').');
  const j = await r.json();
  if (j.auth === false) { tokS.set(null); sess.set(null); me = null; SYNC.ready = false; render(); toast(j.err); throw new Error(j.err); }
  return j;
}
async function revNow() { const r = await fetch(SYNC_URL + '?m=rev', { cache: 'no-store' }); return (await r.json()).rev; }

function syncBadge() {
  const el = document.getElementById('syncst'); if (!el) return;
  el.style.display = tokS.get() ? '' : 'none';
  el.textContent = SYNC.err ? 'Chưa đồng bộ được, sẽ thử lại' : SYNC.dirty ? 'Đang lưu lên máy chủ…' : 'Đã đồng bộ';
  el.className = 'sync ' + (SYNC.err ? 'bad' : SYNC.dirty ? 'wait' : 'ok');
}
/* Nhận bản trên máy chủ thay cho bản trong máy (bản máy chủ không có mã băm mật khẩu) */
function syncTake(rev, state) {
  const raw = JSON.stringify(state);
  store.set(KEY, raw); syncSet(rev, false);
  load(); // bổ sung số từ Google Sheets nếu có bản mới hơn
  if (store.get(KEY) !== raw) syncSet(rev, true);
}

async function syncPush() {
  if (!SYNC.ready || SYNC.busy || !SYNC.dirty || !tokS.get()) return;
  SYNC.busy = true;
  try {
    const raw = store.get(KEY), st = JSON.parse(raw);
    const r = await api('push', { rev: SYNC.rev, state: st });
    if (r.ok) { if (store.get(KEY) === raw) syncSet(r.rev, false); else { SYNC.rev = r.rev; store.set('xln_rev', String(r.rev)); } SYNC.err = ''; }
    else if (r.conflict) {
      syncTake(r.rev, r.state); SYNC.busy = false; if (!dlgOpen()) render();
      toast('Máy khác vừa cập nhật số liệu. Trang đã tải số mới nhất, thao tác vừa rồi chưa được lưu, vui lòng làm lại.');
    } else SYNC.err = r.err || 'lỗi';
  } catch (e) { SYNC.err = e.message; }
  SYNC.busy = false; syncBadge();
  if (SYNC.dirty && !SYNC.err) setTimeout(syncPush, 300);
}

async function syncPull(force) {
  if (!tokS.get() || SYNC.busy) return;
  try {
    if (!force && (await revNow()) <= SYNC.rev) { SYNC.err = ''; syncBadge(); if (SYNC.dirty) syncPush(); return; }
    if (SYNC.dirty && SYNC.ready && !force) { syncPush(); return; }
    const r = await api('pull', {});
    if (r.ok) { syncTake(r.rev, r.state); SYNC.ready = true; if (!dlgOpen()) render(); if (SYNC.dirty) syncPush(); }
    SYNC.err = '';
  } catch (e) { SYNC.err = e.message; }
  syncBadge();
}

/* Đăng nhập qua máy chủ. Lần đầu, nơi lưu còn trống thì gửi bản đang có trong máy lên làm bản gốc. */
async function syncLogin(login, pw, bad) {
  try {
    let r = await api('login', { u: login, p: pw });
    if (r.empty) { const i = await api('init', { state: JSON.parse(store.get(KEY)) }); if (!i.ok) return bad(i.err); r = await api('login', { u: login, p: pw }); }
    if (!r.ok) return bad(r.err);
    tokS.set(r.tok); syncTake(r.rev, r.state); SYNC.ready = true;
    me = S.users.find(u => u.id === r.uid); sess.set(r.uid);
    mutate(() => log(me, 'Đăng nhập', me.login)); view = 'home'; render(); syncBadge();
    if (r.must) changePw(true);
  } catch (e) { bad(e.message); }
}
async function syncSetPw(oldPw, newPw) {
  const r = await api('setpw', { p: oldPw, np: newPw });
  if (!r.ok) throw new Error(r.err);
  syncTake(r.rev, r.state);
}
async function syncResetPw(uid) {
  const r = await api('resetpw', { uid });
  if (!r.ok) throw new Error(r.err);
  syncTake(r.rev, r.state);
}
function syncLogout() { if (tokS.get()) api('logout', {}).catch(() => { }); tokS.set(null); SYNC.ready = false; syncBadge(); }

if (SYNC_ON) {
  const save0 = save;
  save = function () { save0(); if (SYNC.ready) { syncSet(SYNC.rev, true); clearTimeout(SYNC.timer); SYNC.timer = setTimeout(syncPush, 400); syncBadge(); } };
  const sty = document.createElement('style');
  sty.textContent = '.sync{position:fixed;right:10px;bottom:8px;font-size:12px;padding:3px 8px;border-radius:10px;background:#eef3fb;color:#334;z-index:50}.sync.ok{background:#e6f4ea;color:#1e6b34}.sync.wait{background:#fff4d6;color:#7a5a00}.sync.bad{background:#fde7e7;color:#a12020}';
  document.head.appendChild(sty);
  const b = document.createElement('div'); b.id = 'syncst'; b.className = 'sync'; document.body.appendChild(b);
  if (!tokS.get()) { sess.set(null); me = null; render(); }   // chưa đăng nhập qua máy chủ thì phải đăng nhập lại
  syncBadge();
  syncPull(true);
  setInterval(() => { if (!dlgOpen()) syncPull(false); }, 30000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !dlgOpen()) syncPull(false); });
}

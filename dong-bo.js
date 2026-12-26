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
  if (j.kv) KV_SRV = j.kv === true ? 1 : Number(j.kv) || 0;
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

/* Ngày ca trực đã nhập trong Google Sheets mà web chưa có phiếu nào: dựng thành phiếu như khi nạp từ Sheets */
function ngayTuSheet(x) {
  const c = x.c, n = v => v == null ? 0 : v, r4 = v => Math.round(v * 10000) / 10000, ev = [], st = current();
  const lastClose = S.ev.filter(e => e.type === 'close' && !e.cancel).pop();
  const vals = { ...(lastClose ? lastClose.vals : {}) };
  const chia = (total, dests, rest) => { let left = total; const to = []; for (const [d, a] of dests) { const v = r4(Math.min(left, n(c[a]))); if (v > 0) { to.push({ p: d, src: v, v }); left -= v; } } if (left > 0.0005) to.push({ p: rest, src: r4(left), v: r4(left) }); return to; };
  for (const [id, G, I, dests, rest] of [['BT_HCl', 'G6', 'I6', [['WWT_HCl', 'I49']], 'DEMI_HCl'], ['BT_NaOH', 'G7', 'I7', [['WT_NaOH', 'I34'], ['WWT_NaOH', 'I50']], 'DEMI_NaOH']]) {
    const inn = n(c[I]); if (inn > 0) ev.push({ type: 'in', p: id, v: inn, h1: null, note: 'Theo Google Sheets' });
    const h0 = st[id].h, h1 = c[G]; if (h1 == null) continue;
    const out = r4(pt(id).k * (h0 - h1) + inn); if (out <= 0.0005) continue;
    ev.push({ type: 'out', p: id, v: out, to: chia(out, dests, rest), note: 'Theo mức bồn trong Google Sheets', h0, h1 });
  }
  for (const [id, I, K, dests, rest] of [['BT_APAM', 'I8', 'K8', [['WT_APAM', 'I31'], ['WWT_APAM', 'I47'], ['NT_APAM', 'I60']], 'WT_APAM'], ['BT_ALUM', 'I9', 'K9', [['WT_ALUM', 'I32'], ['WWT_ALUM', 'I48']], 'WT_ALUM'], ['BT_NaOCl', 'I10', 'K10', [['WT_NaOCl', 'I33'], ['WWT_NaOCl', 'I51'], ['PW_NaOCl', 'I38']], 'WT_NaOCl']]) {
    if (n(c[I]) > 0) ev.push({ type: 'in', p: id, v: n(c[I]), h1: null, note: 'Theo Google Sheets' });
    if (n(c[K]) > 0) ev.push({ type: 'out', p: id, v: n(c[K]), to: chia(n(c[K]), dests, rest), h0: null, h1: null, note: 'Theo Google Sheets' });
  }
  for (const [id, I] of [['WWT_CPAM', 'I52'], ['NT_FeCl3', 'I61'], ['NT_HCl', 'I62'], ['NT_NaOH', 'I63'], ['NT_CHEL', 'I64'], ['NT_NaOCl', 'I65']])
    if (n(c[I]) > 0) ev.push({ type: 'in', p: id, v: n(c[I]), h1: null, note: 'Theo Google Sheets' });
  for (const [id, G] of [['BT_HCl', 'G6'], ['BT_NaOH', 'G7'], ['DEMI_HCl', 'G20'], ['DEMI_NaOH', 'G21'], ['WT_NaOCl', 'G33'], ['WT_NaOH', 'G34'], ['WWT_HCl', 'G49'], ['WWT_NaOH', 'G50'], ['WWT_NaOCl', 'G51'], ['NT_FeCl3', 'G61'], ['NT_HCl', 'G62'], ['NT_NaOH', 'G63'], ['NT_CHEL', 'G64'], ['NT_NaOCl', 'G65']])
    if (c[G] != null) vals[id] = c[G];
  for (const [id, K] of [['WT_APAM', 'K31'], ['WT_ALUM', 'K32'], ['WWT_APAM', 'K47'], ['WWT_ALUM', 'K48'], ['WWT_CPAM', 'K52']]) vals[id] = n(c[K]);
  const op = m => { const o = {}; for (const k in m) if (c[m[k]] != null) o[k] = c[m[k]]; return o; };
  return { d: x.d, ev, vals, ops: { DEMI: op({ hA: 'C17', qA: 'D17', hB: 'E17', qB: 'F17', meter: 'I17', lv: 'M17' }), WT: op({ hA: 'C28', qA: 'E28', hB: 'G28', qB: 'I28', lv: 'M28' }) } };
}
/* Thêm vào web những ngày Sheets đã có mà web chưa nhập; trả về danh sách ngày đã thêm */
function napTuSheet(days) {
  const added = [];
  for (const x of days || []) {
    if (x.d !== S.openDay || S.ev.some(e => !e.cancel && e.day === x.d)) break;
    addRealDay(ngayTuSheet(x)); added.push(x.d.slice(8) + '/' + x.d.slice(5, 7));
  }
  if (added.length) { S.audit.push({ t: Date.now(), u: 'Hệ thống', r: '', act: 'Lấy từ Google Sheets', detail: 'Ngày ' + added.join(', ') + ' (ca trực nhập trong Sheets, web chưa có)' }); checkLow(); }
  return added;
}
function syncSheet(r) { if (r && r.sheet && r.sheet.length && napTuSheet(r.sheet).length) save(); }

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
    if (r.ok) { syncTake(r.rev, r.state); SYNC.ready = true; syncSheet(r); if (!dlgOpen()) render(); if (SYNC.dirty) syncPush(); }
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
    me = S.users.find(u => u.id === r.uid); sess.set(r.uid); syncSheet(r);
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
  KV_SRV = 0; // chờ máy chủ báo đã nhận tài khoản khu vực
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

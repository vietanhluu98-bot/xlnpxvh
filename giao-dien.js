/* Giao diện. Mọi phép tính và kiểm tra nằm trong tinh-toan.js */
'use strict';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
let me = null, view = 'home', F = {}, files = [];
const sess = { get: () => { try { return sessionStorage.getItem('xln_u'); } catch (e) { return null; } }, set: v => { try { v ? sessionStorage.setItem('xln_u', v) : sessionStorage.removeItem('xln_u'); } catch (e) { } } };

const NAV = {
  VHV: [['home', 'Trang chủ'], ['in', 'Nhập'], ['out', 'Xuất'], ['read', 'Thông số ca'], ['close', 'Chốt ngày'], ['log', 'Nhật ký'], ['report', 'Báo cáo ngày'], ['month', 'Báo cáo tháng'], ['trend', 'Xu hướng']],
  _: [['home', 'Tổng quan'], ['log', 'Nhật ký'], ['report', 'Báo cáo ngày'], ['month', 'Báo cáo tháng'], ['trend', 'Xu hướng'], ['prop', 'Đề xuất nhập']],
  QT: [['home', 'Tổng quan'], ['admin', 'Quản trị'], ['log', 'Nhật ký'], ['report', 'Báo cáo ngày'], ['month', 'Báo cáo tháng'], ['trend', 'Xu hướng']]
};
const navOf = r => NAV[r] || NAV._;
const opt = (v, t, sel) => `<option value="${esc(v)}"${v === sel ? ' selected' : ''}>${esc(t)}</option>`;
const list = (cls, a) => a.length ? `<div class="msg ${cls}"><ul>${a.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>` : '';
const toLocal = t => dayOf(t) + 'T' + pad(new Date(t).getHours()) + ':' + pad(new Date(t).getMinutes());
const defTime = () => { const n = now(), e = endOf(S.openDay); return toLocal(n >= e ? e - 60000 : Math.max(n, startOf(S.openDay))); };
const readTime = s => s ? new Date(s).getTime() : NaN;
const isBig = p => p.u === 'kg' && !isLevel(p);

function toast(t) { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toast.h); toast.h = setTimeout(() => e.classList.remove('on'), 3800); }
/* Hộp hỏi lại. ok trả về lỗi (ném ra) thì hộp vẫn mở. */
function ask({ title, html = '', reason = '', okText = 'Xác nhận', hideOk = false, ok }) {
  const d = $('#dlg');
  d.innerHTML = `<h2>${esc(title)}</h2>${html}${reason ? `<label>${esc(reason)}<textarea id="why" rows="2"></textarea></label>` : ''}<div id="derr"></div><div class="row" style="margin-top:14px">${hideOk ? '' : `<button id="dok">${esc(okText)}</button>`}<button class="sec" id="dno">${hideOk ? 'Quay lại sửa' : 'Quay lại'}</button></div>`;
  $('#dno').onclick = () => d.close();
  if (!hideOk) $('#dok').onclick = async () => {
    const b = $('#dok'); b.disabled = true;
    try { const w = reason ? $('#why').value.trim() : ''; if (reason && !w) throw new Error('Cần ghi lý do.'); await ok(w); d.close(); } catch (e) { $('#derr').innerHTML = `<div class="msg bad" style="margin-top:12px">${esc(e.message)}</div>`; b.disabled = false; }
  };
  d.showModal();
}

/* ---------- Giấy tờ đính kèm: lưu trong IndexedDB của trình duyệt ---------- */
function idb(mode, fn, name = 'f') {
  return new Promise((res, rej) => {
    let q; try { q = indexedDB.open('xln_web', 2); } catch (e) { return rej(new Error('Trình duyệt không cho lưu tệp.')); }
    q.onupgradeneeded = () => { for (const s of ['f', 'ts']) if (!q.result.objectStoreNames.contains(s)) q.result.createObjectStore(s); };
    q.onerror = () => rej(new Error('Trình duyệt không cho lưu tệp.'));
    q.onsuccess = () => { const tx = q.result.transaction(name, mode), r = fn(tx.objectStore(name)); tx.oncomplete = () => { q.result.close(); res(r.result); }; tx.onerror = () => rej(new Error('Không lưu được tệp, có thể hết dung lượng.')); };
  });
}
const FILE_OK = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
async function saveFiles(fs) {
  const out = [];
  for (const f of fs) { const id = 'f' + Date.now() + Math.random().toString(36).slice(2, 8); await idb('readwrite', s => s.put(f, id)); out.push({ id, name: f.name, size: f.size }); }
  return out;
}
async function openFile(id) {
  const f = await idb('readonly', s => s.get(id)); if (!f) return toast('Không tìm thấy tệp trên máy này.');
  if (f.type.startsWith('image/')) { const url = URL.createObjectURL(f); ask({ title: f.name, html: `<img src="${url}" alt="Giấy tờ kèm theo" style="max-width:100%">`, okText: 'Đóng', ok() { URL.revokeObjectURL(url); } }); } else saveBlob(f, f.name);
}
const fileLinks = a => (a || []).map(f => `<button class="mini sec" data-act="file" data-id="${esc(f.id)}">${esc(f.name)}</button>`).join(' ');

/* ---------- Khung trang ---------- */
function go(v) { view = v; F = {}; files = []; render(); scrollTo(0, 0); }
function render() {
  load(); const id = sess.get() || (me && me.id); me = S.users.find(u => u.id === id && u.on) || null;
  if (!me) return login();
  if (checkRemind()) load();
  const [v] = view.split(':'); if (!navOf(me.role).some(n => n[0] === v)) view = 'home';
  const cur = view.split(':')[0], un = myNotes().filter(n => !n.read.includes(me.id)).length, t = now();
  const late = now() >= endOf(S.openDay), un2 = un;
  $('#app').innerHTML = `<header class="top"><img class="logo" src="hinh/logo-evn-quang-trach.png" alt="EVN, Nhà máy Nhiệt điện Quảng Trạch"><div class="ttl"><b>THEO DÕI HÓA CHẤT XỬ LÝ NƯỚC</b><span>Phân xưởng Vận hành</span></div><span class="sp"></span>
  <div class="who"><span id="clock">${clockText()}</span><button data-act="notes" class="bell${un2 ? ' has' : ''}">Thông báo${un2 ? ' <i>' + un2 + '</i>' : ''}</button><span class="me"><b>${esc(me.name)}</b><small>${ROLE[me.role]}${me.kip ? ', kíp ' + me.kip : ''}</small></span><button data-act="pw">Đổi mật khẩu</button><button data-act="logout">Đăng xuất</button></div></header>
  <nav class="noprint">${navOf(me.role).map(([k, n]) => `<button data-act="go" data-v="${k}"${k === cur ? ' aria-current="page"' : ''}>${n}</button>`).join('')}</nav>
  ${late ? `<div class="alarm noprint">Đã qua 24h, ngày ${fDay(S.openDay)} chưa chốt số liệu.${me.role === 'VHV' && cur !== 'close' ? ' <button class="mini" data-act="go" data-v="close">Chốt ngày ngay</button>' : ''}</div>` : ''}
  <details class="demo noprint"><summary>${hasStore ? 'Dữ liệu lưu trong trình duyệt của máy này' : 'Trình duyệt không cho lưu, tải lại trang là mất dữ liệu'}${S.sample ? '. Đang dùng số liệu mẫu' : ''}${S.cfg.off ? '. Đồng hồ đang giả lập' : ''}</summary><div class="row"><span>Giả lập giờ để thử quy trình:</span><button class="sec mini" data-act="clk" data-v="N">Ca ngày 14h30</button><button class="sec mini" data-act="clk" data-v="C">Ca chiều 22h30</button><button class="sec mini" data-act="clk" data-v="D">Sau 24h (00h15)</button><button class="sec mini" data-act="clk" data-v="L">Quá 01h00</button>${S.cfg.off ? '<button class="sec mini" data-act="clk" data-v="R">Về giờ thật</button>' : ''}</div></details>
  ${cur === 'home' ? `<section class="hero noprint"><div><h1>${me.role === 'VHV' ? 'Trang chủ vận hành viên' : 'Tổng quan kho hóa chất'}</h1><p>Nhà máy Nhiệt điện Quảng Trạch. Ngày đang mở: <b>${fDay(S.openDay)}</b></p></div></section>` : ''}
  <main><div class="head"><img src="hinh/logo-evn-quang-trach.png" alt="" style="height:38px"><br><b>NHÀ MÁY NHIỆT ĐIỆN QUẢNG TRẠCH, PHÂN XƯỞNG VẬN HÀNH</b>${S.sample ? '<br>SỐ LIỆU MẪU, KHÔNG PHẢI SỐ LIỆU THẬT' : ''}</div><div id="v"></div></main>
  <footer class="noprint">EVN, Nhà máy Nhiệt điện Quảng Trạch. Phân xưởng Vận hành, theo dõi hóa chất xử lý nước.</footer>`;
  $('#v').innerHTML = VIEW[cur](view.split(':')[1]); if (AFTER[cur]) AFTER[cur]();
}
const clockText = () => { const s = shiftAt(now()); return `${CA[s.ca]}, kíp ${s.kip}. ${fTime(now())}`; };
function login() {
  $('#app').innerHTML = `<div class="lg"><form class="lgbox" id="lgf" autocomplete="on"><img class="lglogo" src="hinh/logo-evn-quang-trach.png" alt="EVN, Nhà máy Nhiệt điện Quảng Trạch"><h1>Theo dõi hóa chất PXVH</h1><p class="mut">Phân xưởng Vận hành. Đăng nhập bằng tài khoản được cấp.</p>
  <label>Tên đăng nhập<input id="lu" name="username" autocomplete="username" value="${esc(PREFIX)}" spellcheck="false" autocapitalize="characters"></label>
  <label style="margin-top:12px">Mật khẩu<div class="pw"><input id="lp" type="password" name="password" autocomplete="current-password"><button type="button" class="sec mini" data-act="showpw">Hiện</button></div></label>
  <div id="lerr"></div><button type="submit" style="margin-top:16px;width:100%">Đăng nhập</button>
  <p class="mut small" style="margin-top:14px">Tên đăng nhập gồm ${esc(PREFIX)}, chữ đầu của họ, chữ đầu của tên đệm và tên. Ví dụ Lưu Việt Anh là <b>${esc(PREFIX)}LVANH</b>. Quên mật khẩu, nhờ người quản trị đặt lại.</p></form></div>`;
  const u = $('#lu'); u.focus(); u.setSelectionRange(u.value.length, u.value.length);
  $('#lgf').onsubmit = ev => {
    ev.preventDefault(); const k = loginKey($('#lu').value), pw = $('#lp').value, x = S.users.find(v => loginKey(v.login) === k);
    const bad = m => { $('#lerr').innerHTML = `<div class="msg bad" style="margin-top:12px">${esc(m)}</div>`; };
    if (!k || !pw) return bad('Nhập tên đăng nhập và mật khẩu.');
    if (typeof SYNC_ON !== 'undefined' && SYNC_ON) return syncLogin($('#lu').value, pw, bad);
    if (!x || !checkPw(x, pw)) return bad('Tên đăng nhập hoặc mật khẩu không đúng.');
    if (!x.on) return bad('Tài khoản này đã bị khóa. Liên hệ người quản trị.');
    me = x; sess.set(x.id); mutate(() => log(x, 'Đăng nhập', x.login)); view = 'home'; render(); if (x.must) changePw(true);
  };
}
function changePw(first) {
  ask({
    title: first ? 'Đổi mật khẩu lần đầu' : 'Đổi mật khẩu', okText: 'Lưu mật khẩu',
    html: `${first ? '<p>Tài khoản đang dùng mật khẩu mặc định. Đặt mật khẩu riêng để tiếp tục.</p>' : ''}<p class="small mut">Tài khoản: <b>${esc(me.login)}</b></p>${first ? '' : '<label>Mật khẩu hiện tại<input id="p0" type="password" autocomplete="current-password"></label>'}<label style="margin-top:10px">Mật khẩu mới, ít nhất 6 ký tự<input id="p1" type="password" autocomplete="new-password"></label><label style="margin-top:10px">Nhập lại mật khẩu mới<input id="p2" type="password" autocomplete="new-password"></label>`,
    async ok() {
      const p1 = $('#p1').value, p2 = $('#p2').value;
      const sy = typeof SYNC_ON !== 'undefined' && SYNC_ON;
      if (!sy && !first && !checkPw(me, $('#p0').value)) throw new Error('Mật khẩu hiện tại không đúng.');
      if (p1.length < 6) throw new Error('Mật khẩu mới cần ít nhất 6 ký tự.'); if (p1 !== p2) throw new Error('Hai lần nhập mật khẩu mới không khớp.');
      if (p1 === DEF_PW) throw new Error('Không dùng lại mật khẩu mặc định.');
      if (sy) { await syncSetPw(first ? DEF_PW : $('#p0').value, p1); me = S.users.find(x => x.id === me.id); mutate(() => log(me, 'Đổi mật khẩu', me.login)); toast('Đã đổi mật khẩu.'); render(); return; }
      mutate(() => { const u = S.users.find(x => x.id === me.id); setPw(u, p1); u.must = false; log(u, 'Đổi mật khẩu', u.login); }); toast('Đã đổi mật khẩu.'); render();
    }
  });
  if (first) $('#dno').textContent = 'Đăng xuất', $('#dno').onclick = () => { $('#dlg').close(); ACT.logout(); };
}
const myNotes = () => S.notes.filter(n => n.roles.includes(me.role)).slice(-40).reverse();

const VIEW = {}, AFTER = {};
/* ---------- Trang chủ ---------- */
const bar = (p, s) => { if (!isLevel(p) || maxH(p) === Infinity) return ''; const r = Math.min(100, estH(p, s) / maxH(p) * 100); return `<div class="lv${stock(p, s) < p.low ? ' low' : ''}" title="${fNum(r, 0)}% mức tối đa"><i style="width:${r}%"></i></div>`; };
function stockTable(ps, st, cast) {
  return `<div class="tw"><table><tr><th>Hóa chất</th><th class="n">Mức</th><th></th><th class="n">Tồn</th>${cast ? '<th class="n">Đủ dùng</th>' : ''}<th></th></tr>${ps.map(p => {
    const s = st[p.id], q = stock(p, s), f = cast && forecast(p, st);
    return `<tr><td>${CHEM[p.chem]}</td><td class="n">${isLevel(p) ? fNum(estH(p, s), 2) + ' m' : '–'}</td><td>${bar(p, s)}</td><td class="n">${fQty(q, p.u)}</td>${cast ? `<td class="n">${f.days == null ? '–' : fNum(f.days, 0) + ' ngày'}</td>` : ''}<td>${p.low > 0 && q < p.low ? '<span class="tag bad">Sắp hết</span>' : ''}</td></tr>`;
  }).join('')}</table></div>`;
}
VIEW.home = () => {
  const st = current(), over = now() >= endOf(S.openDay), done = shiftsDone(S.openDay), low = receivable().filter(p => p.low > 0 && stock(p, st[p.id]) < p.low);
  let h = `<p class="mut">${['N', 'C'].map(c => CA[c] + (done.some(x => x.ca === c) ? ' đã điền ' + Math.max(...done.filter(x => x.ca === c).map(x => x.n)) + '/' + entryPts().length + ' số đo' : ' chưa điền')).join(', ')}.</p>`;
  if (me.role === 'VHV') {
    h += `<div class="big"><button data-act="go" data-v="in">Nhập hóa chất<small>Xe chở hàng đến</small></button><button data-act="go" data-v="out">Xuất hóa chất<small>Bồn tổng sang hệ thống</small></button><button data-act="go" data-v="read">Thông số ca<small>${CA[caOf(now())]}</small></button>${caOf(now()) === 'D' || over ? `<button data-act="go" data-v="close">Chốt ngày<small>Ngày ${fDay(S.openDay)}</small></button>` : ''}</div>`;
    const t = S.ev.filter(e => e.day === S.openDay && !e.cancel && e.type !== 'close');
    h += `<div class="card"><h2>Phiếu trong ngày</h2>${t.length ? evTable(t.slice().reverse()) : '<p class="mut">Chưa có phiếu nào.</p>'}</div>`;
  }
  if (me.role === 'LD') {
    const w = S.props.filter(q => q.st === 'cho'), r = S.reopen.filter(x => x.st === 'cho');
    if (w.length) h += `<div class="card"><h2>Đề xuất chờ duyệt</h2>${w.map(propCard).join('')}</div>`;
    if (r.length) h += `<div class="card"><h2>Yêu cầu sửa ngày đã chốt</h2>${r.map(x => `<p>${esc(x.by)} xin sửa ngày <b>${fDay(x.day)}</b>: ${esc(x.reason)}</p><div class="row"><button data-act="reopen" data-id="${x.id}" data-v="1">Cho sửa</button><button class="sec" data-act="reopen" data-id="${x.id}" data-v="0">Từ chối</button></div>`).join('')}</div>`;
  }
  if (low.length && me.role !== 'VHV') h += `<div class="msg warn"><b>Sắp hết:</b> ${low.map(p => esc(ptName(p))).join('; ')}. ${me.role === 'KTV' ? '<button class="mini" data-act="newprop" data-v="' + low[0].id + '">Lập đề xuất nhập</button>' : ''}</div>`;
  const l = lastClosed(1)[0];
  h += `<div class="card"><h2>Bồn tổng</h2>${stockTable(S.pts.filter(isBulk), st, true)}<p class="mut small">“Đủ dùng” tính cả tồn ở các hệ thống, chia cho lượng dùng bình quân 7 ngày gần nhất.</p></div>`;
  h += Object.keys(SYS).filter(k => k !== 'BT').map(k => `<details class="card"><summary>${SYS[k]}</summary><div>${stockTable(S.pts.filter(p => p.sys === k), st)}</div></details>`).join('');
  h += '<p class="mut small">Tồn ở các hệ thống là số đo gần nhất cộng lượng đã nhận sau đó, chưa trừ lượng dùng từ lúc đo.</p>';
  if (l) h += `<button class="sec" data-act="go" data-v="report:${l.day}">Xem báo cáo ngày ${fDay(l.day)}</button>`;
  return h;
};

/* ---------- Nhập ---------- */
/* ---------- Chọn hóa chất trong kho tổng ---------- */
const chip = (p, s, act) => `<button class="chip${F.p === p.id ? ' on' : ''}" data-act="${act}" data-v="${p.id}" aria-pressed="${F.p === p.id}"><b>${CHEM[p.chem]}</b><small>${DANG[p.chem]}, tính theo ${p.u}</small><small>Tồn ${fQty(stock(p, s), p.u)}${isLevel(p) ? ', mức ' + fNum(estH(p, s), 2) + ' m' : ''}</small></button>`;

/* ---------- Nhập ---------- */
VIEW.in = () => {
  F.p = F.p || 'BT_HCl'; const st = current(), p = pt(F.p), s = st[p.id], ps = S.props.filter(q => q.st === 'duyet' && q.p === p.id && propGot(q.id) < q.qty - EPS);
  const direct = receivable().filter(x => !isBulk(x));
  return `<h1>Nhập hóa chất vào kho tổng</h1><p class="mut">Hóa chất lỏng nhập theo m³, hóa chất bột nhập theo kg.</p>
  <h3 class="step"><i>1</i>Chọn hóa chất</h3><div class="pick">${S.pts.filter(isBulk).map(x => chip(x, st[x.id], 'pickin')).join('')}</div>
  <details class="more"${isBulk(p) ? '' : ' open'}><summary>Hóa chất không có kho tổng, nhập thẳng vào hệ thống</summary><div class="pick">${direct.map(x => chip(x, st[x.id], 'pickin').replace('</b>', '</b><small>' + SYS[x.sys] + '</small>')).join('')}</div></details>
  <h3 class="step"><i>2</i>Ghi phiếu nhập ${CHEM[p.chem]}${isBulk(p) ? '' : ', ' + SYS[p.sys].toLowerCase()}</h3>
  <div class="card"><div class="grid">
  <label>Lượng nhập (${p.u})<input class="bigin" data-f="v" inputmode="decimal" autocomplete="off" placeholder="${p.u === 'kg' ? 'Ví dụ 1.000' : 'Ví dụ 10,5'}" value="${esc(F.v)}"></label>
  <label>Giờ nhập<input type="datetime-local" data-f="t" value="${F.t || defTime()}"></label>
  <label>Biển số xe<input data-f="plate" maxlength="20" placeholder="Ví dụ 74C-123.45" value="${esc(F.plate)}"></label>
  <label>Giấy tờ kèm theo <span class="mut">ảnh hoặc PDF, nếu có</span><input type="file" id="fs" multiple accept=".jpg,.jpeg,.png,.webp,.pdf"></label>
  ${isLevel(p) && isBulk(p) ? `<label>Mức đo sau nhập (m) <span class="mut">nếu đã đo</span><input data-f="h1" inputmode="decimal" autocomplete="off" value="${esc(F.h1)}"></label>` : ''}
  ${ps.length ? `<label>Theo đề xuất<select data-f="prop">${opt('', 'Không gắn đề xuất', F.prop || '')}${ps.map(q => opt(String(q.id), `Số ${q.id}, còn ${fQty(q.qty - propGot(q.id), p.u)}`, F.prop)).join('')}</select></label>` : ''}
  <label>Ghi chú<input data-f="note" maxlength="200" value="${esc(F.note)}"></label></div>
  <div id="live"></div><button data-act="in">Kiểm tra và xác nhận nhập</button></div>`;
};
function formIn() {
  const p = pt(F.p), v = readNum(F.v, p.u === 'kg'), h1 = readNum(F.h1);
  return { f: { p: F.p, v, h1, t: readTime($('[data-f=t]').value), plate: (F.plate || '').trim(), note: (F.note || '').trim(), prop: F.prop ? Number(F.prop) : null }, bad: Number.isNaN(v) || Number.isNaN(h1) };
}
AFTER.in = () => live.in();
const live = {
  in() {
    const { f, bad } = formIn(), p = pt(f.p); if (bad) return $('#live').innerHTML = list('bad', ['Có ô không phải là số hợp lệ.']);
    if (f.v == null) return $('#live').innerHTML = '';
    const r = planIn(f);
    $('#live').innerHTML = `<div class="msg info">Nhập <b class="n">${fQty(f.v, p.u)}</b>, tồn mới ${fQty(stock(p, r.s) + f.v, p.u)}${r.expH != null ? `, mức dự kiến ${fNum(r.expH, 2)} m` : ''}.</div>` + list('bad', r.err);
  },
  out() {
    const { f, bad } = formOut(), p = pt(f.p), q = $('#qty b'); if (bad) { q.textContent = '–'; return $('#live').innerHTML = list('bad', ['Có ô không phải là số hợp lệ.']); }
    if (isLevel(p) ? f.h1 == null : f.v == null) { q.textContent = '–'; $('#live').innerHTML = ''; return; }
    const r = planOut(f);
    q.textContent = r.v > 0 ? fQty(r.v, p.u) : '–'; $('#qty').classList.toggle('ok', r.v > 0);
    const err = r.err.filter(e => r.v > 0 || !/nơi nhận|bồn nhận/.test(e));
    $('#live').innerHTML = r.v > 0 ? (F.split || !F.dest ? `<div class="msg ${Math.abs(r.rest) <= EPS ? 'ok' : 'info'}">${!F.split ? 'Lượng này xuất đến bồn nào? Chọn bồn nhận ở bước 3.' : Math.abs(r.rest) <= EPS ? 'Đã chia đủ.' : r.rest > 0 ? `Còn ${fQty(r.rest, p.u)} chưa chọn nơi nhận.` : `Chia vượt ${fQty(-r.rest, p.u)}.`}</div>` : '') + list('warn', r.warn) : list('bad', err.slice(0, 1));
    for (const d of dests(p)) { const t = r.to.find(x => x.p === d.id), e = $('#d_' + d.id), s = r.st[d.id]; e.textContent = t && t.v > 0 ? `Sau khi nhận: ${fQty(stock(d, s) + t.v, d.u)}${isLevel(d) ? `, mức ${fNum(estH(d, s) + t.v / d.k, 2)} m` : ''}` : ''; }
  },
  read() { liveRead(false); }, close() { liveRead(true); }
};

/* ---------- Xuất ---------- */
VIEW.out = () => {
  F.p = F.p || 'BT_HCl'; F.to = F.to || {}; const st = current(), p = pt(F.p), s = st[p.id], ds = dests(p);
  if (ds.length === 1) F.dest = ds[0].id; else if (!ds.some(d => d.id === F.dest)) F.dest = '';
  return `<h1>Xuất hóa chất từ kho tổng</h1><p class="mut">Chọn hóa chất, ghi lượng xuất, rồi chọn bồn của hệ thống nhận.</p>
  <h3 class="step"><i>1</i>Chọn hóa chất trong kho tổng</h3><div class="pick">${S.pts.filter(isBulk).map(x => chip(x, st[x.id], 'pickout')).join('')}</div>
  <h3 class="step"><i>2</i>${isLevel(p) ? 'Nhập mức bồn tổng sau khi xuất' : 'Nhập lượng xuất'}</h3>
  <div class="card"><div class="grid" style="align-items:end">
  ${isLevel(p) ? `<label>Mức bồn trước xuất (m)<input readonly tabindex="-1" class="ro" value="${fNum(s.h, 2)}"></label><label>Mức bồn sau xuất (m)<input class="bigin" data-f="h1" inputmode="decimal" autocomplete="off" placeholder="Ví dụ ${fPlain(Math.max(0, Math.round((s.h - .1) * 100) / 100))}" value="${esc(F.h1)}"></label>`
      : `<label>Lượng xuất (${p.u}) <span class="mut">kho còn ${fQty(s.q, p.u)}</span><input class="bigin" data-f="v" inputmode="decimal" autocomplete="off" value="${esc(F.v)}"></label>`}
  <div class="qty" id="qty"><span>Lượng xuất</span><b>–</b></div></div>
  ${isLevel(p) ? '' : `<p class="small mut">${DANG[p.chem] === 'Lỏng' ? 'Kho tổng ' + CHEM[p.chem] + ' không có bồn đo mức nên ghi thẳng số m³.' : 'Hóa chất bột ghi theo kg.'}</p>`}</div>
  <h3 class="step"><i>3</i>Chọn bồn nhận ${CHEM[p.chem]}</h3>
  <div class="dests">${ds.map(d => { const x = st[d.id]; return `<button class="dest${!F.split && F.dest === d.id ? ' on' : ''}" data-act="dest" data-v="${d.id}" aria-pressed="${F.dest === d.id}"><b>${SYS[d.sys]}</b><small>${d.kks ? 'Bồn ' + esc(d.kks) : CHEM[d.chem]}</small><small>Hiện có ${fQty(stock(d, x), d.u)}${isLevel(d) ? ', mức ' + fNum(estH(d, x), 2) + ' m' : ''}</small><em id="d_${d.id}"></em></button>`; }).join('')}</div>
  ${ds.length > 1 ? `<p><button class="mini sec" data-act="split">${F.split ? 'Chỉ xuất đến một bồn' : 'Chia cho nhiều bồn'}</button></p>` : ''}
  ${F.split ? `<div class="card"><div class="tw"><table>${ds.map(d => `<tr><td><b>${SYS[d.sys]}</b></td><td><input class="in" data-to="${d.id}" inputmode="decimal" autocomplete="off" aria-label="Lượng đến ${SYS[d.sys]}, ${p.u}" placeholder="${p.u}" value="${esc(F.to[d.id])}"></td><td><button class="mini sec" data-act="rest" data-v="${d.id}">Tất cả còn lại</button></td></tr>`).join('')}</table></div></div>` : ''}
  <div class="card"><div class="grid" style="margin:0"><label>Giờ xuất<input type="datetime-local" data-f="t" value="${F.t || defTime()}"></label><label>Ghi chú<input data-f="note" maxlength="200" value="${esc(F.note)}"></label></div></div>
  <div id="live"></div><button data-act="out">Kiểm tra và xác nhận xuất</button>`;
};
/* Lượng xuất tính từ mức bồn (lỏng có đo mức) hoặc số ghi thẳng */
function qtyOut(p, h1, v) { const s = current()[p.id]; return isLevel(p) ? (h1 != null && h1 < s.h ? p.k * (s.h - h1) : 0) : (v > 0 ? v : 0); }
function formOut() {
  const p = pt(F.p), big = p.u === 'kg', h1 = readNum(F.h1), v = readNum(F.v, big), ds = dests(p);
  const to = F.split ? ds.map(d => ({ p: d.id, v: readNum(F.to[d.id], big) })) : ds.map(d => ({ p: d.id, v: d.id === F.dest ? qtyOut(p, Number.isNaN(h1) ? null : h1, Number.isNaN(v) ? null : v) || null : null }));
  return { f: { p: F.p, h1, v, to, t: readTime($('[data-f=t]').value), note: (F.note || '').trim() }, bad: [h1, v, ...to.map(x => x.v)].some(Number.isNaN) };
}
AFTER.out = () => live.out();

/* ---------- Thông số ca và chốt ngày ---------- */
const draftKey = c => 'xln_nhap_' + (c ? 'chot_' : 'ca_') + S.openDay;
function formRead(close) {
  const vals = {}, ops = {}, bad = [];
  for (const p of entryPts()) { const x = readNum(F.x[p.id], isBig(p)); if (Number.isNaN(x)) bad.push(p.id); vals[p.id] = Number.isNaN(x) ? null : x; }
  for (const k in OPS) for (const [o] of OPS[k]) { const id = 'o_' + k + '_' + o, x = readNum(F.x[id], o === 'meter'); if (Number.isNaN(x)) bad.push(id); else if (x != null) (ops[k] = ops[k] || {})[o] = x; }
  const m = readNum(F.x.manual, true); if (Number.isNaN(m)) bad.push('manual');
  return { f: { vals, ops, manual: m || (m === 0 ? 0 : null), ca: close ? null : $('[data-f=ca]').value, t: close ? null : readTime($('[data-f=t]').value) }, bad };
}
function viewRead(close) {
  if (!F.x) { let d = store.get(draftKey(close)); F.x = d ? JSON.parse(d) : {}; const R0 = (S.redoMap && S.redoMap[S.openDay]) || S.redo; if (close && !d && R0) { for (const k in R0.vals) F.x[k] = fPlain(R0.vals[k]); { const c0 = current(); for (const p of entryPts()) if (F.x[p.id] == null) F.x[p.id] = isLevel(p) ? fPlain(Math.round(estH(p, c0[p.id]) * 1000) / 1000) : '0'; } for (const k in R0.ops) for (const o in R0.ops[k]) F.x['o_' + k + '_' + o] = fPlain(R0.ops[k][o]); if (R0.manual != null) F.x.manual = fPlain(R0.manual); } }
  const st = current(), done = shiftsDone(S.openDay), n = caOf(now()), ca = F.ca || (now() >= endOf(S.openDay) ? 'C' : n);
  return `<h1>${close ? 'Chốt ngày ' + fDay(S.openDay) : 'Thông số ca'}</h1><p class="mut">${close ? 'Điền số đo lúc 24h. Sau khi chốt, số liệu khóa và báo cáo gửi đến trưởng kíp điện, kỹ thuật viên, trưởng ca và lãnh đạo PX.' : 'Nhập mức bồn đo được cuối ca. Với hóa chất rắn, nhập số kg đã dùng từ lần điền trước.'} Số đang gõ được giữ lại trên máy này.</p>
  ${done.length ? `<p class="small">Đã điền trong ngày: ${done.map(d => `${CA[d.ca]} lúc ${fTime(d.t)} (${esc(d.by)})`).join('; ')}.</p>` : ''}
  ${close ? '' : `<div class="card"><div class="grid" style="margin:0"><label>Ca<select data-f="ca">${Object.keys(CA).map(c => opt(c, CA[c], ca)).join('')}</select></label><label>Giờ đo<input type="datetime-local" data-f="t" value="${F.t || defTime()}"></label></div></div>`}
  ${Object.keys(SYS).map(k => {
    const ps = entryPts().filter(p => p.sys === k), b = k === 'BT';
    return `<details class="card" open><summary>${SYS[k]} <span class="tag" id="c_${k}"></span></summary><div><div class="tw"><table class="rd"><tr><th>Hóa chất</th><th class="n">${b ? 'Mức sổ sách' : 'Lần trước'}</th>${b ? '' : '<th class="n">Đã nhận</th>'}<th class="n">Nhập số đo</th><th class="n">${b ? 'Chênh lệch' : 'Đã dùng'}</th><th class="n">Tồn</th></tr>${ps.map(p => {
      const s = st[p.id], L = isLevel(p);
      return `<tr><td>${CHEM[p.chem]}</td><td class="n" data-l="${b ? 'Sổ sách' : 'Lần trước'}">${L ? fNum(s.h, 2) + ' m' : fQty(s.q, p.u)}</td>${b ? '' : `<td class="n" data-l="Đã nhận">${L ? (s.recv ? fQty(s.recv, p.u) : '–') : '–'}</td>`}<td><input class="in" data-x="${p.id}" inputmode="decimal" autocomplete="off" placeholder="${L ? 'm' : 'kg dùng'}" aria-label="${esc(ptName(p))}, ${L ? 'mức bồn, m' : 'lượng đã dùng, kg'}" value="${esc(F.x[p.id])}"></td><td class="n" data-l="${b ? 'Chênh lệch' : 'Đã dùng'}" id="u_${p.id}">–</td><td class="n" data-l="Tồn" id="s_${p.id}">–</td></tr>`;
    }).join('')}</table></div>${OPS[k] ? `<h3>Vận hành ${close ? '(cả ngày)' : '(trong ca)'}</h3><div class="grid">${OPS[k].map(([o, nm, un]) => { const prev = k === 'DEMI' && (o === 'meter' || o === 'lv') ? (lastOps().DEMI || {})[o] : null; return `<label>${nm} (${un})${close && prev !== null ? ' *' : ''}${prev != null ? ` <span class="mut">đầu ngày ${fNum(prev, 2, 0)}</span>` : ''}<input data-x="o_${k}_${o}" inputmode="decimal" autocomplete="off" value="${esc(F.x['o_' + k + '_' + o])}"></label>`; }).join('')}</div>${k === 'DEMI' ? '<div id="demi"></div>' : ''}` : ''}</div></details>`;
  }).join('')}
  <div class="stick"><span id="cnt"></span><button data-act="${close ? 'close' : 'read'}">Kiểm tra và ${close ? 'chốt ngày' : 'xác nhận'}</button></div>`;
}
const fPlain = x => String(x).replace('.', ',');
VIEW.read = () => viewRead(false); VIEW.close = () => viewRead(true);
AFTER.read = () => live.read(); AFTER.close = () => { if ($('#cnt')) live.close(); };
function liveRead(close) {
  const { f, bad } = formRead(close), r = planRead(f, close), by = Object.fromEntries(r.rows.map(x => [x.p.id, x]));
  $$('[data-x]').forEach(i => i.setAttribute('aria-invalid', bad.includes(i.dataset.x)));
  for (const p of entryPts()) {
    const x = by[p.id], u = $('#u_' + p.id);
    u.textContent = x ? fQty(isBulk(p) ? x.var : x.used, p.u) : '–'; $('#s_' + p.id).textContent = x ? fQty(x.stock, p.u) : '–';
    const neg = x && (x.used < -EPS || x.stock < -EPS || (p.H && x.x > p.H)); u.style.color = neg ? 'var(--bad)' : ''; if (neg) $(`[data-x="${p.id}"]`).setAttribute('aria-invalid', true);
  }
  for (const k in SYS) { const ps = entryPts().filter(p => p.sys === k); $('#c_' + k).textContent = ps.filter(p => f.vals[p.id] != null).length + '/' + ps.length; }
  $('#cnt').textContent = `Đã điền ${r.rows.length}/${entryPts().length} hóa chất`;
  const d = demiCalc(f.ops, f.manual), old = $('[data-x=manual]');
  if (!d) $('#demi').innerHTML = '';
  else if (!d.back) $('#demi').innerHTML = `<div class="msg info">Sản xuất ${fNum(d.prod, 1)} m³, tiêu thụ ${fNum(d.use, 1)} m³ từ đầu ngày.</div>`;
  else if (!old) $('#demi').innerHTML = `<div class="msg warn">Công tơ nhỏ hơn đầu ngày. Nếu đã thay hoặc quay vòng công tơ, nhập sản lượng của ngày.<label style="max-width:240px;margin-top:8px">Sản lượng (m³)<input data-x="manual" inputmode="decimal" value="${esc(F.x.manual)}"></label></div>`;
  return { f, r, bad };
}

/* ---------- Nhật ký ---------- */
const KIND = { in: 'Nhập', out: 'Xuất', read: 'Thông số ca', close: 'Chốt ngày' };
const evText = e => e.type === 'in' ? `${CHEM[pt(e.p).chem]}: ${fQty(e.v, pt(e.p).u)}${e.plate ? ', xe ' + e.plate : ''}${e.prop ? ', đề xuất số ' + e.prop : ''}`
  : e.type === 'out' ? `${CHEM[pt(e.p).chem]}: ` + e.to.map(x => `${fQty(x.src, pt(e.p).u)} đến ${SYS[pt(x.p).sys].toLowerCase()}`).join('; ')
    : (e.ca ? CA[e.ca] + ', ' : '') + Object.keys(e.vals).length + ' số đo';
function evTable(a) {
  const st = current();
  return `<div class="tw"><table><tr><th>Giờ</th><th>Loại</th><th>Nội dung</th><th>Người ghi</th><th></th></tr>${a.map(e => `<tr class="${e.cancel ? 'cancel' : ''}"><td class="n" style="text-align:left">${fTime(e.t)}</td><td>${KIND[e.type]}</td><td>${esc(evText(e))}${e.note ? `<br><span class="mut small">${esc(e.note)}</span>` : ''}${e.files && e.files.length ? '<br>' + fileLinks(e.files) : ''}</td><td>${esc(e.by)}</td><td class="keep">${e.cancel ? `<span class="small">Đã hủy: ${esc(e.cancel.reason)}</span>` : me.role === 'VHV' && e.day === S.openDay && !canCancel(e, st) ? `<button class="mini del" data-act="cancel" data-id="${e.id}">Hủy</button>` : ''}</td></tr>`).join('')}</table></div>`;
}
VIEW.log = () => {
  F.from = F.from || addDay(S.openDay, -6); F.till = F.till || addDay(S.openDay, 1);
  return `<h1>Nhật ký</h1><div class="card"><div class="grid" style="margin:0"><label>Từ ngày<input type="date" data-f="from" value="${F.from}"></label><label>Đến ngày<input type="date" data-f="till" value="${F.till}"></label>
  <label>Loại phiếu<select data-f="k">${opt('', 'Tất cả', F.k || '')}${Object.entries(KIND).map(([k, n]) => opt(k, n, F.k)).join('')}${opt('sys', 'Thao tác hệ thống', F.k)}</select></label><label>Hóa chất<select data-f="c">${opt('', 'Tất cả', F.c || '')}${Object.entries(CHEM).map(([k, n]) => opt(k, n, F.c)).join('')}</select></label>
  <label>Hệ thống<select data-f="sys">${opt('', 'Tất cả', F.sys || '')}${Object.entries(SYS).map(([k, n]) => opt(k, n, F.sys)).join('')}</select></label>
  <label>Tìm biển số, người ghi<input data-f="q" value="${esc(F.q)}"></label></div></div><div class="card" id="logs"></div>`;
};
live.admin = () => { const e = $('#nlogin'); if (e) e.value = F.nu ? makeLogin(F.nu, S.users.map(x => x.login)) : ''; };
live.log = () => {
  const q = (F.q || '').toLowerCase();
  if (F.k === 'sys') { const a = S.audit.filter(x => dayOf(x.t) >= F.from && dayOf(x.t) <= F.till && (x.u + x.detail).toLowerCase().includes(q)).slice(-300).reverse(); $('#logs').innerHTML = `<div class="tw"><table><tr><th>Giờ</th><th>Người</th><th>Việc</th><th>Chi tiết</th></tr>${a.map(x => `<tr><td>${fTime(x.t)}</td><td>${esc(x.u)}</td><td>${esc(x.act)}</td><td>${esc(x.detail)}</td></tr>`).join('')}</table></div>`; return; }
  const a = S.ev.filter(e => e.day >= F.from && e.day <= F.till && (!F.k || e.type === F.k) && (!F.c || evIds(e).some(i => pt(i).chem === F.c)) && (!F.sys || evIds(e).some(i => pt(i).sys === F.sys)) && ((e.plate || '') + e.by + (e.note || '')).toLowerCase().includes(q)).sort((x, y) => y.t - x.t || y.id - x.id);
  $('#logs').innerHTML = a.length ? `<p class="mut small">${a.length} phiếu${a.length > 200 ? ', hiện 200 phiếu mới nhất' : ''}</p>` + evTable(a.slice(0, 200)) : '<p class="mut">Không có phiếu nào khớp.</p>';
};
AFTER.log = () => live.log();

/* ---------- Báo cáo ngày ---------- */
const Z = (x, u) => Math.abs(x) < EPS ? '–' : fQty(x, u);
VIEW.report = d => {
  const l = lastClosed(1)[0], day = F.day || d || (l ? l.day : S.openDay); F.day = day;
  const last = S.closes.length ? S.closes.map(c => c.day).sort()[0] : S.openDay;
  if (day > S.openDay || day < last) return repHead(day) + '<div class="msg info">Không có số liệu cho ngày này.</div>';
  const vers = S.closes.filter(c => c.day === day), r = F.ver ? vers.find(v => v.ver === Number(F.ver)) : getReport(day), lows = r.rows.filter(x => x.low), tol = r.rows.filter(x => x.sys === 'BT' && pt(x.id).cap && Math.abs(x.var) > pt(x.id).cap * S.cfg.tol / 100);
  let h = repHead(day) + `<p>${r.closed ? `${r.old ? '<span class="tag warn">Bản cũ</span> ' : '<span class="tag ok">Đã chốt</span> '}${r.ver > 1 ? `<span class="tag warn">Sửa đổi lần ${r.ver}</span> ` : ''}${esc(r.by)} chốt lúc ${fTime(r.at)}${r.late ? ', <b>chốt muộn</b>' : ''}.` : '<span class="tag warn">Tạm tính, chưa chốt</span>'} ${r.shifts.map(x => `${CA[x.ca]}: ${esc(x.by)}, ${fTime(x.t)}`).join('. ')}</p>`;
  if (vers.length > 1) h += `<p class="noprint">${vers.map(v => `<button class="mini sec" data-act="ver" data-v="${v.ver}">Lần ${v.ver}</button>`).join(' ')}</p>`;
  if (r.reason) h += `<div class="msg warn">Giải trình: ${esc(r.reason)}</div>`;
  if (lows.length) h += `<div class="msg warn"><b>Sắp hết:</b> ${lows.map(x => esc(ptName(pt(x.id))) + ' ' + fQty(x.close, x.u)).join('; ')}</div>`;
  if (tol.length) h += `<div class="msg warn"><b>Chênh lệch số đo và sổ sách:</b> ${tol.map(x => CHEM[x.chem] + ' ' + fQty(x.var, x.u)).join('; ')}</div>`;
  h += `<div class="card"><h2>Nhập trong ngày</h2>${r.ins.length ? `<div class="tw"><table><tr><th>Giờ</th><th>Hóa chất</th><th class="n">Lượng</th><th>Biển số xe</th><th>Người ghi</th><th>Giấy tờ, ghi chú</th></tr>${r.ins.map(i => `<tr><td>${fTime(i.t)}</td><td>${CHEM[pt(i.p).chem]}</td><td class="n">${fQty(i.v, pt(i.p).u)}</td><td>${esc(i.plate || '–')}</td><td>${esc(i.by)}</td><td>${fileLinks(i.files)} ${esc(i.note)}</td></tr>`).join('')}</table></div>` : '<p class="mut">Không nhập hóa chất.</p>'}</div>`;
  h += Object.keys(SYS).map(k => {
    const b = k === 'BT', rows = r.rows.filter(x => x.sys === k), o = r.ops[k];
    return `<div class="card"><h2>${SYS[k]}</h2><div class="tw"><table><tr><th>Hóa chất</th><th class="n">Đầu ngày</th><th class="n">${b ? 'Nhập' : 'Nhận'}</th><th class="n">${b ? 'Xuất' : 'Đã dùng'}</th>${b ? '<th class="n">Chênh lệch</th>' : ''}<th class="n">Mức cuối</th><th class="n">Tồn cuối ngày</th></tr>${rows.map(x => `<tr><td>${CHEM[x.chem]}</td><td class="n">${fQty(x.open, x.u)}</td><td class="n">${Z(x.in, x.u)}</td><td class="n">${Z(b ? x.out : x.used, x.u)}</td>${b ? `<td class="n">${Z(x.var, x.u)}</td>` : ''}<td class="n">${x.closeH == null ? '–' : fNum(x.closeH, 2) + ' m'}</td><td class="n"><b>${fQty(x.close, x.u)}</b></td></tr>`).join('')}</table></div>${OPS[k] && o ? `<p class="small">${OPS[k].filter(([c]) => o[c] != null).map(([c, n, u]) => `${n}: ${fNum(o[c], 2, 0)} ${u}`).join('; ')}</p>` : ''}${k === 'DEMI' && r.demi ? `<p><b>Nước demin:</b> sản xuất ${fNum(r.demi.prod, 1)} m³, tiêu thụ ${fNum(r.demi.use, 1)} m³.</p>` : ''}</div>`;
  }).join('');
  if (me.role === 'VHV' && r.closed && !r.old && day === addDay(S.openDay, -1)) h += `<button class="sec noprint" data-act="reqre" data-v="${day}">Xin sửa ngày này</button>`;
  return h;
};
const repHead = day => `<h1>Báo cáo hóa chất ngày ${fDay(day)}</h1><div class="row noprint" style="margin:10px 0 14px"><input type="date" data-f="day" data-re="1" aria-label="Chọn ngày" style="width:auto;margin:0" value="${day}" max="${S.openDay}"><button class="sec" data-act="xday">Tải Excel</button><button class="sec" data-act="print">In hoặc lưu PDF</button></div>`;
function dayXlsx() {
  const r = getReport(F.day), rows = [['BÁO CÁO HÓA CHẤT XLN NGÀY ' + fDay(F.day)], [(S.sample ? 'SỐ LIỆU MẪU. ' : '') + (r.closed ? `Đã chốt: ${r.by}, ${fTime(r.at)}, lần ${r.ver}` : 'Tạm tính, chưa chốt')], []], bold = [0];
  for (const k in SYS) { bold.push(rows.length, rows.length + 1); rows.push([SYS[k]], ['Hóa chất', 'Đơn vị', 'Đầu ngày', k === 'BT' ? 'Nhập' : 'Nhận', k === 'BT' ? 'Xuất' : 'Đã dùng', 'Chênh lệch', 'Mức cuối (m)', 'Tồn cuối ngày']); for (const x of r.rows.filter(x => x.sys === k)) rows.push([CHEM[x.chem], x.u, x.open, x.in, k === 'BT' ? x.out : x.used, k === 'BT' ? x.var : null, x.closeH, x.close]); for (const [c, n, u] of OPS[k] || []) if (r.ops[k] && r.ops[k][c] != null) rows.push([n, u, r.ops[k][c]]); if (k === 'DEMI' && r.demi) rows.push(['Nước demin sản xuất', 'm³', r.demi.prod], ['Nước demin tiêu thụ', 'm³', r.demi.use]); rows.push([]); }
  bold.push(rows.length, rows.length + 1); rows.push(['Nhập trong ngày'], ['Hóa chất', 'Đơn vị', 'Lượng', 'Giờ', 'Biển số xe', 'Người ghi', 'Ghi chú']);
  for (const i of r.ins) rows.push([CHEM[pt(i.p).chem], pt(i.p).u, i.v, fTime(i.t), i.plate, i.by, i.note]);
  return makeXlsx([{ name: F.day, rows, bold, widths: [28, 9, 13, 13, 13, 13, 13, 15] }]);
}

/* ---------- Báo cáo tháng ---------- */
function monthData(m) {
  const n = new Date(Number(m.slice(0, 4)), Number(m.slice(5)), 0).getDate(), days = [...Array(n)].map((_, i) => m + '-' + pad(i + 1)), reps = days.map(closedRep);
  const rows = S.pts.flatMap(p => [['in', isBulk(p) ? 'Nhập' : 'Nhận'], [isBulk(p) ? 'out' : 'used', isBulk(p) ? 'Xuất' : 'Đã dùng'], ['close', 'Tồn']].map(([k, n]) => { const v = reps.map(r => r ? (r.rows.find(x => x.id === p.id) || {})[k] : null), ok = v.filter(x => x != null); return { p, k, n, v, sum: ok.length ? (k === 'close' ? ok[ok.length - 1] : ok.reduce((a, b) => a + b, 0)) : null }; }));
  return { days, rows, count: reps.filter(Boolean).length };
}
VIEW.month = () => {
  const l = lastClosed(1)[0]; F.m = F.m || (l ? l.day : S.openDay).slice(0, 7); const d = monthData(F.m);
  return `<h1>Báo cáo tháng ${F.m.slice(5)}/${F.m.slice(0, 4)}</h1><div class="row noprint" style="margin:10px 0 14px"><input type="month" data-f="m" data-re="1" aria-label="Chọn tháng" style="width:auto;margin:0" value="${F.m}"><button class="sec" data-act="xmonth">Tải Excel</button><button class="sec" data-act="print">In hoặc lưu PDF</button></div>
  <p class="mut">${d.count} ngày đã chốt. Cột “Cả tháng” của dòng Tồn là số của ngày chốt cuối cùng trong tháng.</p>` + Object.keys(SYS).map(k => `<div class="card"><h2>${SYS[k]}</h2><div class="tw"><table class="month"><tr><th>Hóa chất</th><th>Nội dung</th><th class="n">Cả tháng</th>${d.days.map(x => `<th class="n">${x.slice(8)}</th>`).join('')}</tr>${d.rows.filter(r => r.p.sys === k).map(r => `<tr><td>${r.k === 'in' ? `${CHEM[r.p.chem]} (${r.p.u})` : ''}</td><td>${r.n}</td><td class="n"><b>${fNum(r.sum, r.p.u === 'kg' ? 0 : 2)}</b></td>${r.v.map(x => `<td class="n">${x == null ? '' : fNum(x, r.p.u === 'kg' ? 0 : 2)}</td>`).join('')}</tr>`).join('')}</table></div></div>`).join('');
};
function monthXlsx() {
  const d = monthData(F.m), rows = [[`TỔNG HỢP HÓA CHẤT XLN THÁNG ${F.m.slice(5)}/${F.m.slice(0, 4)}`], [(S.sample ? 'SỐ LIỆU MẪU. ' : '') + d.count + ' ngày đã chốt'], ['Hệ thống', 'Hóa chất', 'Đơn vị', 'Nội dung', ...d.days.map(x => 'Ngày ' + x.slice(8)), 'Cả tháng']];
  for (const r of d.rows) rows.push([SYS[r.p.sys], CHEM[r.p.chem], r.p.u, r.n, ...r.v, r.sum]);
  return makeXlsx([{ name: 'Tổng hợp', rows, bold: [0, 2], widths: [22, 20, 8, 11] }]);
}

/* ---------- Xu hướng ---------- */
const SER = ['#257de0', '#f47230', '#00b894', '#f2a600', '#ee7fac', '#008a17', '#6a4ce2', '#ec4647'];
function trendData() {
  const c = F.c || 'HCl', n = Number(F.n || 30), reps = lastClosed(n).slice().reverse();
  const ps = S.pts.filter(p => p.chem === c && (!isBulk(p) || !S.pts.some(q => q.chem === c && !isBulk(q))));
  const bulk = S.pts.find(p => p.chem === c && isBulk(p));
  return { c, n, reps, ps, bulk, val: (r, p, k) => { const x = r.rows.find(y => y.id === p.id); return x ? x[k] : null; } };
}
VIEW.trend = () => {
  F.c = F.c || 'HCl'; F.n = F.n || '30';
  const chems = Object.keys(CHEM).filter(c => S.pts.some(p => p.chem === c));
  return `<h1>Xu hướng tiêu hao</h1><p class="mut">Lượng đã dùng mỗi ngày, lấy từ các ngày đã chốt.</p>
  <div class="row noprint" style="margin:10px 0 14px"><select data-f="c" data-re="1" aria-label="Hóa chất" style="width:auto;margin:0">${chems.map(c => opt(c, CHEM[c], F.c)).join('')}</select>
  <select data-f="n" data-re="1" aria-label="Khoảng thời gian" style="width:auto;margin:0">${[['7', '7 ngày'], ['30', '30 ngày'], ['90', '90 ngày']].map(([v, t]) => opt(v, t, F.n)).join('')}</select></div>
  <div class="card"><h2 id="t1"></h2><div id="ch1" class="chart"></div></div><div class="card" id="t2w"><h2 id="t2"></h2><div id="ch2" class="chart"></div></div><div class="card"><h2>Bảng số liệu</h2><div id="tbl"></div></div>`;
};
function lineChart(el, days, series, unit) {
  const W = Math.max(320, el.clientWidth), H = 280, L = 64, R = 16, T = 14, B = 34, pw = W - L - R, ph = H - T - B;
  const all = series.flatMap(s => s.v).filter(v => v != null);
  if (!days.length || !all.length) { el.innerHTML = '<p class="mut">Chưa có ngày nào đã chốt.</p>'; return; }
  let mx = Math.max(...all, 0), mn = Math.min(...all, 0); if (mx === mn) mx = mn + 1;
  const step = 10 ** Math.floor(Math.log10((mx - mn) / 4)), nice = [1, 2, 2.5, 5, 10].map(k => k * step).find(s => (mx - mn) / s <= 5) || step * 10;
  mn = Math.floor(mn / nice) * nice; mx = Math.ceil(mx / nice) * nice;
  const X = i => L + (days.length === 1 ? pw / 2 : i * pw / (days.length - 1)), Y = v => T + ph - (v - mn) / (mx - mn) * ph;
  let g = '';
  for (let v = mn; v <= mx + nice / 2; v += nice) g += `<line x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}" stroke="${v === 0 ? '#9aa9ad' : '#e3e9ea'}"/><text x="${L - 8}" y="${Y(v) + 4}" text-anchor="end" class="ax">${fNum(v, unit === 'kg' ? 0 : 2, 0)}</text>`;
  const every = Math.ceil(days.length / Math.max(2, Math.floor(pw / 60)));
  days.forEach((d, i) => { if (i % every === 0 || i === days.length - 1) g += `<text x="${X(i)}" y="${H - 10}" text-anchor="middle" class="ax">${d.slice(8)}/${d.slice(5, 7)}</text>`; });
  for (const s of series) {
    let p = '', on = false; s.v.forEach((v, i) => { if (v == null) { on = false; return; } p += (on ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(v).toFixed(1); on = true; });
    g += `<path d="${p}" fill="none" stroke="${s.col}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`;
    if (days.length <= 31) s.v.forEach((v, i) => { if (v != null) g += `<circle cx="${X(i)}" cy="${Y(v)}" r="3.5" fill="${s.col}" stroke="#fff" stroke-width="2"/>`; });
  }
  g += `<line id="xh" y1="${T}" y2="${T + ph}" stroke="#53676e" stroke-dasharray="3 3" visibility="hidden"/><rect x="${L}" y="${T}" width="${pw}" height="${ph}" fill="transparent" id="hit"/>`;
  el.innerHTML = (series.length > 1 ? `<div class="legend">${series.map(s => `<span><i style="background:${s.col}"></i>${esc(s.name)}</span>`).join('')}</div>` : '') + `<div class="cw"><svg width="${W}" height="${H}" role="img" aria-label="Biểu đồ đường, ${series.map(s => s.name).join(', ')}">${g}</svg><div class="tip" hidden></div></div>`;
  const svg = el.querySelector('svg'), tip = el.querySelector('.tip'), xh = el.querySelector('#xh');
  const move = ev => {
    const r = svg.getBoundingClientRect(), x = ev.clientX - r.left, i = Math.max(0, Math.min(days.length - 1, Math.round(days.length === 1 ? 0 : (x - L) / pw * (days.length - 1))));
    xh.setAttribute('x1', X(i)); xh.setAttribute('x2', X(i)); xh.setAttribute('visibility', 'visible');
    tip.hidden = false; tip.innerHTML = `<b>${fDay(days[i])}</b>` + series.map(s => `<div><i style="background:${s.col}"></i>${esc(s.name)}<span>${s.v[i] == null ? '–' : fQty(s.v[i], unit)}</span></div>`).join('');
    const tx = X(i) + 14 + 220 > W ? X(i) - 14 - tip.offsetWidth : X(i) + 14; tip.style.left = tx + 'px'; tip.style.top = T + 'px';
  };
  svg.querySelector('#hit').addEventListener('pointermove', move);
  svg.querySelector('#hit').addEventListener('pointerleave', () => { tip.hidden = true; xh.setAttribute('visibility', 'hidden'); });
}
AFTER.trend = () => {
  const t = trendData(), days = t.reps.map(r => r.day), u = t.ps[0] ? t.ps[0].u : 'm³';
  const used = t.ps.map((p, i) => ({ name: SYS[p.sys], col: SER[i], v: t.reps.map(r => isBulk(p) ? t.val(r, p, 'out') : t.val(r, p, 'used')) }));
  $('#t1').textContent = `Lượng ${CHEM[t.c]} đã dùng mỗi ngày (${u})`;
  lineChart($('#ch1'), days, used, u);
  if (t.bulk) { $('#t2').textContent = `Tồn bồn tổng ${CHEM[t.c]} cuối ngày (${t.bulk.u})`; lineChart($('#ch2'), days, [{ name: 'Bồn tổng', col: SER[0], v: t.reps.map(r => t.val(r, t.bulk, 'close')) }], t.bulk.u); } else $('#t2w').hidden = true;
  const sum = s => s.v.reduce((a, v) => a + (v || 0), 0);
  $('#tbl').innerHTML = days.length ? `<div class="tw"><table><tr><th>Ngày</th>${used.map(s => `<th class="n">${esc(s.name)}</th>`).join('')}${t.bulk ? '<th class="n">Tồn bồn tổng</th>' : ''}</tr>${days.map((d, i) => `<tr><td>${fDay(d)}</td>${used.map(s => `<td class="n">${s.v[i] == null ? '–' : fQty(s.v[i], u)}</td>`).join('')}${t.bulk ? `<td class="n">${fQty(t.val(t.reps[i], t.bulk, 'close'), t.bulk.u)}</td>` : ''}</tr>`).join('')}<tr><th>Bình quân</th>${used.map(s => `<th class="n">${fQty(sum(s) / days.length, u)}</th>`).join('')}${t.bulk ? '<th></th>' : ''}</tr></table></div>` : '';
};

/* ---------- Đề xuất ---------- */
function propCard(q) {
  const p = pt(q.p), g = propGot(q.id), st = propState(q), f = forecast(p, current());
  return `<div class="card"><div class="row"><b>Số ${q.id}: ${esc(ptName(p))}, ${fQty(q.qty, p.u)}</b><span class="tag ${{ 'Chờ duyệt': 'warn', 'Từ chối': 'bad', 'Hoàn thành': 'ok', 'Đã duyệt': 'ok' }[st] || ''}">${st}</span></div>
  <p>Cần trước ${fDay(q.need)}. Lý do: ${esc(q.why)}</p><p class="small mut">Tồn ${fQty(f.total, p.u)} gồm cả các hệ thống${f.days != null ? `, đủ khoảng ${fNum(f.days, 0)} ngày` : ''}. ${g ? `Đã nhận ${fQty(g, p.u)}.` : ''} ${q.log.map(l => `${fTime(l.t)} ${esc(l.u)}: ${esc(l.x)}`).join(' · ')}</p>
  ${me.role === 'LD' && q.st === 'cho' ? `<div class="row"><button data-act="ansp" data-id="${q.id}" data-v="duyet">Duyệt</button><button class="sec" data-act="ansp" data-id="${q.id}" data-v="tralai">Trả lại</button><button class="del" data-act="ansp" data-id="${q.id}" data-v="tuchoi">Từ chối</button></div>` : ''}${me.role === 'KTV' && ['nhap', 'tralai'].includes(q.st) ? `<button class="sec" data-act="editp" data-id="${q.id}">Sửa và gửi lại</button>` : ''}</div>`;
}
VIEW.prop = () => {
  let h = '<h1>Đề xuất nhập hóa chất</h1>';
  if (me.role === 'KTV') {
    F.p = F.p || 'BT_HCl'; const p = pt(F.p), st = current(), f = forecast(p, st);
    h += `<div class="card"><h2>${F.id ? 'Sửa đề xuất số ' + F.id : 'Đề xuất mới'}</h2><div class="grid"><label>Hóa chất<select data-f="p" data-re="1">${receivable().map(x => opt(x.id, ptName(x), F.p)).join('')}</select></label><label>Lượng cần nhập (${p.u})<input data-f="v" inputmode="decimal" value="${esc(F.v)}"></label><label>Cần trước ngày<input type="date" data-f="need" value="${F.need || ''}"></label></div>
    <div class="msg info">Tồn ${fQty(f.total, p.u)} gồm cả các hệ thống. Dùng bình quân ${fQty(f.use, p.u)}/ngày${f.days != null ? `, còn đủ khoảng <b>${fNum(f.days, 0)} ngày</b>` : ''}.${f.free != null ? ` Bồn chứa thêm được ${fQty(f.free, p.u)}.` : ''}</div>
    <label>Lý do<textarea data-f="why" rows="2" maxlength="400">${esc(F.why)}</textarea></label><div class="row" style="margin-top:12px"><button data-act="sendp">Gửi duyệt</button><button class="sec" data-act="savep">Lưu nháp</button></div></div>`;
  }
  const a = S.props.filter(q => me.role === 'KTV' || q.st !== 'nhap').slice().reverse();
  return h + (a.length ? a.map(propCard).join('') : '<p class="mut">Chưa có đề xuất nào.</p>');
};

/* ---------- Quản trị ---------- */
VIEW.admin = () => `<h1>Quản trị</h1>
<div class="card"><h2>Bồn và mức cảnh báo</h2><p class="mut small">Ngày đã chốt giữ nguyên kết quả cũ. Ngày đang mở tính lại theo kích thước mới. Để trống đường kính nếu không đo mức.</p><div class="tw"><table><tr><th>Điểm tồn</th><th>KKS</th><th class="n">D (m)</th><th class="n">H (m)</th><th class="n">Dung tích (m³)</th><th class="n">Cảnh báo khi dưới</th></tr>${S.pts.map(p => `<tr><td>${esc(ptName(p))}</td><td class="small">${esc(p.kks)}</td>${['D', 'H', 'cap'].map(k => `<td>${isLevel(p) && !p.fix ? `<input class="in" data-pt="${p.id}" data-k="${k}" aria-label="${esc(ptName(p))} ${k}" value="${fPlain(p[k])}">` : `<span class="mut small">${k === 'D' ? (p.fix ? '1 m = ' + p.fix + ' kg' : 'nhập số lượng') : ''}</span>`}</td>`).join('')}<td class="n"><input class="in" data-pt="${p.id}" data-k="low" aria-label="${esc(ptName(p))} mức cảnh báo" value="${p.low ? fPlain(p.low) : ''}"> ${p.u}</td></tr>`).join('')}</table></div><button data-act="savept">Lưu cấu hình bồn</button></div>
<div class="card"><h2>Ca và ngưỡng</h2><div class="grid">${['Ca ngày từ (giờ)', 'Ca chiều từ (giờ)', 'Ca đêm từ (giờ)'].map((n, i) => `<label>${n}<input data-c="ca${i}" value="${S.cfg.ca[i]}"></label>`).join('')}<label>Ngưỡng chênh lệch (% dung tích)<input data-c="tol" value="${fPlain(S.cfg.tol)}"></label><label>Khối lượng riêng FeCl₃ 38% (kg/m³) <span class="mut">tạm, chờ xác nhận</span><input data-c="rho" value="${S.cfg.rho}"></label></div><button data-act="savecfg">Lưu</button></div>
<div class="card"><h2>Người dùng</h2><p class="mut small">Mật khẩu mặc định khi tạo mới hoặc đặt lại: <b>${DEF_PW}</b>. Người dùng phải đổi ở lần đăng nhập đầu.</p><div class="tw"><table><tr><th>Họ tên</th><th>Tên đăng nhập</th><th>Vai trò</th><th>Kíp</th><th>Trạng thái</th><th></th></tr>${S.users.map(u => `<tr><td>${esc(u.name)}</td><td><code>${esc(u.login)}</code></td><td>${ROLE[u.role]}${u.role === 'VHK' ? `<br><select class="in" data-ua="${esc(u.id)}" aria-label="Khu vực của ${esc(u.name)}" style="width:auto">${Object.entries(KV_KHU).map(([k, x]) => opt(k, x.ten, u.area || '')).join('')}</select>` : ''}</td><td><select class="in" data-uk="${esc(u.id)}" aria-label="Kíp của ${esc(u.name)}" style="width:auto">${opt('', '–', u.kip || '')}${KIPS.map(k => opt(k, k, u.kip || '')).join('')}</select></td><td>${u.on ? (u.must ? '<span class="tag warn">Chưa đổi mật khẩu</span>' : 'Đang dùng') : '<span class="tag bad">Đã khóa</span>'}</td><td class="row">${u.id === me.id ? '' : `<button class="mini sec" data-act="resetpw" data-v="${esc(u.id)}">Đặt lại mật khẩu</button><button class="mini sec" data-act="lock" data-v="${esc(u.id)}">${u.on ? 'Khóa' : 'Mở khóa'}</button>`}</td></tr>`).join('')}</table></div><p class="small mut">Lịch tháng mới có thay đổi người: đổi kíp, khu vực ở bảng trên rồi bấm Lưu; người mới thì thêm ở dưới; người chuyển đi thì bấm Khóa.</p><button data-act="saveusers">Lưu kíp và khu vực</button>
<h3>Thêm người dùng</h3><div class="grid"><label>Họ và tên<input data-f="nu" maxlength="60" value="${esc(F.nu)}"></label><label>Vai trò<select data-f="nr">${Object.entries(ROLE).map(([k, n]) => opt(k, n, F.nr || 'VHV')).join('')}</select></label><label>Khu vực (VHV khu vực lò máy)<select data-f="na">${Object.entries(KV_KHU).map(([k, x]) => opt(k, x.ten, F.na || 'TH')).join('')}</select></label><label>Kíp<select data-f="nk">${opt('', 'Không theo kíp', F.nk || '')}${KIPS.map(k => opt(k, 'Kíp ' + k, F.nk)).join('')}</select></label><label>Tên đăng nhập sẽ là<input readonly tabindex="-1" style="background:var(--soft)" id="nlogin" value="${esc(F.nu ? makeLogin(F.nu, S.users.map(x => x.login)) : '')}"></label></div><button data-act="adduser">Thêm người dùng</button></div>
<div class="card"><h2>Bắt đầu với số liệu của phân xưởng</h2><p>Xóa toàn bộ số liệu hiện có, nhập tồn ban đầu đo được lúc 0h của ngày bắt đầu. Nên lưu bản sao trước.</p><details><summary>Nhập tồn ban đầu</summary><div class="grid" style="margin-top:12px"><label>Ngày bắt đầu<input type="date" data-f="d0" value="${dayOf(Date.now())}"></label>${S.pts.map(p => `<label>${esc(ptName(p))} (${isLevel(p) ? 'm' : p.u})<input data-i="${p.id}" inputmode="decimal"></label>`).join('')}<label>Công tơ nước demin (m³)<input data-i="_meter" inputmode="decimal"></label><label>Mức bồn nước demin (m)<input data-i="_lv" inputmode="decimal"></label></div><button class="del" data-act="start">Xóa và bắt đầu</button></details></div>
<div class="card"><h2>Bản sao dữ liệu</h2><p class="mut small">Không gồm giấy tờ đính kèm.</p><div class="row"><button class="sec" data-act="backup">Lưu bản sao</button><label class="row">Khôi phục<input type="file" id="rs" accept=".json" style="width:auto;margin:0"></label><button class="del" data-act="sample">Tạo lại số liệu mẫu</button></div></div>`;

/* ---------- Thao tác ---------- */
const dTable = rows => `<div class="tw"><table>${rows.map(([a, b]) => `<tr><td>${a}</td><td class="n">${b}</td></tr>`).join('')}</table></div>`;
const num = (v, big) => { const x = readNum(v, big); if (Number.isNaN(x)) throw new Error('“' + v + '” không phải là số hợp lệ.'); return x; };
const qt = () => need(me.role, 'QT');
const ACT = {
  go: b => go(b.dataset.v), logout() { if (typeof SYNC_ON !== 'undefined' && SYNC_ON) syncLogout(); sess.set(null); me = null; view = 'home'; render(); },
  showpw(b) { const i = b.previousElementSibling; i.type = i.type === 'password' ? 'text' : 'password'; b.textContent = i.type === 'password' ? 'Hiện' : 'Ẩn'; },
  pw: () => changePw(false),
  resetpw(b) { const u = S.users.find(x => x.id === b.dataset.v); ask({ title: 'Đặt lại mật khẩu cho ' + u.name + '?', html: `<p>Mật khẩu trở về <b>${DEF_PW}</b>. Người dùng phải đổi khi đăng nhập lần sau.</p>`, async ok() { if (typeof SYNC_ON !== 'undefined' && SYNC_ON) { await syncResetPw(u.id); mutate(() => log(me, 'Đặt lại mật khẩu', u.login)); toast('Đã đặt lại mật khẩu.'); render(); return; } mutate(() => { qt(); const x = S.users.find(v => v.id === u.id); setPw(x, DEF_PW); x.must = true; log(me, 'Đặt lại mật khẩu', x.login); }); toast('Đã đặt lại mật khẩu.'); render(); } }); },
  clk(b) { const v = b.dataset.v; mutate(() => { const t = v === 'R' ? null : v === 'N' ? atTime(S.openDay, 14, 30) : v === 'C' ? atTime(S.openDay, 22, 30) : v === 'L' ? endOf(S.openDay) + 65 * 60000 : endOf(S.openDay) + 15 * 60000; S.cfg.off = t == null ? 0 : t - Date.now(); }); go(view.split(':')[0]); },
  notes() {
    const a = myNotes(), un = new Set(a.filter(n => !n.read.includes(me.id)).map(n => n.id)); mutate(() => S.notes.forEach(n => { if (un.has(n.id)) n.read.push(me.id); }));
    ask({ title: 'Thông báo', html: a.length ? a.map(n => `<p>${un.has(n.id) ? '<span class="tag warn">Mới</span> ' : ''}${esc(n.txt)} <span class="mut small">${fTime(n.t)}</span> <button class="mini sec" data-act="note" data-v="${esc(n.view)}">Xem</button></p>`).join('') : '<p class="mut">Chưa có thông báo.</p>', okText: 'Đóng', ok() { render(); } });
  },
  note(b) { $('#dlg').close(); go(b.dataset.v); },
  file: b => openFile(b.dataset.id), print: () => print(),
  pickin(b) { F = { p: b.dataset.v, plate: F.plate, t: F.t }; render(); },
  pickout(b) { F = { p: b.dataset.v, t: F.t }; render(); },
  dest(b) { F.dest = b.dataset.v; if (F.split) { F.split = false; } render(); },
  split() { F.split = !F.split; if (F.split) { F.to = {}; } render(); },
  rest(b) { const { f } = formOut(), id = b.dataset.v, p = pt(F.p), r = planOut({ ...f, to: f.to.filter(x => x.p !== id) }); if (!(r.v > 0)) return toast('Nhập ' + (isLevel(p) ? 'mức sau xuất' : 'lượng xuất') + ' trước.'); F.to[id] = r.rest > 0 ? fPlain(Math.round(r.rest * 1000) / 1000) : ''; $(`[data-to="${id}"]`).value = F.to[id]; live.out(); },
  in() {
    const { f, bad } = formIn(); if (bad) throw new Error('Có ô không phải là số hợp lệ.'); const r = planIn(f), p = r.p; files = [...$('#fs').files];
    if (files.some(x => !FILE_OK.includes(x.type))) throw new Error('Chỉ nhận ảnh JPG, PNG, WebP hoặc PDF.'); if (files.some(x => x.size > 10485760)) throw new Error('Mỗi tệp tối đa 10 MB.');
    ask({ title: r.err.length ? 'Chưa xác nhận được' : `Xác nhận nhập ${fQty(f.v, p.u)} ${CHEM[p.chem]}?`, hideOk: !!r.err.length, html: list('bad', r.err) + list('warn', r.warn) + (r.err.length ? '' : dTable([['Nơi nhận', SYS[p.sys]], ['Giờ nhập', fTime(f.t)], ['Biển số xe', esc(f.plate || '–')], ['Giấy tờ', files.length + ' tệp'], ['Tồn trước', fQty(stock(p, r.s), p.u)], ['Tồn sau', fQty(f.h1 != null && isBulk(p) ? f.h1 * p.k : stock(p, r.s) + f.v, p.u)]])), async ok() { f.files = files.length ? await saveFiles(files) : []; doIn(me, f); toast('Đã ghi phiếu nhập.'); go('home'); } });
  },
  out() {
    const { f, bad } = formOut(); if (bad) throw new Error('Có ô không phải là số hợp lệ.'); const r = planOut(f), p = r.p;
    ask({ title: r.err.length ? 'Chưa xác nhận được' : `Xác nhận xuất ${fQty(r.v, p.u)} ${CHEM[p.chem]}?`, hideOk: !!r.err.length, html: list('bad', r.err) + list('warn', r.warn) + (r.err.length ? '' : dTable([['Giờ xuất', fTime(f.t)], ['Bồn tổng', fQty(stock(p, r.s), p.u) + ' → ' + fQty(stock(p, r.s) - r.v, p.u)], ...r.to.map(x => { const q = pt(x.p), s = r.st[q.id]; return [SYS[q.sys] + ', nhận ' + fQty(x.src, p.u), fQty(stock(q, s), q.u) + ' → ' + fQty(stock(q, s) + x.v, q.u)]; })])), ok() { doOut(me, f); toast('Đã ghi phiếu xuất, tồn nơi nhận đã tăng.'); go('home'); } });
  },
  read: () => sendRead(false), close: () => sendRead(true),
  cancel(b) { const e = S.ev.find(x => x.id === Number(b.dataset.id)); ask({ title: 'Hủy phiếu này?', html: `<p>${KIND[e.type]}, ${fTime(e.t)}. ${esc(evText(e))}</p>`, reason: 'Lý do hủy', okText: 'Hủy phiếu', ok(w) { doCancel(me, e.id, w); toast('Đã hủy phiếu.'); render(); } }); },
  reqre(b) { ask({ title: 'Xin sửa ngày ' + fDay(b.dataset.v), html: '<p>Lãnh đạo PX đồng ý thì ngày này mở lại để sửa và chốt lần tiếp theo.</p>', reason: 'Lý do', okText: 'Gửi yêu cầu', ok(w) { reqReopen(me, b.dataset.v, w); toast('Đã gửi yêu cầu.'); } }); },
  reopen(b) { const y = b.dataset.v === '1'; ask({ title: y ? 'Cho mở lại ngày này?' : 'Từ chối yêu cầu?', ok() { ansReopen(me, Number(b.dataset.id), y); render(); } }); },
  ver(b) { F.ver = b.dataset.v; render(); },
  xday: () => xuatMau(F.day.slice(0, 7), F.day.slice(8), `Bao-cao-hoa-chat-XLN-${F.day}.xlsx`, () => saveBlob(dayXlsx(), `Hoa-chat-XLN-${F.day}.xlsx`)),
  xmonth: () => xuatMau(F.m, null, `Bao-cao-hoa-chat-XLN-thang-${F.m}.xlsx`, () => saveBlob(monthXlsx(), `Hoa-chat-XLN-thang-${F.m}.xlsx`)),
  newprop(b) { go('prop'); F.p = b.dataset.v; render(); },
  editp(b) { const q = S.props.find(x => x.id === Number(b.dataset.id)); F = { id: q.id, p: q.p, v: fPlain(q.qty), need: q.need, why: q.why }; render(); scrollTo(0, 0); },
  sendp: () => sendProp(true), savep: () => sendProp(false),
  ansp(b) { const v = b.dataset.v, q = S.props.find(x => x.id === Number(b.dataset.id)); ask({ title: `${{ duyet: 'Duyệt', tralai: 'Trả lại', tuchoi: 'Từ chối' }[v]} đề xuất số ${q.id}?`, html: `<p>${esc(ptName(pt(q.p)))}, ${fQty(q.qty, pt(q.p).u)}</p>`, reason: v === 'duyet' ? '' : 'Lý do', ok(w) { ansProp(me, q.id, v, w); render(); } }); },
  savept() {
    mutate(() => { qt(); for (const i of $$('[data-pt]')) { const p = pt(i.dataset.pt), k = i.dataset.k, v = num(i.value, p.u === 'kg'); if (k !== 'low' && !(v > 0)) throw new Error(ptName(p) + ': kích thước phải lớn hơn 0.'); p[k] = v || 0; if (k === 'D') p.k = Math.PI * v * v / 4; } log(me, 'Sửa cấu hình bồn', ''); }); toast('Đã lưu.'); render();
  },
  savecfg() { const g = k => num($(`[data-c=${k}]`).value, k === 'rho'), ca = [g('ca0'), g('ca1'), g('ca2')]; if (ca.some(x => !Number.isInteger(x) || x > 23) || !(ca[0] < ca[1] && ca[1] < ca[2])) throw new Error('Giờ ca phải là số nguyên tăng dần, từ 0 đến 23.'); if (!(g('rho') > 0) || !(g('tol') > 0)) throw new Error('Ngưỡng và khối lượng riêng phải lớn hơn 0.'); mutate(() => { qt(); Object.assign(S.cfg, { ca, tol: g('tol'), rho: g('rho') }); log(me, 'Sửa giờ ca và ngưỡng', ca.join('-') + ', ' + g('tol') + '%, ' + g('rho') + ' kg/m³'); }); toast('Đã lưu.'); render(); },
  saveusers() { let n = 0; mutate(() => { qt(); for (const u of S.users) { const k = $(`[data-uk="${u.id}"]`), a = $(`[data-ua="${u.id}"]`); if (k && (u.kip || '') !== k.value) { u.kip = k.value; n++; } if (a && u.area !== a.value) { u.area = a.value; n++; } } if (n) log(me, 'Sửa kíp, khu vực người dùng', n + ' thay đổi'); }); toast(n ? 'Đã lưu ' + n + ' thay đổi.' : 'Không có thay đổi nào.'); render(); },
  lock(b) { mutate(() => { qt(); const u = S.users.find(x => x.id === b.dataset.v); u.on = !u.on; log(me, u.on ? 'Mở khóa' : 'Khóa', u.name); }); render(); },
  adduser() { const n = $('[data-f=nu]').value.trim().replace(/\s+/g, ' '); if (n.split(' ').length < 2) throw new Error('Nhập đủ họ và tên.'); let x; mutate(() => { qt(); x = { id: 'u' + Date.now(), name: n, role: $('[data-f=nr]').value, kip: $('[data-f=nk]').value, login: makeLogin(n, S.users.map(u => u.login)), on: true, must: true }; if (x.role === 'VHK') x.area = $('[data-f=na]').value; setPw(x, DEF_PW); S.users.push(x); log(me, 'Thêm người dùng', n + ', ' + x.login); }); F.nu = ''; ask({ title: 'Đã thêm ' + n, html: `<p>Tên đăng nhập: <b>${esc(x.login)}</b><br>Mật khẩu ban đầu: <b>${DEF_PW}</b></p>`, okText: 'Đóng', ok() { render(); } }); },
  start() {
    const d0 = $('[data-f=d0]').value; if (!d0 || d0 > dayOf(Date.now())) throw new Error('Ngày bắt đầu không được ở tương lai.'); const p = {}, miss = [];
    for (const x of S.pts) { const v = num($(`[data-i="${x.id}"]`).value, isBig(x)); if (v == null) miss.push(ptName(x)); else if (isLevel(x) && x.H && v > x.H) throw new Error(ptName(x) + ': mức cao hơn bồn.'); p[x.id] = v || 0; }
    const meter = num($('[data-i=_meter]').value, true), lv = num($('[data-i=_lv]').value); if (meter == null) miss.push('công tơ nước demin'); if (lv == null) miss.push('mức bồn nước demin'); if (miss.length) throw new Error('Còn thiếu: ' + miss.slice(0, 3).join('; ') + (miss.length > 3 ? '…' : '') + '. Không có thì ghi 0.');
    ask({ title: 'Xóa toàn bộ số liệu hiện có?', html: '<p>Việc này không hoàn tác được. Cấu hình bồn và người dùng giữ nguyên.</p>', okText: 'Xóa và bắt đầu', ok() { qt(); const o = S; S = blank(d0, { p, ops: { DEMI: { meter, lv } } }); S.cfg = { ...o.cfg, off: 0 }; S.pts = o.pts; S.users = o.users; log(me, 'Bắt đầu số liệu mới', 'Từ ' + fDay(d0)); checkLow(); save(); go('home'); } });
  },
  backup: () => saveBlob(new Blob([store.get(KEY)], { type: 'application/json' }), 'Ban-sao-XLN-' + dayOf(Date.now()) + '.json'),
  sample() { ask({ title: 'Tạo lại số liệu mẫu?', html: '<p>Toàn bộ số liệu hiện có sẽ bị xóa, không hoàn tác được.</p>', okText: 'Xóa và tạo lại', ok() { qt(); const u = S.users, l = S.cfg.lich; seed(); S.users = u; S.cfg.lich = l; save(); go('home'); } }); }
};
function sendRead(close) {
  const { f, r, bad } = liveRead(close), err = bad.length ? ['Có ' + bad.length + ' ô không phải là số hợp lệ (viền đỏ).', ...r.err] : r.err;
  ask({
    title: err.length ? 'Chưa xác nhận được' : close ? `Chốt số liệu ngày ${fDay(S.openDay)} và gửi báo cáo?` : `Xác nhận gửi thông số ${CA[f.ca].toLowerCase()}?`, hideOk: !!err.length, reason: err.length ? '' : r.needReason, okText: close ? 'Chốt và gửi báo cáo' : 'Xác nhận',
    html: list('bad', err) + list('warn', r.warn) + (err.length ? '' : `<div class="tw"><table><tr><th>Hóa chất</th><th class="n">Số nhập</th><th class="n">Đã dùng</th><th class="n">Tồn</th></tr>${r.rows.map(x => `<tr><td>${esc(ptName(x.p))}</td><td class="n">${isLevel(x.p) ? fNum(x.x, 2) + ' m' : fQty(x.x, x.p.u)}</td><td class="n">${x.used == null ? '–' : fQty(x.used, x.p.u)}</td><td class="n">${fQty(x.stock, x.p.u)}</td></tr>`).join('')}</table></div>`),
    ok(w) { const k = draftKey(close), k2 = draftKey(false), day = S.openDay; if (close) { f.reason = w; doClose(me, f); mutate(() => { S.redo = null; }); store.del(k2); } else doRead(me, f); store.del(k); toast(close ? 'Đã chốt ngày, báo cáo đã gửi.' : 'Đã ghi thông số ca.'); go(close ? 'report:' + day : 'home'); }
  });
}
function sendProp(send) { const p = pt(F.p), q = num(F.v, p.u === 'kg'); const r = saveProp(me, { id: F.id, p: F.p, qty: q, need: F.need, why: F.why || '' }, send); toast(send ? `Đã gửi đề xuất số ${r.id}.` : 'Đã lưu nháp.'); go('prop'); }

document.addEventListener('click', async ev => { const b = ev.target.closest('[data-act]'); if (!b) return; try { await ACT[b.dataset.act](b); } catch (e) { if (!$('#dlg').open) ask({ title: 'Chưa thực hiện được', html: `<p>${esc(e.message)}</p>`, hideOk: true }); else toast(e.message); } });
document.addEventListener('input', ev => {
  const i = ev.target, d = i.dataset, v = view.split(':')[0];
  if (d.f) { F[d.f] = i.value; if (i.tagName === 'SELECT' || i.type === 'date') return; }
  if (d.to) F.to[d.to] = i.value;
  if (d.x) { F.x[d.x] = i.value; store.set(draftKey(v === 'close'), JSON.stringify(F.x)); }
  if ((d.f || d.to || d.x) && live[v]) live[v]();
});
document.addEventListener('change', ev => {
  const i = ev.target, d = i.dataset;
  if (i.id === 'rs' && i.files[0]) { i.files[0].text().then(t => { const x = JSON.parse(t); if (!x.pts || !x.ev || !x.openDay || !x.users) throw 0; ask({ title: 'Khôi phục bản sao này?', html: '<p>Số liệu hiện có sẽ bị thay thế.</p>', ok() { qt(); S = x; save(); go('home'); } }); }).catch(() => toast('Tệp này không phải bản sao hợp lệ.')); return; }
  if (!d.f) return; F[d.f] = i.value;
  if (d.re) { if (d.f === 'p') { F.v = F.h1 = F.prop = ''; F.to = {}; } if (d.f === 'day') F.ver = null; if (!i.value) return; render(); } else { const v = view.split(':')[0]; if (live[v]) live[v](); }
});
/* Thẻ khác vừa ghi dữ liệu: cập nhật nếu không đang nhập dở */
addEventListener('storage', e => { if (e.key === KEY && !$('#dlg').open && !['in', 'out', 'read', 'close', 'prop', 'admin'].includes(view.split(':')[0])) render(); });
setInterval(() => { const c = $('#clock'); if (c) c.textContent = clockText(); if (me && !$('#dlg').open && checkRemind() && !['in', 'out', 'read', 'close', 'prop', 'admin'].includes(view.split(':')[0])) render(); }, 15000);
addEventListener('resize', () => { if (view === 'trend' && me) AFTER.trend(); });
/* Tải file báo cáo đúng mẫu Google Sheet qua máy chủ; chưa bật lưu chung thì xuất bảng của web như cũ */
async function xuatMau(m, ngay, ten, cu) {
  if (typeof SYNC_ON === 'undefined' || !SYNC_ON) return cu();
  toast('Đang lấy file báo cáo từ Google Sheet…');
  try {
    const r = await api('xuat', { m, ngay });
    if (!r.ok) throw new Error(r.err);
    const bin = atob(r.b64), b = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) b[i] = bin.charCodeAt(i);
    saveBlob(new Blob([b], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), ten);
  } catch (e) { toast(e.message + ' Đã tải bảng tổng hợp của web thay thế.'); cu(); }
}

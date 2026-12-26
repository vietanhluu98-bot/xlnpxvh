/* Mục Ghi thông số vận hành đã tắt theo yêu cầu 22/12/2026 (chỉ theo dõi hóa chất). Đặt true để bật lại. */
var BGTS_ON = false;
/* Khung trang (đầu trang, thanh bên) và trang chủ theo thiết kế của phân xưởng.
   Nạp sau cùng; thay render() và VIEW.home, thêm trang Quản lý bồn, Tồn kho & cân đối, Hướng dẫn. */
'use strict';
const IC = {
  home: '<path d="M3 11l9-8 9 8v10h-6v-6H9v6H3z"/>', edit: '<path d="M20 12v8H4V4h9M8 9h3M8 13h2"/><path d="M11 16l1-4 8-8 3 3-8 8z"/>', tank: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V2h6v2M5 10h14M5 16h14"/>',
  swap: '<path d="M4 8h15l-4-4M20 16H5l4 4"/>', scale: '<path d="M12 3v18M7 21h10M4 7h16M4 7l-2 6h5zM20 7l-3 6h5z"/>', chart: '<path d="M3 21h18M5 21v-7h3v7M11 21V9h3v12M17 21V4h3v17"/>', doc: '<path d="M6 2h9l5 5v15H6zM14 2v6h6M9 13h7M9 17h5"/>',
  cart: '<path d="M2 3h3l3 12h11l2-8H6"/><circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/>', gear: '<circle cx="12" cy="12" r="3.2"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>', find: '<circle cx="10.5" cy="10.5" r="7"/><path d="M16 16l6 6"/>',
  help: '<circle cx="12" cy="12" r="10"/><path d="M9 9.5a3 3 0 1 1 4.2 2.7c-.8.4-1.2.9-1.2 1.8M12 17.5v.01"/>', bell: '<path d="M6 17V10a6 6 0 0 1 12 0v7l2 2H4zM10 21h4M12 2v2"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-5 4-7 8-7s8 2 8 7"/>', menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
  flask: '<path d="M9 2h6M10 2v7L4 20a1.5 1.5 0 0 0 1.400 2h13.200A1.500 1.500 0 0 0 20 20L14 9V2M7 15h10"/>', down: '<path d="M12 3v18M5 14l7 7 7-7"/>', up: '<path d="M12 21V3M5 10l7-7 7 7"/>', ok: '<path d="M4 12l6 6L20 6"/>', warn: '<path d="M12 3l10 18H2zM12 10v5M12 18v.01"/>', info: '<circle cx="12" cy="12" r="10"/><path d="M12 11v6M12 7v.01"/>',
  lock: '<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>', cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 2v5M16 2v5"/>', book: '<path d="M4 4h13a3 3 0 0 1 3 3v14H7a3 3 0 0 1-3-3zM8 9h8M8 13h6"/>', list: '<path d="M9 6h12M9 12h12M9 18h12M4 6v.01M4 12v.01M4 18v.01"/>', bolt: '<path d="M13 2L4 14h7l-1 8 10-13h-7z"/>'
};
const ic = k => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg>`;
const hhmm = h => pad(h % 24) + ':00';
const caHours = c => { const a = S.cfg.ca, i = 'NCD'.indexOf(c); return `${hhmm(a[i])} - ${hhmm(a[(i + 1) % 3])}`; };

/* ---------- Menu: [trang, tên, biểu tượng] hoặc [tên, biểu tượng, [trang con]] ---------- */
/* Trưởng ca, lãnh đạo, quản trị: một menu gồm cả Xử lý nước và Lò máy để xem tổng thể */
function menuOf(r) {
  if (LM_XEM.includes(r)) {
    const shared = ['lich', 'log', 'help', 'Danh mục & thiết lập'], x = xlnMenu(r), l = lmMenu(r), nm = { home: 'Trang chủ xử lý nước', lmhome: 'Trang chủ lò máy', lmtank: 'Bồn hóa chất lò máy', 'Báo cáo': 'Báo cáo lò máy' };
    return [['#', 'Xử lý nước'], ...x.filter(m => !shared.includes(m[0])).map(m => m[0] === 'home' ? [m[0], nm.home, m[2]] : m), ['#', 'Lò máy'], ...l.filter(m => !shared.includes(m[0])).map(m => nm[m[0]] ? (Array.isArray(m[2]) ? [nm[m[0]], m[1], m[2]] : [m[0], nm[m[0]], m[2]]) : m),
      ['#', 'Chung'], ...x.filter(m => shared.includes(m[0]))];
  }
  return lmOn() ? lmMenu(r) : xlnMenu(r);
}
function xlnMenu(r) {
  const V = r === 'VHV', set = [['lich', 'Lịch trực ca']]; if (r === 'QT') set.unshift(['admin', 'Quản trị']);
  return [
    ['home', 'Trang chủ', 'home'], V && ['read', 'Nhập số liệu ca', 'edit'], BGTS_ON && r !== 'QT' && ['bgts', V ? 'Ghi thông số vận hành' : 'Thông số vận hành', 'list'], ['tanks', 'Quản lý bồn hóa chất', 'tank'],
    ['Nhập – xuất hóa chất', 'swap', [['in', 'Nhập hóa chất'], ['out', 'Xuất hóa chất'], ['nx', 'Danh sách phiếu']]], ['stock', 'Tồn kho & cân đối', 'scale'], V && ['close', 'Chốt ngày', 'lock'],
    ['Báo cáo', 'chart', [['report', 'Báo cáo ngày'], ['month', 'Báo cáo tháng'], ['trend', 'Xu hướng tiêu hao']]], ['prop', 'Đề xuất nhập hóa chất', 'cart'], r !== 'QT' && ['nkvh', 'Nhật ký vận hành', 'book'],
    set.length > 1 ? ['Danh mục & thiết lập', 'gear', set] : ['lich', 'Lịch trực ca', 'cal'], ['log', 'Tra cứu dữ liệu', 'find'], ['help', 'Hướng dẫn sử dụng', 'help']
  ].filter(Boolean);
}
const pagesOf = r => menuOf(r).filter(m => m[0] !== '#').flatMap(m => Array.isArray(m[2]) ? m[2] : [[m[0], m[1]]]);
const PLANT = '<svg viewBox="0 0 240 130" fill="currentColor" aria-hidden="true"><path d="M0 127h240v2H0zM18 127v-18l14-10 14 10v18zM50 127V58h7v69zM64 127V66h6v61zM58 98h52v29H58zM136 127V8h11v119zM118 90h14v37h-14zM152 88h16v-8h30v-8h24v55h-70zM96 76h40v4H96z"/><path d="M134 5h15v4h-15zM49 55h9v4h-9zM63 63h8v4h-8z"/></svg>';

render = function () {
  load(); const id = sess.get() || (me && me.id); me = S.users.find(u => u.id === id && u.on) || null;
  if (!me) return login();
  if (checkRemind()) load();
  const menu = menuOf(me.role), cur0 = view.split(':')[0]; if (!pagesOf(me.role).some(p => p[0] === cur0)) view = pagesOf(me.role)[0][0];
  if (LM_XEM.includes(me.role)) { const c0 = view.split(':')[0]; if (LM_VIEWS.includes(c0)) lmMode.set('lm'); else if (!['lich', 'log', 'help', 'admin'].includes(c0)) lmMode.set('xln'); }
  const [cur, arg] = view.split(':'), un = myNotes().filter(n => !n.read.includes(me.id)).length, late = !lmOn() && now() >= endOf(S.openDay);
  const item = ([k, n, i]) => `<button data-act="go" data-v="${k}"${k === cur ? ' aria-current="page"' : ''}>${i ? ic(i) : ''}${esc(n)}</button>`;
  document.body.classList.remove('sbo');
  $('#app').innerHTML = `<header class="hd"><button class="mnu" data-act="side" aria-label="Mở menu">${ic('menu')}</button><img class="logo" src="hinh/logo-evn-quang-trach.png" alt="EVN, Nhà máy Nhiệt điện Quảng Trạch">
  <div class="ttl"><b>HỆ THỐNG THEO DÕI VÀ QUẢN LÝ HÓA CHẤT ${lmOn() ? 'LÒ MÁY' : 'XLN'}</b><span>Phân xưởng Vận hành – ${lmOn() ? 'Khu vực Lò máy' : 'Hệ thống Xử lý nước'}</span></div><span class="sp"></span>${''}
  <div class="sr"><input id="sq" type="search" autocomplete="off" aria-label="Tìm kiếm hóa chất, bồn, báo cáo" placeholder="Tìm hóa chất, bồn, báo cáo...">${ic('find')}<ul id="sres" hidden></ul></div>
  <button class="bel" data-act="notes" aria-label="Thông báo, ${un} chưa đọc">${ic('bell')}${un ? `<i>${un}</i>` : ''}</button><button data-act="go" data-v="help" aria-label="Hướng dẫn sử dụng">${ic('help')}</button>
  <details class="usr"><summary aria-label="Tài khoản ${esc(me.name)}"><span class="av">${ic('user')}</span><span class="tx"><b>${esc(me.name)}</b><small id="clock">${clockText()}</small></span></summary><div><p><b>${esc(me.name)}</b>${ROLE[me.role]}${me.kip ? ', kíp ' + me.kip : ''}</p><button data-act="pw">Đổi mật khẩu</button><button data-act="logout">Đăng xuất</button></div></details></header>
  <div class="sh"><aside class="sb noprint"><nav aria-label="Menu chính">${menu.map(m => m[0] === '#' ? `<div class="sbh">${esc(m[1])}</div>` : Array.isArray(m[2]) ? `<details${m[2].some(x => x[0] === cur) || (m[2][0][0] === 'in' && !LM_XEM.includes(me.role)) ? ' open' : ''}><summary>${ic(m[1])}${esc(m[0])}</summary>${m[2].map(item).join('')}</details>` : item(m)).join('')}</nav><div class="pl">${PLANT}</div></aside><div class="shade" data-act="side"></div>
  <main class="${cur === 'home' || cur === 'lmhome' ? 'home' : ''}">${late ? `<div class="alarm noprint">Đã qua 24h, ngày ${fDay(S.openDay)} chưa chốt số liệu.${me.role === 'VHV' && cur !== 'close' ? ' <button class="mini" data-act="go" data-v="close">Chốt ngày ngay</button>' : ''}</div>` : ''}
  <div class="head"><img src="hinh/logo-evn-quang-trach.png" alt="" style="height:38px"><br><b>NHÀ MÁY NHIỆT ĐIỆN QUẢNG TRẠCH, PHÂN XƯỞNG VẬN HÀNH</b>${S.sample ? '<br>SỐ LIỆU MẪU, KHÔNG PHẢI SỐ LIỆU THẬT' : ''}</div><div id="v"></div></main>
  <footer class="ft noprint"><details class="demo"><summary>${hasStore ? 'Dữ liệu lưu trong trình duyệt của máy này' : 'Trình duyệt không cho lưu, tải lại trang là mất dữ liệu'}${S.sample ? '. Đang dùng số liệu mẫu' : ''}${S.cfg.off ? '. Đồng hồ đang giả lập' : ''}</summary><div class="row"><span>Giả lập giờ để thử quy trình:</span>${[['N', 'Ca sáng 14h30'], ['C', 'Ca chiều 22h30'], ['D', 'Sau 24h (00h15)'], ['L', 'Quá 01h00']].concat(S.cfg.off ? [['R', 'Về giờ thật']] : []).map(([v, n]) => `<button class="sec mini" data-act="clk" data-v="${v}">${n}</button>`).join('')}</div></details></footer></div>`;
  $('#v').innerHTML = VIEW[cur](arg); if (AFTER[cur]) AFTER[cur]();
};
ACT.side = () => document.body.classList.toggle('sbo');
document.addEventListener('keydown', e => { if (e.key === 'Escape') { document.body.classList.remove('sbo'); const u = $('.usr'); if (u) u.open = false; closeSearch(); } });
document.addEventListener('click', e => { const u = $('.usr'); if (u && u.open && !u.contains(e.target)) u.open = false; if (!e.target.closest('.sr')) closeSearch(); });

/* ---------- Ô tìm kiếm ---------- */
const flat = s => plain(s).toLowerCase().replace(/[₀-₉]/g, c => '₀₁₂₃₄₅₆₇₈₉'.indexOf(c)).replace(/[–-]/g, ' ').replace(/\s+/g, ' ').trim();
const closeSearch = () => { const r = $('#sres'); if (r) r.hidden = true; };
function searchAll(q) {
  const k = flat(q); if (!k) return []; const out = [], d = q.trim().match(/^(\d{1,2})[\/.-](\d{1,2})(?:[\/.-](\d{4}))?$/);
  if (d) { const day = `${d[3] || S.openDay.slice(0, 4)}-${pad(d[2])}-${pad(d[1])}`; if (dayOf(startOf(day)) === day) out.push(['report:' + day, 'Báo cáo ngày ' + fDay(day), closedRep(day) ? 'Đã chốt' : 'Chưa chốt']); }
  for (const [v, n] of pagesOf(me.role)) if (flat(n).includes(k)) out.push([v, n, 'Trang']);
  const st = current(); for (const p of S.pts) if (flat(ptName(p) + ' ' + p.kks).includes(k)) out.push([p.kks ? 'tanks:' + p.id : 'stock', ptName(p), 'Tồn ' + fQty(stock(p, st[p.id]), p.u)]);
  return out.slice(0, 8).concat([['find', 'Tìm “' + q.trim() + '” trong nhật ký', 'Biển số xe, người ghi, ghi chú']]);
}
document.addEventListener('input', e => { if (e.target.id !== 'sq') return; const r = $('#sres'), a = searchAll(e.target.value); r.hidden = !a.length; r.innerHTML = a.map(([v, n, s]) => `<li><button data-act="found" data-v="${esc(v)}">${esc(n)}<small>${esc(s)}</small></button></li>`).join(''); });
document.addEventListener('keydown', e => { if (e.target.id === 'sq' && e.key === 'Enter') { const b = $('#sres button'); if (b) b.click(); } });
ACT.found = b => { const v = b.dataset.v, q = $('#sq').value.trim(); if (v !== 'find') return go(v); go('log'); F.q = q; F.from = addDay(S.openDay, -90); render(); };

/* ---------- Số liệu trang chủ ---------- */
const LIQ = [['HCl', 'HCl', '#257de0'], ['NaOH', 'NaOH', '#f47230'], ['NaOCl', 'NaOCl', '#00b894'], ['FeCl3', 'FeCl₃', '#f2a600'], ['CHEL', 'Chelate', '#ee7fac']];
const toM3 = (p, v) => p.u === 'kg' ? v / S.cfg.rho : v;
/* Tồn một hóa chất lỏng, m³: toàn bộ, phần nằm trong bồn có dung tích, tổng dung tích */
function liquid(chem, st) {
  const ps = S.pts.filter(p => p.chem === chem), t = ps.filter(p => p.cap > 0), sum = (a, f) => a.reduce((s, p) => s + f(p), 0);
  const isLow = p => p.low > 0 && stock(p, st[p.id]) < p.low;
  return { total: sum(ps, p => toM3(p, stock(p, st[p.id]))), tank: sum(t, p => stock(p, st[p.id])), cap: sum(t, p => p.cap), lows: ps.filter(isLow), main: ps.some(p => isLow(p) && (isBulk(p) || p.direct)) };
}
const bySt = (ps, f) => { const r = { 'm³': 0, kg: 0 }; for (const p of ps) r[p.u] += f(p); return r; };
const kgLine = v => v > 0 ? `<em title="Các loại theo dõi bằng kg">và ${fNum(v, 0)} kg</em>` : '';

function alerts(st) {
  const a = [], t = now();
  if (t >= endOf(S.openDay)) a.push(['bad', 'warn', `Ngày ${fDay(S.openDay)} đã qua 24h nhưng chưa chốt.`, 'Quá hạn', me.role === 'VHV' ? 'close' : 'report:' + S.openDay]);
  for (const p of S.pts) if (p.low > 0 && stock(p, st[p.id]) < p.low) a.push(['bad', 'warn', `${ptName(p)}: còn ${fQty(stock(p, st[p.id]), p.u)}, dưới mức cảnh báo ${fQty(p.low, p.u)}.`, 'Hiện tại', p.kks ? 'tanks:' + p.id : 'stock']);
  for (const p of receivable()) { const f = forecast(p, st); if (f.days != null && f.days < 10 && !(p.low > 0 && stock(p, st[p.id]) < p.low)) a.push(['warn', 'warn', `${ptName(p)}: đủ dùng khoảng ${fNum(f.days, 0)} ngày.`, 'Hiện tại', 'stock']); }
  for (const q of S.props) if (propState(q) === 'Chờ duyệt') a.push(['info', 'info', `Đề xuất số ${q.id}, nhập ${fQty(q.qty, pt(q.p).u)} ${CHEM[pt(q.p).chem]}, đang chờ duyệt.`, fTime(q.t), 'prop']);
  for (const n of myNotes()) if (!/^Sắp hết|chờ duyệt/.test(n.txt) && a.length < 6) a.push([/Sự cố|Bất thường|chưa chốt/.test(n.txt) ? 'warn' : 'ok', /Sự cố|Bất thường|chưa chốt/.test(n.txt) ? 'warn' : 'info', n.txt, fTime(n.t), n.view]);
  return a.slice(0, 6);
}
/* Việc cần làm, tự đánh dấu xong theo số liệu: [tên, trang, đã xong, nhãn, loại nhãn] */
function tasks(st) {
  const a = [], t = now(), s = shiftAt(t), done = shiftsDone(S.openDay), over = t >= endOf(S.openDay), lows = receivable().filter(p => p.low > 0 && stock(p, st[p.id]) < p.low), open = p => S.props.some(q => q.p === p.id && ['Chờ duyệt', 'Đã duyệt', 'Đang nhận hàng', 'Trả lại', 'Nháp'].includes(propState(q)));
  if (me.role === 'VHV') {
    if (s.ca !== 'D' && !over) { const ok = done.some(x => x.ca === s.ca), left = (atTime(s.day, S.cfg.ca[s.ca === 'N' ? 1 : 2], 0) - t) / 3600000; a.push([`Nhập số liệu ca hiện tại (${CA[s.ca]})`, 'read', ok, ok ? 'Đã nhập' : left < 1 ? 'Còn ' + Math.ceil(left * 60) + ' phút' : 'Còn ' + Math.floor(left) + ' giờ', ok ? 'ok' : left < 2 ? 'bad' : 'warn']); }
    a.push([`Chốt và gửi báo cáo ngày (${fDay(S.openDay).slice(0, 5)})`, 'close', false, isLate() ? 'Chốt muộn' : over ? 'Cần làm ngay' : 'Lúc 24:00', over ? 'bad' : '']);
    for (const p of S.pts.filter(p => p.low > 0 && !isBulk(p) && !p.direct && stock(p, st[p.id]) < p.low).slice(0, 2)) a.push(['Cấp thêm ' + ptName(p), 'out', false, 'Ưu tiên', 'bad']);
  }
  if (me.role === 'KTV') { for (const p of lows) a.push(['Đề xuất nhập ' + ptName(p), 'prop', open(p), open(p) ? 'Đã lập' : 'Ưu tiên', open(p) ? 'ok' : 'bad']); for (const q of S.props.filter(q => q.st === 'tralai')) a.push([`Sửa đề xuất số ${q.id} bị trả lại`, 'prop', false, 'Cần sửa', 'warn']); }
  if (me.role === 'LD') { const w = S.props.filter(q => q.st === 'cho').length, r = S.reopen.filter(x => x.st === 'cho').length; if (w) a.push([`Duyệt ${w} đề xuất nhập hóa chất`, 'prop', false, 'Chờ duyệt', 'warn']); if (r) a.push([`Trả lời ${r} yêu cầu sửa ngày đã chốt`, 'home', false, 'Xem bên dưới', 'warn']); }
  if (BGTS_ON && me.role === 'TC') a.push(['Xem và xác nhận thông số ca', 'bgts', false, CA[s.ca], '']);
  if (me.role !== 'VHV' && me.role !== 'QT') { const l = lastClosed(1)[0], rd = l && S.notes.some(n => n.view === 'report:' + l.day && n.read.includes(me.id)); if (l) a.push([`Xem báo cáo ngày ${fDay(l.day)}`, 'report:' + l.day, !!rd, rd ? 'Đã đọc' : 'Mới', rd ? 'ok' : '']); }
  return a;
}

VIEW.home = () => {
  const st = current(), rep = replay(S.openDay), s = shiftAt(now()), l = lastClosed(1)[0], over = now() >= endOf(S.openDay), V = me.role === 'VHV';
  const tot = bySt(S.pts, p => stock(p, st[p.id])), inn = bySt(receivable(), p => rep.agg[p.id].in), out = bySt(S.pts.filter(isBulk), p => rep.agg[p.id].out), nTank = S.pts.filter(p => p.kks).length;
  const solid = ['APAM', 'ALUM', 'CPAM', 'CAT', 'ANI'].map(c => [CHEM[c].replace(' 100%', ''), S.pts.filter(p => p.chem === c).reduce((a, p) => a + stock(p, st[p.id]), 0)]);
  const al = alerts(st), tk = tasks(st);
  const qk = V ? [['read', 'Nhập số liệu ca', 'edit'], ['in', 'Nhập hóa chất', 'down'], ['out', 'Xuất hóa chất', 'up'], ['report', 'Báo cáo ngày', 'doc'], BGTS_ON ? ['bgts', 'Ghi thông số vận hành', 'list'] : ['stock', 'Tồn kho & cân đối', 'scale'], ['log', 'Tra cứu dữ liệu', 'find']]
    : [['in', 'Nhập hóa chất', 'down'], ['out', 'Xuất hóa chất', 'up'], ['nx', 'Danh sách phiếu', 'swap'], ['stock', 'Tồn kho & cân đối', 'scale'], ['trend', 'Xu hướng tiêu hao', 'chart'], ['report', 'Báo cáo ngày', 'doc'], ['prop', 'Đề xuất nhập hóa chất', 'cart'], ['log', 'Tra cứu dữ liệu', 'find']];
  let more = '';
  if (V) { const t = S.ev.filter(e => e.day === S.openDay && !e.cancel && e.type !== 'close'); more = `<section class="pn sp2"><h2>${ic('list')}Phiếu trong ngày ${fDay(S.openDay)}</h2><div class="bd">${t.length ? evTable(t.slice().reverse()) : '<p class="mut">Chưa có phiếu nào.</p>'}</div></section>`; }
  if (me.role === 'LD') {
    const w = S.props.filter(q => q.st === 'cho'), r = S.reopen.filter(x => x.st === 'cho');
    if (r.length) more += `<section class="pn sp2"><h2>${ic('lock')}Yêu cầu sửa ngày đã chốt</h2><div class="bd">${r.map(x => `<p>${esc(x.by)} xin sửa ngày <b>${fDay(x.day)}</b>: ${esc(x.reason)}</p><div class="row"><button data-act="reopen" data-id="${x.id}" data-v="1">Cho sửa</button><button class="sec" data-act="reopen" data-id="${x.id}" data-v="0">Từ chối</button></div>`).join('')}</div></section>`;
    if (w.length) more += `<section class="pn sp2"><h2>${ic('cart')}Đề xuất chờ duyệt</h2><div class="bd">${w.map(propCard).join('')}</div></section>`;
  }
  return `<section class="hb"><h1>Hệ thống theo dõi và quản lý<span>Hóa chất XLN</span></h1><p>Số hóa theo dõi – Quản lý tồn kho – Báo cáo tự động – Đảm bảo vận hành an toàn, ổn định</p><svg viewBox="0 0 165 28" aria-hidden="true"><path d="M0 22C50 18 70 14 92 10l73-10-12 11-62 8 4-5C62 18 40 22 0 26z" fill="#ffc61a"/></svg></section>
  <section class="kp" aria-label="Số liệu chính"><div><span class="ci">${ic('flask')}</span><div><p>Số loại hóa chất</p><strong>${new Set(S.pts.map(p => p.chem)).size} <small>loại</small></strong><em>trong ${nTank} bồn và kho</em></div></div>
  <div class="g"><span class="ci">${ic('tank')}</span><div><p>Tổng tồn kho</p><strong>${fNum(tot['m³'], 1)} <small>m³</small></strong>${kgLine(tot.kg)}</div></div>
  <div><span class="ci">${ic('down')}</span><div><p>Nhập trong ngày</p><strong>${fNum(inn['m³'], 1)} <small>m³</small></strong>${kgLine(inn.kg)}</div></div>
  <div class="o"><span class="ci">${ic('up')}</span><div><p>Xuất trong ngày</p><strong>${fNum(out['m³'], 1)} <small>m³</small></strong>${kgLine(out.kg)}</div></div>
  <div class="${over ? 'r' : 'g'}"><span class="ci">${ic('doc')}</span><div><p>Báo cáo ngày</p><strong class="st">${over ? 'Chưa chốt' : l ? 'Đã chốt' : 'Đang mở'}</strong><em>${over || !l ? fDay(S.openDay) : fDay(l.day) + `. Đang mở: ${fDay(S.openDay).slice(0, 5)}`}</em></div></div></section>
  <div class="hg"><section class="pn"><h2>${ic('chart')}Tồn kho hóa chất theo loại</h2><div class="bd"><div class="tw" style="margin-bottom:6px"><table class="bx"><tr><th class="hm">STT</th><th>Hóa chất</th><th class="n">Tồn hiện tại</th><th class="n" title="Lượng trong bồn / dung tích bồn">Trong bồn (m³)</th><th>Mức đầy</th></tr>${LIQ.map(([c], i) => { const q = liquid(c, st), r = q.cap ? q.tank / q.cap * 100 : 0; return `<tr><td class="hm">${i + 1}</td><td class="nw">${CHEM[c]}</td><td class="n">${fNum(q.total, 2)} m³</td><td class="n">${fNum(q.tank, 2)} / ${fNum(q.cap, 2)}</td><td><div class="fl" title="${q.lows.length ? 'Dưới mức cảnh báo: ' + esc(q.lows.map(p => SYS[p.sys]).join(', ')) : 'Trên mức cảnh báo'}"><div><i class="${q.main ? 'b' : q.lows.length ? 'w' : ''}" style="width:${Math.min(100, r)}%"></i></div><span>${fNum(r, 0)}%</span></div></td></tr>`; }).join('')}</table></div>
  <p class="small mut" style="margin:0">Hóa chất rắn: ${solid.map(([n, v]) => `${n} ${fNum(v, 0)} kg`).join('; ')}.</p><div style="text-align:right"><button class="lk" data-act="go" data-v="tanks">Xem chi tiết ${nTank} bồn hóa chất ›</button></div></div></section>
  <section class="pn"><h2>${ic('chart')}Biểu đồ tồn kho 5 hóa chất lỏng</h2><div class="bd"><div id="hc"></div></div></section>
  <div class="rt"><section class="pn"><h2>${ic('bell')}Cảnh báo & thông báo</h2><ul class="al">${al.length ? al.map(([c, i, x, t, v]) => `<li><button data-act="go" data-v="${esc(v)}"><b class="${c}">${ic(i)}</b><span>${esc(x)}</span><time>${esc(t)}</time></button></li>`).join('') : '<li style="padding:12px 16px" class="mut">Không có cảnh báo.</li>'}</ul></section>
  <section class="pn"><h2>${ic('edit')}Công việc cần xử lý</h2><ul class="al tk">${tk.length ? tk.map(([x, v, d, b, c]) => `<li><button class="${d ? 'dn' : ''}" data-act="go" data-v="${esc(v)}"><i class="box">${d ? ic('ok') : ''}</i><span>${esc(x)}</span><em class="tag ${c}" style="font-style:normal">${esc(b)}</em></button></li>`).join('') : '<li style="padding:12px 16px" class="mut">Không có việc tồn đọng.</li>'}</ul></section>
  <section class="pn"><h2>${ic('cal')}Ca đang trực</h2><div class="bd small"><p style="margin:0 0 6px"><b>${CA[s.ca]} (${caHours(s.ca)}), kíp ${s.kip}</b></p><p style="margin:0 0 6px">${['TC', 'TK', 'VHV'].map(r => `${ROLE[r]}: ${kipPeople(s.kip, r).map(u => esc(u.name)).join(', ') || '–'}`).join('<br>')}</p><p id="tsnow" style="margin:0"></p></div></section></div>
  <section class="pn sp2"><h2>${ic('bolt')}Chức năng nhanh</h2><div class="bd"><div class="qk">${qk.map(([v, n, i], k) => `<button class="c${k}" data-act="go" data-v="${v}">${ic(i)}${n}</button>`).join('')}</div></div></section>${more}</div>`;
};
/* Biểu đồ cột. Màu gắn cố định với từng hóa chất */
function homeChart() {
  const el = $('#hc'); if (!el) return; const st = current(), d = LIQ.map(([c, n, col]) => ({ n, col, full: CHEM[c], q: liquid(c, st) })), W = Math.max(280, el.clientWidth), H = 262, L = 40, T = 24, B = 28, ph = H - T - B, bw = (W - L) / d.length;
  const mx = Math.max(...d.map(x => x.q.total), 1), p10 = 10 ** Math.floor(Math.log10(mx / 5)), step = [1, 2, 5, 10].map(k => k * p10).find(k => mx / k <= 6), top = Math.ceil(mx / step) * step, Y = v => T + ph - v / top * ph;
  let g = ''; for (let v = 0; v <= top + step / 2; v += step) g += `<line x1="${L}" x2="${W}" y1="${Y(v)}" y2="${Y(v)}" stroke="${v ? '#e4eaf3' : '#8b9ab5'}"/><text class="ax" x="${L - 7}" y="${Y(v) + 4}" text-anchor="end">${fNum(v, step < 1 ? 1 : 0)}</text>`;
  d.forEach((x, i) => { const w = Math.min(46, bw * .6), X = L + bw * i + (bw - w) / 2, y = Y(x.q.total), h = T + ph - y, r = Math.min(4, h); g += `<path d="M${X} ${T + ph}v${-(h - r)}q0 ${-r} ${r} ${-r}h${w - 2 * r}q${r} 0 ${r} ${r}v${h - r}z" fill="${x.col}"/><text class="vl" x="${X + w / 2}" y="${y - 7}" text-anchor="middle">${fNum(x.q.total, 2)}</text><text class="ax" x="${X + w / 2}" y="${H - 8}" text-anchor="middle">${x.n}</text><rect data-i="${i}" x="${L + bw * i}" y="${T}" width="${bw}" height="${ph + B}" fill="transparent"/>`; });
  el.innerHTML = `<p class="small mut" style="margin:0">Tồn toàn hệ thống (m³)</p><svg width="${W}" height="${H}" style="display:block;max-width:100%" role="img" aria-label="Tồn kho, m³: ${d.map(x => x.n + ' ' + fNum(x.q.total, 2)).join('; ')}">${g}</svg><div class="tip" hidden></div>`;
  const tip = el.querySelector('.tip');
  el.querySelectorAll('rect').forEach(r => { r.addEventListener('pointerenter', () => { const i = +r.dataset.i, x = d[i]; tip.hidden = false; tip.innerHTML = `<b>${x.full}</b><div>Toàn hệ thống<span>${fNum(x.q.total, 2)} m³</span></div><div>Trong bồn<span>${fNum(x.q.tank, 2)} m³</span></div><div>Dung tích bồn<span>${fNum(x.q.cap, 2)} m³</span></div>`; tip.style.left = Math.max(0, Math.min(W - tip.offsetWidth, L + bw * (i + .5) - tip.offsetWidth / 2)) + 'px'; tip.style.top = '52px'; }); r.addEventListener('pointerleave', () => { tip.hidden = true; }); });
}
/* Rời trang Ghi thông số khi số liệu còn đang tải thì bỏ qua, không báo lỗi */
{ const ab = AFTER.bgts; AFTER.bgts = async () => { try { await ab(); } catch (e) { if ($('#bg')) throw e; } }; }
{ const ah = AFTER.home; AFTER.home = () => { homeChart(); return ah(); }; }
addEventListener('resize', () => { if (me && view === 'home') homeChart(); });

/* ---------- Quản lý bồn hóa chất ---------- */
VIEW.tanks = hit => {
  const st = current(), card = p => {
    const s = st[p.id], q = stock(p, s), r = Math.max(0, Math.min(1, q / p.cap)), low = p.low > 0 && q < p.low, h = 64 * r;
    return `<div class="tkc${low ? ' low' : ''}" id="t_${p.id}"><svg viewBox="0 0 58 84" aria-hidden="true"><rect x="5" y="10" width="48" height="68" rx="7" fill="#eef3fa" stroke="#6b7f9e" stroke-width="2"/><rect x="7" y="${12 + 64 - h}" width="44" height="${h}" rx="4" fill="${low ? '#d8261c' : '#2176d9'}"/><path d="M22 10V4h14v6" fill="none" stroke="#6b7f9e" stroke-width="2"/></svg>
    <div><b>${CHEM[p.chem]}</b><span class="small mut">${esc(p.kks)}</span><p class="v">${fNum(q, 2)} <span class="small mut">/ ${fNum(p.cap, 2)} m³</span></p><p>Mức ${fNum(estH(p, s), 2)} m, đầy ${fNum(r * 100, 0)}%</p><p class="mut">Tối đa ${fNum(maxH(p), 2)} m. D ${fNum(p.D, 2)} m, H ${fNum(p.H, 2)} m</p>${low ? '<span class="tag bad">Sắp hết</span>' : ''}${s.lastT ? `<p class="mut">Cập nhật ${fTime(s.lastT)}</p>` : ''}</div></div>`;
  };
  return `<h1>Quản lý bồn hóa chất</h1><p class="mut">${S.pts.filter(p => p.kks).length} bồn theo danh mục của phân xưởng. Mức ở các hệ thống là số đo gần nhất cộng lượng đã nhận sau đó.</p>` + Object.keys(SYS).map(k => { const a = S.pts.filter(p => p.sys === k && p.kks); return a.length ? `<h2>${SYS[k]}</h2><div class="tks">${a.map(card).join('')}</div>` : ''; }).join('');
};
AFTER.tanks = () => { const e = $('#t_' + (view.split(':')[1] || '_')); if (e) { e.scrollIntoView({ block: 'center' }); e.style.outline = '3px solid #e39a1c'; } };

/* ---------- Tồn kho và cân đối: theo hóa chất, quy về một đơn vị ---------- */
VIEW.stock = () => {
  const first = S.closes.map(c => c.day).sort()[0] || S.openDay, day = F.day && F.day >= first && F.day <= S.openDay ? F.day : S.openDay; F.day = day;
  const r = getReport(day), st = current(), rows = Object.keys(CHEM).map(c => {
    const ps = r.rows.filter(x => x.chem === c), main = pt((ps.find(x => x.sys === 'BT') || ps[0]).id), cv = (x, v) => convert(v, pt(x.id), main), sum = k => ps.reduce((a, x) => a + cv(x, x[k]), 0);
    const o = { c, u: main.u, open: sum('open'), in: ps.filter(x => x.sys === 'BT' || pt(x.id).direct).reduce((a, x) => a + cv(x, x.in), 0), used: sum('used'), var: sum('var'), close: sum('close'), f: forecast(main, st) };
    return o;
  });
  return `<h1>Tồn kho & cân đối</h1><p class="mut">Cộng bồn tổng và các hệ thống. Tồn cuối = tồn đầu + nhập − đã dùng + chênh lệch số đo.</p><div class="row noprint" style="margin:10px 0 14px"><input type="date" data-f="day" data-re="1" aria-label="Chọn ngày" style="width:auto;margin:0" value="${day}" min="${first}" max="${S.openDay}"><button class="sec" data-act="print">In hoặc lưu PDF</button><span class="tag ${r.closed ? 'ok' : 'warn'}">${r.closed ? 'Đã chốt' : 'Tạm tính, chưa chốt'}</span></div>
  <div class="card"><h2>Cân đối ngày ${fDay(day)}</h2><div class="tw"><table><tr><th>Hóa chất</th><th class="n">Tồn đầu</th><th class="n">Nhập</th><th class="n">Đã dùng</th><th class="n">Chênh lệch</th><th class="n">Tồn cuối</th>${day === S.openDay ? '<th class="n">Đủ dùng</th>' : ''}</tr>${rows.map(o => `<tr><td>${CHEM[o.c]}</td><td class="n">${fQty(o.open, o.u)}</td><td class="n">${Z(o.in, o.u)}</td><td class="n">${Z(o.used, o.u)}</td><td class="n">${Z(o.var, o.u)}</td><td class="n"><b>${fQty(o.close, o.u)}</b></td>${day === S.openDay ? `<td class="n">${o.f.days == null ? '–' : fNum(o.f.days, 0) + ' ngày'}</td>` : ''}</tr>`).join('')}</table></div><p class="small mut">FeCl₃ ở nước thải nhiễm than đổi từ m³ sang kg theo khối lượng riêng ${fNum(S.cfg.rho, 0)} kg/m³.</p></div>
  ${day === S.openDay ? `<h2>Tồn hiện tại từng nơi</h2>` + Object.keys(SYS).map(k => `<details class="card"${k === 'BT' ? ' open' : ''}><summary>${SYS[k]}</summary><div>${stockTable(S.pts.filter(p => p.sys === k), st, k === 'BT')}</div></details>`).join('') : ''}`;
};

/* ---------- Nhập – xuất hóa chất ---------- */
VIEW.nx = () => {
  const V = me.role === 'VHV'; F.from = F.from || addDay(S.openDay, -6); F.till = F.till || dayOf(now()); F.k = F.k || '';
  const all = S.ev.filter(e => (e.type === 'in' || e.type === 'out') && e.day >= F.from && e.day <= F.till).sort((a, b) => b.t - a.t || b.id - a.id), a = all.filter(e => !F.k || e.type === F.k), sum = {};
  for (const e of all) if (!e.cancel) { const p = pt(e.p), r = sum[p.id] = sum[p.id] || { p, in: 0, out: 0 }; r[e.type] += e.type === 'in' ? e.v : e.to.reduce((s, x) => s + x.src, 0); }
  const rows = Object.values(sum).sort((x, y) => S.pts.indexOf(x.p) - S.pts.indexOf(y.p));
  return `<h1>Nhập – xuất hóa chất</h1>${V ? `<div class="nxb noprint"><button data-act="go" data-v="in">${ic('down')}<span>Nhập hóa chất<small>Xe chở hàng đến: ghi lượng, biển số xe, giấy tờ</small></span></button><button class="o" data-act="go" data-v="out">${ic('up')}<span>Xuất hóa chất<small>Từ bồn tổng sang hệ thống: ghi mức sau xuất, nơi nhận</small></span></button></div>` : `<div class="nxb noprint"><button data-act="go" data-v="in">${ic('down')}<span>Xem màn hình nhập<small>Chỉ VHV xử lý nước được ghi phiếu</small></span></button><button class="o" data-act="go" data-v="out">${ic('up')}<span>Xem màn hình xuất<small>Chỉ VHV xử lý nước được ghi phiếu</small></span></button></div>`}
  <div class="card noprint"><div class="grid" style="margin:0"><label>Từ ngày<input type="date" data-f="from" data-re="1" value="${F.from}"></label><label>Đến ngày<input type="date" data-f="till" data-re="1" value="${F.till}"></label><label>Loại phiếu<select data-f="k" data-re="1">${opt('', 'Nhập và xuất', F.k)}${opt('in', 'Nhập', F.k)}${opt('out', 'Xuất', F.k)}</select></label></div></div>
  <div class="card"><h2>Tổng nhập, xuất từ ${fDay(F.from)} đến ${fDay(F.till)}</h2>${rows.length ? `<div class="tw"><table><tr><th>Hóa chất</th><th class="n">Tổng nhập</th><th class="n">Tổng xuất</th></tr>${rows.map(r => `<tr><td>${esc(CHEM[r.p.chem])}${isBulk(r.p) ? '' : ` <span class="mut small">${SYS[r.p.sys].toLowerCase()}</span>`}</td><td class="n">${Z(r.in, r.p.u)}</td><td class="n">${Z(r.out, r.p.u)}</td></tr>`).join('')}</table></div>` : '<p class="mut">Không có phiếu trong khoảng này.</p>'}</div>
  <div class="card"><h2>Danh sách phiếu (${a.length})</h2>${a.length ? evTable(a.slice(0, 200)) : '<p class="mut">Không có phiếu nào.</p>'}${a.length > 200 ? '<p class="mut small">Hiện 200 phiếu mới nhất.</p>' : ''}</div>`;
};
for (const k of ['in', 'out']) {
  const f = VIEW[k];
  VIEW[k] = () => {
    const V = me.role === 'VHV', recent = S.ev.filter(e => e.type === k && e.day >= addDay(S.openDay, -6)).sort((a, b) => b.t - a.t || b.id - a.id).slice(0, 10);
    let h = f();
    if (!V) h = h.replace(/<button data-act="(in|out)">[^<]*<\/button>/, '<div class="msg info">Bạn đang xem. Chỉ tài khoản VHV xử lý nước được ghi phiếu ' + (k === 'in' ? 'nhập' : 'xuất') + '.</div>');
    return `<div class="tabs noprint">${[['in', 'Nhập hóa chất'], ['out', 'Xuất hóa chất'], ['nx', 'Danh sách phiếu']].map(([v, n]) => `<button data-act="go" data-v="${v}"${v === k ? ' aria-current="page"' : ''}>${n}</button>`).join('')}</div>` + h
      + `<section class="card" style="margin-top:18px"><h2>Phiếu ${k === 'in' ? 'nhập' : 'xuất'} 7 ngày gần đây</h2>${recent.length ? evTable(recent) : '<p class="mut">Chưa có phiếu nào.</p>'}<p class="small"><button class="mini sec" data-act="go" data-v="nx">Xem tất cả phiếu</button></p></section>`;
  };
}

/* ---------- Hướng dẫn ---------- */
VIEW.help = () => `<h1>Hướng dẫn sử dụng</h1><p class="mut">Dành cho ${ROLE[me.role].replace(/^./, x => x.toLowerCase())}.</p><div class="card">${{
  VHV: `<h2>Trong ca</h2><ol><li><b>Nhập hóa chất:</b> chọn hóa chất, ghi lượng, biển số xe, đính kèm giấy tờ nếu có.</li><li><b>Xuất hóa chất:</b> hóa chất lỏng ghi mức bồn sau xuất, hóa chất rắn ghi số kg, rồi chọn nơi nhận.</li><li><b>Nhập số liệu ca:</b> cuối ca ghi mức bồn và lượng đã dùng.</li></ol><h2>Ca đêm, lúc 24h</h2><ol><li>Vào <b>Chốt ngày</b>, điền đủ số đo, bấm kiểm tra.</li><li>Chênh lệch lớn thì ghi lý do. Chốt xong, báo cáo tự gửi đến các cấp.</li></ol><h2>Ghi nhầm</h2><p>Chưa chốt: bấm Hủy ở phiếu trên trang chủ, từ phiếu mới nhất trở về trước. Đã chốt: mở báo cáo ngày, bấm Xin sửa ngày này.</p>`,
  VHK: '<ol><li>Vào <b>Nhập số liệu ngày</b>, chọn đúng ngày (00h01 – 24h00).</li><li>Ghi mức bồn cuối ngày, mức hoặc lượng bổ sung, số can, số phi, công tơ theo từng mục. Số đầu ngày tự lấy từ cuối ngày hôm trước.</li><li>Bấm <b>Lưu</b>. Số sẽ ghi về file Google Sheet báo cáo, đúng các ô nền vàng.</li><li>Thẻ <b>Kho tổng hóa chất lò máy</b>: ghi nhập kho, xuất cấp và nơi nhận.</li></ol>',
  TKLM: '<ol><li>Trang chủ cho thấy tồn các bồn, cảnh báo, khu vực nào chưa nhập số.</li><li>Vào <b>Sổ số liệu ngày</b>, <b>Báo cáo ngày</b>, <b>Báo cáo tháng</b> để xem số liệu nước lò S1/S2, nhà Clo, LHP, CPP, NH3, nước hồi bãi xỉ và kho tổng lò máy theo ngày.</li><li>Các số này do vận hành viên khu vực nhập.</li></ol>',
  KTV: '<ol><li>Theo dõi <b>Tồn kho & cân đối</b> và các cảnh báo sắp hết.</li><li>Vào <b>Đề xuất nhập hóa chất</b>, điền lượng, ngày cần, lý do rồi gửi lãnh đạo PX duyệt.</li><li>Đề xuất bị trả lại thì sửa và gửi lại.</li></ol>',
  LD: '<ol><li>Xem <b>Báo cáo ngày</b> sau khi ca đêm chốt.</li><li>Duyệt, trả lại hoặc từ chối <b>Đề xuất nhập hóa chất</b>.</li><li>Trả lời yêu cầu sửa ngày đã chốt ngay trên trang chủ.</li></ol>',
  TK: '<ol><li>Theo dõi cảnh báo và tồn kho trên trang chủ.</li><li>Xem <b>Báo cáo ngày</b> và <b>Nhật ký vận hành</b>. Quá 01h00 chưa chốt ngày, hệ thống sẽ báo.</li></ol>',
  TC: '<ol><li>Vào <b>Thông số vận hành</b>, chọn xem cả ngày, xác nhận nhận xét của ca.</li><li>Xem báo cáo ngày, nhật ký vận hành và lịch trực ca.</li></ol>',
  QT: '<ol><li>Quản lý người dùng, kích thước bồn, mức cảnh báo, giờ ca trong <b>Quản trị</b>.</li><li>Định kỳ bấm <b>Lưu bản sao</b>.</li><li>Để dùng số liệu thật, vào mục Bắt đầu với số liệu của phân xưởng.</li></ol>'
}[me.role]}</div>`;
render();

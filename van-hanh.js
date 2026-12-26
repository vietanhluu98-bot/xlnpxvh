/* Ghi thông số vận hành XLN (theo 6 biểu mẫu BGTS), nhật ký vận hành, lịch trực ca. */
'use strict';
const SLOTS = [2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24];
const slotCa = h => h === 24 || h < S.cfg.ca[0] ? 'D' : h < S.cfg.ca[1] ? 'N' : h < S.cfg.ca[2] ? 'C' : 'D';
const slotTime = (day, h) => h === 24 ? endOf(day) : atTime(day, h, 0);
/* Giờ ghi gần nhất đã qua: 13h10 là giờ 12, 01h00 là giờ 24 của hôm trước */
function curSlot() { const t = now(), h = Math.floor(new Date(t).getHours() / 2) * 2; return h === 0 ? { day: dayOf(t - 864e5), sl: 24 } : { day: dayOf(t), sl: h }; }
const FORM = id => BGTS.find(f => f.id === id);
const itemsOf = f => f.secs.flatMap(s => s.items);

/* Giới hạn ghi trên biểu mẫu: "700", "≤ 0,1", "5,5-9", "6.8 ÷ 7.2", "HH = 1200 LL = 200", "L = 80" */
function limOf(str) {
  const s = String(str || '').replace(/O,/g, '0,').replace(/,/g, '.').trim(); if (!s || /H\d\s*=/.test(s)) return null;
  let lo = null, hi = null, m; const N = '(\\d+(?:\\.\\d+)?)';
  if ((m = s.match(new RegExp('\\bHH?\\s*[=≤≥]\\s*' + N)))) hi = +m[1];
  if ((m = s.match(new RegExp('\\bLL?\\s*=\\s*' + N)))) lo = +m[1];
  if (hi == null && lo == null) {
    if ((m = s.match(new RegExp('^' + N + '\\s*(?:-|÷)\\s*' + N + '$')))) { lo = +m[1]; hi = +m[2]; }
    else if ((m = s.match(new RegExp('^≤\\s*' + N + '$')))) hi = +m[1];
    else if ((m = s.match(new RegExp('^' + N + '$')))) hi = +m[1];
  }
  return lo == null && hi == null ? null : { lo, hi };
}
const LIM = {}; for (const f of BGTS) for (const it of itemsOf(f)) LIM[it.id] = limOf(it.lim);
const outLim = (id, v) => { const l = LIM[id]; return v != null && l && ((l.hi != null && v > l.hi) || (l.lo != null && v < l.lo)); };
const bigUnit = u => /mm|m³/.test(u);
const fV = v => v == null ? '' : String(v).replace('.', ',');

/* ---------- Lưu số liệu thông số trong IndexedDB: mỗi bảng, mỗi ngày một bản ghi ---------- */
const tsKey = (f, d) => f + '|' + d;
const tsGet = (f, d) => idb('readonly', s => s.get(tsKey(f, d)), 'ts').then(r => r || { v: {}, who: {}, cm: {} });
const tsPut = (f, d, r) => idb('readwrite', s => s.put(r, tsKey(f, d)), 'ts');
const canWriteTs = day => me.role === 'VHV' && day <= dayOf(now()) && day >= addDay(dayOf(now()), -1);

/* ---------- Ghi thông số ---------- */
VIEW.bgts = () => {
  const c = curSlot();
  F.fm = F.fm || store.get('xln_bgts_form') || 'THO_DCS'; F.dd = F.dd || c.day; F.sl = F.sl || String(c.sl); F.md = F.md || 'nhap';
  /* Trước 7h sáng, giờ 24h là giờ 24h của ngày hôm trước (ca đêm ghi bù) */
  const early = new Date(now()).getHours() < S.cfg.ca[0], today = dayOf(now());
  let note24 = '';
  if (early && F.sl === '24' && F.dd === today) { F.dd = addDay(today, -1); note24 = `<div class="msg info noprint">Trước ${S.cfg.ca[0]}h sáng, giờ 24h được ghi cho ngày ${fDay(F.dd)}.</div>`; }
  const f = FORM(F.fm), sl = Number(F.sl);
  return `<h1>Ghi thông số vận hành</h1><p class="mut">${esc(f.title)}. Ghi 2 giờ một lần, đúng theo biểu mẫu của phân xưởng.</p>
  <div class="card noprint"><div class="grid" style="margin:0"><label>Bảng ghi<select data-f="fm" data-re="1">${['Nước thô', 'Nước khử khoáng', 'Nước thải'].map(g => `<optgroup label="${g}">${BGTS.filter(x => x.sys === g).map(x => opt(x.id, x.sys + ', ' + x.where, F.fm)).join('')}</optgroup>`).join('')}</select></label>
  <label>Ngày<input type="date" data-f="dd" data-re="1" value="${F.dd}" max="${dayOf(now())}"></label>
  <label>Giờ ghi<select data-f="sl" data-re="1" id="slsel">${SLOTS.map(h => opt(String(h), h + 'h, ' + CA[slotCa(h)].toLowerCase(), F.sl)).join('')}</select></label>
  <label>Xem<select data-f="md" data-re="1">${opt('nhap', 'Nhập theo giờ', F.md)}${opt('ngay', 'Cả ngày như biểu mẫu', F.md)}</select></label></div></div>
  ${note24}<div id="bg"><p class="mut">Đang tải…</p></div>`;
};
AFTER.bgts = async () => {
  store.set('xln_bgts_form', F.fm);
  const f = FORM(F.fm), day = F.dd, sl = Number(F.sl), R = await tsGet(f.id, day), ok = canWriteTs(day) && slotTime(day, sl) <= now() + 3600000;
  F.R = R; const done = SLOTS.filter(h => R.who[h]);
  $$('#slsel option').forEach(o => { if (R.who[o.value]) o.textContent = o.value + 'h, ' + CA[slotCa(+o.value)].toLowerCase() + ', đã ghi'; });
  if (F.md === 'ngay') return dayGrid(f, day, R);
  const dk = 'xln_bgts_' + f.id + '_' + day + '_' + sl; let draft = {}; try { draft = JSON.parse(store.get(dk) || '{}'); } catch (e) { }
  F.bv = {}; for (const it of itemsOf(f)) { const s = R.v[it.id] && R.v[it.id][sl]; F.bv[it.id] = draft[it.id] ?? (s == null ? '' : fV(s)); }
  F.dk = dk;
  const prev = it => { for (let i = SLOTS.indexOf(sl) - 1; i >= 0; i--) { const x = R.v[it.id] && R.v[it.id][SLOTS[i]]; if (x != null) return SLOTS[i] + 'h: ' + fV(x); } return '–'; };
  const w = R.who[sl];
  let h = `<p class="small">${done.length ? `Đã ghi ${done.length}/12 giờ trong ngày: ${done.map(x => x + 'h').join(', ')}.` : 'Ngày này chưa ghi giờ nào.'} ${w ? `Giờ ${sl}h do <b>${esc(w.by)}</b> ghi lúc ${fTime(w.at)}${w.kip ? ', kíp ' + w.kip : ''}.` : ''}</p>`;
  if (!ok) h += `<div class="msg info">${me.role !== 'VHV' ? 'Chỉ VHV xử lý nước được ghi thông số. Bạn đang xem.' : slotTime(day, sl) > now() + 3600000 ? 'Chưa đến giờ ghi này.' : 'Chỉ ghi hoặc sửa được trong hôm nay và hôm qua.'}</div>`;
  h += f.secs.map((s, i) => `<details class="card" open><summary>${esc(s.name)} <span class="tag" id="bc_${i}"></span></summary><div><div class="tw"><table class="rd bgt"><tr><th>Thông số</th><th>Giới hạn</th><th class="n">Lần trước</th><th class="n">Giờ ${sl}h</th></tr>
    ${s.items.map(it => `<tr><td>${esc(it.name)}${it.kks ? `<br><span class="mut small">${esc(it.kks)}</span>` : ''}</td><td data-l="Giới hạn">${esc(it.lim || '–')} ${esc(it.unit)}</td><td class="n" data-l="Lần trước">${prev(it)}</td>
    <td><div class="inu"><input class="in" data-b="${it.id}" inputmode="decimal" autocomplete="off" aria-label="${esc(it.name)}, ${esc(it.unit)}" value="${esc(F.bv[it.id])}"${ok ? '' : ' disabled'}><span>${esc(it.unit)}</span></div></td></tr>`).join('')}</table></div></div></details>`).join('');
  if (ok) h += `<div class="stick"><span id="bcnt"></span><span class="sp"></span><button data-act="bgsave">Kiểm tra và lưu giờ ${sl}h</button></div>`;
  $('#bg').innerHTML = h; liveBg();
};
function readBg() {
  const f = FORM(F.fm), vals = {}, bad = [], over = [];
  for (const it of itemsOf(f)) { const x = readNum(F.bv[it.id], bigUnit(it.unit)); if (Number.isNaN(x)) bad.push(it); else { vals[it.id] = x; if (outLim(it.id, x)) over.push(it); } }
  return { f, vals, bad, over };
}
function liveBg() {
  const { f, vals, bad, over } = readBg();
  for (const it of itemsOf(f)) { const i = $(`[data-b="${it.id}"]`); if (!i) continue; i.setAttribute('aria-invalid', bad.includes(it)); i.classList.toggle('oor', over.includes(it)); }
  f.secs.forEach((s, i) => { const e = $('#bc_' + i); if (e) { const n = s.items.filter(it => vals[it.id] != null).length, o = s.items.filter(it => over.includes(it)).length; e.textContent = n + '/' + s.items.length + (o ? ', ' + o + ' vượt giới hạn' : ''); e.className = 'tag' + (o ? ' warn' : n === s.items.length ? ' ok' : ''); } });
  const n = Object.values(vals).filter(x => x != null).length, c = $('#bcnt'); if (c) c.textContent = `Đã điền ${n}/${itemsOf(f).length} thông số${over.length ? `, ${over.length} vượt giới hạn` : ''}`;
}
function dayGrid(f, day, R) {
  const ed = canWriteTs(day), sh = Object.keys(CA);
  let h = `<div class="row noprint" style="margin-bottom:12px"><button class="sec" data-act="bgxls">Tải Excel</button><button class="sec" data-act="print">In hoặc lưu PDF</button></div>
  <div class="card"><h2 class="pr">${esc(f.title.toUpperCase())}<br><span class="mut small">Ngày ${fDay(day)}</span></h2><div class="tw"><table class="g12"><tr><th>Thông số</th><th>Giới hạn</th><th>Đơn vị</th>${SLOTS.map(x => `<th class="n">${x}</th>`).join('')}</tr>`;
  for (const s of f.secs) {
    h += `<tr class="sec"><td colspan="15">${esc(s.name)}</td></tr>`;
    for (const it of s.items) h += `<tr><td>${esc(it.name)}${it.kks ? ` <span class="mut">${esc(it.kks)}</span>` : ''}</td><td>${esc(it.lim)}</td><td>${esc(it.unit)}</td>${SLOTS.map(x => { const v = R.v[it.id] && R.v[it.id][x]; return `<td class="n${outLim(it.id, v) ? ' oorc' : ''}">${v == null ? '' : fNum(v, 3, 0)}</td>`; }).join('')}</tr>`;
  }
  h += `<tr class="sec"><td colspan="3">Người ghi</td>${SLOTS.map(x => `<td class="n small" title="${esc(R.who[x] ? R.who[x].by : '')}">${R.who[x] ? esc(R.who[x].by.split(' ').pop()) : ''}</td>`).join('')}</tr></table></div>
  <p class="small mut noprint">Ô tô đỏ là số vượt giới hạn ghi trên biểu mẫu.</p></div>`;
  h += `<div class="card"><h2>Nhận xét và đánh giá thông số ca</h2><div class="cm3">${sh.map(c => {
    const m = R.cm[c] || {};
    return `<div><h3>${CA[c]}</h3>${ed ? `<textarea data-cm="${c}" rows="3" maxlength="600">${esc(m.txt || '')}</textarea><button class="mini" data-act="cmsave" data-v="${c}" style="margin-top:6px">Lưu nhận xét</button>` : `<p>${m.txt ? esc(m.txt) : '<span class="mut">Chưa có nhận xét.</span>'}</p>`}
      <p class="small">VHV: ${m.by ? esc(m.by) + ', ' + fTime(m.at) : '…'}<br>Trưởng ca: ${m.tc ? `<b>${esc(m.tc)}</b>, ${fTime(m.tcAt)}` : me.role === 'TC' && m.txt ? `<button class="mini" data-act="tcok" data-v="${c}">Xác nhận</button>` : '…'}</p></div>`;
  }).join('')}</div></div>`;
  $('#bg').innerHTML = h;
}
ACT.bgsave = () => {
  const { f, vals, bad, over } = readBg(), sl = Number(F.sl), day = F.dd, n = Object.values(vals).filter(x => x != null).length;
  const err = bad.length ? ['Có ' + bad.length + ' ô không phải là số hợp lệ (viền đỏ): ' + bad.slice(0, 3).map(x => x.name).join('; ') + '.'] : !n ? ['Chưa điền thông số nào.'] : [];
  if (!canWriteTs(day)) err.push('Không ghi được cho ngày này.');
  const s = shiftAt(slotTime(day, sl) - 1);
  ask({
    title: err.length ? 'Chưa lưu được' : `Lưu thông số giờ ${sl}h ngày ${fDay(day)}?`, hideOk: !!err.length, okText: 'Lưu',
    html: list('bad', err) + (err.length ? '' : `<p>${esc(f.title)}. Đã điền ${n}/${itemsOf(f).length} thông số. ${CA[s.ca]}, kíp ${s.kip}.</p>` + (over.length ? `<div class="msg warn"><b>${over.length} thông số vượt giới hạn:</b><ul>${over.slice(0, 12).map(it => `<li>${esc(it.name)}: ${fV(vals[it.id])} ${esc(it.unit)} (giới hạn ${esc(it.lim)})</li>`).join('')}</ul>Ghi vào nhật ký vận hành nếu cần xử lý.</div>` : '<div class="msg ok">Tất cả trong giới hạn.</div>')),
    async ok() {
      const R = await tsGet(f.id, day), old = Object.keys(R.v).filter(id => R.v[id][sl] != null).length;
      for (const it of itemsOf(f)) { const x = vals[it.id]; if (x == null) { if (R.v[it.id]) delete R.v[it.id][sl]; } else (R.v[it.id] = R.v[it.id] || {})[sl] = x; }
      R.who[sl] = { by: me.name, at: now(), kip: s.kip };
      await tsPut(f.id, day, R); store.del(F.dk);
      mutate(() => log(me, old ? 'Sửa thông số' : 'Ghi thông số', `${f.sys}, ${f.where}, giờ ${sl}h ngày ${fDay(day)}: ${n} số${over.length ? ', ' + over.length + ' vượt giới hạn' : ''}`));
      toast('Đã lưu thông số giờ ' + sl + 'h.');
      if (sl < 24 && !F.keep) { const nx = SLOTS[SLOTS.indexOf(sl) + 1]; if (slotTime(day, nx) <= now()) F.sl = String(nx); }
      render();
    }
  });
};
ACT.cmsave = async b => {
  const c = b.dataset.v, txt = $(`[data-cm="${c}"]`).value.trim(); if (!txt) throw new Error('Viết nhận xét trước khi lưu.');
  const R = await tsGet(F.fm, F.dd); R.cm[c] = { txt, by: me.name, at: now() }; await tsPut(F.fm, F.dd, R);
  mutate(() => log(me, 'Nhận xét thông số ca', `${FORM(F.fm).sys}, ${FORM(F.fm).where}, ${CA[c].toLowerCase()} ngày ${fDay(F.dd)}`)); toast('Đã lưu nhận xét.'); render();
};
ACT.tcok = async b => {
  const c = b.dataset.v, R = await tsGet(F.fm, F.dd); if (!R.cm[c]) return; R.cm[c].tc = me.name; R.cm[c].tcAt = now(); await tsPut(F.fm, F.dd, R);
  mutate(() => log(me, 'Trưởng ca xác nhận thông số', `${FORM(F.fm).sys}, ${FORM(F.fm).where}, ${CA[c].toLowerCase()} ngày ${fDay(F.dd)}`)); toast('Đã xác nhận.'); render();
};
ACT.bgxls = async () => {
  const f = FORM(F.fm), R = await tsGet(f.id, F.dd), rows = [['NMNĐ QUẢNG TRẠCH, PHÂN XƯỞNG VẬN HÀNH'], [f.title.toUpperCase()], ['Ngày ' + fDay(F.dd)], [], ['Thông số', 'Mã KKS', 'Giới hạn', 'Đơn vị', ...SLOTS.map(x => x + 'h')]], bold = [0, 1, 4];
  for (const s of f.secs) { bold.push(rows.length); rows.push([s.name]); for (const it of s.items) rows.push([it.name, it.kks, it.lim, it.unit, ...SLOTS.map(x => R.v[it.id] && R.v[it.id][x] != null ? R.v[it.id][x] : null)]); }
  rows.push(['Người ghi', '', '', '', ...SLOTS.map(x => R.who[x] ? R.who[x].by : '')]); rows.push([]); bold.push(rows.length); rows.push(['Nhận xét và đánh giá thông số ca']);
  for (const c in CA) { const m = R.cm[c] || {}; rows.push([CA[c], m.txt || '', 'VHV: ' + (m.by || ''), 'Trưởng ca: ' + (m.tc || '')]); }
  saveBlob(makeXlsx([{ name: 'BGTS ' + F.dd, rows, bold, widths: [46, 18, 14, 8, ...SLOTS.map(() => 8)] }]), `BGTS-${f.id}-${F.dd}.xlsx`);
};
document.addEventListener('input', ev => {
  const i = ev.target;
  if (i.dataset.b && F.bv) { F.bv[i.dataset.b] = i.value; store.set(F.dk, JSON.stringify(F.bv)); liveBg(); }
});

/* ---------- Lấy mức bồn hóa chất từ bảng ghi thông số lúc 24h ---------- */
function tankParams(kks) {
  const pre = kks.slice(0, 7), sec = [], byK = [];
  for (const f of BGTS) for (const s of f.secs) for (const it of s.items) {
    if (it.unit !== 'mm') continue;
    const score = (f.where === 'Tại chỗ' ? 0 : 2) + (/CL5/.test(it.kks) || /thanh đo/i.test(it.name) ? 0 : 1);
    if (s.name.includes(kks) && /m[ứự]c/i.test(it.name)) sec.push({ f, it, score });
    else if (it.kks.startsWith(pre) && /CL/.test(it.kks)) byK.push({ f, it, score });
  }
  return (sec.length ? sec : byK).sort((a, b) => a.score - b.score);
}
ACT.fromts = async () => {
  const day = S.openDay, cache = {}, got = [], miss = [];
  for (const p of entryPts().filter(p => isLevel(p) && p.kks)) {
    let v = null;
    for (const c of tankParams(p.kks)) { const R = cache[c.f.id] || (cache[c.f.id] = await tsGet(c.f.id, day)), x = R.v[c.it.id] && R.v[c.it.id][24]; if (x != null) { v = x; break; } }
    if (v == null) { miss.push(ptName(p)); continue; }
    F.x[p.id] = fV(Math.round(v / 10) / 100); got.push(ptName(p));
  }
  store.set(draftKey(true), JSON.stringify(F.x)); render();
  ask({ title: got.length ? `Đã điền ${got.length} mức bồn` : 'Chưa có số đo lúc 24h', okText: 'Đóng', ok() { }, html: `${got.length ? `<p>Lấy từ bảng ghi thông số giờ 24h ngày ${fDay(day)}, đổi mm sang m. Kiểm tra lại trước khi chốt.</p>` : ''}${miss.length ? `<p class="mut small">Chưa có số: ${miss.map(esc).join('; ')}.</p>` : ''}` });
};
{ const vc = VIEW.close; VIEW.close = () => { const h = vc(); return (typeof BGTS_ON === 'undefined' || BGTS_ON) && h.includes('data-x=') ? h.replace('<details class="card" open>', `<div class="msg info noprint row">Mức bồn đã ghi trong bảng thông số lúc 24h có thể điền sẵn vào đây.<button class="mini" data-act="fromts">Lấy mức bồn từ bảng ghi thông số</button></div><details class="card" open>`) : h; }; }

/* ---------- Nhật ký vận hành ---------- */
const NK_SYS = ['Nước thô', 'Nước khử khoáng', 'Nước thải', 'Hóa chất', 'Chung'];
const NK_KIND = { tt: 'Thao tác', td: 'Theo dõi', hn: 'Hoàn nguyên', bt: 'Bất thường', sc: 'Sự cố', gc: 'Giao nhận ca' };
const nkShift = e => shiftAt(e.t);
VIEW.nkvh = () => {
  const s = shiftAt(now()); F.nd = F.nd || s.day;
  let h = `<h1>Nhật ký vận hành</h1><p class="mut">Ghi lại thao tác, hiện tượng bất thường và giao nhận ca của hệ thống xử lý nước.</p>`;
  if (me.role === 'VHV') h += `<div class="card noprint"><h2>Ghi nhật ký</h2><div class="grid"><label>Thời gian<input type="datetime-local" data-f="nt" value="${F.nt || toLocal(now())}"></label>
    <label>Hệ thống<select data-f="ns">${NK_SYS.map(x => opt(x, x, F.ns || 'Nước khử khoáng')).join('')}</select></label><label>Loại<select data-f="nk">${Object.entries(NK_KIND).map(([k, n]) => opt(k, n, F.nk || 'tt')).join('')}</select></label></div>
    <label>Nội dung<textarea data-f="nx" rows="3" maxlength="1000" placeholder="Ví dụ: 09h30 khởi động bơm DEMI A, dừng bơm B. Áp suất đầu đẩy 3,8 bar.">${esc(F.nx)}</textarea></label><button data-act="nkadd" style="margin-top:12px">Ghi vào nhật ký</button></div>`;
  h += `<div class="row noprint" style="margin:0 0 14px"><input type="date" data-f="nd" data-re="1" aria-label="Chọn ngày" style="width:auto;margin:0" value="${F.nd}" max="${dayOf(now())}"><select data-f="nf" data-re="1" aria-label="Lọc theo hệ thống" style="width:auto;margin:0">${opt('', 'Tất cả hệ thống', F.nf || '')}${NK_SYS.map(x => opt(x, x, F.nf)).join('')}</select><button class="sec" data-act="print">In hoặc lưu PDF</button></div>`;
  h += `<h2 class="pr">Nhật ký vận hành XLN ngày ${fDay(F.nd)}</h2>`;
  h += Object.keys(CA).map(c => {
    const kip = kipOf(F.nd, c), es = S.nk.filter(e => { const x = nkShift(e); return x.day === F.nd && x.ca === c && (!F.nf || e.sys === F.nf); }).sort((a, b) => a.t - b.t);
    const ppl = r => kipPeople(kip, r).map(u => esc(u.name)).join(', ') || '–';
    return `<div class="card"><h2>${CA[c]}, kíp ${kip}</h2><p class="small mut">Trưởng ca: ${ppl('TC')}. Trưởng kíp điện: ${ppl('TK')}. VHV XLN: ${ppl('VHV')}.</p>${es.length ? `<div class="tw"><table><tr><th>Giờ</th><th>Hệ thống</th><th>Loại</th><th>Nội dung</th><th>Người ghi</th><th class="noprint"></th></tr>${es.map(e => `<tr class="${e.cancel ? 'cancel' : ''}"><td>${fTime(e.t)}</td><td>${esc(e.sys)}</td><td><span class="tag${['bt', 'sc'].includes(e.kind) ? ' bad' : e.kind === 'gc' ? ' ok' : ''}">${NK_KIND[e.kind]}</span></td><td style="white-space:pre-wrap">${esc(e.txt)}${e.cancel ? `<br><span class="small keep">Đã hủy: ${esc(e.cancel.reason)}</span>` : ''}</td><td>${esc(e.by)}</td><td class="noprint">${!e.cancel && e.by === me.name && now() - e.at < 864e5 ? `<button class="mini del" data-act="nkdel" data-id="${e.id}">Hủy</button>` : ''}</td></tr>`).join('')}</table></div>` : '<p class="mut">Chưa có ghi chép.</p>'}</div>`;
  }).join('');
  return h;
};
ACT.nkadd = () => {
  const t = readTime($('[data-f=nt]').value), txt = ($('[data-f=nx]').value || '').trim(), sys = $('[data-f=ns]').value, kind = $('[data-f=nk]').value;
  if (!isFinite(t)) throw new Error('Chưa có thời gian hợp lệ.'); if (t > now() + 60000) throw new Error('Thời gian đang ở tương lai.'); if (now() - t > 2 * 864e5) throw new Error('Chỉ ghi được trong vòng 2 ngày gần nhất.');
  if (txt.length < 5) throw new Error('Viết nội dung nhật ký.');
  const s = shiftAt(t);
  mutate(() => { need(me.role, 'VHV'); S.nk.push({ id: S.seq++, t, sys, kind, txt, by: me.name, at: now(), kip: s.kip }); log(me, 'Nhật ký vận hành', NK_KIND[kind] + ', ' + sys + ': ' + txt.slice(0, 80)); if (kind === 'sc' || kind === 'bt') notify(['TK', 'TC', 'LD'], `${NK_KIND[kind]} ${sys.toLowerCase()} lúc ${fTime(t)}: ${txt.slice(0, 120)}`, 'nkvh'); });
  F.nx = ''; F.nd = s.day; toast('Đã ghi nhật ký.'); render();
};
ACT.nkdel = b => {
  const e = S.nk.find(x => x.id === Number(b.dataset.id));
  ask({ title: 'Hủy dòng nhật ký này?', html: `<p>${fTime(e.t)}. ${esc(e.txt)}</p>`, reason: 'Lý do hủy', okText: 'Hủy dòng này', ok(w) { mutate(() => { const x = S.nk.find(y => y.id === e.id); if (x.by !== me.name) throw new Error('Chỉ người ghi được hủy.'); x.cancel = { by: me.name, t: now(), reason: w }; log(me, 'Hủy nhật ký vận hành', w); }); render(); } });
};

/* ---------- Lịch trực ca ---------- */
const WD = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
VIEW.lich = () => {
  const s = shiftAt(now()); F.lm = F.lm || s.day.slice(0, 7);
  const [y, m] = F.lm.split('-').map(Number), n = new Date(y, m, 0).getDate(), days = [...Array(n)].map((_, i) => F.lm + '-' + pad(i + 1)), today = dayOf(now());
  let h = `<h1>Lịch trực ca tháng ${pad(m)}/${y}</h1><p class="mut">Ca sáng 07h00 đến 15h00, ca chiều 15h00 đến 23h00, ca đêm 23h00 đến 07h00 sáng hôm sau. Chu kỳ 10 ngày theo lịch của Phân xưởng Vận hành.</p>
  <div class="row noprint" style="margin:10px 0 14px"><input type="month" data-f="lm" data-re="1" aria-label="Chọn tháng" style="width:auto;margin:0" value="${F.lm}"><button class="sec" data-act="print">In hoặc lưu PDF</button></div>
  <div class="card now"><b>Đang trực: ${CA[s.ca].toLowerCase()} ngày ${fDay(s.day)}, kíp ${s.kip}.</b> ${lmGroups().map(([n, f]) => `${n}: ${S.users.filter(u => u.on && u.kip === s.kip && f(u)).map(u => esc(u.name)).join(', ') || '–'}`).join('. ')}.</div>
  <div class="card"><div class="tw"><table class="cal"><tr><th>Ngày</th>${days.map(d => `<th class="${d === today ? 'td' : ''}">${+d.slice(8)}</th>`).join('')}</tr><tr><th>Thứ</th>${days.map(d => `<td class="${d === today ? 'td' : ''}${new Date(startOf(d)).getDay() === 0 ? ' cn' : ''}">${WD[new Date(startOf(d)).getDay()]}</td>`).join('')}</tr>
  ${Object.keys(CA).map(c => `<tr><th>${CA[c].replace('Ca ', '').replace(/^./, x => x.toUpperCase())}</th>${days.map(d => { const k = kipOf(d, c); return `<td class="${d === today ? 'td' : ''}${me.kip === k ? ' mine' : ''}${d === s.day && c === s.ca ? ' cur' : ''}">${k}</td>`; }).join('')}</tr>`).join('')}</table></div>
  <p class="small mut">${me.kip ? `Ô tô đậm là ca của kíp ${me.kip}. ` : ''}Ô viền đỏ là ca đang trực.</p></div>
  <div class="card"><h2>Thành viên các kíp</h2><div class="tw"><table><tr><th>Chức danh</th>${KIPS.map(k => `<th>Kíp ${k}</th>`).join('')}</tr>${lmGroups().map(([n, f]) => `<tr><td>${n}</td>${KIPS.map(k => `<td>${S.users.filter(u => u.on && u.kip === k && f(u)).map(u => esc(u.name)).join('<br>') || '–'}</td>`).join('')}</tr>`).join('')}</table></div></div>`;
  if (me.role === 'QT') { const L = lich(); h += `<div class="card noprint"><h2>Sửa chu kỳ lịch</h2><p class="small mut">Mỗi dòng là thứ tự kíp trong một chu kỳ, bắt đầu từ ngày gốc. Ví dụ ca sáng BBCCDDEEAA.</p><div class="grid"><label>Ngày gốc<input type="date" id="lg0" value="${L.start}"></label>${Object.keys(CA).map(c => `<label>${CA[c]}<input id="lg${c}" value="${L[c]}" maxlength="40" style="text-transform:uppercase"></label>`).join('')}</div><button data-act="lichsave">Lưu lịch</button></div>`; }
  return h;
};
ACT.lichsave = () => {
  const L = { start: $('#lg0').value }; for (const c in CA) L[c] = $('#lg' + c).value.trim().toUpperCase();
  if (!L.start) throw new Error('Chọn ngày gốc.'); const n = L.N.length;
  if (Object.keys(CA).some(c => !/^[A-E]+$/.test(L[c]) || L[c].length !== n)) throw new Error('Ba dòng phải cùng độ dài, chỉ gồm các chữ A đến E.');
  mutate(() => { qt(); S.cfg.lich = L; log(me, 'Sửa lịch trực ca', JSON.stringify(L)); }); toast('Đã lưu lịch.'); render();
};

/* ---------- Trang chủ: ca đang trực và tình hình ghi thông số ---------- */
{ const vh = VIEW.home; VIEW.home = () => { const s = shiftAt(now()); return `<div class="card now"><div class="row"><b>${CA[s.ca]} ${fDay(s.day)}, kíp ${s.kip}</b><span class="sp"></span><button class="mini sec" data-act="go" data-v="lich">Lịch trực ca</button></div><p class="small" style="margin:6px 0 0">${['TC', 'TK', 'VHV'].map(r => `${ROLE[r]}: ${kipPeople(s.kip, r).map(u => esc(u.name)).join(', ') || '–'}`).join('. ')}.</p><p class="small" id="tsnow" style="margin:6px 0 0"></p></div>` + vh(); }; }
AFTER.home = async () => {
  const c = curSlot(), got = []; for (const f of BGTS) { const R = await tsGet(f.id, c.day); if (R.who[c.sl]) got.push(f); }
  const e = $('#tsnow'); if (!e) return; if (typeof BGTS_ON !== 'undefined' && !BGTS_ON) { e.remove(); return; }
  const miss = BGTS.filter(f => !got.includes(f));
  e.innerHTML = `Bảng ghi thông số giờ ${c.sl}h: đã ghi ${got.length}/${BGTS.length} bảng${miss.length ? ', còn ' + miss.map(f => esc(f.sys.toLowerCase() + ' ' + (f.where === 'DCS' ? 'tại DCS' : 'tại chỗ'))).join('; ') : ''}. ${me.role === 'VHV' ? '<button class="mini" data-act="go" data-v="bgts">Ghi thông số</button>' : ''}`;
};

/* ---------- Đưa vào thanh menu ---------- */
NAV.VHV.splice(NAV.VHV.findIndex(n => n[0] === 'close') + 1, 0, ['bgts', 'Ghi thông số'], ['nkvh', 'Nhật ký vận hành']);
/* ---------- Chọn ngày đã chốt để nhập lại ---------- */
{ const vc2 = VIEW.close; VIEW.close = () => {
  const h = vc2(); if (me.role !== 'VHV') return h;
  const days = S.closes.filter(c => !c.old && c.day < S.openDay).map(c => c.day).sort(), first = days[0], last = addDay(S.openDay, -1);
  const redo = S.redoMap && Object.keys(S.redoMap).filter(d => d >= S.openDay).sort();
  const pend = redo && redo.length ? `<div class="msg warn">Đang nhập lại. Còn ${redo.length} ngày cần chốt lại: ${redo.map(fDay).join(', ')}. Số cũ đã điền sẵn, sửa ô cần sửa rồi chốt.</div>` : '';
  const pick = first ? `<div class="card noprint"><h2>Nhập lại ngày đã chốt</h2><p class="mut small">Chọn ngày cần nhập lại. Ngày đó và các ngày sau sẽ mở lại, chốt lại lần lượt từng ngày (số cũ được điền sẵn).</p><div class="row"><label>Ngày<input type="date" id="rodd" min="${first}" max="${last}" value="${last}"></label><button class="sec" data-act="reopenpick">Mở lại để nhập lại</button></div></div>` : '';
  return pend + h + pick;
}; }
ACT.reopenpick = () => {
  const day = $('#rodd').value; if (!day) return toast('Chọn ngày.');
  const n = actives().filter(e => e.type === 'close' && e.day >= day).length;
  ask({ title: 'Mở lại ngày ' + fDay(day) + '?', html: `<p>Ngày ${fDay(day)}${n > 1 ? ' và ' + (n - 1) + ' ngày sau đó' : ''} sẽ mở lại. Sau khi nhập lại phải chốt lại lần lượt ${n} ngày. Báo cáo cũ vẫn lưu để đối chiếu.</p>`, reason: 'Lý do nhập lại', okText: 'Mở lại', ok(w) { reopenFrom(me, day, w); store.del(draftKey(true)); go('close'); toast('Đã mở lại ngày ' + fDay(day) + '.'); } });
};
NAV.VHV.push(['lich', 'Lịch trực ca']);
NAV._.splice(1, 0, ['bgts', 'Thông số vận hành'], ['nkvh', 'Nhật ký vận hành']); NAV._.push(['lich', 'Lịch trực ca']);
NAV.QT.push(['lich', 'Lịch trực ca']);
for (const k in NAV) for (const n of NAV[k]) if (n[0] === 'log') n[1] = 'Nhật ký nhập xuất';
render();

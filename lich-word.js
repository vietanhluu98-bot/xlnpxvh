'use strict';
/* Cập nhật người trong các kíp từ file Word lịch trực tháng (.docx).
   Đọc bảng có hàng tiêu đề "Kíp A ... Kíp E", cột chức danh bên trái, mỗi ô là tên người của kíp đó. */

/* Đọc một tệp trong file zip (docx là file zip) bằng DecompressionStream sẵn có của trình duyệt */
async function zipEntry(buf, name) {
  const v = new DataView(buf), u8 = new Uint8Array(buf);
  let e = -1;
  for (let i = buf.byteLength - 22; i >= Math.max(0, buf.byteLength - 66000); i--) if (v.getUint32(i, true) === 0x06054b50) { e = i; break; }
  if (e < 0) throw new Error('File không phải định dạng Word .docx. Nếu là file .doc cũ, mở bằng Word rồi Lưu thành .docx.');
  let p = v.getUint32(e + 16, true);
  const n = v.getUint16(e + 10, true), td = new TextDecoder();
  for (let k = 0; k < n; k++) {
    const meth = v.getUint16(p + 10, true), csz = v.getUint32(p + 20, true), nl = v.getUint16(p + 28, true), xl = v.getUint16(p + 30, true), cl = v.getUint16(p + 32, true), off = v.getUint32(p + 42, true);
    const fn = td.decode(u8.subarray(p + 46, p + 46 + nl));
    if (fn === name) {
      const d0 = off + 30 + v.getUint16(off + 26, true) + v.getUint16(off + 28, true), raw = u8.subarray(d0, d0 + csz);
      if (meth === 0) return td.decode(raw);
      if (meth !== 8 || typeof DecompressionStream === 'undefined') throw new Error('Trình duyệt này không đọc được file Word. Dùng Chrome, Edge hoặc Cốc Cốc bản mới.');
      return await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();
    }
    p += 46 + nl + xl + cl;
  }
  throw new Error('File Word không có nội dung văn bản.');
}

const lwKey = s => String(s || '').normalize('NFC').toLowerCase().replace(/\s+/g, ' ').trim();
const lwAscii = s => lwKey(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');

/* Chức danh trong lịch → vai trò, khu vực trên web. Dòng không khớp thì chỉ đổi kíp cho người đã có tài khoản. */
function lwRole(t) {
  const s = lwAscii(t);
  if (/truong ca/.test(s)) return { role: 'TC' };
  if (/kip lo/.test(s) || /truong kip lo may/.test(s)) return { role: 'TKLM' };
  if (/kip dien/.test(s)) return { role: 'TK' };
  if (/xu ly nuoc|\bxln\b/.test(s)) return { role: 'VHV' };
  if (/tuan hoan|nha clo/.test(s)) return { role: 'VHK', area: 'TH' };
  if (/cpp|lo hoi phu|khi nen/.test(s)) return { role: 'VHK', area: 'CPP' };
  if (/thai xi|nh3|tro bay/.test(s)) return { role: 'VHK', area: 'XI' };
  return null;
}

/* Lấy tên người trong một ô: mỗi đoạn hoặc dấu phẩy là một người, bỏ ghi chú trong ngoặc như (DP) */
function lwNames(paras) {
  const out = [];
  for (const p of paras) for (let x of p.split(/[,;]|\s-\s/)) {
    x = x.replace(/\([^)]*\)/g, ' ').replace(/^[\s\d.)+\-–]+/, '').replace(/\s+/g, ' ').trim();
    if (x.split(' ').length >= 2 && x.split(' ').length <= 6 && /^[\p{L} ]+$/u.test(x) && !/^(kíp|ca|vhv|hv|trưởng)\b/i.test(x)) out.push(x);
  }
  return out;
}

/* Đọc docx → danh sách {kip, title, name} */
async function lwParse(file) {
  const xml = await zipEntry(await file.arrayBuffer(), 'word/document.xml');
  const doc = new DOMParser().parseFromString(xml, 'application/xml'), W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
  const kids = (el, tag) => [...el.childNodes].filter(c => c.localName === tag);
  const paras = tc => [...tc.getElementsByTagNameNS(W, 'p')].map(p => [...p.getElementsByTagNameNS(W, 't')].map(t => t.textContent).join('')).map(s => s.trim()).filter(Boolean);
  const rows = [];
  for (const tbl of doc.getElementsByTagNameNS(W, 'tbl')) {
    let cols = null, title = '';
    for (const tr of kids(tbl, 'tr')) {
      let c = 0; const cells = [];
      for (const tc of kids(tr, 'tc')) {
        const pr = kids(tc, 'tcPr')[0], gs = pr && kids(pr, 'gridSpan')[0], span = gs ? +gs.getAttributeNS(W, 'val') || +gs.getAttribute('w:val') || 1 : 1;
        cells.push({ c, span, p: paras(tc) }); c += span;
      }
      const head = {};
      for (const x of cells) { const m = /^kíp\s*([A-E])$/i.exec(x.p.join(' ').trim()); if (m) head[x.c] = m[1].toUpperCase(); }
      if (Object.keys(head).length >= 3) { cols = head; title = ''; continue; }
      if (!cols) continue;
      const first = Math.min(...Object.keys(cols).map(Number));
      const lab = cells.filter(x => x.c < first).map(x => x.p.join(' ')).filter(t => t && !/^\d+$/.test(t)).join(' ');
      if (lab) title = lab;
      for (const x of cells) {
        const k = Object.entries(cols).find(([cc]) => +cc >= x.c && +cc < x.c + x.span);
        if (k && title) for (const name of lwNames(x.p)) rows.push({ kip: k[1], title, name });
      }
    }
  }
  if (!rows.length) throw new Error('Không thấy bảng phân kíp trong file. Bảng cần có hàng tiêu đề "Kíp A, Kíp B, ... Kíp E" và cột chức danh.');
  return rows;
}

/* So với danh sách người dùng hiện có → các thay đổi sẽ làm */
function lwPlan(rows) {
  const used = new Set(), ch = [], add = [], seen = new Set();
  for (const r of rows) {
    const m = lwRole(r.title), key = lwKey(r.name) + '|' + (m ? m.role + (m.area || '') : r.title);
    if (seen.has(key)) continue; seen.add(key);
    const same = S.users.filter(u => lwKey(u.name) === lwKey(r.name) && !used.has(u.id));
    let u = m && (same.find(x => x.role === m.role && (!m.area || x.area === m.area)) || same.find(x => x.role === m.role)) || (same.length === 1 && (!m || ['VHV', 'VHK'].includes(same[0].role) === ['VHV', 'VHK'].includes(m.role)) ? same[0] : null);
    if (!u && same.length && !m) u = same[0];
    if (u) {
      used.add(u.id);
      const to = { kip: r.kip }; if (m && m.role !== u.role && ['VHV', 'VHK'].includes(u.role) && ['VHV', 'VHK'].includes(m.role)) to.role = m.role; if (m && m.area && m.area !== u.area) to.area = m.area;
      const d = Object.keys(to).filter(k => (u[k] || '') !== to[k]);
      if (d.length || !u.on) ch.push({ u, to, d, wake: !u.on });
    } else if (m) add.push({ name: r.name, kip: r.kip, role: m.role, area: m.area });
  }
  const roles = new Set(rows.map(r => lwRole(r.title)).filter(Boolean).map(m => m.role));
  const gone = S.users.filter(u => u.on && u.kip && roles.has(u.role) && !used.has(u.id));
  return { ch, add, gone, n: rows.length };
}

const lwWho = x => ROLE[x.role] + (x.area && KV_KHU[x.area] ? ', ' + KV_KHU[x.area].ten : '');
function lwShow(P, fname) {
  const li = a => a.length ? `<ul class="small">${a.join('')}</ul>` : '<p class="small mut">Không có.</p>';
  const html = `<p class="small">File <b>${esc(fname)}</b>: đọc được ${P.n} tên trong bảng phân kíp.</p>
  <h3>Đổi kíp, khu vực (${P.ch.length})</h3>${li(P.ch.map(c => `<li>${esc(c.u.name)}: ${c.d.includes('kip') ? `kíp ${esc(c.u.kip || '–')} → <b>${c.to.kip}</b>` : `kíp ${c.to.kip}`}${c.d.includes('role') || c.d.includes('area') ? `, ${esc(lwWho(c.u))} → <b>${esc(lwWho({ ...c.u, ...c.to }))}</b>` : ''}${c.wake ? ', <b>mở khóa lại</b>' : ''}</li>`))}
  <h3>Thêm tài khoản mới (${P.add.length})</h3>${li(P.add.map(a => `<li>${esc(a.name)}, ${esc(lwWho(a))}, kíp <b>${a.kip}</b>, đăng nhập <code>${esc(makeLogin(a.name, S.users.map(u => u.login)))}</code></li>`))}
  <h3>Có tài khoản nhưng không có trong lịch mới (${P.gone.length})</h3>${li(P.gone.map(u => `<li>${esc(u.name)}, ${esc(lwWho(u))}, kíp ${esc(u.kip)}</li>`))}
  ${P.gone.length ? '<label class="row small" style="gap:8px"><input type="checkbox" id="lwlock" style="width:auto;margin:0"> Khóa tài khoản những người này (mở lại được bất cứ lúc nào)</label>' : ''}
  <p class="small mut">Tên được so theo đúng họ tên trên web. Người đổi tên, viết khác dấu sẽ hiện là người mới; kiểm tra trước khi bấm Cập nhật.</p>`;
  ask({ title: 'Cập nhật kíp theo lịch trực', html, okText: 'Cập nhật', ok() {
    const lock = !!($('#lwlock') && $('#lwlock').checked); let made = [];
    mutate(() => {
      qt();
      const byId = id => S.users.find(u => u.id === id);
      for (const c of P.ch) { const u = byId(c.u.id); if (!u) continue; Object.assign(u, c.to); if (c.wake) u.on = true; }
      for (const a of P.add) { const x = { id: 'u' + Date.now() + Math.random().toString(36).slice(2, 6), name: a.name, role: a.role, kip: a.kip, login: makeLogin(a.name, S.users.map(u => u.login)), on: true, must: true }; if (a.area) x.area = a.area; setPw(x, DEF_PW); S.users.push(x); made.push(x); }
      if (lock) for (const g of P.gone) { const u = byId(g.id); if (u) u.on = false; }
      log(me, 'Cập nhật kíp từ file Word', `${fname}: đổi ${P.ch.length}, thêm ${made.length}${lock ? ', khóa ' + P.gone.length : ''}`);
    });
    toast(`Đã cập nhật: đổi ${P.ch.length} người, thêm ${made.length} tài khoản${lock ? ', khóa ' + P.gone.length : ''}.`); render();
  } });
}

document.addEventListener('change', ev => {
  const i = ev.target; if (i.id !== 'lwf' || !i.files[0]) return;
  const f = i.files[0]; i.value = '';
  lwParse(f).then(rows => lwShow(lwPlan(rows), f.name)).catch(e => toast(e.message || 'Không đọc được file.'));
});

const lwCard = () => `<div class="card noprint"><h2>Cập nhật người các kíp từ file Word</h2><p class="small">Khi có lịch trực tháng mới, chọn file Word (.docx) của lịch. Trang tự đọc bảng phân kíp (hàng tiêu đề Kíp A đến Kíp E, cột chức danh), so với danh sách hiện có rồi cho xem trước: ai đổi kíp, ai là người mới, ai không còn trong lịch. Bấm Cập nhật thì mới lưu.</p><label class="row" style="gap:10px">Chọn file lịch trực<input type="file" id="lwf" accept=".docx" style="width:auto;margin:0"></label><p class="small mut">Chức danh được nhận: Trưởng ca, Trưởng kíp điện, Trưởng kíp lò máy, VHV Xử lý nước, VHV Trạm tuần hoàn/nhà Clo, VHV CPP/khí nén/Lò hơi phụ, VHV Thải xỉ/NH3. File .doc cũ thì mở bằng Word, Lưu thành .docx trước. Đổi từng người thì sửa ở bảng Người dùng trang Quản trị.</p></div>`;
{ const va = VIEW.admin; VIEW.admin = () => { const h = va(); const i = h.indexOf('<div class="card"><h2>Bắt đầu với số liệu'); return i < 0 ? h + lwCard() : h.slice(0, i) + lwCard() + h.slice(i); }; }
{ const vl = VIEW.lich; VIEW.lich = () => vl() + (me.role === 'QT' ? lwCard() : ''); }

/* Sổ hóa chất các khu vực lò máy (nước lò S1/S2, nhà Clo, LHP, CPP, NH3, nước hồi bãi xỉ) và kho tổng lò máy.
   Mỗi ô nhập ứng đúng một ô nền vàng ở sheet ngày của file báo cáo (dòng 75 trở xuống).
   Số đầu ngày = số cuối ngày hôm trước; ngày đầu tiên (hôm trước chưa có số) thì nhập tay.
   Lưu ở S.kv[ngày] = { c: { ô: giá trị }, m: { mục: { by, at } } }. */
'use strict';

/* ---------- Khu vực và người phụ trách (theo Phụ lục 1, lịch tháng 12/2026 của PXVH) ---------- */
const KV_KHU = {
  TH: { ten: 'Trạm tuần hoàn, nhà Clo', muc: ['CLO'] },
  CPP: { ten: 'CPP, lò hơi phụ, nước lò', muc: ['S1', 'S2', 'LHP', 'CPP'] },
  XI: { ten: 'Thải xỉ, NH3, nước hồi bãi xỉ', muc: ['NH3', 'HX'] }
};

/* ---------- Cách tính từng loại bồn ---------- */
const kvCyl = (D, per) => h => Math.PI * D * D / 4 * per * h;            // bồn đứng: D (m), per = lít/(m².đơn vị mức)
const kvHz = (Vtk, R) => h => { const x = Math.min(Math.max(h / 1000, 0), 2 * R); return Vtk / (Math.PI * R * R) * (R * R * Math.acos((R - x) / R) - (R - x) * Math.sqrt(2 * R * x - x * x)); }; // bồn nằm, theo dung tích thiết kế
const kvLin = k => h => k * h;
const N0 = v => (v == null || v === '' || isNaN(v)) ? 0 : Number(v);
const kvDiv = (a, b) => (b ? a / b : null);

/* Loại dòng: in = ô nhập [cột, nhãn, txt?]; st = ô đầu ngày [cột, lấy từ cột của hôm trước, nhãn]; cmp = ô tính */
const KV_T = {
  lvl: { // mức bổ sung tính theo mức (cm hoặc mm)
    st: [['E', 'G', 'Mức đầu ngày']], in: [['G', 'Mức cuối ngày'], ['I', 'Mức bổ sung']],
    cmp: { K: (g, G, R) => R.v(N0(g('E')) + N0(g('I')) - N0(g('G'))), M: (g, G, R) => R.v(N0(g('G'))) },
    out: R => [['K', 'Lượng sử dụng', R.u], ['M', 'Tồn trữ', R.u]], dv: R => R.dv
  },
  qty: { // bổ sung ghi theo lượng nhập (m³)
    st: [['E', 'G', 'Mức đầu ngày']], in: [['G', 'Mức cuối ngày'], ['I', 'Lượng nhập (m³)']],
    cmp: { K: (g, G, R) => R.v(N0(g('E'))) - R.v(N0(g('G'))) + N0(g('I')), M: (g, G, R) => R.v(N0(g('G'))) },
    out: R => [['K', 'Lượng sử dụng', 'm³'], ['M', 'Tồn trữ', 'm³']], dv: () => 'mm'
  },
  can: { // đếm theo can 25 kg
    st: [['E', 'G', 'Số can đầu ngày']], in: [['G', 'Số can cuối ngày'], ['I', 'Số can nhập']],
    cmp: { K: g => (N0(g('E')) + N0(g('I')) - N0(g('G'))) * 25, M: g => N0(g('G')) * 25 },
    out: () => [['K', 'Lượng sử dụng', 'kg'], ['M', 'Tồn trữ', 'kg']], dv: () => 'can'
  },
  nh3b: { // bồn NH3: mức và lượng nhập, lượng dùng theo công tơ
    st: [['E', 'G', 'Mức đầu ngày']], in: [['G', 'Mức cuối ngày'], ['I', 'Lượng nhập']], cmp: {}, out: () => [], dv: () => ''
  },
  nh3t: { // tổng NH3: tồn = tồn đầu + nhập − dùng theo công tơ
    st: [['E', 'M', 'Tồn đầu ngày']], in: [],
    cmp: { I: (g, G) => N0(G('I126')) + N0(G('I127')), K: (g, G) => G('K123'), M: g => N0(g('E')) + N0(g('I')) - N0(g('K')) },
    out: () => [['I', 'Nhập trong ngày', ''], ['K', 'Sử dụng (công tơ)', ''], ['M', 'Tồn cuối ngày', '']], dv: () => ''
  },
  met: { // công tơ NH3 S1, S2
    st: [['C', 'E', 'Công tơ S1 đầu ngày'], ['G', 'I', 'Công tơ S2 đầu ngày']], in: [['E', 'Công tơ S1 cuối ngày'], ['I', 'Công tơ S2 cuối ngày'], ['M', 'Ghi chú', 1]],
    cmp: { K: g => (g('E') == null || g('I') == null) ? null : (N0(g('E')) - N0(g('C'))) + (N0(g('I')) - N0(g('G'))) },
    out: () => [['K', 'NH3 sử dụng (S1 + S2)', '']], dv: () => ''
  },
  phi: { // HCl nước hồi bãi xỉ đựng trong phi 1.000 L
    st: [['E', 'F', 'Số phi đầu ngày']], in: [['F', 'Số phi cuối ngày'], ['G', 'Số phi nhập về']],
    cmp: { I: g => N0(g('E')) + N0(g('G')) - N0(g('F')), K: g => N0(g('F')) * 1000, M: (g, G) => N0(g('K')) + N0(G('M133')) },
    out: () => [['I', 'Số phi đã dùng', 'phi'], ['K', 'Tồn trong phi', 'lít'], ['M', 'Tổng tồn HCl bồn + phi', 'lít']], dv: () => 'phi'
  },
  kho: { // kho tổng lò máy
    st: [['E', 'M', 'Tồn đầu ngày']], in: [['G', 'Nhập kho'], ['I', 'Xuất cấp'], ['K', 'Nơi nhận, ghi chú', 1]],
    cmp: { M: g => N0(g('E')) + N0(g('G')) - N0(g('I')) },
    out: R => [['M', 'Tồn cuối ngày', R.dv]], dv: R => R.dv
  },
  ops: { st: [], in: [], cmp: {}, out: () => [], dv: () => '' }
};
const kvOps = (st, inn, cmp, out) => ({ st, in: inn, cmp, out: () => out, dv: () => '' });
const Lcm = D => kvCyl(D, 10), Lmm = D => kvCyl(D, 1), M3mm = D => kvCyl(D, 1 / 1000);

/* ---------- Danh mục, đúng thứ tự và số dòng ở sheet ngày ---------- */
const KV_MUC = {
  S1: { ten: 'Nước lò tổ máy S1', rows: [
    { r: 79, ten: 'Vận hành', t: kvOps([['I', 'K', 'Chai oxy đầu ngày (khả dụng/tổng)', 1]], [['C', 'Sản lượng điện (MWh)'], ['K', 'Chai oxy cuối ngày (khả dụng/tổng)', 1], ['M', 'Số chai oxy thay thế']],
      { E: (g, G) => kvDiv(N0(G('K82')), N0(g('C'))), G: (g, G) => kvDiv(N0(G('K83')), N0(g('C'))) }, [['E', 'Tiêu hao NH4OH', 'L/MWh'], ['G', 'Tiêu hao Carbohydrazide', 'L/MWh']]) },
    { r: 82, cap: 3500, ten: 'NH4OH, bồn 3,5 m³ (0–175 cm)', t: 'lvl', dv: 'cm', u: 'lít', v: Lcm(1.65) },
    { r: 83, cap: 1600, ten: 'Carbohydrazide nước lò, bồn 1,6 m³ (0–175 cm)', t: 'lvl', dv: 'cm', u: 'lít', v: Lcm(1.15) },
    { r: 84, ten: 'Carbohydrazide 10% nước kín, can 25 kg', t: 'can' }] },
  S2: { ten: 'Nước lò tổ máy S2', rows: [
    { r: 88, ten: 'Vận hành', t: kvOps([['I', 'K', 'Chai oxy đầu ngày (khả dụng/tổng)', 1]], [['C', 'Sản lượng điện (MWh)'], ['K', 'Chai oxy cuối ngày (khả dụng/tổng)', 1], ['M', 'Số chai oxy thay thế']],
      { E: (g, G) => kvDiv(N0(G('K91')), N0(g('C'))), G: (g, G) => kvDiv(N0(G('K92')), N0(g('C'))) }, [['E', 'Tiêu hao NH4OH', 'L/MWh'], ['G', 'Tiêu hao Carbohydrazide', 'L/MWh']]) },
    { r: 91, cap: 3500, ten: 'NH4OH, bồn 3,5 m³ (0–175 cm)', t: 'lvl', dv: 'cm', u: 'lít', v: Lcm(1.65) },
    { r: 92, cap: 1600, ten: 'Carbohydrazide nước lò, bồn 1,6 m³ (0–175 cm)', t: 'lvl', dv: 'cm', u: 'lít', v: Lcm(1.15) },
    { r: 93, ten: 'Carbohydrazide 10% nước kín, can 25 kg', t: 'can' }] },
  CLO: { ten: 'Nhà Clo', rows: [
    { r: 97, ten: 'NaOH, bồn 6.000 L (0–2.760 mm, tính theo 6.000 L thiết kế)', cap: 6000, t: 'lvl', dv: 'mm', u: 'lít', v: kvLin(6000 / 2760) }] },
  LHP: { ten: 'Lò hơi phụ (LHP)', rows: [
    { r: 101, ten: 'Vận hành', t: kvOps([], [['C', 'Thời gian chạy lò (h)'], ['E', 'Lưu lượng dầu trung bình (tấn/h)']],
      { G: g => N0(g('C')) * N0(g('E')), I: (g, G) => kvDiv(N0(G('K104')), g('G')), K: (g, G) => kvDiv(N0(G('K105')), g('G')), M: (g, G) => kvDiv(N0(G('K106')), g('G')) },
      [['G', 'Lượng dầu', 'tấn'], ['I', 'Tiêu hao pH Dosing', 'L/tấn dầu'], ['K', 'Tiêu hao LP Dosing', 'L/tấn dầu'], ['M', 'Tiêu hao HP Dosing', 'L/tấn dầu']]) },
    { r: 104, ten: 'pH Dosing (NH4OH), bồn 0,3 m³ (0–900 mm)', cap: 300, t: 'lvl', dv: 'mm', u: 'lít', v: Lmm(0.65) },
    { r: 105, ten: 'LP Dosing (Carbohydrazide), bồn 0,3 m³ (0–900 mm)', cap: 300, t: 'lvl', dv: 'mm', u: 'lít', v: Lmm(0.65) },
    { r: 106, ten: 'HP Dosing (Na₃PO₄), bồn 0,3 m³ (0–900 mm)', cap: 300, t: 'lvl', dv: 'mm', u: 'lít', v: Lmm(0.65) }] },
  CPP: { ten: 'Hoàn nguyên CPP', rows: [
    { r: 110, ten: 'Vận hành', t: kvOps([], [['M', 'Ghi chú', 1]],
      { C: (g, G) => N0(G('C79')) + N0(G('C88')), E: (g, G) => kvDiv((N0(G('K113')) + N0(G('K114'))) * 1000, g('C')), G: (g, G) => kvDiv((N0(G('K115')) + N0(G('K116'))) * 1000, g('C')), I: (g, G) => kvDiv(N0(G('K117')) * 1000, g('C')), K: (g, G) => kvDiv(N0(G('K118')) * 1000, g('C')) },
      [['C', 'Sản lượng điện S1 + S2', 'MWh'], ['E', 'Tiêu hao HCl', 'L/MWh'], ['G', 'Tiêu hao NaOH', 'L/MWh'], ['I', 'Tiêu hao H3PO4', 'L/MWh'], ['K', 'Tiêu hao Phosphate', 'L/MWh']]) },
    { r: 113, ten: 'HCl, bồn chứa 55 m³ (nằm Ø3,2 × 6,0 m)', cap: 55, t: 'qty', v: kvHz(55, 1.6) },
    { r: 114, ten: 'HCl, bồn định lượng 3,9 m³ (Ø1,8 m)', cap: 3.9, t: 'qty', v: M3mm(1.8) },
    { r: 115, ten: 'NaOH, bồn chứa 20 m³ (nằm Ø2,4 × 5,0 m)', cap: 20, t: 'qty', v: kvHz(20, 1.2) },
    { r: 116, ten: 'NaOH, bồn định lượng 3,08 m³ (Ø1,6 m)', cap: 3.08, t: 'qty', v: M3mm(1.6) },
    { r: 117, ten: 'H3PO4, bồn 2 m³ (Ø1,4 m)', cap: 2, t: 'qty', v: M3mm(1.4) },
    { r: 118, ten: 'Ammonium phosphate (phân bón), bồn 15 m³ (Ø2,5 m)', cap: 15, t: 'qty', v: M3mm(2.5) }] },
  NH3: { ten: 'Hệ thống SCR, NH3', rows: [
    { r: 123, ten: 'Công tơ NH3', t: 'met' },
    { r: 126, ten: 'NH3, bồn số 1 (50 m³)', t: 'nh3b' },
    { r: 127, ten: 'NH3, bồn số 2 (50 m³)', t: 'nh3b' },
    { r: 128, ten: 'Tổng NH3', t: 'nh3t' }] },
  HX: { ten: 'Nước hồi bãi xỉ', rows: [
    { r: 131, ten: 'HCl trong phi (1 phi = 1.000 L)', t: 'phi' },
    { r: 133, ten: 'HCl, bồn 1 m³ (0–900 mm)', cap: 1000, t: 'lvl', dv: 'mm', u: 'lít', v: kvLin(1000 / 900) }] },
  KHO: { ten: 'Kho tổng hóa chất lò máy', rows: [
    ['Hóa chất CO₂ chữa cháy (lỏng, ≥ 99,5%)', 'tấn'], ['Nitơ cho phòng mòn và thông thổi (chai 46,7 L)', 'chai'], ['Nitơ thông thổi hệ thống NH3 (chai 40,2 L)', 'chai'],
    ['Nitơ thông thổi hệ thống châm Clo (chai 40,5 L)', 'chai'], ['CO₂ thông thổi (chai 46,7 L)', 'chai'], ['Clo hóa lỏng (≥ 99,5%)', 'kg'], ['NaOH 20%', 'kg'], ['NaOH 48%', 'kg'],
    ['NH4OH 19%', 'lít'], ['Carbohydrazide (10–15%)', 'kg'], ['O₂ (bình 40 L, 120 bar)', 'chai'], ['Axit phosphoric H₃PO₄ 85%', 'kg'], ['Tri-Sodium Phosphate Na₃PO₄ 98% (rắn)', 'kg'],
    ['Axit oxalic C₂H₂O₄.2H₂O ≥ 99%', 'kg'], ['Ca(ClO)₂ 65–70%', 'kg'], ['KOH 30%', 'kg'], ['Axit boric H₃BO₃ 99,5%', 'lọ'], ['HCl 30% (trạm nước hồi bãi thải xỉ)', 'kg']
  ].map(([ten, dv], i) => ({ r: 137 + i, ten, dv, t: 'kho' })) }
};
const KV_ROW = {}; for (const m in KV_MUC) for (const R of KV_MUC[m].rows) { R.m = m; R.T = typeof R.t === 'string' ? KV_T[R.t] : R.t; KV_ROW[R.r] = R; }
const KV_ORDER = ['S1', 'S2', 'CLO', 'LHP', 'CPP', 'NH3', 'HX', 'KHO'];

/* ---------- Quyền xem và nhập ---------- */
const KV_QL = ['TC', 'TKLM', 'LD', 'QT']; // xem toàn bộ hóa chất lò máy; trưởng kíp điện và KTV điện chỉ xem phần xử lý nước
const kvMine = u => u && u.role === 'VHK' ? ((KV_KHU[u.area] || {}).muc || []) : [];
function kvCanSee(m, u = me) { if (!u) return false; if (KV_QL.includes(u.role)) return true; return m === 'KHO' ? u.role === 'VHK' : kvMine(u).includes(m); }
function kvCanEdit(m, u = me) { if (!u) return false; if (u.role === 'QT') return true; if (m === 'KHO') return u.role === 'VHK' || u.role === 'TC'; return kvMine(u).includes(m); }
const kvSeen = () => KV_ORDER.filter(m => kvCanSee(m));

/* ---------- Đọc số ---------- */
const kvRec = d => (S.kv || {})[d];
const kvDone = (d, m) => !!(kvRec(d) && kvRec(d).m && kvRec(d).m[m]);
function kvGet(day, a1, dep = 0) {
  const col = a1[0], row = +a1.slice(1), R = KV_ROW[row], rec = kvRec(day), c = (rec && rec.c) || {};
  if (!R || dep > 800) return c[a1] ?? null;
  const st = R.T.st.find(s => s[0] === col);
  if (st) { const p = addDay(day, -1); return kvDone(p, R.m) ? kvGet(p, st[1] + row, dep + 1) : (c[a1] ?? null); }
  const f = R.T.cmp[col];
  if (f) return f(x => kvGet(day, x + row, dep + 1), y => kvGet(day, y, dep + 1), R);
  return c[a1] ?? null;
}
const kvFmt = v => v == null || v === '' ? '–' : typeof v === 'string' ? esc(v) : fNum(v, Math.abs(v) >= 100 ? 1 : Math.abs(v) >= 10 ? 2 : 3);

/* ---------- Trang ---------- */
let KVD = '';
const kvToday = () => dayOf(now());
VIEW.kv = arg => {
  const ms = kvSeen(); if (!ms.length) return '<h1>Số liệu ngày hóa chất lò máy</h1><p class="mut">Tài khoản này không phụ trách khu vực nào.</p>';
  const m = ms.includes(arg) ? arg : ms[0], day = KVD || kvToday(), M = KV_MUC[m], ed = kvCanEdit(m), done = kvRec(day) && kvRec(day).m && kvRec(day).m[m], prevOk = kvDone(addDay(day, -1), m);
  const box = (a1, lab, txt, on) => { const v = (kvRec(day) || { c: {} }).c[a1]; return `<label class="kvf">${esc(lab)}<input data-kv="${a1}" ${txt ? 'data-txt="1"' : 'inputmode="decimal"'} autocomplete="off" value="${v == null ? '' : esc(typeof v === 'number' ? String(v).replace('.', ',') : v)}"${on ? '' : ' disabled'}></label>`; };
  const ro = (a1, lab, u) => `<div class="kvo"><span>${esc(lab)}</span><b>${kvFmt(kvGet(day, a1))}${u ? ' <small>' + esc(u) + '</small>' : ''}</b></div>`;
  const rowHtml = R => {
    const T = R.T, dv = T.dv(R), du = dv ? ` (${dv})` : '';
    const st = T.st.map(([c, , lab, txt]) => prevOk ? ro(c + R.r, lab + du, '') : box(c + R.r, lab + du + ', nhập tay ngày đầu', txt, ed)).join('');
    const inn = T.in.map(([c, lab, txt]) => box(c + R.r, lab + (txt || /\(/.test(lab) ? '' : du), txt, ed)).join('');
    const out = T.out(R).map(([c, lab, u]) => ro(c + R.r, lab, u)).join('');
    return `<section class="pn kvr"><h2>${esc(R.ten)} <small class="mut">dòng ${R.r}</small></h2><div class="bd kvg">${st}${inn}${out}</div></section>`;
  };
  return `<h1>Số liệu ngày hóa chất lò máy</h1>
  <div class="tabs" role="tablist">${ms.map(x => `<button data-act="go" data-v="kv:${x}"${x === m ? ' aria-current="page"' : ''}>${esc(KV_MUC[x].ten)}${kvDone(day, x) ? ' ✓' : ''}</button>`).join('')}</div>
  <div class="row" style="align-items:end;gap:12px;flex-wrap:wrap"><label>Ngày (00h01 – 24h00)<input type="date" id="kvd" value="${day}" max="${kvToday()}"></label>
  <p class="small mut" style="margin:0">${done ? `Đã lưu bởi ${esc(done.by)} lúc ${fTime(done.at)}.` : 'Chưa lưu số ngày này.'} ${ed ? 'Ô nền vàng là ô nhập, giống ô vàng trên Sheet; số đầu ngày tự lấy từ cuối ngày hôm trước.' : 'Chỉ xem, khu vực này do vận hành viên phụ trách nhập.'}</p></div>
  <div class="kvl">${M.rows.map(rowHtml).join('')}</div>
  ${ed ? `<div class="row" style="margin-top:14px"><button data-act="kvsave" data-v="${m}">Lưu số liệu ${esc(M.ten)}, ngày ${fDay(day)}</button></div>` : ''}
  <p class="small mut">Số đã lưu được ghi về file Google Sheet báo cáo, sheet ngày ${day.slice(8)}, đúng các ô nền vàng.</p>`;
};
ACT.kvsave = b => {
  const m = b.dataset.v, day = KVD || kvToday(); if (!kvCanEdit(m)) throw new Error('Tài khoản này không được nhập khu vực này.');
  if (day > kvToday()) throw new Error('Không nhập trước cho ngày chưa tới.');
  const got = {}; let bad = '';
  document.querySelectorAll('[data-kv]').forEach(i => {
    if (i.disabled) return; const a1 = i.dataset.kv, s = i.value.trim();
    if (i.dataset.txt) { got[a1] = s || null; return; }
    const v = readNum(s, true); if (v == null) { got[a1] = null; return; }
    if (isNaN(v)) { i.setAttribute('aria-invalid', 'true'); bad = bad || i.closest('label').firstChild.textContent; return; }
    i.removeAttribute('aria-invalid'); got[a1] = v;
  });
  if (bad) throw new Error('Số chưa đúng ở ô: ' + bad + '. Dùng dấu phẩy cho phần thập phân, ví dụ 12,5.');
  mutate(() => {
    S.kv = S.kv || {}; const r = S.kv[day] = S.kv[day] || { c: {}, m: {} };
    for (const a1 in got) { if (got[a1] == null) delete r.c[a1]; else r.c[a1] = got[a1]; }
    r.m[m] = { by: me.name, at: now() }; log(me, 'Lưu sổ hóa chất lò máy', KV_MUC[m].ten + ', ngày ' + fDay(day));
  });
  toast('Đã lưu ' + KV_MUC[m].ten + ' ngày ' + fDay(day) + '.'); render();
};
document.addEventListener('change', e => { if (e.target.id === 'kvd' && e.target.value) { KVD = e.target.value > kvToday() ? kvToday() : e.target.value; render(); } });
{ const st = document.createElement('style'); st.textContent = '.kvl{display:grid;gap:12px}.kvg{display:flex;flex-wrap:wrap;gap:10px 16px;align-items:end}.kvf{width:190px}.kvf input{background:#fffbd6}.kvf input:disabled{background:#f3f4f6}.kvo{min-width:150px;display:flex;flex-direction:column;font-size:13px;color:var(--mut)}.kvo b{font-size:16px;color:var(--title);padding:6px 0}.kvr h2 small{font-weight:400;font-size:12px}'; document.head.appendChild(st); st.textContent += '.lmsw{margin-right:6px;white-space:nowrap}'; }

/* ===================== Trang web Lò máy (cùng khung với trang XLN) ===================== */
const LM_VIEWS = ['lmhome', 'kv', 'lmtank', 'lmkho', 'lmrep', 'lmmon', 'lmtrend'];
const LM_XEM = ['TC', 'LD', 'QT']; // được chuyển qua lại giữa XLN và Lò máy
const lmMode = { get: () => { try { return sessionStorage.getItem('xln_mode'); } catch (e) { return null; } }, set: v => { try { sessionStorage.setItem('xln_mode', v); } catch (e) { } } };
function lmOn() { return !!me && (me.role === 'VHK' || me.role === 'TKLM' || (LM_XEM.includes(me.role) && lmMode.get() === 'lm')); }
function lmMenu(r) {
  const V = r === 'VHK', set = [['lich', 'Lịch trực ca']];
  return [['lmhome', 'Trang chủ', 'home'], ['kv', V ? 'Nhập số liệu ngày' : 'Sổ số liệu ngày', 'edit'], ['lmtank', 'Quản lý bồn hóa chất', 'tank'], ['lmkho', 'Kho tổng lò máy', 'scale'],
    ['Báo cáo', 'chart', [['lmrep', 'Báo cáo ngày'], ['lmmon', 'Báo cáo tháng'], ['lmtrend', 'Xu hướng tiêu hao']]], ['lich', 'Lịch trực ca', 'cal'], ['help', 'Hướng dẫn sử dụng', 'help']];
}
/* Nhóm người hiện ở lịch trực: phần Lò máy hay phần XLN */
function lmGroups() {
  const r = x => u => u.role === x;
  return lmOn() ? [['Trưởng ca', r('TC')], ['Trưởng kíp lò máy', r('TKLM')], ...[['TH', 'VHV Trạm tuần hoàn, nhà Clo'], ['CPP', 'VHV CPP, lò hơi phụ'], ['XI', 'VHV Thải xỉ, NH3']].map(([a, n]) => [n, u => u.role === 'VHK' && u.area === a])]
    : [['Trưởng ca', r('TC')], ['Trưởng kíp điện', r('TK')], ['VHV Xử lý nước', r('VHV')]];
}
ACT.lmmode = () => { const on = lmOn(); lmMode.set(on ? 'xln' : 'lm'); go(on ? 'home' : 'lmhome'); };
const LM_KHU = { S1: 'Nước lò S1', S2: 'Nước lò S2', CLO: 'Nhà Clo', LHP: 'Lò hơi phụ', CPP: 'Hoàn nguyên CPP', NH3: 'SCR NH3', HX: 'Nước hồi bãi xỉ', KHO: 'Kho tổng' };

/* Các hạng mục có số nhập, dùng, tồn (để làm báo cáo, xu hướng) */
const lmU = R => ({ lvl: R.u, qty: 'm³', can: 'kg', nh3t: 'theo công tơ', phi: 'lít', kho: R.dv })[R.t] || '';
const LM_ITEMS = KV_ORDER.flatMap(m => KV_MUC[m].rows.filter(R => ['lvl', 'qty', 'can', 'nh3t', 'phi', 'kho'].includes(R.t) && R.r !== 133));
const lmName = R => R.t === 'nh3t' ? 'NH3 (2 bồn 50 m³)' : R.t === 'phi' ? 'HCl nước hồi bãi xỉ (bồn 1 m³ + phi)' : R.ten.replace(/, bồn (chứa|định lượng).*$/, ' $1').replace(/, (bồn|can).*$/, '').replace(/ \(.*$/, '') + (R.m === 'S1' || R.m === 'S2' ? ' ' + R.m : '');
function lmLine(d, R) { // { dau, cuoi, nhap, dung, ton } của một hạng mục trong một ngày đã lưu
  if (!kvDone(d, R.m)) return null;
  const g = c => kvGet(d, c + R.r), n = v => v == null ? null : Number(v);
  switch (R.t) {
    case 'lvl': return { dau: n(g('E')), cuoi: n(g('G')), nhap: g('I') ? R.v(N0(g('I'))) : 0, dung: g('K'), ton: g('M') };
    case 'qty': return { dau: n(g('E')), cuoi: n(g('G')), nhap: N0(g('I')), dung: g('K'), ton: g('M') };
    case 'can': return { dau: n(g('E')), cuoi: n(g('G')), nhap: N0(g('I')) * 25, dung: g('K'), ton: g('M') };
    case 'nh3b': return { dau: n(g('E')), cuoi: n(g('G')), nhap: N0(g('I')), dung: null, ton: null };
    case 'nh3t': return { dau: g('E'), cuoi: null, nhap: g('I'), dung: g('K'), ton: g('M') };
    case 'phi': return { dau: n(g('E')), cuoi: n(g('F')), nhap: N0(g('G')) * 1000, dung: kvGet(d, 'K133'), ton: g('M') };
    case 'kho': return { dau: g('E'), cuoi: null, nhap: N0(g('G')), dung: N0(g('I')), ton: g('M'), note: g('K') };
  }
  return null;
}
/* Ngày gần nhất (đến hôm nay) mà mục đã lưu */
function lmLastDay(m, upto) { let d = upto || kvToday(); for (let i = 0; i < 400; i++, d = addDay(d, -1)) if (kvDone(d, m)) return d; return null; }
function lmNow(R) { const d = lmLastDay(R.m); return d ? { d, ...lmLine(d, R) } : null; }
const lmQ = (v, u) => v == null || v === '' ? '–' : fNum(Number(v), Math.abs(v) >= 100 ? 0 : Math.abs(v) >= 10 ? 1 : 2) + (u ? ' ' + u : '');
const lmTanks = () => KV_ORDER.flatMap(m => KV_MUC[m].rows.filter(R => R.cap));
const lmPct = R => { const x = lmNow(R); if (!x || x.ton == null) return null; return Math.max(0, x.ton / R.cap * 100); };
const lmCls = p => p == null ? '' : p < 20 ? 'b' : p < 35 ? 'w' : '';

function lmAlerts() {
  const a = [], t = kvToday(), y = addDay(t, -1);
  for (const R of lmTanks()) { const p = lmPct(R); if (p != null && p < 35) a.push([p < 20 ? 'bad' : 'warn', 'warn', `${KV_MUC[R.m].ten}: ${R.ten.split(',')[0]} còn ${fNum(p, 0)}% bồn.`, fDay(lmLastDay(R.m)).slice(0, 5), 'lmtank']); }
  for (const R of LM_ITEMS.filter(R => R.t === 'kho')) { const x = lmNow(R); if (x && x.ton < 0) a.push(['bad', 'warn', `Kho tổng: ${R.ten} tồn âm (${lmQ(x.ton, R.dv)}).`, fDay(x.d).slice(0, 5), 'lmkho']); }
  for (const m of KV_ORDER) if (!kvDone(y, m) && kvCanSee(m)) a.push(['warn', 'info', `${KV_MUC[m].ten}: chưa có số ngày ${fDay(y)}.`, 'Hôm qua', 'kv:' + m]);
  return a.slice(0, 7);
}
function lmTasks() {
  const t = kvToday(), a = [];
  for (const m of KV_ORDER.filter(m => kvCanEdit(m) && me.role !== 'QT')) { const ok = kvDone(t, m); a.push([`Nhập số ${KV_MUC[m].ten.toLowerCase().replace('nh3', 'NH3').replace('scr', 'SCR').replace('lhp', 'LHP').replace('cpp', 'CPP').replace(/s([12])$/, 'S$1')} ngày ${fDay(t).slice(0, 5)}`, 'kv:' + m, ok, ok ? 'Đã lưu' : 'Trước 24:00', ok ? 'ok' : 'warn']); }
  if (!a.length) for (const m of KV_ORDER) { const ok = kvDone(addDay(t, -1), m); a.push([`Xem số ${KV_MUC[m].ten.toLowerCase()} ngày ${fDay(addDay(t, -1)).slice(0, 5)}`, 'lmrep', ok, ok ? 'Đã có số' : 'Chưa nhập', ok ? 'ok' : 'bad']); }
  return a;
}

VIEW.lmhome = () => {
  const t = kvToday(), s = shiftAt(now()), V = me.role === 'VHK';
  const done = KV_ORDER.filter(m => kvDone(t, m)).length, tanks = lmTanks(), al = lmAlerts(), tk = lmTasks();
  const nIn = LM_ITEMS.filter(R => { const x = lmLine(t, R); return x && x.nhap > 0; }).length;
  const mwh = kvDone(t, 'S1') || kvDone(t, 'S2') ? N0(kvGet(t, 'C79')) + N0(kvGet(t, 'C88')) : null, nh3 = kvDone(t, 'NH3') ? kvGet(t, 'K123') : null;
  const tankRows = tanks.map((R, i) => { const x = lmNow(R), p = lmPct(R); return `<tr><td class="hm">${i + 1}</td><td>${esc(R.ten.split(',')[0])}<br><span class="small mut">${LM_KHU[R.m]}</span></td><td class="n">${x ? lmQ(x.ton, lmU(R)) : '–'}</td><td class="n">${lmQ(R.cap, lmU(R))}</td><td><div class="fl"><div><i class="${lmCls(p)}" style="width:${Math.min(100, p || 0)}%"></i></div><span>${p == null ? '–' : fNum(p, 0) + '%'}</span></div></td></tr>`; }).join('');
  const kipNames = (role, area) => S.users.filter(u => u.on && u.kip === s.kip && u.role === role && (!area || u.area === area)).map(u => esc(u.name)).join(', ') || '–';
  const qk = [['kv', V ? 'Nhập số liệu ngày' : 'Sổ số liệu ngày', 'edit'], ['lmtank', 'Quản lý bồn', 'tank'], ['lmkho', 'Kho tổng lò máy', 'scale'], ['lmrep', 'Báo cáo ngày', 'doc'], ['lmmon', 'Báo cáo tháng', 'chart'], ['lmtrend', 'Xu hướng tiêu hao', 'chart']];
  return `<section class="hb"><h1>Hệ thống theo dõi và quản lý<span>Hóa chất Lò máy</span></h1><p>Nước lò S1, S2 – Nhà Clo – Lò hơi phụ – Hoàn nguyên CPP – SCR NH3 – Nước hồi bãi xỉ – Kho tổng</p><svg viewBox="0 0 165 28" aria-hidden="true"><path d="M0 22C50 18 70 14 92 10l73-10-12 11-62 8 4-5C62 18 40 22 0 26z" fill="#ffc61a"/></svg></section>
  <section class="kp" aria-label="Số liệu chính"><div><span class="ci">${ic('flask')}</span><div><p>Hạng mục theo dõi</p><strong>${LM_ITEMS.length} <small>mục</small></strong><em>trong ${tanks.length} bồn và kho tổng</em></div></div>
  <div class="${done === KV_ORDER.length ? 'g' : done ? '' : 'r'}"><span class="ci">${ic('doc')}</span><div><p>Số liệu hôm nay</p><strong>${done}/${KV_ORDER.length} <small>khu vực</small></strong><em>đã lưu ngày ${fDay(t)}</em></div></div>
  <div><span class="ci">${ic('down')}</span><div><p>Nhập trong ngày</p><strong>${nIn} <small>lượt</small></strong><em>bổ sung bồn và nhập kho</em></div></div>
  <div class="g"><span class="ci">${ic('bolt')}</span><div><p>Sản lượng S1 + S2</p><strong>${mwh == null ? '–' : fNum(mwh, 0)} <small>MWh</small></strong><em>hôm nay</em></div></div>
  <div class="o"><span class="ci">${ic('up')}</span><div><p>NH3 sử dụng</p><strong>${nh3 == null ? '–' : fNum(nh3, 1)}</strong><em>theo công tơ S1 + S2</em></div></div></section>
  <div class="hg"><section class="pn"><h2>${ic('tank')}Tồn trong các bồn</h2><div class="bd"><div class="tw"><table class="bx"><tr><th class="hm">STT</th><th>Bồn</th><th class="n">Tồn</th><th class="n">Dung tích</th><th>Mức đầy</th></tr>${tankRows}</table></div><div style="text-align:right"><button class="lk" data-act="go" data-v="lmtank">Xem chi tiết ${tanks.length} bồn ›</button></div></div></section>
  <section class="pn"><h2>${ic('doc')}Số liệu ngày ${fDay(t)}</h2><ul class="al tk">${KV_ORDER.map(m => { const r = kvRec(t), by = r && r.m && r.m[m]; return `<li><button class="${by ? 'dn' : ''}" data-act="go" data-v="kv:${m}"><i class="box">${by ? ic('ok') : ''}</i><span>${esc(KV_MUC[m].ten)}${by ? `<br><small class="mut">${esc(by.by)}, ${fTime(by.at)}</small>` : ''}</span><em class="tag ${by ? 'ok' : 'warn'}" style="font-style:normal">${by ? 'Đã lưu' : 'Chưa nhập'}</em></button></li>`; }).join('')}</ul></section>
  <div class="rt"><section class="pn"><h2>${ic('bell')}Cảnh báo & thông báo</h2><ul class="al">${al.length ? al.map(([c, i, x, tm, v]) => `<li><button data-act="go" data-v="${esc(v)}"><b class="${c}">${ic(i)}</b><span>${esc(x)}</span><time>${esc(tm)}</time></button></li>`).join('') : '<li style="padding:12px 16px" class="mut">Không có cảnh báo.</li>'}</ul></section>
  <section class="pn"><h2>${ic('edit')}Công việc cần xử lý</h2><ul class="al tk">${tk.map(([x, v, d, b, c]) => `<li><button class="${d ? 'dn' : ''}" data-act="go" data-v="${esc(v)}"><i class="box">${d ? ic('ok') : ''}</i><span>${esc(x)}</span><em class="tag ${c}" style="font-style:normal">${esc(b)}</em></button></li>`).join('')}</ul></section>
  <section class="pn"><h2>${ic('cal')}Ca đang trực</h2><div class="bd small"><p style="margin:0 0 6px"><b>${CA[s.ca]} (${caHours(s.ca)}), kíp ${s.kip}</b></p><p style="margin:0">Trưởng ca: ${kipNames('TC')}<br>Trưởng kíp lò máy: ${kipNames('TKLM')}<br>Trạm tuần hoàn, nhà Clo: ${kipNames('VHK', 'TH')}<br>CPP, lò hơi phụ: ${kipNames('VHK', 'CPP')}<br>Thải xỉ, NH3: ${kipNames('VHK', 'XI')}</p></div></section></div>
  <section class="pn sp2"><h2>${ic('chart')}Tiêu hao 7 ngày gần nhất</h2><div class="bd">${lmWeek()}</div></section>
  <section class="pn sp2"><h2>${ic('bolt')}Chức năng nhanh</h2><div class="bd"><div class="qk">${qk.map(([v, n, i], k) => `<button class="c${k}" data-act="go" data-v="${v}">${ic(i)}${n}</button>`).join('')}</div></div></section></div>`;
};
/* Bảng tiêu hao 7 ngày của các bồn chính */
function lmWeek() {
  const days = Array.from({ length: 7 }, (_, i) => addDay(kvToday(), i - 6)), items = LM_ITEMS.filter(R => R.t !== 'kho');
  return `<div class="tw"><table class="bx"><tr><th>Hạng mục</th>${days.map(d => `<th class="n">${d.slice(8)}/${d.slice(5, 7)}</th>`).join('')}</tr>${items.map(R => `<tr><td class="nw">${esc(lmName(R))} <span class="small mut">${lmU(R)}</span></td>${days.map(d => { const x = lmLine(d, R); return `<td class="n">${x ? lmQ(x.dung) : '<span class="mut">·</span>'}</td>`; }).join('')}</tr>`).join('')}</table></div><p class="small mut" style="margin:6px 0 0">Dấu chấm: ngày đó chưa lưu số.</p>`;
}

/* ---------- Quản lý bồn ---------- */
VIEW.lmtank = () => {
  const card = R => {
    const x = lmNow(R), p = lmPct(R), r = Math.min(1, (p || 0) / 100), h = 64 * r, low = p != null && p < 20, u = lmU(R);
    return `<div class="tkc${low ? ' low' : ''}"><svg viewBox="0 0 58 84" aria-hidden="true"><rect x="5" y="10" width="48" height="68" rx="7" fill="#eef3fa" stroke="#6b7f9e" stroke-width="2"/><rect x="7" y="${12 + 64 - h}" width="44" height="${h}" rx="4" fill="${low ? '#d8261c' : '#2176d9'}"/><path d="M22 10V4h14v6" fill="none" stroke="#6b7f9e" stroke-width="2"/></svg>
    <div><b>${esc(R.ten.split(',')[0])}</b><span class="small mut">${esc(R.ten.split(',').slice(1).join(',').trim())}</span><p class="v">${x ? lmQ(x.ton) : '–'} <span class="small mut">/ ${lmQ(R.cap, u)}</span></p><p>${x && x.cuoi != null ? `Mức ${lmQ(x.cuoi, R.T.dv(R))}, ` : ''}đầy ${p == null ? '–' : fNum(p, 0) + '%'}</p>${low ? '<span class="tag bad">Sắp hết</span>' : ''}${x ? `<p class="mut">Số ngày ${fDay(x.d)}</p>` : '<p class="mut">Chưa có số</p>'}</div></div>`;
  };
  const nh3 = KV_MUC.NH3.rows.filter(R => R.t === 'nh3b').map(R => { const x = lmNow(R); return `<div class="tkc"><div><b>${esc(R.ten)}</b><p class="v">${x && x.cuoi != null ? lmQ(x.cuoi) : '–'} <span class="small mut">mức cuối ngày</span></p>${x ? `<p class="mut">Số ngày ${fDay(x.d)}</p>` : '<p class="mut">Chưa có số</p>'}</div></div>`; }).join('');
  return `<h1>Quản lý bồn hóa chất lò máy</h1><p class="mut">Tồn tính theo số đo cuối ngày gần nhất đã lưu, theo dung tích thiết kế trên bản vẽ.</p>`
    + KV_ORDER.filter(m => m !== 'KHO').map(m => { const a = KV_MUC[m].rows.filter(R => R.cap); return a.length ? `<h2>${KV_MUC[m].ten}</h2><div class="tks">${a.map(card).join('')}</div>` : ''; }).join('')
    + `<h2>${KV_MUC.NH3.ten}</h2><div class="tks">${nh3}</div>`;
};

/* ---------- Kho tổng ---------- */
VIEW.lmkho = () => {
  const m0 = kvToday().slice(0, 7), items = LM_ITEMS.filter(R => R.t === 'kho'), days = Object.keys(S.kv || {}).filter(d => d.slice(0, 7) === m0 && kvDone(d, 'KHO')).sort();
  const rows = items.map(R => { const x = lmNow(R); let inn = 0, out = 0; const mv = []; for (const d of days) { const l = lmLine(d, R); inn += l.nhap; out += l.dung; if (l.nhap || l.dung) mv.push(d); } return { R, x, inn, out, last: mv.pop() }; });
  return `<h1>Kho tổng hóa chất lò máy</h1><p class="mut">${items.length} loại theo danh mục hóa chất phục vụ vận hành (PL10.1). Tồn cuối = tồn đầu + nhập kho − xuất cấp.</p>
  ${kvCanEdit('KHO') ? `<div class="row noprint" style="margin:8px 0 14px"><button data-act="go" data-v="kv:KHO">${ic('edit')} Ghi nhập kho, xuất cấp hôm nay</button></div>` : ''}
  <div class="card"><h2>Tồn kho và nhập, xuất tháng ${m0.slice(5)}/${m0.slice(0, 4)}</h2><div class="tw"><table><tr><th>Hóa chất</th><th>Đơn vị</th><th class="n">Tồn hiện tại</th><th class="n">Nhập trong tháng</th><th class="n">Xuất trong tháng</th><th>Lần nhập, xuất gần nhất</th></tr>${rows.map(o => `<tr><td>${esc(o.R.ten)}</td><td>${esc(o.R.dv)}</td><td class="n"><b>${o.x ? lmQ(o.x.ton) : '–'}</b></td><td class="n">${o.inn ? lmQ(o.inn) : '–'}</td><td class="n">${o.out ? lmQ(o.out) : '–'}</td><td>${o.last ? fDay(o.last) : '–'}</td></tr>`).join('')}</table></div>${days.length ? '' : '<p class="mut small">Tháng này kho tổng chưa có số. Ngày đầu tiên ghi tồn đầu ở trang Nhập số liệu ngày, thẻ Kho tổng.</p>'}</div>`;
};

/* ---------- Báo cáo ngày ---------- */
let LMD = '';
VIEW.lmrep = () => {
  const d = LMD || addDay(kvToday(), kvDone(kvToday(), 'S1') ? 0 : -1), ms = kvSeen();
  const sec = m => {
    const M = KV_MUC[m], by = kvRec(d) && kvRec(d).m && kvRec(d).m[m];
    if (!by) return `<div class="card"><h2>${esc(M.ten)}</h2><p class="mut">Chưa có số ngày này.</p></div>`;
    const ops = M.rows.filter(R => R.T.out(R).length && !['lvl', 'qty', 'can', 'nh3t', 'phi', 'kho'].includes(R.t)).map(R => `<p class="small" style="margin:4px 0">${esc(R.ten)}: ${[...R.T.in.filter(([, , txt]) => !txt).map(([c, lab]) => [c, lab, '']), ...R.T.st.map(([c, , lab]) => [c, lab, '']), ...R.T.out(R)].map(([c, lab, u]) => `${esc(lab)} <b>${kvFmt(kvGet(d, c + R.r))}</b>${u ? ' ' + esc(u) : ''}`).join('; ')}</p>`).join('');
    const lines = M.rows.filter(R => ['lvl', 'qty', 'can', 'nh3b', 'nh3t', 'phi', 'kho'].includes(R.t)).map(R => { const x = lmLine(d, R), dv = R.T.dv(R), u = lmU(R); return `<tr><td>${esc(R.t === 'kho' ? R.ten : R.ten)}</td><td class="n">${lmQ(x.dau, R.t === 'kho' || R.t === 'nh3t' ? '' : dv)}</td><td class="n">${lmQ(x.cuoi, dv)}</td><td class="n">${x.nhap ? lmQ(x.nhap) : '–'}</td><td class="n">${lmQ(x.dung)}</td><td class="n"><b>${lmQ(x.ton)}</b></td><td>${esc(u)}${x.note ? ' <span class="small mut">' + esc(x.note) + '</span>' : ''}</td></tr>`; }).join('');
    return `<div class="card"><h2>${esc(M.ten)} <span class="small mut" style="font-weight:400">ghi bởi ${esc(by.by)}, ${fTime(by.at)}</span></h2>${ops}<div class="tw"><table><tr><th>Hạng mục</th><th class="n">Đầu ngày</th><th class="n">Cuối ngày</th><th class="n">Nhập, bổ sung</th><th class="n">${m === 'KHO' ? 'Xuất cấp' : 'Sử dụng'}</th><th class="n">Tồn</th><th>Đơn vị</th></tr>${lines}</table></div></div>`;
  };
  return `<h1>Báo cáo ngày hóa chất lò máy</h1><div class="row noprint" style="margin:10px 0 14px"><input type="date" id="lmd" value="${d}" max="${kvToday()}" style="width:auto;margin:0" aria-label="Chọn ngày"><button class="sec" data-act="print">In hoặc lưu PDF</button><span class="tag ${ms.every(m => kvDone(d, m)) ? 'ok' : 'warn'}">${ms.filter(m => kvDone(d, m)).length}/${ms.length} khu vực đã có số</span></div>
  <p class="mut small">Ngày ${fDay(d)} (00h01 – 24h00). Đầu, cuối ngày là mức bồn (cm, mm), số can hoặc số phi; nhập, sử dụng, tồn theo đơn vị ở cột cuối.</p>${ms.map(sec).join('')}`;
};
document.addEventListener('change', e => { if (e.target.id === 'lmd' && e.target.value) { LMD = e.target.value > kvToday() ? kvToday() : e.target.value; render(); } if (e.target.id === 'lmm' && e.target.value) { LMM = e.target.value; render(); } if (e.target.id === 'lmi') { LMI = e.target.value; render(); } });

/* ---------- Báo cáo tháng ---------- */
let LMM = '';
VIEW.lmmon = () => {
  const m0 = LMM || kvToday().slice(0, 7), [y, mo] = m0.split('-').map(Number), n = new Date(y, mo, 0).getDate(), days = Array.from({ length: n }, (_, i) => m0 + '-' + pad(i + 1)).filter(d => d <= kvToday());
  const items = LM_ITEMS.filter(R => kvCanSee(R.m));
  const row = R => { let si = 0, su = 0, last = null; const cells = days.map(d => { const x = lmLine(d, R); if (!x) return '<td class="n mut">·</td>'; si += N0(x.nhap); su += N0(x.dung); last = x.ton; return `<td class="n">${x.dung ? lmQ(x.dung) : '0'}</td>`; }).join(''); return `<tr><td class="nw">${esc(lmName(R))}</td><td>${esc(lmU(R))}</td>${cells}<td class="n"><b>${lmQ(su)}</b></td><td class="n">${si ? lmQ(si) : '–'}</td><td class="n">${lmQ(last)}</td></tr>`; };
  return `<h1>Báo cáo tháng hóa chất lò máy</h1><div class="row noprint" style="margin:10px 0 14px"><input type="month" id="lmm" value="${m0}" max="${kvToday().slice(0, 7)}" style="width:auto;margin:0" aria-label="Chọn tháng"><button class="sec" data-act="print">In hoặc lưu PDF</button></div>
  <div class="card"><h2>Lượng sử dụng (kho tổng: xuất cấp) theo ngày, tháng ${pad(mo)}/${y}</h2><div class="tw"><table class="bx"><tr><th>Hạng mục</th><th>Đơn vị</th>${days.map(d => `<th class="n">${d.slice(8)}</th>`).join('')}<th class="n">Tổng dùng</th><th class="n">Tổng nhập</th><th class="n">Tồn cuối</th></tr>${items.map(row).join('')}</table></div><p class="small mut">Dấu chấm: ngày đó chưa lưu số. Có thể tải file Excel đúng mẫu ở trang Báo cáo tháng của phần xử lý nước (cùng file Google Sheet).</p></div>`;
};

/* ---------- Xu hướng tiêu hao ---------- */
let LMI = '';
VIEW.lmtrend = () => {
  const items = LM_ITEMS.filter(R => kvCanSee(R.m)), R = items.find(x => String(x.r) === LMI) || items[0];
  if (!R) return '<h1>Xu hướng tiêu hao</h1><p class="mut">Không có hạng mục nào.</p>';
  return `<h1>Xu hướng tiêu hao</h1><div class="row noprint" style="margin:10px 0 14px"><select id="lmi" style="width:auto;margin:0" aria-label="Chọn hạng mục">${items.map(x => `<option value="${x.r}"${x === R ? ' selected' : ''}>${esc(LM_KHU[x.m] + ': ' + lmName(x))}</option>`).join('')}</select></div><section class="pn"><h2>${ic('chart')}${esc(lmName(R))}, 30 ngày gần nhất (${esc(lmU(R))})</h2><div class="bd"><div id="lmc"></div></div></section>`;
};
AFTER.lmtrend = () => {
  const el = $('#lmc'); if (!el) return; const items = LM_ITEMS.filter(R => kvCanSee(R.m)), R = items.find(x => String(x.r) === LMI) || items[0];
  const days = Array.from({ length: 30 }, (_, i) => addDay(kvToday(), i - 29)), v = days.map(d => { const x = lmLine(d, R); return x ? N0(x.dung) : null; });
  const W = Math.max(320, el.clientWidth), H = 280, L = 48, T = 20, B = 30, ph = H - T - B, bw = (W - L) / days.length, mx = Math.max(1e-9, ...v.map(x => x || 0)) * 1.15;
  const p10 = 10 ** Math.floor(Math.log10(mx / 5)), step = [1, 2, 5, 10].map(k => k * p10).find(k => mx / k <= 6), top = Math.ceil(mx / step) * step, Y = x => T + ph - x / top * ph;
  let g = ''; for (let x = 0; x <= top + step / 2; x += step) g += `<line x1="${L}" x2="${W}" y1="${Y(x)}" y2="${Y(x)}" stroke="${x ? '#e4eaf3' : '#8b9ab5'}"/><text class="ax" x="${L - 6}" y="${Y(x) + 4}" text-anchor="end">${fNum(x, step < 1 ? 2 : 0)}</text>`;
  v.forEach((x, i) => { const X = L + bw * i + bw * .15, w = bw * .7; if (x == null) { g += `<circle cx="${X + w / 2}" cy="${T + ph - 3}" r="1.6" fill="#b4bfd0"/>`; } else { const y = Y(x); g += `<rect x="${X}" y="${y}" width="${w}" height="${T + ph - y}" rx="2" fill="#2176d9"><title>${fDay(days[i])}: ${lmQ(x, lmU(R))}</title></rect>`; } if (i % 3 === 0 || i === 29) g += `<text class="ax" x="${X + w / 2}" y="${H - 8}" text-anchor="middle">${days[i].slice(8)}/${days[i].slice(5, 7)}</text>`; });
  const ok = v.filter(x => x != null), avg = ok.length ? ok.reduce((a, b) => a + b, 0) / ok.length : null;
  el.innerHTML = `<svg width="${W}" height="${H}" style="display:block;max-width:100%" role="img" aria-label="Tiêu hao ${esc(lmName(R))} 30 ngày">${g}</svg><p class="small mut" style="margin:6px 0 0">${ok.length} ngày có số, trung bình ${avg == null ? '–' : lmQ(avg, lmU(R))} mỗi ngày. Chấm xám: ngày chưa lưu số.</p>`;
};

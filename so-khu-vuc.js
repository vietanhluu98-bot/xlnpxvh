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
    { r: 82, ten: 'NH4OH, bồn 3,5 m³ (0–175 cm)', t: 'lvl', dv: 'cm', u: 'lít', v: Lcm(1.65) },
    { r: 83, ten: 'Carbohydrazide nước lò, bồn 1,6 m³ (0–175 cm)', t: 'lvl', dv: 'cm', u: 'lít', v: Lcm(1.15) },
    { r: 84, ten: 'Carbohydrazide 10% nước kín, can 25 kg', t: 'can' }] },
  S2: { ten: 'Nước lò tổ máy S2', rows: [
    { r: 88, ten: 'Vận hành', t: kvOps([['I', 'K', 'Chai oxy đầu ngày (khả dụng/tổng)', 1]], [['C', 'Sản lượng điện (MWh)'], ['K', 'Chai oxy cuối ngày (khả dụng/tổng)', 1], ['M', 'Số chai oxy thay thế']],
      { E: (g, G) => kvDiv(N0(G('K91')), N0(g('C'))), G: (g, G) => kvDiv(N0(G('K92')), N0(g('C'))) }, [['E', 'Tiêu hao NH4OH', 'L/MWh'], ['G', 'Tiêu hao Carbohydrazide', 'L/MWh']]) },
    { r: 91, ten: 'NH4OH, bồn 3,5 m³ (0–175 cm)', t: 'lvl', dv: 'cm', u: 'lít', v: Lcm(1.65) },
    { r: 92, ten: 'Carbohydrazide nước lò, bồn 1,6 m³ (0–175 cm)', t: 'lvl', dv: 'cm', u: 'lít', v: Lcm(1.15) },
    { r: 93, ten: 'Carbohydrazide 10% nước kín, can 25 kg', t: 'can' }] },
  CLO: { ten: 'Nhà Clo', rows: [
    { r: 97, ten: 'NaOH, bồn 6.000 L (0–2.760 mm, tính theo 6.000 L thiết kế)', t: 'lvl', dv: 'mm', u: 'lít', v: kvLin(6000 / 2760) }] },
  LHP: { ten: 'Lò hơi phụ (LHP)', rows: [
    { r: 101, ten: 'Vận hành', t: kvOps([], [['C', 'Thời gian chạy lò (h)'], ['E', 'Lưu lượng dầu trung bình (tấn/h)']],
      { G: g => N0(g('C')) * N0(g('E')), I: (g, G) => kvDiv(N0(G('K104')), g('G')), K: (g, G) => kvDiv(N0(G('K105')), g('G')), M: (g, G) => kvDiv(N0(G('K106')), g('G')) },
      [['G', 'Lượng dầu', 'tấn'], ['I', 'Tiêu hao pH Dosing', 'L/tấn dầu'], ['K', 'Tiêu hao LP Dosing', 'L/tấn dầu'], ['M', 'Tiêu hao HP Dosing', 'L/tấn dầu']]) },
    { r: 104, ten: 'pH Dosing (NH4OH), bồn 0,3 m³ (0–900 mm)', t: 'lvl', dv: 'mm', u: 'lít', v: Lmm(0.65) },
    { r: 105, ten: 'LP Dosing (Carbohydrazide), bồn 0,3 m³ (0–900 mm)', t: 'lvl', dv: 'mm', u: 'lít', v: Lmm(0.65) },
    { r: 106, ten: 'HP Dosing (Na₃PO₄), bồn 0,3 m³ (0–900 mm)', t: 'lvl', dv: 'mm', u: 'lít', v: Lmm(0.65) }] },
  CPP: { ten: 'Hoàn nguyên CPP', rows: [
    { r: 110, ten: 'Vận hành', t: kvOps([], [['M', 'Ghi chú', 1]],
      { C: (g, G) => N0(G('C79')) + N0(G('C88')), E: (g, G) => kvDiv((N0(G('K113')) + N0(G('K114'))) * 1000, g('C')), G: (g, G) => kvDiv((N0(G('K115')) + N0(G('K116'))) * 1000, g('C')), I: (g, G) => kvDiv(N0(G('K117')) * 1000, g('C')), K: (g, G) => kvDiv(N0(G('K118')) * 1000, g('C')) },
      [['C', 'Sản lượng điện S1 + S2', 'MWh'], ['E', 'Tiêu hao HCl', 'L/MWh'], ['G', 'Tiêu hao NaOH', 'L/MWh'], ['I', 'Tiêu hao H3PO4', 'L/MWh'], ['K', 'Tiêu hao Phosphate', 'L/MWh']]) },
    { r: 113, ten: 'HCl, bồn chứa 55 m³ (nằm Ø3,2 × 6,0 m)', t: 'qty', v: kvHz(55, 1.6) },
    { r: 114, ten: 'HCl, bồn định lượng 3,9 m³ (Ø1,8 m)', t: 'qty', v: M3mm(1.8) },
    { r: 115, ten: 'NaOH, bồn chứa 20 m³ (nằm Ø2,4 × 5,0 m)', t: 'qty', v: kvHz(20, 1.2) },
    { r: 116, ten: 'NaOH, bồn định lượng 3,08 m³ (Ø1,6 m)', t: 'qty', v: M3mm(1.6) },
    { r: 117, ten: 'H3PO4, bồn 2 m³ (Ø1,4 m)', t: 'qty', v: M3mm(1.4) },
    { r: 118, ten: 'Ammonium phosphate (phân bón), bồn 15 m³ (Ø2,5 m)', t: 'qty', v: M3mm(2.5) }] },
  NH3: { ten: 'Hệ thống SCR, NH3', rows: [
    { r: 123, ten: 'Công tơ NH3', t: 'met' },
    { r: 126, ten: 'NH3, bồn số 1 (50 m³)', t: 'nh3b' },
    { r: 127, ten: 'NH3, bồn số 2 (50 m³)', t: 'nh3b' },
    { r: 128, ten: 'Tổng NH3', t: 'nh3t' }] },
  HX: { ten: 'Nước hồi bãi xỉ', rows: [
    { r: 131, ten: 'HCl trong phi (1 phi = 1.000 L)', t: 'phi' },
    { r: 133, ten: 'HCl, bồn 1 m³ (0–900 mm)', t: 'lvl', dv: 'mm', u: 'lít', v: kvLin(1000 / 900) }] },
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
  const ms = kvSeen(); if (!ms.length) return '<h1>Sổ hóa chất lò máy</h1><p class="mut">Tài khoản này không phụ trách khu vực nào.</p>';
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
  return `<h1>Sổ hóa chất lò máy</h1>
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
{ const st = document.createElement('style'); st.textContent = '.kvl{display:grid;gap:12px}.kvg{display:flex;flex-wrap:wrap;gap:10px 16px;align-items:end}.kvf{width:190px}.kvf input{background:#fffbd6}.kvf input:disabled{background:#f3f4f6}.kvo{min-width:150px;display:flex;flex-direction:column;font-size:13px;color:var(--mut)}.kvo b{font-size:16px;color:var(--title);padding:6px 0}.kvr h2 small{font-weight:400;font-size:12px}'; document.head.appendChild(st); }

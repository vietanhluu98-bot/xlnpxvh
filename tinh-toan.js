/* Phần tính toán và lưu dữ liệu. Không đụng tới giao diện. */
'use strict';
const CHEM = {
  HCl: 'HCl 30%', NaOH: 'NaOH 45%', NaOCl: 'NaOCl 10%', FeCl3: 'FeCl₃ 38%', APAM: 'A-Polyme 100%',
  ALUM: 'Al₂(SO₄)₃ 100%', CPAM: 'C-Polyme 100%', CHEL: 'Liquid Chelate 100%', CAT: 'Hạt nhựa cation', ANI: 'Hạt nhựa anion'
};
const SYS = {
  BT: 'Bồn tổng', DEMI: 'Nước khử khoáng', WT: 'Nước thô', PW: 'Nước sinh hoạt',
  WWT: 'Nước thải trung tâm', NT: 'Nước thải nhiễm than', SWT: 'Nước thải sinh hoạt'
};
const ROLE = { VHV: 'VHV Xử lý nước', VHK: 'VHV khu vực lò máy', TKLM: 'Trưởng kíp lò máy', TK: 'Trưởng kíp điện', KTV: 'Kỹ thuật viên điện', TC: 'Trưởng ca', LD: 'Lãnh đạo PX', QT: 'Quản trị' };
/* Dạng hóa chất: lỏng tính m³, bột và hạt tính kg */
const DANG = { HCl: 'Lỏng', NaOH: 'Lỏng', NaOCl: 'Lỏng', FeCl3: 'Lỏng', CHEL: 'Lỏng', APAM: 'Bột', ALUM: 'Bột', CPAM: 'Bột', CAT: 'Hạt', ANI: 'Hạt' };
const CA = { N: 'Ca sáng', C: 'Ca chiều', D: 'Ca đêm' };

/* Cấu hình mặc định: [hệ thống, hóa chất, đơn vị, D, H, dung tích, KKS, hệ số đơn vị/m (nếu không tính từ D), mức cảnh báo] */
const PT_DEF = [
  ['BT', 'HCl', 'm³', 3.6, 5.3, 50, '00GCN10BB001', 0, 10],
  ['BT', 'NaOH', 'm³', 3.2, 4.9, 30, '00GCN30BB001', 0, 6],
  ['BT', 'NaOCl', 'm³', 0, 0, 0, '', 0, 1.5],
  ['BT', 'FeCl3', 'm³', 0, 0, 0, '', 0, 1.5],
  ['BT', 'APAM', 'kg', 0, 0, 0, '', 0, 150],
  ['BT', 'ALUM', 'kg', 0, 0, 0, '', 0, 500],
  ['DEMI', 'HCl', 'm³', 1.65, 1.9, 3.5, '00GCN20BB001', 0, 0.7],
  ['DEMI', 'NaOH', 'm³', 1.65, 2.15, 4.6, '00GCN40BB001', 0, 0.92],
  ['DEMI', 'CAT', 'kg', 0, 0, 0, '', 0, 0],
  ['DEMI', 'ANI', 'kg', 0, 0, 0, '', 0, 0],
  ['WT', 'APAM', 'kg', 0, 0, 0, '', 0, 0],
  ['WT', 'ALUM', 'kg', 0, 0, 0, '', 0, 0],
  ['WT', 'NaOCl', 'm³', 1.2, 1.5, 1.7, '00GBN40BB001', 0, 0.34],
  ['WT', 'NaOH', 'm³', 1.65, 2, 4.3, '00GBN30BB001', 0, 0.86],
  ['PW', 'NaOCl', 'm³', 1, 1, 0.5, '00GKX20BB001', 0, 0.1],
  ['WWT', 'APAM', 'kg', 0, 0, 0, '', 0, 0],
  ['WWT', 'ALUM', 'kg', 0, 0, 0, '', 0, 0],
  ['WWT', 'HCl', 'm³', 1.2, 1.5, 1.7, '00GNN40BB001', 0, 0.34],
  ['WWT', 'NaOH', 'm³', 1.2, 1.4, 1.2, '00GNN30BB001', 0, 0.24],
  ['WWT', 'NaOCl', 'm³', 1.2, 1.4, 1.2, '00GNN70BB001', 0, 0.24],
  ['WWT', 'CPAM', 'kg', 0, 0, 0, '', 0, 0],
  ['NT', 'APAM', 'kg', 2.8, 0, 0, '', 500, 0],
  ['NT', 'FeCl3', 'm³', 2.2, 2.8, 10, '00GNN23BB001', 0, 2],
  ['NT', 'HCl', 'm³', 1.7, 2, 4, '00GNN11BB001', 0, 0.8],
  ['NT', 'NaOH', 'm³', 3, 3.8, 27, '00GNN21BB001', 0, 5.4],
  ['NT', 'CHEL', 'm³', 1.2, 1.5, 1.5, '00GNN51BB001', 0, 0.3],
  ['NT', 'NaOCl', 'm³', 1.8, 2, 5, '00GNN61BB001', 0, 1],
  ['SWT', 'NaOCl', 'm³', 0.8, 0.9, 0.45, '00GRN10BB001', 0, 0.09]
];
/* Thông số vận hành: [khóa, nhãn, đơn vị] */
const OPS = {
  DEMI: [['meter', 'Chỉ số công tơ', 'm³'], ['lv', 'Mức bồn nước demin', 'm'], ['hA', 'Nhánh A, giờ chạy', 'h'], ['qA', 'Nhánh A, lưu lượng', 'm³/h'], ['hB', 'Nhánh B, giờ chạy', 'h'], ['qB', 'Nhánh B, lưu lượng', 'm³/h']],
  WT: [['hA', 'Nhánh A, giờ chạy', 'h'], ['qA', 'Nhánh A, lưu lượng', 'm³/h'], ['hB', 'Nhánh B, giờ chạy', 'h'], ['qB', 'Nhánh B, lưu lượng', 'm³/h'], ['lv', 'Mức bồn nước dịch vụ', 'm']],
  WWT: [['h', 'Giờ chạy', 'h'], ['q', 'Lưu lượng', 'm³/h'], ['lv', 'Mức bồn sau xử lý', 'm']],
  NT: [['h', 'Giờ chạy', 'h'], ['q', 'Lưu lượng', 'm³/h'], ['lv', 'Mức bồn sau xử lý', 'm']],
  SWT: [['h', 'Giờ chạy', 'h'], ['q', 'Lưu lượng', 'm³/h'], ['lv', 'Mức bồn sau xử lý', 'm']]
};
const DEMI_D = 15.9, EPS = 0.0005;

/* ---------- Lưu trữ ---------- */
const KEY = 'xln_web_v1';
let memo = {}, hasStore = true;
try { localStorage.setItem('_t', '1'); localStorage.removeItem('_t'); } catch (e) { hasStore = false; }
const store = {
  get: k => hasStore ? localStorage.getItem(k) : (memo[k] ?? null),
  set: (k, v) => { if (hasStore) localStorage.setItem(k, v); else memo[k] = v; },
  del: k => { if (hasStore) localStorage.removeItem(k); else delete memo[k]; }
};
let S = null;
function load() { const r = store.get(KEY); S = r ? JSON.parse(r) : null; const REAL = typeof REAL12 !== 'undefined'; if (!S) { REAL ? seedReal() : seed(); save(); } else if (REAL && S.sample) { seedReal({ users: S.users, lich: S.cfg.lich, nk: S.nk, pwReset: S.pwReset }); fixUsers(S); save(); } else if (REAL && S.real12 && (S.real12 === true ? 1 : S.real12) < (REAL12.ver || 1)) { mergeReal(); fixUsers(S); save(); } else if (S.sample && S.pts.some(p => p.id === 'BT_FeCl3' && p.u === 'kg')) { const u = S.users, l = S.cfg.lich; seed(); S.users = u; S.cfg.lich = l; S.nk = []; save(); } else { let ch = fixUsers(S); if (!S.nk) { S.nk = []; ch = true; } if (!S.cfg.lich) { S.cfg.lich = { ...CA_KIP }; ch = true; } if (ch) save(); } }
function save() { store.set(KEY, JSON.stringify(S)); }
/* Đọc bản mới nhất, sửa, rồi ghi một lần. Lỗi giữa chừng thì không ghi gì. */
function mutate(fn) {
  const old = S; S = JSON.parse(store.get(KEY));
  try { const r = fn(); checkLow(); save(); return r; } catch (e) { S = old; S = JSON.parse(store.get(KEY)); throw e; }
}

/* ---------- Thời gian ---------- */
const pad = n => String(n).padStart(2, '0');
const dayOf = t => { const d = new Date(t); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
const startOf = day => { const [y, m, d] = day.split('-').map(Number); return new Date(y, m - 1, d).getTime(); };
const addDay = (day, n) => { const [y, m, d] = day.split('-').map(Number); return dayOf(new Date(y, m - 1, d + n, 12)); };
const endOf = day => startOf(addDay(day, 1));
const atTime = (day, h, mi) => { const [y, m, d] = day.split('-').map(Number); return new Date(y, m - 1, d, h, mi).getTime(); };
const now = () => Date.now() + (S && S.cfg.off || 0);
function caOf(t) { const h = new Date(t).getHours(), c = S.cfg.ca; return h >= c[0] && h < c[1] ? 'N' : h >= c[1] && h < c[2] ? 'C' : 'D'; }

/* ---------- Điểm tồn ---------- */
const pt = id => S.pts.find(p => p.id === id);
const isLevel = p => p.k > 0;
const isBulk = p => p.sys === 'BT';
const maxH = p => { const m = p.cap ? Math.floor(p.cap / p.k * 100 + 1e-6) / 100 : Infinity; return Math.min(m, p.H || Infinity); };
const dests = src => S.pts.filter(p => !isBulk(p) && p.chem === src.chem);
const receivable = () => S.pts.filter(p => isBulk(p) || p.direct);
const ptName = p => CHEM[p.chem] + ', ' + SYS[p.sys].toLowerCase();
/* Đổi lượng từ đơn vị nguồn sang đơn vị nơi nhận (FeCl₃: kg sang m³) */
const convert = (v, from, to) => from.u === to.u ? v : from.u === 'kg' ? v / S.cfg.rho : v * S.cfg.rho;
const stock = (p, s) => isLevel(p) ? s.h * p.k + s.recv : s.q;
const estH = (p, s) => s.h + s.recv / p.k;

/* ---------- Sổ cái: chạy lại toàn bộ phiếu theo thứ tự ---------- */
const actives = () => S.ev.filter(e => !e.cancel).sort((a, b) => a.t - b.t || a.id - b.id);
const blankAgg = () => ({ in: 0, out: 0, used: 0, var: 0 });
function replay(day) {
  const st = {}, agg = {}; let open = null;
  for (const p of S.pts) {
    const i = S.init.p[p.id] || 0;
    st[p.id] = isLevel(p) ? { h: i, recv: 0, lastT: 0, lastId: 0 } : { q: i, lastT: 0, lastId: 0 };
    agg[p.id] = blankAgg();
  }
  const snap = () => JSON.parse(JSON.stringify(st));
  for (const e of actives()) {
    if (day && e.day > day) break;
    const inDay = day && e.day === day;
    if (inDay && !open) open = snap();
    const A = id => inDay ? agg[id] : blankAgg();
    const touch = id => { st[id].lastT = e.t; st[id].lastId = e.id; };
    if (e.type === 'in') {
      const p = pt(e.p), s = st[p.id], a = A(p.id);
      a.in += e.v;
      if (isLevel(p) && isBulk(p)) { const x = s.h + e.v / p.k, h = e.h1 ?? x; a.var += p.k * (h - x); s.h = h; }
      else if (isLevel(p)) s.recv += e.v; else s.q += e.v;
      touch(p.id);
    } else if (e.type === 'out') {
      const p = pt(e.p), s = st[p.id];
      A(p.id).out += e.v;
      if (isLevel(p)) s.h = e.h1; else s.q -= e.v;
      touch(p.id);
      for (const d of e.to) {
        const q = pt(d.p); A(q.id).in += d.v;
        if (isLevel(q)) st[q.id].recv += d.v; else st[q.id].q += d.v;
        touch(q.id);
      }
    } else {
      for (const id in e.vals) {
        const p = pt(id), s = st[id], a = A(id), x = e.vals[id];
        if (isLevel(p)) {
          if (isBulk(p)) a.var += p.k * (x - s.h); else { a.used += s.h * p.k + s.recv - x * p.k; s.recv = 0; }
          s.h = x;
        } else { s.q -= x; a.used += x; }
        touch(id);
      }
    }
  }
  return { st, agg, open: open || snap() };
}
const current = () => replay(S.openDay).st;

/* ---------- Kiểm tra chung ---------- */
function checkTime(t) {
  if (!isFinite(t)) return 'Chưa có giờ hợp lệ.';
  if (t > now() + 60000) return 'Giờ phát sinh đang ở tương lai.';
  const d = dayOf(t);
  if (d < S.openDay) return 'Ngày ' + fDay(d) + ' đã chốt, không ghi thêm được.';
  if (d > S.openDay) return 'Cần chốt ngày ' + fDay(S.openDay) + ' trước khi ghi phiếu cho ngày ' + fDay(d) + '.';
  return '';
}
function checkOrder(t, ids, st) {
  for (const id of ids) if (st[id].lastT > t) return ptName(pt(id)) + ' đã có phiếu hoặc số đo lúc ' + fTime(st[id].lastT) + '. Phiếu mới phải có giờ sau đó, hoặc hủy phiếu kia trước.';
  return '';
}
const evIds = e => e.type === 'in' ? [e.p] : e.type === 'out' ? [e.p, ...e.to.map(x => x.p)] : Object.keys(e.vals);
function need(role, ...ok) { if (!ok.includes(role)) throw new Error('Tài khoản này không có quyền làm việc đó.'); }
function must(msg) { if (msg) throw new Error(msg); }
function log(u, act, detail) { S.audit.push({ t: now(), u: u.name, r: u.role, act, detail }); }
function notify(roles, txt, view) { S.notes.push({ id: S.seq++, t: now(), roles, txt, view, read: [] }); }
function checkLow() {
  const st = current();
  for (const p of S.pts) {
    if (!(p.low > 0)) continue;
    const low = stock(p, st[p.id]) < p.low;
    if (low && !S.low[p.id]) notify(['KTV'], 'Sắp hết: ' + ptName(p) + ', còn ' + fQty(stock(p, st[p.id]), p.u) + '.', 'home');
    S.low[p.id] = low;
  }
}

/* Nhắc chốt ngày: 01h00 chưa chốt thì báo VHV và trưởng kíp điện, mỗi ngày một lần */
function checkRemind() {
  const d = S.openDay; S.remind = S.remind || {};
  if (now() < endOf(d) + 3600000 || S.remind[d]) return false;
  mutate(() => { if (S.remind[d]) return; S.remind[d] = now(); notify(['VHV', 'TK'], 'Đã quá 01h00, ngày ' + fDay(d) + ' chưa chốt số liệu.', 'close'); log({ name: 'Hệ thống', role: '' }, 'Nhắc chốt ngày', fDay(d)); });
  return true;
}

/* ---------- Nhập ---------- */
function planIn(f) {
  const err = [], warn = [], p = pt(f.p), st = current(), s = st[p.id];
  if (!(f.v > 0)) err.push('Nhập số lượng lớn hơn 0.');
  const e1 = checkTime(f.t) || checkOrder(f.t, [p.id], st); if (e1) err.push(e1);
  let expH = null;
  if (isLevel(p) && f.v > 0) {
    expH = estH(p, s) + f.v / p.k;
    const free = maxH(p) * p.k - stock(p, s);
    if (expH > maxH(p) + 1e-6) (isBulk(p) ? err : warn).push('Vượt mức tối đa ' + fNum(maxH(p), 2) + ' m. Bồn chỉ còn chứa được khoảng ' + fQty(Math.max(0, free), p.u) + '.');
    if (f.h1 != null && isBulk(p)) {
      if (f.h1 > (p.H || Infinity)) err.push('Mức đo cao hơn chiều cao bồn.');
      else if (f.h1 > maxH(p)) err.push('Mức đo vượt mức tối đa ' + fNum(maxH(p), 2) + ' m.');
      const dv = p.k * (f.h1 - expH);
      if (Math.abs(dv) > p.cap * S.cfg.tol / 100) warn.push('Mức đo lệch ' + fQty(dv, p.u) + ' so với dự kiến. Kiểm tra lại số đo và số lượng trên phiếu cân.');
    }
  }
  if (!f.plate) warn.push('Chưa ghi biển số xe.');
  return { p, s, expH, err, warn };
}
function doIn(u, f) {
  return mutate(() => {
    need(u.role, 'VHV'); const r = planIn(f); must(r.err[0]);
    if (f.prop) { const q = S.props.find(x => x.id === f.prop); if (!q || q.st !== 'duyet' || q.p !== f.p) throw new Error('Đề xuất không còn phù hợp với phiếu nhập này.'); }
    const e = { id: S.seq++, type: 'in', t: f.t, day: dayOf(f.t), p: f.p, v: f.v, h1: isLevel(r.p) && isBulk(r.p) ? f.h1 ?? null : null, h0: isLevel(r.p) ? r.s.h : null, plate: f.plate || '', note: f.note || '', prop: f.prop || null, files: f.files || [], by: u.name, at: now() };
    S.ev.push(e); log(u, 'Nhập', ptName(r.p) + ': ' + fQty(f.v, r.p.u) + (f.plate ? ', xe ' + f.plate : ''));
    if (f.prop && propGot(f.prop) >= S.props.find(x => x.id === f.prop).qty - EPS) notify(['KTV', 'LD'], 'Đề xuất số ' + f.prop + ' đã nhận đủ hàng.', 'prop');
    return e;
  });
}

/* ---------- Xuất ---------- */
function planOut(f) {
  const err = [], warn = [], p = pt(f.p), st = current(), s = st[p.id]; let v = 0;
  if (isLevel(p)) {
    if (f.h1 == null) err.push('Nhập mức bồn sau xuất.');
    else if (f.h1 > s.h) err.push('Mức sau xuất cao hơn mức trước. Có lần nhập nào chưa ghi không?');
    else if (f.h1 === s.h) err.push('Mức không đổi, chưa có lượng xuất.');
    else v = p.k * (s.h - f.h1);
  } else {
    if (!(f.v > 0)) err.push('Nhập lượng xuất.');
    else if (f.v > s.q + EPS) err.push('Xuất nhiều hơn tồn. Kho chỉ còn ' + fQty(s.q, p.u) + '.');
    else v = f.v;
  }
  const used = f.to.filter(x => x.v > 0), sum = used.reduce((a, x) => a + x.v, 0), rest = v - sum;
  if (v > 0 && !used.length) err.push('Chọn hệ thống nhận.');
  else if (v > 0 && Math.abs(rest) > EPS + 1e-9) err.push(rest > 0 ? 'Còn ' + fQty(rest, p.u) + ' chưa chọn nơi nhận.' : 'Chia vượt ' + fQty(-rest, p.u) + '.');
  const e1 = checkTime(f.t) || checkOrder(f.t, [p.id, ...used.map(x => x.p)], st); if (e1) err.push(e1);
  const to = used.map((x, i) => { const q = pt(x.p); if (q.chem !== p.chem || isBulk(q)) throw new Error('Nơi nhận không dùng hóa chất này.'); return { p: x.p, src: x.v + (i === 0 && Math.abs(rest) <= EPS + 1e-9 ? rest : 0) }; });
  for (const x of to) {
    const q = pt(x.p); x.v = convert(x.src, p, q);
    if (isLevel(q) && estH(q, st[q.id]) + x.v / q.k > maxH(q) + 1e-6) warn.push(SYS[q.sys] + ': mức dự kiến ' + fNum(estH(q, st[q.id]) + x.v / q.k, 2) + ' m, vượt mức tối đa ' + fNum(maxH(q), 2) + ' m. Đo lại mức bồn nhận trước khi xuất.');
  }
  return { p, s, v, rest, to, st, err, warn };
}
function doOut(u, f) {
  return mutate(() => {
    need(u.role, 'VHV'); const r = planOut(f); must(r.err[0]);
    const e = { id: S.seq++, type: 'out', t: f.t, day: dayOf(f.t), p: f.p, v: r.v, h0: isLevel(r.p) ? r.s.h : null, h1: isLevel(r.p) ? f.h1 : null, to: r.to, note: f.note || '', by: u.name, at: now() };
    S.ev.push(e); log(u, 'Xuất', ptName(r.p) + ': ' + r.to.map(x => fQty(x.src, r.p.u) + ' đến ' + SYS[pt(x.p).sys]).join('; '));
    return e;
  });
}

/* ---------- Thông số ca và chốt ngày ---------- */
const entryPts = () => S.pts.filter(p => isLevel(p) || !isBulk(p));
function lastOps() { const c = actives().filter(e => e.type === 'close').pop(); return c ? c.ops : S.init.ops; }
function demiCalc(ops, manual) {
  const o = ops.DEMI || {}, l = (lastOps() || {}).DEMI || {};
  if (o.meter == null || o.lv == null || l.meter == null || l.lv == null) return null;
  const back = o.meter < l.meter, prod = back ? manual : o.meter - l.meter;
  return { back, prod: prod ?? null, use: prod == null ? null : prod + Math.PI * DEMI_D * DEMI_D / 4 * (l.lv - o.lv) };
}
function planRead(f, close) {
  const err = [], warn = [], rows = [], blank = [], rep = replay(S.openDay), st = rep.st;
  let needReason = '';
  for (const p of entryPts()) {
    const x = f.vals[p.id], s = st[p.id];
    if (x == null) { blank.push(ptName(p)); continue; }
    const r = { p, x };
    if (isLevel(p)) {
      if (p.H && x > p.H) err.push(ptName(p) + ': mức ' + fNum(x, 2) + ' m cao hơn chiều cao bồn ' + fNum(p.H, 2) + ' m.');
      else if (x > maxH(p) + 1e-6) warn.push(ptName(p) + ': mức đo vượt mức tối đa ' + fNum(maxH(p), 2) + ' m.');
      r.stock = x * p.k;
      if (isBulk(p)) {
        r.var = p.k * (x - s.h); const dayVar = rep.agg[p.id].var + r.var;
        if (Math.abs(close ? dayVar : r.var) > p.cap * S.cfg.tol / 100) {
          const m = ptName(p) + ': số đo lệch ' + fQty(close ? dayVar : r.var, p.u) + ' so với sổ sách. Có phiếu nào chưa ghi không?';
          warn.push(m); if (close) needReason = 'Giải thích chênh lệch';
        }
      } else {
        r.used = s.h * p.k + s.recv - x * p.k;
        if (r.used < -EPS) err.push(ptName(p) + ': lượng đã dùng ra số âm (' + fQty(r.used, p.u) + '). Kiểm tra số đo, hoặc có lần nhận chưa ghi.');
      }
    } else {
      r.used = x; r.stock = s.q - x;
      if (r.stock < -EPS) err.push(ptName(p) + ': dùng nhiều hơn tồn. Chỉ còn ' + fQty(s.q, p.u) + '.');
    }
    if (close && r.used != null) { const a = avg7(p.id), d = rep.agg[p.id].used + r.used; if (a > 0 && d > 2 * a) warn.push(ptName(p) + ': cả ngày dùng ' + fQty(d, p.u) + ', gấp hơn 2 lần bình quân 7 ngày (' + fQty(a, p.u) + ').'); }
    rows.push(r);
  }
  const filled = Object.keys(f.vals).filter(id => f.vals[id] != null);
  if (close) {
    if (blank.length) err.push('Còn ' + blank.length + ' ô hóa chất chưa điền: ' + blank.slice(0, 4).join('; ') + (blank.length > 4 ? '…' : '') + '.');
    const o = f.ops.DEMI || {};
    if (o.meter == null || o.lv == null) err.push('Nước khử khoáng: điền chỉ số công tơ và mức bồn nước demin.');
    const d = demiCalc(f.ops, f.manual);
    if (d && d.back) { if (d.prod == null) err.push('Công tơ nhỏ hơn lần trước. Nhập sản lượng nước demin của ngày bằng tay.'); else { warn.push('Công tơ nước demin nhỏ hơn lần trước, đang dùng sản lượng nhập tay.'); needReason = needReason || 'Lý do công tơ giảm'; } }
    const ca = shiftsDone(S.openDay); for (const c of ['N', 'C']) if (!ca.some(x => x.ca === c)) warn.push(CA[c] + ' chưa điền thông số ca.');
    /* Mọi VHV xử lý nước đều chốt được, không cần đúng kíp trực ca đêm (người dùng yêu cầu 22/12/2026) */
  } else {
    if (!filled.length) err.push('Chưa điền số đo nào.');
    const e1 = checkTime(f.t) || checkOrder(f.t, filled, st); if (e1) err.push(e1);
    if (blank.length && filled.length) warn.push('Còn ' + blank.length + ' ô chưa điền, sẽ ghi là chưa đo.');
  }
  return { rows, err, warn, needReason, blank };
}
const isLate = () => now() >= endOf(S.openDay) + S.cfg.ca[0] * 3600000;
const shiftsDone = day => actives().filter(e => e.type === 'read' && e.day === day).map(e => ({ ca: e.ca, by: e.by, t: e.t, n: Object.keys(e.vals).length }));
const cleanVals = v => Object.fromEntries(Object.entries(v).filter(([, x]) => x != null));
function doRead(u, f) {
  return mutate(() => {
    need(u.role, 'VHV'); const r = planRead(f, false); must(r.err[0]);
    const e = { id: S.seq++, type: 'read', t: f.t, day: dayOf(f.t), ca: f.ca, vals: cleanVals(f.vals), ops: f.ops, by: u.name, at: now() };
    S.ev.push(e); log(u, 'Thông số ca', CA[f.ca] + ' ngày ' + fDay(e.day) + ', ' + Object.keys(e.vals).length + ' số đo'); return e;
  });
}
function doClose(u, f) {
  return mutate(() => {
    need(u.role, 'VHV'); const r = planRead(f, true); must(r.err[0]);
    if (r.needReason && !(f.reason || '').trim()) throw new Error('Cần ghi lý do: ' + r.needReason.toLowerCase() + '.');
    const day = S.openDay, demi = demiCalc(f.ops, f.manual);
    const e = { id: S.seq++, type: 'close', t: endOf(day), day, vals: cleanVals(f.vals), ops: f.ops, manual: f.manual ?? null, by: u.name, at: now() };
    const late = isLate();
    S.ev.push(e);
    const rep = buildReport(day); const ver = S.closes.filter(c => c.day === day).length + 1;
    Object.assign(rep, { closed: true, ver, by: u.name, at: now(), late, reason: f.reason || '', demi });
    S.closes.forEach(c => { if (c.day === day) c.old = true; });
    S.closes.push(rep); S.openDay = addDay(day, 1); if (S.redoMap) delete S.redoMap[day];
    log(u, 'Chốt ngày', fDay(day) + (ver > 1 ? ', lần ' + ver : '') + (late ? ', chốt muộn' : ''));
    notify(['TK', 'KTV', 'LD', 'TC'], 'Báo cáo hóa chất ngày ' + fDay(day) + (ver > 1 ? ' (sửa đổi lần ' + ver + ')' : '') + ' đã chốt.', 'report:' + day);
    return rep;
  });
}

/* ---------- Báo cáo ---------- */
function buildReport(day) {
  const r = replay(day), evs = actives().filter(e => e.day === day), hLast = evs.filter(e => e.type === 'read' || e.type === 'close').pop();
  return {
    day, closed: false,
    rows: S.pts.map(p => { const a = r.agg[p.id], o = r.open[p.id], s = r.st[p.id]; return { id: p.id, sys: p.sys, chem: p.chem, u: p.u, open: stock(p, o), openH: isLevel(p) ? o.h : null, in: a.in, out: a.out, used: a.used, var: a.var, close: stock(p, s), closeH: isLevel(p) ? (isBulk(p) ? s.h : estH(p, s)) : null, low: p.low > 0 && stock(p, s) < p.low }; }),
    ops: hLast ? hLast.ops : {}, demi: null,
    ins: evs.filter(e => e.type === 'in').map(e => ({ t: e.t, p: e.p, v: e.v, plate: e.plate, files: e.files, by: e.by, note: e.note, prop: e.prop })),
    shifts: evs.filter(e => e.type === 'read').map(e => ({ ca: e.ca, by: e.by, t: e.t }))
  };
}
const closedRep = day => S.closes.find(c => c.day === day && !c.old);
const getReport = day => closedRep(day) || buildReport(day);
const lastClosed = n => S.closes.filter(c => !c.old).sort((a, b) => a.day < b.day ? 1 : -1).slice(0, n);
function avg7(id) { const c = lastClosed(7); return c.length ? c.reduce((s, r) => s + (r.rows.find(x => x.id === id) || { used: 0 }).used, 0) / c.length : 0; }
/* Dự báo cho một điểm nhận hàng: cộng cả tồn ở các hệ thống dùng chung nguồn đó */
function forecast(p, st) {
  const ds = isBulk(p) ? dests(p) : [p];
  let total = isBulk(p) ? stock(p, st[p.id]) : 0, use = 0;
  for (const d of ds) { total += convert(stock(d, st[d.id]), d, p); use += convert(avg7(d.id), d, p); }
  return { total, use, days: use > 0 ? total / use : null, free: isLevel(p) ? Math.max(0, maxH(p) * p.k - stock(p, st[p.id])) : null };
}

/* ---------- Hủy phiếu, mở lại ngày ---------- */
function canCancel(e, st) {
  if (e.cancel || e.type === 'close') return 'Không hủy được.';
  if (e.day !== S.openDay) return 'Ngày đã chốt.';
  return evIds(e).every(id => st[id].lastId === e.id) ? '' : 'Có phiếu mới hơn trên cùng bồn, cần hủy phiếu đó trước.';
}
function doCancel(u, id, reason) {
  mutate(() => {
    need(u.role, 'VHV'); const e = S.ev.find(x => x.id === id); must(canCancel(e, current())); if (!reason.trim()) throw new Error('Cần ghi lý do hủy.');
    e.cancel = { by: u.name, t: now(), reason }; log(u, 'Hủy phiếu', 'Phiếu ' + id + ': ' + reason);
  });
}
/* VHV chọn một ngày đã chốt để mở lại và nhập lại (người dùng yêu cầu 22/12/2026). Các ngày sau đó cũng mở lại, chốt lại lần lượt. */
function reopenFrom(u, day, reason) {
  return mutate(() => {
    need(u.role, 'VHV'); if (!reason || !reason.trim()) throw new Error('Cần ghi lý do.');
    const cl = actives().filter(e => e.type === 'close' && e.day >= day);
    if (!day || day >= S.openDay || !cl.length) throw new Error('Chọn một ngày đã chốt.');
    S.redoMap = S.redoMap || {};
    for (const e of cl) { e.cancel = { by: u.name, t: now(), reason: 'Mở lại để nhập lại: ' + reason }; S.redoMap[e.day] = { vals: e.vals, ops: e.ops, manual: e.manual }; }
    const n = cl.length; S.openDay = day; S.redo = null;
    log(u, 'Mở lại ngày đã chốt', fDay(day) + (n > 1 ? ' và ' + (n - 1) + ' ngày sau' : '') + ': ' + reason);
    notify(['TK', 'LD'], u.name + ' mở lại ngày ' + fDay(day) + ' để nhập lại' + (n > 1 ? ' (' + n + ' ngày cần chốt lại)' : '') + '.', 'home');
    return n;
  });
}
function reqReopen(u, day, reason) {
  mutate(() => {
    need(u.role, 'VHV'); if (day !== addDay(S.openDay, -1)) throw new Error('Chỉ xin sửa được ngày chốt gần nhất.');
    if (S.reopen.some(r => r.day === day && r.st === 'cho')) throw new Error('Đã có yêu cầu đang chờ.');
    S.reopen.push({ id: S.seq++, day, reason, by: u.name, t: now(), st: 'cho' }); log(u, 'Xin sửa ngày đã chốt', fDay(day) + ': ' + reason);
    notify(['LD'], u.name + ' xin sửa ngày ' + fDay(day) + '.', 'home');
  });
}
function ansReopen(u, id, ok) {
  mutate(() => {
    need(u.role, 'LD'); const r = S.reopen.find(x => x.id === id); if (r.st !== 'cho') return;
    if (ok) {
      if (r.day !== addDay(S.openDay, -1)) throw new Error('Đã chốt thêm ngày mới, không mở lại được ngày này.');
      if (actives().some(e => e.day > r.day)) throw new Error('Ngày ' + fDay(S.openDay) + ' đã có phiếu. VHV cần hủy các phiếu đó trước khi mở lại ngày ' + fDay(r.day) + '.');
      const e = actives().filter(x => x.type === 'close').pop();
      e.cancel = { by: u.name, t: now(), reason: 'Mở lại để sửa: ' + r.reason }; S.openDay = r.day; S.redo = { vals: e.vals, ops: e.ops, manual: e.manual };
    }
    r.st = ok ? 'duyet' : 'tuchoi'; log(u, ok ? 'Cho mở lại ngày' : 'Không cho mở lại ngày', fDay(r.day));
    notify(['VHV'], 'Yêu cầu sửa ngày ' + fDay(r.day) + (ok ? ' được chấp nhận. Sửa rồi chốt lại.' : ' bị từ chối.'), ok ? 'close' : 'home');
  });
}

/* ---------- Đề xuất ---------- */
const propGot = id => S.ev.filter(e => !e.cancel && e.type === 'in' && e.prop === id).reduce((a, e) => a + e.v, 0);
function propState(q) { if (q.st !== 'duyet') return { nhap: 'Nháp', cho: 'Chờ duyệt', tuchoi: 'Từ chối', tralai: 'Trả lại' }[q.st]; const g = propGot(q.id); return g >= q.qty - EPS ? 'Hoàn thành' : g > 0 ? 'Đang nhận hàng' : 'Đã duyệt'; }
function saveProp(u, f, send) {
  return mutate(() => {
    need(u.role, 'KTV'); if (!(f.qty > 0)) throw new Error('Nhập số lượng lớn hơn 0.'); if (!f.need) throw new Error('Chọn ngày cần hàng.'); if (!f.why.trim()) throw new Error('Ghi lý do đề xuất.');
    let q = f.id && S.props.find(x => x.id === f.id);
    if (q && !['nhap', 'tralai'].includes(q.st)) throw new Error('Đề xuất đã gửi, không sửa được.');
    if (!q) { q = { id: ++S.propNo, by: u.name, log: [] }; S.props.push(q); }
    Object.assign(q, { p: f.p, qty: f.qty, need: f.need, why: f.why, st: send ? 'cho' : 'nhap', t: now() });
    q.log.push({ t: now(), u: u.name, x: send ? 'Gửi duyệt' : 'Lưu nháp' }); log(u, send ? 'Gửi đề xuất' : 'Lưu đề xuất', 'Số ' + q.id + ', ' + ptName(pt(f.p)) + ' ' + fQty(f.qty, pt(f.p).u));
    if (send) notify(['LD'], 'Đề xuất số ' + q.id + ' chờ duyệt: ' + ptName(pt(q.p)) + ' ' + fQty(q.qty, pt(q.p).u) + '.', 'prop'); return q;
  });
}
function ansProp(u, id, st, reason) {
  mutate(() => {
    need(u.role, 'LD'); const q = S.props.find(x => x.id === id); if (q.st !== 'cho') throw new Error('Đề xuất này đã được xử lý.');
    if (st !== 'duyet' && !reason.trim()) throw new Error('Cần ghi lý do.');
    q.st = st; const n = { duyet: 'Duyệt', tuchoi: 'Từ chối', tralai: 'Trả lại' }[st]; q.log.push({ t: now(), u: u.name, x: n + (reason ? ': ' + reason : '') });
    log(u, n + ' đề xuất', 'Số ' + id); notify(st === 'duyet' ? ['KTV', 'VHV'] : ['KTV'], 'Đề xuất số ' + id + ': ' + n.toLowerCase() + (reason ? ', ' + reason : '') + '.', st === 'duyet' ? 'prop' : 'prop');
  });
}

/* ---------- Định dạng và đọc số ---------- */
const fNum = (x, d, min) => x == null ? '–' : (Math.abs(x) < 0.5 * 10 ** -d ? 0 : x).toLocaleString('vi-VN', { maximumFractionDigits: d, minimumFractionDigits: min ?? d });
const dec = u => u === 'kg' ? 1 : 3;
const fQty = (x, u) => x == null ? '–' : fNum(x, dec(u), u === 'kg' ? 0 : 3) + ' ' + u;
const fDay = d => d.split('-').reverse().join('/');
const fTime = t => { const d = new Date(t); return pad(d.getHours()) + 'h' + pad(d.getMinutes()) + ' ' + pad(d.getDate()) + '/' + pad(d.getMonth() + 1); };
/* big = kg hoặc công tơ: "1.500" hiểu là một nghìn rưỡi. Còn lại dấu chấm và dấu phẩy đều là phần thập phân.
   Trả về null nếu trống, NaN nếu sai. */
function readNum(str, big) {
  let s = String(str ?? '').replace(/\s/g, ''); if (!s) return null;
  if (big && /^\d{1,3}(\.\d{3})+(,\d+)?$/.test(s)) s = s.replace(/\./g, '');
  s = s.replace(',', '.'); return /^\d+(\.\d+)?$/.test(s) ? parseFloat(s) : NaN;
}

/* ---------- Dữ liệu ban đầu ---------- */
function makePts() {
  return PT_DEF.map(([sys, chem, u, D, H, cap, kks, k, low]) => ({ id: sys + '_' + chem, sys, chem, u, D, H, cap, kks, fix: k || 0, k: k || (D ? Math.PI * D * D / 4 : 0), low, direct: ['CPAM', 'CHEL', 'CAT', 'ANI'].includes(chem) }));
}
function blank(openDay, init) {
  return {
    cfg: { ca: [7, 15, 23], tol: 2, rho: 1400, off: 0, lich: { ...CA_KIP } }, pts: makePts(), init, openDay, sample: false,
    users: makeUsers(), nk: [],
    ev: [], closes: [], props: [], notes: [], audit: [], reopen: [], low: {}, remind: {}, redo: null, seq: 1, propNo: 0
  };
}
/* 10 ngày số liệu giả định, đi qua đúng các hàm tính ở trên */
function seed() {
  const today = dayOf(Date.now()), d0 = addDay(today, -10);
  const USE = { DEMI_HCl: .35, DEMI_NaOH: .3, WT_NaOCl: .12, WT_NaOH: .2, PW_NaOCl: .04, WWT_HCl: .08, WWT_NaOH: .07, WWT_NaOCl: .06, NT_HCl: .2, NT_NaOH: .5, NT_NaOCl: .2, NT_CHEL: .06, NT_FeCl3: .4, NT_APAM: 25, WT_APAM: 6, WWT_APAM: 3, WT_ALUM: 60, WWT_ALUM: 25, WWT_CPAM: 4, SWT_NaOCl: .03 };
  const init = { p: { BT_HCl: 2.2, BT_NaOH: 2.6, BT_NaOCl: 6.5, BT_FeCl3: 5, BT_APAM: 600, BT_ALUM: 1500, DEMI_CAT: 500, DEMI_ANI: 500, WWT_CPAM: 60 }, ops: { DEMI: { meter: 764000, lv: 13 } } };
  S = blank(d0, init); S.sample = true;
  const capOf = p => p.cap || (isLevel(p) ? 600 : USE[p.id] * 12), truth = {};
  for (const p of S.pts) if (USE[p.id]) { if (init.p[p.id] == null) init.p[p.id] = isLevel(p) ? Math.floor(capOf(p) * .6 / p.k * 100) / 100 : Math.round(capOf(p) * .6); truth[p.id] = isLevel(p) ? init.p[p.id] * p.k : init.p[p.id]; }
  let r = 7; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
  const U = id => S.users.filter(x => x.role === 'VHV')[{ vhv1: 0, vhv2: 2, vhv3: 4 }[id]], real = Date.now();
  const at = t => { S.cfg.off = t - Date.now(); };
  const put = (type, t, x, by) => S.ev.push({ id: S.seq++, type, t, day: dayOf(t), by: U(by).name, at: t, ...x });
  let meter = 764000, lv = 13;
  for (let d = d0; d < today; d = addDay(d, 1)) {
    const n = Math.round((startOf(d) - startOf(d0)) / 864e5), use = {};
    for (const id in USE) use[id] = USE[id] * (.8 + .4 * rnd());
    if (n === 4) put('in', atTime(d, 8, 40), { p: 'BT_HCl', v: 10, h1: null, plate: 'XE MẪU 01', note: 'Số liệu mẫu', files: [] }, 'vhv1');
    if (n === 6) put('in', atTime(d, 9, 5), { p: 'BT_FeCl3', v: 3.5, h1: null, plate: 'XE MẪU 02', note: 'Số liệu mẫu', files: [] }, 'vhv1');
    let st = current(), min = 10;
    for (const b of S.pts.filter(isBulk)) for (const q of dests(b)) {
      if (truth[q.id] - use[q.id] >= capOf(q) * .35) continue;
      const s = st[b.id]; let src = convert(capOf(q) * .75 - truth[q.id], q, b), x;
      if (isLevel(b)) { const h1 = Math.round((s.h - src / b.k) * 100) / 100; if (h1 >= s.h || h1 < .2) continue; src = b.k * (s.h - h1); x = { h0: s.h, h1 }; }
      else { const step = b.u === 'kg' ? 25 : .1; src = Math.min(Math.round(src / step) * step, Math.floor(s.q / step) * step); if (src <= 0) continue; x = { h0: null, h1: null }; }
      const v = convert(src, b, q); put('out', atTime(d, 9, min++), { p: b.id, v: src, to: [{ p: q.id, src, v }], note: '', ...x }, 'vhv1'); truth[q.id] += v; st = current();
    }
    const read = part => { const vals = {}; for (const id in USE) { const p = pt(id), w = isLevel(p) ? use[id] * part : Math.round(use[id] * part); truth[id] -= w; vals[id] = isLevel(p) ? Math.floor(truth[id] / p.k * 100) / 100 : w; } st = current(); vals.BT_HCl = Math.round(st.BT_HCl.h * 100) / 100; vals.BT_NaOH = Math.round(st.BT_NaOH.h * 100) / 100; return vals; };
    put('read', atTime(d, 14, 45), { ca: 'N', vals: read(.4), ops: {} }, 'vhv1');
    put('read', atTime(d, 22, 45), { ca: 'C', vals: read(.35), ops: {} }, 'vhv2');
    const vals = read(.25); vals.DEMI_CAT = 0; vals.DEMI_ANI = 0;
    meter += 900 + Math.round(200 * rnd()); lv = Math.round((11 + 3 * rnd()) * 100) / 100;
    const ops = { DEMI: { meter, lv, hA: 12, qA: 45, hB: 10, qB: 45 }, WT: { hA: 14, qA: 60, hB: 10, qB: 60, lv: 14.2 }, WWT: { h: 6, q: 30, lv: 2.5 }, NT: { h: 8, q: 50, lv: 3 }, SWT: { h: 10, q: 5, lv: 1.8 } };
    const demi = demiCalc(ops, null);
    put('close', endOf(d), { vals, ops, manual: null }, 'vhv3'); const rep = buildReport(d);
    Object.assign(rep, { closed: true, ver: 1, by: U('vhv3').name, at: endOf(d) + 12 * 60000, late: false, reason: '', demi }); S.closes.push(rep); S.openDay = addDay(d, 1);
  }
  at(Date.now()); S.cfg.off = 0;
  S.audit.push({ t: real, u: 'Hệ thống', r: '', act: 'Tạo số liệu mẫu', detail: '10 ngày, không phải số liệu thật' });
  checkLow();
}

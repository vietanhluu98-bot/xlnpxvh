/* Tài khoản, mật khẩu và lịch trực ca. */
'use strict';

/* ---------- Tên đăng nhập: EVNNĐQT/ + chữ đầu của họ + chữ đầu từng tên đệm + tên ---------- */
const PREFIX = 'EVNNĐQT/';
const plain = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D');
function makeLogin(name, taken) {
  const w = plain(name).replace(/\(.*?\)/g, ' ').trim().toUpperCase().split(/\s+/).filter(Boolean);
  if (!w.length) return '';
  const base = w.length === 1 ? w[0] : w.slice(0, -1).map(x => x[0]).join('') + w[w.length - 1];
  let u = PREFIX + base, n = 2;
  while (taken && taken.includes(u)) u = PREFIX + base + n++;
  return u;
}
/* Gõ có dấu hay không dấu, có hay không có tiền tố, chữ hoa hay thường đều nhận */
const loginKey = s => plain(String(s || '').trim()).toUpperCase().replace(/^EVNNDQT\s*[\/\\]\s*/, '');

/* ---------- SHA-256 (viết sẵn để chạy được cả khi mở file trực tiếp) ---------- */
function sha256(str) {
  const K = [0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da, 0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070, 0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2];
  const b = new TextEncoder().encode(str), l = b.length, n = ((l + 9 + 63) >> 6) << 6, m = new Uint8Array(n);
  m.set(b); m[l] = 0x80; const dv = new DataView(m.buffer); dv.setUint32(n - 4, l * 8); dv.setUint32(n - 8, Math.floor(l / 0x20000000));
  const H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19], W = new Uint32Array(64), r = (x, k) => (x >>> k) | (x << (32 - k));
  for (let o = 0; o < n; o += 64) {
    for (let i = 0; i < 16; i++) W[i] = dv.getUint32(o + i * 4);
    for (let i = 16; i < 64; i++) W[i] = (W[i - 16] + (r(W[i - 15], 7) ^ r(W[i - 15], 18) ^ (W[i - 15] >>> 3)) + W[i - 7] + (r(W[i - 2], 17) ^ r(W[i - 2], 19) ^ (W[i - 2] >>> 10))) >>> 0;
    let [a, b2, c, d, e, f, g, h] = H;
    for (let i = 0; i < 64; i++) {
      const t1 = (h + (r(e, 6) ^ r(e, 11) ^ r(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + W[i]) >>> 0, t2 = ((r(a, 2) ^ r(a, 13) ^ r(a, 22)) + ((a & b2) ^ (a & c) ^ (b2 & c))) >>> 0;
      h = g; g = f; f = e; e = (d + t1) >>> 0; d = c; c = b2; b2 = a; a = (t1 + t2) >>> 0;
    }
    H[0] += a; H[1] += b2; H[2] += c; H[3] += d; H[4] += e; H[5] += f; H[6] += g; H[7] += h; for (let i = 0; i < 8; i++) H[i] >>>= 0;
  }
  return H.map(x => x.toString(16).padStart(8, '0')).join('');
}
const DEF_PW = '123456';
const newSalt = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
function setPw(u, pw) { u.salt = newSalt(); u.pw = sha256(u.salt + '|' + pw); }
const checkPw = (u, pw) => u.pw === sha256(u.salt + '|' + pw);

/* ---------- Danh sách ban đầu, theo Phụ lục 1 tháng 12/2026 của PXVH ---------- */
const ROSTER = [
  ['VHV', 'A', 'Trương Quốc Đạt'], ['VHV', 'A', 'Đinh Thế Nam'], ['VHV', 'B', 'Đặng Thanh Ngọc'], ['VHV', 'B', 'Trần Ngọc Tuấn'],
  ['VHV', 'C', 'Nguyễn Văn Thuyết'], ['VHV', 'C', 'Trần Văn Hiếu'], ['VHV', 'D', 'Đậu Văn Tuấn'], ['VHV', 'D', 'Dương Mạnh Khang'],
  ['VHV', 'E', 'Đào Mạnh Cường'], ['VHV', 'E', 'Nguyễn Ngọc Thành Quang'],
  ['TK', 'A', 'Nguyễn Khôi Nguyên'], ['TK', 'B', 'Lưu Việt Anh'], ['TK', 'C', 'Lê Nguyên Ngọc'], ['TK', 'D', 'Đậu Trọng Hoà'], ['TK', 'E', 'Nguyễn Xuân Quang'],
  ['TC', 'A', 'Đinh Minh Hiển'], ['TC', 'B', 'Nguyễn Anh Tuấn'], ['TC', 'C', 'Nguyễn Văn Hiếu'], ['TC', 'D', 'Lê Đình Đức'], ['TC', 'D', 'Lê Văn Hướng'],
  ['TC', 'E', 'Võ Chí Công'], ['TC', 'E', 'Đặng Hiệp'],
  ['LD', '', 'Phạm Tùng Quân'], ['LD', '', 'Bùi Quốc Phùng'],
  /* Vận hành viên khu vực lò máy: [vai trò, kíp, tên, , khu vực]. TH: trạm tuần hoàn, nhà Clo; CPP: CPP, khí nén, H2, lò hơi phụ; XI: thải xỉ, tro bay, NH3 */
  ...[['A', 'Nguyễn Thành Trung'], ['A', 'Đào Ngọc Văn'], ['B', 'Nguyễn Văn Tuấn'], ['B', 'Cao Niên Hà'], ['C', 'Lê Hải Phong'], ['C', 'Đinh Hoàng Giang'],
    ['D', 'Nguyễn Hữu Sỹ'], ['D', 'Nguyễn Duy Cường'], ['E', 'Phạm Tiến Sỹ'], ['E', 'Trịnh Dương Thọ']].map(([k, n]) => ['VHK', k, n, null, 'TH']),
  ...[['A', 'Ngô Quang Duy'], ['A', 'Đỗ Thế Nam'], ['B', 'Hồ Hữu Nguyên'], ['B', 'Trần Văn Đức'], ['C', 'Nguyễn Văn Hoàng'], ['C', 'Nguyễn Quốc Bảo'],
    ['D', 'Trương Hồng Quang'], ['D', 'Lê Tùng Lâm'], ['E', 'Nguyễn Văn Định'], ['E', 'Lê Minh Hiếu']].map(([k, n]) => ['VHK', k, n, null, 'CPP']),
  ...[['A', 'Lê Văn Tiến'], ['A', 'Nguyễn Văn Dũng'], ['A', 'Lê Minh Hoàng'], ['B', 'Võ Việt Dũng'], ['B', 'Phan Huy Sang'], ['C', 'Phạm Nam Đức'], ['C', 'Nguyễn Quốc Đạt'], ['C', 'Nguyễn Khánh Hưng'],
    ['D', 'Lê Tuấn Anh'], ['D', 'Trần Thái Hoàng'], ['D', 'Nguyễn Văn Đạt'], ['E', 'Nguyễn Huy Quốc'], ['E', 'Nguyễn Hồng Công']].map(([k, n]) => ['VHK', k, n, null, 'XI']),
  /* Trưởng kíp lò máy: chỉ xem sổ hóa chất lò máy */
  ['TKLM', 'A', 'Trần Đức Trung'], ['TKLM', 'B', 'Phan Văn Anh'], ['TKLM', 'C', 'Nguyễn Xuân Dũng'], ['TKLM', 'D', 'Nguyễn Hoàng Việt'], ['TKLM', 'E', 'Lê Văn Hiền'],
  ['KTV', '', 'Kỹ thuật viên điện', 'KTVDIEN'], ['LD', '', 'Lãnh đạo PX', 'LANHDAOPX'], ['QT', '', 'Quản trị', 'QUANTRI']
];
function makeUsers() {
  const out = [];
  for (const [role, kip, name, fixed, area] of ROSTER) {
    const login = fixed ? PREFIX + fixed : makeLogin(name, out.map(u => u.login));
    const u = { id: 'u' + (out.length + 1), name, role, kip, login, on: true, must: true }; if (area) u.area = area; setPw(u, DEF_PW); out.push(u);
  }
  return out;
}
/* Máy chủ lưu chung có nhận tài khoản vận hành viên khu vực chưa (dong-bo.js cập nhật) */
var KV_SRV = 9; // 0: máy chủ cũ; 1: nhận VHK; 2: nhận VHK và TKLM
/* Dữ liệu cũ chưa có tài khoản thì bổ sung */
/* Đặt lại mật khẩu về mặc định từ xa: mỗi dòng [mã lần đặt lại, tên đăng nhập]. Mỗi mã chỉ áp dụng một lần trên mỗi máy. */
const PW_RESET = [['r20261220a', 'EVNNĐQT/TVTUAN'], ['r20261222a', 'EVNNĐQT/DMCUONG']];
function fixUsers(S) {
  if (!S.users.every(u => u.login)) { S.users = makeUsers(); return true; }
  let rs = false; S.pwReset = S.pwReset || [];
  for (const [code, login] of PW_RESET) {
    if (S.pwReset.includes(code)) continue;
    const u = S.users.find(x => loginKey(x.login) === loginKey(login));
    if (u) { setPw(u, DEF_PW); u.must = true; u.on = true; }
    S.pwReset.push(code); rs = true;
  }
  /* Người mới thêm vào danh sách ban đầu thì bổ sung, giữ nguyên tài khoản đang có */
  let ch = false, n = S.users.reduce((m, u) => Math.max(m, +String(u.id).slice(1) || 0), 0);
  for (const [role, kip, name, fixed, area] of ROSTER) {
    if (fixed || S.users.some(u => u.name === name)) continue;
    if ((role === 'VHK' && KV_SRV < 1) || (role === 'TKLM' && KV_SRV < 2)) continue; // máy chủ bản cũ chưa nhận tài khoản mới
    const u = { id: 'u' + (++n), name, role, kip, login: makeLogin(name, S.users.map(x => x.login)), on: true, must: true }; if (area) u.area = area;
    setPw(u, DEF_PW); S.users.push(u); ch = true;
  }
  return ch || rs;
}

/* ---------- Lịch trực ca: chu kỳ 10 ngày theo Phụ lục 2, bắt đầu 01/12/2026 ---------- */
const CA_KIP = { start: '2026-12-01', N: 'BBCCDDEEAA', C: 'CDDEEAABBC', D: 'AABBCCDDEE' };
const KIPS = ['A', 'B', 'C', 'D', 'E'];
const lich = () => (S && S.cfg.lich) || CA_KIP;
function kipOf(day, ca) {
  const L = lich(), seq = L[ca], n = Math.round((startOf(day) - startOf(L.start)) / 864e5);
  return seq[((n % seq.length) + seq.length) % seq.length];
}
/* Ca và ngày lịch của thời điểm t: trước 07h thuộc ca đêm của hôm trước */
function shiftAt(t) {
  const ca = caOf(t), h = new Date(t).getHours(), day = ca === 'D' && h < S.cfg.ca[0] ? dayOf(t - 864e5) : dayOf(t);
  return { ca, day, kip: kipOf(day, ca) };
}
const kipPeople = (kip, role) => S.users.filter(u => u.on && u.kip === kip && (!role || u.role === role));

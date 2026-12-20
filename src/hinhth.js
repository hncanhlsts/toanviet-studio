// Hình học Toán 1 – 5 (theo mục lục sách Toán Kết nối tri thức): thêm vào HinhSGK, mỗi loại ghi lớp (lop)
(function (root) {
  'use strict';
  const H = typeof module !== 'undefined' && module.exports ? require('./hinhsgk.js') : root.HinhSGK;
  const { Ve, F, num } = H;
  const NEN = '#d6eaf8', VIEN = '#2471a3', DO = '#c0392b';
  const so = (v) => String(Math.round(v * 100) / 100).replace('.', ',');
  const ds = (t) => String(t || '').split(/[;\n]/).map((x) => x.trim()).filter(Boolean).map(num);
  const duong = (v, ten) => { const x = num(v); if (!(x > 0) || x > 1000) throw new Error(ten + ' phải là số dương, không quá 1000'); return x; };
  const cham = (V, x, y, ten, dx, dy) => { V.circle(x, y, 3.2, V.color, V.color); if (ten) V.text(x + (dx || 0), y + (dy === undefined ? -V.size : dy), ten, { size: V.size }); };
  // kí hiệu góc vuông tại (x, y) theo hai hướng đơn vị u, v
  const vuongGoc = (V, x, y, u, v) => V.path(`M${x + u[0] * 12},${y + u[1] * 12}L${x + (u[0] + v[0]) * 12},${y + (u[1] + v[1]) * 12}L${x + v[0] * 12},${y + v[1] * 12}`, DO, 1.3);
  const cung = (V, x, y, r, do_) => { const B = [x + r * Math.cos(do_ * Math.PI / 180), y - r * Math.sin(do_ * Math.PI / 180)]; V.path(`M${x + r},${y}A${r},${r} 0 0 0 ${B[0].toFixed(1)},${B[1].toFixed(1)}`, DO, 1.3); };
  // các dòng lời giải dưới hình; trả bề rộng, chiều cao mới
  const giai = (V, dong, W, h) => { const s = V.size; dong.forEach((t) => { V.text(4, h + s * 0.6, t, { ax: 'l', color: DO }); W = Math.max(W, t.length * (s - 2) * 0.56 + 8); h += s * 1.7; }); return [W, h + 4]; };

  // ---------- lớp 1 ----------
  function coban(o) {
    const V = Ve(o), s = V.size, chon = o.loai || 'tatca';
    const hinh = [
      ['vuong', 'Hình vuông', (x) => V.poly([[x + 12, 12], [x + 102, 12], [x + 102, 102], [x + 12, 102]], o.to ? '#f9e79f' : 'none', null, 2)],
      ['tron', 'Hình tròn', (x) => V.circle(x + 57, 57, 47, o.to ? '#f5b7b1' : 'none')],
      ['tamgiac', 'Hình tam giác', (x) => V.poly([[x + 57, 10], [x + 108, 102], [x + 6, 102]], o.to ? '#abebc6' : 'none', null, 2)],
      ['chunhat', 'Hình chữ nhật', (x) => V.poly([[x + 2, 24], [x + 112, 24], [x + 112, 92], [x + 2, 92]], o.to ? '#aed6f1' : 'none', null, 2)],
    ].filter((h) => chon === 'tatca' || h[0] === chon);
    hinh.forEach(([, ten, ve], i) => { ve(i * 135); if (o.ten) V.text(i * 135 + 57, 102 + s, ten); });
    return V.out(hinh.length * 135 - 20, o.ten ? 110 + s * 2 : 114);
  }
  // bộ xếp hình bảy mảnh (lưới 4 × 4)
  function xephinh(o) {
    const V = Ve(o), k = 55, lech = o.roi ? 0.32 : 0;
    const manh = [
      [[[0, 0], [4, 0], [2, 2]], '#f5b7b1'], [[[0, 0], [2, 2], [0, 4]], '#aed6f1'], [[[4, 0], [4, 2], [3, 3], [3, 1]], '#f9e79f'],
      [[[3, 1], [3, 3], [2, 2]], '#d7bde2'], [[[2, 2], [3, 3], [2, 4], [1, 3]], '#abebc6'], [[[1, 3], [2, 4], [0, 4]], '#fad7a0'], [[[4, 2], [4, 4], [2, 4]], '#a3e4d7'],
    ];
    manh.forEach(([p, mau]) => { const cx = p.reduce((t, q) => t + q[0], 0) / p.length - 2, cy = p.reduce((t, q) => t + q[1], 0) / p.length - 2; V.poly(p.map(([x, y]) => [(x + cx * lech + 2 * lech + 0.1) * k, (y + cy * lech + 2 * lech + 0.1) * k]), mau, null, 1.6); });
    const c = (4 + 4 * lech + 0.2) * k;
    return V.out(c, c);
  }
  // ---------- lớp 2 ----------
  function duongLop2(o) {
    const V = Ve(o), s = V.size, chon = o.loai || 'tatca';
    const muc = [
      ['diem', 'Điểm A, điểm B', (y) => { cham(V, 60, y, 'A'); cham(V, 190, y, 'B'); }],
      ['doan', 'Đoạn thẳng AB', (y) => { V.line(40, y, 230, y, null, 1.8); cham(V, 40, y, 'A'); cham(V, 230, y, 'B'); }],
      ['duongthang', 'Đường thẳng AB', (y) => { V.line(8, y, 262, y, null, 1.8); cham(V, 70, y, 'A'); cham(V, 200, y, 'B'); }],
      ['duongcong', 'Đường cong', (y) => V.path(`M20,${y + 8}C70,${y - 42} 110,${y + 42} 160,${y}S230,${y - 24} 255,${y + 6}`, null, 1.8)],
      ['thanghang', 'Ba điểm A, B, C thẳng hàng', (y) => { V.line(8, y, 262, y, null, 1.6); cham(V, 40, y, 'A'); cham(V, 130, y, 'B'); cham(V, 225, y, 'C'); }],
    ].filter((m) => chon === 'tatca' || m[0] === chon);
    muc.forEach(([, ten, ve], i) => { const y = 34 + i * 78; ve(y); if (o.ten) V.text(135, y + s * 1.7, ten); });
    return V.out(270, muc.length * 78 + 4);
  }
  function gapkhuc(o) {
    const d = ds(o.doan);
    if (d.length < 2 || d.length > 6 || d.some((x) => !(x > 0))) throw new Error('Nhập độ dài 2 đến 6 đoạn, ví dụ: 3; 4; 2');
    const V = Ve(o), s = V.size, k = Math.min(40, 460 / d.reduce((a, b) => a + b, 0)), goc = [38, -34, 24, -40, 34, -28];
    const p = [[0, 0]];
    d.forEach((x, i) => { const a = goc[i] * Math.PI / 180, q = p[i]; p.push([q[0] + x * k * Math.cos(a), q[1] - x * k * Math.sin(a)]); });
    const x0 = Math.min(...p.map((q) => q[0])) - 24, y0 = Math.min(...p.map((q) => q[1])) - 34, P = p.map((q) => [q[0] - x0, q[1] - y0]);
    d.forEach((x, i) => { const A = P[i], B = P[i + 1]; V.line(A[0], A[1], B[0], B[1], VIEN, 2); const l = Math.hypot(B[0] - A[0], B[1] - A[1]), nx = -(B[1] - A[1]) / l, ny = (B[0] - A[0]) / l; V.text((A[0] + B[0]) / 2 + nx * 30, (A[1] + B[1]) / 2 + ny * 18, so(x) + ' ' + o.donvi); });
    P.forEach((q, i) => cham(V, q[0], q[1], 'ABCDEFG'[i]));
    let W = Math.max(...P.map((q) => q[0])) + 30, h = Math.max(...P.map((q) => q[1])) + s * 2;
    if (o.ketqua) [W, h] = giai(V, ['Độ dài: ' + d.map(so).join(' + ') + ' = ' + so(d.reduce((a, b) => a + b, 0)) + ' (' + o.donvi + ')'], W, h);
    return V.out(W, h);
  }
  function tugiac(o) {
    const V = Ve(o), p = [[40, 40], [220, 22], [252, 150], [18, 132]], ten = String(o.ten || 'ABCD').replace(/\s/g, '').slice(0, 4);
    V.poly(p, o.to ? NEN : 'none', VIEN, 2);
    p.forEach((q, i) => cham(V, q[0], q[1], ten[i] || '', i === 0 || i === 3 ? -13 : 13, i < 2 ? -10 : 14));
    return V.out(275, 175);
  }
  // ---------- lớp 3 ----------
  function trungdiem(o) {
    const V = Ve(o), s = V.size, a = duong(o.dai, 'Độ dài AB'), giua = o.loai === 'giua', k = 300 / a;
    const m = giua ? a * 0.3 : a / 2, y = 40, X = (x) => 30 + x * k;
    V.line(X(0), y, X(a), y, VIEN, 2);
    cham(V, X(0), y, 'A'); cham(V, X(a), y, 'B'); cham(V, X(m), y, 'M');
    if (!giua) [a / 4, 3 * a / 4].forEach((x) => V.line(X(x) - 3, y + 7, X(x) + 3, y - 7, DO, 1.6));
    V.text((X(0) + X(m)) / 2, y + s * 1.2, so(m) + ' ' + o.donvi); V.text((X(m) + X(a)) / 2, y + s * 1.2, so(a - m) + ' ' + o.donvi);
    let W = 360, h = y + s * 2.2;
    if (o.ketqua) [W, h] = giai(V, [giua ? 'M là điểm ở giữa hai điểm A và B' : 'M là trung điểm của đoạn thẳng AB'], W, h);
    return V.out(W, h);
  }
  function hinhtron(o) {
    const V = Ve(o), s = V.size, R = 100, c = 125, top = o.compa ? 70 : 0, y = c + top;
    V.circle(c, y, R, o.to ? NEN : 'none', VIEN);
    V.line(c - R, y, c + R, y, VIEN, 1.8);
    const M = [c - R * Math.cos(Math.PI / 3), y - R * Math.sin(Math.PI / 3)];
    V.line(c, y, M[0], M[1], DO, 1.8);
    cham(V, c, y, 'O', -4, s); cham(V, c - R, y, 'A', -13, 0); cham(V, c + R, y, 'B', 13, 0); cham(V, M[0], M[1], 'M', -8, -10);
    if (o.compa) { // com-pa: kim ở O, bút ở B
      const dinh = [c + R / 2, y - R * 1.4];
      V.line(dinh[0], dinh[1], c, y, '#566573', 3); V.line(dinh[0], dinh[1], c + R, y, '#566573', 3); V.circle(dinh[0], dinh[1], 7, '#aab7b8', '#566573'); V.line(dinh[0], dinh[1] - 7, dinh[0], dinh[1] - 24, '#566573', 5);
    }
    let W = 250, h = y + R + 25;
    if (o.ketqua) [W, h] = giai(V, ['Tâm O, bán kính OM', 'Đường kính AB gấp 2 lần bán kính'], W, h);
    return V.out(W, h);
  }
  function gocvuong(o) {
    const V = Ve(o), s = V.size, vuong = o.loai !== 'khong', O = [60, 190], a = (vuong ? 90 : 58) * Math.PI / 180;
    if (o.eke) { V.poly([[O[0], O[1]], [O[0] + 150, O[1]], [O[0], O[1] - 105]], 'rgba(244,208,63,0.35)', '#b7950b', 1.2); V.poly([[O[0] + 22, O[1] - 20], [O[0] + 80, O[1] - 20], [O[0] + 22, O[1] - 60]], '#ffffff', '#b7950b', 1); }
    V.line(O[0], O[1], O[0] + 200, O[1], VIEN, 2); V.line(O[0], O[1], O[0] + 165 * Math.cos(a), O[1] - 165 * Math.sin(a), VIEN, 2);
    if (vuong) vuongGoc(V, O[0], O[1], [1, 0], [0, -1]); else cung(V, O[0], O[1], 26, 58);
    cham(V, O[0], O[1], 'O', -12, 10); V.text(O[0] + 208, O[1], 'A', { size: s }); V.text(O[0] + 165 * Math.cos(a) + 10, O[1] - 165 * Math.sin(a) - 6, 'B', { size: s });
    let W = 290, h = 208;
    if (o.ketqua) [W, h] = giai(V, [(vuong ? 'Góc vuông' : 'Góc không vuông') + ' đỉnh O, cạnh OA, OB'], W, h);
    return V.out(W, h);
  }
  function chuvi(o) {
    const loai = o.loai || 'chunhat', d = ds(o.canh), can = { tamgiac: 3, tugiac: 4, chunhat: 2, vuong: 1 }[loai];
    if (d.length !== can || d.some((x) => !(x > 0))) throw new Error('Hình này cần ' + can + ' số đo' + (loai === 'chunhat' ? ' (dài; rộng)' : ''));
    let p, canh, ct, P;
    if (loai === 'tamgiac') {
      const [a, b, c] = d; if (a + b <= c || a + c <= b || b + c <= a) throw new Error('Ba số đo này không tạo được tam giác');
      const x = (a * a + c * c - b * b) / (2 * a); p = [[0, 0], [a, 0], [x, Math.sqrt(Math.max(0, c * c - x * x))]]; canh = [a, b, c]; P = a + b + c; ct = canh.map(so).join(' + ');
    } else if (loai === 'tugiac') { canh = d; p = [[0, 0], [6, 0.3], [5.2, 4.3], [0.6, 3.6]]; P = d.reduce((u, v) => u + v, 0); ct = d.map(so).join(' + ');
    } else { const a = d[0], b = loai === 'vuong' ? d[0] : d[1]; p = [[0, 0], [a, 0], [a, b], [0, b]]; canh = [a, b, a, b]; P = 2 * (a + b); ct = loai === 'vuong' ? so(a) + ' × 4' : '(' + so(a) + ' + ' + so(b) + ') × 2'; }
    const V = Ve(o), s = V.size, xs = p.map((q) => q[0]), ys = p.map((q) => q[1]), k = Math.min(280 / (Math.max(...xs) - Math.min(...xs)), 170 / (Math.max(...ys) - Math.min(...ys)));
    const Q = p.map((q) => [60 + (q[0] - Math.min(...xs)) * k, 30 + (Math.max(...ys) - q[1]) * k]);
    V.poly(Q, NEN, VIEN, 2);
    const g = [Q.reduce((u, q) => u + q[0] / Q.length, 0), Q.reduce((u, q) => u + q[1] / Q.length, 0)];
    Q.forEach((A, i) => { const B = Q[(i + 1) % Q.length], m = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], l = Math.hypot(m[0] - g[0], m[1] - g[1]) || 1; V.text(m[0] + (m[0] - g[0]) / l * 28, m[1] + (m[1] - g[1]) / l * 17, so(canh[i]) + ' ' + o.donvi); });
    let W = Math.max(...Q.map((q) => q[0])) + 60, h = Math.max(...Q.map((q) => q[1])) + 30;
    if (o.ketqua) [W, h] = giai(V, ['Chu vi: ' + ct + ' = ' + so(P) + ' (' + o.donvi + ')'], W, h);
    return V.out(W, h);
  }
  function dientich(o) {
    const c = num(o.cot), r = num(o.hang);
    if (![c, r].every((x) => Number.isInteger(x) && x >= 1 && x <= 20)) throw new Error('Số cột, số hàng là số tự nhiên từ 1 đến 20');
    const V = Ve(o), s = V.size, k = Math.min(36, 360 / c);
    for (let i = 0; i < r; i++) for (let j = 0; j < c; j++) V.poly([[2 + j * k, 2 + i * k], [2 + (j + 1) * k, 2 + i * k], [2 + (j + 1) * k, 2 + (i + 1) * k], [2 + j * k, 2 + (i + 1) * k]], NEN, VIEN, 1);
    let W = Math.max(c * k + 4, 200), h = r * k + 4;
    V.text(4, h + s, 'Mỗi ô vuông là 1 cm²', { ax: 'l' }); h += s * 1.8;
    if (o.ketqua) [W, h] = giai(V, ['Diện tích: ' + c + ' × ' + r + ' = ' + c * r + ' (cm²)'], W, h);
    return V.out(W, h);
  }
  // ---------- lớp 4 ----------
  function loaigoc(o) {
    const V = Ve(o), s = V.size, chon = o.loai || 'tatca';
    const muc = [['nhon', 'Góc nhọn', 50], ['vuong', 'Góc vuông', 90], ['tu', 'Góc tù', 130], ['bet', 'Góc bẹt', 180]].filter((m) => chon === 'tatca' || m[0] === chon);
    muc.forEach(([loai, ten, do_], i) => {
      const x0 = i * 190, O = [x0 + (loai === 'tu' ? 75 : loai === 'bet' ? 90 : 45), 110], a = do_ * Math.PI / 180, R = loai === 'bet' ? 80 : 100;
      V.line(O[0], O[1], O[0] + (loai === 'bet' ? 80 : 100), O[1], VIEN, 2); V.line(O[0], O[1], O[0] + R * Math.cos(a), O[1] - R * Math.sin(a), VIEN, 2);
      if (loai === 'vuong') vuongGoc(V, O[0], O[1], [1, 0], [0, -1]); else cung(V, O[0], O[1], 22, do_);
      cham(V, O[0], O[1], 'O', 0, s);
      if (o.sodo) V.text(O[0] + 34, O[1] - 34, do_ + '°', { color: DO });
      if (o.ten) V.text(x0 + 90, 110 + s * 2.4, ten);
    });
    return V.out(muc.length * 190, 110 + (o.ten ? s * 3.4 : s * 2));
  }
  function haiduong(o) {
    const V = Ve(o), ten = String(o.ten || 'AB; CD').split(';').map((t) => t.trim()), a = ten[0] || 'AB', b = ten[1] || 'CD', ss = o.loai === 'songsong';
    if (ss) {
      [[a, 50], [b, 130]].forEach(([t, y]) => { V.line(20, y, 300, y, VIEN, 2); cham(V, 60, y, t[0]); cham(V, 260, y, t[1]); });
      if (o.eke) [120, 210].forEach((x) => { V.line(x, 50, x, 130, DO, 1.2, true); vuongGoc(V, x, 130, [1, 0], [0, -1]); });
    } else {
      const O = [160, 110];
      if (o.eke) V.poly([O, [O[0] + 90, O[1]], [O[0], O[1] - 68]], 'rgba(244,208,63,0.35)', '#b7950b', 1.2);
      V.line(20, O[1], 300, O[1], VIEN, 2); V.line(O[0], 15, O[0], 200, VIEN, 2);
      vuongGoc(V, O[0], O[1], [1, 0], [0, -1]);
      cham(V, 40, O[1], a[0]); cham(V, 280, O[1], a[1]); cham(V, O[0], 30, b[0], -14, 0); cham(V, O[0], 188, b[1], -14, 0);
    }
    let W = 330, h = ss ? 160 : 210;
    if (o.ketqua) [W, h] = giai(V, ['Đường thẳng ' + a + (ss ? ' song song với ' : ' vuông góc với ') + 'đường thẳng ' + b], W, h);
    return V.out(W, h);
  }
  // ---------- lớp 5 ----------
  function tamgiac5(o) {
    const a = duong(o.day, 'Đáy'), h = duong(o.cao, 'Chiều cao'), loai = o.loai || 'nhon';
    const V = Ve(o), s = V.size, x = loai === 'vuong' ? 0 : loai === 'tu' ? -0.3 * a : 0.35 * a;
    const k = Math.min(280 / (a - Math.min(0, x)), 170 / h), X = (u) => 50 + (u - Math.min(0, x)) * k, y0 = 30 + h * k;
    const B = [X(0), y0], C = [X(a), y0], A = [X(x), 30], Hx = X(x);
    V.poly([A, B, C], NEN, VIEN, 2);
    if (x < 0) V.line(Hx, y0, B[0], y0, null, 1, true);
    if (loai !== 'vuong') V.line(A[0], A[1], Hx, y0, DO, 1.6);
    vuongGoc(V, Hx, y0, [1, 0], [0, -1]);
    V.text(A[0], 30 - s * 0.8, 'A', { size: s }); V.text(B[0] - 2, y0 + s, 'B', { size: s }); V.text(C[0] + 10, y0 + s, 'C', { size: s }); if (loai !== 'vuong') V.text(Hx, y0 + s, 'H', { size: s });
    V.text((B[0] + C[0]) / 2, y0 + s * 2.2, 'đáy ' + so(a) + ' ' + o.donvi);
    V.text(Hx + 6, (30 + y0) / 2 + s, so(h) + ' ' + o.donvi, { ax: 'l', color: DO });
    let W = C[0] + 60, cao = y0 + s * 3.2;
    if (o.ketqua) [W, cao] = giai(V, ['S = ' + so(a) + ' × ' + so(h) + ' : 2 = ' + so(a * h / 2) + ' (' + o.donvi + '²)'], W, cao);
    return V.out(W, cao);
  }
  function thang5(o) {
    const a = duong(o.daylon, 'Đáy lớn'), b = duong(o.daybe, 'Đáy bé'), h = duong(o.cao, 'Chiều cao');
    const V = Ve(o), s = V.size, x = o.vuong ? 0 : (a - b) * 0.4, x0 = Math.min(0, x), rong = Math.max(a, x + b) - x0;
    const k = Math.min(290 / rong, 160 / h), X = (u) => 40 + (u - x0) * k, y0 = 34 + h * k;
    const D = [X(0), y0], C = [X(a), y0], A = [X(x), 34], B = [X(x + b), 34];
    V.poly([A, B, C, D], NEN, VIEN, 2);
    if (!o.vuong) V.line(A[0], A[1], A[0], y0, DO, 1.6);
    vuongGoc(V, A[0], y0, [1, 0], [0, -1]);
    V.text(A[0] - 8, 26, 'A', { size: s }); V.text(B[0] + 8, 26, 'B', { size: s }); V.text(C[0] + 10, y0 + 6, 'C', { size: s }); V.text(D[0] - 10, y0 + 6, 'D', { size: s });
    V.text((A[0] + B[0]) / 2, 34 - s * 0.8, so(b) + ' ' + o.donvi); V.text((D[0] + C[0]) / 2, y0 + s * 1.3, so(a) + ' ' + o.donvi); V.text(A[0] + 6, (34 + y0) / 2, so(h) + ' ' + o.donvi, { ax: 'l', color: DO });
    let W = Math.max(C[0], B[0]) + 40, cao = y0 + s * 2.4;
    if (o.ketqua) [W, cao] = giai(V, ['S = (' + so(a) + ' + ' + so(b) + ') × ' + so(h) + ' : 2 = ' + so((a + b) * h / 2) + ' (' + o.donvi + '²)'], W, cao);
    return V.out(W, cao);
  }
  function tron5(o) {
    const r = duong(o.r, 'Bán kính'), V = Ve(o), s = V.size, c = 115;
    V.circle(c, c, 100, NEN, VIEN); V.line(c, c, c + 100, c, DO, 1.8); cham(V, c, c, 'O', -4, s);
    V.text(c + 50, c - s * 0.7, 'r = ' + so(r) + ' ' + o.donvi, { color: DO });
    let W = 230, h = 228;
    if (o.ketqua) [W, h] = giai(V, ['Chu vi: C = r × 2 × 3,14 = ' + so(r * 2 * 3.14) + ' (' + o.donvi + ')', 'Diện tích: S = r × r × 3,14 = ' + so(r * r * 3.14) + ' (' + o.donvi + '²)'], W, h);
    return V.out(W, h);
  }
  function hop5(o) {
    const lp = o.loai === 'lapphuong', a = duong(o.dai, 'Chiều dài'), b = lp ? a : duong(o.rong, 'Chiều rộng'), c = lp ? a : duong(o.cao, 'Chiều cao');
    const V = Ve(o), s = V.size, k = Math.min(230 / (a + b * 0.45), 190 / (c + b * 0.35));
    const P = (x, y, z) => [50 + (x + y * 0.45) * k, 20 + (c + b * 0.35 - z - y * 0.35) * k];
    V.poly([P(0, 0, 0), P(a, 0, 0), P(a, 0, c), P(0, 0, c)], NEN, VIEN, 1.8);
    V.poly([P(a, 0, 0), P(a, b, 0), P(a, b, c), P(a, 0, c)], '#aed6f1', VIEN, 1.8);
    V.poly([P(0, 0, c), P(a, 0, c), P(a, b, c), P(0, b, c)], '#ebf5fb', VIEN, 1.8);
    [[P(0, b, 0), P(0, 0, 0)], [P(0, b, 0), P(a, b, 0)], [P(0, b, 0), P(0, b, c)]].forEach(([p, q]) => V.line(p[0], p[1], q[0], q[1], VIEN, 1, true));
    const A = P(a / 2, 0, 0), B = P(a, b / 2, 0), C = P(0, 0, c / 2);
    V.text(A[0], A[1] + s, so(a) + ' ' + o.donvi); V.text(B[0] + 8, B[1] + 8, so(b) + ' ' + o.donvi, { ax: 'l' }); V.text(C[0] - 6, C[1], so(c) + ' ' + o.donvi, { ax: 'r' });
    let W = P(a, b, 0)[0] + 70, h = P(0, 0, 0)[1] + s * 2.2;
    if (o.ketqua) {
      const dv = o.donvi, xq = lp ? a * a * 4 : (a + b) * 2 * c, tp = lp ? a * a * 6 : xq + a * b * 2;
      const dong = lp ? ['Sxq = ' + so(a) + ' × ' + so(a) + ' × 4 = ' + so(xq) + ' (' + dv + '²)', 'Stp = ' + so(a) + ' × ' + so(a) + ' × 6 = ' + so(tp) + ' (' + dv + '²)']
        : ['Sxq = (' + so(a) + ' + ' + so(b) + ') × 2 × ' + so(c) + ' = ' + so(xq) + ' (' + dv + '²)', 'Stp = ' + so(xq) + ' + ' + so(a) + ' × ' + so(b) + ' × 2 = ' + so(tp) + ' (' + dv + '²)'];
      dong.push('V = ' + so(a) + ' × ' + so(b) + ' × ' + so(c) + ' = ' + so(a * b * c) + ' (' + dv + '³)');
      [W, h] = giai(V, dong, W, h);
    }
    return V.out(W, h);
  }

  // ---------- Danh sách theo lớp ----------
  const chk = (k, t) => F(k, t, 'chk'), sel = (k, t, opts) => F(k, t, 'sel', { opts });
  const dv = () => F('donvi', 'Đơn vị đo');
  const kq = () => chk('ketqua', 'Hiện lời giải, kết luận');
  const TH = {
    th_coban: { lop: 1, ten: 'Hình vuông, tròn, tam giác, chữ nhật', ve: coban, md: { loai: 'tatca', to: true, ten: true }, o: [sel('loai', 'Hình', { tatca: 'Cả bốn hình', vuong: 'Hình vuông', tron: 'Hình tròn', tamgiac: 'Hình tam giác', chunhat: 'Hình chữ nhật' }), chk('to', 'Tô màu'), chk('ten', 'Ghi tên hình')] },
    th_xephinh: { lop: 1, ten: 'Bộ xếp hình bảy mảnh', ve: xephinh, md: { roi: false }, o: [chk('roi', 'Tách rời các mảnh')] },
    th_duong: { lop: 2, ten: 'Điểm, đoạn thẳng, đường thẳng, đường cong', ve: duongLop2, md: { loai: 'tatca', ten: true }, o: [sel('loai', 'Loại', { tatca: 'Tất cả', diem: 'Điểm', doan: 'Đoạn thẳng', duongthang: 'Đường thẳng', duongcong: 'Đường cong', thanghang: 'Ba điểm thẳng hàng' }), chk('ten', 'Ghi tên')] },
    th_gapkhuc: { lop: 2, ten: 'Đường gấp khúc và độ dài', ve: gapkhuc, md: { doan: '3; 4; 2', donvi: 'cm', ketqua: false }, o: [F('doan', 'Độ dài các đoạn (cách nhau dấu ;)'), dv(), kq()] },
    th_tugiac: { lop: 2, ten: 'Hình tứ giác', ve: tugiac, md: { ten: 'ABCD', to: true }, o: [F('ten', 'Tên bốn đỉnh'), chk('to', 'Tô màu')] },
    th_trungdiem: { lop: 3, ten: 'Điểm ở giữa, trung điểm', ve: trungdiem, md: { loai: 'trungdiem', dai: '8', donvi: 'cm', ketqua: true }, o: [sel('loai', 'Loại', { trungdiem: 'Trung điểm', giua: 'Điểm ở giữa' }), F('dai', 'Độ dài AB'), dv(), kq()] },
    th_hinhtron: { lop: 3, ten: 'Hình tròn: tâm, bán kính, đường kính', ve: hinhtron, md: { to: true, compa: false, ketqua: false }, o: [chk('to', 'Tô màu'), chk('compa', 'Vẽ com-pa'), kq()] },
    th_gocvuong: { lop: 3, ten: 'Góc vuông, góc không vuông (ê ke)', ve: gocvuong, md: { loai: 'vuong', eke: true, ketqua: true }, o: [sel('loai', 'Loại góc', { vuong: 'Góc vuông', khong: 'Góc không vuông' }), chk('eke', 'Đặt ê ke'), kq()] },
    th_chuvi: { lop: 3, ten: 'Chu vi tam giác, tứ giác, chữ nhật, vuông', ve: chuvi, md: { loai: 'chunhat', canh: '6; 4', donvi: 'cm', ketqua: false }, o: [sel('loai', 'Hình', { chunhat: 'Chữ nhật (dài; rộng)', vuong: 'Vuông (một cạnh)', tamgiac: 'Tam giác (ba cạnh)', tugiac: 'Tứ giác (bốn cạnh)' }), F('canh', 'Số đo các cạnh'), dv(), kq()] },
    th_dientich: { lop: 3, ten: 'Diện tích: đếm ô vuông 1 cm²', ve: dientich, md: { cot: '6', hang: '4', ketqua: false }, o: [F('cot', 'Số cột'), F('hang', 'Số hàng'), kq()] },
    th_loaigoc: { lop: 4, ten: 'Góc nhọn, vuông, tù, bẹt', ve: loaigoc, md: { loai: 'tatca', ten: true, sodo: false }, o: [sel('loai', 'Góc', { tatca: 'Cả bốn góc', nhon: 'Góc nhọn', vuong: 'Góc vuông', tu: 'Góc tù', bet: 'Góc bẹt' }), chk('ten', 'Ghi tên góc'), chk('sodo', 'Ghi số đo')] },
    th_haiduong: { lop: 4, ten: 'Hai đường thẳng vuông góc, song song', ve: haiduong, md: { loai: 'vuonggoc', ten: 'AB; CD', eke: true, ketqua: true }, o: [sel('loai', 'Loại', { vuonggoc: 'Vuông góc', songsong: 'Song song' }), F('ten', 'Tên hai đường (AB; CD)'), chk('eke', 'Vẽ ê ke, đường dựng'), kq()] },
    th_tamgiac: { lop: 5, ten: 'Tam giác: đáy, đường cao, diện tích', ve: tamgiac5, md: { loai: 'nhon', day: '8', cao: '5', donvi: 'cm', ketqua: false }, o: [sel('loai', 'Tam giác', { nhon: 'Ba góc nhọn', vuong: 'Góc vuông', tu: 'Góc tù' }), F('day', 'Đáy'), F('cao', 'Chiều cao'), dv(), kq()] },
    th_thang: { lop: 5, ten: 'Hình thang: đáy, chiều cao, diện tích', ve: thang5, md: { daylon: '9', daybe: '5', cao: '4', vuong: false, donvi: 'cm', ketqua: false }, o: [F('daylon', 'Đáy lớn'), F('daybe', 'Đáy bé'), F('cao', 'Chiều cao'), chk('vuong', 'Hình thang vuông'), dv(), kq()] },
    th_tron: { lop: 5, ten: 'Hình tròn: chu vi, diện tích', ve: tron5, md: { r: '5', donvi: 'cm', ketqua: true }, o: [F('r', 'Bán kính'), dv(), kq()] },
    th_hop: { lop: 5, khoi: true, ten: 'Hộp chữ nhật, lập phương: diện tích, thể tích', ve: hop5, md: { loai: 'hop', dai: '8', rong: '5', cao: '4', donvi: 'cm', ketqua: false }, o: [sel('loai', 'Khối', { hop: 'Hình hộp chữ nhật', lapphuong: 'Hình lập phương' }), F('dai', 'Chiều dài (cạnh)'), F('rong', 'Chiều rộng'), F('cao', 'Chiều cao'), dv(), kq()] },
  };
  Object.assign(H.KINDS, TH);
  if (typeof module !== 'undefined' && module.exports) module.exports = TH;
  else root.HinhTH = TH;
})(typeof window !== 'undefined' ? window : globalThis);

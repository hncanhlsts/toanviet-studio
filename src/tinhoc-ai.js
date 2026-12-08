// Môn Tin học — Trí tuệ nhân tạo và học máy: nơ-ron nhân tạo (perceptron), mạng nơ-ron, phân loại k láng giềng gần nhất
// (k-NN), phân cụm k-means chạy từng bước, hồi quy tuyến tính, cây quyết định, ma trận nhầm lẫn (độ chính xác, precision,
// recall, F1), sơ đồ quy trình (học máy, khoa học dữ liệu, câu lệnh cho AI), khung hội thoại với trợ lí AI.
// Mọi hình đều tính từ dữ liệu thầy cô nhập và vẽ bằng SVG (dùng chung các hàm vẽ của src/tinhoc2.js).
(function (root) {
  'use strict';
  const T = root.TinHoc;
  if (!T || !T.dangKy || !T._ve) return;
  const { r1, tx, rc, ln, pl, ci, muiTen, khung, tw, clamp, INK, RED, BLUE } = T._ve;
  const MAU = ['#e53935', '#1e88e5', '#43a047', '#fb8c00', '#8e24aa', '#00897b'];
  const so = (s) => parseFloat(String(s).trim().replace(',', '.').replace('−', '-'));
  // số viết kiểu Việt Nam: dấu phẩy thập phân, dấu trừ thật
  const fmt = (v, d) => {
    if (!isFinite(v)) return v > 0 ? '∞' : '−∞';
    const k = Math.pow(10, d === undefined ? 3 : d);
    return String(Math.round(v * k) / k).replace('.', ',').replace('-', '−');
  };
  const dsSo = (s) => String(s || '').split(/[;\s]+/).filter(Boolean).map(so).filter((v) => !isNaN(v));
  // điểm dữ liệu: mỗi dòng "x y" hoặc "x y nhãn"
  function dsDiem(s) {
    const out = [];
    String(s || '').split('\n').forEach((l) => {
      const p = l.trim().split(/[;\s]+/).filter(Boolean);
      if (p.length < 2) return;
      const x = so(p[0]), y = so(p[1]);
      if (!isNaN(x) && !isNaN(y)) out.push({ x, y, nhan: p.slice(2).join(' ') });
    });
    return out;
  }
  // ngắt dòng theo số ký tự tối đa
  function ngat(s, max) {
    const out = [];
    String(s).split('\n').forEach((dong) => {
      let cur = '';
      dong.split(/\s+/).filter(Boolean).forEach((w) => {
        if (cur && (cur + ' ' + w).length > max) { out.push(cur); cur = w; } else cur = cur ? cur + ' ' + w : w;
      });
      out.push(cur);
    });
    return out;
  }
  // điểm trên mép hình chữ nhật tâm (cx, cy) theo hướng (ux, uy)
  function bien(cx, cy, w, h, ux, uy) {
    const t = Math.min(ux ? (w / 2) / Math.abs(ux) : Infinity, uy ? (h / 2) / Math.abs(uy) : Infinity);
    return [cx + ux * t, cy + uy * t];
  }
  const muiTenDen = (a, b, cl, sw) => {
    const an = Math.atan2(b[1] - a[1], b[0] - a[0]);
    return pl([a, [b[0] - 6 * Math.cos(an), b[1] - 6 * Math.sin(an)]], cl || INK, sw || 2) + muiTen(b[0], b[1], an, 12, cl || INK);
  };

  // ---------------- hệ trục cho biểu đồ chấm điểm ----------------
  function buocDep(r) {
    const e = Math.pow(10, Math.floor(Math.log10(r || 1))), f = r / e;
    return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * e;
  }
  function truc(xs, ys, PW, PH, deu, tenx, teny) {
    let x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    if (x1 - x0 < 1e-9) { x0 -= 1; x1 += 1; }
    if (y1 - y0 < 1e-9) { y0 -= 1; y1 += 1; }
    let sx = buocDep((x1 - x0) / 5), sy = buocDep((y1 - y0) / 5);
    if (deu) sx = sy = Math.max(sx, sy);
    x0 = Math.floor(x0 / sx) * sx; x1 = Math.ceil(x1 / sx) * sx; y0 = Math.floor(y0 / sy) * sy; y1 = Math.ceil(y1 / sy) * sy;
    if (x1 === x0) x1 += sx;
    if (y1 === y0) y1 += sy;
    let kx = PW / (x1 - x0), ky = PH / (y1 - y0);
    if (deu) kx = ky = Math.min(kx, ky);
    const w = (x1 - x0) * kx, h = (y1 - y0) * ky;
    const X = (x) => (x - x0) * kx, Y = (y) => h - (y - y0) * ky, P = [];
    P.push(rc(0, 0, w, h, '#ffffff'));
    for (let v = x0; v <= x1 + sx / 1e6; v += sx) { P.push(ln(X(v), 0, X(v), h, '#e3e6ea', 1)); P.push(tx(X(v), h + 14, fmt(v, 4), { fs: 13, a: 'middle', fill: '#555' })); }
    for (let v = y0; v <= y1 + sy / 1e6; v += sy) { P.push(ln(0, Y(v), w, Y(v), '#e3e6ea', 1)); P.push(tx(-6, Y(v), fmt(v, 4), { fs: 13, a: 'end', fill: '#555' })); }
    P.push(ln(0, h, w, h, INK, 1.6), ln(0, 0, 0, h, INK, 1.6));
    if (tenx) P.push(tx(w, h + 34, tenx, { fs: 14, a: 'end', i: true }));
    if (teny) P.push(tx(0, -14, teny, { fs: 14, i: true }));
    return { X, Y, w, h, P, kx, ky };
  }
  // dấu chấm của lớp thứ i: tròn, vuông, tam giác, thoi
  function cham(x, y, i, r, fill) {
    const c = fill || MAU[i % MAU.length], s = `fill="${c}" stroke="#ffffff" stroke-width="1.5"`;
    const k = i % 4;
    if (k === 0) return ci(x, y, r, c, '#ffffff', 1.5);
    if (k === 1) return `<rect x="${r1(x - r)}" y="${r1(y - r)}" width="${r1(2 * r)}" height="${r1(2 * r)}" ${s}/>`;
    if (k === 2) return `<polygon points="${r1(x)},${r1(y - r * 1.2)} ${r1(x + r * 1.1)},${r1(y + r * 0.8)} ${r1(x - r * 1.1)},${r1(y + r * 0.8)}" ${s}/>`;
    return `<polygon points="${r1(x)},${r1(y - r * 1.25)} ${r1(x + r * 1.1)},${r1(y)} ${r1(x)},${r1(y + r * 1.25)} ${r1(x - r * 1.1)},${r1(y)}" ${s}/>`;
  }

  // ======================= NƠ-RON NHÂN TẠO (PERCEPTRON) =======================
  const HAM = { buoc: 'Hàm bước: y = 1 nếu z ≥ 0, ngược lại y = 0', sigmoid: 'Hàm sigmoid: y = 1 / (1 + e⁻ᶻ)', relu: 'Hàm ReLU: y = max(0, z)' };
  function tinhNoron(o) {
    const x = dsSo(o.xv), w = dsSo(o.ts), b = so(o.b) || 0, n = Math.max(1, x.length);
    while (w.length < n) w.push(0);
    const z = x.reduce((s, v, i) => s + v * w[i], 0) + b;
    const y = o.ham === 'sigmoid' ? 1 / (1 + Math.exp(-z)) : o.ham === 'relu' ? Math.max(0, z) : (z >= 0 ? 1 : 0);
    return { x, w: w.slice(0, n), b, z, y };
  }
  function renderNoron(o, w, h, out) {
    const R = tinhNoron(o), n = Math.max(1, R.x.length), dy = 74, H0 = Math.max(n * dy, 200), cy = H0 / 2, P = [];
    const yi = (i) => cy + (i - (n - 1) / 2) * dy, SX = 330, FX = 470, OX = 620;
    R.x.forEach((v, i) => {
      const dd = Math.hypot(SX - 84, cy - yi(i));
      P.push(muiTenDen([84, yi(i)], [SX - 40 * (SX - 84) / dd, cy - 40 * (cy - yi(i)) / dd], INK, 2));
      P.push(ci(60, yi(i), 24, '#e8f5e9', INK, 2), tx(60, yi(i), fmt(v), { fs: 17, a: 'middle', b: true }));
      P.push(tx(22, yi(i), 'x' + '₁₂₃₄₅₆₇₈₉'[i] , { fs: 16, a: 'end', i: true }));
      const mx = 84 + (SX - 84) * 0.42, my = yi(i) + (cy - yi(i)) * 0.42;
      P.push(rc(mx - 34, my - 13, 68, 24, '#ffffff', null, 0, 4), tx(mx, my - 1, 'w' + '₁₂₃₄₅₆₇₈₉'[i] + ' = ' + fmt(R.w[i]), { fs: 14, a: 'middle', fill: RED }));
    });
    P.push(ci(SX, cy, 38, '#e3f2fd', INK, 2.2), tx(SX, cy, 'Σ', { fs: 34, a: 'middle', b: true }));
    P.push(ln(SX, cy - 38, SX, cy - 70, INK, 1.6), tx(SX, cy - 82, 'b = ' + fmt(R.b), { fs: 15, a: 'middle', fill: RED }));
    P.push(muiTenDen([SX + 38, cy], [FX - 38, cy]), tx((SX + FX) / 2, cy - 14, 'z = ' + fmt(R.z), { fs: 14, a: 'middle' }));
    P.push(rc(FX - 38, cy - 30, 76, 60, '#fff3e0', INK, 2.2, 8), tx(FX, cy, 'f(z)', { fs: 20, a: 'middle', i: true }));
    P.push(muiTenDen([FX + 38, cy], [OX - 30, cy]));
    P.push(ci(OX, cy, 30, '#fce4ec', INK, 2), tx(OX, cy, fmt(R.y), { fs: 17, a: 'middle', b: true, fill: RED }), tx(OX, cy + 46, 'đầu ra y', { fs: 14, a: 'middle', i: true }));
    const tong = R.x.map((v, i) => fmt(R.w[i]).replace(/^(−.*)$/, '($1)') + '·' + fmt(v).replace(/^(−.*)$/, '($1)')).join(' + ');
    const d1 = 'z = ' + tong + ' + ' + fmt(R.b).replace(/^(−.*)$/, '($1)') + ' = ' + fmt(R.z);
    const d2 = (HAM[o.ham] || HAM.buoc) + '   ⇒   y = ' + fmt(R.y);
    P.push(tx(0, H0 + 30, d1, { fs: 16 }), tx(0, H0 + 58, d2, { fs: 16, b: true }));
    // nhãn b cao nhất ở cy − 90 (cy ≥ 100); dòng d2 thấp nhất ở H0 + 64
    khung(out, Math.max(OX + 50, tw(d1, 16), tw(d2, 16)) + 20, H0 + 84, w, h, ['<g transform="translate(10,16)">', ...P, '</g>']);
  }

  // ======================= MẠNG NƠ-RON =======================
  function renderMangNoron(o, w, h, out) {
    const lop = dsSo(o.lop).map((v) => clamp(Math.round(v), 1, 12));
    if (!lop.length) lop.push(3, 4, 2);
    const vao = String(o.vao || '').split(';').map((s) => s.trim()), ra = String(o.ra || '').split(';').map((s) => s.trim());
    const dx = 170, dy = 58, MAXN = 8, P = [], toaDo = [];
    const hien = lop.map((n) => Math.min(n, MAXN)), Hm = Math.max(...hien) * dy;
    const lvao = Math.max(0, ...vao.map((s) => tw(s, 15))) + 20;
    lop.forEach((n, L) => {
      const m = hien[L], col = [];
      for (let i = 0; i < m; i++) col.push([lvao + L * dx, Hm / 2 + (i - (m - 1) / 2) * dy, n > MAXN && i === m - 2]);
      toaDo.push(col);
    });
    for (let L = 0; L + 1 < lop.length; L++) for (const a of toaDo[L]) for (const b of toaDo[L + 1]) if (!a[2] && !b[2]) P.push(ln(a[0] + 20, a[1], b[0] - 20, b[1], '#90a4ae', 1.1));
    toaDo.forEach((col, L) => {
      const mau = L === 0 ? '#c8e6c9' : L === lop.length - 1 ? '#ffe0b2' : '#bbdefb';
      col.forEach((p, i) => {
        if (p[2]) { P.push(tx(p[0], p[1], '⋮', { fs: 26, a: 'middle', b: true })); return; }
        P.push(ci(p[0], p[1], 20, mau, INK, 1.8));
        if (L === 0 && vao[i]) P.push(tx(p[0] - 28, p[1], vao[i], { fs: 15, a: 'end' }));
        if (L === lop.length - 1 && ra[i]) P.push(tx(p[0] + 28, p[1], ra[i], { fs: 15 }));
      });
      const ten = L === 0 ? 'Lớp đầu vào' : L === lop.length - 1 ? 'Lớp đầu ra' : (lop.length > 3 ? 'Lớp ẩn ' + L : 'Lớp ẩn');
      P.push(tx(lvao + L * dx, Hm + 18, ten, { fs: 16, a: 'middle', b: true }), tx(lvao + L * dx, Hm + 40, '(' + lop[L] + ' nơ-ron)', { fs: 14, a: 'middle', fill: '#555' }));
    });
    const lra = Math.max(0, ...ra.map((s) => tw(s, 15))) + 30;
    khung(out, lvao + (lop.length - 1) * dx + lra + 30, Hm + 80, w, h, ['<g transform="translate(10,30)">', ...P, '</g>']);
  }

  // ======================= k LÁNG GIỀNG GẦN NHẤT =======================
  function tinhKNN(o) {
    const D = dsDiem(o.diem).filter((p) => p.nhan), m = dsSo(o.moi), q = { x: m[0] || 0, y: m[1] || 0 };
    const lop = [...new Set(D.map((p) => p.nhan))], k = clamp(Math.round(+o.k || 3), 1, Math.max(1, D.length));
    const xep = D.map((p) => Object.assign({ d: Math.hypot(p.x - q.x, p.y - q.y) }, p)).sort((a, b) => a.d - b.d), gan = xep.slice(0, k);
    const dem = {};
    gan.forEach((p) => { dem[p.nhan] = (dem[p.nhan] || 0) + 1; });
    const max = Math.max(0, ...Object.values(dem)), ung = lop.filter((l) => dem[l] === max);
    const kq = ung.length > 1 ? (gan.find((p) => ung.includes(p.nhan)) || {}).nhan : ung[0];
    return { D, q, lop, k, gan, dem, kq };
  }
  function renderKNN(o, w, h, out, errs) {
    const R = tinhKNN(o);
    if (!R.D.length) { errs.push('Chưa có dữ liệu: mỗi dòng "x y nhãn", ví dụ "2 3 A"'); return; }
    const A = truc(R.D.map((p) => p.x).concat(R.q.x), R.D.map((p) => p.y).concat(R.q.y), 420, 320, true, o.tenx, o.teny), P = A.P.slice();
    const rk = R.gan.length ? R.gan[R.gan.length - 1].d : 0;
    P.push(`<circle cx="${r1(A.X(R.q.x))}" cy="${r1(A.Y(R.q.y))}" r="${r1(rk * A.kx + 10)}" fill="#fdd835" fill-opacity="0.12" stroke="#f9a825" stroke-width="1.6" stroke-dasharray="6 5"/>`);
    R.gan.forEach((p) => P.push(ln(A.X(R.q.x), A.Y(R.q.y), A.X(p.x), A.Y(p.y), '#f9a825', 1.6, true)));
    R.D.forEach((p) => P.push(cham(A.X(p.x), A.Y(p.y), R.lop.indexOf(p.nhan), 7)));
    const sx = A.X(R.q.x), sy = A.Y(R.q.y), sao = [];
    for (let i = 0; i < 10; i++) { const r = i % 2 ? 5 : 12, an = -Math.PI / 2 + i * Math.PI / 5; sao.push(r1(sx + r * Math.cos(an)) + ',' + r1(sy + r * Math.sin(an))); }
    P.push(`<polygon points="${sao.join(' ')}" fill="${INK}" stroke="#ffffff" stroke-width="1"/>`, tx(sx + 14, sy - 12, '?', { fs: 18, b: true }));
    // chú thích và kết luận
    const L = [], gx = A.w + 30;
    R.lop.forEach((l, i) => L.push(cham(gx + 8, 20 + i * 28, i, 7), tx(gx + 24, 20 + i * 28, 'Lớp ' + l, { fs: 15 })));
    const y2 = 20 + R.lop.length * 28 + 10;
    L.push(tx(gx + 24, y2, 'Điểm mới (' + fmt(R.q.x) + '; ' + fmt(R.q.y) + ')', { fs: 15 }));
    L.push(`<polygon points="${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => { const r = i % 2 ? 3.5 : 8, an = -Math.PI / 2 + i * Math.PI / 5; return r1(gx + 8 + r * Math.cos(an)) + ',' + r1(y2 + r * Math.sin(an)); }).join(' ')}" fill="${INK}"/>`);
    const d1 = 'k = ' + R.k + ' điểm gần nhất: ' + R.lop.filter((l) => R.dem[l]).map((l) => R.dem[l] + ' điểm ' + l).join(', ');
    const d2 = '⇒ Dự đoán: điểm mới thuộc lớp ' + R.kq;
    P.push(tx(0, A.h + 50, d1, { fs: 16 }), tx(0, A.h + 76, d2, { fs: 17, b: true, fill: RED }));
    const W = gx + 24 + Math.max(...R.lop.map((l) => tw('Lớp ' + l, 15)), tw('Điểm mới (00,0; 00,0)', 15));
    khung(out, Math.max(W, tw(d1, 16)) + 70, A.h + 120, w, h, ['<g transform="translate(50,26)">', ...P, ...L, '</g>']);
  }

  // ======================= PHÂN CỤM k-MEANS =======================
  function kmeansBuoc(o) {
    const D = dsDiem(o.diem), k = clamp(Math.round(+o.k || 2), 1, Math.min(6, Math.max(1, D.length))), S = [];
    if (!D.length) return [{ C: [], as: null, msg: 'Chưa có dữ liệu' }];
    let C = D.slice(0, k).map((p) => ({ x: p.x, y: p.y }));
    S.push({ C, as: null, msg: 'Bắt đầu: chọn ' + k + ' tâm cụm ban đầu (lấy ' + k + ' điểm đầu tiên)' });
    for (let it = 1; it <= 20; it++) {
      const as = D.map((p) => { let b = 0; C.forEach((c, j) => { if (Math.hypot(p.x - c.x, p.y - c.y) < Math.hypot(p.x - C[b].x, p.y - C[b].y)) b = j; }); return b; });
      S.push({ C, as, msg: 'Lần ' + it + ': gán mỗi điểm vào cụm có tâm gần nhất' });
      const N = C.map((c, j) => { const g = D.filter((p, i) => as[i] === j); return g.length ? { x: g.reduce((s, p) => s + p.x, 0) / g.length, y: g.reduce((s, p) => s + p.y, 0) / g.length } : c; });
      const doi = N.some((c, j) => Math.hypot(c.x - C[j].x, c.y - C[j].y) > 1e-9);
      C = N;
      if (!doi) { S.push({ C, as, msg: 'Các tâm không đổi nữa: phân cụm xong sau ' + it + ' lần lặp' }); break; }
      S.push({ C, as, msg: 'Lần ' + it + ': dời mỗi tâm về trung bình cộng các điểm trong cụm' });
    }
    return S;
  }
  function renderKMeans(o, w, h, out, errs) {
    const D = dsDiem(o.diem);
    if (!D.length) { errs.push('Chưa có dữ liệu: mỗi dòng "x y"'); return; }
    const S = kmeansBuoc(o), i = clamp(Math.round(+o.st || 0), 0, S.length - 1), s = S[i];
    const allC = S.flatMap((t) => t.C);
    const A = truc(D.map((p) => p.x).concat(allC.map((c) => c.x)), D.map((p) => p.y).concat(allC.map((c) => c.y)), 440, 320, true), P = A.P.slice();
    if (s.as) D.forEach((p, j) => P.push(`<line x1="${r1(A.X(p.x))}" y1="${r1(A.Y(p.y))}" x2="${r1(A.X(s.C[s.as[j]].x))}" y2="${r1(A.Y(s.C[s.as[j]].y))}" stroke="${MAU[s.as[j]]}" stroke-opacity="0.35" stroke-width="1.4"/>`));
    D.forEach((p, j) => P.push(ci(A.X(p.x), A.Y(p.y), 7, s.as ? MAU[s.as[j]] : '#9e9e9e', '#ffffff', 1.5)));
    s.C.forEach((c, j) => {
      const x = A.X(c.x), y = A.Y(c.y), d = 10;
      P.push(`<path d="M${r1(x - d)} ${r1(y - d)}L${r1(x + d)} ${r1(y + d)}M${r1(x + d)} ${r1(y - d)}L${r1(x - d)} ${r1(y + d)}" stroke="#ffffff" stroke-width="8" stroke-linecap="round"/>`);
      P.push(`<path d="M${r1(x - d)} ${r1(y - d)}L${r1(x + d)} ${r1(y + d)}M${r1(x + d)} ${r1(y - d)}L${r1(x - d)} ${r1(y + d)}" stroke="${MAU[j]}" stroke-width="4" stroke-linecap="round"/>`);
      P.push(tx(x + 13, y - 12, 'C' + (j + 1), { fs: 15, b: true, fill: MAU[j] }));
    });
    const tieuDe = 'Phân cụm k-means (k = ' + s.C.length + ')   ·   bước ' + (i + 1) + '/' + S.length;
    const tam = s.C.map((c, j) => 'C' + (j + 1) + '(' + fmt(c.x, 2) + '; ' + fmt(c.y, 2) + ')').join('   ');
    const Q = [tx(-40, -40, tieuDe, { fs: 18, b: true }), ...P, tx(-40, A.h + 46, s.msg, { fs: 16, fill: BLUE }), tx(-40, A.h + 72, 'Tâm cụm: ' + tam, { fs: 15 })];
    khung(out, Math.max(A.w + 60, tw(tieuDe, 18), tw('Tâm cụm: ' + tam, 15)) + 20, A.h + 140, w, h, ['<g transform="translate(50,56)">', ...Q, '</g>']);
  }

  // ======================= HỒI QUY TUYẾN TÍNH =======================
  function tinhHoiQuy(o) {
    const D = dsDiem(o.diem), n = D.length;
    if (n < 2) throw Error('Cần ít nhất 2 điểm dữ liệu (mỗi dòng "x y")');
    const mx = D.reduce((s, p) => s + p.x, 0) / n, my = D.reduce((s, p) => s + p.y, 0) / n;
    const sxx = D.reduce((s, p) => s + (p.x - mx) * (p.x - mx), 0), sxy = D.reduce((s, p) => s + (p.x - mx) * (p.y - my), 0);
    if (sxx === 0) throw Error('Các giá trị x phải khác nhau');
    const a = sxy / sxx, b = my - a * mx, sst = D.reduce((s, p) => s + (p.y - my) * (p.y - my), 0), ssr = D.reduce((s, p) => s + Math.pow(p.y - (a * p.x + b), 2), 0);
    return { D, a, b, r2: sst ? 1 - ssr / sst : 1 };
  }
  function renderHoiQuy(o, w, h, out) {
    const R = tinhHoiQuy(o), du = String(o.du || '').trim() === '' ? NaN : so(o.du), ydu = R.a * du + R.b;
    const xs = R.D.map((p) => p.x), ys = R.D.map((p) => p.y);
    if (!isNaN(du)) { xs.push(du); ys.push(ydu); }
    const x0 = Math.min(...xs), x1 = Math.max(...xs);
    ys.push(R.a * x0 + R.b, R.a * x1 + R.b);
    const A = truc(xs, ys, 440, 300, false, o.tenx, o.teny), P = A.P.slice();
    if (o.phandu) R.D.forEach((p) => P.push(ln(A.X(p.x), A.Y(p.y), A.X(p.x), A.Y(R.a * p.x + R.b), RED, 1.4, true)));
    P.push(ln(A.X(x0), A.Y(R.a * x0 + R.b), A.X(x1), A.Y(R.a * x1 + R.b), BLUE, 2.6));
    R.D.forEach((p) => P.push(ci(A.X(p.x), A.Y(p.y), 6, '#43a047', '#ffffff', 1.5)));
    if (!isNaN(du)) {
      P.push(ln(A.X(du), A.h, A.X(du), A.Y(ydu), '#fb8c00', 1.5, true), ln(0, A.Y(ydu), A.X(du), A.Y(ydu), '#fb8c00', 1.5, true));
      P.push(ci(A.X(du), A.Y(ydu), 7, '#fb8c00', '#ffffff', 1.5));
    }
    const pt = 'y = ' + fmt(R.a) + 'x ' + (R.b < 0 ? '− ' + fmt(-R.b) : '+ ' + fmt(R.b));
    const L = [tx(0, A.h + 54, 'Đường thẳng hồi quy (bình phương nhỏ nhất):  ' + pt + '     R² = ' + fmt(R.r2), { fs: 16, b: true, fill: BLUE })];
    if (!isNaN(du)) L.push(tx(0, A.h + 80, 'Dự đoán: với x = ' + fmt(du) + ' thì y ≈ ' + fmt(ydu, 2), { fs: 16, b: true, fill: '#e65100' }));
    khung(out, Math.max(A.w + 60, tw('Đường thẳng hồi quy (bình phương nhỏ nhất):  ' + pt + '     R² = 0,000', 16) + 60), A.h + 130, w, h, ['<g transform="translate(50,30)">', ...P, ...L, '</g>']);
  }

  // ======================= CÂY QUYẾT ĐỊNH =======================
  // mỗi dòng một nút, thụt lề 2 dấu cách cho nút con; "Nhãn: nội dung" ghi nhãn trên nhánh
  function docCay(src) {
    const lines = String(src || '').replace(/\t/g, '  ').split('\n').filter((l) => l.trim());
    if (!lines.length) throw Error('Chưa có nội dung cây');
    const st = [];
    let goc = null;
    lines.forEach((l) => {
      const ind = l.match(/^ */)[0].length, s = l.trim(), m = goc && s.match(/^([^:]{1,24}):\s*(.+)$/);
      const n = { text: m ? m[2] : s, nhan: m ? m[1].trim() : '', con: [], ind };
      if (!goc) { goc = n; st.push(n); return; }
      while (st.length > 1 && st[st.length - 1].ind >= ind) st.pop();
      st[st.length - 1].con.push(n);
      st.push(n);
    });
    return goc;
  }
  function renderCay(o, w, h, out) {
    const fs = +o.fs || 16, goc = docCay(o.cay), gap = fs * 1.4, hh = fs * 2.3, tang = fs * 5;
    let cur = 0;
    const doi = (n, d) => { n.x += d; n.con.forEach((c) => doi(c, d)); };
    (function dat(n, d) {
      n.w = Math.max(tw(n.text, fs) + fs * 1.6, fs * 4);
      n.y = d * tang + hh / 2;
      if (!n.con.length) { n.x = cur + n.w / 2; cur += n.w + gap; return; }
      const bd = cur;
      n.con.forEach((c) => dat(c, d + 1));
      const span = cur - gap - bd;
      if (span < n.w) { n.con.forEach((c) => doi(c, (n.w - span) / 2)); cur = bd + n.w + gap; }
      n.x = (n.con[0].x + n.con[n.con.length - 1].x) / 2;
    })(goc, 0);
    const P = [], N = [];
    let maxY = 0;
    (function ve(n) {
      maxY = Math.max(maxY, n.y + hh / 2);
      n.con.forEach((c) => {
        const my = n.y + hh / 2 + (tang - hh) / 2;
        P.push(pl([[n.x, n.y + hh / 2], [n.x, my], [c.x, my], [c.x, c.y - hh / 2]], '#546e7a', 1.8));
        if (c.nhan) { const lw = tw(c.nhan, fs * 0.85) + 10; P.push(rc(c.x - lw / 2, my + (c.y - hh / 2 - my) / 2 - fs * 0.55, lw, fs * 1.1, '#ffffff'), tx(c.x, my + (c.y - hh / 2 - my) / 2, c.nhan, { fs: fs * 0.85, a: 'middle', i: true, b: true, fill: '#6d4c41' })); }
        ve(c);
      });
      const la = !n.con.length;
      N.push(rc(n.x - n.w / 2, n.y - hh / 2, n.w, hh, la ? '#e8f5e9' : '#e3f2fd', la ? '#2e7d32' : BLUE, 1.8, la ? hh / 2 : 6));
      N.push(tx(n.x, n.y, n.text, { fs, a: 'middle', b: !la }));
    })(goc);
    khung(out, cur - gap + 20, maxY + 20, w, h, ['<g transform="translate(10,10)">', ...P, ...N, '</g>']);
  }

  // ======================= MA TRẬN NHẦM LẪN =======================
  function tinhNhamLan(o) {
    const tp = Math.max(0, +o.tp || 0), fn = Math.max(0, +o.fn || 0), fp = Math.max(0, +o.fp || 0), tn = Math.max(0, +o.tn || 0), n = tp + fn + fp + tn;
    const acc = n ? (tp + tn) / n : 0, pre = tp + fp ? tp / (tp + fp) : 0, rec = tp + fn ? tp / (tp + fn) : 0, f1 = pre + rec ? 2 * pre * rec / (pre + rec) : 0;
    return { tp, fn, fp, tn, n, acc, pre, rec, f1 };
  }
  function renderNhamLan(o, w, h, out) {
    const R = tinhNhamLan(o), d = o.duong || 'Dương', a = o.am || 'Âm', cw = 170, chh = 74, x0 = 150, y0 = 70, P = [];
    const pt = (v) => fmt(v * 100, 1) + '%';
    P.push(tx(x0 + cw, 14, 'Mô hình dự đoán', { fs: 17, a: 'middle', b: true }));
    P.push(tx(x0 + cw / 2, 46, d, { fs: 16, a: 'middle', b: true }), tx(x0 + cw * 1.5, 46, a, { fs: 16, a: 'middle', b: true }));
    P.push(`<text x="22" y="${r1(y0 + chh)}" text-anchor="middle" dominant-baseline="central" font-family="${T._ve.FONT}" font-size="17" font-weight="bold" fill="${INK}" transform="rotate(-90 22 ${r1(y0 + chh)})">Thực tế</text>`);
    P.push(tx(x0 - 12, y0 + chh / 2, d, { fs: 16, a: 'end', b: true }), tx(x0 - 12, y0 + chh * 1.5, a, { fs: 16, a: 'end', b: true }));
    const o4 = [[0, 0, R.tp, 'TP — dương thật', '#c8e6c9'], [1, 0, R.fn, 'FN — âm giả', '#ffcdd2'], [0, 1, R.fp, 'FP — dương giả', '#ffcdd2'], [1, 1, R.tn, 'TN — âm thật', '#c8e6c9']];
    o4.forEach(([c, r, v, t, m]) => {
      P.push(rc(x0 + c * cw, y0 + r * chh, cw, chh, m, INK, 1.6));
      P.push(tx(x0 + c * cw + cw / 2, y0 + r * chh + chh * 0.4, v, { fs: 26, a: 'middle', b: true }), tx(x0 + c * cw + cw / 2, y0 + r * chh + chh * 0.78, t, { fs: 13, a: 'middle', fill: '#444' }));
    });
    const y1 = y0 + chh * 2 + 34, dong = [
      ['Độ chính xác (Accuracy) = (TP + TN) / Tổng = (' + R.tp + ' + ' + R.tn + ') / ' + R.n + ' ≈ ', pt(R.acc)],
      ['Precision = TP / (TP + FP) = ' + R.tp + ' / ' + (R.tp + R.fp) + ' ≈ ', pt(R.pre)],
      ['Recall = TP / (TP + FN) = ' + R.tp + ' / ' + (R.tp + R.fn) + ' ≈ ', pt(R.rec)],
      ['F1 = 2 · Precision · Recall / (Precision + Recall) ≈ ', pt(R.f1)],
    ];
    dong.forEach(([t, v], i) => P.push(`<text x="0" y="${r1(y1 + i * 28)}" dominant-baseline="central" font-family="${T._ve.FONT}" font-size="16" fill="${INK}">${T._ve.esc(t)}<tspan font-weight="bold" fill="${RED}">${T._ve.esc(v)}</tspan></text>`));
    khung(out, Math.max(x0 + cw * 2, ...dong.map(([t, v]) => tw(t + v, 16))) + 20, y1 + 4 * 28 + 10, w, h, ['<g transform="translate(10,6)">', ...P, '</g>']);
  }

  // ======================= SƠ ĐỒ QUY TRÌNH =======================
  function renderQuyTrinh(o, w, h, out) {
    const buoc = String(o.buoc || '').split('\n').map((s) => s.trim()).filter(Boolean), kieu = o.kieu || 'ngang', fs = 16;
    if (!buoc.length) buoc.push('Bước 1');
    const bw = 150, dong = buoc.map((s) => ngat(s, 16)), bh = Math.max(...dong.map((d) => d.length)) * fs * 1.25 + fs * 1.4, n = buoc.length, P = [];
    let pos;
    if (kieu === 'doc') pos = buoc.map((s, i) => [bw / 2, bh / 2 + i * (bh + 44)]);
    else if (kieu === 'vong') {
      const R = Math.max(150, n * 46), Ry = Math.max(110, R * 0.62);
      pos = buoc.map((s, i) => { const an = -Math.PI / 2 + 2 * Math.PI * i / n; return [R + bw / 2 + R * Math.cos(an), Ry + bh / 2 + Ry * Math.sin(an)]; });
    } else pos = buoc.map((s, i) => [bw / 2 + i * (bw + 56), bh / 2]);
    const so2 = kieu === 'vong' ? n : n - 1;
    for (let i = 0; i < so2; i++) {
      const a = pos[i], b = pos[(i + 1) % n], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / d, uy = (b[1] - a[1]) / d;
      const p = bien(a[0], a[1], bw + 10, bh + 10, ux, uy), q = bien(b[0], b[1], bw + 10, bh + 10, -ux, -uy);
      P.push(muiTenDen(p, q, '#546e7a', 2.2));
    }
    buoc.forEach((s, i) => {
      const [cx, cy] = pos[i], m = MAU[i % MAU.length];
      P.push(rc(cx - bw / 2, cy - bh / 2, bw, bh, '#ffffff', m, 2.2, 10), rc(cx - bw / 2, cy - bh / 2, 8, bh, m));
      P.push(ci(cx - bw / 2 + 4, cy - bh / 2 + 4, 13, m), tx(cx - bw / 2 + 4, cy - bh / 2 + 4, i + 1, { fs: 14, a: 'middle', b: true, fill: '#ffffff' }));
      dong[i].forEach((t, j) => P.push(tx(cx + 4, cy + (j - (dong[i].length - 1) / 2) * fs * 1.25, t, { fs, a: 'middle' })));
    });
    const xs = pos.map((p) => p[0]), ys = pos.map((p) => p[1]);
    const W = Math.max(...xs) + bw / 2 + 20, Hh = Math.max(...ys) + bh / 2 + 20;
    const td = String(o.tieude || '').trim(), Q = [];
    if (td) {
      if (kieu === 'vong') Q.push(...ngat(td, 22).map((t, j, arr) => tx((Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2 + (j - (arr.length - 1) / 2) * 24, t, { fs: 19, a: 'middle', b: true, fill: BLUE })));
      else Q.push(tx(0, -30, td, { fs: 20, b: true, fill: BLUE }));
    }
    const dau = td && kieu !== 'vong' ? 50 : 20;
    khung(out, Math.max(W, td ? tw(td, 20) : 0) + 20, Hh + dau, w, h, [`<g transform="translate(20,${dau})">`, ...P, ...Q, '</g>']);
  }

  // ======================= HỘI THOẠI VỚI TRỢ LÍ AI =======================
  const LA_NGUOI = /^(người dùng|người hỏi|bạn|học sinh|giáo viên|hỏi|tôi|user|em)\s*:\s*/i;
  const LA_AI = /^(ai|trợ lí ai|trợ lý ai|trợ lí|trợ lý|chatbot|bot|trả lời|assistant)\s*:\s*/i;
  function docHoiThoai(src) {
    const msg = [];
    String(src || '').split('\n').forEach((l) => {
      const s = l.trim();
      let m;
      if ((m = s.match(LA_NGUOI))) msg.push({ ai: false, t: s.slice(m[0].length) });
      else if ((m = s.match(LA_AI))) msg.push({ ai: true, t: s.slice(m[0].length) });
      else if (s && msg.length) msg[msg.length - 1].t += '\n' + s;
      else if (s) msg.push({ ai: false, t: s });
    });
    return msg;
  }
  function renderHoiThoai(o, w, h, out) {
    const msg = docHoiThoai(o.noidung), fs = 15, lh = fs * 1.4, W = 620, P = [];
    let y = 10;
    msg.forEach((m) => {
      const dong = ngat(m.t, 50), bw = Math.min(440, Math.max(...dong.map((d) => tw(d, fs))) + 28), bh = dong.length * lh + 18;
      const x = m.ai ? 54 : W - 54 - bw, ten = m.ai ? (o.tenai || 'Trợ lí AI') : 'Bạn';
      P.push(tx(m.ai ? x + 4 : x + bw - 4, y + 7, ten, { fs: 12, a: m.ai ? 'start' : 'end', fill: '#777' }));
      y += 16;
      P.push(rc(x, y, bw, bh, m.ai ? '#f1f3f4' : BLUE, m.ai ? '#dadce0' : null, 1, 14));
      const ax = m.ai ? 24 : W - 24;
      P.push(ci(ax, y + 18, 18, m.ai ? '#7e57c2' : '#26a69a'), tx(ax, y + 18, m.ai ? 'AI' : 'Bạn', { fs: m.ai ? 14 : 11, a: 'middle', b: true, fill: '#ffffff' }));
      dong.forEach((d, j) => P.push(tx(x + 14, y + 9 + lh / 2 + j * lh, d, { fs, fill: m.ai ? '#202124' : '#ffffff' })));
      y += bh + 14;
    });
    const gc = String(o.ghichu || '').trim();
    if (gc) {
      const dong = ngat('⚠ ' + gc, 78);
      P.push(rc(0, y, W, dong.length * 20 + 14, '#fff8e1', '#f9a825', 1, 6));
      dong.forEach((d, j) => P.push(tx(12, y + 17 + j * 20, d, { fs: 14, i: true, fill: '#6d4c41' })));
      y += dong.length * 20 + 20;
    }
    khung(out, W + 10, Math.max(y, 60) + 6, w, h, ['<g transform="translate(5,0)">', rc(0, 0, W, y, '#ffffff'), ...P, '</g>']);
  }

  // ======================= ĐĂNG KÝ =======================
  const KM_DIEM = '1 1\n1,5 2\n3 4\n5 7\n3,5 5\n4,5 5\n3,5 4,5\n1 2,5\n6 6\n2 1,5';
  const buocKM = (o, v) => { o.st = clamp(v, 0, kmeansBuoc(o).length - 1); };
  T.dangKy({
    ve: { noron: renderNoron, mangnoron: renderMangNoron, knn: renderKNN, kmeans: renderKMeans, hoiquy: renderHoiQuy, caykd: renderCay, nhamlan: renderNhamLan, quytrinh: renderQuyTrinh, hoithoai: renderHoiThoai },
    groups: [
      ['Trí tuệ nhân tạo, học máy', 'tin', {
        aiNoron: ['Nơ-ron nhân tạo (perceptron): tính đầu ra', { ve: 'noron', xv: '1; 0; 1', ts: '0,6; −0,4; 0,3', b: '−0,5', ham: 'buoc', w: 520, h: 300 }],
        aiMangNoron: ['Mạng nơ-ron nhiều lớp', { ve: 'mangnoron', lop: '3 4 4 2', vao: 'Diện tích; Số phòng; Khoảng cách', ra: 'Giá cao; Giá thấp', w: 520, h: 300 }],
        aiKNN: ['Phân loại k láng giềng gần nhất (k-NN)', { ve: 'knn', diem: '1 2 A\n2 1 A\n2 3 A\n3 2 A\n6 5 B\n7 7 B\n6 7 B\n8 6 B\n5 4 B', moi: '4 3', k: 3, tenx: 'x', teny: 'y', w: 560, h: 360 }],
        aiKMeans: ['Phân cụm k-means (chạy từng bước)', { ve: 'kmeans', diem: KM_DIEM, k: 2, st: 0, w: 480, h: 400 }],
        aiHoiQuy: ['Hồi quy tuyến tính: dự đoán giá trị', { ve: 'hoiquy', diem: '30 1,5\n45 2,1\n50 2,4\n60 2,8\n72 3,3\n80 3,6\n95 4,4', du: '100', phandu: true, tenx: 'Diện tích (m²)', teny: 'Giá (tỉ đồng)', w: 540, h: 380 }],
        aiCay: ['Cây quyết định', { ve: 'caykd', cay: 'Trời có mưa?\n  Có: Ở nhà đọc sách\n  Không: Nhiệt độ trên 30 °C?\n    Có: Đi bơi\n    Không: Đi dạo công viên', fs: 16, w: 520, h: 260 }],
        aiLoaiHocMay: ['Sơ đồ các loại học máy', { ve: 'caykd', cay: 'Học máy\n  Học có giám sát\n    Phân loại\n    Hồi quy\n  Học không giám sát\n    Phân cụm\n  Học tăng cường\n    Thử – sai, nhận thưởng', fs: 16, w: 600, h: 220 }],
        aiNhamLan: ['Ma trận nhầm lẫn: độ chính xác, precision, recall, F1', { ve: 'nhamlan', duong: 'Thư rác', am: 'Thư thường', tp: 45, fn: 5, fp: 10, tn: 140, w: 520, h: 380 }],
        aiQuyTrinh: ['Quy trình xây dựng mô hình học máy', { ve: 'quytrinh', tieude: 'Quy trình học máy', buoc: 'Thu thập dữ liệu\nLàm sạch, chuẩn bị dữ liệu\nChọn mô hình\nHuấn luyện mô hình\nĐánh giá mô hình\nTriển khai, sử dụng', kieu: 'ngang', w: 640, h: 150 }],
        aiKhoaHocDL: ['Quy trình khoa học dữ liệu (vòng)', { ve: 'quytrinh', tieude: 'Khoa học dữ liệu', buoc: 'Đặt câu hỏi, xác định vấn đề\nThu thập dữ liệu\nXử lí, làm sạch dữ liệu\nPhân tích, trực quan hoá\nXây dựng mô hình\nTrình bày, ra quyết định', kieu: 'vong', w: 520, h: 400 }],
        aiPrompt: ['Cấu trúc một câu lệnh (prompt) tốt cho AI', { ve: 'quytrinh', tieude: 'Viết câu lệnh cho trợ lí AI', buoc: 'Vai trò: AI đóng vai ai?\nNhiệm vụ: cần làm gì?\nBối cảnh: đối tượng, dữ kiện\nYêu cầu: độ dài, định dạng\nKiểm tra lại kết quả', kieu: 'ngang', w: 640, h: 150 }],
        aiHoiThoai: ['Hội thoại với trợ lí AI (chatbot)', { ve: 'hoithoai', tenai: 'Trợ lí AI', noidung: 'Người dùng: Hãy giải thích "học máy" cho học sinh lớp 12 trong ba câu.\nAI: Học máy là cách để máy tính tự tìm ra quy luật từ dữ liệu thay vì được lập trình từng bước. Máy được cho xem rất nhiều ví dụ, rồi điều chỉnh mô hình để dự đoán ngày càng đúng hơn. Sau khi học xong, mô hình dùng quy luật đó cho dữ liệu mới.\nNgười dùng: Cho một ví dụ trong đời sống.\nAI: Hộp thư điện tử học từ hàng nghìn thư đã được đánh dấu "thư rác" hay "thư thường" để tự lọc thư rác mới.', ghichu: 'AI có thể trả lời sai hoặc bịa thông tin: luôn kiểm chứng lại với nguồn đáng tin cậy và không chia sẻ thông tin cá nhân.', w: 560, h: 400 }],
      }],
    ],
    fields: {
      noron: [['xv', 'Các đầu vào x₁; x₂; … (ngăn bằng dấu ; hoặc dấu cách)'], ['ts', 'Các trọng số w₁; w₂; …'], ['b', 'Độ lệch (bias) b'], ['ham', 'Hàm kích hoạt', 'sel', HAM]],
      mangnoron: [['lop', 'Số nơ-ron mỗi lớp (vd 3 4 4 2)'], ['vao', 'Tên các đầu vào (ngăn bằng dấu ;)'], ['ra', 'Tên các đầu ra (ngăn bằng dấu ;)']],
      knn: [['diem', 'Dữ liệu đã gán nhãn: mỗi dòng "x y nhãn"', 'area'], ['moi', 'Điểm mới cần phân loại "x y"'], ['k', 'Số láng giềng k', 'num'], ['tenx', 'Tên trục ngang'], ['teny', 'Tên trục đứng']],
      kmeans: [['diem', 'Dữ liệu: mỗi dòng "x y"', 'area'], ['k', 'Số cụm k (1 – 6)', 'num'], ['st', 'Bước đang xem (bắt đầu từ 0)', 'num']],
      hoiquy: [['diem', 'Dữ liệu: mỗi dòng "x y"', 'area'], ['du', 'Dự đoán y tại x = (để trống nếu không cần)'], ['phandu', 'Hiện sai số (khoảng cách từ điểm tới đường thẳng)', 'chk'], ['tenx', 'Tên trục ngang'], ['teny', 'Tên trục đứng']],
      caykd: [['cay', 'Các nút: mỗi dòng một nút, thụt lề 2 dấu cách cho nút con; "Có: …" ghi nhãn nhánh', 'area'], ['fs', 'Cỡ chữ', 'num']],
      nhamlan: [['duong', 'Tên lớp dương'], ['am', 'Tên lớp âm'], ['tp', 'TP: dương, đoán dương', 'num'], ['fn', 'FN: dương, đoán âm', 'num'], ['fp', 'FP: âm, đoán dương', 'num'], ['tn', 'TN: âm, đoán âm', 'num']],
      quytrinh: [['tieude', 'Tiêu đề'], ['buoc', 'Các bước, mỗi dòng một bước', 'area'], ['kieu', 'Cách xếp', 'sel', { ngang: 'Hàng ngang', doc: 'Hàng dọc', vong: 'Vòng tròn khép kín' }]],
      hoithoai: [['noidung', 'Hội thoại: mỗi lượt bắt đầu bằng "Người dùng:" hoặc "AI:"', 'area'], ['tenai', 'Tên trợ lí AI'], ['ghichu', 'Lưu ý ở cuối (để trống nếu không cần)']],
    },
    help: {
      noron: 'Nơ-ron tính tổng có trọng số z = w₁x₁ + w₂x₂ + … + b rồi đưa qua hàm kích hoạt để ra y. Đổi đầu vào, trọng số, độ lệch để học sinh thấy đầu ra thay đổi (vd mô phỏng cổng AND: w = 1; 1, b = −1,5).',
      mangnoron: 'Mỗi lớp nhiều hơn 8 nơ-ron sẽ vẽ gọn bằng dấu ⋮. Lớp đầu vào màu xanh lá, các lớp ẩn màu xanh dương, lớp đầu ra màu cam.',
      knn: 'k-NN: tìm k điểm dữ liệu gần điểm mới nhất (đường tròn nét đứt), lớp nào chiếm nhiều hơn thì điểm mới thuộc lớp đó (hoà thì theo điểm gần nhất). Thử đổi k = 1, 3, 5 để thấy kết quả thay đổi.',
      kmeans: 'Bấm ⏮ ◀ ▶ ⏭ để xem từng bước: gán mỗi điểm vào tâm gần nhất, rồi dời tâm về trung bình cộng các điểm của cụm; lặp đến khi tâm không đổi.',
      hoiquy: 'Đường thẳng y = ax + b được tính bằng phương pháp bình phương nhỏ nhất; R² càng gần 1 thì đường thẳng càng khớp dữ liệu.',
      caykd: 'Ví dụ:<br>Trời có mưa?<br>&nbsp;&nbsp;Có: Ở nhà<br>&nbsp;&nbsp;Không: Đi chơi<br>Nút có nút con vẽ màu xanh dương, nút lá (kết luận) màu xanh lá. Bỏ phần "Có:" nếu không cần nhãn nhánh (dùng được cho sơ đồ phân loại).',
      nhamlan: 'Ô xanh: mô hình đoán đúng; ô đỏ: đoán sai. Các chỉ số được tính tự động từ bốn ô.',
      quytrinh: 'Mỗi dòng một bước; chữ dài tự xuống dòng. Kiểu vòng tròn hợp với quy trình lặp lại (khoa học dữ liệu, vòng đời mô hình AI).',
      hoithoai: 'Dùng để minh hoạ cách đặt câu hỏi (prompt) cho chatbot và cách đánh giá câu trả lời. Dòng không có "Người dùng:" / "AI:" được nối vào lượt trước.',
    },
    use: {},
    label: { kmeans: (o, key, l) => (key === 'st' ? 'Bước đang xem (0 – ' + (kmeansBuoc(o).length - 1) + ')' : l) },
    nut: { kmeans: (o) => [['⏮', 'Về bước đầu', () => buocKM(o, 0)], ['◀', 'Bước trước', () => buocKM(o, (+o.st || 0) - 1)], ['▶', 'Bước sau', () => buocKM(o, (+o.st || 0) + 1)], ['⏭', 'Bước cuối', () => buocKM(o, 1e9)]] },
  });
  T._ve2 = { fmt, so, dsSo, ngat, truc, cham, buocDep, bien, muiTenDen, MAU };
  Object.assign(T, { tinhNoron, tinhKNN, kmeansBuoc, tinhHoiQuy, docCay, tinhNhamLan, docHoiThoai });
})(typeof window !== 'undefined' ? window : globalThis);

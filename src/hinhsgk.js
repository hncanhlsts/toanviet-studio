// Hình và bảng thường gặp trong SGK Toán 6 – 10: mỗi loại khai báo tên, thông số mặc định, ô nhập và cách vẽ
(function (root) {
  'use strict';
  const r1 = (v) => Math.round(v * 10) / 10;
  const num = (s) => { const t = String(s).replace(/[−–]/g, '-').replace(/\s/g, '').replace(',', '.'); const [a, b] = t.split('/'); const v = b === undefined ? +a : +a / +b; if (t === '' || !isFinite(v)) throw new Error('Không hiểu số: ' + s); return v; };
  const list = (s) => String(s || '').split(/[;\n]/).map((x) => x.trim()).filter(Boolean);
  // số → chữ công thức: số nguyên, phân số mẫu nhỏ, còn lại số thập phân dấu phẩy
  function soTex(v) {
    if (Math.abs(v - Math.round(v)) < 1e-9) return String(Math.round(v) || 0);
    for (let d = 2; d <= 64; d++) if (Math.abs(v * d - Math.round(v * d)) < 1e-9) return (v < 0 ? '-' : '') + '\\frac{' + Math.abs(Math.round(v * d)) + '}{' + d + '}';
    return String(r1(v * 100) / 100).replace('.', '{,}');
  }

  // ---------- nét vẽ dùng chung ----------
  function Ve(o) {
    const svg = [], labels = [], color = o.color || '#111111', size = +o.size || 16;
    const st = (c, w, dash) => `stroke="${c || color}" stroke-width="${w || 1.3}"${dash ? ' stroke-dasharray="5 4"' : ''}`;
    const V = {
      svg, labels, color, size,
      line: (x1, y1, x2, y2, c, w, dash) => svg.push(`<line x1="${r1(x1)}" y1="${r1(y1)}" x2="${r1(x2)}" y2="${r1(y2)}" ${st(c, w, dash)}/>`),
      poly: (p, fill, c, w, dash) => svg.push(`<polygon points="${p.map((q) => r1(q[0]) + ',' + r1(q[1])).join(' ')}" fill="${fill || 'none'}" ${st(c, w, dash)}/>`),
      path: (d, c, w, dash, fill) => svg.push(`<path d="${d}" fill="${fill || 'none'}" ${st(c, w, dash)}/>`),
      circle: (x, y, r, fill, c) => svg.push(`<circle cx="${r1(x)}" cy="${r1(y)}" r="${r}" fill="${fill || 'none'}" stroke="${c || color}" stroke-width="1.2"/>`),
      // đầu mũi tên tại (x2, y2), hướng từ (x1, y1)
      head: (x1, y1, x2, y2, c) => { const a = Math.atan2(y2 - y1, x2 - x1), p = (d) => r1(x2 - 9 * Math.cos(a + d)) + ',' + r1(y2 - 9 * Math.sin(a + d)); svg.push(`<polygon points="${r1(x2)},${r1(y2)} ${p(0.38)} ${p(-0.38)}" fill="${c || color}"/>`); },
      arrow: (x1, y1, x2, y2, c, w) => { V.line(x1, y1, x2, y2, c, w); V.head(x1, y1, x2, y2, c); },
      // đường kích thước hai đầu mũi tên, chữ ở giữa (nằm về phía (lx, ly))
      dim: (x1, y1, x2, y2, tex, lx, ly) => { const c = '#c0392b'; V.line(x1, y1, x2, y2, c, 1); V.head(x1, y1, x2, y2, c); V.head(x2, y2, x1, y1, c); V.tex((x1 + x2) / 2 + (lx || 0), (y1 + y2) / 2 + (ly || 0), tex); },
      tex: (x, y, tex, more) => labels.push(Object.assign({ x, y, tex: String(tex), size, color }, more)),
      text: (x, y, text, more) => labels.push(Object.assign({ x, y, text: String(text), size: size - 2, color }, more)),
      out: (w, h, note) => ({ svg: svg.join(''), labels, w: Math.ceil(w), h: Math.ceil(h), errors: [], note: note || '' }),
    };
    return V;
  }

  // ---------- Bảng giá trị (kèm đồ thị) ----------
  function bangdt(o) {
    const DT = root.DaThuc || require('./dathuc.js');
    const m = String(o.ham || '').match(/^\s*([a-zA-Z](?:\s*\(\s*[a-z]\s*\))?)\s*=\s*(.+)$/);
    const ten = m ? m[1].replace(/\s/g, '') : 'y', bien = { v: '' }, p = DT.docDaThuc(m ? m[2] : o.ham, bien), v = bien.v || 'x';
    const degs = [...p.keys()].sort((a, b) => b - a), val = (d) => p.get(d)[0] === 0n ? 0 : Number(p.get(d)[0]) / Number(p.get(d)[1]);
    const xs = list(o.xs).map(num);
    if (!xs.length) throw new Error('Nhập các giá trị của ' + v + ', ví dụ: -2; -1; 0; 1; 2');
    const term = (d, first) => { const c = val(d), a = Math.abs(c), bt = d ? v + (d > 1 ? '^{' + d + '}' : '') : ''; return (c < 0 ? '-' : first ? '' : '+') + (a === 1 && d ? '' : soTex(a)) + bt; };
    const tong = degs.map((d, i) => term(d, !i)).join('') || '0';
    const f = (x) => degs.reduce((s, d) => s + val(d) * x ** d, 0);
    const rows = [{ h: v, vals: xs, cho: false }];
    const hang = o.tach ? degs.filter((d) => d) : [];
    hang.forEach((d) => rows.push({ h: term(d, true), vals: xs.map((x) => val(d) * x ** d), cho: true }));
    rows.push({ h: (ten === 'y' ? 'y' : ten) + '=' + tong, vals: xs.map(f), cho: true });
    const V = Ve(o), s = V.size, cao = s * 2.3, c0 = Math.max(s * 4, (ten.length + 1 + tong.replace(/\\frac\{\d+\}|\\frac|\{|\}|\^/g, '').length) * s * 0.66 + s * 1.5), cw = s * 3, W = c0 + cw * xs.length + 2, H = cao * rows.length + 2;
    V.poly([[1, 1], [c0, 1], [c0, H - 1], [1, H - 1]], '#f3f1d8', 'none', 0);
    for (let i = 0; i <= rows.length; i++) V.line(1, 1 + i * cao, W - 1, 1 + i * cao, '#7f8c8d', 1);
    [1, c0].concat(xs.map((_, i) => c0 + cw * (i + 1))).forEach((x) => V.line(Math.min(x, W - 1), 1, Math.min(x, W - 1), H - 1, '#7f8c8d', 1));
    rows.forEach((r, i) => {
      const y = 1 + cao * (i + 0.5);
      V.tex(c0 / 2, y, r.h);
      r.vals.forEach((u, j) => V.tex(c0 + cw * (j + 0.5), y, o.giau && r.cho ? '?' : soTex(u), o.giau && r.cho ? { color: '#2980b9' } : null));
    });
    if (!o.dothi) return V.out(W, H);
    // đồ thị bên dưới bảng: đúng các điểm trong bảng, có đường gióng
    const ys = xs.map(f), x0 = Math.min(0, ...xs) - 1, x1 = Math.max(0, ...xs) + 1, y0 = Math.min(0, ...ys) - 1, y1 = Math.max(0, ...ys) + 1;
    const gw = Math.max(W, 300), gh = 300, k = Math.min((gw - 40) / (x1 - x0), gh / (y1 - y0)), ky = Math.min(gh / (y1 - y0), k * 2);
    const X = (x) => (gw - k * (x1 - x0)) / 2 + (x - x0) * k, Y = (y) => H + 20 + (y1 - y) * ky;
    V.arrow(X(x0), Y(0), X(x1), Y(0)); V.arrow(X(0), Y(y0), X(0), Y(y1));
    V.tex(X(x1) - 4, Y(0) + s, v); V.tex(X(0) - s * 0.7, Y(y1) + 4, 'y'); V.tex(X(0) - s * 0.6, Y(0) + s * 0.8, 'O');
    let d = '';
    for (let i = 0; i <= 200; i++) { const x = x0 + (x1 - x0) * i / 200, y = f(x); if (y < y0 || y > y1) { d += ' '; continue; } d += (d === '' || d.endsWith(' ') ? 'M' : 'L') + r1(X(x)) + ',' + r1(Y(y)); }
    V.path(d, '#2e86c1', 1.6);
    xs.forEach((x, i) => {
      const y = ys[i];
      if (x) { V.line(X(x), Y(0), X(x), Y(y), null, 0.8, true); V.tex(X(x), Y(0) + (y < 0 ? -s * 0.8 : s * 0.8), soTex(x), { size: s - 3 }); }
      if (y) { V.line(X(0), Y(y), X(x), Y(y), null, 0.8, true); if (ys.indexOf(y) === i && Math.abs(y) * ky > s * 1.3) V.tex(X(0) - s * 0.9, Y(y), soTex(y), { size: s - 3, bg: true }); }
      V.circle(X(x), Y(y), 3, '#c0392b', '#c0392b');
    });
    return V.out(gw, H + 40 + (y1 - y0) * ky);
  }

  // ---------- Phân tích ra thừa số nguyên tố ----------
  const uocNho = (n) => { for (let d = 2; d * d <= n; d++) if (n % d === 0) return d; return n; };
  const soTN = (s) => { const n = num(s); if (!Number.isInteger(n) || n < 2 || n > 1e6) throw new Error('Nhập số tự nhiên từ 2 đến 1 000 000'); return n; };
  function giauSo(o) { const g = list(o.giau).map(Number); return (v) => { const i = g.indexOf(v); if (i < 0) return String(v); g.splice(i, 1); return '?'; }; }
  function caygt(o) {
    const n = soTN(o.so), an = giauSo(o), V = Ve(o), s = V.size;
    let dau = null;
    const m = String(o.dau || '').match(/(\d+)\s*[x×·*.]\s*(\d+)/);
    if (m) { if (+m[1] * +m[2] !== n || +m[1] < 2 || +m[2] < 2) throw new Error('Cách tách đầu phải có tích bằng ' + n); dau = [+m[1], +m[2]]; }
    const cay = (v, tach) => { const c = tach || (uocNho(v) === v ? null : [uocNho(v), v / uocNho(v)]); return { v, con: c ? c.map((u) => cay(u)) : null }; };
    let x = 0, sau = 0;
    const xep = (t, d) => { t.d = d; sau = Math.max(sau, d); if (!t.con) { t.x = x++; return; } t.con.forEach((c) => xep(c, d + 1)); t.x = (t.con[0].x + t.con[1].x) / 2; };
    const goc = cay(n, dau); xep(goc, 0);
    const dx = s * 3.4, dy = s * 3, R = s * 1.05, X = (t) => R + 6 + t.x * dx, Y = (t) => R + 4 + t.d * dy;
    const ve = (t) => {
      if (t.con) { t.con.forEach((c) => { V.line(X(t), Y(t) + R * 0.8, X(c), Y(c) - R * 0.8, '#555555', 1); ve(c); }); V.tex((X(t.con[0]) + X(t.con[1])) / 2, Y(t.con[0]), '\\times'); }
      const nto = !t.con;
      V.circle(X(t), Y(t), r1(R), nto ? '#f5b041' : '#ffffff', nto ? '#f5b041' : '#555555');
      V.tex(X(t), Y(t), an(t.v));
    };
    ve(goc);
    return V.out(R * 2 + 14 + Math.max(0, x - 1) * dx, R * 2 + 10 + sau * dy);
  }
  function cotnt(o) {
    const n = soTN(o.so), an = giauSo(o), V = Ve(o), s = V.size, h = s * 2.1;
    const buoc = []; for (let v = n; v > 1;) { const p = uocNho(v); buoc.push([v, p]); v /= p; }
    const trai = o.chu ? s * 9 : s * 0.5, cx = trai + s * 2, H = h * (buoc.length + 1) + 6;
    V.line(cx + s * 1.3, 2, cx + s * 1.3, H - 2);
    buoc.concat([[1, null]]).forEach(([v, p], i) => {
      const y = 4 + h * (i + 0.5);
      V.tex(cx, y, an(v), { color: '#1f618d' });
      if (p) { V.circle(cx + s * 2.7, y, r1(s * 0.85), '#f5b041', '#f5b041'); V.tex(cx + s * 2.7, y, an(p)); }
      if (o.chu && i) { const [a, q] = buoc[i - 1]; V.tex(trai - s * 1.6, y, a + ':' + q + '=' + v, { ax: 'r' }); V.arrow(trai - s * 1.3, y, trai + s * 0.4, y, '#555555', 1); }
    });
    return V.out(cx + s * 4.2, H);
  }

  // ---------- Cộng, trừ số nguyên trên trục số ----------
  function trucso(o) {
    const s0 = String(o.phep || '').replace(/[−–]/g, '-').replace(/\s/g, '');
    const hang = s0.match(/[+-]?(\(-?\+?\d+\)|\d+)/g);
    if (!hang || hang.join('') !== s0) throw new Error('Viết phép tính dạng (-3) + (-5) hoặc 2 - 6');
    const buoc = hang.map((t) => { const m = t.match(/^([+-])?\(?([+-]?\d+)\)?$/); return (m[1] === '-' ? -1 : 1) * +m[2]; });
    const moc = [0]; buoc.forEach((b) => moc.push(moc[moc.length - 1] + b));
    const lo = Math.min(...moc) - 1, hi = Math.max(...moc) + 1;
    if (hi - lo > 40) throw new Error('Trục số chỉ vẽ tới 40 đơn vị');
    const V = Ve(o), s = V.size, u = Math.min(s * 2.4, 620 / (hi - lo)), X = (v) => 16 + (v - lo) * u, y = 28 + buoc.length * s * 1.3;
    V.arrow(X(lo), y, X(hi) + 14, y);
    for (let v = lo + 1; v <= hi - 1; v++) V.line(X(v), y - 4, X(v), y + 4, null, 1);
    const mau = ['#2e86c1', '#27ae60', '#c0392b', '#8e44ad'];
    buoc.forEach((b, i) => { const yy = y - s * 1.3 * (i + 1) - 8; V.line(X(moc[i]), y, X(moc[i]), yy, '#777777', 0.8, true); V.line(X(moc[i + 1]), y, X(moc[i + 1]), yy, '#777777', 0.8, true); if (b) V.arrow(X(moc[i]), yy, X(moc[i + 1]), yy, mau[i % 4], 1.6); });
    V.circle(X(0), y, 3, '#2e86c1', '#2e86c1'); V.tex(X(0) + s * 0.6, y - s * 0.8, 'O', { color: '#1f618d' });
    moc.slice(1).forEach((v, i) => { if (v && moc.indexOf(v) === i + 1) { V.circle(X(v), y, 3, '#2e86c1', '#2e86c1'); if (o.ten) V.tex(X(v) + s * 0.55, y - s * 0.8, 'ABCDEFGH'[i] || 'M', { color: '#1f618d' }); } });
    [...new Set([0, 1].concat(o.so === false ? [] : moc))].forEach((v) => { if (v >= lo && v <= hi) V.tex(X(v), y + s, String(v)); });
    return V.out(X(hi) + 30, y + s * 2);
  }

  // ---------- Phân số: hình vuông tô màu, sơ đồ nhân / chia cả tử và mẫu ----------
  const docPS = (s) => list(s).map((t) => { const m = t.replace(/[−–]/g, '-').match(/^(-?\d+)\s*\/\s*(-?\d+)$/); if (!m || !+m[2]) throw new Error('Viết phân số dạng 1/2; 2/4; 8/16'); return [+m[1], +m[2]]; });
  function hinhps(o) {
    const ps = docPS(o.ps), V = Ve(o), s = V.size, a = s * 6, gap = s * 3;
    ps.forEach(([t, m], i) => {
      if (t < 0 || m < 1 || t > m || m > 100) throw new Error('Hình tô màu cần phân số từ 0 đến 1, mẫu không quá 100');
      const c = Math.ceil(Math.sqrt(m)), cot = m % c ? (m % 2 ? m : 2) : c, hg = m / cot, x0 = 6 + i * (a + gap);
      for (let k = 0; k < m; k++) { const cx = k % cot, cy = Math.floor(k / cot), x = x0 + cx * a / cot, y = 4 + cy * a / hg, to = cx * hg + cy < t; V.poly([[x, y], [x + a / cot, y], [x + a / cot, y + a / hg], [x, y + a / hg]], to ? '#aee1f9' : '#ffffff', '#2e86c1', 1.2); }
      V.tex(x0 + a / 2, a + s * 2, '\\frac{' + t + '}{' + m + '}');
    });
    return V.out(12 + ps.length * a + (ps.length - 1) * gap, a + s * 3.8);
  }
  function sodops(o) {
    const ps = docPS(o.ps), V = Ve(o), s = V.size, gap = s * 6, y = s * 5.2, X = (i) => s * 2 + i * gap;
    if (ps.length < 2) throw new Error('Nhập ít nhất hai phân số bằng nhau');
    ps.forEach(([t, m], i) => { V.tex(X(i), y, '\\frac{' + t + '}{' + m + '}'); if (i) V.tex(X(i) - gap / 2, y, '='); });
    for (let i = 0; i + 1 < ps.length; i++) {
      const [t, m] = ps[i], [u, n] = ps[i + 1];
      if (t * n !== m * u) throw new Error('Hai phân số ' + t + '/' + m + ' và ' + u + '/' + n + ' không bằng nhau');
      const k = n / m, op = Math.abs(k) >= 1 ? '\\times ' + soTex(k) : ':' + soTex(1 / k), xa = X(i) + 6, xb = X(i + 1) - 6, mid = (xa + xb) / 2;
      [-1, 1].forEach((d) => { const y0 = y + d * s * 1.5, cy = y + d * s * 3.4; V.path(`M${r1(xa)},${r1(y0)}Q${r1(mid)},${r1(cy)} ${r1(xb)},${r1(y0)}`); V.head(mid, cy, xb, y0); V.tex(mid, y + d * s * 3.6, o.giau ? (Math.abs(k) >= 1 ? '\\times ' : ':') + '\\boxed{?}' : op); });
    }
    return V.out(X(ps.length - 1) + s * 2, s * 10.4);
  }

  // ---------- Mặt phẳng toạ độ: điểm, đường thẳng, giải hệ bằng đồ thị ----------
  function docDuong(src) {
    const s = String(src).replace(/[−–]/g, '-').replace(/\s/g, '').replace(/(\d),(\d)/g, '$1.$2').replace(/\\frac\{(\d+)\}\{(\d+)\}/g, '$1/$2');
    const ve = s.split('=');
    if (ve.length !== 2) throw new Error('Phương trình đường thẳng cần một dấu =: ' + src);
    const he = [0, 0, 0]; // a·x + b·y + c = 0
    ve.forEach((v, i) => {
      const t = v.match(/[+-]?[^+-]+/g);
      if (!t || t.join('') !== v) throw new Error('Không hiểu: ' + src);
      t.forEach((u) => { const m = u.match(/^([+-])?(\d+(?:\.\d+)?(?:\/\d+)?)?\*?([xy])?$/); if (!m || (!m[2] && !m[3])) throw new Error('Chỉ vẽ đường thẳng (bậc nhất theo x, y): ' + src); const k = (m[1] === '-' ? -1 : 1) * (m[2] ? num(m[2]) : 1) * (i ? -1 : 1); he[m[3] === 'x' ? 0 : m[3] === 'y' ? 1 : 2] += k; });
    });
    if (!he[0] && !he[1]) throw new Error('Phương trình không có x, y: ' + src);
    return he;
  }
  function oxy(o) {
    const diem = list(String(o.diem || '').replace(/\)\s*;/g, ')\n').replace(/\(([^()]*);([^()]*)\)/g, '($1|$2)')).map((t) => { const m = t.match(/^([A-Z]'?)\s*\(([^|]+)\|([^)]+)\)$/); if (!m) throw new Error('Viết điểm dạng M(3; 5/2)'); return { n: m[1], x: num(m[2]), y: num(m[3]) }; });
    const duong = list(o.duong).map((t) => ({ t, he: docDuong(t) }));
    let giao = null, note = '';
    if (o.giao && duong.length === 2) {
      const [[a, b, c], [d, e, f]] = duong.map((q) => q.he), D = a * e - b * d;
      if (Math.abs(D) > 1e-9) { giao = { n: 'M', x: (b * f - c * e) / D, y: (c * d - a * f) / D }; note = 'Hai đường thẳng cắt nhau: hệ có nghiệm duy nhất (' + r1(giao.x * 100) / 100 + '; ' + r1(giao.y * 100) / 100 + ')'; }
      else note = Math.abs(a * f - c * d) < 1e-9 && Math.abs(b * f - c * e) < 1e-9 ? 'Hai đường thẳng trùng nhau: hệ có vô số nghiệm' : 'Hai đường thẳng song song: hệ vô nghiệm';
    }
    const all = diem.concat(giao ? [giao] : []), pts = all.slice();
    duong.forEach(({ he: [a, b, c] }) => { if (a) pts.push({ x: -c / a, y: 0 }); if (b) pts.push({ x: 0, y: -c / b }); });
    const x0 = Math.floor(Math.min(-2, ...pts.map((p) => p.x))) - 1, x1 = Math.ceil(Math.max(2, ...pts.map((p) => p.x))) + 1;
    const y0 = Math.floor(Math.min(-2, ...pts.map((p) => p.y))) - 1, y1 = Math.ceil(Math.max(2, ...pts.map((p) => p.y))) + 1;
    if (x1 - x0 > 60 || y1 - y0 > 60) throw new Error('Toạ độ quá lớn để vẽ');
    const V = Ve(o), s = V.size, u = Math.min(s * 2.2, 480 / (x1 - x0), 480 / (y1 - y0)), X = (x) => 12 + (x - x0) * u, Y = (y) => 12 + (y1 - y) * u;
    if (o.luoi) { for (let i = x0; i <= x1; i++) V.line(X(i), Y(y0), X(i), Y(y1), '#d5d8dc', 0.7); for (let j = y0; j <= y1; j++) V.line(X(x0), Y(j), X(x1), Y(j), '#d5d8dc', 0.7); }
    V.arrow(X(x0), Y(0), X(x1) + 6, Y(0)); V.arrow(X(0), Y(y0), X(0), Y(y1) - 6);
    V.tex(X(x1), Y(0) + s, 'x'); V.tex(X(0) - s * 0.8, Y(y1), 'y'); V.tex(X(0) - s * 0.7, Y(0) + s * 0.8, 'O', { color: '#1f618d' });
    for (let i = x0 + 1; i < x1; i++) if (i) { V.line(X(i), Y(0) - 3, X(i), Y(0) + 3, null, 1); V.tex(X(i), Y(0) + s * 0.8, i, { size: s - 4 }); }
    for (let j = y0 + 1; j < y1; j++) if (j) { V.line(X(0) - 3, Y(j), X(0) + 3, Y(j), null, 1); V.tex(X(0) - s * 0.7, Y(j), j, { size: s - 4 }); }
    if (o.goc) [['I', 1, 1], ['II', -1, 1], ['III', -1, -1], ['IV', 1, -1]].forEach(([t, a, b]) => V.text(X(a > 0 ? x1 * 0.6 : x0 * 0.6), Y(b > 0 ? y1 * 0.6 : y0 * 0.6), t, { color: '#2471a3', size: s + 2 }));
    const mau = ['#2e86c1', '#c0392b', '#27ae60', '#8e44ad'];
    duong.forEach(({ t, he: [a, b, c] }, i) => {
      const P = [];
      const them = (x, y) => { if (x >= x0 - 1e-9 && x <= x1 + 1e-9 && y >= y0 - 1e-9 && y <= y1 + 1e-9 && !P.some((p) => Math.hypot(p[0] - x, p[1] - y) < 1e-6)) P.push([x, y]); };
      if (b) { them(x0, -(a * x0 + c) / b); them(x1, -(a * x1 + c) / b); }
      if (a) { them(-(b * y0 + c) / a, y0); them(-(b * y1 + c) / a, y1); }
      if (P.length < 2) return;
      P.sort((p, q) => p[0] - q[0] || p[1] - q[1]);
      const [p, q] = [P[0], P[P.length - 1]];
      V.line(X(p[0]), Y(p[1]), X(q[0]), Y(q[1]), mau[i % 4], 1.6);
      // nhãn phương trình chạy dọc theo đường, ở một đầu
      let g = Math.atan2(Y(q[1]) - Y(p[1]), X(q[0]) - X(p[0])) * 180 / Math.PI; if (g > 90) g -= 180; if (g < -90) g += 180;
      const cach = (u) => Math.min(99, ...all.map((d) => Math.hypot(d.x - p[0] - (q[0] - p[0]) * u, d.y - p[1] - (q[1] - p[1]) * u)));
      const tt = [0.84, 0.16, 0.72, 0.28].reduce((b, u) => (cach(u) > cach(b) + 0.3 ? u : b)), rad = g * Math.PI / 180, lx = X(p[0] + (q[0] - p[0]) * tt) + Math.sin(rad) * s * 0.8, ly = Y(p[1] + (q[1] - p[1]) * tt) - Math.cos(rad) * s * 0.8;
      if (o.nhan !== false) V.svg.push(`<text x="${r1(lx)}" y="${r1(ly)}" text-anchor="middle" dominant-baseline="middle" transform="rotate(${r1(g)} ${r1(lx)} ${r1(ly)})" font-family="Times New Roman, serif" font-style="italic" font-size="${s}" fill="${mau[i % 4]}">${t.replace(/-/g, '−').replace(/[<>&]/g, '')}</text>`);
    });
    all.forEach((p) => {
      if (p.x) { V.line(X(p.x), Y(0), X(p.x), Y(p.y), null, 0.8, true); if (!Number.isInteger(p.x)) V.tex(X(p.x), Y(0) + s * 1.2, soTex(p.x), { size: s - 3 }); }
      if (p.y) { V.line(X(0), Y(p.y), X(p.x), Y(p.y), null, 0.8, true); if (!Number.isInteger(p.y)) V.tex(X(0) - s, Y(p.y), soTex(p.y), { size: s - 3 }); }
      V.circle(X(p.x), Y(p.y), 3, '#c0392b', '#c0392b'); V.tex(X(p.x) + s * 0.7, Y(p.y) - s * 0.6, p.n, { color: '#1f618d' });
    });
    return V.out(X(x1) + 20, Y(y0) + 12, note);
  }

  // ---------- Nửa đường tròn đơn vị ----------
  function nuadtron(o) {
    const g = num(o.goc);
    if (g < 0 || g > 180) throw new Error('Góc từ 0° đến 180°');
    const V = Ve(o), s = V.size, R = 110 * s / 16, cx = R + s * 2, cy = R + s * 2, a = g * Math.PI / 180, mx = cx + R * Math.cos(a), my = cy - R * Math.sin(a);
    V.path(`M${r1(cx - R)},${r1(cy)}A${r1(R)},${r1(R)} 0 0 1 ${r1(cx + R)},${r1(cy)}`, '#c0392b', 1.5);
    V.arrow(cx - R - s * 1.5, cy, cx + R + s * 1.8, cy); V.arrow(cx, cy + s * 1.2, cx, cy - R - s * 1.6);
    V.line(cx, cy, mx, my);
    if (g !== 90) V.line(mx, my, mx, cy, null, 0.9, true);
    if (g > 0 && g < 180) V.line(mx, my, cx, my, null, 0.9, true);
    const ra = s * 1.5;
    if (g > 0) V.path(`M${r1(cx + ra)},${r1(cy)}A${r1(ra)},${r1(ra)} 0 0 0 ${r1(cx + ra * Math.cos(a))},${r1(cy - ra * Math.sin(a))}`, null, 1);
    V.tex(cx + s * 2.6 * Math.cos(a / 2), cy - s * 2.6 * Math.sin(a / 2), o.alpha ? '\\alpha' : soTex(g) + '^\\circ', { color: '#1f618d' });
    const xanh = { color: '#1f618d' };
    V.tex(mx + s * 0.9 * Math.sign(Math.cos(a) || 1), my - s * 0.6, 'M', xanh);
    V.tex(cx - s * 0.6, cy + s * 0.9, 'O', xanh); V.tex(cx + R, cy + s, '1'); V.tex(cx - R, cy + s, '-1'); V.tex(cx + s * 0.6, cy - R - s * 0.6, '1');
    V.tex(cx + R + s * 1.5, cy + s, 'x'); V.tex(cx - s * 0.8, cy - R - s * 1.3, 'y');
    if (o.chieu) { V.tex(mx, cy + s, 'N', xanh); V.tex(cx + (g > 90 ? s * 0.8 : -s * 0.8), my, 'P', xanh); }
    [[cx + R, cy], [cx - R, cy], [mx, my]].forEach((p) => V.circle(p[0], p[1], 2.5, '#2e86c1', '#2e86c1'));
    return V.out(cx + R + s * 2.8, cy + s * 2.2);
  }

  // ---------- Hình khai triển (có mép dán), cắt góc gấp hộp ----------
  function khaitrien(o) {
    const V = Ve(o), s = V.size, a = num(o.a), b = num(o.b), c = num(o.c), dv = o.dv ? '\\,\\text{' + String(o.dv).replace(/[\\{}$]/g, '') + '}' : '';
    if (!(a > 0 && b > 0 && c > 0)) throw new Error('Các kích thước phải lớn hơn 0');
    const mat = [], ghi = [];
    // mỗi mặt: danh sách đỉnh (đơn vị thật); ghi: [đoạn, số]
    const hcn = (x, y, w, h) => mat.push([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]);
    let W, H;
    const loai = o.loai || 'hop';
    if (loai === 'hop' || loai === 'lapphuong') {
      const d = a, r = loai === 'hop' ? b : a, h = loai === 'hop' ? c : a;
      // bốn mặt bên thành một dải, hai đáy ở mặt đầu
      hcn(0, r, d, h); hcn(d, r, r, h); hcn(d + r, r, d, h); hcn(2 * d + r, r, r, h); hcn(0, 0, d, r); hcn(0, r + h, d, r);
      W = 2 * d + 2 * r; H = h + 2 * r;
      ghi.push([[0, 0], [d, 0], d], [[0, 0], [0, r], r], [[0, r], [0, r + h], h]);
    } else {
      // lăng trụ đứng: đáy tam giác vuông (a, b) hoặc hình thang cân (đáy a, đáy b, chiều cao c = o.cao)
      const h = loai === 'lt3' ? c : num(o.cao);
      let canh, day;
      if (loai === 'lt3') { const t = Math.hypot(a, b); canh = [t, a, b]; day = [[0, 0], [a, 0], [0, b]]; }
      else { const e = (a - b) / 2, t = Math.hypot(e, c); canh = [t, a, t, b]; day = [[0, 0], [a, 0], [a - e, c], [e, c]]; }
      const cy = Math.max(...day.map((p) => p[1])), x0 = canh[0];
      let x = 0; canh.forEach((w) => { hcn(x, cy, w, h); x += w; });
      mat.push(day.map(([px, py]) => [x0 + px, cy - py]), day.map(([px, py]) => [x0 + px, cy + h + py]));
      W = x; H = h + 2 * cy;
      x = 0; canh.forEach((w, i) => { ghi.push([[x, cy + h], [x + w, cy + h], w, i === 1]); x += w; }); // mặt thứ hai dính đáy: ghi số vào trong mặt
      ghi.push([[0, cy], [0, cy + h], h]);
    }
    const k = Math.min(440 / W, 340 / H), m = s * 3.6, P = (p) => [m + p[0] * k, m + p[1] * k];
    // cạnh chung của hai mặt là đường gấp (nét đứt), cạnh chỉ thuộc một mặt là đường cắt
    const key = (p, q) => [p, q].map((v) => r1(v[0] * 50) + ',' + r1(v[1] * 50)).sort().join(' ');
    const dem = new Map(); mat.forEach((f) => f.forEach((p, i) => { const q = f[(i + 1) % f.length], kk = key(p, q); dem.set(kk, (dem.get(kk) || 0) + 1); }));
    const mau = o.mau === false ? '#ffffff' : '#d6eaf8';
    mat.forEach((f) => V.poly(f.map(P), mau, 'none', 0));
    mat.forEach((f) => {
      const tam = f.reduce((t, p) => [t[0] + p[0] / f.length, t[1] + p[1] / f.length], [0, 0]);
      f.forEach((p, i) => {
        const q = f[(i + 1) % f.length], gap = dem.get(key(p, q)) > 1, [A, B] = [P(p), P(q)];
        V.line(A[0], A[1], B[0], B[1], '#21618c', 1.2, gap);
        if (o.mep && !gap) {
          let nx = B[1] - A[1], ny = A[0] - B[0]; const L = Math.hypot(nx, ny) || 1, T = P(tam); nx /= L; ny /= L;
          if (nx * ((A[0] + B[0]) / 2 - T[0]) + ny * ((A[1] + B[1]) / 2 - T[1]) < 0) { nx = -nx; ny = -ny; }
          const d = Math.min(s * 0.9, L / 3), ux = (B[0] - A[0]) / L, uy = (B[1] - A[1]) / L;
          V.poly([A, [A[0] + nx * d + ux * d, A[1] + ny * d + uy * d], [B[0] + nx * d - ux * d, B[1] + ny * d - uy * d], B], '#eaf2f8', '#85929e', 0.8);
        }
      });
    });
    if (o.ghi !== false) ghi.forEach(([p, q, v, trong]) => { const [A, B] = [P(p), P(q)], ngang = Math.abs(A[1] - B[1]) < 1, lui = o.mep ? s * 1.9 : s * 0.9; const duoi = ngang && p[1] > 0.001 && !trong; V.tex((A[0] + B[0]) / 2 - (ngang ? 0 : lui + s * 0.4), (A[1] + B[1]) / 2 + (ngang ? (duoi ? lui : -lui) : 0), String(Math.round(v * 100) / 100).replace('.', '{,}') + dv); });
    return V.out(m * 2 + W * k, m * 2 + H * k);
  }
  function catgoc(o) {
    const V = Ve(o), s = V.size, x = num(o.x), y = num(o.y), z = num(o.z);
    if (!(x > 0 && 2 * x < y && 2 * x < z)) throw new Error('Cần 0 < x và 2x nhỏ hơn cả chiều dài y, chiều rộng z');
    const lb = (v, ten) => (o.chu ? ten : soTex(v));
    const k = Math.min(220 / y, 200 / z), m = s * 2, W = y * k, H = z * k, e = x * k, hong = '#fadbd8';
    V.poly([[m + e, m], [m + W - e, m], [m + W - e, m + e], [m + W, m + e], [m + W, m + H - e], [m + W - e, m + H - e], [m + W - e, m + H], [m + e, m + H], [m + e, m + H - e], [m, m + H - e], [m, m + e], [m + e, m + e]], hong);
    V.poly([[m, m], [m + W, m], [m + W, m + H], [m, m + H]]);
    V.poly([[m + e, m + e], [m + W - e, m + e], [m + W - e, m + H - e], [m + e, m + H - e]], 'none', null, 1, true);
    V.tex(m + W / 2, m + H + s, lb(y, 'y')); V.tex(m - s, m + H / 2, lb(z, 'z'));
    [[e, e / 2], [W - e, e / 2], [e, H - e / 2], [W - e, H - e / 2]].forEach(([u, v], i) => V.tex(m + u + (i % 2 ? -s * 0.6 : s * 0.6), m + v, lb(x, 'x')));
    // hộp gấp được: dài y − 2x, rộng z − 2x, cao x (phép chiếu xiên)
    const d = (y - 2 * x) * k, r = (z - 2 * x) * k * 0.5, c = e, ox = m + W + s * 3, oy = m + r + s + c, dx = r * 0.8, dy = -r * 0.7, mau = '#e91e63';
    const P = [[ox, oy], [ox + d, oy], [ox + d + dx, oy + dy], [ox + dx, oy + dy]], T = P.map((p) => [p[0], p[1] - c]);
    V.poly([P[0], P[1], P[2], T[2], T[3], T[0]], 'rgba(233,30,99,0.12)', 'none', 0);
    [[P[0], P[1]], [P[1], P[2]], [P[0], T[0]], [P[1], T[1]], [P[2], T[2]], [T[0], T[1]], [T[1], T[2]], [T[2], T[3]], [T[3], T[0]]].forEach(([p, q]) => V.line(p[0], p[1], q[0], q[1], mau, 1.3));
    [[P[3], P[0]], [P[3], P[2]], [P[3], T[3]]].forEach(([p, q]) => V.line(p[0], p[1], q[0], q[1], mau, 1, true));
    return V.out(ox + d + dx + s, Math.max(m + H + s * 2.2, oy + s));
  }

  // ---------- Hằng đẳng thức bằng diện tích ----------
  function hangdt(o) {
    const V = Ve(o), s = V.size, a = num(o.a), b = num(o.b), loai = o.loai || 'hieubp';
    if (!(a > 0 && b > 0) || (loai !== 'tong' && b >= a)) throw new Error(loai === 'tong' ? 'a, b phải lớn hơn 0' : 'Cần 0 < b < a');
    const vang = '#ffe94a', xanh = '#1fb6e8', tim = '#d7bde2', m = s * 2.6, k = 220 / (loai === 'tong' ? a + b : a), A = a * k, B = b * k;
    const o4 = (x, y, w, h, f) => V.poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], f, '#21618c', 1.1);
    if (loai === 'tong') {
      o4(m, m, A, A, vang); o4(m + A, m, B, A, xanh); o4(m, m + A, A, B, xanh); o4(m + A, m + A, B, B, tim);
      V.tex(m + A / 2, m + A / 2, 'a^2'); V.tex(m + A + B / 2, m + A / 2, 'ab'); V.tex(m + A / 2, m + A + B / 2, 'ab'); V.tex(m + A + B / 2, m + A + B / 2, 'b^2');
      const y = m - s; V.dim(m, y, m + A, y, 'a', 0, -s * 0.8); V.dim(m + A, y, m + A + B, y, 'b', 0, -s * 0.8);
      V.dim(m - s, m, m - s, m + A, 'a', -s * 0.8); V.dim(m - s, m + A, m - s, m + A + B, 'b', -s * 0.8);
      return V.out(m * 2 + A + B, m + A + B + s);
    }
    if (loai === 'hieu') {
      o4(m, m, A - B, A - B, vang); o4(m + A - B, m, B, A - B, xanh); o4(m, m + A - B, A - B, B, xanh); o4(m + A - B, m + A - B, B, B, tim);
      V.tex(m + (A - B) / 2, m + (A - B) / 2, '(a-b)^2'); V.tex(m + A - B / 2, m + A - B / 2, 'b^2');
      const y = m - s; V.dim(m, y, m + A - B, y, 'a-b', 0, -s * 0.8); V.dim(m + A - B, y, m + A, y, 'b', 0, -s * 0.8);
      V.dim(m - s, m, m - s, m + A, 'a', -s * 0.8);
      return V.out(m * 2 + A, m + A + s);
    }
    // a² − b²: hình vuông cạnh a cắt đi hình vuông cạnh b, phần còn lại ghép thành hình chữ nhật (a + b)(a − b)
    o4(m, m, B, B, vang); o4(m + B, m, A - B, B, xanh); o4(m, m + B, A, A - B, xanh);
    V.dim(m, m - s, m + B, m - s, 'b', 0, -s * 0.8); V.dim(m + B, m - s, m + A, m - s, 'a-b', 0, -s * 0.8);
    V.dim(m - s, m, m - s, m + A, 'a', -s * 0.8); V.dim(m, m + A + s, m + A, m + A + s, 'a', 0, s * 0.8);
    const x = m + A + s * 5, y = m + B;
    o4(x, y, A, A - B, xanh); o4(x + A, y, B, A - B, xanh);
    V.dim(x, y + A - B + s, x + A, y + A - B + s, 'a', 0, s * 0.8); V.dim(x + A, y + A - B + s, x + A + B, y + A - B + s, 'b', 0, s * 0.8);
    V.dim(x - s, y, x - s, y + A - B, 'a-b', -s * 1.4);
    const q = [m + A + s * 0.3, m + B / 2], t = [x + A + B / 2, y - 4];
    V.path(`M${r1(q[0])},${r1(q[1])}Q${r1(t[0])},${r1(q[1])} ${r1(t[0])},${r1(t[1])}`, '#555555', 1, true); V.head(t[0], t[1] - 20, t[0], t[1], '#555555');
    return V.out(x + A + B + s, m + A + s * 2.6);
  }

  // ---------- Khối trong khối, mực nước ----------
  function bekhoi(o) {
    const V = Ve(o), s = V.size, a = num(o.a), b = num(o.b), c = num(o.c), e = num(o.e || 0), n = num(o.nuoc || 0);
    if (!(a > 0 && b > 0 && c > 0) || e < 0 || e > Math.min(a, b, c) || n < 0 || n > c) throw new Error('Khối trong không được lớn hơn bể; mực nước từ 0 đến chiều cao bể');
    const k = Math.min(260 / a, 200 / c, 200 / b), W = a * k, D = b * k * 0.5, H = c * k, dx = D * 0.7, dy = -D * 0.65, m = s * 3;
    const P = (x, y, z) => [m + x * k + (y / b) * dx, m - dy + H + (y / b) * dy - z * k];
    const hop = (x0, y0, z0, lx, ly, lz, ben) => {
      const v = [];
      for (const z of [z0, z0 + lz]) v.push(P(x0, y0, z), P(x0 + lx, y0, z), P(x0 + lx, y0 + ly, z), P(x0, y0 + ly, z));
      const canh = [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]];
      canh.forEach(([i, j]) => V.line(v[i][0], v[i][1], v[j][0], v[j][1], null, ben ? 1.3 : 1, !ben || i === 3 || j === 3));
      return v;
    };
    if (n > 0) {
      const day = [P(0, 0, 0), P(a, 0, 0), P(a, 0, n), P(0, 0, n)];
      V.poly(day, 'rgba(93,173,226,0.28)', 'none', 0);
      V.poly([P(a, 0, 0), P(a, b, 0), P(a, b, n), P(a, 0, n)], 'rgba(93,173,226,0.36)', 'none', 0);
      V.poly([P(0, 0, n), P(a, 0, n), P(a, b, n), P(0, b, n)], 'rgba(93,173,226,0.18)', '#2e86c1', 0.8);
    }
    hop(0, 0, 0, a, b, c, true);
    if (e > 0) hop((a - e) / 2, (b - e) / 2, 0, e, e, e, false);
    const nhan = (t, v) => (t ? String(t) : soTex(v));
    V.tex(m + W / 2, m - dy + H + s, nhan(o.ta, a));
    V.tex(m - s * 1.6, m - dy + H / 2, nhan(o.tc, c));
    V.tex(m + dx / 2 - s * 1.1, m - dy / 2 - s * 0.5, nhan(o.tb, b));
    if (e > 0) { const q = P((a - e) / 2 + e / 2, (b - e) / 2, 0); V.tex(q[0], q[1] - s * 0.7, nhan(o.te, e)); }
    return V.out(m + W + dx + s * 2, m - dy + H + s * 2.2);
  }

  // ---------- Danh sách ----------
  const F = (k, label, type, extra) => Object.assign({ k, label, type: type || 'text' }, extra);
  const KINDS = {
    bangdt: { ten: 'Bảng giá trị hàm số, đa thức', ve: bangdt, md: { ham: 'y = -2x + 5', xs: '-2; -1; 0; 1; 2', tach: false, giau: false, dothi: false }, o: [F('ham', 'Hàm số / đa thức (y = -1/4x^2, H(x) = x^3 + 2x^2 - 5x - 6)'), F('xs', 'Các giá trị của x (cách nhau dấu ;)'), F('tach', 'Tách từng hạng tử thành hàng riêng', 'chk'), F('giau', 'Để trống giá trị (dấu ?)', 'chk'), F('dothi', 'Vẽ đồ thị với các điểm trong bảng', 'chk')] },
    oxy: { ten: 'Mặt phẳng toạ độ, giải hệ bằng đồ thị', ve: oxy, md: { diem: 'M(3; 5/2)\nA(2; -3)\nB(-2; 1)', duong: '', giao: true, nhan: true, luoi: false, goc: false }, o: [F('diem', 'Điểm (mỗi dòng một điểm)', 'area'), F('duong', 'Đường thẳng (mỗi dòng một phương trình: 2x - y = 3)', 'area'), F('giao', 'Hai đường thẳng: tìm giao điểm M, kết luận nghiệm', 'chk'), F('nhan', 'Ghi phương trình dọc theo đường', 'chk'), F('luoi', 'Lưới ô vuông', 'chk'), F('goc', 'Ghi bốn góc phần tư I – IV', 'chk')] },
    trucso: { ten: 'Cộng, trừ số nguyên trên trục số', ve: trucso, md: { phep: '(-3) + (-5)', ten: true, so: true }, o: [F('phep', 'Phép tính'), F('ten', 'Đặt tên điểm A, B…', 'chk'), F('so', 'Ghi số ở các mốc (tắt để học sinh tự đọc)', 'chk')] },
    caygt: { ten: 'Thừa số nguyên tố: sơ đồ cây', ve: caygt, md: { so: '24', dau: '2 x 12', giau: '' }, o: [F('so', 'Số cần phân tích'), F('dau', 'Tách lần đầu (vd 4 x 6; bỏ trống: ước nguyên tố nhỏ nhất)'), F('giau', 'Số thay bằng ? (vd 12; 2)')] },
    cotnt: { ten: 'Thừa số nguyên tố: sơ đồ cột', ve: cotnt, md: { so: '24', chu: true, giau: '' }, o: [F('so', 'Số cần phân tích'), F('chu', 'Ghi phép chia bên trái', 'chk'), F('giau', 'Số thay bằng ? (vd 6; 3)')] },
    hinhps: { ten: 'Phân số: hình vuông tô màu', ve: hinhps, md: { ps: '1/2; 2/4; 8/16' }, o: [F('ps', 'Các phân số (cách nhau dấu ;)')] },
    sodops: { ten: 'Phân số bằng nhau: sơ đồ mũi tên', ve: sodops, md: { ps: '1/2; 2/4; 8/16', giau: false }, o: [F('ps', 'Các phân số bằng nhau (cách nhau dấu ;)'), F('giau', 'Để ô ? thay cho số nhân, chia', 'chk')] },
    khaitrien: { ten: 'Khai triển hộp, lập phương, lăng trụ đứng', ve: khaitrien, md: { loai: 'hop', a: '4', b: '3', c: '2', cao: '5', dv: 'cm', mep: false, ghi: true, mau: true }, o: [F('loai', 'Hình', 'sel', { opts: { hop: 'Hình hộp chữ nhật', lapphuong: 'Hình lập phương', lt3: 'Lăng trụ đứng đáy tam giác vuông', lt4: 'Lăng trụ đứng đáy hình thang cân' } }), F('a', 'Chiều dài / cạnh / cạnh góc vuông a / đáy lớn'), F('b', 'Chiều rộng / cạnh góc vuông b / đáy nhỏ'), F('c', 'Chiều cao hộp / chiều cao lăng trụ tam giác / chiều cao hình thang'), F('cao', 'Chiều cao lăng trụ (đáy hình thang)'), F('dv', 'Đơn vị'), F('mep', 'Vẽ mép dán', 'chk'), F('ghi', 'Ghi kích thước', 'chk'), F('mau', 'Tô màu', 'chk')] },
    catgoc: { ten: 'Cắt bốn góc, gấp hộp không nắp', ve: catgoc, md: { x: '3', y: '16', z: '12', chu: true }, o: [F('x', 'Cạnh hình vuông cắt đi (x)'), F('y', 'Chiều dài tấm bìa (y)'), F('z', 'Chiều rộng tấm bìa (z)'), F('chu', 'Ghi chữ x, y, z (tắt: ghi số)', 'chk')] },
    hangdt: { ten: 'Hằng đẳng thức bằng diện tích', ve: hangdt, md: { loai: 'hieubp', a: '5', b: '3' }, o: [F('loai', 'Hằng đẳng thức', 'sel', { opts: { tong: '(a + b)²', hieu: '(a − b)²', hieubp: 'a² − b²' } }), F('a', 'Độ dài a'), F('b', 'Độ dài b')] },
    bekhoi: { ten: 'Khối trong khối, mực nước trong bể', ve: bekhoi, md: { a: '6', b: '4', c: '5', e: '2', nuoc: '3', ta: 'x+3', tb: 'x+1', tc: 'x+2', te: 'x' }, o: [F('a', 'Bể: chiều dài'), F('b', 'Bể: chiều rộng'), F('c', 'Bể: chiều cao'), F('e', 'Cạnh khối lập phương bên trong (0: không có)'), F('nuoc', 'Mực nước (0: không có)'), F('ta', 'Chữ ghi chiều dài (bỏ trống: ghi số)'), F('tb', 'Chữ ghi chiều rộng'), F('tc', 'Chữ ghi chiều cao'), F('te', 'Chữ ghi cạnh khối trong')] },
    nuadtron: { ten: 'Nửa đường tròn đơn vị (lượng giác)', ve: nuadtron, md: { goc: '135', chieu: true, alpha: false }, o: [F('goc', 'Góc (độ, từ 0 đến 180)'), F('chieu', 'Ghi hình chiếu N, P', 'chk'), F('alpha', 'Ghi α thay cho số đo', 'chk')] },
  };

  function render(o) {
    const r = KINDS[o.kind].ve(o);
    if (o.chuthich) { r.labels.push({ x: r.w / 2, y: r.h + 8, text: String(o.chuthich), size: (+o.size || 16) - 3, color: o.color || '#111111' }); r.h += 20; }
    return r;
  }
  const api = { KINDS, render };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.HinhSGK = api;
})(typeof window !== 'undefined' ? window : globalThis);

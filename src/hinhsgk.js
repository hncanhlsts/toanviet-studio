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
    const tatCa = list(o.duong), laTron = (t) => /\^\s*2|²/.test(t), duong = tatCa.filter((t) => !laTron(t)).map((t) => ({ t, he: docDuong(t) })), tron = tatCa.filter(laTron).map(docTron);
    let giao = null, note = '';
    if (o.giao && duong.length === 2) {
      const [[a, b, c], [d, e, f]] = duong.map((q) => q.he), D = a * e - b * d;
      if (Math.abs(D) > 1e-9) { giao = { n: 'M', x: (b * f - c * e) / D, y: (c * d - a * f) / D }; note = 'Hai đường thẳng cắt nhau: hệ có nghiệm duy nhất (' + r1(giao.x * 100) / 100 + '; ' + r1(giao.y * 100) / 100 + ')'; }
      else note = Math.abs(a * f - c * d) < 1e-9 && Math.abs(b * f - c * e) < 1e-9 ? 'Hai đường thẳng trùng nhau: hệ có vô số nghiệm' : 'Hai đường thẳng song song: hệ vô nghiệm';
    }
    const all = diem.concat(giao ? [giao] : []), pts = all.slice();
    duong.forEach(({ he: [a, b, c] }) => { if (a) pts.push({ x: -c / a, y: 0 }); if (b) pts.push({ x: 0, y: -c / b }); });
    tron.forEach((c) => pts.push({ x: c.x - c.r, y: c.y - c.r }, { x: c.x + c.r, y: c.y + c.r }));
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
    tron.forEach((c, i) => {
      V.circle(X(c.x), Y(c.y), r1(c.r * u), 'none', mau[i % 4]);
      V.line(X(c.x), Y(c.y), X(c.x + c.r * 0.707), Y(c.y + c.r * 0.707), mau[i % 4], 1, true);
      V.tex(X(c.x + c.r * 0.36) + s * 0.4, Y(c.y + c.r * 0.36) + s * 0.3, 'R=' + canTex(c.r2), { color: mau[i % 4], size: s - 3, ax: 'l' });
      all.push({ n: i ? 'I_' + (i + 1) : 'I', x: c.x, y: c.y });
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

  const ME = () => { if (!root.MathExpr) require('./mathexpr.js'); return root.MathExpr; };
  const chuanBT = (s) => String(s).replace(/[−–]/g, '-').replace(/²/g, '^2').replace(/³/g, '^3').replace(/(\d),(\d)/g, '$1.$2');
  const canTex = (v2) => { const r = Math.sqrt(v2); return Math.abs(r - Math.round(r * 1000) / 1000) < 1e-9 ? soTex(r) : '\\sqrt{' + soTex(v2) + '}'; };
  // khung toạ độ Oxy vừa đủ [x0, x1] × [y0, y1]
  function khung(o, x0, x1, y0, y1) {
    const V = Ve(o), s = V.size, u = Math.min(s * 2.6, 460 / (x1 - x0), 360 / (y1 - y0)), X = (x) => 14 + (x - x0) * u, Y = (y) => 14 + (y1 - y) * u;
    V.arrow(X(x0), Y(0), X(x1) + 6, Y(0)); V.arrow(X(0), Y(y0), X(0), Y(y1) - 6);
    V.tex(X(x1), Y(0) + s, 'x'); V.tex(X(0) - s * 0.8, Y(y1), 'y'); V.tex(X(0) - s * 0.6, Y(0) + s * 0.8, 'O', { color: '#1f618d' });
    const duong = (pts, c, w, dash) => { let d = '', ngat = true; pts.forEach(([x, y]) => { if (!isFinite(y) || y < y0 - 1e-9 || y > y1 + 1e-9 || x < x0 - 1e-9 || x > x1 + 1e-9) { ngat = true; return; } d += (ngat ? 'M' : 'L') + r1(X(x)) + ',' + r1(Y(y)); ngat = false; }); if (d) V.path(d, c, w, dash); };
    const diem = (x, y, ten, dx, dy) => { V.circle(X(x), Y(y), 3, '#c0392b', '#c0392b'); if (ten) V.tex(X(x) + (dx || 0) * s, Y(y) + (dy === undefined ? -0.8 : dy) * s, ten, { color: '#1f618d', size: s - 2 }); };
    return Object.assign(V, { X, Y, u, duong, diem, W: X(x1) + 22, H: Y(y0) + 14 });
  }
  const day = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n);

  // ---------- Ba đường conic ----------
  function conic(o) {
    const loai = o.loai || 'elip', xanh = '#2e86c1';
    if (loai === 'parabol') {
      const p = num(o.p); if (!(p > 0)) throw new Error('Tham số tiêu p phải lớn hơn 0');
      const x1 = Math.max(2 * p, 4), h = Math.sqrt(2 * p * x1), K = khung(o, -p / 2 - 1.5, x1 + 0.6, -h - 0.6, h + 0.6);
      K.duong(day(-h, h, 120).map((y) => [y * y / (2 * p), y]), xanh, 1.7);
      K.diem(p / 2, 0, 'F', 0.2, 0.9);
      if (o.tieudiem !== false) K.tex(K.X(p / 2), K.Y(0) - K.size, '\\left(' + soTex(p / 2) + ';0\\right)', { size: K.size - 4 });
      if (o.chuan) { K.line(K.X(-p / 2), K.Y(-h), K.X(-p / 2), K.Y(h), '#c0392b', 1.2, true); K.tex(K.X(-p / 2) - K.size * 0.8, K.Y(h) + K.size, '\\Delta'); }
      K.tex(K.X(x1 * 0.62), K.Y(h) + 4, 'y^2=' + (soTex(2 * p) === '1' ? '' : soTex(2 * p)) + 'x');
      return K.out(K.W, K.H, 'Tiêu điểm F(' + r1(p / 2 * 100) / 100 + '; 0), đường chuẩn x = ' + -r1(p / 2 * 100) / 100);
    }
    const a = num(o.a), b = num(o.b), hyp = loai === 'hypebol';
    if (!(a > 0 && b > 0) || (!hyp && !(a > b))) throw new Error(hyp ? 'a, b phải lớn hơn 0' : 'Elip cần a > b > 0');
    const c2 = hyp ? a * a + b * b : a * a - b * b, c = Math.sqrt(c2), xm = hyp ? Math.max(2.3 * a, c + 1) : a + 1.2, ym = hyp ? Math.max(b * Math.sqrt(xm * xm / (a * a) - 1), b + 1) : b + 1.2;
    const K = khung(o, -xm, xm, -ym, ym), s = K.size;
    if (o.coso) K.poly([[K.X(-a), K.Y(b)], [K.X(a), K.Y(b)], [K.X(a), K.Y(-b)], [K.X(-a), K.Y(-b)]], 'none', '#7f8c8d', 0.9, true);
    if (hyp) {
      if (o.tiemcan !== false) [1, -1].forEach((d) => K.duong(day(-xm, xm, 200).map((x) => [x, d * b / a * x]), '#c0392b', 1, true));
      [1, -1].forEach((d) => { const t = Math.acosh(xm / a); K.duong(day(-t, t, 120).map((u) => [d * a * Math.cosh(u), b * Math.sinh(u)]), xanh, 1.7); });
    } else K.duong(day(0, 2 * Math.PI, 160).map((t) => [a * Math.cos(t), b * Math.sin(t)]), xanh, 1.7);
    [-1, 1].forEach((d, i) => {
      K.diem(d * c, 0, 'F_' + (i + 1), hyp ? d * 0.6 : 0, 0.9);
      K.diem(d * a, 0, 'A_' + (i + 1), hyp ? -d * 0.7 : d * 0.7, hyp ? 0.9 : -0.7);
      if (!hyp || o.coso) K.diem(0, d * b, 'B_' + (i + 1), 0.8, -d * 0.6);
    });
    const binh = (v) => soTex(v * v);
    K.tex(K.X(xm * 0.52), K.Y(ym) + s, '\\frac{x^2}{' + binh(a) + '}' + (hyp ? '-' : '+') + '\\frac{y^2}{' + binh(b) + '}=1');
    if (o.tieudiem !== false) [-1, 1].forEach((d) => K.tex(K.X(d * c), K.Y(0) - s, (d < 0 ? '-' : '') + canTex(c2), { size: s - 4 }));
    const so = (v) => String(Math.round(v * 100) / 100).replace('.', ',');
    return K.out(K.W, K.H, 'Tiêu cự 2c = ' + so(2 * c) + ', tâm sai e = c/a ≈ ' + so(c / a));
  }

  // đường tròn từ phương trình (x − 1)² + (y + 2)² = 9 hoặc x² + y² − 2x + 4y − 4 = 0
  function docTron(src) {
    const ve = chuanBT(src).split('=');
    if (ve.length !== 2) throw new Error('Phương trình đường tròn cần một dấu =: ' + src);
    const f = ME().compile('(' + ve[0] + ')-(' + ve[1] + ')', ['x', 'y']), f0 = f(0, 0);
    const A = (f(1, 0) + f(-1, 0)) / 2 - f0, B = (f(0, 1) + f(0, -1)) / 2 - f0, D = (f(1, 0) - f(-1, 0)) / 2, E = (f(0, 1) - f(0, -1)) / 2;
    const thu = (x, y) => Math.abs(f(x, y) - (A * x * x + B * y * y + D * x + E * y + f0)) < 1e-6;
    if (!(Math.abs(A) > 1e-9) || Math.abs(A - B) > 1e-9 || !thu(1, 1) || !thu(2, -3) || !thu(3, 2)) throw new Error('Không phải phương trình đường tròn: ' + src);
    const cx = -D / (2 * A), cy = -E / (2 * A), r2 = cx * cx + cy * cy - f0 / A;
    if (!(r2 > 1e-9)) throw new Error('Phương trình này không xác định đường tròn (R² ≤ 0): ' + src);
    return { x: cx, y: cy, r: Math.sqrt(r2), r2 };
  }

  // ---------- Khối tròn xoay quanh Ox ----------
  function tronxoay(o) {
    const g = ME().compile(chuanBT(String(o.ham).replace(/^\s*y\s*=/, ''))), a = num(o.a), b = num(o.b);
    if (!(b > a)) throw new Error('Cần a < b');
    const f = (x) => Math.abs(g(x)), xs = day(a, b, 120), ys = xs.map(f);
    if (ys.some((y) => !isFinite(y))) throw new Error('Hàm số phải xác định trên cả đoạn [a; b]');
    const m = Math.max(...ys, 1), x0 = Math.min(0, a) - 0.8, x1 = Math.max(0, b) + 1.2, K = khung(o, x0, x1, -m - 0.6, m + 0.6), s = K.size;
    const tren = xs.map((x, i) => [K.X(x), K.Y(ys[i])]), duoi = xs.map((x, i) => [K.X(x), K.Y(-ys[i])]).reverse();
    K.poly(tren.concat(duoi), 'rgba(93,173,226,0.22)', 'none', 0);
    K.duong(xs.map((x, i) => [x, ys[i]]), '#2e86c1', 1.8); K.duong(xs.map((x, i) => [x, -ys[i]]), '#2e86c1', 1.3);
    const elip = (x, ben) => {
      const ry = f(x) * K.u, rx = Math.min(ry * 0.28, s * 1.3), cx = K.X(x), cy = K.Y(0);
      if (ry < 1) return;
      const nua = (sweep, dash) => K.path(`M${r1(cx)},${r1(cy - ry)}A${r1(rx)},${r1(ry)} 0 0 ${sweep} ${r1(cx)},${r1(cy + ry)}`, '#21618c', 1.2, dash);
      if (ben === 'phai') { nua(0); nua(1); } else if (ben === 'trai') { nua(0); nua(1, true); } else { nua(0, true); nua(1, true); }
    };
    elip(a, 'trai'); elip(b, 'phai'); if (o.lat) elip((a + b) / 2);
    if (a) K.tex(K.X(a) - s * 0.4, K.Y(0) + s * 0.8, soTex(a)); K.tex(K.X(b) + s * 0.4, K.Y(0) + s * 0.8, soTex(b));
    const im = ys.indexOf(Math.max(...ys));
    K.tex(K.X(xs[im]), K.Y(ys[im]) - s, 'y=' + ME().toTex(g.tree));
    const n = 200, h = (b - a) / n; let t = 0; for (let i = 0; i <= n; i++) t += (i === 0 || i === n ? 1 : i % 2 ? 4 : 2) * f(a + i * h) ** 2;
    const tich = t * h / 3, pi = Math.round(tich * 1000) / 1000;
    return K.out(K.W, K.H, 'V = π∫f²(x)dx ≈ ' + String(pi).replace('.', ',') + 'π ≈ ' + String(Math.round(Math.PI * tich * 100) / 100).replace('.', ','));
  }

  // ---------- Vật thể cắt bởi mặt phẳng vuông góc với Ox (tính thể tích theo S(x)) ----------
  function matcat(o) {
    const loai = o.loai || 'chop', h = num(o.cao), x = num(o.cat), L = loai === 'vatthe' ? 3 : num(o.L), l = loai === 'chop' ? 0 : loai === 'langtru' ? L : loai === 'chopcut' ? num(o.l) : 0;
    if (!(h > 0 && L > 0 && l >= 0)) throw new Error('Chiều cao và cạnh phải lớn hơn 0');
    if (!(x > 0 && x < h)) throw new Error('Vị trí mặt cắt x phải nằm giữa 0 và ' + soTex(h));
    // khối được co theo một khung cố định, số nhập vào chỉ quyết định tỉ lệ
    const D = 8, C = 4.2 / Math.max(L, l), KX = 0.45, KY = 0.32, a = loai === 'vatthe' || loai === 'chopcut' || loai === 'langtru' ? 1.6 : 0, b = a + D * (a ? 0.8 : 1);
    const xc = a + (b - a) * x / h, ym = loai === 'vatthe' ? 3 : 2.1 + 2.1 * KY, K = Ve(o), s = K.size, U = 34;
    // khung riêng: chỉ có trục Ox (hệ trục đầy đủ của khung() không hợp với hình khối)
    K.X = (v) => (v + 0.9) * U; K.Y = (v) => (ym + 0.9 - v) * U;
    K.duong = (ds, c, w) => K.path('M' + ds.map((q) => r1(K.X(q[0])) + ',' + r1(K.Y(q[1]))).join('L'), c, w);
    const W = K.X(b + 3.2), H = K.Y(-ym - 0.9);
    const P = (px, v, d) => [K.X(px + d * KX), K.Y(v + d * KY)];
    const doan = (p, q, khuat, c, w) => K.line(p[0], p[1], q[0], q[1], c || null, w || 1.4, khuat);
    const chu = (px, t, dy) => { K.line(K.X(px), K.Y(0) - 3, K.X(px), K.Y(0) + 3, null, 1); K.tex(K.X(px), K.Y(0) + s * (dy || 0.9), t); };
    K.arrow(K.X(-0.6), K.Y(0), K.X(b + 2.8), K.Y(0), null, 1);
    K.tex(K.X(b + 2.8), K.Y(0) + s * 0.9, 'x'); K.tex(K.X(0) - s * 0.5, K.Y(0) + s * 0.9, 'O');
    if (loai === 'vatthe') {
      const tren = (t) => 1.7 + 0.9 * Math.sin(t * 5.2) * (1 - t * 0.4), duoi = (t) => 1.6 + 0.7 * Math.sin(t * 4 + 2.2);
      const xs = day(0, 1, 90), px = (t) => a + (b - a) * t;
      K.poly(xs.map((t) => [K.X(px(t)), K.Y(tren(t))]).concat(xs.slice().reverse().map((t) => [K.X(px(t)), K.Y(-duoi(t))])), 'rgba(93,173,226,0.25)', 'none', 0);
      K.duong(xs.map((t) => [px(t), tren(t)]), '#2e86c1', 1.6); K.duong(xs.map((t) => [px(t), -duoi(t)]), '#2e86c1', 1.6);
      const elip = (t, fill, khuatTrai) => {
        const cx = K.X(px(t)), y1 = K.Y(tren(t)), y2 = K.Y(-duoi(t)), rx = r1((y2 - y1) * 0.13), ry = r1((y2 - y1) / 2);
        const nua = (sweep, dash) => K.path(`M${r1(cx)},${r1(y1)}A${rx},${ry} 0 0 ${sweep} ${r1(cx)},${r1(y2)}`, '#21618c', 1.2, dash);
        if (fill) K.path(`M${r1(cx)},${r1(y1)}A${rx},${ry} 0 0 0 ${r1(cx)},${r1(y2)}A${rx},${ry} 0 0 0 ${r1(cx)},${r1(y1)}Z`, 'none', 0, false, fill);
        nua(0); nua(1, khuatTrai);
      };
      elip(0, null, false); elip(x / h, 'rgba(231,84,128,0.4)', true); elip(1, null, false);
      chu(a, 'a'); chu(b, 'b'); chu(xc, 'x'); K.tex(K.X(xc), K.Y(tren(x / h)) - s, 'S(x)');
      return K.out(W, H, 'V = ∫ S(x)dx, x từ a đến b');
    }
    // bốn đỉnh mặt cắt vuông: trước-dưới, trước-trên, sau-trên, sau-dưới
    const vuong = (px, canh) => { const n = canh * C / 2; return [P(px, -n, -n), P(px, n, -n), P(px, n, n), P(px, -n, n)]; };
    const canh = (t) => l + (L - l) * t;
    // chóp: đỉnh ở O, đáy lớn bên phải; chóp cụt: đáy nhỏ bên trái
    const T = vuong(a, canh(0)), Ph = vuong(b, canh(1)), M = vuong(xc, canh(x / h));
    K.poly(Ph, 'rgba(93,173,226,0.18)', 'none', 0);
    K.poly(M, 'rgba(231,84,128,0.4)', '#c0392b', 1.2, true);
    for (let i = 0; i < 4; i++) {
      doan(Ph[i], Ph[(i + 1) % 4]);
      doan(T[i], Ph[i], i === 3);
      if (loai !== 'chop') doan(T[i], T[(i + 1) % 4], i >= 2);
    }
    if (a) chu(a, '0'); chu(b, 'h'); chu(xc, 'x');
    const n = canh(x / h) * C / 2, dinh = P(xc, n, 0);
    K.tex(dinh[0], K.Y(ym) - s * 0.8, 'S(x)', { color: '#c0392b' });
    const the = loai === 'langtru' ? 'V = S·h' : loai === 'chop' ? 'V = S·h/3' : 'V = h(S + √(SS′) + S′)/3';
    return K.out(W, H, the);
  }

  // ---------- Tiếp tuyến của đồ thị ----------
  function tieptuyen(o) {
    const g = ME().compile(chuanBT(String(o.ham).replace(/^\s*y\s*=/, ''))), x0 = num(o.x0), y0 = g(x0), h = 1e-5, k = Math.round((g(x0 + h) - g(x0 - h)) / (2 * h) * 1e6) / 1e6;
    if (!isFinite(y0) || !isFinite(k)) throw new Error('Hàm số không có đạo hàm tại x₀ = ' + o.x0);
    const xa = Math.min(0, x0) - 3, xb = Math.max(0, x0) + 3, gan = day(x0 - 2, x0 + 2, 60).map(g).filter(isFinite).concat(0, y0);
    const ya = Math.max(Math.min(...gan), y0 - 8) - 1, yb = Math.min(Math.max(...gan), y0 + 8) + 1, K = khung(o, xa, xb, ya, yb), s = K.size;
    K.duong(day(xa, xb, 300).map((x) => [x, g(x)]), '#2e86c1', 1.7);
    K.duong(day(xa, xb, 400).map((x) => [x, k * (x - x0) + y0]), '#c0392b', 1.5);
    if (x0) { K.line(K.X(x0), K.Y(0), K.X(x0), K.Y(y0), null, 0.8, true); K.tex(K.X(x0), K.Y(0) + (y0 < 0 ? -s : s), 'x_0', { size: s - 2 }); }
    if (y0) K.line(K.X(0), K.Y(y0), K.X(x0), K.Y(y0), null, 0.8, true);
    K.diem(x0, y0, 'M', -0.8, -0.6);
    const m = Math.round((y0 - k * x0) * 1e4) / 1e4, kk = Math.round(k * 1e4) / 1e4;
    const vp = (kk ? (kk === 1 ? '' : kk === -1 ? '-' : soTex(kk)) + 'x' : '') + (m ? (m > 0 && kk ? '+' : '') + soTex(m) : kk ? '' : '0');
    if (o.ghi !== false) K.tex(K.W / 2, K.H + s * 0.8, '\\text{Tiếp tuyến: }y=' + vp, { color: '#c0392b' });
    return K.out(K.W, K.H + (o.ghi !== false ? s * 1.8 : 0), 'Hệ số góc k = f′(x₀) = ' + String(kk).replace('.', ','));
  }

  // ---------- Nghiệm phương trình lượng giác trên đường tròn ----------
  function goPi(t) {
    for (const d of [1, 2, 3, 4, 6, 12]) { const n = t * d / Math.PI; if (Math.abs(n - Math.round(n)) < 1e-9) { const k = Math.round(n); if (!k) return '0'; const tu = (Math.abs(k) === 1 ? '' : Math.abs(k)) + '\\pi'; return (k < 0 ? '-' : '') + (d === 1 ? tu : '\\frac{' + tu + '}{' + d + '}'); } }
    return null;
  }
  function nghiemlg(o) {
    const ham = o.ham || 'sin';
    let src = chuanBT(o.m);
    const m = ME().compile(src.replace(/√\s*(\d+)/g, 'sqrt($1)'))(0);
    if (!isFinite(m)) throw new Error('Không hiểu giá trị m: ' + o.m);
    const mt = /√|sqrt/.test(src) ? ME().toTex(ME().parse(src.replace(/√\s*(\d+)/g, 'sqrt($1)'))) : soTex(m);
    const V = Ve(o), s = V.size, R = 115 * s / 16, cx = R + s * 2.5, cy = R + s * 2, P = (t) => [cx + R * Math.cos(t), cy - R * Math.sin(t)];
    V.circle(cx, cy, r1(R)); V.arrow(cx - R - s * 1.5, cy, cx + R + s * 1.8, cy); V.arrow(cx, cy + R + s, cx, cy - R - s * 1.5);
    V.tex(cx - s * 0.6, cy + s * 0.8, 'O'); V.tex(cx + R + s * 1.5, cy + s, ham === 'tan' ? '\\cos' : 'x'); V.tex(cx - s * 1.1, cy - R - s * 1.2, ham === 'tan' ? '\\sin' : 'y');
    let goc = [], nghiem = '', note = '';
    const lech = (t) => goPi(t);
    if (ham !== 'tan' && Math.abs(m) > 1 + 1e-12) { nghiem = '\\text{Phương trình vô nghiệm vì }|m|>1'; note = 'Vô nghiệm'; }
    if (ham === 'sin') {
      V.line(cx - R - s, cy - R * m, cx + R + s, cy - R * m, '#c0392b', 1.4); V.tex(cx - R - s * 1.6, cy - R * m, 'm', { color: '#c0392b' });
      if (!note) { const al = Math.asin(Math.max(-1, Math.min(1, m))); goc = Math.abs(Math.abs(m) - 1) < 1e-12 ? [al] : [al, Math.PI - al];
        const t = goc.map((g) => lech(g) || (g === al ? '\\alpha' : '\\pi-\\alpha'));
        nghiem = t.map((u) => 'x=' + u + '+k2\\pi').join(';\\;'); if (!lech(al)) note = 'α = arcsin m ≈ ' + (al * 180 / Math.PI).toFixed(2) + '°'; }
    } else if (ham === 'cos') {
      V.line(cx + R * m, cy - R - s * 0.6, cx + R * m, cy + R + s * 0.6, '#c0392b', 1.4); V.tex(cx + R * m + s * 0.6, cy - R - s * 0.6, 'm', { color: '#c0392b' });
      if (!note) { const al = Math.acos(Math.max(-1, Math.min(1, m))); goc = Math.abs(Math.abs(m) - 1) < 1e-12 ? [al] : [al, -al];
        const t = lech(al) || '\\alpha';
        nghiem = goc.length === 1 ? 'x=' + t + '+k2\\pi' : 'x=\\pm ' + t + '+k2\\pi'; if (!lech(al)) note = 'α = arccos m ≈ ' + (al * 180 / Math.PI).toFixed(2) + '°'; }
    } else {
      const al = Math.atan(m), yT = cy - R * Math.max(-2, Math.min(2, m));
      V.line(cx + R, cy + R + s, cx + R, cy - R - s, '#7f8c8d', 1); V.line(cx - R * Math.cos(al) * 1.15, cy + R * Math.sin(al) * 1.15, cx + R, cy - R * m, '#c0392b', 1.4);
      if (Math.abs(m) <= 2) { V.circle(cx + R, yT, 3, '#c0392b', '#c0392b'); V.tex(cx + R + s * 0.8, yT, 'T', { color: '#c0392b' }); }
      goc = [al, al + Math.PI]; const t = lech(al) || '\\alpha'; nghiem = 'x=' + t + '+k\\pi'; if (!lech(al)) note = 'α = arctan m ≈ ' + (al * 180 / Math.PI).toFixed(2) + '°';
    }
    if (nghiem.includes('\\alpha')) nghiem += '\\quad(\\' + ham + '\\alpha=' + mt + ')';
    goc.forEach((g, i) => { const p = P(g); V.line(cx, cy, p[0], p[1]); V.circle(p[0], p[1], 3, '#2e86c1', '#2e86c1'); V.tex(p[0] + s * 0.9 * Math.sign(Math.cos(g) || 1), p[1] - s * 0.7 * (Math.sin(g) >= 0 ? 1 : -1), i ? "M'" : 'M', { color: '#1f618d' }); });
    const W = Math.max(cx + R + s * 3, nghiem.replace(/\\[a-z]+|[{}\\;]/g, '').length * s * 0.55 + s * 2), H = cy + R + s * 2;
    V.tex(W / 2, H + s * 2.6, nghiem);
    V.tex(W / 2, H + s * 0.4, '\\' + ham + ' x=' + mt, { color: '#c0392b' });
    return V.out(W, H + s * 4.2, note);
  }

  // ---------- Oxyz: mặt phẳng, đường thẳng, mặt cầu từ phương trình ----------
  const bo3 = (t, src) => { const v = String(t).split(/[;|]/).map(num); if (v.length !== 3) throw new Error('Cần đủ ba toạ độ: ' + src); return v; };
  function docMP(src) {
    const ve = chuanBT(src).replace(/^[^:]*:/, '').split('=');
    if (ve.length !== 2) throw new Error('Phương trình mặt phẳng cần một dấu =: ' + src);
    const f = ME().compile('(' + ve[0] + ')-(' + ve[1] + ')', ['x', 'y', 'z']), d = f(0, 0, 0), n = [f(1, 0, 0) - d, f(0, 1, 0) - d, f(0, 0, 1) - d];
    if (!n.some((v) => Math.abs(v) > 1e-9) || Math.abs(f(2, -3, 5) - (2 * n[0] - 3 * n[1] + 5 * n[2] + d)) > 1e-6) throw new Error('Không phải phương trình mặt phẳng: ' + src);
    return { n, d };
  }
  function oxyz(o) {
    const vec = '\\(([^()]*)\\)';
    const mp = list(String(o.mp || '').replace(/;/g, '\n')).map(docMP);
    const dt = String(o.dt || '').split('\n').map((t) => t.trim()).filter(Boolean).map((t) => { const m = chuanBT(t).match(new RegExp('^([A-Z])\\s*' + vec + '.*?u\\s*' + vec + '$')); if (!m) throw new Error('Viết đường thẳng dạng A(1; 0; 2) u(2; 1; -1)'); const u = bo3(m[3], t); if (!u.some(Boolean)) throw new Error('Vectơ chỉ phương phải khác 0'); return { ten: m[1], A: bo3(m[2], t), u }; });
    const cau = String(o.cau || '').split('\n').map((t) => t.trim()).filter(Boolean).map((t) => { const m = chuanBT(t).match(new RegExp('^I\\s*' + vec + '\\s*[,;]?\\s*R\\s*=\\s*(.+)$')); if (!m) throw new Error('Viết mặt cầu dạng I(1; 2; 3) R = 2'); const R = num(m[2]); if (!(R > 0)) throw new Error('Bán kính phải lớn hơn 0'); return { I: bo3(m[1], t), R }; });
    // phép chiếu như SGK: Ox chếch xuống bên trái, Oy sang phải, Oz lên trên
    const pr = ([x, y, z]) => [y - 0.45 * x, -z + 0.4 * x], tam = [], them = (p) => tam.push(pr(p));
    const L = 2.5, truc = [[L, 0, 0], [0, L, 0], [0, 0, L]];
    const hinhMP = mp.map(({ n, d }) => {
      const chan = n.map((v) => (Math.abs(v) > 1e-9 ? -d / v : null));
      if (Math.abs(d) > 1e-9 && chan.every((v) => v !== null && Math.abs(v) <= 20)) {
        chan.forEach((v, i) => { if (Math.abs(v) + 1 > truc[i][i]) truc[i][i] = Math.abs(v) + 1; });
        return { pts: chan.map((v, i) => [0, 1, 2].map((j) => (i === j ? v : 0))), chan };
      }
      // song song với trục hoặc qua O: vẽ một miếng hình bình hành quanh hình chiếu của O
      const nn = n[0] * n[0] + n[1] * n[1] + n[2] * n[2], H = n.map((v) => -d * v / nn), chuan = (w) => { const l = Math.hypot(...w); return w.map((v) => v / l * 2.2); };
      const a = chuan(Math.abs(n[0]) + Math.abs(n[1]) > 1e-9 ? [-n[1], n[0], 0] : [1, 0, 0]), b = chuan([n[1] * a[2] - n[2] * a[1], n[2] * a[0] - n[0] * a[2], n[0] * a[1] - n[1] * a[0]]);
      return { pts: [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([p, q]) => H.map((v, i) => v + p * a[i] + q * b[i])) };
    });
    hinhMP.forEach((h) => h.pts.forEach(them));
    dt.forEach((d) => { const l = Math.hypot(...d.u); d.P = [-2.5, 2.5].map((t) => d.A.map((v, i) => v + d.u[i] / l * t)); d.P.forEach(them); });
    cau.forEach((c) => { const [X0, Y0] = pr(c.I); tam.push([X0 - c.R, Y0 - c.R], [X0 + c.R, Y0 + c.R]); });
    truc.forEach(them); them([0, 0, 0]);
    const xs = tam.map((p) => p[0]), ys = tam.map((p) => p[1]), xa = Math.min(...xs) - 0.5, xb = Math.max(...xs) + 0.5, ya = Math.min(...ys) - 0.5, yb = Math.max(...ys) + 0.5;
    const V = Ve(o), s = V.size, k = Math.min(s * 3, 480 / (xb - xa), 420 / (yb - ya)), T = (p) => { const [u, v] = pr(p); return [12 + (u - xa) * k, 12 + (v - ya) * k]; };
    const O = T([0, 0, 0]), mau = ['#2e86c1', '#e67e22', '#27ae60'];
    ['x', 'y', 'z'].forEach((ten, i) => {
      const am = [0, 0, 0]; am[i] = -0.8; const p = T(am), q = T(truc[i]);
      V.line(p[0], p[1], O[0], O[1], null, 0.9, true); V.arrow(O[0], O[1], q[0], q[1]); V.tex(q[0] + (i === 0 ? -s : s * 0.8), q[1] + (i === 2 ? 0 : s * 0.4), ten);
    });
    V.tex(O[0] - s * 0.6, O[1] - s * 0.6, 'O', { color: '#1f618d' });
    hinhMP.forEach((h, i) => {
      const c = mau[i % 3], P = h.pts.map(T);
      V.poly(P, i % 3 === 1 ? 'rgba(230,126,34,0.2)' : i % 3 === 2 ? 'rgba(39,174,96,0.2)' : 'rgba(46,134,193,0.2)', c, 1.2);
      if (h.chan) h.chan.forEach((v, j) => { V.circle(P[j][0], P[j][1], 2.5, c, c); V.tex(P[j][0] + (j === 2 ? -s * 0.9 : 0), P[j][1] + (j === 2 ? 0 : s * 0.9), soTex(Math.round(v * 1000) / 1000), { size: s - 3 }); });
      // tên mặt phẳng: tam giác thì ghi ngoài cạnh nối Oy – Oz, miếng phẳng thì ghi ở góc trong (tránh đè gốc O)
      const ten = h.chan ? [(P[1][0] + P[2][0]) / 2 + s, (P[1][1] + P[2][1]) / 2 - s * 0.7] : [P[0][0] * 0.7 + P[2][0] * 0.3, P[0][1] * 0.7 + P[2][1] * 0.3];
      V.tex(ten[0], ten[1], '(P' + "'".repeat(i) + ')', { color: c });
    });
    dt.forEach((d, i) => {
      const [p, q] = d.P.map(T), A = T(d.A), l = Math.hypot(...d.u), B = T(d.A.map((v, j) => v + d.u[j] / l * 1.3));
      V.line(p[0], p[1], q[0], q[1], '#8e44ad', 1.6); V.arrow(A[0], A[1], B[0], B[1], '#c0392b', 2);
      V.circle(A[0], A[1], 3, '#c0392b', '#c0392b'); V.tex(A[0] + s * 0.3, A[1] - s * 0.9, d.ten);
      V.tex(B[0] + s * 0.3, B[1] + s * 0.9, '\\vec{u}', { color: '#c0392b' }); V.tex(q[0] + s * 0.6, q[1] - s * 0.6, i ? 'd_' + (i + 1) : 'd', { color: '#8e44ad' });
    });
    cau.forEach((c, i) => {
      const I = T(c.I), r = c.R * k, col = mau[i % 3];
      V.circle(I[0], I[1], r1(r), 'rgba(46,134,193,0.08)', col);
      const nua = (sw, dash) => V.path(`M${r1(I[0] - r)},${r1(I[1])}A${r1(r)},${r1(r * 0.32)} 0 0 ${sw} ${r1(I[0] + r)},${r1(I[1])}`, col, 1, dash);
      nua(1, true); nua(0);
      V.line(I[0], I[1], I[0] + r * 0.82, I[1] - r * 0.57, col, 1, true);
      V.tex(I[0] + r * 0.45, I[1] - r * 0.3 - s * 0.6, 'R', { color: col });
      V.circle(I[0], I[1], 3, '#c0392b', '#c0392b'); V.tex(I[0] - s * 0.3, I[1] + s * 0.9, 'I');
    });
    return V.out(24 + (xb - xa) * k, 24 + (yb - ya) * k);
  }

  // ---------- Bảng kẻ ô: hàng đầu và cột đầu tô nền ----------
  const rongTex = (t) => { let n = 0, s = String(t).replace(/\\[dt]?frac\{([^{}]*)\}\{([^{}]*)\}/g, (_, a, b) => { n += Math.max(a.length, b.length); return ''; }); return n + s.replace(/\\text/g, '').replace(/\\[a-zA-Z]+/g, 'x').replace(/[{}^_\\,;]/g, '').length; };
  function bang(V, x, y, rows, dauHang, dauCot) {
    const s = V.size, cot = Math.max(...rows.map((r) => r.length)), rong = Array.from({ length: cot }, (_, j) => Math.max(s * 2.4, ...rows.map((r) => (r[j] === undefined ? 0 : rongTex(r[j]) * s * 0.56 + s * 1.2))));
    const cao = rows.map((r) => (r.some((t) => /frac|overline/.test(t)) ? s * 2.6 : s * 2)), W = rong.reduce((a, b) => a + b, 0), H = cao.reduce((a, b) => a + b, 0);
    if (dauHang) V.poly([[x, y], [x + W, y], [x + W, y + cao[0]], [x, y + cao[0]]], '#d6eaf8', 'none', 0);
    if (dauCot) V.poly([[x, y + (dauHang ? cao[0] : 0)], [x + rong[0], y + (dauHang ? cao[0] : 0)], [x + rong[0], y + H], [x, y + H]], '#f3f1d8', 'none', 0);
    let yy = y; rows.forEach((r, i) => { let xx = x; r.forEach((t, j) => { V.tex(xx + rong[j] / 2, yy + cao[i] / 2, t); xx += rong[j]; }); yy += cao[i]; });
    yy = y; for (let i = 0; i <= rows.length; i++) { V.line(x, yy, x + W, yy, '#7f8c8d', 1); yy += cao[i] || 0; }
    let xx = x; for (let j = 0; j <= cot; j++) { V.line(xx, y, xx, y + H, '#7f8c8d', 1); xx += rong[j] || 0; }
    return { W, H };
  }
  const gon = (v) => String(Math.round(v * 100) / 100).replace('.', '{,}');
  const bang2 = (v) => (Math.abs(v - Math.round(v * 100) / 100) < 1e-9 ? '=' : '\\approx ') + gon(v);
  const dongChu = (V, x, y, ds) => { ds.forEach((t, i) => V.tex(x, y + i * V.size * 2.1, t, { ax: 'l' })); return { H: ds.length * V.size * 2.1, W: Math.max(0, ...ds.map((t) => rongTex(t) * V.size * 0.55)) }; };

  // ---------- Số đặc trưng của mẫu số liệu (ghép nhóm hoặc không) ----------
  function dactrung(o) {
    const V = Ve(o), dong = String(o.dl || '').trim(), nhom = /[\[\(].*[\)\]]\s*:/.test(dong);
    let rows, tom, n, tb, ps;
    if (nhom) {
      const g = dong.split('\n').map((t) => t.trim()).filter(Boolean).map((t) => { const m = t.replace(/[−–]/g, '-').match(/^\[\s*([^;]+);\s*([^)\]]+)[\)\]]\s*:\s*(\d+)$/); if (!m) throw new Error('Mỗi dòng một nhóm dạng [0; 10): 5'); return { a: num(m[1]), b: num(m[2]), n: +m[3] }; });
      g.forEach((q, i) => { if (!(q.b > q.a) || (i && Math.abs(q.a - g[i - 1].b) > 1e-9)) throw new Error('Các nhóm phải nối tiếp nhau'); q.c = (q.a + q.b) / 2; });
      n = g.reduce((s, q) => s + q.n, 0);
      if (!n) throw new Error('Tổng tần số phải lớn hơn 0');
      tb = g.reduce((s, q) => s + q.n * q.c, 0) / n; ps = g.reduce((s, q) => s + q.n * (q.c - tb) ** 2, 0) / n;
      const phan = (k) => { let c = 0; for (const q of g) { if (q.n && c + q.n >= k * n - 1e-9) return q.a + (k * n - c) / q.n * (q.b - q.a); c += q.n; } return g[g.length - 1].b; };
      const im = g.reduce((b, q, i) => (q.n > g[b].n ? i : b), 0), t = g[im], d1 = t.n - (g[im - 1] ? g[im - 1].n : 0), d2 = t.n - (g[im + 1] ? g[im + 1].n : 0), mo = t.a + (d1 + d2 ? d1 / (d1 + d2) : 0.5) * (t.b - t.a);
      rows = [['\\text{Nhóm}'].concat(g.map((q) => '[' + soTex(q.a) + ';' + soTex(q.b) + ')')), ['\\text{Giá trị đại diện}'].concat(g.map((q) => soTex(q.c))), ['\\text{Tần số}'].concat(g.map((q) => String(q.n)))];
      tom = ['n=' + n + ',\\quad \\overline{x}' + bang2(tb), 'Q_1' + bang2(phan(0.25)) + ',\\quad Q_2=M_e' + bang2(phan(0.5)) + ',\\quad Q_3' + bang2(phan(0.75)), 'M_o' + bang2(mo) + ',\\quad R=' + gon(g[g.length - 1].b - g[0].a) + ',\\quad \\Delta_Q' + bang2(phan(0.75) - phan(0.25)), 's^2' + bang2(ps) + ',\\quad s' + bang2(Math.sqrt(ps))];
    } else {
      const x = list(dong.replace(/\n/g, ';')).map(num).sort((a, b) => a - b); n = x.length;
      if (n < 2) throw new Error('Nhập ít nhất hai số liệu, cách nhau dấu ; (hoặc mỗi dòng một nhóm [0; 10): 5)');
      tb = x.reduce((a, b) => a + b, 0) / n; ps = x.reduce((s, v) => s + (v - tb) ** 2, 0) / n;
      const tv = (a) => (a.length % 2 ? a[(a.length - 1) / 2] : (a[a.length / 2 - 1] + a[a.length / 2]) / 2);
      const q1 = tv(x.slice(0, Math.floor(n / 2))), q3 = tv(x.slice(Math.ceil(n / 2)));
      const gt = [...new Set(x)], ts = gt.map((v) => x.filter((u) => u === v).length), max = Math.max(...ts), mo = ts.every((t) => t === max) ? [] : gt.filter((_, i) => ts[i] === max);
      rows = [['\\text{Giá trị}'].concat(gt.map(soTex)), ['\\text{Tần số}'].concat(ts.map(String))];
      if (gt.length > 14) throw new Error('Nhiều giá trị khác nhau quá: hãy ghép nhóm');
      tom = ['n=' + n + ',\\quad \\overline{x}' + bang2(tb), 'Q_1=' + gon(q1) + ',\\quad Q_2=M_e=' + gon(tv(x)) + ',\\quad Q_3=' + gon(q3), (mo.length ? 'M_o=' + mo.map(soTex).join(';\\;') : '\\text{Không có mốt}') + ',\\quad R=' + gon(x[n - 1] - x[0]) + ',\\quad \\Delta_Q=' + gon(q3 - q1), 's^2' + bang2(ps) + ',\\quad s' + bang2(Math.sqrt(ps))];
    }
    const B = bang(V, 1, 1, rows, true, true);
    if (o.chiHoi) return V.out(B.W + 2, B.H + 2);
    const C = dongChu(V, 4, B.H + V.size * 1.6, tom);
    return V.out(Math.max(B.W, C.W) + 8, B.H + C.H + V.size * 0.8);
  }

  // ---------- Cấp số cộng, cấp số nhân ----------
  function capso(o) {
    const V = Ve(o), nhan = o.loai === 'nhan', u1 = num(o.u1), d = num(o.d), n = num(o.n);
    if (!Number.isInteger(n) || n < 2 || n > 15) throw new Error('Số số hạng từ 2 đến 15');
    if (nhan && !d) throw new Error('Công bội phải khác 0');
    const u = Array.from({ length: n }, (_, i) => (nhan ? u1 * d ** i : u1 + i * d)); let t = 0; const S = u.map((v) => (t += v));
    const hang = [['n'].concat(u.map((_, i) => String(i + 1))), ['u_n'].concat(u.map(soTex))];
    if (o.tong) hang.push(['S_n'].concat(S.map(soTex)));
    if (o.an) hang.slice(1).forEach((h) => h.forEach((_, j) => { if (j > 3) h[j] = '?'; }));
    const B = bang(V, 1, 1, hang, true, true), ngoac = (v) => (v < 0 ? '\\left(' + soTex(v) + '\\right)' : soTex(v));
    const ct = nhan ? ['u_n=u_1\\cdot q^{n-1}=' + soTex(u1) + '\\cdot ' + ngoac(d) + '^{n-1}', d === 1 ? 'S_n=n\\cdot u_1' : 'S_n=\\frac{u_1(1-q^n)}{1-q}'] : ['u_n=u_1+(n-1)d=' + soTex(u1) + '+(n-1)\\cdot ' + ngoac(d), 'S_n=\\frac{n(u_1+u_n)}{2}'];
    const C = dongChu(V, 4, B.H + V.size * 1.8, ct);
    return V.out(Math.max(B.W, C.W) + 8, B.H + C.H + V.size * 1.6);
  }

  // ---------- Tam giác Pascal, nhị thức Newton ----------
  const toHop = (n, k) => { let r = 1; for (let i = 1; i <= k; i++) r = r * (n - k + i) / i; return Math.round(r); };
  function pascal(o) {
    const V = Ve(o), s = V.size, n = num(o.n), b = num(o.b), a = String(o.a || 'x').replace(/[^a-zA-Z0-9^]/g, '') || 'x';
    if (!Number.isInteger(n) || n < 1 || n > 10) throw new Error('n từ 1 đến 10');
    const dx = s * 2.8, dy = s * 1.9, W0 = (n + 1) * dx + s * 4;
    let H = 4;
    if (o.tamgiac !== false) {
      for (let i = 0; i <= n; i++) {
        V.text(s * 1.6, 4 + dy * (i + 0.5), 'n = ' + i, { color: '#7f8c8d', size: s - 3 });
        for (let k = 0; k <= i; k++) { const x = s * 3 + (W0 - s * 3) / 2 + (k - i / 2) * dx, y = 4 + dy * (i + 0.5); if (i === n) V.circle(x, y, r1(s * 0.95), '#fdebd0', '#f5b041'); V.tex(x, y, toHop(i, k)); }
      }
      H = 4 + dy * (n + 1);
    }
    const lt = (v, m) => (m === 0 ? '' : m === 1 ? v : v + '^{' + m + '}');
    const hang = Array.from({ length: n + 1 }, (_, k) => { const c = toHop(n, k) * b ** k, bt = lt(a, n - k), dau = c < 0 ? '-' : k ? '+' : ''; return dau + (Math.abs(c) === 1 && bt ? '' : soTex(Math.abs(c))) + bt; }).filter((t, k) => toHop(n, k) * b ** k !== 0).join('');
    const ve = '(' + a + (b < 0 ? '-' + soTex(-b) : '+' + soTex(b)) + ')^{' + n + '}=';
    const rong = rongTex(ve + hang) * s * 0.6, W = Math.max(o.tamgiac !== false ? W0 : 0, rong + s);
    V.tex(W / 2, H + s * 1.3, ve + hang);
    return V.out(W, H + s * 2.6);
  }

  // ---------- Bảng phân bố xác suất, phân bố nhị thức ----------
  function phanbo(o) {
    const V = Ve(o);
    let x, p;
    if (o.loai === 'nhithuc') {
      const n = num(o.n), q = num(o.p);
      if (!Number.isInteger(n) || n < 1 || n > 10 || !(q > 0 && q < 1)) throw new Error('n từ 1 đến 10, 0 < p < 1');
      x = Array.from({ length: n + 1 }, (_, k) => k); p = x.map((k) => toHop(n, k) * q ** k * (1 - q) ** (n - k));
    } else {
      x = list(o.x).map(num); p = list(o.ps).map(num);
      if (x.length < 2 || x.length !== p.length) throw new Error('Số giá trị và số xác suất phải bằng nhau (ít nhất 2)');
      if (p.some((v) => v < 0) || Math.abs(p.reduce((a, b) => a + b, 0) - 1) > 1e-3) throw new Error('Các xác suất không âm và có tổng bằng 1');
    }
    const E = x.reduce((s, v, i) => s + v * p[i], 0), D = x.reduce((s, v, i) => s + (v - E) ** 2 * p[i], 0);
    const chu = (v) => { const t = soTex(v); return /frac/.test(t) || Math.abs(v - Math.round(v * 1e4) / 1e4) < 1e-12 ? t : String(Math.round(v * 1e4) / 1e4).replace('.', '{,}'); };
    const B = bang(V, 1, 1, [['X'].concat(x.map(soTex)), ['P'].concat(p.map((v) => (o.an ? '?' : chu(v))))], true, true);
    const C = dongChu(V, 4, B.H + V.size * 1.6, ['E(X)' + bang2(E), 'V(X)' + bang2(D) + ',\\quad \\sigma(X)' + bang2(Math.sqrt(D))]);
    return o.an ? V.out(B.W + 2, B.H + 2) : V.out(Math.max(B.W, C.W) + 8, B.H + C.H + V.size * 0.8);
  }

  // ================= CHUYÊN ĐỀ =================
  // ---------- Giải hệ ba ẩn bằng phương pháp Gauss ----------
  function gauss(o) {
    const src = String(o.he || '').split(/\n/).map((t) => t.trim()).filter(Boolean);
    if (src.length !== 3) throw new Error('Nhập đúng ba phương trình theo x, y, z, mỗi phương trình một dòng');
    const he = src.map((p) => { const { n, d } = docMP(p); return [n[0], n[1], n[2], -d]; }), ten = ['x', 'y', 'z'];
    const lam = (v) => (Math.abs(v) < 1e-9 ? 0 : Math.round(v * 1e9) / 1e9);
    const ve = (r) => { let t = ''; [0, 1, 2].forEach((j) => { const c = lam(r[j]); if (!c) return; t += (c < 0 ? '-' : t ? '+' : '') + (Math.abs(c) === 1 ? '' : soTex(Math.abs(c))) + ten[j]; }); return (t || '0') + '=' + soTex(lam(r[3])); };
    const cases = (m) => '\\begin{cases}' + m.map(ve).join('\\\\') + '\\end{cases}';
    const buoc = [{ m: he.map((r) => r.slice()), chu: '' }];
    const M = he.map((r) => r.slice());
    let hang = 0;
    for (let cot = 0; cot < 3 && hang < 3; cot++) {
      let p = M.findIndex((r, i) => i >= hang && lam(r[cot]));
      if (p < 0) continue;
      const nhan = [];
      // ưu tiên hàng có hệ số ±1 để khử cho gọn
      const q = M.findIndex((r, i) => i >= hang && Math.abs(Math.abs(r[cot]) - 1) < 1e-9);
      if (q >= 0) p = q;
      if (p !== hang) { [M[p], M[hang]] = [M[hang], M[p]]; nhan.push('đổi chỗ (' + (hang + 1) + ') và (' + (p + 1) + ')'); }
      for (let i = hang + 1; i < 3; i++) {
        const k = M[i][cot] / M[hang][cot];
        if (!lam(k)) continue;
        M[i] = M[i].map((v, j) => lam(v - k * M[hang][j]));
        nhan.push('(' + (i + 1) + ') ' + (k < 0 ? '+' : '−') + ' ' + (Math.abs(Math.abs(k) - 1) < 1e-9 ? '' : String(Math.round(Math.abs(k) * 1000) / 1000).replace('.', ',') + '·') + '(' + (hang + 1) + ')');
      }
      if (nhan.length) buoc.push({ m: M.map((r) => r.slice()), chu: nhan.join(';  ') });
      hang++;
    }
    const voNghiem = M.some((r) => !lam(r[0]) && !lam(r[1]) && !lam(r[2]) && lam(r[3]));
    let ket;
    if (voNghiem) ket = '\\text{Hệ vô nghiệm}';
    else if (hang < 3) ket = '\\text{Hệ có vô số nghiệm}';
    else { const x = [0, 0, 0]; for (let i = 2; i >= 0; i--) { let s2 = M[i][3]; for (let j = i + 1; j < 3; j++) s2 -= M[i][j] * x[j]; x[i] = s2 / M[i][i]; } ket = '\\text{Nghiệm của hệ: }(x;y;z)=\\left(' + x.map((v) => soTex(lam(v))).join(';') + '\\right)'; }
    const V = Ve(o), s = V.size, cao = s * 5.2;
    let W = 0;
    buoc.forEach((b, i) => {
      const y = s * 2.4 + i * cao, rong = Math.max(...b.m.map((r) => rongTex(ve(r)))) * s * 0.6 + s * 2;
      if (i) V.tex(s, y, '\\Leftrightarrow');
      V.tex(s * 2.6, y, cases(b.m), { ax: 'l' });
      if (b.chu) V.text(s * 2.6 + rong + s, y, b.chu, { ax: 'l', color: '#2471a3', size: s - 3 });
      W = Math.max(W, s * 2.6 + rong + s + b.chu.length * (s - 3) * 0.52);
    });
    const H = s * 2.4 + (buoc.length - 1) * cao + s * 3.2;
    if (!o.an) V.tex(s, H + s * 0.6, ket, { ax: 'l', color: '#c0392b' });
    return V.out(Math.max(W, rongTex(ket) * s * 0.55) + s, H + s * 2);
  }

  // ---------- Phép biến hình: tịnh tiến, đối xứng trục, đối xứng tâm, quay, vị tự ----------
  function bienhinh(o) {
    const loai = o.loai || 'vitu', ds = list(String(o.hinh || '').replace(/\)\s*;/g, ')\n').replace(/\(([^()]*);([^()]*)\)/g, '($1|$2)')).map((t) => { const m = t.match(/^([A-Z])\s*\(([^|]+)\|([^)]+)\)$/); if (!m) throw new Error('Viết đỉnh dạng A(1; 2)'); return { n: m[1], p: [num(m[2]), num(m[3])] }; });
    if (ds.length < 2) throw new Error('Hình cần ít nhất hai đỉnh');
    const hai = (t) => { const v = String(t).replace(/[()]/g, '').split(';').map(num); if (v.length !== 2) throw new Error('Cần hai số cách nhau dấu ; — ' + t); return v; };
    let anh, tam = null, truc = null, note;
    if (loai === 'tinhtien') { const v = hai(o.vecto); anh = (p) => [p[0] + v[0], p[1] + v[1]]; note = 'Phép tịnh tiến theo vectơ (' + o.vecto + ')'; }
    else if (loai === 'dxtruc') { const d = docDuong(o.truc), [a, b, c] = d, nn = a * a + b * b; truc = d; anh = (p) => { const k = 2 * (a * p[0] + b * p[1] + c) / nn; return [p[0] - k * a, p[1] - k * b]; }; note = 'Phép đối xứng trục d: ' + o.truc; }
    else {
      tam = hai(o.tam);
      const k = loai === 'dxtam' ? -1 : loai === 'vitu' ? num(o.k) : 1, g = loai === 'quay' ? num(o.goc) * Math.PI / 180 : 0;
      if (loai === 'vitu' && !k) throw new Error('Tỉ số vị tự phải khác 0');
      anh = (p) => { const dx = p[0] - tam[0], dy = p[1] - tam[1]; return [tam[0] + k * (dx * Math.cos(g) - dy * Math.sin(g)), tam[1] + k * (dx * Math.sin(g) + dy * Math.cos(g))]; };
      note = loai === 'dxtam' ? 'Phép đối xứng tâm O' : loai === 'vitu' ? 'Phép vị tự tâm O, tỉ số k = ' + o.k : 'Phép quay tâm O, góc ' + o.goc + '°';
    }
    const moi = ds.map((d) => ({ n: d.n + "'", p: anh(d.p) })), tat = ds.concat(moi).map((d) => d.p).concat(tam ? [tam] : []);
    const x0 = Math.min(...tat.map((p) => p[0])) - 1, x1 = Math.max(...tat.map((p) => p[0])) + 1, y0 = Math.min(...tat.map((p) => p[1])) - 1, y1 = Math.max(...tat.map((p) => p[1])) + 1;
    if (x1 - x0 > 60 || y1 - y0 > 60) throw new Error('Toạ độ quá lớn để vẽ');
    const V = Ve(o), s = V.size, u = Math.min(s * 2.6, 480 / (x1 - x0), 380 / (y1 - y0)), X = (x) => 14 + (x - x0) * u, Y = (y) => 14 + (y1 - y) * u, P = (p) => [X(p[0]), Y(p[1])];
    if (o.luoi) { for (let i = Math.ceil(x0); i <= x1; i++) V.line(X(i), Y(y0), X(i), Y(y1), '#d5d8dc', 0.7); for (let j = Math.ceil(y0); j <= y1; j++) V.line(X(x0), Y(j), X(x1), Y(j), '#d5d8dc', 0.7); }
    if (truc) { const [a, b, c] = truc, pts = b ? [[x0, -(a * x0 + c) / b], [x1, -(a * x1 + c) / b]] : [[-c / a, y0], [-c / a, y1]]; const A = P(pts[0]), B = P(pts[1]); V.line(A[0], A[1], B[0], B[1], '#c0392b', 1.6); V.tex(B[0] - s, B[1] + s * 0.4, 'd', { color: '#c0392b' }); }
    if (o.noi !== false) ds.forEach((d, i) => { const A = P(d.p), B = P(moi[i].p); if (tam && loai !== 'quay') { const T = P(tam); const xa = [A, B, T].sort((p, q) => p[0] - q[0] || p[1] - q[1]); V.line(xa[0][0], xa[0][1], xa[2][0], xa[2][1], '#7f8c8d', 0.8, true); } else if (tam) { const T = P(tam); V.line(T[0], T[1], A[0], A[1], '#7f8c8d', 0.8, true); V.line(T[0], T[1], B[0], B[1], '#7f8c8d', 0.8, true); } else V.line(A[0], A[1], B[0], B[1], '#7f8c8d', 0.8, true); });
    V.poly(ds.map((d) => P(d.p)), 'rgba(46,134,193,0.18)', '#2e86c1', 1.6); V.poly(moi.map((d) => P(d.p)), 'rgba(230,126,34,0.18)', '#e67e22', 1.6);
    const nhan = (tap, mau) => { const g = tap.reduce((t, d) => [t[0] + d.p[0] / tap.length, t[1] + d.p[1] / tap.length], [0, 0]); tap.forEach((d) => { const A = P(d.p), G = P(g), dx = A[0] - G[0], dy = A[1] - G[1], l = Math.hypot(dx, dy) || 1; V.circle(A[0], A[1], 2.5, mau, mau); V.tex(A[0] + dx / l * s, A[1] + dy / l * s, d.n, { color: mau }); }); };
    nhan(ds, '#1f618d'); nhan(moi, '#a04000');
    if (tam) { const T = P(tam); V.circle(T[0], T[1], 3, '#c0392b', '#c0392b'); V.tex(T[0] - s * 0.3, T[1] + s * 0.9, 'O', { color: '#c0392b' }); }
    return V.out(X(x1) + 14, Y(y0) + 14, note);
  }

  // ---------- Đồ thị đỉnh – cạnh: bậc, Euler, Hamilton, đường đi ngắn nhất ----------
  function dothiG(o) {
    const canh = list(o.canh).map((t) => { const m = t.match(/^([A-Z])\s*[-–]?\s*([A-Z])(?:\s+(\d+(?:[.,]\d+)?))?$/); if (!m || m[1] === m[2]) throw new Error('Viết cạnh dạng AB hoặc AB 4 — ' + t); return { a: m[1], b: m[2], w: m[3] === undefined ? null : num(m[3]) }; });
    if (!canh.length) throw new Error('Nhập các cạnh, mỗi cạnh một dòng hoặc cách nhau dấu ;');
    const dinh = [...new Set(canh.flatMap((e) => [e.a, e.b]))].sort();
    if (dinh.length > 12) throw new Error('Tối đa 12 đỉnh');
    const bac = {}; dinh.forEach((d) => { bac[d] = canh.filter((e) => e.a === d || e.b === d).length; });
    const ke = (u) => canh.filter((e) => e.a === u || e.b === u).map((e) => ({ v: e.a === u ? e.b : e.a, e }));
    const thay = new Set(); (function di(u) { thay.add(u); ke(u).forEach((q) => { if (!thay.has(q.v)) di(q.v); }); })(dinh[0]);
    const lienThong = thay.size === dinh.length, le = dinh.filter((d) => bac[d] % 2);
    let note = '', duongDi = null;
    const kieu = o.kieu || 'none';
    if (kieu === 'euler') {
      if (!lienThong || (le.length !== 0 && le.length !== 2)) note = lienThong ? 'Có ' + le.length + ' đỉnh bậc lẻ: không có đường đi Euler' : 'Đồ thị không liên thông: không có đường đi Euler';
      else {
        const dung = new Set(), st = [le[0] || dinh[0]], ra = [];
        while (st.length) { const u = st[st.length - 1], q = ke(u).find((x) => !dung.has(x.e)); if (q) { dung.add(q.e); st.push(q.v); } else ra.push(st.pop()); }
        duongDi = ra.reverse(); note = (le.length ? 'Có hai đỉnh bậc lẻ: có đường đi Euler ' : 'Mọi đỉnh bậc chẵn: có chu trình Euler ') + duongDi.join(' → ');
      }
    } else if (kieu === 'hamilton') {
      const di = [dinh[0]];
      const thu = () => { if (di.length === dinh.length) return ke(di[di.length - 1]).some((q) => q.v === di[0]) && dinh.length > 2; for (const q of ke(di[di.length - 1])) { if (di.includes(q.v)) continue; di.push(q.v); if (thu()) return true; di.pop(); } return false; };
      if (thu()) { duongDi = di.concat(di[0]); note = 'Chu trình Hamilton: ' + duongDi.join(' → '); } else note = 'Không có chu trình Hamilton';
    } else if (kieu === 'ngan') {
      const tu = String(o.tu || dinh[0]).trim().toUpperCase(), den = String(o.den || dinh[dinh.length - 1]).trim().toUpperCase();
      if (!dinh.includes(tu) || !dinh.includes(den)) throw new Error('Đỉnh đầu, đỉnh cuối phải có trong đồ thị');
      const d = {}, truoc = {}, con = new Set(dinh); dinh.forEach((v) => { d[v] = Infinity; }); d[tu] = 0;
      while (con.size) { const u = [...con].reduce((a, b) => (d[b] < d[a] ? b : a)); con.delete(u); if (d[u] === Infinity) break; ke(u).forEach((q) => { const t = d[u] + (q.e.w === null ? 1 : q.e.w); if (t < d[q.v]) { d[q.v] = t; truoc[q.v] = u; } }); }
      if (d[den] === Infinity) note = 'Không có đường đi từ ' + tu + ' đến ' + den;
      else { duongDi = [den]; while (duongDi[0] !== tu) duongDi.unshift(truoc[duongDi[0]]); note = 'Đường đi ngắn nhất: ' + duongDi.join(' → ') + ', độ dài ' + String(Math.round(d[den] * 100) / 100).replace('.', ','); }
    }
    const V = Ve(o), s = V.size, R = Math.max(110, dinh.length * 18), c = R + s * 2.2;
    const cho = {}; list(String(o.vitri || '').replace(/\(([^()]*);([^()]*)\)/g, '($1|$2)')).forEach((t) => { const m = t.match(/^([A-Z])\s*\(([^|]+)\|([^)]+)\)$/); if (m) cho[m[1]] = [num(m[2]), num(m[3])]; });
    let toaDo = {};
    if (dinh.every((d) => cho[d])) {
      const xs = dinh.map((d) => cho[d][0]), ys = dinh.map((d) => cho[d][1]), k = 2 * R / Math.max(1e-6, Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
      dinh.forEach((d) => { toaDo[d] = [s * 2.2 + (cho[d][0] - Math.min(...xs)) * k, s * 2.2 + (Math.max(...ys) - cho[d][1]) * k]; });
    } else dinh.forEach((d, i) => { const a = -Math.PI / 2 - Math.PI / dinh.length + i * 2 * Math.PI / dinh.length; toaDo[d] = [c + R * Math.cos(a), c + R * Math.sin(a)]; });
    const tren = (a, b) => duongDi && duongDi.some((v, i) => i && ((v === a && duongDi[i - 1] === b) || (v === b && duongDi[i - 1] === a)));
    canh.forEach((e, i) => {
      const A = toaDo[e.a], B = toaDo[e.b], noi = tren(e.a, e.b), mau = noi ? '#c0392b' : '#34495e';
      V.line(A[0], A[1], B[0], B[1], mau, noi ? 2.6 : 1.3);
      // số trên cạnh đặt lệch khỏi trung điểm để hai cạnh chéo nhau không đè số
      if (e.w !== null) V.tex(A[0] + (B[0] - A[0]) * (0.38 + (i % 3) * 0.07), A[1] + (B[1] - A[1]) * (0.38 + (i % 3) * 0.07), soTex(e.w), { bg: true, size: s - 3, color: mau });
    });
    dinh.forEach((d) => { const p = toaDo[d]; V.circle(p[0], p[1], r1(s * 0.9), '#d6eaf8', '#2471a3'); V.tex(p[0], p[1], d); });
    const xs = dinh.map((d) => toaDo[d][0]), ys = dinh.map((d) => toaDo[d][1]);
    let W = Math.max(...xs) + s * 2.2, H = Math.max(...ys) + s * 2.2;
    if (o.bac) { const B = bang(V, 1, H, [['\\text{Đỉnh}'].concat(dinh), ['\\text{Bậc}'].concat(dinh.map((d) => String(bac[d])))], true, true); W = Math.max(W, B.W + 2); H += B.H + 2; }
    if (note && o.ketluan !== false) { V.text(4, H + s, note, { ax: 'l', color: '#c0392b', size: s - 2 }); W = Math.max(W, note.length * (s - 2) * 0.54 + 8); H += s * 2.2; }
    return V.out(W, H, note);
  }

  // ---------- Ba hình chiếu và hình chiếu trục đo của vật thể ghép từ các khối hộp ----------
  function banve(o) {
    const hop = String(o.khoi || '').split(/\n/).map((t) => t.trim()).filter(Boolean).map((t) => { const v = t.split(/[;\s]+/).filter(Boolean).map(num); if (v.length !== 6 || v.slice(3).some((u) => u <= 0)) throw new Error('Mỗi khối một dòng: x y z dài rộng cao — ' + t); return v; });
    if (!hop.length || hop.length > 12) throw new Error('Nhập từ 1 đến 12 khối');
    // lưới toạ độ nén: mỗi ô hoặc đặc hoặc rỗng
    const moc = [0, 1, 2].map((i) => [...new Set(hop.flatMap((h) => [h[i], h[i] + h[i + 3]]))].sort((a, b) => a - b));
    const n = moc.map((m) => m.length - 1);
    const dac = (i, j, k) => i >= 0 && j >= 0 && k >= 0 && i < n[0] && j < n[1] && k < n[2] && hop.some((h) => [i, j, k].every((c, a) => moc[a][c] >= h[a] - 1e-9 && moc[a][c + 1] <= h[a] + h[a + 3] + 1e-9));
    // cạnh thật của vật thể: quanh đoạn lưới có 1 hoặc 3 ô đặc, hoặc 2 ô đặc chéo nhau
    const canh = [];
    for (let a = 0; a < 3; a++) {
      const b = (a + 1) % 3, c = (a + 2) % 3;
      for (let i = 0; i < n[a]; i++) for (let j = 0; j <= n[b]; j++) for (let k = 0; k <= n[c]; k++) {
        const o4 = [[j - 1, k - 1], [j, k - 1], [j, k], [j - 1, k]].map(([p, q]) => { const t = []; t[a] = i; t[b] = p; t[c] = q; return dac(t[0], t[1], t[2]) ? 1 : 0; });
        const dem = o4[0] + o4[1] + o4[2] + o4[3];
        if (dem === 1 || dem === 3 || (dem === 2 && o4[0] === o4[2])) { const id = []; id[a] = i; id[b] = j; id[c] = k; canh.push({ a, id }); }
      }
    }
    // một hình chiếu: trục ngang h, trục đứng v, trục nhìn w (dau = +1: nhìn từ phía toạ độ nhỏ)
    const chieu = (h, v, w, dau) => {
      const sau = (p, q) => { if (p < 0 || q < 0 || p >= n[h] || q >= n[v]) return Infinity; for (let t = 0; t < n[w]; t++) { const r = dau > 0 ? t : n[w] - 1 - t, c = []; c[h] = p; c[v] = q; c[w] = r; if (dac(c[0], c[1], c[2])) return dau > 0 ? moc[w][r] : -moc[w][r + 1]; } return Infinity; };
      const doan = new Map();
      canh.forEach((e) => {
        if (e.a === w) return;
        const z = dau * moc[w][e.id[w]], ngang = e.a === h, p = e.id[h], q = e.id[v];
        const thay = z <= Math.max(ngang ? sau(p, q - 1) : sau(p - 1, q), sau(p, q)) + 1e-9;
        const key = (ngang ? 'n' : 'd') + ',' + p + ',' + q;
        doan.set(key, doan.get(key) || thay);
      });
      return [...doan].map(([key, thay]) => { const [t, p, q] = key.split(','); const i = +p, j = +q; return { x1: moc[h][i], y1: moc[v][j], x2: moc[h][t === 'n' ? i + 1 : i], y2: moc[v][t === 'n' ? j : j + 1], thay }; });
    };
    const kich = [0, 1, 2].map((i) => moc[i][n[i]] - moc[i][0]);
    const V = Ve(o), s = V.size, k = Math.min(s * 2.2, 260 / Math.max(...kich)), m = s * 2, gap = s * 3;
    const ve = (ds, x0, y0, hmin, vmax) => ds.sort((a, b) => a.thay - b.thay).forEach((d) => { if (!d.thay && o.khuat === false) return; V.line(x0 + (d.x1 - hmin) * k, y0 + (vmax - d.y1) * k, x0 + (d.x2 - hmin) * k, y0 + (vmax - d.y2) * k, null, d.thay ? 1.6 : 1, !d.thay); });
    const zmax = moc[2][n[2]], ymax = moc[1][n[1]];
    const xD = m, yD = m, xC = m + kich[0] * k + gap, yB = m + kich[2] * k + gap;
    // bố trí theo phương pháp góc chiếu thứ nhất: đứng ở trên trái, cạnh bên phải, bằng ở dưới
    ve(chieu(0, 2, 1, 1), xD, yD, moc[0][0], zmax);
    const canhBen = chieu(1, 2, 0, 1); // nhìn từ trái: phía trước vật (y nhỏ) nằm bên phải hình chiếu cạnh
    ve(canhBen.map((d) => ({ x1: -d.x1, y1: d.y1, x2: -d.x2, y2: d.y2, thay: d.thay })), xC, yD, -ymax, zmax);
    ve(chieu(0, 1, 2, -1), xD, yB, moc[0][0], ymax);
    V.text(xD + kich[0] * k / 2, yD + kich[2] * k + s, 'Hình chiếu đứng', { size: s - 3 });
    V.text(xC + kich[1] * k / 2, yD + kich[2] * k + s, 'Hình chiếu cạnh', { size: s - 3 });
    V.text(xD + kich[0] * k / 2, yB + kich[1] * k + s, 'Hình chiếu bằng', { size: s - 3 });
    let W = xC + kich[1] * k + m, H = yB + kich[1] * k + s * 2.4;
    if (o.trucdo !== false) {
      // trục đo vuông góc đều
      const c30 = Math.cos(Math.PI / 6), T = (p) => [(p[0] + p[1]) * c30, (p[0] - p[1]) * 0.5 - p[2]];
      const goc = []; for (const x of [moc[0][0], moc[0][n[0]]]) for (const y of [moc[1][0], ymax]) for (const z of [moc[2][0], zmax]) goc.push(T([x, y, z]));
      const ux = Math.min(...goc.map((p) => p[0])), uy = Math.min(...goc.map((p) => p[1])), rong = (Math.max(...goc.map((p) => p[0])) - ux) * k * 0.8, cao = (Math.max(...goc.map((p) => p[1])) - uy) * k * 0.8;
      const x0 = W + s, y0 = m, Q = (p) => { const q = T(p); return [x0 + (q[0] - ux) * k * 0.8, y0 + (q[1] - uy) * k * 0.8]; };
      const coCanh = new Set(canh.map((e) => e.a + ':' + e.id.join(',')));
      const mat = [];
      for (let i = 0; i < n[0]; i++) for (let j = n[1] - 1; j >= 0; j--) for (let l = 0; l < n[2]; l++) {
        if (!dac(i, j, l)) continue;
        // ba mặt nhìn thấy: trước (+x), trái (−y), trên (+z)
        [[0, 1, '#d6eaf8'], [1, -1, '#aed6f1'], [2, 1, '#ebf5fb']].forEach(([a, d, mau]) => {
          const ke = [i, j, l]; ke[a] += d; if (dac(ke[0], ke[1], ke[2])) return;
          const b = (a + 1) % 3, c = (a + 2) % 3, g = [i, j, l]; if (d > 0) g[a] += 1;
          const dinh = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([p, q]) => { const t = g.slice(); t[b] += p; t[c] += q; return t; });
          const pts = dinh.map((t) => Q([moc[0][t[0]], moc[1][t[1]], moc[2][t[2]]]));
          const vien = [[b, g, 0], [c, (() => { const t = g.slice(); t[b] += 1; return t; })(), 1], [b, (() => { const t = g.slice(); t[c] += 1; return t; })(), 2], [c, g, 3]].filter(([truc, id]) => coCanh.has(truc + ':' + id.join(','))).map(([, , t]) => [pts[t], pts[(t + 1) % 4]]);
          mat.push({ pts, mau, vien });
        });
      }
      mat.forEach((f) => { V.poly(f.pts, f.mau, f.mau, 0.8); f.vien.forEach(([p, q]) => V.line(p[0], p[1], q[0], q[1], null, 1.5)); });
      V.text(x0 + rong / 2, y0 + cao + s, 'Hình chiếu trục đo', { size: s - 3 });
      W = x0 + rong + m; H = Math.max(H, y0 + cao + s * 2.4);
    }
    return V.out(W, H);
  }

  // ---------- Bảng lãi tiết kiệm, trả góp ----------
  function laisuat(o) {
    const V = Ve(o), loai = o.loai || 'kep', A = num(o.tien), r = num(o.lai) / 100, n = num(o.ky);
    if (!(A > 0) || !(r >= 0 && r < 1) || !Number.isInteger(n) || n < 1 || n > 24) throw new Error('Số tiền dương, lãi suất mỗi kì từ 0 đến dưới 100%, số kì từ 1 đến 24');
    const tien = (v) => '\\text{' + Math.round(v).toLocaleString('de-DE') + '}';
    let rows, ct;
    if (loai === 'don' || loai === 'kep') {
      rows = [['\\text{Kì}', '\\text{Vốn đầu kì}', '\\text{Tiền lãi}', '\\text{Cuối kì}']];
      let v = A;
      for (let i = 1; i <= n; i++) { const lai = (loai === 'don' ? A : v) * r; rows.push([String(i), tien(v), tien(lai), tien(v + lai)]); v += lai; }
      ct = loai === 'don' ? 'T_n=A(1+nr)' : 'T_n=A(1+r)^n';
    } else {
      rows = [['\\text{Kì}', '\\text{Dư nợ đầu kì}', '\\text{Lãi}', '\\text{Gốc}', '\\text{Trả mỗi kì}', '\\text{Dư nợ còn lại}']];
      let du = A; const deu = r ? A * r / (1 - (1 + r) ** -n) : A / n;
      for (let i = 1; i <= n; i++) { const lai = du * r, goc = loai === 'deu' ? deu - lai : A / n; rows.push([String(i), tien(du), tien(lai), tien(goc), tien(goc + lai), tien(Math.max(0, du - goc))]); du -= goc; }
      ct = loai === 'deu' ? 'a=\\frac{Ar(1+r)^n}{(1+r)^n-1}' : '\\text{Gốc mỗi kì}=\\frac{A}{n}';
    }
    const B = bang(V, 1, 1, rows, true, true);
    V.tex(4, B.H + V.size * 2, ct, { ax: 'l' });
    return V.out(B.W + 2, B.H + V.size * 4);
  }

  // ---------- Danh sách ----------
  const F = (k, label, type, extra) => Object.assign({ k, label, type: type || 'text' }, extra);
  const KINDS = {
    bangdt: { ten: 'Bảng giá trị hàm số, đa thức', ve: bangdt, md: { ham: 'y = -2x + 5', xs: '-2; -1; 0; 1; 2', tach: false, giau: false, dothi: false }, o: [F('ham', 'Hàm số / đa thức (y = -1/4x^2, H(x) = x^3 + 2x^2 - 5x - 6)'), F('xs', 'Các giá trị của x (cách nhau dấu ;)'), F('tach', 'Tách từng hạng tử thành hàng riêng', 'chk'), F('giau', 'Để trống giá trị (dấu ?)', 'chk'), F('dothi', 'Vẽ đồ thị với các điểm trong bảng', 'chk')] },
    oxy: { ten: 'Mặt phẳng toạ độ, giải hệ bằng đồ thị', ve: oxy, md: { diem: 'M(3; 5/2)\nA(2; -3)\nB(-2; 1)', duong: '', giao: true, nhan: true, luoi: false, goc: false }, o: [F('diem', 'Điểm (mỗi dòng một điểm)', 'area'), F('duong', 'Đường thẳng, đường tròn (mỗi dòng một phương trình: 2x - y = 3; (x-1)^2 + y^2 = 4)', 'area'), F('giao', 'Hai đường thẳng: tìm giao điểm M, kết luận nghiệm', 'chk'), F('nhan', 'Ghi phương trình dọc theo đường', 'chk'), F('luoi', 'Lưới ô vuông', 'chk'), F('goc', 'Ghi bốn góc phần tư I – IV', 'chk')] },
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
    conic: { ten: 'Ba đường conic: elip, hypebol, parabol', ve: conic, md: { loai: 'elip', a: '5', b: '3', p: '2', tieudiem: true, coso: false, tiemcan: true, chuan: true }, o: [F('loai', 'Đường conic', 'sel', { opts: { elip: 'Elip', hypebol: 'Hypebol', parabol: 'Parabol y² = 2px' } }), F('a', 'a (elip, hypebol)'), F('b', 'b (elip, hypebol)'), F('p', 'Tham số tiêu p (parabol)'), F('tieudiem', 'Ghi toạ độ tiêu điểm', 'chk'), F('coso', 'Hình chữ nhật cơ sở', 'chk'), F('tiemcan', 'Tiệm cận (hypebol)', 'chk'), F('chuan', 'Đường chuẩn (parabol)', 'chk')] },
    tieptuyen: { ten: 'Tiếp tuyến của đồ thị tại một điểm', ve: tieptuyen, md: { ham: 'x^2 - 2x', x0: '2', ghi: true }, o: [F('ham', 'Hàm số y = f(x)'), F('x0', 'Hoành độ tiếp điểm x₀'), F('ghi', 'Ghi phương trình tiếp tuyến', 'chk')] },
    tronxoay: { ten: 'Khối tròn xoay quanh trục Ox', ve: tronxoay, md: { ham: 'sqrt(x)', a: '0', b: '4', lat: true }, o: [F('ham', 'Hàm số y = f(x), ví dụ sqrt(x), x^2 + 1'), F('a', 'Cận a'), F('b', 'Cận b'), F('lat', 'Vẽ một mặt cắt ở giữa', 'chk')] },
    matcat: { ten: 'Thể tích: khối cắt bởi mặt phẳng vuông góc Ox', ve: matcat, md: { loai: 'chop', cao: '6', L: '4', l: '2', cat: '3.5' }, o: [F('loai', 'Vật thể', 'sel', { opts: { chop: 'Khối chóp đều', chopcut: 'Khối chóp cụt đều', langtru: 'Khối lăng trụ', vatthe: 'Vật thể bất kì' } }), F('cao', 'Chiều cao h'), F('L', 'Cạnh đáy (đáy lớn)'), F('l', 'Cạnh đáy nhỏ (chóp cụt)'), F('cat', 'Vị trí mặt cắt x (giữa 0 và h)')] },
    nghiemlg: { ten: 'Nghiệm sin x = m, cos x = m, tan x = m', ve: nghiemlg, md: { ham: 'sin', m: '1/2' }, o: [F('ham', 'Phương trình', 'sel', { opts: { sin: 'sin x = m', cos: 'cos x = m', tan: 'tan x = m' } }), F('m', 'Giá trị m (vd 1/2, -√3/2, 1)')] },
    oxyz: { ten: 'Oxyz: mặt phẳng, đường thẳng, mặt cầu', ve: oxyz, md: { mp: '2x + 3y + 6z = 6', dt: '', cau: '' }, o: [F('mp', 'Mặt phẳng (mỗi dòng một phương trình)', 'area'), F('dt', 'Đường thẳng: A(1; 0; 2) u(2; 1; -1)', 'area'), F('cau', 'Mặt cầu: I(1; 2; 2) R = 2', 'area')] },
    dactrung: { ten: 'Số đặc trưng của mẫu số liệu (có ghép nhóm)', ve: dactrung, md: { dl: '[0; 10): 4\n[10; 20): 9\n[20; 30): 12\n[30; 40): 5', chiHoi: false }, o: [F('dl', 'Số liệu: 5; 7; 8 … hoặc mỗi dòng một nhóm [0; 10): 4', 'area'), F('chiHoi', 'Chỉ hiện bảng (làm đề bài)', 'chk')] },
    capso: { ten: 'Cấp số cộng, cấp số nhân', ve: capso, md: { loai: 'cong', u1: '2', d: '3', n: '8', tong: true, an: false }, o: [F('loai', 'Loại', 'sel', { opts: { cong: 'Cấp số cộng', nhan: 'Cấp số nhân' } }), F('u1', 'Số hạng đầu u₁'), F('d', 'Công sai d / công bội q'), F('n', 'Số số hạng'), F('tong', 'Thêm hàng tổng Sₙ', 'chk'), F('an', 'Để trống từ số hạng thứ tư', 'chk')] },
    pascal: { ten: 'Tam giác Pascal, nhị thức Newton', ve: pascal, md: { n: '5', a: 'x', b: '1', tamgiac: true }, o: [F('n', 'Số mũ n'), F('a', 'Số hạng thứ nhất (chữ)'), F('b', 'Số hạng thứ hai (số)'), F('tamgiac', 'Vẽ tam giác Pascal', 'chk')] },
    phanbo: { ten: 'Phân bố xác suất, kì vọng, phương sai', ve: phanbo, md: { loai: 'bang', x: '0; 1; 2; 3', ps: '1/8; 3/8; 3/8; 1/8', n: '4', p: '1/2', an: false }, o: [F('loai', 'Cách nhập', 'sel', { opts: { bang: 'Nhập bảng', nhithuc: 'Phân bố nhị thức B(n, p)' } }), F('x', 'Các giá trị của X'), F('ps', 'Xác suất tương ứng'), F('n', 'n (nhị thức)'), F('p', 'p (nhị thức)'), F('an', 'Để trống xác suất', 'chk')] },
    gauss: { ten: 'Hệ ba ẩn: phương pháp Gauss từng bước', ve: gauss, md: { he: 'x + y - 2z = 3\n2x - y + z = 0\n3x + 2y + z = 7', an: false }, o: [F('he', 'Ba phương trình (mỗi dòng một phương trình)', 'area'), F('an', 'Giấu kết luận', 'chk')] },
    bienhinh: { ten: 'Phép biến hình: tịnh tiến, đối xứng, quay, vị tự', ve: bienhinh, md: { loai: 'vitu', hinh: 'A(1; 1); B(3; 1); C(2; 3)', tam: '0; 0', k: '2', goc: '90', vecto: '4; 1', truc: 'x = 4', noi: true, luoi: true }, o: [F('loai', 'Phép biến hình', 'sel', { opts: { tinhtien: 'Tịnh tiến', dxtruc: 'Đối xứng trục', dxtam: 'Đối xứng tâm', quay: 'Quay', vitu: 'Vị tự' } }), F('hinh', 'Đỉnh của hình (vd A(1; 1); B(3; 1); C(2; 3))', 'area'), F('tam', 'Tâm O (quay, vị tự, đối xứng tâm)'), F('k', 'Tỉ số vị tự k'), F('goc', 'Góc quay (độ)'), F('vecto', 'Vectơ tịnh tiến'), F('truc', 'Trục đối xứng (phương trình)'), F('noi', 'Đường nối điểm với ảnh', 'chk'), F('luoi', 'Lưới ô vuông', 'chk')] },
    dothiG: { ten: 'Đồ thị đỉnh – cạnh: Euler, Hamilton, đường ngắn nhất', ve: dothiG, md: { canh: 'AB 4; AC 2; BC 1; BD 5; CD 8; CE 10; DE 2', kieu: 'ngan', tu: 'A', den: 'E', vitri: '', bac: false, ketluan: true }, o: [F('canh', 'Các cạnh (AB hoặc AB 4, cách nhau dấu ;)', 'area'), F('kieu', 'Tô đường đi', 'sel', { opts: { none: 'Không', ngan: 'Đường đi ngắn nhất', euler: 'Đường đi, chu trình Euler', hamilton: 'Chu trình Hamilton' } }), F('tu', 'Từ đỉnh'), F('den', 'Đến đỉnh'), F('vitri', 'Vị trí đỉnh (tuỳ chọn): A(0; 0); B(2; 1) …', 'area'), F('bac', 'Bảng bậc của đỉnh', 'chk'), F('ketluan', 'Ghi kết luận dưới hình', 'chk')] },
    banve: { ten: 'Ba hình chiếu và hình chiếu trục đo', ve: banve, md: { khoi: '0 0 0 4 3 1\n0 0 1 1 3 2', khuat: true, trucdo: true }, o: [F('khoi', 'Khối hộp: x y z dài rộng cao (mỗi dòng một khối)', 'area'), F('khuat', 'Vẽ nét khuất', 'chk'), F('trucdo', 'Vẽ hình chiếu trục đo', 'chk')] },
    laisuat: { ten: 'Lãi tiết kiệm, vay trả góp', ve: laisuat, md: { loai: 'kep', tien: '100000000', lai: '0.5', ky: '6' }, o: [F('loai', 'Loại', 'sel', { opts: { don: 'Gửi, lãi đơn', kep: 'Gửi, lãi kép', deu: 'Vay, trả đều mỗi kì', gocdeu: 'Vay, gốc đều (dư nợ giảm dần)' } }), F('tien', 'Số tiền (đồng)'), F('lai', 'Lãi suất mỗi kì (%)'), F('ky', 'Số kì')] },
  };

  function render(o) {
    const r = KINDS[o.kind].ve(o);
    if (o.chuthich) { r.labels.push({ x: r.w / 2, y: r.h + 8, text: String(o.chuthich), size: (+o.size || 16) - 3, color: o.color || '#111111' }); r.h += 20; }
    return r;
  }
  const api = { KINDS, render, Ve, F, num };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.HinhSGK = api;
})(typeof window !== 'undefined' ? window : globalThis);

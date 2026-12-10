// Môn Tin học (bổ sung, theo các công cụ Tin học của Bảng Vẽ Toán): hệ đếm và phép toán nhị phân, bảng chân trị,
// mạch cổng logic, bảng tính mô phỏng (công thức như Excel), thuật toán chạy từng bước (sắp xếp, tìm kiếm,
// ngăn xếp, hàng đợi, danh sách liên kết, cây nhị phân tìm kiếm, BFS, DFS, Dijkstra), sơ đồ quan hệ cơ sở dữ liệu,
// mô hình mạng máy tính. Tất cả vẽ bằng SVG (in rõ, chèn Word / PowerPoint không vỡ hình); sửa bằng các ô thuộc tính.
(function (root) {
  'use strict';
  const T = root.TinHoc;
  if (!T || !T.dangKy) return;

  const r1 = (v) => Math.round(v * 10) / 10;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const FONT = "'Times New Roman', Times, serif";
  const MONO = "Consolas, 'Courier New', monospace";
  const INK = '#1f2328', RED = '#d62728', BLUE = '#1565d8';
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const jc = (v) => JSON.parse(JSON.stringify(v));
  // bề rộng ước lượng của chữ (không đo được bằng canvas khi dựng SVG)
  const tw = (s, fs, mono) => String(s).length * fs * (mono ? 0.6 : 0.55);

  // các mảnh SVG
  function tx(x, y, s, o) {
    o = o || {};
    const fs = o.fs || 16;
    return `<text x="${r1(x)}" y="${r1(y)}" text-anchor="${o.a || 'start'}" dominant-baseline="central" font-family="${o.font || FONT}" font-size="${r1(fs)}"` +
      `${o.b ? ' font-weight="bold"' : ''}${o.i ? ' font-style="italic"' : ''}${o.u ? ' text-decoration="underline"' : ''} fill="${o.fill || INK}">${esc(s)}</text>`;
  }
  const rc = (x, y, w, h, fill, stroke, sw, rx) => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}"${rx ? ` rx="${r1(rx)}"` : ''} fill="${fill || 'none'}"${stroke ? ` stroke="${stroke}" stroke-width="${sw || 1.5}"` : ''}/>`;
  const ln = (x1, y1, x2, y2, stroke, sw, dash) => `<line x1="${r1(x1)}" y1="${r1(y1)}" x2="${r1(x2)}" y2="${r1(y2)}" stroke="${stroke || INK}" stroke-width="${sw || 1.5}" stroke-linecap="round"${dash ? ' stroke-dasharray="6 5"' : ''}/>`;
  const pl = (pts, stroke, sw) => `<polyline points="${pts.map((p) => r1(p[0]) + ',' + r1(p[1])).join(' ')}" fill="none" stroke="${stroke || INK}" stroke-width="${sw || 1.5}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const ci = (x, y, r, fill, stroke, sw) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="${fill || 'none'}"${stroke ? ` stroke="${stroke}" stroke-width="${sw || 1.5}"` : ''}/>`;
  const muiTen = (x, y, an, len, fill) => {
    const p1 = [x - len * Math.cos(an - 0.4), y - len * Math.sin(an - 0.4)], p2 = [x - len * Math.cos(an + 0.4), y - len * Math.sin(an + 0.4)];
    return `<polygon points="${r1(x)},${r1(y)} ${r1(p1[0])},${r1(p1[1])} ${r1(p2[0])},${r1(p2[1])}" fill="${fill || INK}"/>`;
  };
  // đặt nội dung kích thước CW × CH vào khung w × h, giữ tỉ lệ, canh giữa
  function khung(out, CW, CH, w, h, parts) {
    const s = Math.min(w / CW, h / CH);
    out.push(`<g transform="translate(${r1((w - CW * s) / 2)},${r1((h - CH * s) / 2)}) scale(${Math.floor(s * 1000) / 1000})">`);
    out.push(...parts, '</g>');
  }

  // ======================= HỆ ĐẾM =======================
  const DIG = '0123456789ABCDEF';
  const SUBN = (n) => String(n).replace(/\d/g, (d) => '₀₁₂₃₄₅₆₇₈₉'[d]);
  const SUPN = (n) => String(n).replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
  function toBase(n, b) { n = Math.floor(Math.abs(n)); if (!n) return '0'; let s = ''; while (n) { s = DIG[n % b] + s; n = Math.floor(n / b); } return s; }
  function fromBase(s, b) {
    s = String(s).trim().toUpperCase();
    if (!s || [...s].some((ch) => DIG.indexOf(ch) < 0 || DIG.indexOf(ch) >= b)) throw Error('"' + s + '" không phải số hệ ' + b);
    let v = 0; for (const ch of s) v = v * b + DIG.indexOf(ch); return v;
  }
  // bề rộng một dòng chữ Times trong hình hệ đếm (sát hơn tw để hình không thừa chỗ bên phải)
  const twT = (s, fs) => fs * [...String(s)].reduce((t, c) => t + (/[ .,:;'·]/.test(c) ? 0.26 : /[()[]ilIjt]/.test(c) ? 0.31 : /[+=−<>]/.test(c) ? 0.58 : /[₀-₉⁰¹²³⁴-⁹]/.test(c) ? 0.4 : /[0-9]/.test(c) ? 0.5 : /[mMW]/.test(c) ? 0.75 : /[A-ZĐ]/.test(c) ? 0.66 : 0.46), 0);
  // trả về { W, H, parts, kq }
  function heDem(o) {
    const fs = +o.fs || 22, P = [], kieu = o.kieu || 'chia';
    let b = clamp(Math.round(+o.b || 2), 2, 16);
    const cw = fs * 0.62;
    if (kieu === 'chia') {
      const n = Math.floor(Math.abs(+String(o.n).replace(/\s/g, '') || 0));
      if (n > 1e15) throw Error('Số quá lớn');
      const steps = []; let q = n;
      do { steps.push([q, q % b]); q = Math.floor(q / b); } while (q > 0);
      let x = 0, y = fs, maxX = 0;
      const du = [];
      steps.forEach(([a, r]) => {
        const wa = String(a).length * cw, wb = String(b).length * cw;
        P.push(tx(x + wa, y, a, { fs, a: 'end', font: MONO }));
        const xv = x + wa + fs * 0.3;
        P.push(ln(xv, y - fs * 0.65, xv, y + fs * 0.65));
        P.push(ln(xv, y + fs * 0.65, xv + wb + fs * 0.6, y + fs * 0.65));
        P.push(tx(xv + fs * 0.3, y, b, { fs, font: MONO }));
        P.push(tx(x + wa, y + fs * 1.4, r, { fs, a: 'end', font: MONO, fill: RED, b: true }));
        du.push([x + wa - String(r).length * cw / 2, y + fs * 1.4]);
        x = xv + fs * 0.3; y += fs * 1.4; maxX = Math.max(maxX, xv + wb + fs * 0.8);
      });
      P.push(tx(x, y, '0', { fs, font: MONO }));
      // mũi tên đỏ đọc số dư từ dưới lên: một đoạn thẳng chạy chéo phía dưới – trái dãy số dư, đầu mũi tên ở số dư đầu tiên
      let minX = 0;
      if (du.length > 1) {
        const d0 = du[0], d1 = du[du.length - 1], dai = Math.hypot(d1[0] - d0[0], d1[1] - d0[1]);
        const ux = (d1[0] - d0[0]) / dai, uy = (d1[1] - d0[1]) / dai, nx = -uy, ny = ux; // (nx, ny) hướng xuống – trái
        const off = Math.max(...du.map((p) => (p[0] - d0[0]) * nx + (p[1] - d0[1]) * ny)) + fs * 0.85;
        const diem = (p, t) => [p[0] + nx * off + ux * t, p[1] + ny * off + uy * t];
        const dau = diem(d0, -fs * 0.3), cuoi = diem(d1, fs * 0.2);
        P.push(ln(cuoi[0], cuoi[1], dau[0], dau[1], RED, fs * 0.09));
        P.push(muiTen(dau[0] - ux * fs * 0.15, dau[1] - uy * fs * 0.15, Math.atan2(-uy, -ux), fs * 0.55, RED));
        minX = Math.min(0, dau[0] - fs * 0.4, cuoi[0]);
      }
      const kq = toBase(n, b);
      y += fs * 1.9;
      const d1 = n + SUBN(10) + ' = ' + kq + SUBN(b), d2 = '(viết các số dư theo thứ tự từ dưới lên)';
      const fn = fs * 0.78, W = Math.max(maxX - minX, twT(d1, fs), twT(d2, fn)) + fs * 0.4;
      // sơ đồ chia nằm giữa, hai dòng kết luận canh giữa bên dưới
      const so = P.splice(0), dx = (W - (maxX - minX)) / 2 - minX;
      P.push('<g transform="translate(' + r1(dx) + ',0)">', ...so, '</g>');
      P.push(tx(W / 2, y, d1, { fs, a: 'middle', b: true }), tx(W / 2, y + fs * 1.35, d2, { fs: fn, a: 'middle' }));
      return { W, H: y + fs * 2.1, parts: P, kq };
    }
    if (kieu === 'khai') {
      const s = String(o.n || '0').replace(/\s/g, '').toUpperCase(), v = fromBase(s, b);
      const terms = [...s].map((ch, i) => DIG.indexOf(ch) + '·' + b + SUPN(s.length - 1 - i));
      const vals = [...s].map((ch, i) => DIG.indexOf(ch) * Math.pow(b, s.length - 1 - i));
      const d1 = s + SUBN(b) + ' = ' + terms.join(' + '), d2 = '= ' + vals.join(' + ') + ' = ' + v + SUBN(10);
      P.push(tx(0, fs, d1, { fs }), tx(tw(s + SUBN(b) + ' ', fs), fs * 2.8, d2, { fs, b: true }));
      return { W: Math.max(twT(d1, fs), twT(s + SUBN(b) + ' ' + d2, fs) * 1.05) + fs * 0.4, H: fs * 3.5, parts: P, kq: String(v) };
    }
    if (kieu === 'nhom') {
      if (b !== 8 && b !== 16) b = 16;
      const bits = toBase(fromBase(String(o.n || '0').replace(/\s/g, ''), 2), 2), g = b === 16 ? 4 : 3;
      const pad = bits.padStart(Math.ceil(bits.length / g) * g, '0'), groups = pad.match(new RegExp('.{' + g + '}', 'g'));
      let x = 0;
      groups.forEach((gr) => {
        const wg = g * cw;
        P.push(rc(x - fs * 0.15, fs * 0.25, wg + fs * 0.3, fs * 1.5, '#e3f2fd', BLUE, 1.2, 4));
        P.push(tx(x + wg / 2, fs, gr, { fs, a: 'middle', font: MONO }));
        P.push(tx(x + wg / 2, fs * 2.5, '↓', { fs, a: 'middle' }));
        P.push(tx(x + wg / 2, fs * 3.9, DIG[parseInt(gr, 2)], { fs, a: 'middle', font: MONO, fill: RED, b: true }));
        x += wg + fs * 0.9;
      });
      const kq = groups.map((gr) => DIG[parseInt(gr, 2)]).join('').replace(/^0+(?=.)/, '');
      const dong = bits + SUBN(2) + ' = ' + kq + SUBN(b) + '   (nhóm ' + g + ' bit từ phải sang trái)';
      // các nhóm bit và dòng kết luận canh giữa
      const hang = x - fs * 0.9, W = Math.max(hang, twT(dong, fs) * 1.03) + fs * 0.6, o4 = P.splice(0);
      P.push('<g transform="translate(' + r1((W - hang) / 2) + ',0)">', ...o4, '</g>', tx(W / 2, fs * 5.5, dong, { fs, b: true, a: 'middle' }));
      return { W, H: fs * 6.2, parts: P, kq };
    }
    // cộng, trừ nhị phân theo cột (có nhớ / có mượn)
    const A = String(o.a2 || '0').replace(/\s/g, ''), B = String(o.b2 || '0').replace(/\s/g, '');
    const a = fromBase(A, 2), bb = fromBase(B, 2), tru = kieu === 'tru', r = tru ? a - bb : a + bb;
    const R = r < 0 ? '-' + toBase(-r, 2) : toBase(r, 2);
    const n = Math.max(A.length, B.length, R.replace('-', '').length), cc = fs * 0.8, X = (i) => (n - i) * cc;
    const nho = [];
    let c = 0;
    for (let i = 0; i < n; i++) {
      const da = +(A[A.length - 1 - i] || 0), db = +(B[B.length - 1 - i] || 0);
      if (!tru) { const s = da + db + c; c = s > 1 ? 1 : 0; } else { const d = da - db - c; c = d < 0 ? 1 : 0; }
      nho[i + 1] = c;
    }
    for (let i = 1; i < n; i++) if (nho[i]) P.push(tx(X(i), fs * 0.45, '1', { fs: fs * 0.6, a: 'middle', font: MONO, fill: BLUE }));
    [...A].reverse().forEach((d, i) => P.push(tx(X(i), fs * 1.5, d, { fs, a: 'middle', font: MONO })));
    [...B].reverse().forEach((d, i) => P.push(tx(X(i), fs * 2.8, d, { fs, a: 'middle', font: MONO })));
    const xd = X(Math.max(A.length, B.length) - 1) - cc * 1.5; // dấu phép tính sát cột số
    P.push(tx(xd, fs * 2.15, tru ? '−' : '+', { fs }));
    P.push(ln(xd, fs * 3.6, X(0) + cc * 0.6, fs * 3.6, INK, fs * 0.08));
    [...R.replace('-', '')].reverse().forEach((d, i) => P.push(tx(X(i), fs * 4.4, d, { fs, a: 'middle', font: MONO, fill: RED, b: true })));
    if (r < 0) P.push(tx(X(R.length - 1), fs * 4.4, '−', { fs, a: 'middle', fill: RED }));
    const ghi = tru ? 'Số nhỏ màu xanh: mượn 1 ở cột bên trái' : 'Số nhỏ màu xanh: nhớ 1 sang cột bên trái';
    const dong = A + SUBN(2) + (tru ? ' − ' : ' + ') + B + SUBN(2) + ' = ' + R + SUBN(2) + '  (' + a + (tru ? ' − ' : ' + ') + bb + ' = ' + r + ')';
    // phép tính theo cột nằm giữa, kết luận và ghi chú canh giữa bên dưới
    const trai = Math.min(0, xd), rong = X(0) + cc * 0.6 - trai, fg = fs * 0.75;
    const W = Math.max(rong, twT(dong, fs) * 1.03, twT(ghi, fg)) + fs * 0.4;
    const cot = P.splice(0);
    P.push('<g transform="translate(' + r1((W - rong) / 2 - trai) + ',0)">', ...cot, '</g>');
    P.push(tx(W / 2, fs * 5.8, dong, { fs, b: true, a: 'middle' }), tx(W / 2, fs * 7.05, ghi, { fs: fg, i: true, fill: '#555', a: 'middle' }));
    return { W, H: fs * 7.6, parts: P, kq: R };
  }
  function renderHeDem(o, w, h, out) {
    const L = heDem(o);
    khung(out, L.W + 20, L.H + 10, w, h, [`<g transform="translate(10,5)">`, ...L.parts, '</g>']);
  }

  // ======================= LOGIC =======================
  function logicParse(src) {
    const s = String(src || '').replace(/\s+/g, ' ').trim();
    let i = 0;
    const toks = [];
    const OPS = [['<->', 'eq'], ['↔', 'eq'], ['->', 'imp'], ['→', 'imp'], ['&&', 'and'], ['||', 'or'], ['∧', 'and'], ['∨', 'or'], ['¬', 'not'], ['!', 'not'], ['~', 'not'], ['⊕', 'xor'], ['^', 'xor'], ['·', 'and'], ['*', 'and'], ['&', 'and'], ['|', 'or'], ['+', 'or'], ["'", 'post'], ['(', '('], [')', ')']];
    while (i < s.length) {
      if (s[i] === ' ') { i++; continue; }
      const op = OPS.find((x) => s.startsWith(x[0], i));
      if (op) { toks.push(op[1]); i += op[0].length; continue; }
      const m = s.slice(i).match(/^[A-Za-z_][A-Za-z0-9_]*|^[01]/);
      if (!m) throw Error('Không hiểu ký tự "' + s[i] + '"');
      const w = m[0].toLowerCase();
      toks.push({ and: 'and', va: 'and', or: 'or', hoac: 'or', not: 'not', khong: 'not', xor: 'xor', nand: 'nand', nor: 'nor' }[w] || { v: m[0] });
      i += m[0].length;
    }
    if (!toks.length) throw Error('Chưa nhập biểu thức logic');
    let p = 0;
    const peek = () => toks[p];
    const bin = (next, ops) => () => { let a = next(); while (ops.includes(peek())) { const op = toks[p++]; a = { op, a, b: next() }; } return a; };
    function un() {
      if (peek() === 'not') { p++; return { op: 'not', a: un() }; }
      let a;
      if (peek() === '(') { p++; a = eq(); if (toks[p] !== ')') throw Error('Thiếu dấu ")"'); p++; }
      else { const t = toks[p++]; if (!t || typeof t !== 'object') throw Error('Biểu thức chưa đủ'); a = t; }
      while (peek() === 'post') { p++; a = { op: 'not', a }; }
      return a;
    }
    const and = bin(un, ['and', 'nand']), xor = bin(and, ['xor']), or = bin(xor, ['or', 'nor']), imp = bin(or, ['imp']), eq = bin(imp, ['eq']);
    const t = eq();
    if (p < toks.length) throw Error('Thừa phần cuối biểu thức');
    return t;
  }
  function logicVars(t, acc) { acc = acc || new Set(); if (t.v !== undefined) { if (!/^[01]$/.test(t.v)) acc.add(t.v); } else { logicVars(t.a, acc); if (t.b) logicVars(t.b, acc); } return acc; }
  function logicEval(t, env) {
    if (t.v !== undefined) return /^[01]$/.test(t.v) ? +t.v : env[t.v] ? 1 : 0;
    const a = logicEval(t.a, env);
    if (t.op === 'not') return 1 - a;
    const b = logicEval(t.b, env);
    return { and: a & b, or: a | b, xor: a ^ b, nand: 1 - (a & b), nor: 1 - (a | b), imp: (1 - a) | b, eq: a === b ? 1 : 0 }[t.op];
  }
  const LSYM = { and: '∧', or: '∨', xor: '⊕', nand: 'NAND', nor: 'NOR', imp: '→', eq: '↔' };
  function logicStr(t, top) {
    if (t.v !== undefined) return t.v;
    if (t.op === 'not') return '¬' + (t.a.v !== undefined || t.a.op === 'not' ? logicStr(t.a) : '(' + logicStr(t.a) + ')');
    const s = logicStr(t.a) + ' ' + LSYM[t.op] + ' ' + logicStr(t.b);
    return top ? s : '(' + s + ')';
  }
  function truthRows(expr, inter) {
    const t = logicParse(expr), vs = [...logicVars(t)].sort(), subs = [];
    if (vs.length > 6) throw Error('Tối đa 6 biến (64 dòng).');
    (function walk(n) { if (n.v !== undefined) return; walk(n.a); if (n.b) walk(n.b); const s = logicStr(n, true); if (!subs.some((x) => x[0] === s)) subs.push([s, n]); })(t);
    const cols = inter ? subs : subs.slice(-1), rows = [[...vs, ...cols.map((x) => x[0])]];
    for (let m = 0; m < (1 << vs.length); m++) {
      const env = {};
      vs.forEach((v, i) => { env[v] = (m >> (vs.length - 1 - i)) & 1; });
      rows.push([...vs.map((v) => String(env[v])), ...cols.map((x) => String(logicEval(x[1], env)))]);
    }
    return { rows, nv: vs.length };
  }
  function renderChanTri(o, w, h, out) {
    const { rows, nv } = truthRows(o.expr, !!o.inter), fs = +o.fs || 16, rh = fs * 1.7;
    const cwd = rows[0].map((hd) => Math.max(fs * 2.4, tw(hd, fs) + fs * 1.2));
    const W = cwd.reduce((a, b) => a + b, 0), H = rh * rows.length, P = [];
    P.push(rc(0, 0, W, rh, '#e3f2fd'));
    let x = 0;
    const last = rows[0].length - 1;
    cwd.forEach((cw, j) => {
      if (j === last) P.push(rc(x, rh, cw, H - rh, '#fff8e1'));
      rows.forEach((r, i) => P.push(tx(x + cw / 2, rh * i + rh / 2, r[j], { fs, a: 'middle', b: i === 0, fill: i > 0 && j >= nv && r[j] === '1' ? RED : INK })));
      x += cw;
    });
    for (let i = 0; i <= rows.length; i++) P.push(ln(0, rh * i, W, rh * i, INK, i === 0 || i === 1 || i === rows.length ? 1.6 : 0.8));
    x = 0;
    cwd.forEach((cw, j) => { P.push(ln(x, 0, x, H, INK, j === 0 || j === nv ? 1.6 : 0.8)); x += cw; });
    P.push(ln(W, 0, W, H, INK, 1.6));
    khung(out, W + 4, H + 4, w, h, ['<g transform="translate(2,2)">', ...P, '</g>']);
  }
  function parseVals(s) {
    const v = {};
    String(s || '').replace(/([A-Za-z_][A-Za-z0-9_]*)\s*[=:]\s*([01])/g, (m, a, b) => { v[a] = +b; return m; });
    return v;
  }
  function gatesLayout(expr) {
    const t = logicParse(expr), vs = [...logicVars(t)].sort(), U = 40, G = [];
    const d = (n) => (n.v !== undefined ? 0 : 1 + Math.max(d(n.a), n.b ? d(n.b) : 0));
    const depth = d(t);
    let row = 0;
    const inY = {};
    vs.forEach((v) => { inY[v] = (row++) * U * 1.4; });
    function place(n) {
      if (n.v !== undefined) return { x: 0, y: /^[01]$/.test(n.v) ? (row++) * U * 1.4 : inY[n.v], leaf: n };
      const A = place(n.a), B = n.b ? place(n.b) : null;
      const g = { n, x: U * 1.2 + d(n) * U * 2.6, y: B ? (A.y + B.y) / 2 : A.y, ins: B ? [A, B] : [A] };
      G.push(g);
      return g;
    }
    const top = place(t);
    return { G, vs, inY, top, W: U * 1.2 + (depth + 1) * U * 2.6 + U * 1.2, H: Math.max(row, 1) * U * 1.4, U, t };
  }
  function renderLogic(o, w, h, out) {
    const L = gatesLayout(o.expr), env = parseVals(o.vals), U = L.U, on = '#e53935', show = o.live !== false;
    const val = (n) => logicEval(n, env), P = [];
    const outPt = (g) => (g.leaf ? [0, g.y] : [g.x + U * (g.n.op === 'not' || /^n/.test(g.n.op) ? 1.25 : 1), g.y]);
    for (const v of L.vs) {
      P.push(tx(-U * 0.5, L.inY[v], v, { fs: U * 0.5, a: 'end', b: true }));
      if (show) P.push(tx(-U * 0.35, L.inY[v] - U * 0.42, String(env[v] ? 1 : 0), { fs: U * 0.4, fill: env[v] ? on : '#888' }));
      P.push(ci(-U * 0.25, L.inY[v], 4, env[v] && show ? on : INK));
    }
    for (const g of L.G) {
      const k = g.ins.length, op = g.n.op;
      g.ins.forEach((s, i) => {
        const p = outPt(s), iy = k === 1 ? g.y : g.y + (i ? U * 0.28 : -U * 0.28), mx = g.x - U * 0.5 - (i ? U * 0.25 : 0);
        const hot = show && (s.leaf ? val(s.leaf) : val(s.n));
        P.push(pl([p, [mx, p[1]], [mx, iy], [g.x + (op === 'or' || op === 'nor' || op === 'xor' ? U * 0.12 : 0), iy]], hot ? on : INK, 2.2));
      });
      const x = g.x, y = g.y, hh = U * 0.9;
      let d;
      if (op === 'not') d = `M${r1(x)} ${r1(y - hh / 2)}L${r1(x + U * 0.95)} ${r1(y)}L${r1(x)} ${r1(y + hh / 2)}Z`;
      else if (op === 'and' || op === 'nand') d = `M${r1(x)} ${r1(y - hh / 2)}H${r1(x + U * 0.5)}A${r1(hh / 2)} ${r1(hh / 2)} 0 0 1 ${r1(x + U * 0.5)} ${r1(y + hh / 2)}H${r1(x)}Z`;
      else if (op === 'or' || op === 'nor' || op === 'xor') d = `M${r1(x)} ${r1(y - hh / 2)}Q${r1(x + U * 0.7)} ${r1(y - hh / 2)} ${r1(x + U)} ${r1(y)}Q${r1(x + U * 0.7)} ${r1(y + hh / 2)} ${r1(x)} ${r1(y + hh / 2)}Q${r1(x + U * 0.25)} ${r1(y)} ${r1(x)} ${r1(y - hh / 2)}Z`;
      else d = `M${r1(x)} ${r1(y - hh / 2)}h${U}v${r1(hh)}h${-U}Z`;
      P.push(`<path d="${d}" fill="#ffffff" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>`);
      if (op === 'xor') P.push(`<path d="M${r1(x - U * 0.15)} ${r1(y - hh / 2)}Q${r1(x + U * 0.1)} ${r1(y)} ${r1(x - U * 0.15)} ${r1(y + hh / 2)}" fill="none" stroke="${INK}" stroke-width="2.2"/>`);
      if (op === 'not' || op === 'nand' || op === 'nor') P.push(ci(x + U * (op === 'not' ? 1.06 : 1.12), y, U * 0.11, '#ffffff', INK, 2.2));
      if (op === 'imp' || op === 'eq') P.push(tx(x + U / 2, y, LSYM[op], { fs: U * 0.5, a: 'middle' }));
      else P.push(tx(x + U * 0.42, y, { and: 'AND', or: 'OR', xor: 'XOR', not: 'NOT', nand: 'NAND', nor: 'NOR' }[op], { fs: U * 0.2, a: 'middle', fill: '#666' }));
    }
    const tp = outPt(L.top), ov = val(L.t);
    P.push(ln(tp[0], tp[1], tp[0] + U * 0.8, tp[1], show && ov ? on : INK, 2.2));
    P.push(tx(tp[0] + U * 0.95, tp[1], 'Y', { fs: U * 0.5, b: true }));
    if (show) P.push(tx(tp[0] + U * 1.4, tp[1], '= ' + ov, { fs: U * 0.5, fill: ov ? on : '#888' }));
    P.push(tx(L.W / 2 - U * 0.6, L.H + U * 0.35, 'Y = ' + logicStr(L.t, true), { fs: U * 0.42, a: 'middle', i: true }));
    const pad = U * 0.9;
    khung(out, L.W + pad * 2, L.H + pad * 1.6, w, h, [`<g transform="translate(${r1(pad)},${r1(pad * 0.6 + U * 0.3)})">`, ...P, '</g>']);
  }

  // ======================= BẢNG TÍNH =======================
  const colName = (i) => { let s = ''; i++; while (i > 0) { const m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; };
  const colIdx = (s) => { let n = 0; for (const ch of s.toUpperCase()) n = n * 26 + ch.charCodeAt(0) - 64; return n - 1; };
  class XErr { constructor(c) { this.c = c; } toString() { return this.c; } }
  const XE = (c) => new XErr(c);
  // công thức có dấu ; (Excel tiếng Việt): dấu phẩy là dấu thập phân; không có ; thì dấu phẩy ngăn tham số
  function shTok(f) {
    const t = [], vn = f.includes(';');
    let i = 0;
    while (i < f.length) {
      const r = f.slice(i);
      let m;
      if ((m = r.match(/^\s+/))) { i += m[0].length; continue; }
      if ((m = r.match(/^"([^"]*)"/))) { t.push({ s: m[1] }); i += m[0].length; continue; }
      if ((m = r.match(/^\$?[A-Za-z]{1,2}\$?\d+(?::\$?[A-Za-z]{1,2}\$?\d+)?/)) && !/^[A-Za-z]+\(/.test(r)) { t.push({ ref: m[0].toUpperCase().replace(/\$/g, '') }); i += m[0].length; continue; }
      if ((m = r.match(vn ? /^\d+([.,]\d+)?%?/ : /^\d+(\.\d+)?%?/))) { const v = parseFloat(m[0].replace(',', '.')); t.push({ n: m[0].endsWith('%') ? v / 100 : v }); i += m[0].length; continue; }
      if ((m = r.match(/^[A-Za-zÀ-ỹ_][A-Za-z0-9À-ỹ_.]*/))) { t.push({ id: m[0].toUpperCase() }); i += m[0].length; continue; }
      if ((m = r.match(/^(<=|>=|<>|[-+*/^&=<>(),;:])/))) { t.push({ op: m[0] }); i += m[0].length; continue; }
      throw XE('#NAME?');
    }
    return t;
  }
  const isTrue = (v) => v === true || (typeof v === 'number' && v !== 0);
  function shEval(sh, f, stack) {
    const T2 = shTok(f);
    let p = 0;
    const pk = () => T2[p], isOp = (o) => T2[p] && T2[p].op === o;
    const cell = (a) => shValue(sh, a, stack);
    const range = (ref) => {
      const [a, b] = ref.split(':'), ma = a.match(/^([A-Z]+)(\d+)$/), mb = b.match(/^([A-Z]+)(\d+)$/), out = [];
      for (let r = Math.min(+ma[2], +mb[2]); r <= Math.max(+ma[2], +mb[2]); r++)
        for (let c = Math.min(colIdx(ma[1]), colIdx(mb[1])); c <= Math.max(colIdx(ma[1]), colIdx(mb[1])); c++) out.push(cell(colName(c) + r));
      out.cols = Math.abs(colIdx(mb[1]) - colIdx(ma[1])) + 1;
      return out;
    };
    const num = (v) => { if (v instanceof XErr) throw v; if (v === '' || v == null) return 0; if (typeof v === 'boolean') return +v; const n = +v; if (isNaN(n)) throw XE('#VALUE!'); return n; };
    function cmp() {
      let a = cat();
      while (pk() && ['=', '<>', '<', '>', '<=', '>='].includes(pk().op)) {
        const o = T2[p++].op, b = cat();
        const x = typeof a === 'number' && typeof b === 'number' ? [a, b] : [String(a).toLowerCase(), String(b).toLowerCase()];
        a = { '=': x[0] == x[1], '<>': x[0] != x[1], '<': x[0] < x[1], '>': x[0] > x[1], '<=': x[0] <= x[1], '>=': x[0] >= x[1] }[o]; // eslint-disable-line eqeqeq
      }
      return a;
    }
    function cat() { let a = add(); while (isOp('&')) { p++; const b = add(); if (a instanceof XErr) throw a; a = String(a) + String(b); } return a; }
    function add() { let a = mul(); while (isOp('+') || isOp('-')) { const o = T2[p++].op, b = mul(); a = o === '+' ? num(a) + num(b) : num(a) - num(b); } return a; }
    function mul() { let a = pw(); while (isOp('*') || isOp('/')) { const o = T2[p++].op, b = pw(); if (o === '/') { if (num(b) === 0) throw XE('#DIV/0!'); a = num(a) / num(b); } else a = num(a) * num(b); } return a; }
    function pw() { let a = un(); while (isOp('^')) { p++; a = Math.pow(num(a), num(un())); } return a; }
    function un() { if (isOp('-')) { p++; return -num(un()); } if (isOp('+')) { p++; return num(un()); } return prim(); }
    function args() {
      const a = [];
      if (isOp(')')) { p++; return a; }
      for (;;) {
        a.push(isOp(',') || isOp(';') || isOp(')') ? '' : argv());
        if (isOp(',') || isOp(';')) { p++; continue; }
        if (isOp(')')) { p++; return a; }
        throw XE('#VALUE!');
      }
    }
    function argv() { const t = pk(); if (t && t.ref && t.ref.includes(':') && T2[p + 1] && (T2[p + 1].op === ',' || T2[p + 1].op === ';' || T2[p + 1].op === ')')) { p++; return range(t.ref); } return cmp(); }
    function prim() {
      const t = T2[p++];
      if (!t) throw XE('#VALUE!');
      if (t.n !== undefined) return t.n;
      if (t.s !== undefined) return t.s;
      if (t.ref) { if (t.ref.includes(':')) throw XE('#VALUE!'); const v = cell(t.ref); if (v instanceof XErr) throw v; return v; }
      if (t.op === '(') { const v = cmp(); if (!isOp(')')) throw XE('#VALUE!'); p++; return v; }
      if (t.id) { if (t.id === 'TRUE') return true; if (t.id === 'FALSE') return false; if (!isOp('(')) throw XE('#NAME?'); p++; return fn(t.id, args()); }
      throw XE('#VALUE!');
    }
    const flat = (a) => a.flat().map((v) => { if (v instanceof XErr) throw v; return v; });
    const nums = (a) => flat(a).filter((v) => typeof v === 'number').map(Number);
    const crit = (c) => {
      const m = String(c).match(/^(<=|>=|<>|<|>|=)?(.*)$/), o = m[1] || '=', v = m[2], n = +String(v).replace(',', '.'), isN = v !== '' && !isNaN(n);
      return (x) => { const a = isN && x !== '' && !isNaN(+x) ? +x : String(x).toLowerCase(), b = isN ? n : v.toLowerCase(); return { '=': a == b, '<>': a != b, '<': a < b, '>': a > b, '<=': a <= b, '>=': a >= b }[o]; }; // eslint-disable-line eqeqeq
    };
    const F = {
      SUM: (a) => nums(a).reduce((s, v) => s + v, 0),
      AVERAGE: (a) => { const v = nums(a); if (!v.length) throw XE('#DIV/0!'); return v.reduce((s, x) => s + x, 0) / v.length; },
      MAX: (a) => { const v = nums(a); return v.length ? Math.max(...v) : 0; },
      MIN: (a) => { const v = nums(a); return v.length ? Math.min(...v) : 0; },
      COUNT: (a) => nums(a).length,
      COUNTA: (a) => flat(a).filter((v) => v !== '').length,
      COUNTIF: (a) => a[0].filter(crit(a[1])).length,
      SUMIF: (a) => { const t = crit(a[1]), s = a[2] || a[0]; return a[0].reduce((acc, v, i) => acc + (t(v) ? num(s[i]) : 0), 0); },
      AVERAGEIF: (a) => { const t = crit(a[1]), s = a[2] || a[0], v = a[0].map((x, i) => (t(x) ? num(s[i]) : null)).filter((x) => x !== null); if (!v.length) throw XE('#DIV/0!'); return v.reduce((x, y) => x + y, 0) / v.length; },
      IF: (a) => (isTrue(a[0]) ? (a[1] === undefined ? true : a[1]) : (a[2] === undefined ? false : a[2])),
      AND: (a) => flat(a).every(isTrue),
      OR: (a) => flat(a).some(isTrue),
      NOT: (a) => !isTrue(a[0]),
      ROUND: (a) => { const k = Math.pow(10, num(a[1] || 0)); return Math.round(num(a[0]) * k) / k; },
      ABS: (a) => Math.abs(num(a[0])),
      SQRT: (a) => { if (num(a[0]) < 0) throw XE('#NUM!'); return Math.sqrt(num(a[0])); },
      INT: (a) => Math.floor(num(a[0])),
      MOD: (a) => { const d = num(a[1]); if (!d) throw XE('#DIV/0!'); return ((num(a[0]) % d) + d) % d; },
      LEN: (a) => String(a[0]).length,
      UPPER: (a) => String(a[0]).toUpperCase(),
      LOWER: (a) => String(a[0]).toLowerCase(),
      CONCAT: (a) => flat(a).join(''),
      RANK: (a) => { const v = num(a[0]), l = nums([a[1]]); return 1 + l.filter((x) => (a[2] && num(a[2]) ? x < v : x > v)).length; },
      VLOOKUP: (a) => {
        const tb = a[1], nc = tb.cols || 1, rows = tb.length / nc, cI = num(a[2]) - 1, exact = a[3] !== undefined && !isTrue(a[3]);
        for (let r = 0; r < rows; r++) { const k = tb[r * nc]; if (String(k).toLowerCase() === String(a[0]).toLowerCase()) return tb[r * nc + cI]; }
        if (!exact) { let best = -1; for (let r = 0; r < rows; r++) if (num(tb[r * nc]) <= num(a[0])) best = r; if (best >= 0) return tb[best * nc + cI]; }
        throw XE('#N/A');
      },
    };
    function fn(id, a) { const f = F[id]; if (!f) throw XE('#NAME?'); return f(a); }
    const v = cmp();
    if (p < T2.length) throw XE('#VALUE!');
    return v;
  }
  function shValue(sh, a, stack) {
    const raw = sh.cells[a];
    if (raw === undefined || raw === '') return '';
    stack = stack || [];
    if (String(raw).startsWith('=')) {
      if (stack.includes(a)) return XE('#CYCLE!');
      if (a in sh.memo) return sh.memo[a];
      let v;
      try { v = shEval(sh, String(raw).slice(1), stack.concat(a)); } catch (e) { v = e instanceof XErr ? e : XE('#VALUE!'); }
      sh.memo[a] = v;
      return v;
    }
    const s = String(raw).trim(), n = s.replace(',', '.');
    return s !== '' && /^[-+]?\d*[.,]?\d+(e[-+]?\d+)?$/i.test(s) && !isNaN(+n) ? +n : s;
  }
  function shFmt(v) {
    if (v instanceof XErr) return v.c;
    if (typeof v === 'boolean') return v ? 'TRUE' : 'FALSE';
    if (typeof v === 'number') { if (!isFinite(v)) return '#NUM!'; return String(Math.round(v * 1e6) / 1e6).replace('.', ','); }
    return String(v);
  }
  // mỗi dòng một hàng, các ô ngăn bằng dấu | (hoặc phím Tab khi dán từ Excel)
  function sheetParse(src) {
    const lines = String(src || '').replace(/\r/g, '').split('\n');
    while (lines.length && !lines[lines.length - 1].trim()) lines.pop();
    const cells = {};
    let cols = 1;
    lines.forEach((l, r) => {
      const cs = l.split(/\t|\|/).map((s) => s.trim());
      cols = Math.max(cols, cs.length);
      cs.forEach((v, c) => { if (v !== '') cells[colName(c) + (r + 1)] = v; });
    });
    return { cells, cols, rows: Math.max(1, lines.length), memo: {} };
  }
  function renderBangTinh(o, w, h, out) {
    const sh = sheetParse(o.data), fs = +o.fs || 16, showF = !!o.showF;
    const sel = String(o.chon || '').trim().toUpperCase(), ms = sel.match(/^([A-Z]+)(\d+)$/), sc = ms ? colIdx(ms[1]) : -1, sr = ms ? +ms[2] : -1;
    const txt = (a) => { const raw = sh.cells[a]; if (raw === undefined) return ''; return showF ? String(raw) : shFmt(shValue(sh, a)); };
    const cw = [];
    for (let c = 0; c < sh.cols; c++) { let m = fs * 3.2; for (let r = 1; r <= sh.rows; r++) m = Math.max(m, tw(txt(colName(c) + r), fs) + fs * 0.9); cw.push(Math.min(m, fs * 18)); }
    const hw = fs * 2.2, rh = fs * 1.65, bar = fs * 2.2, W = hw + cw.reduce((a, b) => a + b, 0), H = bar + rh * (sh.rows + 1);
    const X = [hw];
    cw.forEach((x) => X.push(X[X.length - 1] + x));
    const Y = (r) => bar + rh * r, P = [];
    // thanh công thức
    const fb = String(sh.cells[sel] || '');
    P.push(rc(0, 0, W, bar - fs * 0.35, '#f3f3f3', '#c8c8c8', 1));
    P.push(tx(hw / 2 + fs * 0.3, (bar - fs * 0.35) / 2, sel, { fs: fs * 0.9, a: 'middle' }));
    P.push(ln(hw + fs * 0.6, fs * 0.3, hw + fs * 0.6, bar - fs * 0.65, '#c8c8c8', 1));
    P.push(tx(hw + fs * 1.5, (bar - fs * 0.35) / 2, 'fx', { fs: fs * 0.9, a: 'middle', i: true, b: true, fill: '#777' }));
    P.push(tx(hw + fs * 2.6, (bar - fs * 0.35) / 2, fb, { fs: fs * 0.95 }));
    // lưới
    P.push(rc(0, Y(0), W, H - Y(0), '#ffffff'));
    P.push(rc(0, Y(0), W, rh, '#f0f0f0'), rc(0, Y(0), hw, H - Y(0), '#f0f0f0'));
    for (let c = 0; c < sh.cols; c++) {
      if (c === sc) P.push(rc(X[c], Y(0), cw[c], rh, '#d3f0e0'));
      P.push(tx((X[c] + X[c + 1]) / 2, Y(0) + rh / 2, colName(c), { fs: fs * 0.85, a: 'middle', fill: '#444' }));
    }
    for (let r = 1; r <= sh.rows; r++) {
      if (r === sr) P.push(rc(0, Y(r), hw, rh, '#d3f0e0'));
      P.push(tx(hw / 2, Y(r) + rh / 2, r, { fs: fs * 0.85, a: 'middle', fill: '#444' }));
    }
    for (let r = 0; r <= sh.rows + 1; r++) P.push(ln(0, Y(r), W, Y(r), '#c8c8c8', 1));
    [0, ...X].forEach((x) => P.push(ln(x, Y(0), x, H, '#c8c8c8', 1)));
    for (let r = 1; r <= sh.rows; r++) {
      for (let c = 0; c < sh.cols; c++) {
        const a = colName(c) + r, raw = sh.cells[a];
        if (raw === undefined) continue;
        const v = showF ? raw : shValue(sh, a), t = showF ? String(raw) : shFmt(v), so = !showF && typeof v === 'number';
        const fill = v instanceof XErr ? RED : showF && String(raw).startsWith('=') ? BLUE : '#111111';
        let tt = t;
        const maxCh = Math.floor((cw[c] - fs * 0.6) / (fs * 0.55));
        if (tt.length > maxCh) tt = tt.slice(0, Math.max(1, maxCh - 1)) + '…';
        P.push(tx(so ? X[c + 1] - fs * 0.4 : X[c] + fs * 0.4, Y(r) + rh / 2, tt, { fs, a: so ? 'end' : 'start', fill }));
      }
    }
    if (sc >= 0 && sc < sh.cols && sr >= 1 && sr <= sh.rows) {
      P.push(rc(X[sc], Y(sr), cw[sc], rh, 'none', '#107c41', fs * 0.14));
      P.push(rc(X[sc + 1] - fs * 0.22, Y(sr + 1) - fs * 0.22, fs * 0.36, fs * 0.36, '#107c41'));
    }
    khung(out, W + 4, H + 4, w, h, ['<g transform="translate(2,2)">', ...P, '</g>']);
  }

  // ======================= THUẬT TOÁN CHẠY TỪNG BƯỚC =======================
  const ALGO_K = {
    bubble: 'Sắp xếp nổi bọt', selection: 'Sắp xếp chọn', insertion: 'Sắp xếp chèn', quick: 'Sắp xếp nhanh (Quick sort)',
    linear: 'Tìm kiếm tuần tự', binary: 'Tìm kiếm nhị phân', stack: 'Ngăn xếp (stack)', queue: 'Hàng đợi (queue)',
    llist: 'Danh sách liên kết', bst: 'Cây nhị phân tìm kiếm', bfs: 'Đồ thị: duyệt theo chiều rộng (BFS)',
    dfs: 'Đồ thị: duyệt theo chiều sâu (DFS)', dijkstra: 'Đồ thị: đường đi ngắn nhất (Dijkstra)',
  };
  const ARR_K = ['bubble', 'selection', 'insertion', 'quick', 'linear', 'binary'], GR_K = ['bfs', 'dfs', 'dijkstra'];
  const nums_ = (s) => String(s || '').split(/[\s,;]+/).filter(Boolean).map(Number).filter((v) => !isNaN(v));
  function graphParse(src) {
    const nodes = [], adj = {}, E = [], pos = {};
    const add = (v) => { if (!nodes.includes(v)) { nodes.push(v); adj[v] = []; } };
    for (const l of String(src || '').split('\n').map((s) => s.trim()).filter(Boolean)) {
      let m = l.match(/^(\w+)\s*\(\s*(-?\d+)\s*[,;]\s*(-?\d+)\s*\)$/);
      if (m) { add(m[1]); pos[m[1]] = [+m[2], +m[3]]; continue; }
      m = l.match(/^(\w+)\s*(->|-|—|\s)\s*(\w+)(?:\s+(-?\d+(?:[.,]\d+)?))?$/);
      if (!m) continue;
      const a = m[1], b = m[3], w = m[4] ? parseFloat(m[4].replace(',', '.')) : 1, dir = m[2] === '->';
      add(a); add(b);
      E.push({ a, b, w, dir, hasW: !!m[4] });
      adj[a].push({ v: b, w });
      if (!dir) adj[b].push({ v: a, w });
    }
    const n = nodes.length, R = 160;
    nodes.forEach((v, i) => { if (!pos[v]) pos[v] = [220 + R * Math.cos(-Math.PI / 2 + 2 * Math.PI * i / n), 190 + R * Math.sin(-Math.PI / 2 + 2 * Math.PI * i / n)]; });
    return { nodes, adj, E, pos };
  }
  function algoSteps(o) {
    const S = [], k = o.kieu || 'bubble';
    if (ARR_K.includes(k)) {
      const a = nums_(o.data).slice(0, 16), cnt = { cmp: 0, swap: 0 }, done = new Set();
      const snap = (hi, msg, extra) => S.push(Object.assign({ arr: a.slice(), hi: Object.assign({}, hi), done: new Set(done), msg, cnt: Object.assign({}, cnt) }, extra || {}));
      snap({}, 'Dãy ban đầu');
      if (k === 'bubble') {
        for (let i = 0; i < a.length - 1; i++) {
          let sw = false;
          for (let j = 0; j < a.length - 1 - i; j++) {
            cnt.cmp++;
            snap({ [j]: 'cmp', [j + 1]: 'cmp' }, 'So sánh a[' + j + '] = ' + a[j] + ' và a[' + (j + 1) + '] = ' + a[j + 1]);
            if (a[j] > a[j + 1]) { [a[j], a[j + 1]] = [a[j + 1], a[j]]; cnt.swap++; sw = true; snap({ [j]: 'swap', [j + 1]: 'swap' }, 'Đổi chỗ vì ' + a[j + 1] + ' > ' + a[j]); }
          }
          done.add(a.length - 1 - i);
          snap({}, 'Hết lượt ' + (i + 1) + ': số lớn nhất của phần chưa sắp đã về cuối');
          if (!sw) { for (let t = 0; t < a.length; t++) done.add(t); snap({}, 'Không còn đổi chỗ: dãy đã được sắp xếp'); break; }
        }
        if (a.length) { for (let t = 0; t < a.length; t++) done.add(t); }
      } else if (k === 'selection') {
        for (let i = 0; i < a.length - 1; i++) {
          let m = i;
          for (let j = i + 1; j < a.length; j++) {
            cnt.cmp++;
            snap({ [m]: 'min', [j]: 'cmp' }, 'Tìm số nhỏ nhất từ vị trí ' + i + ': so sánh ' + a[j] + ' với nhỏ nhất hiện tại ' + a[m]);
            if (a[j] < a[m]) m = j;
          }
          if (m !== i) { [a[i], a[m]] = [a[m], a[i]]; cnt.swap++; snap({ [i]: 'swap', [m]: 'swap' }, 'Đưa ' + a[i] + ' về vị trí ' + i); }
          done.add(i);
          snap({}, 'Vị trí ' + i + ' đã đúng');
        }
        for (let t = 0; t < a.length; t++) done.add(t);
        snap({}, 'Dãy đã được sắp xếp');
      } else if (k === 'insertion') {
        done.add(0);
        for (let i = 1; i < a.length; i++) {
          const x = a[i];
          let j = i - 1;
          snap({ [i]: 'key' }, 'Lấy ' + x + ' chèn vào phần đã sắp xếp bên trái');
          while (j >= 0) {
            cnt.cmp++;
            snap({ [j]: 'cmp', [j + 1]: 'key' }, 'So sánh ' + a[j] + ' với ' + x);
            if (a[j] <= x) break;
            a[j + 1] = a[j]; cnt.swap++; a[j] = x;
            snap({ [j]: 'key', [j + 1]: 'swap' }, 'Dời ' + a[j + 1] + ' sang phải');
            j--;
          }
          done.add(i);
          snap({}, 'Đã chèn ' + x);
        }
      } else if (k === 'quick') {
        const qs = (lo, hi) => {
          if (lo >= hi) { if (lo === hi) done.add(lo); return; }
          const pv = a[hi];
          let i = lo;
          snap({ [hi]: 'key' }, 'Chọn chốt ' + pv + ' (đoạn từ ' + lo + ' đến ' + hi + ')', { range: [lo, hi] });
          for (let j = lo; j < hi; j++) {
            cnt.cmp++;
            snap({ [j]: 'cmp', [hi]: 'key' }, 'So sánh ' + a[j] + ' với chốt ' + pv, { range: [lo, hi] });
            if (a[j] < pv) {
              if (i !== j) { [a[i], a[j]] = [a[j], a[i]]; cnt.swap++; snap({ [i]: 'swap', [j]: 'swap', [hi]: 'key' }, 'Đưa ' + a[i] + ' sang bên trái chốt', { range: [lo, hi] }); }
              i++;
            }
          }
          [a[i], a[hi]] = [a[hi], a[i]]; cnt.swap++; done.add(i);
          snap({ [i]: 'done' }, 'Đặt chốt ' + pv + ' vào đúng vị trí ' + i, { range: [lo, hi] });
          qs(lo, i - 1); qs(i + 1, hi);
        };
        qs(0, a.length - 1);
        for (let t = 0; t < a.length; t++) done.add(t);
        snap({}, 'Dãy đã được sắp xếp');
      } else {
        const x = +String(o.target).replace(',', '.');
        if (k === 'linear') {
          let f = -1;
          for (let i = 0; i < a.length; i++) {
            cnt.cmp++;
            snap({ [i]: 'cmp' }, 'So sánh a[' + i + '] = ' + a[i] + ' với ' + x);
            if (a[i] === x) { f = i; snap({ [i]: 'found' }, 'Tìm thấy ' + x + ' ở vị trí ' + i); break; }
          }
          if (f < 0) snap({}, 'Không có ' + x + ' trong dãy');
        } else {
          a.sort((p, q) => p - q);
          snap({}, 'Tìm kiếm nhị phân cần dãy đã sắp xếp tăng dần: ' + a.join(', '));
          let lo = 0, hi = a.length - 1, f = -1;
          while (lo <= hi) {
            const m = (lo + hi) >> 1;
            cnt.cmp++;
            snap({ [m]: 'cmp' }, 'Giữa = ' + m + ': so sánh a[' + m + '] = ' + a[m] + ' với ' + x, { range: [lo, hi] });
            if (a[m] === x) { f = m; snap({ [m]: 'found' }, 'Tìm thấy ' + x + ' ở vị trí ' + m, { range: [lo, hi] }); break; }
            if (a[m] < x) { snap({ [m]: 'cmp' }, a[m] + ' < ' + x + ': tìm tiếp nửa bên phải', { range: [m + 1, hi] }); lo = m + 1; }
            else { snap({ [m]: 'cmp' }, a[m] + ' > ' + x + ': tìm tiếp nửa bên trái', { range: [lo, m - 1] }); hi = m - 1; }
          }
          if (f < 0) snap({}, 'Không có ' + x + ' trong dãy');
        }
      }
      return S;
    }
    if (k === 'stack' || k === 'queue' || k === 'llist') {
      const L = nums_(o.data).map(String);
      S.push({ list: L.slice(), msg: 'Ban đầu' });
      for (const l of String(o.ops || '').split('\n').map((s) => s.trim()).filter(Boolean)) {
        const m = l.match(/^(\S+)\s*(.*)$/), op = m[1].toLowerCase(), v = m[2].trim();
        if (k === 'stack') {
          if (/push|them|thêm|đẩy/.test(op)) { L.push(v); S.push({ list: L.slice(), hi: L.length - 1, msg: 'push ' + v + ': đặt ' + v + ' lên đỉnh' }); }
          else if (/pop|lay|lấy/.test(op)) { const x = L.pop(); S.push({ list: L.slice(), out: x, msg: x === undefined ? 'Ngăn xếp rỗng!' : 'pop: lấy ' + x + ' ra khỏi đỉnh' }); }
          else if (/top|peek/.test(op)) S.push({ list: L.slice(), hi: L.length - 1, msg: L.length ? 'Đỉnh là ' + L[L.length - 1] : 'Ngăn xếp rỗng!' });
        } else if (k === 'queue') {
          if (/enqueue|push|them|thêm/.test(op)) { L.push(v); S.push({ list: L.slice(), hi: L.length - 1, msg: 'enqueue ' + v + ': vào cuối hàng' }); }
          else if (/dequeue|pop|lay|lấy/.test(op)) { const x = L.shift(); S.push({ list: L.slice(), out: x, msg: x === undefined ? 'Hàng đợi rỗng!' : 'dequeue: ' + x + ' ra khỏi đầu hàng' }); }
        } else {
          if (/insert|chen|chèn/.test(op)) {
            const [a, b] = v.split(/\s+/), i = b === undefined ? L.length : clamp(+b, 0, L.length);
            L.splice(i, 0, a);
            S.push({ list: L.slice(), hi: i, msg: 'Chèn ' + a + ' vào vị trí ' + i });
          } else if (/delete|xoa|xoá|xóa|remove/.test(op)) {
            const i = L.indexOf(v);
            if (i >= 0) { S.push({ list: L.slice(), del: i, msg: 'Xoá nút ' + v + ': nối nút trước với nút sau' }); L.splice(i, 1); S.push({ list: L.slice(), msg: 'Đã xoá ' + v }); }
            else S.push({ list: L.slice(), msg: 'Không có ' + v });
          } else if (/find|tim|tìm/.test(op)) {
            let f = -1;
            for (let i = 0; i < L.length; i++) { S.push({ list: L.slice(), hi: i, msg: 'Duyệt từ đầu: nút ' + L[i] }); if (L[i] === v) { f = i; break; } }
            S.push({ list: L.slice(), found: f, msg: f >= 0 ? 'Tìm thấy ' + v : 'Không có ' + v });
          }
        }
      }
      return S;
    }
    if (k === 'bst') {
      const vals = nums_(o.data), rt = { n: null };
      const ins = (x) => {
        let p = rt.n;
        const path = [];
        if (!p) { rt.n = { v: x }; S.push({ tree: jc(rt.n), hi: [x], msg: 'Gốc: ' + x }); return; }
        for (;;) {
          path.push(p.v);
          S.push({ tree: jc(rt.n), hi: path.slice(), msg: 'Chèn ' + x + ': ' + (x < p.v ? x + ' < ' + p.v + ' → sang trái' : x + ' ≥ ' + p.v + ' → sang phải') });
          const d = x < p.v ? 'l' : 'r';
          if (!p[d]) { p[d] = { v: x }; break; }
          p = p[d];
        }
        S.push({ tree: jc(rt.n), hi: path.concat(x), msg: 'Đặt ' + x });
      };
      vals.forEach(ins);
      if (!vals.length) S.push({ tree: null, msg: 'Cây rỗng' });
      const x = o.target !== '' && o.target != null ? +o.target : null;
      if (x !== null && !isNaN(x) && rt.n) {
        let p = rt.n;
        const path = [];
        while (p) {
          path.push(p.v);
          if (p.v === x) { S.push({ tree: jc(rt.n), hi: path.slice(), found: x, msg: 'Tìm thấy ' + x + ' sau ' + path.length + ' lần so sánh' }); break; }
          S.push({ tree: jc(rt.n), hi: path.slice(), msg: 'Tìm ' + x + ': so với ' + p.v });
          p = x < p.v ? p.l : p.r;
        }
        if (!p) S.push({ tree: jc(rt.n), hi: path, msg: 'Không có ' + x });
      }
      return S;
    }
    if (GR_K.includes(k)) {
      const G = graphParse(o.edges), st = String(o.start || G.nodes[0] || '').trim();
      if (!G.nodes.includes(st)) return [{ G, msg: 'Đỉnh xuất phát "' + st + '" không có trong đồ thị', vis: [], front: [] }];
      if (k === 'bfs' || k === 'dfs') {
        const vis = [], front = [st], tree = [], par = {}, seen = new Set(k === 'bfs' ? [st] : []);
        S.push({ G, vis: [], front: front.slice(), msg: (k === 'bfs' ? 'Hàng đợi' : 'Ngăn xếp') + ' ban đầu: ' + st });
        while (front.length) {
          const u = k === 'bfs' ? front.shift() : front.pop();
          if (k === 'dfs') { if (seen.has(u)) continue; seen.add(u); if (par[u] !== undefined) tree.push([par[u], u]); }
          vis.push(u);
          const nb = G.adj[u].map((e) => e.v).filter((v, i2, arr) => arr.indexOf(v) === i2).sort(), add = [];
          for (const v of (k === 'dfs' ? nb.slice().reverse() : nb)) {
            if (seen.has(v)) continue;
            if (k === 'bfs') { seen.add(v); tree.push([u, v]); }
            par[v] = u; front.push(v); add.push(v);
          }
          S.push({ G, vis: vis.slice(), cur: u, front: front.slice(), tree: tree.slice(), msg: 'Thăm ' + u + (add.length ? '; đưa ' + (k === 'dfs' ? add.slice().reverse() : add).join(', ') + ' vào ' + (k === 'bfs' ? 'hàng đợi' : 'ngăn xếp') : '') });
        }
        S.push({ G, vis: vis.slice(), front: [], tree: tree.slice(), msg: 'Thứ tự thăm: ' + vis.join(' → ') });
        return S;
      }
      const dist = {}, prev = {}, done = [];
      G.nodes.forEach((v) => { dist[v] = Infinity; });
      dist[st] = 0;
      S.push({ G, dist: Object.assign({}, dist), vis: [], msg: 'd(' + st + ') = 0, các đỉnh khác = ∞' });
      while (done.length < G.nodes.length) {
        let u = null;
        for (const v of G.nodes) if (!done.includes(v) && (u === null || dist[v] < dist[u])) u = v;
        if (u === null || dist[u] === Infinity) break;
        done.push(u);
        const upd = [];
        for (const e of G.adj[u]) {
          if (done.includes(e.v)) continue;
          if (dist[u] + e.w < dist[e.v]) { dist[e.v] = dist[u] + e.w; prev[e.v] = u; upd.push(e.v + ' = ' + dist[e.v]); }
        }
        S.push({ G, dist: Object.assign({}, dist), vis: done.slice(), cur: u, msg: 'Chọn ' + u + ' (d = ' + dist[u] + ')' + (upd.length ? '; cập nhật ' + upd.join(', ') : '') });
      }
      const tree = Object.keys(prev).map((v) => [prev[v], v]);
      S.push({ G, dist: Object.assign({}, dist), vis: done.slice(), tree, msg: 'Ngắn nhất từ ' + st + ': ' + G.nodes.map((v) => v + ' = ' + (dist[v] === Infinity ? '∞' : dist[v])).join(', ') });
      return S;
    }
    return [{ msg: '' }];
  }
  const AC = { cmp: '#ffb74d', swap: '#e57373', min: '#64b5f6', key: '#ba68c8', found: '#43a047', done: '#a5d6a7' };
  const ALGO_BASE = { arr: [760, 420], ds: [760, 360], bst: [760, 440], gr: [760, 470] };
  const algoFam = (k) => (ARR_K.includes(k) ? 'arr' : GR_K.includes(k) ? 'gr' : k === 'bst' ? 'bst' : 'ds');
  function renderThuatToan(o, w, h, out) {
    const k = o.kieu || 'bubble', S = algoSteps(o), i = clamp(Math.round(+o.st || 0), 0, S.length - 1), s = S[i], fam = algoFam(k), [BW, BH] = ALGO_BASE[fam], P = [];
    P.push(rc(0, 0, BW, BH, '#ffffff'));
    P.push(tx(0, 12, (ALGO_K[k] || k) + '   ·   bước ' + (i + 1) + '/' + S.length, { fs: 20, b: true }));
    P.push(tx(0, BH - 14, s.msg || '', { fs: 18, fill: BLUE }));
    if (fam === 'arr') {
      const a = s.arr, n = a.length || 1, bw = Math.min(70, (BW - 20) / n), x0 = (BW - bw * n) / 2, mx = Math.max(1, ...a.map(Math.abs)), top = 40, bot = BH - 120;
      if (s.range && s.range[1] >= s.range[0]) P.push(`<rect x="${r1(x0 + s.range[0] * bw)}" y="${top}" width="${r1((s.range[1] - s.range[0] + 1) * bw)}" height="${bot - top + 58}" fill="${BLUE}" fill-opacity="0.08"/>`);
      a.forEach((v, j) => {
        const x = x0 + j * bw, hh = (bot - top - 24) * Math.abs(v) / mx, col = s.hi[j] ? AC[s.hi[j]] : s.done.has(j) ? AC.done : '#90a4ae';
        P.push(rc(x + bw * 0.15, bot - hh, bw * 0.7, hh, col));
        P.push(rc(x + 2, bot + 6, bw - 4, 32, s.hi[j] ? col : '#ffffff', INK, 1.5));
        P.push(tx(x + bw / 2, bot + 22, v, { fs: 18, a: 'middle', b: true, font: MONO }));
        P.push(tx(x + bw / 2, bot + 50, j, { fs: 13, a: 'middle', font: MONO, fill: '#777' }));
      });
      P.push(tx(BW, 14, 'So sánh: ' + s.cnt.cmp + '   Đổi chỗ / dời: ' + s.cnt.swap, { fs: 16, a: 'end' }));
    } else if (fam === 'ds') {
      const L = s.list || [];
      if (k === 'stack') {
        const bw = 120, bh = 40, x = BW / 2 - bw / 2, y0 = BH - 70, top = y0 - bh * Math.max(L.length, 6) - 10;
        P.push(pl([[x - 8, top], [x - 8, y0 + 4], [x + bw + 8, y0 + 4], [x + bw + 8, top]], INK, 2));
        L.forEach((v, j) => { const y = y0 - bh * (j + 1); P.push(rc(x, y + 2, bw, bh - 4, j === s.hi ? AC.key : '#e3f2fd', INK, 2)); P.push(tx(x + bw / 2, y + bh / 2, v, { fs: 20, a: 'middle', b: true, font: MONO })); });
        if (L.length) P.push(tx(x + bw + 16, y0 - bh * L.length + bh / 2, '← đỉnh (top)', { fs: 16 }));
        if (s.out !== undefined) P.push(tx(x + bw / 2 + 150, 70, '↑ ' + s.out, { fs: 20, b: true, font: MONO, fill: '#c62828' }));
      } else {
        const bw = k === 'llist' ? 80 : 72, gap = k === 'llist' ? 40 : 6, n = L.length, x0 = Math.max(10, (BW - n * (bw + gap)) / 2), y = BH / 2 - 30;
        L.forEach((v, j) => {
          const x = x0 + j * (bw + gap);
          const fill = j === s.found ? AC.found : j === s.hi ? AC.key : j === s.del ? AC.swap : '#e3f2fd';
          if (k === 'llist') {
            P.push(rc(x, y, bw, 44, fill, INK, 2), ln(x + bw * 0.68, y, x + bw * 0.68, y + 44, INK, 2));
            P.push(tx(x + bw * 0.34, y + 22, v, { fs: 20, a: 'middle', b: true, font: MONO }), ci(x + bw * 0.84, y + 22, 4, INK));
            const ex = j < n - 1 ? x + bw + gap : x + bw + gap * 0.8;
            P.push(ln(x + bw * 0.84, y + 22, ex - 4, y + 22, INK, 2));
            if (j < n - 1) P.push(muiTen(ex, y + 22, 0, 11));
            else P.push(tx(ex + 4, y + 22, 'NULL', { fs: 14 }));
          } else {
            P.push(rc(x, y, bw, 48, fill, INK, 2), tx(x + bw / 2, y + 24, v, { fs: 20, a: 'middle', b: true, font: MONO }));
          }
        });
        if (k === 'llist' && n) P.push(tx(x0, y - 18, 'head', { fs: 15 }));
        if (k === 'queue' && n) {
          P.push(tx(x0 + bw / 2, y + 70, 'đầu (front)', { fs: 15, a: 'middle' }));
          P.push(tx(x0 + (n - 1) * (bw + gap) + bw / 2, y + (n > 1 ? 70 : 92), 'cuối (rear)', { fs: 15, a: 'middle' }));
        }
        if (s.out !== undefined) P.push(tx(8, y - 40, '← ' + s.out, { fs: 20, b: true, font: MONO, fill: '#c62828' }));
      }
    } else if (fam === 'bst') {
      const t = s.tree, hi = new Set(s.hi || []), pos = [];
      let col = 0;
      (function lay(n, d) { if (!n) return; lay(n.l, d + 1); pos.push([n, col++, d]); lay(n.r, d + 1); })(t, 0);
      const nc = Math.max(col, 1), dx = (BW - 60) / nc, Pm = new Map(pos.map(([n, cI, d]) => [n, [30 + dx * (cI + 0.5), 70 + d * 62]]));
      for (const [n] of pos) for (const ch of [n.l, n.r]) if (ch) { const a = Pm.get(n), b = Pm.get(ch); P.push(ln(a[0], a[1], b[0], b[1], INK, 2)); }
      for (const [n] of pos) { const p = Pm.get(n); P.push(ci(p[0], p[1], 22, n.v === s.found ? AC.found : hi.has(n.v) ? AC.cmp : '#e3f2fd', INK, 2)); P.push(tx(p[0], p[1], n.v, { fs: 18, a: 'middle', b: true, font: MONO })); }
    } else if (s.G) {
      const G = s.G, vis = new Set(s.vis || []), tr = new Set((s.tree || []).map((e) => e.join('|'))), gx = (v) => G.pos[v][0] * 0.95 + 20, gy = (v) => G.pos[v][1] * 0.95 + (s.dist ? 44 : 30); // có số d trên đỉnh: hạ đồ thị xuống, khỏi chạm tiêu đề
      for (const e of G.E) {
        const on = tr.has(e.a + '|' + e.b) || tr.has(e.b + '|' + e.a), cl = on ? '#e53935' : INK;
        P.push(ln(gx(e.a), gy(e.a), gx(e.b), gy(e.b), cl, on ? 4 : 2));
        if (e.dir) { const an = Math.atan2(gy(e.b) - gy(e.a), gx(e.b) - gx(e.a)); P.push(muiTen(gx(e.b) - 23 * Math.cos(an), gy(e.b) - 23 * Math.sin(an), an, 13, cl)); }
        if (e.hasW) { const mx = (gx(e.a) + gx(e.b)) / 2, my = (gy(e.a) + gy(e.b)) / 2; P.push(ci(mx, my, 12, '#ffffff'), tx(mx, my, e.w, { fs: 15, a: 'middle', b: true, fill: '#c62828' })); }
      }
      for (const v of G.nodes) {
        P.push(ci(gx(v), gy(v), 22, v === s.cur ? AC.cmp : vis.has(v) ? AC.found : (s.front || []).includes(v) ? AC.min : '#eceff1', INK, 2));
        P.push(tx(gx(v), gy(v), v, { fs: 18, a: 'middle', b: true }));
        if (s.dist) P.push(tx(gx(v), gy(v) - 34, s.dist[v] === Infinity ? '∞' : s.dist[v], { fs: 14, a: 'middle', fill: BLUE }));
      }
      if (s.front) P.push(tx(470, 70, (k === 'bfs' ? 'Hàng đợi: ' : 'Ngăn xếp: ') + (s.front.join(', ') || '(rỗng)'), { fs: 16 }));
      if (s.vis) P.push(tx(470, 98, 'Đã thăm: ' + (s.vis.join(', ') || '—'), { fs: 16 }));
    }
    khung(out, BW + 10, BH + 10, w, h, ['<g transform="translate(5,5)">', ...P, '</g>']);
  }

  // ======================= SƠ ĐỒ QUAN HỆ (CSDL) =======================
  const TEN = '["`\\[]?([^\\s"`\\[\\](),;]+)["`\\]]?';
  function parseSchema(src) {
    const tabs = [], s = String(src || '');
    const re = new RegExp('CREATE\\s+TABLE\\s+(?:IF\\s+NOT\\s+EXISTS\\s+)?' + TEN + '\\s*\\(', 'gi');
    let m;
    while ((m = re.exec(s))) {
      let j = re.lastIndex, d = 1;
      for (; j < s.length && d; j++) { if (s[j] === '(') d++; else if (s[j] === ')') d--; }
      const body = s.slice(re.lastIndex, j - 1);
      re.lastIndex = j;
      const parts = [];
      let dd = 0, cur = '';
      for (const ch of body) { if (ch === '(') dd++; if (ch === ')') dd--; if (ch === ',' && !dd) { parts.push(cur); cur = ''; } else cur += ch; }
      parts.push(cur);
      const t = { t: m[1], cols: [], fk: [] }, pkNames = [];
      for (let p of parts) {
        p = p.trim();
        if (!p) continue;
        let mm;
        if ((mm = p.match(/^(?:CONSTRAINT\s+\S+\s+)?PRIMARY\s+KEY\s*\(([^)]*)\)/i))) pkNames.push(...mm[1].split(',').map((x) => x.trim().replace(/["`[\]]/g, '')));
        else if ((mm = p.match(new RegExp('^(?:CONSTRAINT\\s+\\S+\\s+)?FOREIGN\\s+KEY\\s*\\(([^)]*)\\)\\s*REFERENCES\\s+' + TEN + '\\s*(?:\\(([^)]*)\\))?', 'i')))) t.fk.push({ from: mm[1].trim().replace(/["`[\]]/g, ''), to: mm[2], col: (mm[3] || '').trim().replace(/["`[\]]/g, '') });
        else if (/^(CONSTRAINT|UNIQUE|CHECK|INDEX|KEY)\b/i.test(p)) continue;
        else if ((mm = p.match(new RegExp('^' + TEN + '(?:\\s+([A-Za-z]+(?:\\s*\\([^)]*\\))?))?')))) {
          t.cols.push({ n: mm[1], ty: (mm[2] || '').toUpperCase().replace(/\s+/g, ''), pk: /PRIMARY\s+KEY/i.test(p) });
          const rf = p.match(new RegExp('REFERENCES\\s+' + TEN + '\\s*(?:\\(([^)]*)\\))?', 'i'));
          if (rf) t.fk.push({ from: mm[1], to: rf[1], col: (rf[2] || '').trim().replace(/["`[\]]/g, '') });
        }
      }
      t.cols.forEach((c) => { if (pkNames.some((n) => n.toLowerCase() === c.n.toLowerCase())) c.pk = true; });
      tabs.push(t);
    }
    return tabs;
  }
  function renderQuanHe(o, w, h, out, errs) {
    const tabs = parseSchema(o.schema), fs = +o.fs || 16;
    if (!tabs.length) { errs.push('Chưa có bảng nào: viết lệnh CREATE TABLE Tên (cột kiểu, …);'); return; }
    const box = [];
    let x = 0, y = 0, rowH = 0;
    const perRow = Math.ceil(Math.sqrt(tabs.length));
    tabs.forEach((t, i) => {
      const bw = Math.max(tw(t.t, fs) * 1.1 + fs * 2, ...t.cols.map((c) => tw(c.n + '  ' + c.ty, fs) + fs * 2.2));
      const bh = fs * 2 + t.cols.length * fs * 1.5 + fs * 0.5;
      if (i && i % perRow === 0) { x = 0; y += rowH + fs * 3; rowH = 0; }
      box.push({ t, x, y, w: bw, h: bh });
      x += bw + fs * 5; rowH = Math.max(rowH, bh);
    });
    let W = Math.max(...box.map((b) => b.x + b.w)); const H = Math.max(...box.map((b) => b.y + b.h)), P = [];
    const colY = (b, n) => { const i = b.t.cols.findIndex((c) => c.n.toLowerCase() === String(n).toLowerCase()); return b.y + fs * 2 + (i < 0 ? 0 : i) * fs * 1.5 + fs * 0.75; };
    for (const b of box) {
      for (const f of b.t.fk) {
        const tb = box.find((q) => q.t.t.toLowerCase() === f.to.toLowerCase());
        if (!tb) continue;
        const pkc = tb.t.cols.find((c) => c.pk);
        const ay = colY(b, f.from), by = colY(tb, f.col || (pkc && pkc.n) || '');
        // hai bảng chồng lên nhau theo chiều dọc (hoặc tự tham chiếu): đi vòng bên phải; nằm cạnh nhau: gấp khúc ở giữa
        const doc = tb === b || (b.x < tb.x + tb.w && tb.x < b.x + b.w);
        let pts;
        if (doc) { const xr = Math.max(b.x + b.w, tb.x + tb.w) + fs * 1.5; W = Math.max(W, xr); pts = [[b.x + b.w, ay], [xr, ay], [xr, by], [tb.x + tb.w, by]]; }
        else { const right = tb.x > b.x, ax = right ? b.x + b.w : b.x, bx = right ? tb.x : tb.x + tb.w, mx = (ax + bx) / 2; pts = [[ax, ay], [mx, ay], [mx, by], [bx, by]]; }
        P.push(pl(pts, BLUE, 2));
        const dirA = pts[1][0] >= pts[0][0], dirB = pts[3][0] >= pts[2][0];
        P.push(tx(pts[0][0] + (dirA ? 4 : -4), ay - fs * 0.55, '∞', { fs: fs * 0.85, a: dirA ? 'start' : 'end', b: true, fill: BLUE }));
        P.push(tx(pts[3][0] + (dirB ? -4 : 4), by - fs * 0.55, '1', { fs: fs * 0.85, a: dirB ? 'end' : 'start', b: true, fill: BLUE }));
      }
    }
    for (const b of box) {
      P.push(rc(b.x, b.y, b.w, b.h, '#ffffff', INK, 1.6), rc(b.x + 0.8, b.y + 0.8, b.w - 1.6, fs * 1.8, '#e3f2fd'), ln(b.x, b.y + fs * 1.8, b.x + b.w, b.y + fs * 1.8, INK, 1.6));
      P.push(tx(b.x + b.w / 2, b.y + fs * 0.9, b.t.t, { fs, a: 'middle', b: true, fill: '#0d47a1' }));
      b.t.cols.forEach((c, i) => {
        const cy = b.y + fs * 2 + i * fs * 1.5 + fs * 0.75, isFk = b.t.fk.some((f) => f.from.toLowerCase() === c.n.toLowerCase());
        P.push(tx(b.x + fs * 0.6, cy, c.n, { fs, b: c.pk, i: isFk }));
        if (c.pk) P.push(ln(b.x + fs * 0.6, cy + fs * 0.55, b.x + fs * 0.6 + tw(c.n, fs) * 1.05, cy + fs * 0.55, INK, 1.2));
        P.push(tx(b.x + b.w - fs * 0.5, cy, c.ty, { fs: fs * 0.8, a: 'end', fill: '#888' }));
      });
    }
    const chu = 'Khoá chính: in đậm, gạch chân · khoá ngoài: in nghiêng · 1 — ∞: liên kết một – nhiều';
    P.push(tx(0, H + fs * 1.4, chu, { fs: fs * 0.8, i: true, fill: '#555' }));
    khung(out, Math.max(W + fs, twT(chu, fs * 0.8) + fs), H + fs * 2.5, w, h, [`<g transform="translate(${r1(fs / 2)},${r1(fs / 2)})">`, ...P, '</g>']);
  }

  // ======================= MẠNG MÁY TÍNH =======================
  // thiết bị: nét vẽ trong khung 100×100; 'L:' tô nhạt, 'F:' tô đặc, 'T:x:y:cỡ:chữ' ghi chữ
  const TB = {
    pc: ['Máy tính', ['M14 12H86V64H14Z', 'M42 64L38 80H62L58 64M28 84H72', 'L:M18 16H82V60H18Z']],
    laptop: ['Máy tính xách tay', ['M22 22H78V64H22Z', 'M10 70H90L84 80H16Z', 'L:M26 26H74V60H26Z']],
    server: ['Máy chủ', ['M28 8H72V92H28Z', 'M28 32H72M28 56H72', 'F:M62 20A3 3 0 1 0 56 20A3 3 0 1 0 62 20M62 44A3 3 0 1 0 56 44A3 3 0 1 0 62 44', 'M36 20H50M36 44H50']],
    netswitch: ['Bộ chuyển mạch (switch)', ['M8 38H92V62H8Z', 'M20 50H26M32 50H38M44 50H50M56 50H62', 'M70 46L80 46M76 42L80 46L76 50M80 54L70 54M74 50L70 54L74 58', 'T:50:76:12:SWITCH']],
    router: ['Bộ định tuyến (router)', ['M8 44H92V66H8Z', 'M30 44L26 22M70 44L74 22', 'F:M84 55A3 3 0 1 0 78 55A3 3 0 1 0 84 55', 'M18 55H40', 'T:50:82:12:ROUTER']],
    wifi: ['Điểm truy cập không dây', ['M50 82A4 4 0 1 0 50 74A4 4 0 1 0 50 82', 'M36 64Q50 50 64 64M26 54Q50 30 74 54M16 44Q50 10 84 44']],
    cloud: ['Internet', ['M28 74Q8 74 10 58Q12 44 28 46Q30 26 50 26Q68 26 72 42Q90 40 90 58Q90 74 72 74Z', 'T:50:58:13:Internet']],
    firewall: ['Tường lửa', ['M10 20H90V84H10Z', 'M10 36H90M10 52H90M10 68H90M36 20V36M64 20V36M24 36V52M50 36V52M76 36V52M36 52V68M64 52V68M24 68V84M50 68V84M76 68V84']],
    printer: ['Máy in', ['M28 10H72V34H28Z', 'M12 34H88V72H12Z', 'M28 60H72V90H28Z', 'M36 70H64M36 80H58']],
    phone: ['Điện thoại thông minh', ['M32 6H68Q74 6 74 12V88Q74 94 68 94H32Q26 94 26 88V12Q26 6 32 6Z', 'M32 16H68V80H32Z', 'M46 87H54']],
    hub: ['Hub', ['M14 40H86V60H14Z', 'F:M26 50A2.5 2.5 0 1 0 21 50A2.5 2.5 0 1 0 26 50M38 50A2.5 2.5 0 1 0 33 50A2.5 2.5 0 1 0 38 50M50 50A2.5 2.5 0 1 0 45 50A2.5 2.5 0 1 0 50 50', 'T:50:76:12:HUB']],
  };
  function icon(k, x, y, s) {
    const d = TB[k];
    if (!d) return '';
    const g = [`<g transform="translate(${r1(x - s / 2)},${r1(y - s / 2)}) scale(${r1(s / 100 * 1000) / 1000})">`];
    for (const p of d[1]) {
      if (p.startsWith('T:')) { const [, a, b, f, ...t] = p.split(':'); g.push(tx(+a, +b, t.join(':'), { fs: +f, a: 'middle', b: true, font: "Arial, Helvetica, sans-serif" })); }
      else if (p.startsWith('L:')) g.push(`<path d="${p.slice(2)}" fill="${BLUE}" fill-opacity="0.18"/>`);
      else if (p.startsWith('F:')) g.push(`<path d="${p.slice(2)}" fill="${INK}"/>`);
      else g.push(`<path d="${p}" fill="none" stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>`);
    }
    g.push('</g>');
    return g.join('');
  }
  const MANG_K = { sao: 'Mạng hình sao', vong: 'Mạng vòng (ring)', truc: 'Mạng đường trục (bus)', giadinh: 'Mạng gia đình, kết nối Internet', thietbi: 'Các thiết bị mạng' };
  function renderMang(o, w, h, out) {
    const s = 110, items = [], lines = [], kieu = o.kieu || 'sao';
    const add = (k, x, y) => { items.push([k, x, y]); return [x, y, 1]; }; // phần tử thứ ba: tâm một thiết bị
    const noi = (a, b, dash) => lines.push([a, b, dash]);
    if (kieu === 'sao') {
      const hh = add('netswitch', 0, 0);
      for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + i * Math.PI / 3; noi(hh, add(i === 5 ? 'printer' : 'pc', Math.cos(a) * 260, Math.sin(a) * 200)); }
    } else if (kieu === 'vong') {
      const P = [];
      for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + i * Math.PI / 3; P.push(add('pc', Math.cos(a) * 260, Math.sin(a) * 200)); }
      P.forEach((p, i) => noi(p, P[(i + 1) % 6]));
    } else if (kieu === 'truc') {
      const x0 = -420;
      noi([x0, 0], [x0 + 840, 0]);
      lines[0][3] = 5;
      for (let i = 0; i < 5; i++) { const x = x0 + 80 + i * 170, up = i % 2 === 0; add(i === 4 ? 'server' : 'pc', x, up ? -140 : 140); noi([x, 0], [x, up ? -140 + s / 2 - 6 : 140 - s / 2 + 6]); }
    } else if (kieu === 'giadinh') {
      const net = add('cloud', 0, -260), r = add('router', 0, -90), wf = add('wifi', 260, 40), sw = add('netswitch', -220, 40);
      noi(net, r); noi(r, wf); noi(r, sw); noi(sw, add('pc', -360, 220)); noi(sw, add('printer', -120, 220));
      for (const [k, dx] of [['laptop', 160], ['phone', 340]]) { const p = add(k, dx, 220); noi([wf[0], wf[1] + 40], [p[0], p[1] - 40], true); }
    } else {
      Object.keys(TB).forEach((k, i) => add(k, (i % 4) * 230, Math.floor(i / 4) * 210));
    }
    const nhan = o.nhan !== false || kieu === 'thietbi', P = [];
    const xs = items.map((t) => t[1]).concat(lines.flatMap((l) => [l[0][0], l[1][0]])), ys = items.map((t) => t[2]).concat(lines.flatMap((l) => [l[0][1], l[1][1]]));
    const x0 = Math.min(...xs) - s / 2 - 60, x1 = Math.max(...xs) + s / 2 + 60, y0 = Math.min(...ys) - s / 2 - 10, y1 = Math.max(...ys) + s / 2 + (nhan ? 40 : 10);
    // đường nối dừng ở mép thiết bị, không chạy xuyên qua hình
    for (const [a, b, dash, sw] of lines) {
      const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / d, uy = (b[1] - a[1]) / d, ra = a[2] ? s * 0.36 : 0, rb = b[2] ? s * 0.36 : 0;
      if (d > ra + rb) P.push(ln(a[0] + ux * ra, a[1] + uy * ra, b[0] - ux * rb, b[1] - uy * rb, BLUE, sw || 3, dash));
    }
    for (const [k, x, y] of items) {
      P.push(icon(k, x, y, s));
      if (nhan && k !== 'cloud') { const lw = tw(TB[k][0], 17) + 8; P.push(rc(x - lw / 2, y + s / 2 + 3, lw, 22, '#ffffff', null, 0, 4), tx(x, y + s / 2 + 14, TB[k][0], { fs: 17, a: 'middle' })); }
    }
    if (kieu !== 'thietbi') P.push(tx((x0 + x1) / 2, y1 + 18, MANG_K[kieu], { fs: 22, a: 'middle', b: true }));
    khung(out, x1 - x0, y1 - y0 + (kieu !== 'thietbi' ? 40 : 0), w, h, [`<g transform="translate(${r1(-x0)},${r1(-y0)})">`, ...P, '</g>']);
  }

  // ======================= ĐĂNG KÝ =======================
  const HEDEM_K = { chia: 'Thập phân → cơ số b (chia liên tiếp)', khai: 'Cơ số b → thập phân (khai triển)', nhom: 'Nhị phân → bát phân / thập lục phân (nhóm bit)', cong: 'Cộng hai số nhị phân', tru: 'Trừ hai số nhị phân' };
  const SHEET_MAU = 'STT | Họ và tên | Toán | Tin | Điểm TB | Xếp loại\n' +
    '1 | Nguyễn An | 8 | 9 | =ROUND((C2+D2*2)/3;1) | =IF(E2>=8;"Giỏi";IF(E2>=6,5;"Khá";"TB"))\n' +
    '2 | Trần Bình | 6,5 | 7 | =ROUND((C3+D3*2)/3;1) | =IF(E3>=8;"Giỏi";IF(E3>=6,5;"Khá";"TB"))\n' +
    '3 | Lê Chi | 9,5 | 10 | =ROUND((C4+D4*2)/3;1) | =IF(E4>=8;"Giỏi";IF(E4>=6,5;"Khá";"TB"))\n' +
    '4 | Phạm Dũng | 5 | 6 | =ROUND((C5+D5*2)/3;1) | =IF(E5>=8;"Giỏi";IF(E5>=6,5;"Khá";"TB"))\n' +
    '\n' +
    ' | Điểm TB cao nhất | | | =MAX(E2:E5)\n' +
    ' | Số bạn đạt Giỏi | | | =COUNTIF(F2:F5;"Giỏi")';
  const SCHEMA_MAU = 'CREATE TABLE Lop (MaLop TEXT PRIMARY KEY, TenLop TEXT, GVCN TEXT);\n' +
    'CREATE TABLE HocSinh (MaHS TEXT PRIMARY KEY, HoTen TEXT, NgaySinh DATE, MaLop TEXT REFERENCES Lop(MaLop));\n' +
    'CREATE TABLE MonHoc (MaMH TEXT PRIMARY KEY, TenMH TEXT);\n' +
    'CREATE TABLE Diem (MaHS TEXT REFERENCES HocSinh(MaHS), MaMH TEXT REFERENCES MonHoc(MaMH), Diem REAL, PRIMARY KEY (MaHS, MaMH));';
  const DO_THI = 'A B 4\nA C 2\nB C 1\nB D 5\nC D 8\nC E 10\nD E 2\nD F 6\nE F 3';
  const algoUse = (o, key) => {
    const k = o.kieu || 'bubble', f = algoFam(k);
    if (key === 'data') return f !== 'gr';
    if (key === 'target') return k === 'linear' || k === 'binary' || k === 'bst';
    if (key === 'ops') return k === 'stack' || k === 'queue' || k === 'llist';
    if (key === 'edges' || key === 'start') return f === 'gr';
    return true;
  };
  const buoc = (o, v) => { o.st = clamp(v, 0, algoSteps(o).length - 1); };
  // các hàm vẽ dùng chung cho phần Trí tuệ nhân tạo (src/tinhoc-ai.js)
  T._ve = { r1, esc, tx, rc, ln, pl, ci, muiTen, khung, tw, clamp, FONT, MONO, INK, RED, BLUE };

  // hình hệ đếm: chiều cao khung đi theo bề rộng (theo đúng tỉ lệ nội dung) nên khung luôn vừa hình
  T.tiLeHeDem = (o) => { const L = heDem(o); return (L.H + 10) / (L.W + 20); };

  T.dangKy({
    ve: { hedem: renderHeDem, chantri: renderChanTri, logic: renderLogic, bangtinh: renderBangTinh, thuattoan: renderThuatToan, quanhe: renderQuanHe, mang: renderMang },
    groups: [
      ['Hệ đếm và logic', 'tin', {
        heDemChia: ['Đổi thập phân sang nhị phân (chia liên tiếp)', { ve: 'hedem', kieu: 'chia', n: '25', b: 2, a2: '1011', b2: '0110', fs: 22, w: 340, h: 300 }],
        heDemKhai: ['Đổi nhị phân sang thập phân (khai triển)', { ve: 'hedem', kieu: 'khai', n: '1011', b: 2, a2: '1011', b2: '0110', fs: 22, w: 460, h: 110 }],
        heDemNhom: ['Đổi nhị phân sang thập lục phân (nhóm bit)', { ve: 'hedem', kieu: 'nhom', n: '11010110', b: 16, a2: '1011', b2: '0110', fs: 22, w: 460, h: 190 }],
        heDemCong: ['Cộng hai số nhị phân', { ve: 'hedem', kieu: 'cong', n: '25', b: 2, a2: '1011', b2: '0110', fs: 22, w: 420, h: 200 }],
        heDemTru: ['Trừ hai số nhị phân', { ve: 'hedem', kieu: 'tru', n: '25', b: 2, a2: '1100', b2: '0101', fs: 22, w: 420, h: 200 }],
        chanTri: ['Bảng chân trị của biểu thức logic', { ve: 'chantri', expr: '(A ∧ B) ∨ ¬C', inter: true, fs: 16, w: 420, h: 280 }],
        machLogic: ['Mạch cổng logic (AND, OR, NOT, XOR)', { ve: 'logic', expr: '(A ∧ B) ∨ ¬C', vals: 'A=1, B=1, C=0', live: true, w: 460, h: 260 }],
      }],
      ['Bảng tính (Excel)', 'tin', {
        bangTinh: ['Bảng tính có công thức (điểm trung bình, xếp loại)', { ve: 'bangtinh', data: SHEET_MAU, chon: 'E2', showF: false, fs: 16, w: 620, h: 260 }],
        bangTinhCT: ['Bảng tính hiện công thức', { ve: 'bangtinh', data: SHEET_MAU, chon: 'F2', showF: true, fs: 16, w: 720, h: 260 }],
      }],
      ['Thuật toán chạy từng bước', 'tin', {
        ttNoiBot: ['Sắp xếp nổi bọt', { ve: 'thuattoan', kieu: 'bubble', data: '29 10 14 37 13 5 22', target: '13', ops: '', edges: DO_THI, start: 'A', st: 0, w: 520, h: 290 }],
        ttChon: ['Sắp xếp chọn', { ve: 'thuattoan', kieu: 'selection', data: '29 10 14 37 13 5 22', target: '13', ops: '', edges: DO_THI, start: 'A', st: 0, w: 520, h: 290 }],
        ttChen: ['Sắp xếp chèn', { ve: 'thuattoan', kieu: 'insertion', data: '29 10 14 37 13 5 22', target: '13', ops: '', edges: DO_THI, start: 'A', st: 0, w: 520, h: 290 }],
        ttNhanh: ['Sắp xếp nhanh (Quick sort)', { ve: 'thuattoan', kieu: 'quick', data: '29 10 14 37 13 5 22', target: '13', ops: '', edges: DO_THI, start: 'A', st: 0, w: 520, h: 290 }],
        ttTuanTu: ['Tìm kiếm tuần tự', { ve: 'thuattoan', kieu: 'linear', data: '29 10 14 37 13 5 22', target: '13', ops: '', edges: DO_THI, start: 'A', st: 0, w: 520, h: 290 }],
        ttNhiPhan: ['Tìm kiếm nhị phân', { ve: 'thuattoan', kieu: 'binary', data: '29 10 14 37 13 5 22', target: '13', ops: '', edges: DO_THI, start: 'A', st: 0, w: 520, h: 290 }],
        ttNganXep: ['Ngăn xếp (stack)', { ve: 'thuattoan', kieu: 'stack', data: '', target: '', ops: 'push 5\npush 8\npush 3\npop\npush 7\npop\npop', edges: DO_THI, start: 'A', st: 0, w: 520, h: 250 }],
        ttHangDoi: ['Hàng đợi (queue)', { ve: 'thuattoan', kieu: 'queue', data: '', target: '', ops: 'enqueue 5\nenqueue 8\nenqueue 3\ndequeue\nenqueue 7\ndequeue', edges: DO_THI, start: 'A', st: 0, w: 520, h: 250 }],
        ttDanhSach: ['Danh sách liên kết', { ve: 'thuattoan', kieu: 'llist', data: '3 7 12', target: '', ops: 'insert 9 1\nfind 12\ndelete 7', edges: DO_THI, start: 'A', st: 0, w: 520, h: 250 }],
        ttCay: ['Cây nhị phân tìm kiếm', { ve: 'thuattoan', kieu: 'bst', data: '50 30 70 20 40 60 80', target: '60', ops: '', edges: DO_THI, start: 'A', st: 0, w: 520, h: 300 }],
        ttBFS: ['Đồ thị: duyệt theo chiều rộng (BFS)', { ve: 'thuattoan', kieu: 'bfs', data: '', target: '', ops: '', edges: DO_THI, start: 'A', st: 0, w: 520, h: 320 }],
        ttDFS: ['Đồ thị: duyệt theo chiều sâu (DFS)', { ve: 'thuattoan', kieu: 'dfs', data: '', target: '', ops: '', edges: DO_THI, start: 'A', st: 0, w: 520, h: 320 }],
        ttDijkstra: ['Đồ thị: đường đi ngắn nhất (Dijkstra)', { ve: 'thuattoan', kieu: 'dijkstra', data: '', target: '', ops: '', edges: DO_THI, start: 'A', st: 0, w: 520, h: 320 }],
      }],
      ['Cơ sở dữ liệu và mạng', 'tin', {
        quanHe: ['Sơ đồ quan hệ các bảng (khoá chính, khoá ngoài)', { ve: 'quanhe', schema: SCHEMA_MAU, fs: 16, w: 560, h: 330 }],
        mangSao: ['Mạng hình sao', { ve: 'mang', kieu: 'sao', nhan: true, w: 460, h: 380 }],
        mangVong: ['Mạng vòng (ring)', { ve: 'mang', kieu: 'vong', nhan: true, w: 460, h: 380 }],
        mangTruc: ['Mạng đường trục (bus)', { ve: 'mang', kieu: 'truc', nhan: true, w: 520, h: 300 }],
        mangNha: ['Mạng gia đình kết nối Internet', { ve: 'mang', kieu: 'giadinh', nhan: true, w: 460, h: 400 }],
        mangThietBi: ['Các thiết bị mạng (máy chủ, switch, router…)', { ve: 'mang', kieu: 'thietbi', nhan: true, w: 520, h: 330 }],
      }],
    ],
    fields: {
      hedem: [['kieu', 'Dạng bài', 'sel', HEDEM_K], ['n', 'Số cần đổi'], ['b', 'Cơ số b (2 – 16)', 'num'], ['a2', 'Số nhị phân thứ nhất'], ['b2', 'Số nhị phân thứ hai'], ['fs', 'Cỡ chữ', 'num']],
      chantri: [['expr', 'Biểu thức logic (∧ và, ∨ hoặc, ¬ phủ định, ⊕ XOR, → kéo theo, ↔ tương đương)'], ['inter', 'Hiện các cột trung gian', 'chk'], ['fs', 'Cỡ chữ', 'num']],
      logic: [['expr', 'Biểu thức logic (vd (A ∧ B) ∨ ¬C, hoặc A and not B)'], ['vals', 'Giá trị đầu vào (vd A=1, B=0, C=1)'], ['live', 'Tô đỏ dây có điện (giá trị 1)', 'chk']],
      bangtinh: [['data', 'Dữ liệu: mỗi dòng một hàng, các ô ngăn bằng dấu | (công thức bắt đầu bằng =)', 'area'], ['chon', 'Ô đang chọn (hiện nội dung ở thanh công thức, vd E2)'], ['showF', 'Hiện công thức thay cho kết quả', 'chk'], ['fs', 'Cỡ chữ', 'num']],
      thuattoan: [['kieu', 'Thuật toán', 'sel', ALGO_K], ['data', 'Dãy số (cách nhau bằng dấu cách, tối đa 16 số)'], ['target', 'Giá trị cần tìm'], ['ops', 'Các lệnh, mỗi dòng một lệnh', 'area'], ['edges', 'Các cạnh của đồ thị, mỗi dòng một cạnh', 'area'], ['start', 'Đỉnh xuất phát'], ['st', 'Bước đang xem (bắt đầu từ 0)', 'num']],
      quanhe: [['schema', 'Các lệnh CREATE TABLE (khoá chính PRIMARY KEY, khoá ngoài REFERENCES)', 'area'], ['fs', 'Cỡ chữ', 'num']],
      mang: [['kieu', 'Mô hình', 'sel', MANG_K], ['nhan', 'Ghi tên thiết bị', 'chk']],
    },
    help: {
      hedem: 'Đổi cơ số trình bày như trong SGK: chia liên tiếp (số dư đỏ, đọc từ dưới lên theo mũi tên), khai triển theo luỹ thừa của cơ số, nhóm 3 hoặc 4 bit; cộng, trừ nhị phân theo cột có ghi số nhớ / số mượn.',
      chantri: 'Viết biểu thức bằng ∧ ∨ ¬ ⊕ → ↔ hoặc các chữ and, or, not, xor (cũng nhận A·B, A+B, A\'). Tối đa 6 biến. Cột kết quả tô nền vàng, giá trị 1 màu đỏ.',
      logic: 'Mạch được vẽ tự động từ biểu thức. Đổi giá trị đầu vào bằng các nút bên dưới hoặc ô "Giá trị đầu vào"; dây đang có điện (1) tô màu đỏ.',
      bangtinh: 'Công thức như Excel: + − * / ^ &amp; so sánh, vùng A1:B5, địa chỉ tuyệt đối $A$1; các hàm SUM, AVERAGE, MAX, MIN, COUNT, COUNTA, COUNTIF, SUMIF, AVERAGEIF, IF, AND, OR, NOT, ROUND, ABS, SQRT, INT, MOD, LEN, UPPER, LOWER, CONCAT, RANK, VLOOKUP. Dùng dấu ; ngăn tham số thì dấu phẩy là dấu thập phân (như Excel tiếng Việt). Dán từ Excel (ô ngăn bằng Tab) cũng được.',
      thuattoan: 'Bấm ⏮ ◀ ▶ ⏭ bên dưới để xem từng bước (ô màu cam: đang so sánh, đỏ: đổi chỗ, xanh lá: tìm thấy / đã đúng chỗ). Ngăn xếp: push 5, pop, top. Hàng đợi: enqueue 5, dequeue. Danh sách liên kết: insert 9 1, delete 7, find 12. Đồ thị: mỗi dòng "A B 4" (trọng số 4), "A-B" (không trọng số), "A->B" (có hướng); đặt vị trí đỉnh "A (100, 50)".',
      quanhe: 'Viết các lệnh CREATE TABLE như SQL: khoá chính ghi PRIMARY KEY (hoặc PRIMARY KEY (cột1, cột2) ở cuối), khoá ngoài ghi REFERENCES Bảng(cột) hoặc FOREIGN KEY (cột) REFERENCES Bảng(cột). Đường nối 1 — ∞ tự vẽ giữa các bảng.',
      mang: 'Các mô hình mạng thường gặp trong SGK Tin học: hình sao, vòng, đường trục, mạng gia đình (Internet — router — Wi-Fi — switch), bảng các thiết bị mạng.',
    },
    use: {
      hedem: (o, key) => {
        const k = o.kieu || 'chia', hai = k === 'cong' || k === 'tru';
        if (key === 'n') return !hai;
        if (key === 'b') return k === 'chia' || k === 'khai' || k === 'nhom';
        if (key === 'a2' || key === 'b2') return hai;
        return true;
      },
      thuattoan: algoUse,
    },
    label: {
      hedem: (o, key, l) => {
        const k = o.kieu || 'chia';
        if (key === 'n') return k === 'chia' ? 'Số thập phân cần đổi' : k === 'nhom' ? 'Số nhị phân cần đổi' : 'Số cần đổi (viết ở cơ số b)';
        if (key === 'b' && k === 'nhom') return 'Đổi sang hệ (8 hoặc 16)';
        return l;
      },
      thuattoan: (o, key, l) => (key === 'st' ? 'Bước đang xem (0 – ' + (algoSteps(o).length - 1) + ')' : l),
    },
    nut: {
      thuattoan: (o) => [['⏮', 'Về bước đầu', () => buoc(o, 0)], ['◀', 'Bước trước', () => buoc(o, (+o.st || 0) - 1)], ['▶', 'Bước sau', () => buoc(o, (+o.st || 0) + 1)], ['⏭', 'Bước cuối', () => buoc(o, 1e9)]],
      logic: (o) => {
        let vs = [];
        try { vs = [...logicVars(logicParse(o.expr))].sort(); } catch (e) { /* biểu thức chưa đúng */ }
        const env = parseVals(o.vals);
        return vs.map((v) => [v + ' = ' + (env[v] ? 1 : 0), 'Đổi giá trị đầu vào ' + v, () => { env[v] = env[v] ? 0 : 1; o.vals = vs.map((x) => x + '=' + (env[x] ? 1 : 0)).join(', '); }]);
      },
    },
  });

  Object.assign(T, { heDem, toBase, fromBase, truthRows, logicParse, logicEval, sheetParse, shValue, shFmt, algoSteps, graphParse, parseSchema, ALGO_K, MANG_K });
})(typeof window !== 'undefined' ? window : globalThis);

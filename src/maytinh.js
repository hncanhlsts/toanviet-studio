// Máy tính khoa học và hướng dẫn bấm máy (Casio fx-880BTG): bộ tính, bộ giải phương trình, dãy phím, hình phím bấm.
// - tinh(biểuThức, {rad}): đọc biểu thức (+ − × ÷ ^ ! %, sin cos tan, ln log √, C(n,k) P(n,k), Ans, π, e), kết quả phân số chính xác khi có thể.
// - giaiPT(hệSố), giaiHe(ma trận): phương trình bậc 2, bậc 3, hệ 2 – 3 ẩn.
// - phim(biểuThức): dãy phím cần bấm trên fx-880BTG theo kiểu hiển thị tự nhiên (phân số, mũ, căn cần ▶ để thoát ô).
// - render(o, w, h): hình "Hướng dẫn bấm máy" (phím bấm, màn hình) cho Word / PowerPoint, cùng giao diện với các mô-đun hình khác.
// Phím đã đối chiếu với hình máy fx-880BTG: số, + − × ÷, ( ), Ans, sin cos tan, √, x², phân số, mũ, ×10ˣ, (−), SHIFT, AC, DEL, EXE, OK, HOME, mũi tên.
// Phím đánh dấu chua:true (log, ln, 10ˣ, eˣ, !, nCr, nPr, menu Equation…) lấy từ các bài hướng dẫn trên mạng, cần đối chiếu máy thật.
(function (root) {
  'use strict';

  // ---------- Số hữu tỉ chính xác (BigInt) ----------
  const big = (x) => BigInt(x);
  const gcd = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) { [a, b] = [b, a % b]; } return a; };
  const Q = (n, d) => { n = big(n); d = big(d === undefined ? 1 : d); if (d < 0n) { n = -n; d = -d; } const g = gcd(n, d) || 1n; return { q: true, n: n / g, d: d / g }; };
  const isQ = (v) => v && v.q === true;
  const num = (v) => (isQ(v) ? Number(v.n) / Number(v.d) : v);
  const fromFloat = (x) => {
    // số thực gần số hữu tỉ nhỏ (kết quả lượng giác 0,5; 1/3…) thì giữ phân số như máy Casio
    if (!isFinite(x)) return x;
    if (Number.isInteger(x) && Math.abs(x) < 1e15) return Q(Math.round(x), 1);
    for (let d = 2; d <= 12; d++) { const n = Math.round(x * d); if (Math.abs(x - n / d) < 1e-12 * Math.max(1, Math.abs(x))) return Q(n, d); }
    return x;
  };
  const add = (a, b) => (isQ(a) && isQ(b) ? Q(a.n * b.d + b.n * a.d, a.d * b.d) : num(a) + num(b));
  const sub = (a, b) => (isQ(a) && isQ(b) ? Q(a.n * b.d - b.n * a.d, a.d * b.d) : num(a) - num(b));
  const mul = (a, b) => (isQ(a) && isQ(b) ? Q(a.n * b.n, a.d * b.d) : num(a) * num(b));
  const div = (a, b) => { if (num(b) === 0) throw new Error('Math ERROR'); return isQ(a) && isQ(b) ? Q(a.n * b.d, a.d * b.n) : num(a) / num(b); };
  const pow = (a, b) => {
    if (isQ(a) && isQ(b) && b.d === 1n && b.n >= 0n && b.n <= 400n) return Q(a.n ** b.n, a.d ** b.n);
    if (isQ(a) && isQ(b) && b.d === 1n && b.n < 0n && b.n >= -400n) { if (a.n === 0n) throw new Error('Math ERROR'); return Q(a.d ** -b.n, a.n ** -b.n); }
    const r = Math.pow(num(a), num(b));
    if (!isFinite(r) || Number.isNaN(r)) throw new Error('Math ERROR');
    return r;
  };
  const fact = (v) => {
    const x = num(v);
    if (!Number.isInteger(x) || x < 0 || x > 69) throw new Error('Math ERROR');
    let r = 1n; for (let i = 2n; i <= big(x); i++) r *= i; return Q(r, 1);
  };
  const ncr = (n, k) => { n = num(n); k = num(k); if (!Number.isInteger(n) || !Number.isInteger(k) || k < 0 || n < k || n > 200) throw new Error('Math ERROR'); let r = 1n; for (let i = 0n; i < big(k); i++) r = r * (big(n) - i) / (i + 1n); return Q(r, 1); };
  const npr = (n, k) => { n = num(n); k = num(k); if (!Number.isInteger(n) || !Number.isInteger(k) || k < 0 || n < k || n > 200) throw new Error('Math ERROR'); let r = 1n; for (let i = 0n; i < big(k); i++) r *= (big(n) - i); return Q(r, 1); };

  // ---------- Đọc biểu thức → cây ----------
  const FN = { sin: 1, cos: 1, tan: 1, asin: 1, acos: 1, atan: 1, sqrt: 1, cbrt: 1, ln: 1, log: 1, abs: 1, exp: 1, C: 2, P: 2, gcd: 2, lcm: 2, Ran: 0 };
  const ALIAS = { arcsin: 'asin', arccos: 'acos', arctan: 'atan', 'sin⁻¹': 'asin', 'cos⁻¹': 'acos', 'tan⁻¹': 'atan', ncr: 'C', npr: 'P', nCr: 'C', nPr: 'P', lg: 'log' };

  function parse(src) {
    let s = String(src).replace(/−|–/g, '-').replace(/[×·⋅]/g, '*').replace(/÷|:/g, '/').replace(/√/g, 'sqrt').replace(/π/g, 'pi').replace(/\s+/g, '');
    // dấu phẩy: thập phân (3,5) hoặc ngăn cách đối số của C(n,k), P(n,k); dấu chấm phẩy luôn là ngăn cách đối số
    s = s.replace(/;/g, ',');
    if (!/(?:C|P|nCr|nPr|gcd|lcm)\(/.test(s)) s = s.replace(/,/g, '.');
    const T = [];
    for (let i = 0; i < s.length;) {
      const c = s[i];
      let m;
      if ((m = /^\d+(?:\.\d*)?|^\.\d+/.exec(s.slice(i)))) { T.push({ t: 'n', v: m[0] }); i += m[0].length; }
      else if ((m = /^(?:sin⁻¹|cos⁻¹|tan⁻¹|[A-Za-z]+)/.exec(s.slice(i)))) {
        let w = m[0];
        // "2pi", "xsin": tách các tên hàm quen thuộc ghép liền nhau
        const names = ['arcsin', 'arccos', 'arctan', 'sin⁻¹', 'cos⁻¹', 'tan⁻¹', 'sqrt', 'cbrt', 'sin', 'cos', 'tan', 'asin', 'acos', 'atan', 'log', 'ln', 'lg', 'abs', 'exp', 'pi', 'Ans', 'nCr', 'nPr', 'gcd', 'lcm', 'C', 'P', 'e', 'x'];
        let k = 0;
        while (k < w.length) {
          const h = names.find((nm) => w.startsWith(nm, k));
          if (!h) throw new Error('Syntax ERROR');
          T.push({ t: 'w', v: ALIAS[h] || h }); k += h.length;
        }
        i += w.length;
      } else if ('+-*/^!%(),'.includes(c)) { T.push({ t: c }); i++; }
      else throw new Error('Syntax ERROR');
    }
    let p = 0;
    const pk = () => T[p], nx = () => T[p++];
    const isStart = (t) => t && (t.t === 'n' || t.t === 'w' || t.t === '(');
    function expr() { let l = term(); while (pk() && (pk().t === '+' || pk().t === '-')) { const o = nx().t; l = { k: o === '+' ? 'add' : 'sub', a: l, b: term() }; } return l; }
    function term() {
      let l = unary();
      for (;;) {
        const t = pk();
        if (t && (t.t === '*' || t.t === '/')) { nx(); l = { k: t.t === '*' ? 'mul' : 'div', a: l, b: unary() }; }
        else if (isStart(t)) l = { k: 'mul', a: l, b: unary(), imp: true }; // nhân ngầm: 2π, 3(x+1)
        else break;
      }
      return l;
    }
    function unary() { const t = pk(); if (t && t.t === '-') { nx(); return { k: 'neg', a: unary() }; } if (t && t.t === '+') { nx(); return unary(); } return power(); }
    function power() { const b = post(); if (pk() && pk().t === '^') { nx(); return { k: 'pow', a: b, b: unary() }; } return b; }
    function post() { let a = atom(); while (pk() && (pk().t === '!' || pk().t === '%')) a = { k: nx().t === '!' ? 'fact' : 'pct', a }; return a; }
    function atom() {
      const t = nx();
      if (!t) throw new Error('Syntax ERROR');
      if (t.t === 'n') return { k: 'n', v: t.v };
      if (t.t === '(') { const e = expr(); if (!pk() || pk().t !== ')') { if (pk()) throw new Error('Syntax ERROR'); } else nx(); return { k: 'par', a: e }; }
      if (t.t === 'w') {
        const w = t.v;
        if (w === 'pi' || w === 'e' || w === 'Ans' || w === 'x') return { k: 'c', v: w };
        if (FN[w] === undefined) throw new Error('Syntax ERROR');
        if (FN[w] === 2) { if (!pk() || pk().t !== '(') throw new Error('Syntax ERROR'); nx(); const a = expr(); if (!pk() || pk().t !== ',') throw new Error('Syntax ERROR'); nx(); const b = expr(); if (pk() && pk().t === ')') nx(); return { k: 'f2', f: w, a, b }; }
        if (pk() && pk().t === '(') { nx(); const a = expr(); if (pk() && pk().t === ')') nx(); return { k: 'f', f: w, a }; }
        return { k: 'f', f: w, a: unary(), bare: true }; // sin 30, √2
      }
      throw new Error('Syntax ERROR');
    }
    const e = expr();
    if (p < T.length) throw new Error('Syntax ERROR');
    return e;
  }

  const ratFromStr = (v) => { const [i, f = ''] = v.split('.'); return Q(big(i + f || '0'), 10n ** big(f.length)); };
  function ev(n, ctx) {
    const toRad = (x) => (ctx.rad ? x : x * Math.PI / 180), fromRad = (x) => (ctx.rad ? x : x * 180 / Math.PI);
    switch (n.k) {
      case 'n': return ratFromStr(n.v);
      case 'c': if (n.v === 'x') { if (ctx.x === undefined) throw new Error('Syntax ERROR'); return ctx.x; } return n.v === 'pi' ? Math.PI : n.v === 'e' ? Math.E : (ctx.ans === undefined ? Q(0, 1) : ctx.ans);
      case 'par': return ev(n.a, ctx);
      case 'neg': { const a = ev(n.a, ctx); return isQ(a) ? Q(-a.n, a.d) : -a; }
      case 'add': return add(ev(n.a, ctx), ev(n.b, ctx));
      case 'sub': return sub(ev(n.a, ctx), ev(n.b, ctx));
      case 'mul': return mul(ev(n.a, ctx), ev(n.b, ctx));
      case 'div': return div(ev(n.a, ctx), ev(n.b, ctx));
      case 'pow': return pow(ev(n.a, ctx), ev(n.b, ctx));
      case 'fact': return fact(ev(n.a, ctx));
      case 'pct': return div(ev(n.a, ctx), Q(100, 1));
      case 'f2': {
        const a = ev(n.a, ctx), b = ev(n.b, ctx);
        if (n.f === 'gcd' || n.f === 'lcm') {
          const x = num(a), y = num(b);
          if (!Number.isInteger(x) || !Number.isInteger(y) || x <= 0 || y <= 0) throw new Error('Math ERROR');
          let p = BigInt(x), q = BigInt(y);
          while (q) { [p, q] = [q, p % q]; }
          return n.f === 'gcd' ? Q(Number(p), 1) : Q(Number(BigInt(x) / p * BigInt(y)), 1);
        }
        return n.f === 'C' ? ncr(a, b) : npr(a, b);
      }
      case 'f': {
        const v = ev(n.a, ctx), x = num(v);
        let r;
        switch (n.f) {
          case 'sin': r = Math.sin(toRad(x)); break;
          case 'cos': r = Math.cos(toRad(x)); break;
          case 'tan': { const t = toRad(x); if (Math.abs(Math.cos(t)) < 1e-14) throw new Error('Math ERROR'); r = Math.tan(t); break; }
          case 'asin': if (Math.abs(x) > 1) throw new Error('Math ERROR'); r = fromRad(Math.asin(x)); break;
          case 'acos': if (Math.abs(x) > 1) throw new Error('Math ERROR'); r = fromRad(Math.acos(x)); break;
          case 'atan': r = fromRad(Math.atan(x)); break;
          case 'sqrt': {
            if (x < 0) throw new Error('Math ERROR');
            if (isQ(v)) { const a = Math.round(Math.sqrt(Number(v.n))), b = Math.round(Math.sqrt(Number(v.d))); if (BigInt(a) ** 2n === v.n && BigInt(b) ** 2n === v.d) return Q(a, b); }
            r = Math.sqrt(x); break;
          }
          case 'cbrt': r = Math.cbrt(x); break;
          case 'ln': if (x <= 0) throw new Error('Math ERROR'); r = Math.log(x); break;
          case 'log': if (x <= 0) throw new Error('Math ERROR'); r = Math.log10(x); if (isQ(v) && Math.abs(r - Math.round(r)) < 1e-12) return Q(Math.round(r), 1); break;
          case 'abs': return isQ(v) ? Q(v.n < 0n ? -v.n : v.n, v.d) : Math.abs(v);
          case 'exp': r = Math.exp(x); break;
          default: throw new Error('Syntax ERROR');
        }
        if (!isFinite(r) || Number.isNaN(r)) throw new Error('Math ERROR');
        return /^(sin|cos|tan|asin|acos|atan)$/.test(n.f) ? fromFloat(r) : r;
      }
      default: throw new Error('Syntax ERROR');
    }
  }

  const dec = (x) => {
    if (x === 0) return '0';
    let s = Math.abs(x) >= 1e10 || Math.abs(x) < 1e-9 ? x.toExponential(9) : String(Number(x.toPrecision(10)));
    if (/e/.test(s)) { const [m, e] = s.split('e'); s = String(Number(m)) + '×10^' + Number(e); }
    return s;
  };
  function tinh(src, opts) {
    opts = opts || {};
    try {
      const tree = parse(src);
      const v = ev(tree, { rad: !!opts.rad, ans: opts.ans, x: opts.x });
      const value = num(v);
      const r = { ok: true, value, tree };
      if (isQ(v)) { r.exact = v; r.frac = v.d === 1n ? String(v.n) : String(v.n) + '/' + String(v.d); r.dec = dec(value); }
      else { r.dec = dec(value); r.frac = null; }
      if (isQ(v) && v.d !== 1n) r.text = r.frac; else r.text = r.dec;
      return r;
    } catch (e) { return { ok: false, error: /ERROR/.test(e.message) ? e.message : 'Syntax ERROR' }; }
  }

  // ---------- Phương trình, hệ phương trình ----------
  const near = (x) => { const r = fromFloat(Math.abs(x) < 1e-12 ? 0 : x); return r; };
  const show = (x) => { const v = near(x); return isQ(v) ? (v.d === 1n ? String(v.n) : String(v.n) + '/' + String(v.d)) : dec(x); };
  const cshow = (re, im) => (Math.abs(im) < 1e-10 ? show(re) : (Math.abs(re) < 1e-10 ? '' : show(re) + (im > 0 ? ' + ' : ' − ')) + (Math.abs(im) === 1 ? '' : dec(Math.abs(im))) + 'i');
  function giaiPT(c) {
    c = c.map(Number);
    if (c.length === 3) {
      const [a, b, d] = c;
      if (a === 0) return { ok: false, error: 'Math ERROR' };
      const D = b * b - 4 * a * d;
      if (D >= 0) { const s = Math.sqrt(D); return { ok: true, delta: D, nghiem: [(-b + s) / (2 * a), (-b - s) / (2 * a)].map((x) => ({ re: x, im: 0, s: show(x) })) }; }
      const s = Math.sqrt(-D) / (2 * a), re = -b / (2 * a);
      return { ok: true, delta: D, nghiem: [{ re, im: s, s: cshow(re, s) }, { re, im: -s, s: cshow(re, -s) }] };
    }
    if (c.length === 4) {
      let [a, b, cc, d] = c;
      if (a === 0) return { ok: false, error: 'Math ERROR' };
      b /= a; cc /= a; d /= a;
      // Durand–Kerner trên số phức
      let z = [0, 1, 2].map((k) => ({ re: Math.cos(2 * Math.PI * k / 3 + 0.4) * 2, im: Math.sin(2 * Math.PI * k / 3 + 0.4) * 2 }));
      const cm = (p, q) => ({ re: p.re * q.re - p.im * q.im, im: p.re * q.im + p.im * q.re });
      const cd = (p, q) => { const t = q.re * q.re + q.im * q.im; return { re: (p.re * q.re + p.im * q.im) / t, im: (p.im * q.re - p.re * q.im) / t }; };
      const f = (x) => { const x2 = cm(x, x), x3 = cm(x2, x); return { re: x3.re + b * x2.re + cc * x.re + d, im: x3.im + b * x2.im + cc * x.im }; };
      for (let it = 0; it < 500; it++) {
        z = z.map((zi, i) => { let den = { re: 1, im: 0 }; z.forEach((zj, j) => { if (j !== i) den = cm(den, { re: zi.re - zj.re, im: zi.im - zj.im }); }); const q = cd(f(zi), den); return { re: zi.re - q.re, im: zi.im - q.im }; });
      }
      z = z.map((p) => ({ re: Math.abs(p.re) < 1e-9 ? 0 : p.re, im: Math.abs(p.im) < 1e-9 ? 0 : p.im })).sort((p, q) => (q.im === 0) - (p.im === 0) || q.re - p.re);
      return { ok: true, nghiem: z.map((p) => ({ re: p.re, im: p.im, s: cshow(p.re, p.im) })) };
    }
    return { ok: false, error: 'Syntax ERROR' };
  }
  function giaiHe(m) { // m: n hàng, n+1 cột (a1 b1 [c1] d1 …)
    const n = m.length, A = m.map((r) => r.map(Number));
    for (let i = 0; i < n; i++) {
      let p = i; for (let r = i + 1; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[p][i])) p = r;
      if (Math.abs(A[p][i]) < 1e-12) return { ok: false, error: 'Math ERROR (hệ vô nghiệm hoặc vô số nghiệm)' };
      [A[i], A[p]] = [A[p], A[i]];
      for (let r = 0; r < n; r++) if (r !== i) { const k = A[r][i] / A[i][i]; for (let c = i; c <= n; c++) A[r][c] -= k * A[i][c]; }
    }
    const names = ['x', 'y', 'z'];
    return { ok: true, nghiem: A.map((r, i) => { const x = r[n] / r[i]; return { ten: names[i], re: x, s: show(x) }; }) };
  }

  // ---------- Dãy phím trên fx-880BTG ----------
  // Mỗi phím: {l: nhãn trên phím, t: loại (num|op|fn|shift|ctl|nav), s: nhãn vàng (SHIFT), sh: cần SHIFT, chua: chưa đối chiếu tài liệu Casio}
  const K = (l, t, extra) => Object.assign({ l, t }, extra || {});
  const KEY = {
    '(': K('(', 'fn'), ')': K(')', 'fn'), '+': K('+', 'op'), '-': K('−', 'op'), '*': K('×', 'op'), '/': K('÷', 'op'),
    '.': K('.', 'num'), 'x²': K('x²', 'fn'), pow: K('x■', 'fn'), sqrt: K('√■', 'fn'), frac: K('■/■', 'fn'),
    sin: K('sin', 'fn'), cos: K('cos', 'fn'), tan: K('tan', 'fn'), Ans: K('Ans', 'fn'), AC: K('AC', 'ctl'), DEL: K('DEL', 'ctl'), EXE: K('EXE', 'ctl'),
    OK: K('OK', 'ctl'), HOME: K('HOME', 'ctl'), SHIFT: K('SHIFT', 'shift'), RIGHT: K('▶', 'nav'), LEFT: K('◀', 'nav'), DOWN: K('▼', 'nav'), UP: K('▲', 'nav'),
    EXP10: K('×10ˣ', 'fn'), CATALOG: K('CATALOG', 'ctl'), x: K('x', 'fn'), TOOLS: K('TOOLS', 'ctl'), FX: K('f(x)', 'ctl'), BACK: K('⮌', 'ctl'),
    // chữ vàng (SHIFT + phím), đối chiếu tài liệu hướng dẫn fx-880BTG của Casio
    neg: K('−', 'op', { s: '(−)', sh: true }),
    asin: K('sin', 'fn', { s: 'sin⁻¹', sh: true }), acos: K('cos', 'fn', { s: 'cos⁻¹', sh: true }), atan: K('tan', 'fn', { s: 'tan⁻¹', sh: true }),
    ln: K('log■', 'fn', { s: 'ln', sh: true }), log: K('x²', 'fn', { s: 'log', sh: true }), pi: K('7', 'num', { s: 'π', sh: true }), e: K('8', 'num', { s: 'e', sh: true }),
  };
  for (let d = 0; d <= 9; d++) KEY[d] = K(String(d), 'num');
  const kk = (name) => Object.assign({}, KEY[name]);
  // phím có chữ vàng: thêm SHIFT trước
  const withShift = (k) => (k.sh ? [kk('SHIFT'), Object.assign({}, k, { sh: false, vang: k.s })] : [k]);

  function phimCay(n, out, par) {
    const P = (x) => { out.push(kk('(')); x(); out.push(kk(')')); };
    const prec = (t) => ({ add: 1, sub: 1, mul: 2, div: 2, neg: 3, pow: 4, fact: 5, pct: 5 }[t.k] || 6);
    switch (n.k) {
      case 'n': for (const ch of n.v) out.push(kk(ch)); break;
      case 'c': if (n.v === 'Ans') out.push(kk('Ans')); else withShift(kk(n.v)).forEach((x) => out.push(x)); break;
      case 'par': P(() => phimCay(n.a, out)); break;
      case 'neg': withShift(kk('neg')).forEach((x) => out.push(x)); phimCay(n.a, out); break;
      case 'add': phimCay(n.a, out); out.push(kk('+')); phimCay(n.b, out); break;
      case 'sub': phimCay(n.a, out); out.push(kk('-')); if (prec(n.b) <= 1) P(() => phimCay(n.b, out)); else phimCay(n.b, out); break;
      case 'mul': { const w = (x) => { if (prec(x) < 2) P(() => phimCay(x, out)); else phimCay(x, out); }; w(n.a); if (!n.imp || n.b.k === 'n') out.push(kk('*')); w(n.b); break; }
      case 'div': phimCay({ k: 'frac', a: n.a, b: n.b }, out); break;
      case 'frac': out.push(kk('frac')); phimCay(n.a, out); out.push(kk('RIGHT')); phimCay(n.b, out); out.push(kk('RIGHT')); break;
      case 'pow': {
        if (prec(n.a) < 6 && n.a.k !== 'par') P(() => phimCay(n.a, out)); else phimCay(n.a, out);
        if (n.b.k === 'n' && n.b.v === '2') out.push(kk('x²'));
        else { out.push(kk('pow')); phimCay(n.b, out); out.push(kk('RIGHT')); }
        break;
      }
      // bản PLUS (hdsd880plus.bitexedu.com): n! = SHIFT CATALOG 0, % = SHIFT ÷, Abs = SHIFT ×; bản thường: qua CATALOG
      case 'fact': phimCay(n.a, out); if (MAY === 'plus') out.push(kk('SHIFT'), kk('CATALOG'), kk('0')); else out.push(Object.assign(kk('CATALOG'), { ghi: 'Probability ▸ Factorial(!)' })); break;
      case 'pct': phimCay(n.a, out); if (MAY === 'plus') out.push(kk('SHIFT'), Object.assign(kk('/'), { vang: '%' })); else out.push(Object.assign(kk('CATALOG'), { ghi: 'Probability ▸ %' })); break;
      case 'f': {
        if (n.f === 'sqrt') { out.push(kk('sqrt')); phimCay(n.a, out); out.push(kk('RIGHT')); break; }
        if (n.f === 'abs' && MAY === 'plus') { out.push(kk('SHIFT'), Object.assign(kk('*'), { vang: 'Abs' })); phimCay(n.a, out); out.push(kk('RIGHT')); break; }
        if (n.f === 'abs' || n.f === 'cbrt' || n.f === 'exp') { out.push(Object.assign(kk('CATALOG'), { chua: true, ghi: n.f === 'abs' ? 'Abs' : n.f === 'cbrt' ? '³√' : 'e^' })); phimCay(n.a, out); out.push(kk('RIGHT')); break; }
        if (n.f === 'log') { withShift(kk('log')).forEach((x) => out.push(x)); phimCay(n.a, out); out.push(kk(')')); break; }
        withShift(kk(n.f)).forEach((x) => out.push(x)); phimCay(n.a, out); out.push(kk(')')); break;
      }
      case 'f2':
        if (n.f === 'gcd' || n.f === 'lcm') {
          // bản PLUS (bài "Tìm ước chung lớn nhất và bội chung nhỏ nhất"): GCD( = SHIFT CATALOG . ; LCM( = CATALOG 3 2 ; dấu phẩy = SHIFT )
          if (n.f === 'gcd') out.push(kk('SHIFT'), kk('CATALOG'), kk('.')); else out.push(kk('CATALOG'), kk('3'), kk('2'));
          phimCay(n.a, out); out.push(kk('SHIFT'), Object.assign(kk(')'), { vang: ',' })); phimCay(n.b, out); break;
        }
        phimCay(n.a, out);
        if (MAY === 'plus') out.push(kk('CATALOG'), kk('2'), kk(n.f === 'C' ? '4' : '3'));
        else out.push(Object.assign(kk('CATALOG'), { ghi: n.f === 'C' ? 'Probability ▸ Combination(C)' : 'Probability ▸ Permutation(P)' }));
        phimCay(n.b, out); break;
      default: break;
    }
  }
  let MAY = 'plus';
  function phim(src, may) {
    const tree = parse(src), out = [];
    MAY = may === 'thuong' ? 'thuong' : 'plus';
    phimCay(tree, out);
    MAY = 'plus';
    // Casio: ngoặc đóng và ▶ ngay trước EXE có thể bỏ qua
    while (out.length && (out[out.length - 1].l === ')' || out[out.length - 1].l === '▶')) out.pop();
    out.push(kk('EXE'));
    return out;
  }
  // Các bước bấm bằng lời cho từng dạng bài; mỗi bước: {k: [phím], ghi: lời}
  const HEADS = { tinh: 'Tính giá trị biểu thức', pt2: 'Giải phương trình bậc hai', pt3: 'Giải phương trình bậc ba', he2: 'Giải hệ hai phương trình bậc nhất hai ẩn', he3: 'Giải hệ ba phương trình bậc nhất ba ẩn', solver: 'Giải phương trình bất kì (SOLVER)', bpt2: 'Giải bất phương trình bậc hai', thongke: 'Thống kê một biến (Statistics)', vec: 'Tính toán véc-tơ (Vector)', bang: 'Lập bảng giá trị của hàm số (Table)', doi: 'Đổi dạng số: phân số, hỗn số, số thập phân tuần hoàn', euclid: 'Tìm ƯCLN bằng thuật toán Euclid trên bảng tính', nto: 'Phân tích ra thừa số nguyên tố (Prime Factor)', chiadu: 'Phép chia có dư: thương và số dư (÷R)', tyle: 'Giải tỉ lệ thức bằng ứng dụng Ratio', matran: 'Tính toán ma trận (Matrix)', daoham: 'Đạo hàm tại một điểm và tiếp tuyến', tichphan: 'Tích phân xác định', tong: 'Tổng Σ của dãy số', ghepnhom: 'Số liệu ghép nhóm (Grouped Data)', xsdl: 'Xác suất của hai biến cố độc lập (nhân)', xstp: 'Xác suất toàn phần (Total prob.)', bangtinh: 'Dãy số trên bảng tính: Fibonacci, cấp số cộng, cấp số nhân', gioihan: 'Dự đoán giới hạn bằng bảng giá trị (Table)', luonggiac: 'Giá trị lượng giác, hàm ngược, góc độ phút giây', sophuc: 'Tính toán số phức (Complex)', coso: 'Tính toán cơ số n (Base-N)', tamgiac: 'Giải tam giác (MathExplorer)', tgdeu: 'Tam giác đều: chiều cao và diện tích', cungtron: 'Độ dài cung tròn, diện tích hình quạt (Sector)', khoangcach: 'Khoảng cách giữa hai điểm (Distance)', xucxac: 'Mô phỏng tung xúc xắc, đồng xu (Math Box)' };
  const MENU = { pt2: ['Polynomial', 'bậc 2', 'Chọn Polynomial', 'Chọn ax²+bx+c'], pt3: ['Polynomial', 'bậc 3', 'Chọn Polynomial', 'Chọn ax³+bx²+cx+d'], he2: ['Simul Equation', '2 ẩn', 'Chọn Simul Equation', 'Chọn 2 Unknowns'], he3: ['Simul Equation', '3 ẩn', 'Chọn Simul Equation', 'Chọn 3 Unknowns'], solver: ['Solver', '', 'Chọn Solver'] };
  // ---------- Thống kê, vectơ, bảng giá trị, đổi dạng số, Euclid trên bảng tính ----------
  // Nguồn: Hướng dẫn sử dụng fx-880BTG PLUS (Casio, 4/2026) và mục "Học tập theo lớp" của hdsd880plus.bitexedu.com.
  const LOAI2 = ['thongke', 'vec', 'bang', 'doi', 'euclid', 'nto', 'chiadu', 'tyle', 'matran', 'daoham', 'tichphan', 'tong', 'ghepnhom', 'xsdl', 'xstp', 'bangtinh', 'gioihan', 'luonggiac', 'sophuc', 'coso', 'tamgiac', 'tgdeu', 'cungtron', 'khoangcach', 'xucxac'];
  const kp = (l, t, extra) => Object.assign({ l, t: t || 'ctl' }, extra || {});
  const so = (n) => String(n).split('').map((ch) => kk(ch)).filter((k) => k && k.l);
  const nhapSo = (v) => { const ks = []; for (const ch of String(v)) { if (ch === '-') ks.push(Object.assign(kk('neg'), { vang: '(−)', sh: false })); else if (/[0-9.]/.test(ch)) ks.push(kk(ch)); else if (ch === ',') ks.push(kk('.')); } return ks; };
  const nhapNeg = (v) => { const ks = []; nhapSo(v).forEach((x) => { if (x.vang) ks.push(kk('SHIFT')); ks.push(x); }); return ks; };
  const parseDL = (s) => {
    const xs = [], fs = []; let coFreq = false;
    String(s || '').split(/[\s;]+/).filter(Boolean).forEach((t) => {
      const [a, b] = t.split(':'), x = Number(String(a).replace(',', '.'));
      if (!Number.isFinite(x)) return;
      xs.push(x); if (b !== undefined) coFreq = true;
      fs.push(b === undefined ? 1 : Math.max(1, Math.round(Number(b)) || 1));
    });
    return { xs, fs, coFreq };
  };
  // kết quả 1-Var Results như máy Casio: tứ phân vị = trung vị của nửa dưới / nửa trên (bỏ số ở giữa khi n lẻ)
  function thongKe(xs, fs) {
    const n = fs.reduce((a, b) => a + b, 0);
    if (!xs.length || n < 1) return { ok: false, error: 'Syntax ERROR' };
    const flat = [];
    xs.map((x, i) => [x, fs[i]]).sort((a, b) => a[0] - b[0]).forEach(([x, f]) => { for (let i = 0; i < f; i++) flat.push(x); });
    const sum = flat.reduce((a, b) => a + b, 0), sum2 = flat.reduce((a, b) => a + b * b, 0), mean = sum / n;
    const med = (a) => { const m = a.length; return m % 2 ? a[(m - 1) / 2] : (a[m / 2 - 1] + a[m / 2]) / 2; };
    const half = Math.floor(n / 2), lo = flat.slice(0, half), hi = flat.slice(n - half);
    const vp = sum2 / n - mean * mean, vs = n > 1 ? (sum2 - n * mean * mean) / (n - 1) : NaN;
    return { ok: true, n, mean, sum, sum2, vp, sdp: Math.sqrt(Math.max(vp, 0)), vs, sds: Math.sqrt(vs), min: flat[0], max: flat[n - 1], med: med(flat), q1: lo.length ? med(lo) : flat[0], q3: hi.length ? med(hi) : flat[n - 1] };
  }
  const parseVec = (s) => String(s || '').split(/[\s;]+/).filter(Boolean).map((t) => Number(t.replace(',', '.'))).filter(Number.isFinite);
  const fmtVec = (v) => '(' + v.map(show).join('; ') + ')';
  function vecKq(o) {
    const A = parseVec(o.va), B = parseVec(o.vb), C = parseVec(o.vc), V = [A, B, C], T = ['A', 'B', 'C'], phep = o.phep || 'tong';
    const dim = (v) => v.length === 2 || v.length === 3;
    const dot = (p, q) => p.reduce((s, x, i) => s + x * q[i], 0), len = (p) => Math.sqrt(dot(p, p));
    if (phep === 'tong') {
      const hs = parseVec(o.hs || '1 1').slice(0, 3);
      const used = hs.map((k, i) => (k !== 0 && V[i] && V[i].length ? i : -1)).filter((i) => i >= 0);
      if (!used.length || !used.every((i) => dim(V[i]) && V[i].length === V[used[0]].length)) return { loi: 'Dimension ERROR', dong: [{ l: 'Dimension ERROR', r: true }] };
      const res = V[used[0]].map((_, j) => used.reduce((s, i) => s + hs[i] * V[i][j], 0));
      const bt = used.map((i, k) => (hs[i] < 0 ? '−' : (k ? '+' : '')) + (Math.abs(hs[i]) === 1 ? '' : Math.abs(hs[i])) + 'Vct' + T[i]).join(' ');
      return { dong: used.map((i) => ({ l: 'Vct' + T[i] + ' = ' + fmtVec(V[i]), r: false })).concat([{ l: bt, r: false }, { l: fmtVec(res), r: true }]) };
    }
    if (!dim(A) || (phep !== 'dai' && (!dim(B) || A.length !== B.length))) return { loi: 'Dimension ERROR', dong: [{ l: 'Dimension ERROR', r: true }] };
    const dd = [{ l: 'VctA = ' + fmtVec(A), r: false }].concat(phep === 'dai' ? [] : [{ l: 'VctB = ' + fmtVec(B), r: false }]);
    if (phep === 'dot') return { dong: dd.concat([{ l: 'VctA·VctB', r: false }, { l: show(dot(A, B)), r: true }]) };
    if (phep === 'cross') {
      if (A.length !== 3) return { loi: 'Dimension ERROR', dong: [{ l: 'Dimension ERROR (tích có hướng cần véc-tơ 3 chiều)', r: true }] };
      const r = [A[1] * B[2] - A[2] * B[1], A[2] * B[0] - A[0] * B[2], A[0] * B[1] - A[1] * B[0]];
      return { dong: dd.concat([{ l: 'VctA×VctB', r: false }, { l: fmtVec(r), r: true }]) };
    }
    if (phep === 'goc') {
      const c = dot(A, B) / (len(A) * len(B));
      if (!Number.isFinite(c) || Math.abs(c) > 1 + 1e-12) return { loi: 'Math ERROR', dong: [{ l: 'Math ERROR', r: true }] };
      return { dong: dd.concat([{ l: 'Angle(VctA,VctB)', r: false }, { l: dec(Math.acos(Math.max(-1, Math.min(1, c))) * 180 / Math.PI) + '°', r: true }]) };
    }
    const s = dot(A, A), r = Math.sqrt(s);
    return { dong: dd.concat([{ l: 'Abs(VctA)', r: false }, { l: Number.isInteger(r) ? String(r) : '√' + show(s), r: true }]), dec: Number.isInteger(r) ? null : dec(r) };
  }
  // trung bình phân số tuần hoàn: "0,(36)" "1,2(3)" → phân số
  function tuanHoan(s) {
    const m = /^(\d+)(?:[.,](\d*))?\((\d+)\)$/.exec(String(s).replace(/\s+/g, ''));
    if (!m) return null;
    const ip = m[1], nr = m[2] || '', rp = m[3];
    const num = BigInt(ip + nr + rp) - BigInt(ip + nr), den = (10n ** BigInt(rp.length) - 1n) * 10n ** BigInt(nr.length);
    return Q(num, den);
  }
  function doiKq(o) {
    const dang = o.dang || 'hon';
    if (dang === 'tuanhoan') {
      const v = tuanHoan(o.so || '0,(36)');
      if (!v) return { loi: 'Syntax ERROR', dong: [{ l: 'Syntax ERROR', r: true }] };
      return { dong: [{ l: String(o.so), r: false }, { l: v.d === 1n ? String(v.n) : v.n + '/' + v.d, r: true }] };
    }
    if (dang === 'nhap') {
      const m = /^(-?\d+)\s+(\d+)\s*\/\s*(\d+)$/.exec(String(o.so || '8 3/7').trim());
      if (!m || Number(m[3]) === 0) return { loi: 'Syntax ERROR', dong: [{ l: 'Syntax ERROR', r: true }] };
      const w = Number(m[1]), n = Number(m[2]), d = Number(m[3]), neg = m[1].startsWith('-'), t = (Math.abs(w) * d + n) * (neg ? -1 : 1);
      const v = Q(t, d);
      return { dong: [{ l: w + ' ' + n + '/' + d, r: false }, { l: v.d === 1n ? String(v.n) : v.n + '/' + v.d, r: true }], dec: dec(t / d) };
    }
    const m = /^(-?\d+)\s*\/\s*(\d+)$/.exec(String(o.so || '29/8').trim());
    if (!m || Number(m[2]) === 0) return { loi: 'Syntax ERROR', dong: [{ l: 'Syntax ERROR', r: true }] };
    const t = Number(m[1]), d = Number(m[2]), q = Math.trunc(t / d), r = Math.abs(t % d);
    const g = gcd(BigInt(r), BigInt(d)) || 1n, rr = Number(BigInt(r) / g), dd = Number(BigInt(d) / g);
    return { dong: [{ l: t + '/' + d, r: false }, { l: r === 0 ? String(q) : q + ' ' + rr + '/' + dd, r: true }], dec: dec(t / d) };
  }
  function euclidDay(a, b) {
    const col = [a, b];
    while (col.length < 12 && col[col.length - 1] !== 0) col.push(col[col.length - 2] % col[col.length - 1]);
    return col;
  }
  // ---------- Ma trận (ứng dụng Matrix, tối đa 4×4), số hữu tỉ chính xác ----------
  const parseMat = (s) => String(s || '').split(/[;|]/).map((r) => r.trim()).filter(Boolean).map((r) => r.split(/\s+/).map((x) => { const v = x.split('/'); return Q(BigInt(Math.round(Number(v[0]))), v[1] ? BigInt(Math.round(Number(v[1]))) : 1n); }));
  const qs = (v) => (v.d === 1n ? String(v.n) : v.n + '/' + v.d);
  const qa = (p, q) => Q(p.n * q.d + q.n * p.d, p.d * q.d), qm = (p, q) => Q(p.n * q.n, p.d * q.d), qn = (p) => Q(-p.n, p.d), qv = (p, q) => Q(p.n * q.d, p.d * q.n);
  const fmtMat = (M) => M.map((r) => '[' + r.map(qs).join('  ') + ']').join(' ');
  function matDet(M) {
    const n = M.length; if (n === 1) return M[0][0];
    let t = Q(0); for (let j = 0; j < n; j++) { const sub = M.slice(1).map((r) => r.filter((_, k) => k !== j)), c = qm(M[0][j], matDet(sub)); t = j % 2 ? qa(t, qn(c)) : qa(t, c); }
    return t;
  }
  function matInv(M) {
    const n = M.length, d = matDet(M); if (d.n === 0n) return null;
    const C = M.map((r, i) => r.map((_, j) => { const sub = M.filter((_, a) => a !== i).map((rr) => rr.filter((_, k) => k !== j)), c = n === 1 ? Q(1) : matDet(sub); return (i + j) % 2 ? qn(c) : c; }));
    return M.map((r, i) => r.map((_, j) => qv(C[j][i], d)));
  }
  const matMul = (A, B) => A.map((r) => B[0].map((_, j) => r.reduce((t, x, k) => qa(t, qm(x, B[k][j])), Q(0))));
  function matKq(o) {
    const A = parseMat(o.ma || '2 1;1 1'), B = parseMat(o.mb || '2 -1;-1 2'), p = o.mphep || 'tich', loi = (m) => ({ loi: m, dong: [{ l: m, r: true }] });
    const okk = (M) => M.length >= 1 && M.length <= 4 && M.every((r) => r.length === M[0].length && r.length <= 4);
    if (!okk(A) || (['tich', 'tong', 'hieu'].includes(p) && !okk(B))) return loi('Dimension ERROR');
    const dd = [{ l: 'MatA = ' + fmtMat(A), r: false }].concat(['tich', 'tong', 'hieu'].includes(p) ? [{ l: 'MatB = ' + fmtMat(B), r: false }] : []);
    const sq = A.length === A[0].length;
    if (p === 'tich') { if (A[0].length !== B.length) return loi('Dimension ERROR'); return { dong: dd.concat([{ l: 'MatA×MatB', r: false }, { l: fmtMat(matMul(A, B)), r: true }]) }; }
    if (p === 'tong' || p === 'hieu') { if (A.length !== B.length || A[0].length !== B[0].length) return loi('Dimension ERROR'); return { dong: dd.concat([{ l: p === 'tong' ? 'MatA+MatB' : 'MatA−MatB', r: false }, { l: fmtMat(A.map((r, i) => r.map((x, j) => (p === 'tong' ? qa(x, B[i][j]) : qa(x, qn(B[i][j])))))), r: true }]) }; }
    if (p === 'chuyenvi') return { dong: dd.concat([{ l: 'Trn(MatA)', r: false }, { l: fmtMat(A[0].map((_, j) => A.map((r) => r[j]))), r: true }]) };
    if (!sq) return loi('Dimension ERROR');
    if (p === 'det') return { dong: dd.concat([{ l: 'Det(MatA)', r: false }, { l: qs(matDet(A)), r: true }]) };
    if (p === 'binhphuong') return { dong: dd.concat([{ l: 'MatA²', r: false }, { l: fmtMat(matMul(A, A)), r: true }]) };
    const iv = matInv(A); if (!iv) return loi('Math ERROR');
    return { dong: dd.concat([{ l: 'MatA⁻¹', r: false }, { l: fmtMat(iv), r: true }]) };
  }
  // ---------- Đạo hàm tại một điểm, tích phân xác định, tổng Σ (cụm Func Analysis) ----------
  // Nguồn: sách "Ứng dụng máy tính CASIO fx-880BTG PLUS" (THPT): đạo hàm SHIFT CATALOG 1, tích phân SHIFT CATALOG 2, tổng SHIFT CATALOG 3
  const fx = (bt, x, rad) => { const r = tinh(bt, { rad: rad !== false, x: fromFloat(x) }); if (!r.ok) return NaN; const v = r.value; return typeof v === 'number' ? v : (v && v.q ? Number(v.n) / Number(v.d) : NaN); };
  const gan = (v, tol, dm) => { if (!Number.isFinite(v)) return v; for (let d = 1; d <= (dm || 100); d++) { const n = Math.round(v * d); if (Math.abs(v - n / d) < (tol || 1e-8) * Math.max(1, Math.abs(v))) return d === 1 ? String(n) : n + '/' + d; } return null; };
  const hienGT = (v, tol, dm) => { const g = gan(v, tol, dm); return (g && /\//.test(g) ? g + ' ≈ ' : '') + dec(Math.round(v * 1e10) / 1e10 === v ? v : Number(v.toPrecision(10))); };
  function daoHam(bt, x0) { const h = 1e-3, f = (x) => fx(bt, x); return (-f(x0 + 2 * h) + 8 * f(x0 + h) - 8 * f(x0 - h) + f(x0 - 2 * h)) / (12 * h); }
  function tichPhan(bt, a, b) {
    const X = [-0.9061798459386640, -0.5384693101056831, 0, 0.5384693101056831, 0.9061798459386640], W = [0.2369268850561891, 0.4786286704993665, 0.5688888888888889, 0.4786286704993665, 0.2369268850561891];
    const N = 200; let t = 0;
    for (let i = 0; i < N; i++) { const lo = a + (b - a) * i / N, hi = a + (b - a) * (i + 1) / N, m = (lo + hi) / 2, r = (hi - lo) / 2; for (let k = 0; k < 5; k++) t += W[k] * r * fx(bt, m + r * X[k]); }
    return t;
  }
  const tongDay = (bt, a, b) => { let t = 0; for (let n = a; n <= b; n++) t += fx(bt, n); return t; };
  const sl = (v, d) => (v === undefined || v === '' || !Number.isFinite(Number(String(v).replace(',', '.'))) ? d : Number(String(v).replace(',', '.')));
  function giaiTichKq(o) {
    const kind = o.loai, bt = o.bt || (kind === 'tong' ? '2*3^(x-1)' : 'x^3-3x^2+4'), er = (m) => ({ loi: m, dong: [{ l: m, r: true }] });
    if (kind === 'daoham') {
      const x0 = sl(o.xa, 1), d = daoHam(bt, x0), f0 = fx(bt, x0);
      if (!Number.isFinite(d) || !Number.isFinite(f0)) return er('Math ERROR');
      const dd = Math.round(d * 1e8) / 1e8, b = f0 - dd * x0, bb = Math.round(b * 1e8) / 1e8;
      return { dong: [{ l: "f(x) = " + bt.replace(/\*/g, '×'), r: false }, { l: "f'(" + x0 + ') = ' + hienGT(dd), r: true }, { l: 'f(' + x0 + ') = ' + hienGT(f0), r: false }, { l: 'Tiếp tuyến: y = ' + hienGT(dd) + 'x ' + (bb < 0 ? '− ' + hienGT(-bb) : '+ ' + hienGT(bb)), r: true }] };
    }
    if (kind === 'tichphan') {
      const a = sl(o.xa, 0), b = sl(o.xb, 1), t = tichPhan(bt, a, b);
      if (!Number.isFinite(t)) return er('Math ERROR');
      return { dong: [{ l: '∫ từ ' + a + ' đến ' + b + ' của ' + bt.replace(/\*/g, '×'), r: false }, { l: 'Kết quả = ' + hienGT(t, 1e-11, 200), r: true }] };
    }
    const a = Math.round(sl(o.xa, 1)), b = Math.round(sl(o.xb, 9));
    if (b < a || b - a > 1000) return er('Math ERROR');
    const t = tongDay(bt, a, b);
    if (!Number.isFinite(t)) return er('Math ERROR');
    return { dong: [{ l: 'Σ (x từ ' + a + ' đến ' + b + ') của ' + bt.replace(/\*/g, '×'), r: false }, { l: 'Tổng = ' + hienGT(t, 1e-11, 200), r: true }] };
  }
  // ---------- Số liệu ghép nhóm (MathExplorer ▸ Grouped Data), xác suất, bảng tính dãy số ----------
  const nums2 = (t) => String(t || '').split(/[\s;]+/).filter(Boolean).map((x) => Number(x.replace(',', '.')));
  function ghepNhom(o) {
    const b = nums2(o.gb || '0 240 40'), f = nums2(o.gf || '11 10 6 8 4 1'), er = (m) => ({ loi: m, dong: [{ l: m, r: true }] });
    const [st, en, h] = b;
    if (b.length < 3 || !(h > 0) || !(en > st) || f.some((x) => !Number.isFinite(x) || x < 0)) return er('Syntax ERROR');
    const k = Math.round((en - st) / h);
    if (Math.abs(k * h - (en - st)) > 1e-9 || f.length !== k) return er('Dữ liệu chưa khớp: cần ' + k + ' tần số, đang có ' + f.length);
    const n = f.reduce((p, q) => p + q, 0); if (n <= 0) return er('Math ERROR');
    const u = (i) => st + i * h, mid = f.map((_, i) => u(i) + h / 2);
    const mean = f.reduce((p, q, i) => p + q * mid[i], 0) / n, vari = f.reduce((p, q, i) => p + q * mid[i] * mid[i], 0) / n - mean * mean;
    const qt = (p) => { const t = n * p; let c = 0; for (let i = 0; i < k; i++) { if (c + f[i] >= t && f[i] > 0) return u(i) + (t - c) / f[i] * h; c += f[i]; } return en; };
    let m = 0; f.forEach((x, i) => { if (x > f[m]) m = i; });
    const fp = m > 0 ? f[m - 1] : 0, fn = m < k - 1 ? f[m + 1] : 0, mot = u(m) + (f[m] - fp) / ((f[m] - fp) + (f[m] - fn)) * h;
    const q1 = qt(0.25), q3 = qt(0.75), r = (v) => dec(Math.round(v * 1e9) / 1e9);
    return { dong: [{ l: 'n = ' + n + ', ' + k + ' nhóm, độ rộng ' + h, r: false }, { l: 'Số trung bình x̄ = ' + r(mean), r: true }, { l: 'Phương sai σ² = ' + r(vari), r: true }, { l: 'Độ lệch chuẩn σ = ' + r(Math.sqrt(Math.max(vari, 0))), r: true }, { l: 'Q₁ = ' + r(q1), r: true }, { l: 'Trung vị Q₂ = ' + r(qt(0.5)), r: true }, { l: 'Q₃ = ' + r(q3), r: true }, { l: 'Khoảng tứ phân vị ΔQ = ' + r(q3 - q1), r: true }, { l: 'Mốt M₀ = ' + r(mot), r: true }] };
  }
  function xsKq(o) {
    const er = (m) => ({ loi: m, dong: [{ l: m, r: true }] }), p = nums2(o.p), ok = (v) => Number.isFinite(v) && v >= 0 && v <= 1;
    if (o.loai === 'xsdl') {
      const [a, b] = p.length >= 2 ? p : [0.8, 0.85]; if (!ok(a) || !ok(b)) return er('Math ERROR');
      return { dong: [{ l: 'P(A) = ' + a + ', P(B) = ' + b, r: false }, { l: 'P(A∩B) = P(A)·P(B) = ' + dec(Math.round(a * b * 1e12) / 1e12), r: true }] };
    }
    const [pa, pba, pbn] = p.length >= 3 ? p : [0.6, 0.2, 0.6]; if (!ok(pa) || !ok(pba) || !ok(pbn)) return er('Math ERROR');
    return { dong: [{ l: 'P(A) = ' + pa + ', P(B|A) = ' + pba + ', P(B|Ā) = ' + pbn, r: false }, { l: 'P(B) = P(A)·P(B|A) + P(Ā)·P(B|Ā) = ' + dec(Math.round((pa * pba + (1 - pa) * pbn) * 1e12) / 1e12), r: true }] };
  }
  const BT = { fib: ['Dãy Fibonacci F₁ = F₂ = 1, Fₙ = Fₙ₋₁ + Fₙ₋₂', '9'], csc: ['Cấp số cộng u₁, d, n', '10000 1000 14'], csn: ['Cấp số nhân u₁, q, n', '2 3 9'] };
  function bangTinh(o) {
    const ts = BT[o.ts] ? o.ts : 'fib', p = nums2(o.p || BT[ts][1]), er = (m) => ({ loi: m, dong: [{ l: m, r: true }] });
    const col = [];
    if (ts === 'fib') { const n = Math.round(p[0]); if (!(n >= 1 && n <= 40)) return er('Math ERROR'); for (let i = 0; i < n; i++) col.push(i < 2 ? 1 : col[i - 1] + col[i - 2]); }
    else { const [u1, d, n0] = p, n = Math.round(n0); if (![u1, d, n].every(Number.isFinite) || !(n >= 1 && n <= 40)) return er('Math ERROR'); for (let i = 0; i < n; i++) col.push(i ? (ts === 'csc' ? col[i - 1] + d : col[i - 1] * d) : u1); }
    const sum = col.reduce((a, b) => a + b, 0), show8 = col.slice(0, 8);
    return { dong: [{ l: BT[ts][0], r: false }, { l: 'A1…A' + col.length + ' = ' + show8.join('; ') + (col.length > 8 ? '; …; ' + col[col.length - 1] : ''), r: false }, { l: 'Tổng A1…A' + col.length + ' = ' + sum, r: true }] };
  }
  // ---------- Giới hạn, lượng giác, số phức, hệ đếm Base-N, giải tam giác ----------
  const PI = Math.PI, rd = (v, d) => Math.round(v * (d || 1e9)) / (d || 1e9);
  const dms = (g) => { const sg = g < 0 ? '-' : '', a = Math.abs(g); let d = Math.floor(a + 1e-12), m = Math.floor((a - d) * 60 + 1e-9), sec = rd(((a - d) * 60 - m) * 60, 1e4); if (sec >= 60) { sec = 0; m++; } if (m >= 60) { m = 0; d++; } return sg + d + '°' + m + '′' + sec + '″'; };
  function gioiHan(o) {
    const bt = o.bt || '(2^n+2*3^(n-1))/(3*2^n-3^(n-1)+2)'.replace(/n/g, 'x'), xs = String(o.xa === undefined ? '' : o.xa).trim().toLowerCase(), er = (m) => ({ loi: m, dong: [{ l: m, r: true }] });
    const f = (x) => fx(bt, x, true), vc = xs === '' || /inf|∞/.test(xs), a = vc ? NaN : sl(xs, 0), vao = [];
    let est, ghi;
    if (vc) {
      const nega = /^-/.test(xs) && !/inf/.test(xs) ? false : /^-/.test(xs);
      for (let k = 1; k <= 45; k++) vao.push(k);
      const ks = [1, 2, 3, 4, 5, 6, 8, 10, 20, 45]; est = NaN;
      for (const k of ks.slice().reverse()) { const v = f(nega ? -k : k); if (Number.isFinite(v)) { est = v; break; } }
      const ex = [10, 100, 1000, 100000, 1e7].map((k) => f(nega ? -k : k)).filter(Number.isFinite);
      if (ex.length) est = ex[ex.length - 1];
      ghi = { l: 'f(1), f(2), f(3) = ' + [1, 2, 3].map((k) => r9(f(nega ? -k : k))).join('; ') + '; … ; f(45) = ' + r9(f(nega ? -45 : 45)), r: false };
    } else {
      const L = [3, 4, 5, 6].map((k) => f(a - Math.pow(10, -k))), R = [3, 4, 5, 6].map((k) => f(a + Math.pow(10, -k)));
      const l = L[L.length - 1], r = R[R.length - 1];
      if (Number.isFinite(l) && Number.isFinite(r) && Math.abs(l - r) > 1e-3 * Math.max(1, Math.abs(l))) return { dong: [{ l: 'f(x) = ' + bt, r: false }, { l: 'Giới hạn trái ≈ ' + r9(l) + ', giới hạn phải ≈ ' + r9(r), r: true }, { l: 'Hai giới hạn khác nhau: không tồn tại giới hạn tại x = ' + a, r: true }] };
      est = Number.isFinite(r) ? r : l; ghi = { l: 'f(' + (a - 1e-4) + ') ≈ ' + r9(L[1]) + '; f(' + (a + 1e-4) + ') ≈ ' + r9(R[1]), r: false };
    }
    if (!Number.isFinite(est)) return { dong: [{ l: 'f(x) = ' + bt, r: false }, { l: 'Không dự đoán được giới hạn (có thể là ±∞ hoặc máy báo Math ERROR)', r: true }] };
    const g = gan(est, 1e-5, 50), big = Math.abs(est) > 1e8;
    return { dong: [{ l: 'f(x) = ' + bt.replace(/\*/g, '×'), r: false }, ghi, { l: big ? 'Giá trị rất lớn: giới hạn có thể là ' + (est > 0 ? '+∞' : '−∞') : 'Dự đoán giới hạn = ' + (g || r9(est)) + (g && /\//.test(g) ? ' ≈ ' + r9(est) : ''), r: true }] };
  }
  const r9 = (v) => (Number.isFinite(v) ? dec(rd(v, 1e8)) : 'ERROR');
  function lgKq(o) {
    const ham = ['sin', 'cos', 'tan', 'asin', 'acos', 'atan'].includes(o.ham) ? o.ham : 'sin', dv = o.dv || 'deg', er = (m) => ({ loi: m, dong: [{ l: m, r: true }] });
    let gt = String(o.gt === undefined || o.gt === '' ? '30' : o.gt).trim(), bt;
    if (dv === 'dms') { const t = gt.split(/[\s;]+/).map(Number); if (t.some((x) => !Number.isFinite(x))) return er('Syntax ERROR'); bt = ham + '(' + ((t[0] || 0) + (t[1] || 0) / 60 + (t[2] || 0) / 3600) + ')'; }
    else bt = ham + '(' + gt + ')';
    const r = tinh(bt, { rad: dv === 'rad' }); if (!r.ok) return er(r.error);
    const inv = ham[0] === 'a', num = typeof r.value === 'number' ? r.value : Number(r.value.n) / Number(r.value.d), dd = [{ l: bt.replace('asin', 'sin⁻¹').replace('acos', 'cos⁻¹').replace('atan', 'tan⁻¹') + (dv === 'rad' ? '  (Radian)' : '  (Độ)'), r: false }, { l: 'Kết quả = ' + (r.frac && r.frac !== r.dec ? r.frac + ' ≈ ' + r.dec : r.dec), r: true }];
    if (inv) dd.push({ l: dv === 'rad' ? 'tức ' + dec(rd(num * 180 / PI, 1e8)) + '° (đổi sang độ)' : 'tức ' + dms(num), r: false });
    return { dong: dd };
  }
  // số phức: bộ đọc biểu thức riêng (a+bi), + − × ÷ lũy thừa nguyên, conj, abs, arg, re, im
  function cplx(src) {
    const t = String(src).replace(/\s+/g, '').replace(/−/g, '-').replace(/×/g, '*').replace(/÷/g, '/').replace(/∠/g, '@'); let p = 0;
    const C = (re, im) => ({ re, im: im || 0 }), add = (a, b) => C(a.re + b.re, a.im + b.im), mul = (a, b) => C(a.re * b.re - a.im * b.im, a.re * b.im + a.im * b.re);
    const dv = (a, b) => { const d = b.re * b.re + b.im * b.im; if (!d) throw new Error('Math ERROR'); return C((a.re * b.re + a.im * b.im) / d, (a.im * b.re - a.re * b.im) / d); };
    const pw = (a, n) => { if (!Number.isInteger(n)) throw new Error('Syntax ERROR'); let r = C(1, 0); const m = Math.abs(n); for (let i = 0; i < m; i++) r = mul(r, a); return n < 0 ? dv(C(1, 0), r) : r; };
    function ex() { let v = tm(); while (t[p] === '+' || t[p] === '-') { const o = t[p++], w = tm(); v = o === '+' ? add(v, w) : add(v, C(-w.re, -w.im)); } return v; }
    function tm() { let v = ng(); for (;;) { if (t[p] === '*') { p++; v = mul(v, ng()); } else if (t[p] === '/') { p++; v = dv(v, ng()); } else if (t[p] === '(' || t[p] === 'i' || /[0-9a-z.]/.test(t[p] || '')) { v = mul(v, ng()); } else if (t[p] === '@') { p++; const g = ng(); v = C(v.re * Math.cos(g.re * PI / 180), v.re * Math.sin(g.re * PI / 180)); } else return v; } }
    function ng() { if (t[p] === '-') { p++; const v = ng(); return C(-v.re, -v.im); } if (t[p] === '+') { p++; return ng(); } return pwr(); }
    function pwr() { let v = at(); while (t[p] === '^') { p++; let neg = false; if (t[p] === '-') { neg = true; p++; } const e = at(); v = pw(v, (neg ? -1 : 1) * e.re); } return v; }
    function at() {
      if (t[p] === '(') { p++; const v = ex(); if (t[p] !== ')') throw new Error('Syntax ERROR'); p++; return v; }
      if (t[p] === 'i') { p++; return C(0, 1); }
      const m = /^(conj|abs|arg|re|im)\(/.exec(t.slice(p));
      if (m) { p += m[0].length; const v = ex(); if (t[p] !== ')') throw new Error('Syntax ERROR'); p++; return { conj: C(v.re, -v.im), abs: C(Math.hypot(v.re, v.im)), arg: C(Math.atan2(v.im, v.re) * 180 / PI), re: C(v.re), im: C(v.im) }[m[1]]; }
      const n = /^[0-9]*\.?[0-9]+/.exec(t.slice(p)); if (!n) throw new Error('Syntax ERROR'); p += n[0].length; return C(Number(n[0]));
    }
    const v = ex(); if (p !== t.length) throw new Error('Syntax ERROR'); return v;
  }
  const cs = (v) => { const a = rd(v.re, 1e9), b = rd(v.im, 1e9); if (!b) return show(a); const bi = Math.abs(b) === 1 ? '' : show(Math.abs(b)); return (a ? show(a) + (b < 0 ? ' − ' : ' + ') : (b < 0 ? '−' : '')) + bi + 'i'; };
  function spKq(o) {
    const er = (m) => ({ loi: m, dong: [{ l: m, r: true }] }); let v;
    try { v = cplx(o.z || '(1+i)^4+(1-i)^2'); } catch (e) { return er(e.message === 'Math ERROR' ? 'Math ERROR' : 'Syntax ERROR'); }
    if (![v.re, v.im].every(Number.isFinite)) return er('Math ERROR');
    const r = Math.hypot(v.re, v.im), th = Math.atan2(v.im, v.re) * 180 / PI;
    return { dong: [{ l: o.z || '(1+i)^4+(1-i)^2', r: false }, { l: 'Dạng a+bi: ' + cs(v), r: true }, { l: 'Dạng cực: ' + (r < 1e-12 ? '0' : r9(r) + '∠' + r9(th) + '°'), r: true }, { l: '|z| = ' + r9(r) + ',  arg(z) = ' + r9(th) + '°,  z̄ = ' + cs({ re: v.re, im: -v.im }), r: false }] };
  }
  const TOKB = /xnor|xor|and|or|neg|not|[0-9a-f]+?(?=xnor|xor|and|or|neg|not|[^0-9a-f]|$)|[+\-*\/()]/g;
  function cosoKq(o) {
    const base = [2, 8, 10, 16].includes(Number(o.cs)) ? Number(o.cs) : 2, src = String(o.bt || '11+1').replace(/\s+/g, '').toLowerCase(), er = (m) => ({ loi: m, dong: [{ l: m, r: true }] });
    const dig = '0123456789abcdef'.slice(0, base), tok = src.match(TOKB);
    if (!tok || tok.join('') !== src) return er('Syntax ERROR');
    let i = 0; const W = 2n ** 32n, wrap = (x) => { let y = ((x % W) + W) % W; return y >= W / 2n ? y - W : y; };
    const num = (t) => { if (![...t].every((c) => dig.includes(c))) throw new Error('Syntax ERROR'); let v = 0n; for (const c of t) v = v * BigInt(base) + BigInt(dig.indexOf(c)); return base === 10 ? v : (v >= W / 2n && v < W ? v - W : v); };
    const prim = () => { const t = tok[i++]; if (t === '(') { const v = lg(); i++; return v; } if (t === '-') return wrap(-prim()); if (t === 'not') return wrap(~prim()); if (t === 'neg') return wrap(-prim()); if (!t || !/^[0-9a-f]+$/.test(t)) throw new Error('Syntax ERROR'); return num(t); };
    const mu = () => { let v = prim(); while (tok[i] === '*' || tok[i] === '/') { const o2 = tok[i++], w = prim(); if (o2 === '/' && w === 0n) throw new Error('Math ERROR'); v = wrap(o2 === '*' ? v * w : v / w); } return v; };
    const ad = () => { let v = mu(); while (tok[i] === '+' || tok[i] === '-') { const o2 = tok[i++], w = mu(); v = wrap(o2 === '+' ? v + w : v - w); } return v; };
    function lg() { let v = ad(); while (['and', 'or', 'xor', 'xnor'].includes(tok[i])) { const o2 = tok[i++], w = ad(); v = wrap(o2 === 'and' ? v & w : o2 === 'or' ? v | w : o2 === 'xor' ? v ^ w : ~(v ^ w)); } return v; }
    let v; try { v = lg(); if (i !== tok.length) throw new Error('Syntax ERROR'); } catch (e) { return er(e.message === 'Math ERROR' ? 'Math ERROR' : 'Syntax ERROR'); }
    const u = v < 0n ? v + W : v, f = (b) => u.toString(b).toUpperCase();
    return { dong: [{ l: String(o.bt || '11+1').trim().toUpperCase() + '  (cơ số ' + base + ')', r: false }, { l: 'Thập phân: ' + v, r: true }, { l: 'Thập lục phân: ' + f(16), r: true }, { l: 'Nhị phân: ' + f(2), r: true }, { l: 'Bát phân: ' + f(8), r: true }] };
  }
  function tgKq(o) {
    const m = ['ccg', 'ccc', 'heron'].includes(o.tgm) ? o.tgm : 'ccg', p = nums2(o.p || (m === 'ccg' ? '5 5 70' : '3 4 5')), er = (x) => ({ loi: x, dong: [{ l: x, r: true }] });
    const deg = (x) => x * 180 / PI;
    if (m === 'ccg') {
      const [a, b, g] = p; if (![a, b, g].every(Number.isFinite) || !(a > 0) || !(b > 0) || !(g > 0 && g < 180)) return er('Math ERROR');
      const c = Math.sqrt(a * a + b * b - 2 * a * b * Math.cos(g * PI / 180)), A = deg(Math.acos((b * b + c * c - a * a) / (2 * b * c))), B = 180 - g - A;
      return { dong: [{ l: 'Hai cạnh ' + a + ', ' + b + ' và góc xen giữa ' + g + '°', r: false }, { l: 'Cạnh còn lại = ' + r9(c), r: true }, { l: 'Hai góc còn lại: ' + r9(A) + '° và ' + r9(B) + '°', r: true }] };
    }
    const [a, b, c] = p; if (![a, b, c].every((x) => Number.isFinite(x) && x > 0)) return er('Math ERROR');
    const ok = a + b > c && a + c > b && b + c > a;
    if (!ok) return { dong: [{ l: 'Ba cạnh ' + a + ', ' + b + ', ' + c, r: false }, { l: 'Không tạo được tam giác (một cạnh ≥ tổng hai cạnh kia) — máy báo Math ERROR', r: true }] };
    const A = deg(Math.acos((b * b + c * c - a * a) / (2 * b * c))), B = deg(Math.acos((a * a + c * c - b * b) / (2 * a * c))), pp = (a + b + c) / 2, S = Math.sqrt(pp * (pp - a) * (pp - b) * (pp - c));
    if (m === 'heron') return { dong: [{ l: 'Ba cạnh ' + a + ', ' + b + ', ' + c, r: false }, { l: 'Nửa chu vi p = ' + r9(pp), r: false }, { l: 'Diện tích S = ' + r9(S), r: true }] };
    return { dong: [{ l: 'Ba cạnh ' + a + ', ' + b + ', ' + c, r: false }, { l: 'Ba góc: ' + r9(A) + '°, ' + r9(B) + '°, ' + r9(180 - A - B) + '°', r: true }, { l: 'Tam giác hợp lệ; diện tích S = ' + r9(S), r: false }] };
  }
  // ---------- Sách THCS: tam giác đều, cung và hình quạt, khoảng cách, xúc xắc / đồng xu ----------
  const pimul = (k) => { const g = gan(k, 1e-12, 360); return g ? (g === '1' ? 'π' : g.includes('/') ? '(' + g + ')π' : g + 'π') : r9(k) + 'π'; };
  function hinhKq(o) {
    const kind = o.loai, p = nums2(o.p), er = (x) => ({ loi: x, dong: [{ l: x, r: true }] });
    if (kind === 'tgdeu') {
      const a = p.length ? p[0] : 5; if (!(a > 0)) return er('Math ERROR');
      return { dong: [{ l: 'Tam giác đều cạnh a = ' + a, r: false }, { l: 'Chiều cao h = a√3/2 = ' + r9(a * Math.sqrt(3) / 2), r: true }, { l: 'Diện tích S = a²√3/4 = ' + r9(a * a * Math.sqrt(3) / 4), r: true }, { l: 'Chu vi = ' + r9(3 * a), r: false }] };
    }
    if (kind === 'cungtron') {
      const [R, n] = p.length >= 2 ? p : [5, 60]; if (!(R > 0) || !(n > 0 && n <= 360)) return er('Math ERROR');
      const l = Math.PI * R * n / 180, S = Math.PI * R * R * n / 360;
      return { dong: [{ l: 'Bán kính R = ' + R + ', góc ở tâm n = ' + n + '°', r: false }, { l: 'Độ dài cung l = πRn/180 = ' + pimul(R * n / 180) + ' ≈ ' + r9(l), r: true }, { l: 'Diện tích hình quạt S = πR²n/360 = ' + pimul(R * R * n / 360) + ' ≈ ' + r9(S), r: true }] };
    }
    if (kind === 'khoangcach') {
      const [x1, y1, x2, y2] = p.length >= 4 ? p : [1, 2, 4, 6]; if (![x1, y1, x2, y2].every(Number.isFinite)) return er('Math ERROR');
      const d2 = (x2 - x1) * (x2 - x1) + (y2 - y1) * (y2 - y1), d = Math.sqrt(d2);
      return { dong: [{ l: 'A(' + x1 + '; ' + y1 + '), B(' + x2 + '; ' + y2 + ')', r: false }, { l: 'AB = ' + (Number.isInteger(d) ? d : '√' + rd(d2, 1e9) + ' ≈ ' + r9(d)), r: true }] };
    }
    const dongXu = o.mo === 'dongxu', k = Math.round(p.length ? p[0] : (dongXu ? 2 : 1)), n = Math.round(p.length > 1 ? p[1] : 150), mat = dongXu ? 2 : 6;
    if (!(k >= 1 && k <= (dongXu ? 4 : 2)) || !(n >= 1 && n <= 250)) return er('Math ERROR (số lần tối đa 250)');
    let seed = (n * 7919 + k * 104729 + mat) >>> 0; const rnd = () => { seed = (seed + 0x6D2B79F5) >>> 0; let t = seed; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const cnt = {}; for (let i = 0; i < n; i++) { let key; if (dongXu) { let ng = 0; for (let j = 0; j < k; j++) if (rnd() < 0.5) ng++; key = ng + ' ngửa'; } else { let t = 0; for (let j = 0; j < k; j++) t += 1 + Math.floor(rnd() * 6); key = String(t); } cnt[key] = (cnt[key] || 0) + 1; }
    const keys = Object.keys(cnt).sort((a, b) => parseInt(a) - parseInt(b));
    return { dong: [{ l: (dongXu ? k + ' đồng xu' : k + ' xúc xắc') + ', ' + n + ' lần (mô phỏng minh họa, mỗi lần máy cho kết quả khác)', r: false }].concat(keys.map((x) => ({ l: (dongXu ? x : 'Tổng ' + x) + ': ' + cnt[x] + ' lần, tần số tương đối ' + r9(cnt[x] / n), r: false }))) };
  }
  function ketQua2(o) {
    const kind = o.loai;
    if (kind === 'thongke') {
      const d = parseDL(o.dl || '1:1 2:2 3:1 4:2 5:2 6:2 7:3 8:4 9:2 10:1'), t = thongKe(d.xs, d.fs);
      if (!t.ok) return { loi: t.error, dong: [{ l: t.error, r: true }] };
      const L = [['x̄', t.mean], ['Σx', t.sum], ['Σx²', t.sum2], ['σ²x', t.vp], ['σx', t.sdp], ['s²x', t.vs], ['sx', t.sds], ['n', t.n], ['min(x)', t.min], ['Q₁', t.q1], ['Med', t.med], ['Q₃', t.q3], ['max(x)', t.max]];
      return { dong: L.map(([k, v]) => ({ l: k + ' = ' + (Number.isFinite(v) ? dec(v) : 'ERROR'), r: false })) };
    }
    if (kind === 'vec') return vecKq(o);
    if (kind === 'doi') return doiKq(o);
    if (kind === 'euclid') {
      const a = Number(o.a || 193019541975), b = Number(o.b || 78910);
      if (!(a > 0) || !(b > 0) || !Number.isInteger(a) || !Number.isInteger(b)) return { loi: 'Math ERROR', dong: [{ l: 'Math ERROR', r: true }] };
      const col = euclidDay(a, b);
      const g = col.length > 1 ? col[col.length - 2] : a;
      return { dong: col.map((v, i) => ({ l: 'A' + (i + 1) + ' = ' + v, r: false })).concat([{ l: 'ƯCLN = ' + g, r: true }]) };
    }
    if (kind === 'daoham' || kind === 'tichphan' || kind === 'tong') return giaiTichKq(o);
    if (kind === 'ghepnhom') return ghepNhom(o);
    if (kind === 'gioihan') return gioiHan(o);
    if (kind === 'luonggiac') return lgKq(o);
    if (kind === 'sophuc') return spKq(o);
    if (kind === 'coso') return cosoKq(o);
    if (kind === 'tamgiac') return tgKq(o);
    if (['tgdeu', 'cungtron', 'khoangcach', 'xucxac'].includes(kind)) return hinhKq(o);
    if (kind === 'xsdl' || kind === 'xstp') return xsKq(o);
    if (kind === 'bangtinh') return bangTinh(o);
    if (kind === 'nto') {
      const n = Math.round(Number(o.n === undefined || o.n === '' ? 1014 : o.n));
      if (!(n >= 2) || n > 9999999999) return { loi: 'Math ERROR', dong: [{ l: 'Math ERROR (số nguyên dương từ 2 đến 10 chữ số)', r: true }] };
      const f = []; let m = n;
      for (let p = 2; p * p <= m; p += (p === 2 ? 1 : 2)) { let e = 0; while (m % p === 0) { m /= p; e++; } if (e) f.push([p, e]); }
      if (m > 1) f.push([m, 1]);
      const sup = (e) => String(e).split('').map((c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(c)]).join('');
      const khong = f.some(([p]) => p >= 1018081);
      return { dong: [{ l: String(n), r: false }, { l: n + ' = ' + f.map(([p, e]) => p + (e > 1 ? sup(e) : '')).join(' × ') + (khong ? ' (có thừa số lớn, máy có thể không phân tích hết)' : ''), r: true }] };
    }
    if (kind === 'chiadu') {
      const a = Math.round(Number(o.a === undefined || o.a === '' ? 17 : o.a)), b = Math.round(Number(o.b === undefined || o.b === '' ? 5 : o.b));
      if (!(a >= 0) || !(b >= 1)) return { loi: 'Math ERROR', dong: [{ l: 'Math ERROR', r: true }] };
      return { dong: [{ l: a + ' ÷R ' + b, r: false }, { l: 'Thương = ' + Math.floor(a / b) + ' (biến E)', r: true }, { l: 'Số dư = ' + (a % b) + ' (biến F)', r: true }] };
    }
    if (kind === 'tyle') {
      const t = String(o.tl || '3 8 12').split(/[\s;]+/).filter(Boolean).map((x) => Number(x.replace(',', '.')));
      if (t.length < 3 || t.some((x) => !Number.isFinite(x)) || t.some((x) => x === 0)) return { loi: 'Math ERROR', dong: [{ l: 'Math ERROR', r: true }] };
      const kieu = o.kieu === 'cx' ? 'cx' : 'xd', [A, B, V] = t;
      const X = kieu === 'xd' ? fromFloat(A * V / B) : fromFloat(B * V / A);
      return { dong: [{ l: kieu === 'xd' ? A + ' : ' + B + ' = X : ' + V : A + ' : ' + B + ' = ' + V + ' : X', r: false }, { l: 'X = ' + show(X), r: true }], dec: dec(kieu === 'xd' ? A * V / B : B * V / A) };
    }
    if (kind === 'matran') return matKq(o);
    // bảng giá trị
    const nz = (v, d) => (v === undefined || v === '' || !Number.isFinite(Number(v)) ? d : Number(v));
    const A = nz(o.ta, -1), Bb = nz(o.tb, 1), S = nz(o.bc, 0.5) > 0 ? nz(o.bc, 0.5) : 0.5;
    const dong = [{ l: 'x            f(x)', r: false }];
    let n = 0;
    for (let x = A; x <= Bb + 1e-9 && n < 8; x += S, n++) {
      const xx = Math.round(x * 1e9) / 1e9, r = tinh(o.bt || 'x^2+1', { x: fromFloat(xx) });
      dong.push({ l: String(xx).padEnd(12, ' ') + (r.ok ? r.text : r.error), r: false });
    }
    return { dong };
  }
  function buoc2(o, B) {
    const kind = o.loai;
    if (kind === 'thongke') {
      const d = parseDL(o.dl || '1:1 2:2 3:1 4:2 5:2 6:2 7:3 8:4 9:2 10:1');
      B.push({ k: [kk('HOME'), kk('2'), kk('1')], ghi: 'Bấm HOME, bấm số 2 chọn ứng dụng Statistics, rồi số 1 chọn 1-Variable (dữ liệu một biến)' });
      if (d.coFreq) B.push({ k: [kp('TOOLS'), kk('AC')], ghi: 'Bấm TOOLS, chọn Frequency > On để hiện cột Freq (tần số), rồi bấm AC để trở về Bộ soạn thảo thống kê', chua: true });
      const kx = []; d.xs.forEach((x) => { nhapNeg(x).forEach((k) => kx.push(k)); kx.push(kk('EXE')); });
      B.push({ k: kx, ghi: 'Nhập các giá trị x vào cột x, mỗi giá trị kết thúc bằng EXE' });
      if (d.coFreq) {
        const kf = [kk('DOWN'), kk('RIGHT')];
        d.fs.forEach((f, i) => { if (f === 1) { if (i < d.fs.length - 1) kf.push(kk('DOWN')); } else { so(f).forEach((k) => kf.push(k)); kf.push(kk('EXE')); } });
        B.push({ k: kf, ghi: 'Nhập tần số vào cột Freq: bấm ▼ ▶ để sang hàng đầu của cột Freq (tần số mặc định là 1 nên bấm ▼ để bỏ qua), các tần số khác 1 thì nhập số rồi bấm EXE' });
      }
      B.push({ k: [kk('OK'), kk('1')], ghi: 'Bấm OK, chọn 1-Var Results (phím số 1) để xem kết quả' });
      B.push({ k: [kk('DOWN')], ghi: 'Bấm ▼ (hoặc ▲) để xem lần lượt x̄, Σx, Σx², σ²x, σx, s²x, sx, n, min, Q₁, Med, Q₃, max. Bấm BACK hoặc AC để quay về Bộ soạn thảo' });
    } else if (kind === 'vec') {
      const A = parseVec(o.va), Bv = parseVec(o.vb), Cv = parseVec(o.vc), V = [A, Bv, Cv], T = ['A', 'B', 'C'], phep = o.phep || 'tong';
      const hs = parseVec(o.hs || '1 1').slice(0, 3);
      const can = phep === 'tong' ? [0, 1, 2].filter((i) => hs[i] !== undefined && hs[i] !== 0 && V[i].length) : phep === 'dai' ? [0] : [0, 1];
      B.push({ k: [kk('HOME'), kp('+')], ghi: 'Bấm HOME, rồi phím + để vào ứng dụng Vector' });
      can.forEach((i) => {
        const v = V[i], ks = [kp('TOOLS'), kk('1')];
        for (let j = 0; j < i; j++) ks.push(kk('DOWN'));
        ks.push(kk('OK'));
        if (v.length === 3) ks.push(kk('OK'), kk('2'), kk('OK')); else ks.push(kk('OK'));
        v.forEach((c) => { nhapNeg(c).forEach((k) => ks.push(k)); ks.push(kk('EXE')); });
        ks.push(kk('AC'));
        B.push({ k: ks, ghi: 'Nhập Vct' + T[i] + ' = ' + fmtVec(v) + ': TOOLS 1 mở danh sách véc-tơ' + (i ? ', ▼ đến Vct' + T[i] : '') + ', OK, ' + (v.length === 3 ? 'chọn số chiều là 3 (Dimensions)' : 'giữ số chiều 2') + ', nhập từng tọa độ rồi EXE; bấm AC để về màn hình tính', chua: true });
      });
      const vct = (i) => [kk('CATALOG'), kk('1'), kk(String(2 + i))];
      const ks = [];
      if (phep === 'tong') {
        let first = true;
        can.forEach((i) => {
          const k = hs[i];
          if (k < 0) { if (first) ks.push(kk('SHIFT'), Object.assign(kk('neg'), { vang: '(−)', sh: false })); else ks.push(kk('-')); } else if (!first) ks.push(kk('+'));
          if (Math.abs(k) !== 1) so(Math.abs(k)).forEach((x) => ks.push(x));
          vct(i).forEach((x) => ks.push(x)); first = false;
        });
      } else if (phep === 'dot') { vct(0).forEach((x) => ks.push(x)); ks.push(kk('CATALOG'), kk('1'), kk('1'), kk('1')); vct(1).forEach((x) => ks.push(x)); }
      else if (phep === 'cross') { vct(0).forEach((x) => ks.push(x)); ks.push(kk('CATALOG'), kk('1'), kk('1'), kk('2')); vct(1).forEach((x) => ks.push(x)); }
      else if (phep === 'goc') { ks.push(kk('CATALOG'), kk('1'), kk('1'), kk('3')); vct(0).forEach((x) => ks.push(x)); ks.push(kk('SHIFT'), Object.assign(kk(')'), { vang: ',' })); vct(1).forEach((x) => ks.push(x)); }
      else { ks.push(kk('CATALOG'), kk('4'), kk('3')); vct(0).forEach((x) => ks.push(x)); }
      ks.push(kk('EXE'));
      B.push({ k: ks, ghi: { tong: 'Nhập biểu thức; gọi VctA, VctB, VctC bằng CATALOG 1 2, CATALOG 1 3, CATALOG 1 4 rồi bấm EXE', dot: 'Tích vô hướng: VctA, CATALOG 1 1 1, VctB rồi EXE', cross: 'Tích có hướng: VctA, CATALOG 1 1 2, VctB rồi EXE', goc: 'Góc giữa hai véc-tơ: CATALOG 1 1 3, VctA, SHIFT ) (dấu phẩy), VctB rồi EXE', dai: 'Độ dài: Abs bằng CATALOG 4 3, rồi VctA, EXE' }[phep], chua: phep === 'cross' });
    } else if (kind === 'bang') {
      const bt = o.bt || 'x^2+1', a = o.ta === undefined || o.ta === '' ? '-1' : o.ta, b = o.tb === undefined || o.tb === '' ? '1' : o.tb, st = o.bc === undefined || o.bc === '' ? '0.5' : o.bc;
      B.push({ k: [kk('FX'), kk('3')].concat(phim(bt, o.may).slice(0, -1), [kk('EXE')]), ghi: 'Gán biểu thức vào f(x): bấm f(x), 3 (Define f(x)), nhập ' + bt.replace(/\*/g, '×').replace(/sqrt/g, '√') + ' rồi bấm EXE (phím x là phím biến số)', chua: true });
      B.push({ k: [kk('HOME'), kk('5')], ghi: 'Bấm HOME, rồi phím số 5 để vào ứng dụng Table' });
      B.push({ k: [kp('TOOLS'), kk('3'), kk('2'), kk('BACK'), kk('BACK')], ghi: 'Chọn loại bảng chỉ có f(x): TOOLS 3 (Table Type), 2 (f(x)), rồi bấm BACK hai lần để về bảng giá trị' });
      const kr = [kp('TOOLS'), kk('1')]; [a, b, st].forEach((v) => { nhapNeg(v).forEach((k) => kr.push(k)); kr.push(kk('EXE')); });
      B.push({ k: kr, ghi: 'Nhập miền giá trị: TOOLS 1 (Table Range), rồi Start = ' + a + ', End = ' + b + ', Step = ' + st + ', mỗi số kết thúc bằng EXE' });
      B.push({ k: [kk('EXE')], ghi: 'Bấm EXE để xuất bảng giá trị; dùng ▼ ▲ xem các hàng' });
    } else if (kind === 'doi') {
      const dang = o.dang || 'hon';
      if (dang === 'tuanhoan') {
        const m = /^(\d+)(?:[.,](\d*))?\((\d+)\)$/.exec(String(o.so || '0,(36)').replace(/\s+/g, ''));
        const ks = [];
        if (m) { so(m[1]).forEach((k) => ks.push(k)); if (m[2]) { ks.push(kk('.')); so(m[2]).forEach((k) => ks.push(k)); } else ks.push(kk('.')); ks.push(kk('CATALOG'), kk('3'), kk('4')); so(m[3]).forEach((k) => ks.push(k)); }
        ks.push(kk('EXE'));
        B.push({ k: ks, ghi: 'Nhập phần nguyên, dấu thập phân, phần không tuần hoàn (nếu có); bấm CATALOG 3 4 để hiện ký hiệu phần tuần hoàn, nhập chu kỳ rồi bấm EXE (kết quả là phân số)', chua: true });
      } else if (dang === 'nhap') {
        const m = /^(-?\d+)\s+(\d+)\s*\/\s*(\d+)$/.exec(String(o.so || '8 3/7').trim()), ks = [kk('SHIFT'), Object.assign(kk('frac'), { vang: 'a b/c' })];
        if (m) { nhapNeg(m[1]).forEach((k) => ks.push(k)); ks.push(kk('RIGHT')); so(m[2]).forEach((k) => ks.push(k)); ks.push(kk('RIGHT')); so(m[3]).forEach((k) => ks.push(k)); }
        ks.push(kk('EXE'));
        B.push({ k: ks, ghi: 'Bấm SHIFT rồi phím phân số để nhập hỗn số: nhập phần nguyên, ▶, tử số, ▶, mẫu số rồi bấm EXE (kết quả là phân số)' });
        B.push({ k: [kp('S⇔D')], ghi: 'Bấm FORMAT (S⇔D) để đổi sang số thập phân, bấm lại để về phân số' });
      } else {
        const ks = phim(o.so || '29/8', o.may);
        B.push({ k: ks, ghi: 'Nhập phân số: bấm phím phân số, nhập tử số, ▶, mẫu số rồi EXE' });
        B.push({ k: [kk('SHIFT'), kp('FORMAT'), kk('4')], ghi: 'Đổi sang hỗn số: bấm SHIFT FORMAT rồi số 4' });
        B.push({ k: [kp('FORMAT')], ghi: 'Bấm FORMAT để đổi sang số thập phân (bấm lại để về dạng ban đầu)' });
      }
    } else if (kind === 'daoham' || kind === 'tichphan' || kind === 'tong') {
      const bt = o.bt || (kind === 'tong' ? '2*3^(x-1)' : 'x^3-3x^2+4'), ex = phim(bt, o.may).slice(0, -1), a = String(sl(o.xa, kind === 'tichphan' ? 0 : 1)), b = String(sl(o.xb, kind === 'tong' ? 9 : 1));
      if (kind === 'tichphan' && /sin|cos|tan/.test(bt) && o.goc !== 'deg') B.push({ k: [Object.assign(kk('HOME'), { l: 'SETTINGS' }), kk('1'), kk('2'), kk('2')], ghi: 'Hàm lượng giác trong tích phân: đặt đơn vị góc là Radian trước (SETTINGS 1 2 2)' });
      if (kind === 'daoham') {
        B.push({ k: [kk('SHIFT'), kk('CATALOG'), kk('1')], ghi: 'Gọi đạo hàm tại một điểm: SHIFT CATALOG 1 (hoặc CATALOG 1 1)' });
        B.push({ k: ex.concat([kk('RIGHT')], nhapNeg(a), [kk('EXE')]), ghi: 'Nhập biểu thức f(x) vào ô đầu (phím x là phím biến số), ▶ sang ô điểm x₀ = ' + a + ', rồi bấm EXE để có f′(' + a + ')', chua: true });
        B.push({ k: [kk('FX'), kk('3')].concat(ex, [kk('EXE')]), ghi: 'Muốn dùng nhiều lần: gán f(x) trước bằng f(x), 3 (Define f(x)), nhập biểu thức rồi EXE; sau đó chỉ cần gọi f(x) trong ô đạo hàm', chua: true });
        B.push({ k: [kp('S⇔D')], ghi: 'Tiếp tuyến y = ax + b: a = f′(x₀) lưu vào biến A (bấm S⇔D để mở menu lưu); b = f(x₀) − a·x₀ tính tiếp rồi lưu vào biến B', chua: true });
      } else if (kind === 'tichphan') {
        B.push({ k: [kk('SHIFT'), kk('CATALOG'), kk('2')], ghi: 'Gọi tích phân xác định: SHIFT CATALOG 2' });
        B.push({ k: nhapNeg(a).concat([kk('RIGHT')], nhapNeg(b), [kk('RIGHT')], ex, [kk('EXE')]), ghi: 'Nhập cận dưới ' + a + ', ▶, cận trên ' + b + ', ▶, hàm dưới dấu tích phân (phím x là biến số), rồi bấm EXE. Dùng S⇔D để đổi giữa phân số và số thập phân', chua: true });
      } else {
        B.push({ k: [kk('SHIFT'), kk('CATALOG'), kk('3')], ghi: 'Gọi tổng Σ của dãy số có công thức tổng quát: SHIFT CATALOG 3' });
        B.push({ k: nhapNeg(a).concat([kk('RIGHT')], nhapNeg(b), [kk('RIGHT')], ex, [kk('EXE')]), ghi: 'Nhập n bắt đầu = ' + a + ', n kết thúc = ' + b + ', ▶, công thức số hạng tổng quát (phím x là biến), rồi bấm EXE', chua: true });
      }
    } else if (kind === 'ghepnhom') {
      const b = nums2(o.gb || '0 240 40'), f = nums2(o.gf || '11 10 6 8 4 1');
      B.push({ k: [kk('HOME'), kp('÷'), kk('2')], ghi: 'Bấm HOME, rồi ÷ để vào MathExplorer, chọn số 2 là Grouped Data (dữ liệu ghép nhóm)' });
      const kb = []; b.slice(0, 3).forEach((v) => { nhapNeg(v).forEach((k) => kb.push(k)); kb.push(kk('EXE')); });
      B.push({ k: kb, ghi: 'Nhập Start = ' + b[0] + ' (đầu nhóm thứ nhất), End = ' + b[1] + ' (cuối nhóm cuối), Step = ' + b[2] + ' (độ rộng mỗi nhóm), mỗi giá trị kết thúc bằng EXE', chua: true });
      const kf = []; f.forEach((v) => { nhapNeg(v).forEach((k) => kf.push(k)); kf.push(kk('EXE')); });
      B.push({ k: kf, ghi: 'Nhập tần số của từng nhóm vào cột Freq, mỗi tần số kết thúc bằng EXE', chua: true });
      B.push({ k: [kk('OK')], ghi: 'Bấm OK để mở danh sách các đại lượng', chua: true });
      [['1', 'số trung bình'], ['2', 'phương sai'], ['3', 'độ lệch chuẩn'], ['4', 'tứ phân vị thứ nhất Q₁'], ['5', 'trung vị'], ['6', 'tứ phân vị thứ ba Q₃'], ['8', 'mốt']].forEach(([d, t]) => B.push({ k: [kk(d), kk('BACK')], ghi: 'Bấm ' + d + ' để xem ' + t + '; bấm BACK để quay về danh sách đại lượng' }));
    } else if (kind === 'xsdl' || kind === 'xstp') {
      const p = nums2(o.p || (kind === 'xsdl' ? '0.8 0.85' : '0.6 0.2 0.6'));
      B.push({ k: [kk('HOME'), kp('÷'), kk('1'), kk(kind === 'xsdl' ? '1' : '2')], ghi: 'Bấm HOME, ÷ để vào MathExplorer, rồi 1 và ' + (kind === 'xsdl' ? '1 chọn Mult. Indep Evts (nhân hai biến cố độc lập)' : '2 chọn Total prob. (xác suất toàn phần)') });
      const ks = []; p.slice(0, kind === 'xsdl' ? 2 : 3).forEach((v) => { nhapNeg(v).forEach((k) => ks.push(k)); ks.push(kk('EXE')); });
      B.push({ k: ks, ghi: kind === 'xsdl' ? 'Nhập P(A) và P(B), mỗi giá trị kết thúc bằng EXE' : 'Nhập P(A), P(B|A), P(B|Ā), mỗi giá trị kết thúc bằng EXE', chua: true });
      B.push({ k: [kk('OK')], ghi: 'Bấm OK (hoặc EXE) để xem kết quả', chua: true });
    } else if (kind === 'bangtinh') {
      const ts = BT[o.ts] ? o.ts : 'fib', p = nums2(o.p || BT[ts][1]), n = Math.round(ts === 'fib' ? p[0] : p[2]);
      B.push({ k: [kk('HOME'), kk('4')], ghi: 'Bấm HOME, rồi phím số 4 để vào ứng dụng Spreadsheet (bảng tính)' });
      B.push({ k: [kp('TOOLS'), kk('7')], ghi: 'Xóa dữ liệu bảng tính cũ: TOOLS 7 (Delete All), rồi xác nhận', chua: true });
      if (ts === 'fib') {
        B.push({ k: [kk('1'), kk('EXE'), kk('1'), kk('EXE')], ghi: 'Nhập F₁ = 1 vào ô A1 và F₂ = 1 vào ô A2, mỗi số kết thúc bằng EXE' });
        B.push({ k: [kp('TOOLS'), kk('1'), kp('A1'), kk('+'), kp('A2'), kk('LEFT')], ghi: 'Ô A3 bấm TOOLS 1 (Fill Formula), nhập công thức =A1+A2 (A1, A2 là hai ô ngay phía trên; ký hiệu ô lấy trong menu CATALOG), rồi dùng ◀ chọn miền áp dụng công thức xuống tới A' + n, chua: true });
      } else {
        B.push({ k: nhapNeg(p[0]).concat([kk('EXE')]), ghi: 'Nhập số hạng đầu u₁ = ' + p[0] + ' vào ô A1, bấm EXE' });
        B.push({ k: [kp('TOOLS'), kk('1'), kp('A1'), kk(ts === 'csc' ? '+' : '*')].concat(nhapNeg(p[1]), [kk('LEFT')]), ghi: 'Ô A2 bấm TOOLS 1, nhập công thức =A1' + (ts === 'csc' ? '+' : '×') + p[1] + ' (số hạng sau = số hạng trước ' + (ts === 'csc' ? 'cộng công sai ' : 'nhân công bội ') + p[1] + '), rồi chọn miền áp dụng xuống tới A' + n, chua: true });
      }
      B.push({ k: [kk('HOME'), kp('CATALOG'), kk('8')], ghi: 'Ô A' + (n + 1) + ' (ngay dưới số hạng cuối): nhập công thức tổng bằng hàm Sum (HOME/CATALOG, mục 8) chọn khối ô từ A1 đến A' + n + ', rồi bấm EXE để có tổng', chua: true });
    } else if (kind === 'gioihan') {
      const bt = o.bt || 'x^2', xs = String(o.xa === undefined ? '' : o.xa).trim().toLowerCase(), vc = xs === '' || /inf|∞/.test(xs), a = vc ? 0 : sl(xs, 0), ex = phim(bt, o.may).slice(0, -1);
      B.push({ k: [kk('FX'), kk('3')].concat(ex, [kk('EXE')]), ghi: 'Gán biểu thức vào f(x): bấm f(x), 3 (Define f(x)), nhập ' + bt.replace(/\*/g, '×') + ' (biến n của dãy số thay bằng phím x) rồi EXE' });
      B.push({ k: [kk('HOME'), kk('5')], ghi: 'Bấm HOME, rồi 5 để vào ứng dụng Table' });
      B.push({ k: [kp('TOOLS'), kk('3'), kk('2'), kk('BACK'), kk('BACK')], ghi: 'Chọn bảng chỉ có f(x): TOOLS 3 2, rồi BACK hai lần' });
      if (vc) B.push({ k: [kp('TOOLS'), kk('1'), kk('1'), kk('EXE'), kk('4'), kk('5'), kk('EXE'), kk('1'), kk('EXE')], ghi: 'Nhập miền giá trị: TOOLS 1, Start = 1, End = 45, Step = 1 (bảng tối đa 45 dòng); đọc xem f(x) ổn định về số nào khi x lớn' });
      else {
        B.push({ k: [kp('TOOLS'), kk('1')].concat(nhapNeg(String(rd(a + 0.01, 1e9))), [kk('EXE')], nhapNeg(String(a)), [kk('EXE'), kk('SHIFT'), Object.assign(kk('neg'), { vang: '(−)', sh: false }), kk('frac'), kk('0'), kk('.'), kk('0'), kk('1'), kk('RIGHT'), kk('4'), kk('4'), kk('EXE')]), ghi: 'Cho x tiến dần về ' + a + ' từ bên phải: TOOLS 1, Start = ' + rd(a + 0.01, 1e9) + ', End = ' + a + ', Step = −0,01/44 (bước lùi); muốn xét từ bên trái thì Start = ' + rd(a - 0.01, 1e9) + ' và bước dương', chua: true });
        B.push({ k: [kk('BACK'), kk('FX'), kk('1')], ghi: 'Kiểm tra lại: quay về màn hình tính (BACK), gọi f(x) bằng f(x) 1 và nhập một giá trị rất gần ' + a + ' (ví dụ ' + rd(a + 1e-9, 1e12) + ')', chua: true });
      }
      B.push({ k: [kk('EXE')], ghi: 'Bấm EXE để xuất bảng, dùng ▼ xem tiếp. Từ dòng mà kết quả được máy làm tròn (không đổi nữa) có thể dự đoán giới hạn' });
    } else if (kind === 'luonggiac') {
      const ham = ['sin', 'cos', 'tan', 'asin', 'acos', 'atan'].includes(o.ham) ? o.ham : 'sin', dv = o.dv || 'deg', gt = String(o.gt === undefined || o.gt === '' ? '30' : o.gt).trim();
      B.push({ k: [Object.assign(kk('HOME'), { l: 'SETTINGS' }), kk('1'), kk('2'), kk(dv === 'rad' ? '2' : '1'), kk('AC')], ghi: 'Đặt đơn vị góc là ' + (dv === 'rad' ? 'Radian' : 'Độ') + ': SETTINGS 1 2 ' + (dv === 'rad' ? '2' : '1') + ', rồi AC để về màn hình tính' });
      if (dv === 'dms') {
        const t = gt.split(/[\s;]+/), ks = [kk(ham)]; if (ham[0] === 'a') ks[0] = kk(ham); ks.push(kk('('));
        const dm = Object.assign(kk('+'), { vang: '° ′ ″' });
        t.forEach((x) => { nhapNeg(x).forEach((k) => ks.push(k)); ks.push(kk('SHIFT'), dm); });
        ks.push(kk('EXE'));
        B.push({ k: ks, ghi: 'Nhập số đo góc theo độ, phút, giây: sau mỗi số bấm SHIFT rồi phím + (chữ vàng ° ′ ″), rồi EXE', chua: true });
      } else B.push({ k: phim(ham + '(' + gt + ')', o.may), ghi: ham[0] === 'a' ? 'Hàm ngược sin⁻¹, cos⁻¹, tan⁻¹ bấm SHIFT rồi phím sin, cos, tan. Kết quả là số đo góc theo đơn vị đã chọn' : 'Nhập hàm lượng giác và số đo góc rồi EXE; π bấm SHIFT 7' });
    } else if (kind === 'sophuc') {
      const z = String(o.z || '(1+i)^4+(1-i)^2');
      B.push({ k: [kk('HOME'), kk('8')], ghi: 'Bấm HOME, rồi 8 để vào ứng dụng Complex (số phức); phím số này suy ra từ thứ tự các ứng dụng', chua: true });
      const ks = []; String(z).replace(/\s+/g, '').split('').forEach((ch) => { if (ch === 'i') ks.push(Object.assign(kp('i', 'fn'), { vang: 'i' })); else if (ch === '+') ks.push(kk('+')); else if (ch === '-') ks.push(kk('-')); else if (ch === '*') ks.push(kk('*')); else if (ch === '/') ks.push(kk('/')); else if (ch === '^') ks.push(kk('pow')); else if (ch === '(' || ch === ')') ks.push(kk(ch)); else if (/[0-9.]/.test(ch)) ks.push(kk(ch)); });
      ks.push(kk('EXE'));
      B.push({ k: ks, ghi: 'Nhập biểu thức số phức, i là phím (i); mũ nhập bằng phím x■ rồi ▶ để thoát ô. Bấm EXE', chua: true });
      B.push({ k: [kp('FORMAT')], ghi: 'Đổi kết quả sang dạng cực: bấm FORMAT chọn Polar Coord; về lại dạng a+bi chọn Rectangular Coord. Liên hợp, |z|, góc, phần thực, phần ảo nằm trong CATALOG nhóm Complex', chua: true });
    } else if (kind === 'coso') {
      const base = [2, 8, 10, 16].includes(Number(o.cs)) ? Number(o.cs) : 2, step = { 10: 0, 16: 1, 2: 2, 8: 3 }[base], src = String(o.bt || '11+1').replace(/\s+/g, '');
      B.push({ k: [kk('HOME'), kk('9')], ghi: 'Bấm HOME, rồi 9 để vào ứng dụng Base-N; phím số này suy ra từ thứ tự các ứng dụng. Mặc định là thập phân', chua: true });
      if (step) B.push({ k: Array.from({ length: step }, () => kp('FORMAT')), ghi: 'Đổi phương thức số: mỗi lần bấm máy chuyển Thập phân → Thập lục phân → Nhị phân → Bát phân; bấm ' + step + ' lần để vào ' + { 16: 'thập lục phân', 2: 'nhị phân', 8: 'bát phân' }[base], chua: true });
      const ks = []; (src.toLowerCase().match(TOKB) || []).forEach((t) => { if (/^[0-9a-f]+$/.test(t)) t.split('').forEach((c) => ks.push(/[0-9]/.test(c) ? kk(c) : kp(c.toUpperCase(), 'fn'))); else if (t === '+') ks.push(kk('+')); else if (t === '-') ks.push(kk('-')); else if (t === '*') ks.push(kk('*')); else if (t === '/') ks.push(kk('/')); else if (t === '(' || t === ')') ks.push(kk(t)); else ks.push(kp(t, 'fn')); });
      ks.push(kk('EXE'));
      B.push({ k: ks, ghi: 'Nhập phép tính (chữ A đến F là các phím chữ; hoặc CATALOG ▸ Hex Value). Phép and, or, xor, xnor, Not, Neg nằm trong menu Logic Operation. Bấm EXE', chua: true });
      B.push({ k: [kp('FORMAT')], ghi: 'Muốn xem kết quả ở cơ số khác: bấm phím đổi phương thức số (kết quả được chuyển ngay)', chua: true });
    } else if (kind === 'tamgiac') {
      const m = ['ccg', 'ccc', 'heron'].includes(o.tgm) ? o.tgm : 'ccg', p = nums2(o.p || (m === 'ccg' ? '5 5 70' : '3 4 5'));
      B.push({ k: m === 'ccg' ? [kk('HOME'), kp('÷'), kk('3'), kk('1'), kk('1')] : [kk('HOME'), kp('÷'), kk('3'), kk(m === 'heron' ? '2' : '4')], ghi: m === 'ccg' ? 'Bấm HOME, ÷ vào MathExplorer, 3 chọn Triangle, rồi 1 1 chọn dạng biết hai cạnh và góc xen giữa' : m === 'heron' ? 'Bấm HOME, ÷ vào MathExplorer, 3 chọn Geometry, rồi 2 chọn Heron’s Formula (diện tích khi biết ba cạnh)' : 'Bấm HOME, ÷ vào MathExplorer, 3 chọn Triangle, rồi 4 chọn tìm ba góc khi biết ba cạnh', chua: m === 'heron' });
      const ks = []; p.slice(0, 3).forEach((v) => { nhapNeg(v).forEach((k) => ks.push(k)); ks.push(kk('EXE')); });
      B.push({ k: ks, ghi: m === 'ccg' ? 'Nhập hai cạnh rồi góc xen giữa (độ), mỗi giá trị kết thúc bằng EXE' : 'Nhập ba cạnh, mỗi cạnh kết thúc bằng EXE', chua: m === 'ccg' });
      B.push({ k: [kk('EXE')], ghi: 'Bấm EXE để xem kết quả; ▼ xem tiếp các đại lượng. Nếu ba cạnh không tạo được tam giác, máy báo lỗi' });
    } else if (kind === 'tgdeu' || kind === 'cungtron' || kind === 'khoangcach') {
      const p = nums2(o.p), me = [kk('HOME'), kp('÷'), kk('3')];
      const nhapP = (v) => { const ks = []; v.forEach((x) => { nhapNeg(x).forEach((k) => ks.push(k)); ks.push(kk('EXE')); }); return ks; };
      if (kind === 'tgdeu') {
        const a = p.length ? p[0] : 5;
        B.push({ k: me.concat([kk('5'), kk('1')]), ghi: 'Bấm HOME, ÷ vào MathExplorer, 3 chọn Geometry, 5 chọn Equilateral Triangle (tam giác đều), 1 là tính chiều cao' });
        B.push({ k: nhapP([a]).concat([kk('EXE')]), ghi: 'Nhập độ dài cạnh a = ' + a + ' rồi EXE để có chiều cao', chua: true });
        B.push({ k: [kk('BACK'), kk('BACK'), kk('3')].concat(nhapP([a]), [kk('EXE')]), ghi: 'Muốn tính diện tích: bấm BACK hai lần rồi 3 (Area), nhập lại cạnh và EXE', chua: true });
      } else if (kind === 'cungtron') {
        const [R, n] = p.length >= 2 ? p : [5, 60];
        B.push({ k: me.concat([kk('6'), kk('2')]), ghi: 'Bấm HOME, ÷ vào MathExplorer, 3 chọn Geometry, 6 chọn Sector, 2 tính độ dài cung tròn' });
        B.push({ k: nhapP([R, n]).concat([kk('EXE')]), ghi: 'Nhập bán kính Radius = ' + R + ' và số đo góc ở tâm = ' + n + '° (mỗi giá trị kết thúc bằng EXE) rồi EXE; bấm S⇔D để đổi giữa dạng π và số thập phân', chua: true });
        B.push({ k: [kk('BACK'), kk('BACK'), kk('3')].concat(nhapP([R, n]), [kk('EXE')]), ghi: 'Muốn tính diện tích hình quạt: BACK hai lần rồi 3 (Area of Sector), nhập lại bán kính, góc ở tâm và EXE', chua: true });
      } else {
        const q = p.length >= 4 ? p : [1, 2, 4, 6];
        B.push({ k: me.concat([kk('3'), kk('1')]), ghi: 'Bấm HOME, ÷ vào MathExplorer, 3 chọn Geometry, 3 chọn Distance, 1 là khoảng cách giữa hai điểm', chua: true });
        B.push({ k: nhapP(q).concat([kk('EXE')]), ghi: 'Nhập tọa độ điểm thứ nhất (x₁, y₁) rồi điểm thứ hai (x₂, y₂), mỗi giá trị kết thúc bằng EXE, rồi EXE để có khoảng cách', chua: true });
      }
    } else if (kind === 'xucxac') {
      const dongXu = o.mo === 'dongxu', p = nums2(o.p), k = Math.round(p.length ? p[0] : (dongXu ? 2 : 1)), n = Math.round(p.length > 1 ? p[1] : 150);
      B.push({ k: [kk('HOME'), kp('×'), kk(dongXu ? '2' : '1')], ghi: 'Bấm HOME, × vào Math Box, rồi ' + (dongXu ? '2 chọn Coin Toss (tung đồng xu)' : '1 chọn Dice Roll (tung xúc xắc)') });
      B.push({ k: [kk('OK'), kk(String(k))].concat(nhapNeg(String(n)), [kk('OK')]), ghi: 'Bấm OK, chọn số ' + (dongXu ? 'đồng xu' : 'xúc xắc') + ' là ' + k + '; ở mục Attempts nhập số lần ' + n + ' (tối đa 250); mục Same Result giữ Off; bấm OK', chua: true });
      B.push({ k: [kk('EXE')], ghi: 'Bấm EXE để thực hiện tung; máy hiển thị kết quả theo tần số hoặc tần số tương đối (đổi bằng phím số 1 hoặc 2 trên màn hình kết quả). Mỗi lần tung cho kết quả khác nhau', chua: true });
    } else if (kind === 'nto') {
      const n = String(o.n === undefined || o.n === '' ? 1014 : o.n);
      B.push({ k: so(n).concat([kk('EXE')]), ghi: 'Nhập số nguyên dương (tối đa 10 chữ số) rồi bấm EXE' });
      B.push({ k: [kp('FORMAT')], ghi: 'Bấm FORMAT (hoặc OPTN) rồi chọn Prime Factor để phân tích ra thừa số nguyên tố. Quay lại bằng EXE. Thừa số từ 1 018 081 trở lên máy đặt trong ngoặc, không phân tích tiếp', chua: true });
    } else if (kind === 'chiadu') {
      const a = String(o.a === undefined || o.a === '' ? 17 : o.a), b = String(o.b === undefined || o.b === '' ? 5 : o.b);
      B.push({ k: so(a).concat([kp('CATALOG'), kk('4'), kk('1')], so(b), [kk('EXE')]), ghi: 'Nhập số bị chia, chọn ÷R (CATALOG, nhóm Func Analysis, mục Remainder), nhập số chia rồi EXE. Máy hiển thị thương và số dư; thương lưu ở biến E, số dư ở biến F', chua: true });
    } else if (kind === 'tyle') {
      const t = String(o.tl || '3 8 12').split(/[\s;]+/).filter(Boolean), kieu = o.kieu === 'cx' ? 'cx' : 'xd';
      B.push({ k: [kk('HOME'), kk('-')], ghi: 'Bấm HOME, rồi phím − để vào ứng dụng Ratio (tỉ lệ thức)' });
      B.push({ k: [kk('OK')], ghi: 'Chọn ' + (kieu === 'xd' ? 'A:B=X:D' : 'A:B=C:X') + ' rồi bấm OK' });
      const ks = []; t.slice(0, 3).forEach((v) => { nhapNeg(v).forEach((k) => ks.push(k)); ks.push(kk('EXE')); });
      B.push({ k: ks, ghi: 'Nhập các hệ số ' + (kieu === 'xd' ? 'A, B, D' : 'A, B, C') + ', mỗi số kết thúc bằng EXE (hệ số bằng 0 gây Math ERROR)' });
      B.push({ k: [kk('EXE')], ghi: 'Bấm EXE để xem giá trị X' });
    } else if (kind === 'matran') {
      const A = parseMat(o.ma || '2 1;1 1'), M2 = parseMat(o.mb || '2 -1;-1 2'), p = o.mphep || 'tich', hai = ['tich', 'tong', 'hieu'].includes(p);
      const nhapM = (M) => { const ks = []; M.forEach((r) => r.forEach((x) => { nhapNeg(qs(x)).forEach((k) => ks.push(k)); ks.push(kk('EXE')); })); return ks; };
      B.push({ k: [kk('HOME'), kk('0')], ghi: 'Bấm HOME, rồi phím 0 để vào ứng dụng Matrix (tối đa 4 hàng 4 cột; phím số này suy ra từ thứ tự các ứng dụng)', chua: true });
      const luu = (nhan, M, idx) => { const ks = [kp('TOOLS'), kk('1')]; for (let j = 0; j < idx; j++) ks.push(kk('DOWN')); ks.push(kk('OK'), kk('OK')); return ks.concat(nhapM(M), [kk('AC')]); };
      B.push({ k: luu('A', A, 0), ghi: 'Lưu MatA (' + A.length + '×' + A[0].length + '): mở danh sách biến ma trận, chọn MatA, OK, giữ đúng số hàng và cột, nhập các phần tử theo từng hàng (mỗi phần tử kết thúc bằng EXE), rồi AC để về màn hình tính', chua: true });
      if (hai) B.push({ k: luu('B', M2, 1), ghi: 'Lưu MatB tương tự (chọn MatB ở dòng thứ hai của danh sách)', chua: true });
      const matA = [kp('CATALOG'), kk('1'), kk('2')], matB = [kp('CATALOG'), kk('1'), kk('3')];
      let ks = [];
      if (p === 'tich') ks = matA.concat([kk('*')], matB); else if (p === 'tong') ks = matA.concat([kk('+')], matB); else if (p === 'hieu') ks = matA.concat([kk('-')], matB);
      else if (p === 'binhphuong') ks = matA.concat([kk('x²')]); else if (p === 'nghich') ks = matA.concat([kp('x⁻¹','fn')]); else if (p === 'det') ks = [kp('CATALOG'), kk('1'), kk('1'), kk('1')].concat(matA); else ks = [kp('CATALOG'), kk('1'), kk('1'), kk('2')].concat(matA);
      ks.push(kk('EXE'));
      B.push({ k: ks, ghi: 'Nhập phép tính (MatA, MatB lấy trong CATALOG nhóm Matrix; định thức, chuyển vị, nghịch đảo nằm ở nhóm Matrix Calc) rồi EXE; kết quả hiện ở màn hình MatAns', chua: true });
    } else {
      const a = String(o.a || 193019541975), b = String(o.b || 78910);
      B.push({ k: [kk('HOME'), kk('4')], ghi: 'Bấm HOME, rồi phím số 4 để vào ứng dụng Spreadsheet (bảng tính)' });
      B.push({ k: so(a).concat([kk('EXE')], so(b), [kk('EXE')]), ghi: 'Nhập số bị chia a vào ô A1 và số chia b vào ô A2, mỗi số kết thúc bằng EXE' });
      B.push({ k: [kp('TOOLS'), kk('1')], ghi: 'Con trỏ tự nhảy tới A3: bấm TOOLS 1 (Fill Formula), nhập công thức =A1−A2×Int(A1÷A2), phạm vi A3:A6, rồi chọn Xác nhận (OK)', chua: true });
      B.push({ k: [kk('OK')], ghi: 'Cột A từ A3 trở đi là các số dư liên tiếp; số dư khác 0 cuối cùng là ƯCLN. Nếu chưa đủ, tăng phạm vi (ví dụ A3:A10), Error do chia cho 0 là bình thường' });
    }
  }
  function buoc(o) {
    const kind = o.loai || 'tinh', B = [];
    const nums = (s) => String(s).split(/[;\s]+/).filter(Boolean);
    const nhap = (v) => { const ks = []; for (const ch of String(v)) { if (ch === '-') ks.push(Object.assign(kk('neg'), { vang: '(−)', sh: false })); else if (/[0-9.]/.test(ch)) ks.push(kk(ch)); } return ks; };
    if (LOAI2.includes(kind)) {
      buoc2(o, B);
    } else if (kind === 'tinh') {
      const ks = phim(o.bt || '0', o.may);
      if (o.goc === 'rad') B.push({ k: [Object.assign(kk('HOME'), { l: 'SETTINGS' }), kk('1'), kk('2'), kk('2')], ghi: 'Đặt đơn vị góc là Radian: SETTINGS, rồi 1 (System Settings), 2 (Angle Unit), 2 (Radian); muốn quay về độ thì chọn 1 ở bước cuối' });
      B.push({ k: ks, ghi: 'Nhập biểu thức rồi bấm EXE. Phân số, số mũ, căn có ô nhập riêng: bấm ▶ để thoát ô, sang phần tiếp theo. Bấm S⇔D (hoặc FORMAT) để đổi kết quả giữa phân số và số thập phân' });
    } else if (kind === 'bpt2' || (MENU[kind] && o.may !== 'thuong')) {
      // bản PLUS (hdsd880plus.bitexedu.com, mục Học tập theo lớp): sau HOME bấm số chọn ứng dụng
      const NAV = { pt2: ['6', '2', '1'], pt3: ['6', '2', '2'], he2: ['6', '1', '1'], he3: ['6', '1', '2'], solver: ['6', '3'], bpt2: ['7', '1'] }[kind];
      const APP = NAV[0] === '7' ? 'Inequation (Bất phương trình)' : 'Equation (Phương trình)';
      const CHON = { pt2: 'Polynomial (2), bậc 2 (1)', pt3: 'Polynomial (2), bậc 3 (2)', he2: 'Simul Equation (1), 2 ẩn (1)', he3: 'Simul Equation (1), 3 ẩn (2)', solver: 'Solver (3)', bpt2: 'ax²+bx+c (1)' }[kind];
      B.push({ k: [kk('HOME')].concat(NAV.map((d) => kk(d))), ghi: 'Bấm HOME, rồi bấm số ' + NAV[0] + ' chọn ứng dụng ' + APP + ', tiếp theo bấm số chọn ' + CHON, chua: kind === 'pt3' || kind === 'he3' });
      if (kind === 'bpt2') {
        const DAU = { '>': '1', '<': '2', '≥': '3', '≤': '4' }, d = DAU[o.dau] ? o.dau : '≥';
        B.push({ k: [kk(DAU[d])], ghi: 'Chọn dạng ax²+bx+c ' + d + ' 0 bằng phím số ' + DAU[d] + ' (1: >, 2: <, 3: ≥, 4: ≤)' });
      }
      const cs = nums(o.he || '1 -5 4');
      const ks = []; cs.forEach((c) => { nhap(c).forEach((x) => { if (x.vang) { ks.push(kk('SHIFT')); } ks.push(Object.assign({}, x)); }); ks.push(kk('EXE')); });
      B.push({ k: ks, ghi: kind === 'solver' ? 'Nhập phương trình, rồi EXE' : 'Nhập lần lượt các hệ số (từ bậc cao nhất xuống hệ số tự do), mỗi hệ số kết thúc bằng EXE; số âm: SHIFT rồi phím −' });
      if (kind === 'bpt2') B.push({ k: [kk('EXE')], ghi: 'Bấm EXE để hiển thị tập nghiệm. Muốn đổi dạng bất phương trình: bấm phím Back (⮌) rồi chọn lại' });
      else {
        B.push({ k: [kk('EXE')], ghi: 'Bấm EXE để hiển thị nghiệm' });
        B.push({ k: [kk('DOWN')], ghi: (kind === 'pt2' ? 'Bấm ▼ (hoặc EXE) để xem lần lượt nghiệm tiếp theo, rồi tọa độ nhỏ nhất (hoặc lớn nhất) của parabol y = ax² + bx + c' : 'Bấm ▼ (hoặc EXE) để xem lần lượt các nghiệm còn lại') });
      }
    } else if (MENU[kind]) {
      B.push({ k: [kk('HOME')], ghi: 'Bấm HOME để mở menu các ứng dụng' });
      B.push({ k: [kk('UP'), kk('DOWN'), kk('LEFT'), kk('RIGHT'), kk('OK')], ghi: 'Dùng các phím mũi tên chọn biểu tượng ứng dụng Equation (Phương trình), rồi bấm OK' });
      B.push({ k: [kk('DOWN'), kk('OK')], ghi: MENU[kind][2] + ' (chọn bằng ▲ ▼ rồi bấm OK)' });
      if (MENU[kind][3]) B.push({ k: [kk('DOWN'), kk('OK')], ghi: MENU[kind][3] + ' (chọn bằng ▲ ▼ rồi bấm OK)' });
      const cs = nums(o.he || '1 -5 6');
      const ks = []; cs.forEach((c) => { nhap(c).forEach((x) => { if (x.vang) { ks.push(kk('SHIFT')); } ks.push(Object.assign({}, x)); }); ks.push(kk('EXE')); });
      B.push({ k: ks, ghi: kind === 'solver' ? 'Nhập phương trình, rồi EXE' : 'Nhập lần lượt các hệ số (từ bậc cao nhất xuống hệ số tự do) vào bộ soạn thảo hệ số, mỗi hệ số kết thúc bằng EXE; số âm: SHIFT rồi phím −' });
      B.push({ k: [kk('EXE')], ghi: 'Bấm EXE để hiển thị nghiệm' });
      B.push({ k: [kk('DOWN')], ghi: (kind === 'pt2' ? 'Bấm ▼ (hoặc EXE) để xem lần lượt nghiệm tiếp theo, rồi tọa độ nhỏ nhất (hoặc lớn nhất) của parabol y = ax² + bx + c' : 'Bấm ▼ (hoặc EXE) để xem lần lượt các nghiệm còn lại') });
    }
    return B;
  }

  // tập nghiệm bất phương trình bậc hai, viết như màn hình Casio: x≤1, 4≤x ; 1≤x≤4 ; ∅ ; mọi x
  function bptKq(a, b, c, d) {
    if (![a, b, c].every(Number.isFinite) || a === 0) return { ok: false, error: 'Math ERROR' };
    const strict = d === '>' || d === '<', pos = d === '>' || d === '≥';
    const D = b * b - 4 * a * c, f = (x) => show(x);
    const ge = (t) => (strict ? t.replace(/≤/g, '<').replace(/≥/g, '>') : t);
    // dấu của tam thức cùng dấu a ngoài hai nghiệm
    const ngoai = (a > 0) === pos;
    if (D < 0) return { ok: true, text: ngoai ? 'mọi x' : '∅ (vô nghiệm)' };
    const x1 = (-b - Math.sqrt(D) * Math.sign(a)) / (2 * a), x2 = (-b + Math.sqrt(D) * Math.sign(a)) / (2 * a);
    const lo = Math.min(x1, x2), hi = Math.max(x1, x2);
    if (D === 0) {
      if (ngoai) return { ok: true, text: strict ? 'x ≠ ' + f(lo) : 'mọi x' };
      return { ok: true, text: strict ? '∅ (vô nghiệm)' : 'x = ' + f(lo) };
    }
    if (ngoai) return { ok: true, text: ge('x≤' + f(lo) + ', ' + f(hi) + '≤x') };
    return { ok: true, text: ge(f(lo) + '≤x≤' + f(hi)) };
  }
  function ketQua(o) {
    const kind = o.loai || 'tinh';
    if (LOAI2.includes(kind)) return ketQua2(Object.assign({}, o, { loai: kind }));
    if (kind === 'tinh') { const r = tinh(o.bt || '0', { rad: o.goc === 'rad' }); return r.ok ? { dong: [{ l: (o.bt || '').replace(/\*/g, '×').replace(/sqrt/g, '√').replace(/(?<=[\d)a-z])-/g, '−').replace(/pi/g, 'π'), r: false }, { l: r.text, r: true }], dec: r.frac && r.dec !== r.frac ? r.dec : null } : { loi: r.error, dong: [{ l: o.bt || '', r: false }, { l: r.error, r: true }] }; }
    const cs = String(o.he || '').split(/[;\s]+/).filter(Boolean).map(Number);
    if (kind === 'bpt2') {
      const [a, b, c] = cs, d = ['>', '<', '≥', '≤'].includes(o.dau) ? o.dau : '≥';
      const r = bptKq(a, b, c, d);
      return r.ok ? { dong: [{ l: 'ax²+bx+c ' + d + ' 0', r: false }, { l: r.text, r: true }] } : { loi: r.error, dong: [{ l: r.error, r: true }] };
    }
    if (kind === 'pt2' || kind === 'pt3') { const r = giaiPT(cs); return r.ok ? { dong: r.nghiem.map((x, i) => ({ l: 'x' + (i + 1) + ' = ' + x.s, r: true })) } : { loi: r.error, dong: [{ l: r.error, r: true }] }; }
    if (kind === 'he2' || kind === 'he3') { const n = kind === 'he2' ? 2 : 3, m = []; for (let i = 0; i < n; i++) m.push(cs.slice(i * (n + 1), (i + 1) * (n + 1))); const r = giaiHe(m); return r.ok ? { dong: r.nghiem.map((x) => ({ l: x.ten + ' = ' + x.s, r: true })) } : { loi: r.error, dong: [{ l: r.error, r: true }] }; }
    return { dong: [{ l: o.bt || '', r: false }] };
  }

  // ---------- Hình phím bấm (SVG) ----------
  const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const FONT = "'Segoe UI', 'Helvetica Neue', Arial, sans-serif";
  const COL = { num: ['#2b2f36', '#fff'], op: ['#3a3f48', '#fff'], fn: ['#454b55', '#fff'], ctl: ['#1f232a', '#fff'], nav: ['#303640', '#fff'], shift: ['#d9bf8a', '#222'], vang: ['#454b55', '#fff'] };
  function keySvg(k, x, y, kw, kh, fs) {
    const c = COL[k.t] || COL.fn;
    const w = Math.max(kw, k.l.length * fs * 0.62 + 12);
    let s = '';
    if (k.vang) s += `<text x="${x + w / 2}" y="${y - 3}" text-anchor="middle" font-family="${FONT}" font-size="${fs * 0.72}" fill="#c58b1c" font-weight="700">${esc(k.vang)}</text>`;
    s += `<rect x="${x}" y="${y}" width="${w}" height="${kh}" rx="${kh * 0.3}" fill="${c[0]}" stroke="${k.chua ? '#e0a800' : '#111'}" stroke-width="${k.chua ? 1.6 : 1}"${k.chua ? ' stroke-dasharray="3 2"' : ''}/>`;
    s += `<text x="${x + w / 2}" y="${y + kh / 2}" text-anchor="middle" dominant-baseline="central" font-family="${FONT}" font-size="${fs}" font-weight="600" fill="${c[1]}">${esc(k.l)}</text>`;
    if (k.ghi) s += `<text x="${x + w / 2}" y="${y + kh + fs * 0.9}" text-anchor="middle" font-family="${FONT}" font-size="${fs * 0.7}" fill="#555">${esc(k.ghi)}</text>`;
    return { svg: s, w };
  }
  function render(o, w, h) {
    w = w || o.w || 460;
    const errs = [], out = [];
    const fs = o.fs || 13, kh = fs * 2.1, kw = fs * 2.4, gap = 6, pad = 12;
    let y = pad + 4;
    const tieude = o.tieude === undefined ? (HEADS[o.loai || 'tinh'] || '') : o.tieude;
    try {
      if (tieude) {
        // tiêu đề dài: xuống dòng theo bề rộng khung (chữ đậm ~0,6 em mỗi kí tự)
        const tl = []; let cur = '';
        (tieude + ' — Casio fx-880BTG').split(' ').forEach((wd) => { if (cur && (cur + ' ' + wd).length > (w - 2 * pad) / (fs * 1.15 * 0.6)) { tl.push(cur); cur = wd; } else cur += (cur ? ' ' : '') + wd; });
        if (cur) tl.push(cur);
        tl.forEach((ln, j) => out.push(`<text x="${pad}" y="${y + fs + j * fs * 1.45}" font-family="${FONT}" font-size="${fs * 1.15}" font-weight="700" fill="#1a3b66">${esc(ln)}</text>`));
        y += fs * 2.2 + (tl.length - 1) * fs * 1.45;
      }
      const B = buoc(o);
      B.forEach((b, i) => {
        // số thứ tự và lời
        out.push(`<circle cx="${pad + fs * 0.7}" cy="${y + fs * 0.7}" r="${fs * 0.7}" fill="#1a5fb4"/><text x="${pad + fs * 0.7}" y="${y + fs * 0.7}" text-anchor="middle" dominant-baseline="central" font-family="${FONT}" font-size="${fs * 0.85}" font-weight="700" fill="#fff">${i + 1}</text>`);
        const lines = []; let cur = '';
        String(b.ghi || '').split(' ').forEach((wd) => { if ((cur + ' ' + wd).length > (w - 2 * pad - fs * 2.2) / (fs * 0.52)) { lines.push(cur); cur = wd; } else cur += (cur ? ' ' : '') + wd; });
        if (cur) lines.push(cur);
        lines.forEach((ln, j) => out.push(`<text x="${pad + fs * 2}" y="${y + fs * 0.9 + j * fs * 1.25}" font-family="${FONT}" font-size="${fs}" fill="#222">${esc(ln)}</text>`));
        y += lines.length * fs * 1.25 + 6 + (b.k.some((k) => k.vang) ? fs * 0.9 : 0);
        let x = pad + fs * 2;
        b.k.forEach((k) => {
          const kw2 = Math.max(kw, k.l.length * fs * 0.62 + 12);
          if (x + kw2 > w - pad) { x = pad + fs * 2; y += kh + gap + fs * 1.3; }
          const r = keySvg(k, x, y, kw, kh, fs);
          out.push(r.svg); x += r.w + gap;
        });
        y += kh + gap + fs * 1.1;
      });
      // màn hình
      const kq = ketQua(o);
      // dòng màn hình dài hơn bề rộng màn hình: xuống dòng (Consolas ~0,55 em mỗi kí tự)
      const toiDa = Math.max(12, Math.floor((w - 2 * pad - 20) / (fs * 1.25 * 0.55)));
      kq.dong = [].concat(...kq.dong.map((d) => {
        if (d.l.length <= toiDa) return [d];
        const ra = []; let cur = '';
        d.l.split(' ').forEach((wd) => { if (cur && (cur + ' ' + wd).length > toiDa) { ra.push(cur); cur = wd; } else cur += (cur ? ' ' : '') + wd; });
        if (cur) ra.push(cur);
        return ra.map((l) => Object.assign({}, d, { l }));
      }));
      const lh = fs * 1.5, boxH = Math.max(2, kq.dong.length) * lh + fs * 1.4 + (kq.dec ? fs * 1.1 : 0); // dòng "≈ …" riêng ở đáy
      out.push(`<rect x="${pad}" y="${y}" width="${w - 2 * pad}" height="${boxH}" rx="8" fill="#d8e4cf" stroke="#2b2f36" stroke-width="2"/>`);
      out.push(`<text x="${pad + 8}" y="${y + fs * 0.95}" font-family="Consolas, monospace" font-size="${fs * 0.7}" fill="#3a4a3a">${o.goc === 'rad' ? 'RAD' : 'DEG'}  MathI</text>`);
      kq.dong.forEach((d, i) => out.push(`<text x="${d.r ? w - pad - 10 : pad + 10}" y="${y + fs * 1.5 + (i + 0.55) * lh}" text-anchor="${d.r ? 'end' : 'start'}" font-family="Consolas, monospace" font-size="${fs * 1.25}" fill="${kq.loi ? '#a02020' : '#1c261c'}">${esc(d.l)}</text>`));
      if (kq.dec) out.push(`<text x="${w - pad - 10}" y="${y + boxH - 6}" text-anchor="end" font-family="Consolas, monospace" font-size="${fs * 0.85}" fill="#3a4a3a">≈ ${esc(kq.dec)}</text>`);
      y += boxH + pad;
      if (kq.loi) errs.push(kq.loi);
      o.h = Math.ceil(y); h = o.h;
    } catch (e) { errs.push(e.message || String(e)); }
    return { svg: out.join(''), labels: [], errors: errs };
  }

  const G = [['Hướng dẫn bấm máy Casio fx-880BTG', 'may', {
    bamTinh: ['Bấm máy: tính biểu thức', { ve: 'bam', loai: 'tinh', bt: '(3/4+1/2)*sqrt(16)-2^3', goc: 'deg', fs: 13, w: 520, h: 300 }],
    bamTrig: ['Bấm máy: lượng giác (độ)', { ve: 'bam', loai: 'tinh', bt: 'sin(30)+cos(60)', goc: 'deg', fs: 13, w: 520, h: 300 }],
    bamPT2: ['Bấm máy: giải phương trình bậc hai', { ve: 'bam', loai: 'pt2', he: '1 -5 6', fs: 13, w: 520, h: 320 }],
    bamPT3: ['Bấm máy: giải phương trình bậc ba', { ve: 'bam', loai: 'pt3', he: '1 -6 11 -6', fs: 13, w: 520, h: 330 }],
    bamBPT: ['Bấm máy: giải bất phương trình bậc hai', { ve: 'bam', loai: 'bpt2', he: '1 -5 4', dau: '≥', fs: 13, w: 520, h: 320 }],
    bamTK: ['Bấm máy: thống kê một biến', { ve: 'bam', loai: 'thongke', dl: '1:1 2:2 3:1 4:2 5:2 6:2 7:3 8:4 9:2 10:1', fs: 13, w: 560, h: 420 }],
    bamVec: ['Bấm máy: véc-tơ (tổng, hiệu)', { ve: 'bam', loai: 'vec', phep: 'tong', va: '-2 1', vb: '1 3', vc: '3 -2', hs: '1 -3 4', fs: 13, w: 560, h: 420 }],
    bamVecDot: ['Bấm máy: tích vô hướng, góc, độ dài véc-tơ', { ve: 'bam', loai: 'vec', phep: 'goc', va: '-2 1', vb: '1 3', fs: 13, w: 560, h: 380 }],
    bamBang: ['Bấm máy: bảng giá trị hàm số', { ve: 'bam', loai: 'bang', bt: 'x^2+1', ta: '-1', tb: '1', bc: '0.5', fs: 13, w: 560, h: 420 }],
    bamDoi: ['Bấm máy: phân số → hỗn số, thập phân', { ve: 'bam', loai: 'doi', dang: 'hon', so: '29/8', fs: 13, w: 520, h: 330 }],
    bamEuclid: ['Bấm máy: ƯCLN bằng thuật toán Euclid (bảng tính)', { ve: 'bam', loai: 'euclid', a: '193019541975', b: '78910', fs: 13, w: 560, h: 430 }],
    bamNTo: ['Bấm máy: phân tích ra thừa số nguyên tố', { ve: 'bam', loai: 'nto', n: '1014', fs: 13, w: 520, h: 300 }],
    bamChiaDu: ['Bấm máy: phép chia có dư ÷R', { ve: 'bam', loai: 'chiadu', a: '17', b: '5', fs: 13, w: 520, h: 280 }],
    bamTyLe: ['Bấm máy: giải tỉ lệ thức A:B = X:D', { ve: 'bam', loai: 'tyle', kieu: 'xd', tl: '3 8 12', fs: 13, w: 520, h: 330 }],
    bamMatTran: ['Bấm máy: nhân hai ma trận', { ve: 'bam', loai: 'matran', mphep: 'tich', ma: '2 1;1 1', mb: '2 -1;-1 2', fs: 13, w: 560, h: 420 }],
    bamDaoHam: ['Bấm máy: đạo hàm tại một điểm, tiếp tuyến', { ve: 'bam', loai: 'daoham', bt: 'x^3-3x^2+4', xa: '1', fs: 13, w: 560, h: 420 }],
    bamTichPhan: ['Bấm máy: tích phân xác định', { ve: 'bam', loai: 'tichphan', bt: 'x^2+1', xa: '0', xb: '2', fs: 13, w: 560, h: 340 }],
    bamTong: ['Bấm máy: tổng Σ của dãy số', { ve: 'bam', loai: 'tong', bt: '2*3^(x-1)', xa: '1', xb: '9', fs: 13, w: 560, h: 320 }],
    bamGhepNhom: ['Bấm máy: số liệu ghép nhóm', { ve: 'bam', loai: 'ghepnhom', gb: '0 240 40', gf: '11 10 6 8 4 1', fs: 13, w: 560, h: 440 }],
    bamXSDL: ['Bấm máy: nhân xác suất hai biến cố độc lập', { ve: 'bam', loai: 'xsdl', p: '0.8 0.85', fs: 13, w: 520, h: 280 }],
    bamXSTP: ['Bấm máy: xác suất toàn phần', { ve: 'bam', loai: 'xstp', p: '0.6 0.2 0.6', fs: 13, w: 520, h: 280 }],
    bamFib: ['Bấm máy: tổng dãy Fibonacci trên bảng tính', { ve: 'bam', loai: 'bangtinh', ts: 'fib', p: '9', fs: 13, w: 560, h: 380 }],
    bamCSC: ['Bấm máy: tổng cấp số cộng trên bảng tính', { ve: 'bam', loai: 'bangtinh', ts: 'csc', p: '10000 1000 14', fs: 13, w: 560, h: 380 }],
    bamGioiHan: ['Bấm máy: dự đoán giới hạn bằng bảng giá trị', { ve: 'bam', loai: 'gioihan', bt: '(sqrt(x+9)*6-18)/x', xa: '0', fs: 13, w: 560, h: 420 }],
    bamLuongGiac: ['Bấm máy: giá trị lượng giác', { ve: 'bam', loai: 'luonggiac', ham: 'sin', gt: '41 32 57', dv: 'dms', fs: 13, w: 560, h: 320 }],
    bamSoPhuc: ['Bấm máy: tính toán số phức', { ve: 'bam', loai: 'sophuc', z: '(1+i)^4+(1-i)^2', fs: 13, w: 560, h: 360 }],
    bamCoSo: ['Bấm máy: tính toán nhị phân, thập lục phân (Base-N)', { ve: 'bam', loai: 'coso', cs: '2', bt: '11+1', fs: 13, w: 560, h: 360 }],
    bamTamGiac: ['Bấm máy: giải tam giác', { ve: 'bam', loai: 'tamgiac', tgm: 'ccg', p: '5 5 70', fs: 13, w: 560, h: 340 }],
    bamTgDeu: ['Bấm máy: tam giác đều', { ve: 'bam', loai: 'tgdeu', p: '5', fs: 13, w: 560, h: 340 }],
    bamCungTron: ['Bấm máy: độ dài cung tròn, diện tích hình quạt', { ve: 'bam', loai: 'cungtron', p: '5 60', fs: 13, w: 560, h: 360 }],
    bamKhoangCach: ['Bấm máy: khoảng cách hai điểm', { ve: 'bam', loai: 'khoangcach', p: '1 2 4 6', fs: 13, w: 560, h: 300 }],
    bamXucXac: ['Bấm máy: mô phỏng tung xúc xắc', { ve: 'bam', loai: 'xucxac', mo: 'xucxac', p: '1 150', fs: 13, w: 560, h: 340 }],
    bamHe2: ['Bấm máy: giải hệ hai phương trình', { ve: 'bam', loai: 'he2', he: '2 1 5 1 -1 1', fs: 13, w: 520, h: 330 }],
  }]];
  const KINDS = {}, MON = {};
  G.forEach((g) => { for (const k in g[2]) { KINDS[k] = g[2][k]; MON[k] = g[1]; } });
  const FIELDS = {
    bam: [
      ['loai', 'Dạng bài', 'sel', { tinh: 'Tính biểu thức', pt2: 'Phương trình bậc 2', pt3: 'Phương trình bậc 3', he2: 'Hệ 2 phương trình 2 ẩn', he3: 'Hệ 3 phương trình 3 ẩn', bpt2: 'Bất phương trình bậc 2', thongke: 'Thống kê một biến', vec: 'Véc-tơ', bang: 'Bảng giá trị hàm số (Table)', doi: 'Đổi phân số, hỗn số, thập phân tuần hoàn', euclid: 'ƯCLN bằng Euclid (bảng tính)', nto: 'Phân tích thừa số nguyên tố', chiadu: 'Chia có dư ÷R', tyle: 'Tỉ lệ thức (Ratio)', matran: 'Ma trận', daoham: 'Đạo hàm tại một điểm', tichphan: 'Tích phân xác định', tong: 'Tổng Σ', ghepnhom: 'Số liệu ghép nhóm', xsdl: 'Xác suất nhân (độc lập)', xstp: 'Xác suất toàn phần', bangtinh: 'Dãy số trên bảng tính', gioihan: 'Dự đoán giới hạn (Table)', luonggiac: 'Lượng giác, góc độ phút giây', sophuc: 'Số phức', coso: 'Cơ số n (Base-N)', tamgiac: 'Giải tam giác', tgdeu: 'Tam giác đều', cungtron: 'Cung tròn, hình quạt', khoangcach: 'Khoảng cách hai điểm', xucxac: 'Tung xúc xắc, đồng xu' }],
      ['mo', 'Mô phỏng', 'sel', { xucxac: 'Tung xúc xắc', dongxu: 'Tung đồng xu' }],
      ['ham', 'Hàm lượng giác', 'sel', { sin: 'sin', cos: 'cos', tan: 'tan', asin: 'sin⁻¹', acos: 'cos⁻¹', atan: 'tan⁻¹' }],
      ['gt', 'Số đo góc hoặc giá trị (độ phút giây: 41 32 57)', 'text'],
      ['dv', 'Đơn vị góc', 'sel', { deg: 'Độ', rad: 'Radian', dms: 'Độ phút giây' }],
      ['z', 'Biểu thức số phức, i là đơn vị ảo (vd (1+i)^4+(1-i)^2)', 'text'],
      ['cs', 'Cơ số của phép tính', 'sel', { 2: 'Nhị phân (2)', 8: 'Bát phân (8)', 10: 'Thập phân (10)', 16: 'Thập lục phân (16)' }],
      ['tgm', 'Giải tam giác', 'sel', { ccg: 'Hai cạnh và góc xen giữa', ccc: 'Ba cạnh → ba góc', heron: 'Ba cạnh → diện tích (Heron)' }],
      ['gb', 'Ghép nhóm: Start End Step (vd 0 240 40)', 'text'],
      ['gf', 'Ghép nhóm: các tần số, cách nhau dấu cách', 'text'],
      ['p', 'Xác suất (P(A) P(B)) hoặc (P(A) P(B|A) P(B|Ā)) hoặc tham số dãy số', 'text'],
      ['ts', 'Dãy số', 'sel', { fib: 'Fibonacci (tham số: số số hạng)', csc: 'Cấp số cộng (u1 d n)', csn: 'Cấp số nhân (u1 q n)' }],
      ['xa', 'Điểm x₀ (đạo hàm) hoặc cận dưới / n bắt đầu', 'text'],
      ['xb', 'Cận trên / n kết thúc', 'text'],
      ['n', 'Số cần phân tích (tối đa 10 chữ số)', 'text'],
      ['tl', 'Tỉ lệ thức: các hệ số A B D (hoặc A B C), cách nhau dấu cách', 'text'],
      ['kieu', 'Dạng tỉ lệ thức', 'sel', { xd: 'A:B = X:D', cx: 'A:B = C:X' }],
      ['mphep', 'Phép toán ma trận', 'sel', { tich: 'MatA × MatB', tong: 'MatA + MatB', hieu: 'MatA − MatB', det: 'Định thức MatA', nghich: 'Nghịch đảo MatA', chuyenvi: 'Chuyển vị MatA', binhphuong: 'MatA bình phương' }],
      ['ma', 'MatA: các hàng cách nhau dấu ; (vd 2 1;1 1)', 'text'],
      ['mb', 'MatB', 'text'],
      ['dl', 'Dữ liệu thống kê: các giá trị cách nhau dấu cách; có tần số thì viết x:tần số (ví dụ 25:4 30:8)', 'text'],
      ['phep', 'Phép toán véc-tơ', 'sel', { tong: 'Tổ hợp k1·A + k2·B + k3·C', dot: 'Tích vô hướng A·B', cross: 'Tích có hướng A×B (3 chiều)', goc: 'Góc giữa A và B', dai: 'Độ dài |A|' }],
      ['va', 'Véc-tơ A (các tọa độ cách nhau dấu cách)', 'text'],
      ['vb', 'Véc-tơ B', 'text'],
      ['vc', 'Véc-tơ C', 'text'],
      ['hs', 'Hệ số k1 k2 k3 (cho phép tổ hợp)', 'text'],
      ['ta', 'Bảng giá trị: Start', 'text'],
      ['tb', 'Bảng giá trị: End', 'text'],
      ['bc', 'Bảng giá trị: Step', 'text'],
      ['dang', 'Đổi dạng số', 'sel', { hon: 'Phân số → hỗn số, thập phân', nhap: 'Hỗn số → phân số, thập phân', tuanhoan: 'Số thập phân tuần hoàn → phân số' }],
      ['so', 'Số cần đổi (29/8; 8 3/7; 0,(36))', 'text'],
      ['a', 'Euclid: số bị chia a', 'text'],
      ['b', 'Euclid: số chia b', 'text'],
      ['dau', 'Dấu bất phương trình (dạng bất phương trình bậc 2)', 'sel', { '>': 'ax²+bx+c > 0', '<': 'ax²+bx+c < 0', '≥': 'ax²+bx+c ≥ 0', '≤': 'ax²+bx+c ≤ 0' }],
      ['may', 'Kiểu máy', 'sel', { plus: 'fx-880BTG PLUS', thuong: 'fx-880BTG' }],
      ['bt', 'Biểu thức (dạng tính): ví dụ (3/4+1/2)*sqrt(16), C(10,3), sin(30)', 'text'],
      ['he', 'Hệ số, cách nhau dấu cách (bậc 2: a b c; bậc 3: a b c d; hệ: a b c… theo từng hàng)', 'text'],
      ['goc', 'Đơn vị góc', 'sel', { deg: 'Độ', rad: 'Radian' }],
      ['tieude', 'Tiêu đề (xoá để dùng tiêu đề mặc định)', 'text'],
      ['fs', 'Cỡ chữ', 'num'],
    ],
  };
  const api = { tinh, giaiPT, giaiHe, phim, buoc, ketQua, render, parse, GROUPS: G, KINDS, MON, FIELDS, HEADS, fieldUse: () => true, fieldLabel: (o, key, label) => label, HELP: { bam: 'Hướng dẫn các phím cần bấm trên máy Casio fx-880BTG, kèm màn hình kết quả (tính bằng chính ToanViet). Phím viền vàng nét đứt là phím chưa được đối chiếu với máy thật — hãy bấm thử trước khi dạy.' } };
  root.MayTinh = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);

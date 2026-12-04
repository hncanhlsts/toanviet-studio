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
        const names = ['arcsin', 'arccos', 'arctan', 'sin⁻¹', 'cos⁻¹', 'tan⁻¹', 'sqrt', 'cbrt', 'sin', 'cos', 'tan', 'asin', 'acos', 'atan', 'log', 'ln', 'lg', 'abs', 'exp', 'pi', 'Ans', 'nCr', 'nPr', 'gcd', 'lcm', 'C', 'P', 'e'];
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
        if (w === 'pi' || w === 'e' || w === 'Ans') return { k: 'c', v: w };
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
      case 'c': return n.v === 'pi' ? Math.PI : n.v === 'e' ? Math.E : (ctx.ans === undefined ? Q(0, 1) : ctx.ans);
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
      const v = ev(tree, { rad: !!opts.rad, ans: opts.ans });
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
    EXP10: K('×10ˣ', 'fn'), CATALOG: K('CATALOG', 'ctl'),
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
  const HEADS = { tinh: 'Tính giá trị biểu thức', pt2: 'Giải phương trình bậc hai', pt3: 'Giải phương trình bậc ba', he2: 'Giải hệ hai phương trình bậc nhất hai ẩn', he3: 'Giải hệ ba phương trình bậc nhất ba ẩn', solver: 'Giải phương trình bất kì (SOLVER)', bpt2: 'Giải bất phương trình bậc hai' };
  const MENU = { pt2: ['Polynomial', 'bậc 2', 'Chọn Polynomial', 'Chọn ax²+bx+c'], pt3: ['Polynomial', 'bậc 3', 'Chọn Polynomial', 'Chọn ax³+bx²+cx+d'], he2: ['Simul Equation', '2 ẩn', 'Chọn Simul Equation', 'Chọn 2 Unknowns'], he3: ['Simul Equation', '3 ẩn', 'Chọn Simul Equation', 'Chọn 3 Unknowns'], solver: ['Solver', '', 'Chọn Solver'] };
  function buoc(o) {
    const kind = o.loai || 'tinh', B = [];
    const nums = (s) => String(s).split(/[;\s]+/).filter(Boolean);
    const nhap = (v) => { const ks = []; for (const ch of String(v)) { if (ch === '-') ks.push(Object.assign(kk('neg'), { vang: '(−)', sh: false })); else if (/[0-9.]/.test(ch)) ks.push(kk(ch)); } return ks; };
    if (kind === 'tinh') {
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
      if (tieude) { out.push(`<text x="${pad}" y="${y + fs}" font-family="${FONT}" font-size="${fs * 1.15}" font-weight="700" fill="#1a3b66">${esc(tieude)} — Casio fx-880BTG</text>`); y += fs * 2.2; }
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
      const lh = fs * 1.5, boxH = Math.max(2, kq.dong.length) * lh + fs * 1.4;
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
    bamHe2: ['Bấm máy: giải hệ hai phương trình', { ve: 'bam', loai: 'he2', he: '2 1 5 1 -1 1', fs: 13, w: 520, h: 330 }],
  }]];
  const KINDS = {}, MON = {};
  G.forEach((g) => { for (const k in g[2]) { KINDS[k] = g[2][k]; MON[k] = g[1]; } });
  const FIELDS = {
    bam: [
      ['loai', 'Dạng bài', 'sel', { tinh: 'Tính biểu thức', pt2: 'Phương trình bậc 2', pt3: 'Phương trình bậc 3', he2: 'Hệ 2 phương trình 2 ẩn', he3: 'Hệ 3 phương trình 3 ẩn', bpt2: 'Bất phương trình bậc 2' }],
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

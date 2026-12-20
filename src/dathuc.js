// Đặt tính đa thức một biến theo cột (Toán 7): cộng, trừ, nhân, chia — các hạng tử cùng bậc thẳng cột như SGK
(function (root) {
  'use strict';
  const SUP = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9' };

  // ---------- hệ số hữu tỉ [tử, mẫu] ----------
  const gcd = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a || 1n; };
  const R = (n, d = 1n) => { if (!d) throw new Error('mẫu số bằng 0'); if (d < 0n) { n = -n; d = -d; } const g = gcd(n, d); return [n / g, d / g]; };
  const add = (a, b) => R(a[0] * b[1] + b[0] * a[1], a[1] * b[1]);
  const neg = (a) => [-a[0], a[1]];
  const mul = (a, b) => R(a[0] * b[0], a[1] * b[1]);
  const div = (a, b) => R(a[0] * b[1], a[1] * b[0]);

  // ---------- đọc đa thức: Map bậc → hệ số ----------
  const chuan = (s) => String(s).replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, (m) => '^' + [...m].map((c) => SUP[c]).join(''))
    .replace(/\\[dt]?frac\s*\{(\d+)\}\s*\{(\d+)\}/g, '$1/$2').replace(/\$|\s|\\,/g, '').replace(/[−–]/g, '-').replace(/(\d),(\d)/g, '$1.$2').replace(/\^\{(\d+)\}/g, '^$1');
  const so = (s) => { const [a, b] = s.split('/'); const [i, f = ''] = a.split('.'); const x = R(BigInt(i + f), 10n ** BigInt(f.length)); return b ? div(x, R(BigInt(b))) : x; };
  function docDaThuc(src, bien) {
    const s = chuan(src);
    if (!s) throw new Error('Chưa nhập đa thức');
    const terms = s.match(/[+-]?[^+-]+/g);
    if (!terms || terms.join('') !== s) throw new Error('Không hiểu đa thức: ' + src);
    const out = new Map();
    terms.forEach((t) => {
      const m = t.match(/^([+-])?(\d+(?:\.\d+)?(?:\/\d+)?)?[*·]?(?:([a-z])(?:\^(\d{1,2}))?)?$/);
      if (!m || (!m[2] && !m[3])) throw new Error('Không hiểu hạng tử «' + t + '» (viết dạng 3x^4, -5x^2, 1/2x, 7)');
      if (m[3]) { if (bien.v && bien.v !== m[3]) throw new Error('Chỉ đặt tính đa thức một biến (đang có ' + bien.v + ' và ' + m[3] + ')'); bien.v = m[3]; }
      const deg = m[3] ? +(m[4] || 1) : 0, c = m[2] ? so(m[2]) : R(1n);
      cong(out, deg, m[1] === '-' ? neg(c) : c);
    });
    return out;
  }
  function cong(p, deg, c) { const t = add(p.get(deg) || R(0n), c); if (t[0]) p.set(deg, t); else p.delete(deg); }
  const bac = (p) => (p.size ? Math.max(...p.keys()) : -1);

  // biểu thức "(P) + (Q)", "(P) - (Q)", "(P) × (Q)", "(P) : (Q)"
  const RE = /^\s*\(([^()]*)\)\s*([+\-−×·*x:÷])\s*\(([^()]*)\)\s*$/;
  const PHEP = { '+': '+', '-': '-', '−': '-', '×': '×', '·': '×', '*': '×', x: '×', ':': ':', '÷': ':' };
  function tach(expr) { const m = String(expr || '').match(RE); return m ? { p: m[1], op: PHEP[m[2]], q: m[3] } : null; }
  const la = (expr) => !!tach(expr) || /[a-z]\s*\^|[⁰¹²³⁴⁵⁶⁷⁸⁹]/.test(String(expr || ''));

  // ---------- viết hạng tử ----------
  function heSo(c) { // [tex, độ rộng theo em]
    let [n, d] = c; if (n < 0n) n = -n;
    if (d === 1n) return [String(n), String(n).length * 0.5];
    let e = d, k = 0; while (e % 2n === 0n) { e /= 2n; k++; } let l = 0; while (e % 5n === 0n) { e /= 5n; l++; }
    if (e === 1n) { const m = Math.max(k, l), v = String(n * 10n ** BigInt(m) / d).padStart(m + 1, '0'); return [v.slice(0, -m) + '{,}' + v.slice(-m), v.length * 0.5 + 0.25]; }
    return ['\\frac{' + n + '}{' + d + '}', Math.max(String(n).length, String(d).length) * 0.4 + 0.2];
  }
  function hang(c, deg, v, dau) {
    const am = c[0] < 0n, mot = (c[0] === 1n || c[0] === -1n) && c[1] === 1n;
    const [hs, wh] = mot && deg ? ['', 0] : heSo(c);
    const bt = deg ? v + (deg > 1 ? '^{' + deg + '}' : '') : '';
    const truoc = am ? '-' : dau ? '+' : '';
    return { tex: (dau ? truoc + '\\;' : truoc ? '{' + truoc + '}' : '') + hs + bt, w: (dau ? 1.15 : am ? 0.75 : 0) + wh + (deg ? 0.58 : 0) + (deg > 1 ? String(deg).length * 0.36 : 0) };
  }

  // ---------- các hàng của phép tính ----------
  function dung(P) {
    const bien = { v: '' }, p = docDaThuc(P.p, bien), q = docDaThuc(P.q, bien), v = bien.v || 'x';
    const rows = [{ p, k: 'g' }], lines = [];
    let thuong = null, note = '';
    if (P.op === '+' || P.op === '-') {
      rows.push({ p: q, k: 'g', dau: P.op === '+' ? '+' : '-' });
      const kq = new Map(p); q.forEach((c, d) => cong(kq, d, P.op === '+' ? c : neg(c)));
      lines.push(1); rows.push({ p: kq, k: 'k' });
    } else if (P.op === '×') {
      rows.push({ p: q, k: 'g', dau: '\\times' }); lines.push(1);
      const kq = new Map(), ds = [...q.keys()].sort((a, b) => a - b); // nhân lần lượt từ hạng tử bậc thấp, như nhân số
      ds.forEach((dq) => { const r = new Map(); p.forEach((c, d) => cong(r, d + dq, mul(c, q.get(dq)))); r.forEach((c, d) => cong(kq, d, c)); if (ds.length > 1) rows.push({ p: r, k: 'm', ghichu: 'Nhân $' + hang(q.get(dq), dq, v, false).tex + '$ với đa thức thứ nhất' }); });
      if (ds.length > 1) { rows[rows.length - 1].dau = '+'; }
      if (ds.length > 1) lines.push(rows.length - 1);
      rows.push({ p: kq, k: 'k', ghichu: ds.length > 1 ? 'Cộng các tích riêng' : '' });
    } else {
      if (!q.size) throw new Error('Không chia được cho đa thức 0');
      let r = new Map(p); thuong = new Map();
      for (let buoc = 0; bac(r) >= bac(q) && buoc < 40; buoc++) {
        const dt = bac(r) - bac(q), t = div(r.get(bac(r)), q.get(bac(q))), tich = new Map();
        thuong.set(dt, t);
        const dau = (p2) => hang(p2.get(bac(p2)), bac(p2), v, false).tex, chiaDau = '$' + dau(r) + ':' + dau(q) + '=' + hang(t, dt, v, false).tex + '$';
        q.forEach((c, d) => cong(tich, d + dt, mul(c, t)));
        tich.forEach((c, d) => cong(r, d, neg(c)));
        rows.push({ p: tich, k: 'm', dau: '-', ghichu: chiaDau + ', nhân với đa thức chia' }); lines.push(rows.length - 1); rows.push({ p: new Map(r), k: 'm', ghichu: bac(r) >= bac(q) ? 'Dư thứ ' + (buoc + 1) : r.size ? 'Dư cuối cùng' : 'Dư bằng 0' });
      }
      note = r.size ? 'Phép chia có dư' : 'Phép chia hết';
    }
    return { rows, lines, thuong, q, v, op: P.op, note };
  }

  function render(o) {
    const P = tach(o.expr);
    if (!P) throw new Error('Viết dạng (x^3 - 2x + 1) + (x^2 + 5): hai đa thức trong ngoặc, giữa là + - × hoặc :');
    const L = dung(P), size = +o.size || 20, color = o.color || '#111111', red = o.acolor || '#d62728';
    const chia = L.op === ':', an = o.an === 'kq', v = L.v;
    const degs = [...new Set(L.rows.flatMap((r) => [...r.p.keys()]))].sort((a, b) => b - a);
    if (!degs.length) degs.push(0);
    // chữ của từng ô: hạng tử đầu của mỗi hàng không ghi dấu +
    const cells = L.rows.map((r) => {
      const ds = [...r.p.keys()].sort((a, b) => b - a);
      if (!ds.length) return [{ d: degs[degs.length - 1], tex: '0', w: 0.5 }];
      return ds.map((d, i) => Object.assign({ d }, hang(r.p.get(d), d, v, i > 0)));
    });
    const colW = {}; degs.forEach((d) => { colW[d] = Math.max(0.9, ...cells.flatMap((c) => c.filter((x) => x.d === d).map((x) => x.w))) * size + size * 0.3; });
    const nhan = chia || an && !o.dapan ? '' : (o.ten !== undefined && o.ten !== '' ? o.ten : { '+': 'P + Q', '-': 'P - Q', '×': 'P \\cdot Q' }[L.op]) + ' =';
    const leTrai = Math.max(size * 1.4, nhan.replace(/\\cdot/g, '·').replace(/[\\{}\s]/g, '').length * size * 0.72 + size * 0.5);
    const right = {}; let x = leTrai; degs.forEach((d) => { x += colW[d]; right[d] = x; });
    const cao = L.rows.some((r) => [...r.p.values()].some((c) => heSo(c)[0].startsWith('\\frac'))) ? size * 2.4 : size * 1.7;
    const y = (i) => size * 0.35 + cao * (i + 0.5);
    const svg = [], labels = [];
    const net = (x1, y1, x2, y2) => svg.push(`<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${color}" stroke-width="1.4"/>`);
    const chu = (cx, cy, tex, ax, c) => labels.push({ x: cx, y: cy, tex, size, ax, color: c || color });
    L.rows.forEach((r, i) => {
      const giau = an && r.k !== 'g';
      if (!giau || o.dapan) cells[i].forEach((c) => chu(right[c.d], y(i), c.tex, 'r', giau ? red : color));
      if (r.dau) {
        const dauX = chia ? right[cells[i][0].d] - colW[cells[i][0].d] : leTrai;
        if (!(chia && giau && !o.dapan)) chu(dauX, chia ? y(i) : y(i) - cao * 0.5, r.dau, 'r');
      }
    });
    let w = x + size * 0.4;
    if (nhan) chu(leTrai, y(L.rows.length - 1), nhan, 'r');
    L.lines.forEach((i) => net(chia ? size * 0.2 : leTrai - size * 1.2, y(i) + cao * 0.5, x + size * 0.1, y(i) + cao * 0.5));
    if (chia) {
      // bên phải vạch đứng: đa thức chia, gạch ngang, rồi thương
      const dong = (p) => { const ds = [...p.keys()].sort((a, b) => b - a); if (!ds.length) return { tex: '0', w: 0.5 }; const hs = ds.map((d, k) => hang(p.get(d), d, v, k > 0)); return { tex: hs.map((h) => h.tex).join('\\;'), w: hs.reduce((s, h) => s + h.w + 0.2, 0) }; };
      const a = dong(L.q), b = dong(L.thuong), x0 = x + size * 0.7, rong = Math.max(a.w, b.w) * size + size;
      chu(x0 + size * 0.4, y(0), a.tex, 'l');
      if (!an || o.dapan) chu(x0 + size * 0.4, y(1), b.tex, 'l', an ? red : color);
      net(x0, size * 0.35, x0, y(1) + cao * 0.5);
      net(x0, y(0) + cao * 0.5, x0 + rong, y(0) + cao * 0.5);
      w = x0 + rong + size * 0.4;
    }
    if (o.loichu && (!an || o.dapan)) { // lời chú từng bước, bên phải
      let rong = 0;
      L.rows.forEach((r, i) => { if (!r.ghichu) return; labels.push({ x: w + size * 0.6, y: y(i), rich: '← ' + r.ghichu, size: size - 4, ax: 'l', color: '#2471a3' }); rong = Math.max(rong, r.ghichu.replace(/\\[a-z]+|[${}^\\;]/g, '').length + 2); });
      if (rong) w += size * 0.6 + rong * (size - 4) * 0.5;
    }
    return { svg: svg.join(''), labels, w: Math.ceil(w), h: Math.ceil(cao * Math.max(L.rows.length, chia ? 2 : 1) + size * 0.7), errors: [], note: L.note };
  }

  const api = { render, la, tach, docDaThuc, dung };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.DaThuc = api;
})(typeof window !== 'undefined' ? window : globalThis);

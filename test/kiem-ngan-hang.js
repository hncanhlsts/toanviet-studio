// Chạy ngân hàng mô tả hình (src/ngan-hang-hinh.js): mỗi cách viết được đặt vào đề mẫu (2 bộ tên điểm × chữ thường / LaTeX),
// vẽ bằng DeHinh, rồi đo lại toạ độ để kiểm điều kiện hình học. In bảng tổng hợp; --chi-tiet in từng ca hỏng.
global.window = global;
const R = __dirname + '/../src/';
require(R + 'mathexpr.js'); require(R + 'plane.js'); require(R + 'space.js');
const DH = require(R + 'dedehinh.js'); const NH = require(R + 'ngan-hang-hinh.js');
const chiTiet = process.argv.includes('--chi-tiet');
const eps = 0.02;
const sub = (a, b) => a.map((x, i) => x - b[i]), dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0), len = (a) => Math.hypot(...a);
const cross = (a, b) => (a.length === 2 ? [a[0] * b[1] - a[1] * b[0]] : [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]);
const par = (a, b) => len(cross(a, b)) < eps * len(a) * len(b);
const colin = (p, a, b) => par(sub(p, a), sub(b, a));
function kiem(P, rel, kg) {
  const t = rel.split(/\s+/), g = (n) => { if (!P[n]) throw Error('thiếu điểm ' + n); return P[n]; };
  const v = (a, b) => sub(g(b), g(a));
  switch (t[0]) {
    case 'mid': return len(sub(g(t[1]), g(t[2]).map((x, i) => (x + g(t[3])[i]) / 2))) < eps * (len(v(t[2], t[3])) || 1);
    case 'ratio': { const k = +t[4]; return len(sub(g(t[1]), g(t[2]).map((x, i) => x + k * (g(t[3])[i] - x)))) < 0.03 * (len(v(t[2], t[3])) || 1); }
    case 'on': return colin(g(t[1]), g(t[2]), g(t[3]));
    case 'in': { const a = g(t[2]), b = g(t[3]), p = g(t[1]); if (!colin(p, a, b)) return false; const k = dot(sub(p, a), sub(b, a)) / dot(sub(b, a), sub(b, a)); return k > 0.04 && k < 0.96; }
    case 'inter': return colin(g(t[1]), g(t[2]), g(t[3])) && colin(g(t[1]), g(t[4]), g(t[5]));
    case 'interPl': return !!g(t[1]);
    case 'centroid': return len(sub(g(t[1]), g(t[2]).map((x, i) => (x + g(t[3])[i] + g(t[4])[i]) / 3))) < eps * 3;
    case 'perp': return Math.abs(dot(v(t[1], t[2]), v(t[3], t[4]))) < eps * len(v(t[1], t[2])) * len(v(t[3], t[4]));
    case 'par': return par(v(t[1], t[2]), v(t[3], t[4]));
    case 'foot': { const h = g(t[1]), a = g(t[2]), b = g(t[3]), c = g(t[4]); return colin(h, b, c) && Math.abs(dot(sub(h, a), sub(c, b))) < eps * len(sub(h, a)) * len(sub(c, b)); }
    case 'eqlen': return Math.abs(len(v(t[1], t[2])) - len(v(t[3], t[4]))) < eps * len(v(t[1], t[2]));
    case 'circ': { const o = g(t[1]); const d = [t[2], t[3], t[4]].map((n) => len(sub(g(n), o))); return Math.max(...d) - Math.min(...d) < eps * d[0]; }
    case 'ortho': { const h = g(t[1]), a = g(t[2]), b = g(t[3]), c = g(t[4]); const d = (x, y, z) => Math.abs(dot(sub(h, x), sub(y, z))); return d(a, b, c) < 0.03 * len(sub(b, c)) * len(sub(h, a)) + 1e-3; }
    case 'ang': { const a = v(t[2], t[1]), b = v(t[2], t[3]); const deg = Math.acos(dot(a, b) / len(a) / len(b)) * 180 / Math.PI; return Math.abs(deg - +t[4]) < 1.5; }
    // opp P U V W: P và W khác phía đối với đường thẳng UV; same: cùng phía
    case 'opp': case 'same': { const f = (x) => { const d = v(t[2], t[3]), e = sub(g(x), g(t[2])); return d[0] * e[1] - d[1] * e[0]; }; const a = f(t[1]), b = f(t[4]); return t[0] === 'opp' ? a * b < 0 : a * b > 0; }
    // inc I A B C: I cách đều ba đường thẳng AB, BC, CA (tâm nội tiếp)
    case 'inc': { const A = g(t[2]), B = g(t[3]), C = g(t[4]), I = g(t[1]); const d = (U, V) => Math.abs((V[0] - U[0]) * (I[1] - U[1]) - (V[1] - U[1]) * (I[0] - U[0])) / len(sub(V, U)); const x = [d(A, B), d(B, C), d(C, A)]; return Math.max(...x) - Math.min(...x) < eps * x[0]; }
    case 'bis': { const a = v(t[2], t[3]), b = v(t[2], t[4]), m = v(t[2], t[1]); const an = (x, y) => Math.acos(dot(x, y) / len(x) / len(y)); return Math.abs(an(a, m) - an(m, b)) < 0.03 && colin(g(t[1]), g(t[3]), g(t[4])); }
    case 'perpPl': return Math.abs(dot(v(t[1], t[2]), v('A', 'B'))) < eps && Math.abs(dot(v(t[1], t[2]), v('A', 'D'))) < eps;
    case 'above': return g(t[1])[2] > 0.5;
    default: throw Error('quan hệ lạ ' + t[0]);
  }
}
const kq = []; const hong = {};
NH.BANK.forEach((e) => {
  const cx = NH.CTX[e.ctx]; const kg = cx.loai === 'kg';
  NH.DOI_TEN.forEach((map, mi) => ['chu', 'latex'].forEach((dang) => e.cau.forEach((cau, ci) => {
    const de = [cx.de].concat(e.nen || [], [cau]).map((x) => NH.viet(x, dang, map)).join(' ');
    let loi = '';
    try {
      const r = kg ? DH.space(de) : DH.plane(de);
      if (!r) loi = 'không nhận ra khối';
      else {
        if (r.unknown && r.unknown.length) loi = 'chưa hiểu: ' + r.unknown[0].slice(0, 70);
        const P = (kg ? Space : Plane).points(r.script || '');
        (r.script || '').split('\n').forEach((l) => { const m = /^nhan\s+(\S+)\s*=\s*(.+)$/.exec(l.trim()); const k = m && m[2].replace(/[_{}]/g, ''); if (m && !P[k]) P[k] = P[m[1]]; });
        if (!loi) for (const rel of e.kiem) { if (rel.startsWith('perpPl') && !kg) continue; if (!kiem(P, NH.tenKiem(rel, map), kg)) { loi = 'sai: ' + NH.tenKiem(rel, map); break; } }
      }
    } catch (x) { loi = 'lỗi: ' + x.message.slice(0, 70); }
    kq.push({ id: e.id, ci, mi, dang, loi, cau });
    if (loi) (hong[e.id + '#' + ci] = hong[e.id + '#' + ci] || []).push({ mi, dang, loi, de });
  })));
});
const theoMuc = {};
kq.forEach((x) => { const m = (theoMuc[x.id] = theoMuc[x.id] || { n: 0, ok: 0 }); m.n++; if (!x.loi) m.ok++; });
Object.keys(theoMuc).forEach((id) => console.log((theoMuc[id].ok === theoMuc[id].n ? '✔ ' : '✘ ') + id.padEnd(26) + theoMuc[id].ok + '/' + theoMuc[id].n));
const ok = kq.filter((x) => !x.loi).length;
console.log('Tổng: ' + ok + '/' + kq.length + ' ca đạt; ' + Object.keys(hong).length + ' cách viết còn hỏng');
if (chiTiet) Object.keys(hong).forEach((k) => { const h = hong[k][0]; console.log('\n[' + k + '] ' + h.loi + '\n   ' + h.de.slice(0, 260)); });
process.exitCode = ok === kq.length ? 0 : 1;

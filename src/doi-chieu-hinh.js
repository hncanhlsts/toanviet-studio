// ĐỐI CHIẾU HÌNH VẼ VỚI LỜI GIẢI
// Hình chỉ được vẽ từ phần đề bài (cộng các điểm lời giải tự dựng thêm: "gọi E = AB ∩ CD", "kẻ AH ⊥ BC"…).
// Sau khi vẽ, lời giải nói những gì (M là trung điểm AB, MN ∥ BC, AB ⊥ AC, E = AB ∩ CD, G là trọng tâm …) được đo lại trên toạ độ
// thật của hình; điều nào lời giải khẳng định mà hình không thoả thì báo "lệch" để chỉnh hình theo cách trình bày của lời giải.
(function (root) {
  'use strict';
  const PN = "[A-Z](?:'{1,2}|\\d(?!\\d|[.,]\\d))?";
  const re = (s, f) => new RegExp(s.replace(/PN/g, PN), f || '');
  const names = (s) => String(s).match(re('PN', 'g')) || [];
  const eps = 0.02;
  const sub = (a, b) => a.map((x, i) => x - b[i]), dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0), len = (a) => Math.hypot(...a);
  const cross = (a, b) => (a.length === 2 ? [a[0] * b[1] - a[1] * b[0]] : [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]);
  const par = (a, b) => len(cross(a, b)) < eps * len(a) * len(b);
  const colin = (p, a, b) => par(sub(p, a), sub(b, a));

  // Kiểm một quan hệ trên bảng toạ độ P: 'mid M A B' · 'ratio P A B t' · 'on' · 'in' · 'inter' · 'centroid' · 'perp' · 'par' · 'foot' · 'eqlen' …
  function kiem(P, rel) {
    const t = rel.split(/\s+/), g = (n) => { if (!P[n]) throw new Error('thiếu điểm ' + n); return P[n]; };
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
      case 'bis': { const a = v(t[2], t[3]), b = v(t[2], t[4]), m = v(t[2], t[1]); const an = (x, y) => Math.acos(dot(x, y) / len(x) / len(y)); return Math.abs(an(a, m) - an(m, b)) < 0.03 && colin(g(t[1]), g(t[3]), g(t[4])); }
      case 'perpPl': return Math.abs(dot(v(t[1], t[2]), v('A', 'B'))) < eps && Math.abs(dot(v(t[1], t[2]), v('A', 'D'))) < eps;
      case 'above': return g(t[1])[2] > 0.5;
      default: throw new Error('quan hệ lạ ' + t[0]);
    }
  }

  // Lời giải khẳng định những gì? (text đã qua DeHinh.norm: không còn $, \parallel → ∥, \perp → ⊥, \cap → ∩, G_1 → G1)
  function khangDinh(text) {
    const out = [], seen = new Set();
    const push = (rel, mota) => { if (!seen.has(rel)) { seen.add(rel); out.push({ rel, mota }); } };
    let q;
    const r1 = re('(?<![A-Za-z])(PN)\\s+là\\s+trung điểm\\s+(?:của\\s+)?(?:các\\s+)?(?:cạnh\\s+|đoạn\\s+(?:thẳng\\s+)?)?((?:PN){2})(?![A-Za-z\'])', 'g');
    while ((q = r1.exec(text))) { const s = names(q[2]); if (s.length === 2) push('mid ' + q[1] + ' ' + s[0] + ' ' + s[1], q[1] + ' là trung điểm của ' + s.join('')); }
    const r2 = re('(?<![A-Za-z])((?:PN){2})\\s*((?:∥\\s*(?:PN){2}\\s*)+)', 'g');
    while ((q = r2.exec(text))) {
      const chain = [names(q[1])].concat(q[2].split('∥').map((x) => x.trim()).filter(Boolean).map(names));
      for (let i = 0; i + 1 < chain.length; i++) if (chain[i].length === 2 && chain[i + 1].length === 2) push('par ' + chain[i].join(' ') + ' ' + chain[i + 1].join(' '), chain[i].join('') + ' ∥ ' + chain[i + 1].join(''));
    }
    const r3 = re('(?<![A-Za-z])((?:PN){2})\\s*⊥\\s*((?:PN){2})(?![A-Za-z\'])', 'g');
    while ((q = r3.exec(text))) { const a = names(q[1]), b = names(q[2]); if (a.length === 2 && b.length === 2 && a.join('') !== b.join('')) push('perp ' + a.join(' ') + ' ' + b.join(' '), a.join('') + ' ⊥ ' + b.join('')); }
    const r4 = re('(?<![A-Za-z])(PN)\\s*=\\s*((?:PN){2})\\s*∩\\s*((?:PN){2})(?![A-Za-z\'])', 'g');
    while ((q = r4.exec(text))) { const a = names(q[2]), b = names(q[3]); if (a.length === 2 && b.length === 2) push('inter ' + q[1] + ' ' + a.join(' ') + ' ' + b.join(' '), q[1] + ' = ' + a.join('') + ' ∩ ' + b.join('')); }
    const r5 = re('(?<![A-Za-z])(PN)\\s+là\\s+trọng tâm\\s+(?:của\\s+)?(?:tam giác\\s+)?([A-Z]{3})(?![A-Za-z\'])', 'g');
    while ((q = r5.exec(text))) push('centroid ' + q[1] + ' ' + q[2].split('').join(' '), q[1] + ' là trọng tâm tam giác ' + q[2]);
    return out;
  }

  // P: bảng toạ độ điểm của hình đã vẽ; text: lời giải (đã norm). Trả { tong, bo, lech:[mô tả] } — bo: câu khẳng định có điểm không có trên hình
  function doiChieu(P, text) {
    const lech = [], bo = [];
    const kd = khangDinh(text);
    kd.forEach((k) => {
      try { if (!kiem(P, k.rel)) lech.push(k.mota); } catch (e) { bo.push(k.mota); }
    });
    return { tong: kd.length, bo, lech };
  }

  const api = { kiem, khangDinh, doiChieu };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.DoiChieuHinh = api;
})(typeof window !== 'undefined' ? window : globalThis);

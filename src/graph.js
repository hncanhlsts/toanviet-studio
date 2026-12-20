// Hệ trục toạ độ, đồ thị hàm số và miền nghiệm của hệ bất phương trình bậc nhất hai ẩn
(function (root) {
  'use strict';
  const COLORS = ['#1f5fbf', '#c0392b', '#1e8449', '#8e44ad', '#d35400', '#117a8b'];
  const PAD = 16;

  function niceStep(range) {
    const raw = range / 8;
    const p = Math.pow(10, Math.floor(Math.log10(raw)));
    const m = raw / p;
    return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p;
  }
  function val(s, dflt) {
    if (typeof s === 'number') return s;
    try { const v = MathExpr.compile(String(s), [])(); return isFinite(v) ? v : dflt; } catch (e) { return dflt; }
  }
  const r2 = (v) => Math.round(v * 100) / 100;

  // Khung toạ độ: trả về phép đổi toạ độ và phần SVG của lưới, trục
  function frame(o, w, h) {
    let xmin = val(o.xmin, -5), xmax = val(o.xmax, 5), ymin = val(o.ymin, -5), ymax = val(o.ymax, 5);
    if (xmax <= xmin) xmax = xmin + 1;
    if (ymax <= ymin) ymax = ymin + 1;
    const X = (x) => PAD + (x - xmin) / (xmax - xmin) * (w - 2 * PAD);
    const Y = (y) => h - PAD - (y - ymin) / (ymax - ymin) * (h - 2 * PAD);
    const parts = [], labels = [];
    const clip = 'clip' + o.id;
    parts.push(`<defs><clipPath id="${clip}"><rect x="${PAD}" y="${PAD}" width="${w - 2 * PAD}" height="${h - 2 * PAD}"/></clipPath>` +
      `<marker id="ah${o.id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="9" markerHeight="9" orient="auto-start-reverse"><path d="M0,1.5 L10,5 L0,8.5 L2.5,5 z" fill="#222"/></marker></defs>`);
    const usePi = !!o.piTicks;
    const sx = usePi ? Math.PI / 2 : (val(o.xstep, 0) > 0 ? val(o.xstep, 0) : niceStep(xmax - xmin));
    const sy = val(o.ystep, 0) > 0 ? val(o.ystep, 0) : niceStep(ymax - ymin);
    const ox = Math.min(Math.max(0, xmin), xmax), oy = Math.min(Math.max(0, ymin), ymax);
    const X0 = X(ox), Y0 = Y(oy);
    const tickTex = (v, step) => {
      if (usePi && step === sx) return NumFmt.toTex(v);
      return null;
    };
    const tx = [], ty = [];
    for (let k = Math.ceil(xmin / sx); k * sx <= xmax + 1e-9; k++) tx.push(k * sx);
    for (let k = Math.ceil(ymin / sy); k * sy <= ymax + 1e-9; k++) ty.push(k * sy);
    if (o.grid !== false) {
      let g = '';
      for (const x of tx) g += `M${r2(X(x))},${PAD}V${h - PAD}`;
      for (const y of ty) g += `M${PAD},${r2(Y(y))}H${w - PAD}`;
      parts.push(`<path d="${g}" stroke="#d5dbe3" stroke-width="0.7" fill="none"/>`);
    }
    // trục
    parts.push(`<line x1="${PAD - 8}" y1="${r2(Y0)}" x2="${w - 4}" y2="${r2(Y0)}" stroke="#222" stroke-width="1.2" marker-end="url(#ah${o.id})"/>`);
    parts.push(`<line x1="${r2(X0)}" y1="${h - PAD + 8}" x2="${r2(X0)}" y2="4" stroke="#222" stroke-width="1.2" marker-end="url(#ah${o.id})"/>`);
    labels.push({ x: w - 8, y: Y0 + 12, tex: o.xlabel || 'x', size: 15 });
    labels.push({ x: X0 - 11, y: 9, tex: o.ylabel || 'y', size: 15 });
    labels.push({ x: X0 - 9, y: Y0 + 11, tex: 'O', size: 15 });
    if (o.ticks !== false) {
      let t = '';
      for (const x of tx) {
        if (Math.abs(x - ox) < 1e-9 || X(x) > w - PAD - 10) continue;
        t += `M${r2(X(x))},${r2(Y0 - 3)}v6`;
        const tt = tickTex(x, sx);
        labels.push(tt ? { x: X(x), y: Y0 + 14, tex: tt, size: 11 } : { x: X(x), y: Y0 + 12, text: NumFmt.plain(x), size: 12 });
      }
      for (const y of ty) {
        if (Math.abs(y - oy) < 1e-9 || Y(y) < PAD + 10) continue;
        t += `M${r2(X0 - 3)},${r2(Y(y))}h6`;
        labels.push({ x: X0 - 6, y: Y(y), text: NumFmt.plain(y), size: 12, ax: 'r' });
      }
      parts.push(`<path d="${t}" stroke="#222" stroke-width="1" fill="none"/>`);
    }
    return { X, Y, xmin, xmax, ymin, ymax, parts, labels, clip };
  }

  function curvePath(f, fr, w, h) {
    const n = Math.max(200, Math.round(w * 2));
    const span = fr.ymax - fr.ymin;
    let d = '', pen = false, py = NaN;
    for (let i = 0; i <= n; i++) {
      const x = fr.xmin + (fr.xmax - fr.xmin) * i / n;
      const y = f(x);
      if (!isFinite(y)) { pen = false; py = NaN; continue; }
      // ngắt nét tại tiệm cận đứng
      if (pen && Math.abs(y - py) > span * 1.5 && (y - fr.ymin) * (py - fr.ymin) < 0 || (pen && Math.abs(y - py) > span * 6)) pen = false;
      const yy = Math.max(fr.ymin - span * 3, Math.min(fr.ymax + span * 3, y));
      d += (pen ? 'L' : 'M') + r2(fr.X(x)) + ',' + r2(fr.Y(yy));
      pen = true; py = y;
    }
    return d;
  }

  // chỗ viết nghiêng dọc theo một nét (như sách): đi từ đầu nét vào trong, lấy đoạn đủ thẳng dài bằng công thức,
  // đặt chữ sát một bên, song song với đoạn ấy. Trả về tâm, góc xoay (đọc từ dưới lên) và khung bao
  function docNet(ds, bw, bh, hop) {
    for (const chieu of [ds.slice().reverse(), ds]) {
      for (let i = 0; i < chieu.length; i += 4) {
        const p = chieu[i];
        let j = i + 1, truoc = p, dai = 0;
        for (; j < chieu.length && Math.hypot(chieu[j][0] - p[0], chieu[j][1] - p[1]) < bw; j++) {
          dai = Math.hypot(chieu[j][0] - truoc[0], chieu[j][1] - truoc[1]);
          if (dai > 40) break; // nét đứt đoạn (tiệm cận)
          truoc = chieu[j];
        }
        if (j >= chieu.length || dai > 40) continue;
        const q = chieu[j], L = Math.hypot(q[0] - p[0], q[1] - p[1]), ux = (q[0] - p[0]) / L, uy = (q[1] - p[1]) / L;
        let lech = 0;
        for (let k = i; k <= j; k++) lech = Math.max(lech, Math.abs((chieu[k][0] - p[0]) * uy - (chieu[k][1] - p[1]) * ux));
        if (lech > 9) continue;
        let goc = Math.atan2(uy, ux) * 180 / Math.PI;
        while (goc >= 80) goc -= 180;
        while (goc < -100) goc += 180;
        const cg = Math.cos(goc * Math.PI / 180), sg = Math.sin(goc * Math.PI / 180);
        const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2, cach = bh / 2 + 3 + lech;
        for (const phia of [-1, 1]) { // phía trên dòng chữ trước (bên trái khi nét dốc đứng)
          const cx = mx - phia * sg * cach, cy = my + phia * cg * cach;
          const rx = (Math.abs(cg) * bw + Math.abs(sg) * bh) / 2, ry = (Math.abs(sg) * bw + Math.abs(cg) * bh) / 2;
          const b = { x: cx - rx, y: cy - ry, w: 2 * rx, h: 2 * ry, cx, cy, goc };
          if (hop(b, cg, sg)) return b;
        }
      }
    }
    return null;
  }
  // công thức đặt cạnh đường cong của nó: viết ngang quanh đầu nét; chọn "viết theo đường cong" (o.kieuNhan) thì ưu tiên
  // viết dọc theo nét, nét uốn gắt mới viết ngang.
  // Chỗ nào cũng phải nằm gọn trong khung, không đè lên nét nào hay nhãn khác
  // các điểm của một đường cong nằm trong khung (toạ độ màn hình)
  function netCua(f, fr) {
    const n = 600, ds = [];
    for (let i = 0; i <= n; i++) {
      const x = fr.xmin + (fr.xmax - fr.xmin) * i / n, y = f(x);
      if (isFinite(y) && y >= fr.ymin && y <= fr.ymax) ds.push([fr.X(x), fr.Y(y)]);
    }
    return ds;
  }
  // muc: các nhãn cần đặt, mỗi nhãn {ds: nét của nó, tex, color}; chan: mọi điểm có nét, nhãn không được đè lên
  function datNhan(muc, chan, fr, w, h, labels, theoNet, tranh) {
    const moi = chan, da = (tranh || []).slice(), X0 = fr.X(0), Y0 = fr.Y(0);
    const de = (b) => moi.some(([x, y]) => x > b.x - 3 && x < b.x + b.w + 3 && y > b.y - 3 && y < b.y + b.h + 3) ||
      da.some((a) => b.x < a.x + a.w && a.x < b.x + b.w && b.y < a.y + a.h && a.y < b.y + b.h);
    const qua = (b) => (X0 > b.x && X0 < b.x + b.w) || (Y0 > b.y && Y0 < b.y + b.h); // đè lên trục
    muc.forEach((it, k) => {
      const tex = it.tex, ngan = tex.replace(/\\[dt]?frac/g, '').replace(/\\(left|right)/g, '').replace(/\\[a-zA-Z]+/g, 'm').replace(/[{}^_ ]/g, '');
      const bw = Math.min(w / 2, ngan.length * 7.5 + 8), bh = /frac/.test(tex) ? 34 : 20;
      const ds = it.ds, moc = [];
      if (!ds.length) return;
      for (let i = 0; i < ds.length; i += 12) moc.push(ds[ds.length - 1 - i], ds[i]);
      // khung nghiêng: nét nào cũng không được lọt vào, không ra ngoài khung hình, không chồng nhãn khác, tránh trục
      const hop = (b, cg, sg) => b.x >= PAD && b.x + b.w <= w - PAD && b.y >= PAD - 4 && b.y + b.h <= h - PAD && !qua(b) &&
        !da.some((a) => b.x < a.x + a.w && a.x < b.x + b.w && b.y < a.y + a.h && a.y < b.y + b.h) &&
        !moi.some(([x, y]) => Math.abs((x - b.cx) * cg + (y - b.cy) * sg) < bw / 2 + 2 && Math.abs((y - b.cy) * cg - (x - b.cx) * sg) < bh / 2 + 1);
      const nghieng = theoNet && docNet(ds, bw, bh, hop);
      if (nghieng) {
        da.push(nghieng);
        labels.push({ x: r2(nghieng.cx), y: r2(nghieng.cy), w: bw, h: bh, xoay: r2(nghieng.goc), tex, size: 14, color: it.color });
        return;
      }
      let cho = null, tam = null;
      for (const [px, py] of moc) {
        for (const [dx, dy] of [[8, -bh / 2], [-bw - 8, -bh / 2], [8, 2], [-bw - 8, 2], [8, -bh - 2], [-bw - 8, -bh - 2], [-bw / 2, -bh - 8], [-bw / 2, 8]]) {
          const b = { x: px + dx, y: Math.max(PAD, Math.min(h - PAD - bh, py + dy)), w: bw, h: bh };
          if (b.x < PAD || b.x + bw > w - PAD || de(b)) continue;
          if (!qua(b)) { cho = b; break; }
          tam = tam || b;
        }
        if (cho) break;
      }
      const b = cho || tam || { x: w - PAD - 4 - bw, y: PAD + 4 + k * 26, w: bw, h: bh };
      da.push(b);
      labels.push({ x: r2(b.x), y: r2(b.y + bh / 2), w: bw, h: bh, tex, size: 14, color: it.color, ax: 'l', bg: true });
    });
  }

  const COLOR_TC = '#0e8a9a';
  function parsePoint(line) {
    // "A(1; -2)", "(1; 2)" hoặc "1; 2"
    const m = line.match(/^\s*([A-Z][\w']*)?\s*\((.*)\)\s*$/);
    const xy = (m ? m[2] : line).split(';');
    if (xy.length !== 2) return null;
    const x = val(xy[0], NaN), y = val(xy[1], NaN);
    if (!isFinite(x) || !isFinite(y)) return null;
    return { name: (m && m[1]) || '', x, y };
  }

  function renderGraph(o, w, h) {
    const fr = frame(o, w, h);
    const parts = fr.parts, labels = fr.labels;
    const errors = [];
    const fs = [];
    String(o.funcs || '').split('\n').map((s) => s.trim()).filter(Boolean).forEach((line, i) => {
      try {
        const src = line.replace(/^\s*(y|f\(x\))\s*=\s*/i, '');
        const f = MathExpr.compile(src);
        fs.push({ f, color: COLORS[i % COLORS.length], tex: MathExpr.toTex(f.tree) });
      } catch (e) { errors.push(line + ': ' + e.message); }
    });
    // tô hình phẳng giới hạn bởi đồ thị (ứng dụng tích phân)
    const sa = val(o.shadeA, NaN), sb = val(o.shadeB, NaN);
    if (fs.length && isFinite(sa) && isFinite(sb) && sb > sa) {
      const f1 = fs[0].f, f2 = fs[1] ? fs[1].f : () => 0;
      let d = '';
      const n = 120;
      for (let i = 0; i <= n; i++) { const x = sa + (sb - sa) * i / n; const y = f1(x); if (isFinite(y)) d += (d ? 'L' : 'M') + r2(fr.X(x)) + ',' + r2(fr.Y(y)); }
      for (let i = n; i >= 0; i--) { const x = sa + (sb - sa) * i / n; const y = f2(x); if (isFinite(y)) d += 'L' + r2(fr.X(x)) + ',' + r2(fr.Y(y)); }
      parts.push(`<path d="${d}Z" fill="#f5b041" fill-opacity="0.45" stroke="none" clip-path="url(#${fr.clip})"/>`);
    }
    // tiệm cận: x = a (đứng), y = b (ngang), y = ax + b (xiên)
    const tc = [], nutTC = o.kieuTC === 'lien' ? '' : ' stroke-dasharray="6 4"';
    String(o.guides || '').split(/[\n;]|,(?!\d)/).map((s) => s.trim()).filter(Boolean).forEach((g) => {
      const m = g.match(/^([xy])\s*=\s*(.+)$/i), sai = () => errors.push('Tiệm cận không hợp lệ: ' + g + ' (viết x = 1, y = 2 hoặc y = x + 1)');
      if (!m) return sai();
      let a = null, b, tex;
      try {
        if (m[1].toLowerCase() === 'x') { b = val(m[2], NaN); if (!isFinite(b)) return sai(); tex = 'x=' + MathExpr.toTex(MathExpr.parse(m[2])); }
        else {
          const f = MathExpr.compile(m[2]); b = f(0); a = f(1) - b;
          if (![2, -3, 7].every((x) => Math.abs(f(x) - (a * x + b)) < 1e-9)) return sai();
          tex = 'y=' + MathExpr.toTex(f.tree);
        }
      } catch (e) { return sai(); }
      // hai đầu mút trong toạ độ của đề; đường xiên để khung cắt
      const A = a === null ? [b, fr.ymin] : [fr.xmin, a * fr.xmin + b], B = a === null ? [b, fr.ymax] : [fr.xmax, a * fr.xmax + b];
      const ds = [];
      for (let i = 0; i <= 600; i++) { const x = A[0] + (B[0] - A[0]) * i / 600, y = A[1] + (B[1] - A[1]) * i / 600; if (x >= fr.xmin && x <= fr.xmax && y >= fr.ymin && y <= fr.ymax) ds.push([fr.X(x), fr.Y(y)]); }
      tc.push({ a, b, ds, tex, color: COLOR_TC });
      parts.push(`<line class="tc" x1="${r2(fr.X(A[0]))}" y1="${r2(fr.Y(A[1]))}" x2="${r2(fr.X(B[0]))}" y2="${r2(fr.Y(B[1]))}" stroke="${COLOR_TC}" stroke-width="1.2"${nutTC} clip-path="url(#${fr.clip})"/>`);
    });
    fs.forEach((it) => {
      parts.push(`<path d="${curvePath(it.f, fr, w, h)}" fill="none" stroke="${it.color}" stroke-width="${o.stroke || 1.8}" stroke-linejoin="round" clip-path="url(#${fr.clip})"/>`);
    });
    // điểm M trên đồ thị, MH vuông góc với tiệm cận đầu tiên, gióng M xuống trục hoành
    const xm = val(o.mhx, NaN), tranh = [], netMH = [];
    if (isFinite(xm) && fs.length && tc.length) {
      const ym = fs[0].f(xm), t = tc[0];
      if (isFinite(ym)) {
        const hx = t.a === null ? t.b : (xm + t.a * (ym - t.b)) / (1 + t.a * t.a), hy = t.a === null ? ym : t.a * hx + t.b;
        const M = [r2(fr.X(xm)), r2(fr.Y(ym))], H = [r2(fr.X(hx)), r2(fr.Y(hy))];
        parts.push(`<line class="mh" x1="${M[0]}" y1="${M[1]}" x2="${H[0]}" y2="${H[1]}" stroke="#222" stroke-width="1.2" clip-path="url(#${fr.clip})"/>`);
        parts.push(`<path d="M${M[0]},${M[1]}V${r2(fr.Y(0))}" stroke="#555" stroke-width="0.9" stroke-dasharray="4 3" fill="none" clip-path="url(#${fr.clip})"/>`);
        parts.push(`<circle cx="${M[0]}" cy="${M[1]}" r="2.6" fill="#111"/><circle cx="${H[0]}" cy="${H[1]}" r="2.6" fill="#111"/>`);
        const trai = H[0] <= M[0], nM = { x: M[0] + 5, y: M[1] - 10, tex: 'M', size: 14, ax: 'l' };
        const nH = { x: H[0] + (trai ? -6 : 6), y: H[1] + (H[1] >= M[1] ? 11 : -10), tex: 'H', size: 14, ax: trai ? 'r' : 'l' };
        labels.push(nM, nH);
        tranh.push({ x: nM.x, y: nM.y - 9, w: 18, h: 18 }, { x: nH.x - (trai ? 16 : 0), y: nH.y - 9, w: 16, h: 18 });
        for (let i = 0; i <= 30; i++) netMH.push([M[0] + (H[0] - M[0]) * i / 30, M[1] + (H[1] - M[1]) * i / 30]);
        // chữ x dưới chân đường gióng; trùng vạch chia thì số trên trục đã nói rồi
        const buoc = val(o.xstep, 1) || 1;
        if (Math.abs(xm / buoc - Math.round(xm / buoc)) > 0.15) labels.push({ x: M[0], y: r2(fr.Y(0)) + (ym >= 0 ? 14 : -12), tex: 'x', size: 13 });
      }
    }
    // nhãn: công thức, tên đồ thị, tên tiệm cận
    const cong = fs.map((it) => netCua(it.f, fr)), muc = [];
    fs.forEach((it, i) => {
      if (o.legend !== false) muc.push({ ds: cong[i], tex: 'y=' + it.tex, color: it.color });
      if (!i && String(o.ten || '').trim()) muc.push({ ds: cong[i], tex: String(o.ten).trim(), color: it.color });
    });
    if (o.tenTC !== false) muc.push(...tc);
    if (muc.length) datNhan(muc, netMH.concat(...cong, ...tc.map((t) => t.ds)), fr, w, h, labels, o.kieuNhan === 'duong', tranh);
    // điểm đánh dấu + đường gióng
    String(o.points || '').split('\n').map((s) => s.trim()).filter(Boolean).forEach((line) => {
      const p = parsePoint(line);
      if (!p) { errors.push('Điểm không hợp lệ: ' + line); return; }
      const px = fr.X(p.x), py = fr.Y(p.y);
      if (o.proj !== false) {
        parts.push(`<path d="M${r2(px)},${r2(py)}V${r2(fr.Y(0))}M${r2(px)},${r2(py)}H${r2(fr.X(0))}" stroke="#555" stroke-width="0.9" stroke-dasharray="4 3" fill="none" clip-path="url(#${fr.clip})"/>`);
      }
      parts.push(`<circle cx="${r2(px)}" cy="${r2(py)}" r="3" fill="#111"/>`);
      if (p.name) labels.push({ x: px + 7, y: py - 9, tex: p.name, size: 14, ax: 'l' });
    });
    return { svg: parts.join(''), labels, errors };
  }

  // ---------------- Miền nghiệm ----------------
  function parseIneq(line) {
    const m = line.match(/^(.*?)(<=|>=|≤|≥|<|>|=)(.*)$/);
    if (!m) throw new Error('Thiếu dấu so sánh: ' + line);
    const L = MathExpr.compile(m[1], ['x', 'y']), R = MathExpr.compile(m[3], ['x', 'y']);
    const g = (x, y) => L(x, y) - R(x, y);
    let c = g(0, 0), a = g(1, 0) - c, b = g(0, 1) - c;
    if (!isFinite(a + b + c) || (Math.abs(a) < 1e-12 && Math.abs(b) < 1e-12)) throw new Error('Không phải bất phương trình bậc nhất: ' + line);
    let op = m[2].replace('≤', '<=').replace('≥', '>=');
    if (op === '>' || op === '>=') { a = -a; b = -b; c = -c; }
    // dạng chuẩn: a x + b y + c <= 0 (hoặc < 0)
    return { a, b, c, strict: op === '<' || op === '>', eq: op === '=', src: line };
  }
  function clipPoly(poly, a, b, c) {
    const out = [];
    for (let i = 0; i < poly.length; i++) {
      const p = poly[i], q = poly[(i + 1) % poly.length];
      const fp = a * p[0] + b * p[1] + c, fq = a * q[0] + b * q[1] + c;
      if (fp <= 0) out.push(p);
      if ((fp < 0 && fq > 0) || (fp > 0 && fq < 0)) {
        const t = fp / (fp - fq);
        out.push([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]);
      }
    }
    return out;
  }

  function renderRegion(o, w, h) {
    const fr = frame(o, w, h);
    const parts = fr.parts, labels = fr.labels, errors = [];
    const box = [[fr.xmin, fr.ymin], [fr.xmax, fr.ymin], [fr.xmax, fr.ymax], [fr.xmin, fr.ymax]];
    const ineqs = [];
    String(o.ineqs || '').split('\n').map((s) => s.trim()).filter(Boolean).forEach((line) => {
      try { ineqs.push(parseIneq(line)); } catch (e) { errors.push(e.message); }
    });
    const toPts = (poly) => poly.map((p) => r2(fr.X(p[0])) + ',' + r2(fr.Y(p[1]))).join(' ');
    let feas = box;
    ineqs.forEach((q) => { if (!q.eq) feas = clipPoly(feas, q.a, q.b, q.c); });
    const hatchMode = o.style === 'hatch';
    if (hatchMode) {
      // kiểu SGK: gạch bỏ phần không thuộc miền nghiệm, phần để trắng là miền nghiệm
      let defs = '';
      ineqs.forEach((q, i) => {
        if (q.eq) return;
        const ang = [45, -45, 0, 90, 20, -20][i % 6];
        const col = '#8c8c8c'; // SGK: phần bị gạch bỏ dùng nét xám, mỗi bất phương trình một hướng gạch
        defs += `<pattern id="ht${o.id}_${i}" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(${ang})"><line x1="0" y1="0" x2="0" y2="9" stroke="${col}" stroke-width="0.8" stroke-opacity="0.8"/></pattern>`;
        const bad = clipPoly(box, -q.a, -q.b, -q.c);
        if (bad.length > 2) parts.push(`<polygon points="${toPts(bad)}" fill="url(#ht${o.id}_${i})" stroke="none"/>`);
      });
      parts.splice(1, 0, `<defs>${defs}</defs>`);
    } else if (feas.length > 2 && ineqs.length) {
      parts.push(`<polygon points="${toPts(feas)}" fill="#5dade2" fill-opacity="0.38" stroke="none"/>`);
    }
    // chỗ đã có chữ (đỉnh và nhãn toạ độ đỉnh, tên các đường thẳng đã đặt): tên đường thẳng tránh đè lên
    const busy = [];
    if (o.vertices && feas.length > 2) feas.forEach((p) => { const vx = fr.X(p[0]), vy = fr.Y(p[1]); busy.push([vx - 6, vy - 24, vx + 100, vy + 6]); });
    const free = (x, y) => !busy.some((b) => x + 12 > b[0] && x - 12 < b[2] && y + 10 > b[1] && y - 10 < b[3]) && x > PAD && x < w - PAD && y > PAD && y < h - PAD;
    ineqs.forEach((q, i) => {
      const col = hatchMode ? '#d63031' : COLORS[i % COLORS.length]; // SGK: bờ miền nghiệm màu đỏ
      let p1, p2;
      if (Math.abs(q.b) >= Math.abs(q.a)) {
        p1 = [fr.xmin, -(q.a * fr.xmin + q.c) / q.b]; p2 = [fr.xmax, -(q.a * fr.xmax + q.c) / q.b];
      } else {
        p1 = [-(q.b * fr.ymin + q.c) / q.a, fr.ymin]; p2 = [-(q.b * fr.ymax + q.c) / q.a, fr.ymax];
      }
      parts.push(`<line x1="${r2(fr.X(p1[0]))}" y1="${r2(fr.Y(p1[1]))}" x2="${r2(fr.X(p2[0]))}" y2="${r2(fr.Y(p2[1]))}" stroke="${col}" stroke-width="1.6"${q.strict ? ' stroke-dasharray="7 4"' : ''} clip-path="url(#${fr.clip})"/>`);
      // tên đường thẳng: theo o.lnames (mỗi dòng một tên, bỏ trống = không ghi, vd trục toạ độ) hoặc d1, d2…
      const lname = o.lnames ? (String(o.lnames).split('\n')[i] || '').trim() : 'd_{' + (i + 1) + '}';
      if (o.lineNames !== false && lname) {
        // đặt tên đường thẳng tại đoạn nằm trong khung
        const seg = clipSeg(p1, p2, fr);
        if (seg) {
          // thử vài vị trí dọc theo đường thẳng, lấy chỗ đầu tiên không đè lên chữ khác
          const at = (t) => [fr.X(seg[0][0] + t * (seg[1][0] - seg[0][0])) + 10, fr.Y(seg[0][1] + t * (seg[1][1] - seg[0][1])) - 10];
          const tt = [0.88, 0.72, 0.94, 0.6, 0.8, 0.45, 0.3, 0.15];
          const pos = tt.map(at).find((p) => free(p[0], p[1])) || at(0.88);
          busy.push([pos[0] - 14, pos[1] - 12, pos[0] + 14, pos[1] + 12]);
          labels.push({ x: pos[0], y: pos[1], tex: lname, size: 14, color: col, bg: true });
        }
      }
    });
    if (o.vertices && feas.length > 2 && ineqs.length) {
      const onEdge = (p) => Math.abs(p[0] - fr.xmin) < 1e-9 || Math.abs(p[0] - fr.xmax) < 1e-9 || Math.abs(p[1] - fr.ymin) < 1e-9 || Math.abs(p[1] - fr.ymax) < 1e-9;
      const seen = [];
      // tên đỉnh theo lời giải (o.vnames: mỗi dòng "A(0; 3)"); đỉnh không có trong đó dùng chữ cái còn trống
      const given = [];
      String(o.vnames || '').split('\n').forEach((s) => { const m = /^\s*([A-Za-z][A-Za-z0-9_']*)\s*\(\s*([^;]+);([^)]+)\)/.exec(s); if (m) { const x = parseFloat(m[2].replace(',', '.')), y = parseFloat(m[3].replace(',', '.')); if (isFinite(x) && isFinite(y)) given.push([m[1], x, y]); } });
      const used = new Set(given.map((g) => g[0]));
      let k = 0;
      feas.forEach((p) => {
        if (onEdge(p) || seen.some((s) => Math.hypot(s[0] - p[0], s[1] - p[1]) < 1e-7)) return;
        seen.push(p);
        parts.push(`<circle cx="${r2(fr.X(p[0]))}" cy="${r2(fr.Y(p[1]))}" r="3" fill="#111"/>`);
        const g = given.find((q) => Math.hypot(q[1] - p[0], q[2] - p[1]) < 1e-6);
        let name = g ? g[0] : '';
        // đỉnh ở gốc toạ độ: gọi là O như SGK (khi lời giải chưa đặt tên khác)
        if (!name && Math.hypot(p[0], p[1]) < 1e-9 && !used.has('O')) { name = 'O'; used.add('O'); }
        while (!name) { const c = 'ABCDEFGHIJKLMNPQ'[k++ % 16]; if (!used.has(c) || k > 32) { name = c; used.add(c); } }
        labels.push({ x: fr.X(p[0]) + 8, y: fr.Y(p[1]) - 11, tex: name + '\\left(' + NumFmt.toTex(p[0]).replace(/dfrac/g, 'frac') + ';' + NumFmt.toTex(p[1]).replace(/dfrac/g, 'frac') + '\\right)', size: 13, ax: 'l', bg: true });
      });
    }
    return { svg: parts.join(''), labels, errors };
  }
  function clipSeg(p1, p2, fr) {
    let t0 = 0, t1 = 1;
    const dx = p2[0] - p1[0], dy = p2[1] - p1[1];
    const tests = [[-dx, p1[0] - fr.xmin], [dx, fr.xmax - p1[0]], [-dy, p1[1] - fr.ymin], [dy, fr.ymax - p1[1]]];
    for (const [p, q] of tests) {
      if (Math.abs(p) < 1e-12) { if (q < 0) return null; continue; }
      const t = q / p;
      if (p < 0) t0 = Math.max(t0, t); else t1 = Math.min(t1, t);
    }
    if (t0 >= t1) return null;
    return [[p1[0] + t0 * dx, p1[1] + t0 * dy], [p1[0] + t1 * dx, p1[1] + t1 * dy]];
  }

  root.Graph = { renderGraph, renderRegion, COLORS };
})(window);

// Môn Tin học — Khoa học dữ liệu và lập trình robot:
// mô tả dữ liệu (như describe() của pandas: trung bình, trung vị, mốt, độ lệch chuẩn, tứ phân vị; tô ô thiếu và giá trị ngoại lai),
// trực quan hoá dữ liệu từ bảng (cột, đường, tròn, phân tán + đường xu hướng, tần số, hộp), nhóm và tổng hợp (như groupby),
// ma trận tương quan (bản đồ nhiệt), sân robot mô phỏng chạy chương trình từng bước.
(function (root) {
  'use strict';
  const T = root.TinHoc;
  if (!T || !T.dangKy || !T._ve || !T._ve2) return;
  const { r1, esc, tx, rc, ln, pl, ci, khung, tw, clamp, FONT, INK, RED, BLUE } = T._ve;
  const { fmt, so, dsSo, truc, buocDep, MAU } = T._ve2;

  // ---------------- bảng dữ liệu ----------------
  // dòng đầu là tên cột; các ô ngăn bằng dấu | , dấu ; hoặc phím Tab (dán từ Excel)
  const laSo = (v) => v !== '' && /^[-−+]?\d*[.,]?\d+$/.test(v);
  function docBang(src) {
    const lines = String(src || '').replace(/\r/g, '').split('\n').filter((l) => l.trim());
    if (lines.length < 2) throw Error('Cần dòng tên cột và ít nhất một dòng dữ liệu (các ô ngăn bằng dấu |)');
    const tach = (l) => l.split(/\t|\||;/).map((s) => s.trim());
    const cot = tach(lines[0]);
    const hang = lines.slice(1).map((l) => { const r = tach(l); while (r.length < cot.length) r.push(''); return r.slice(0, cot.length); });
    const soCot = (c) => hang.map((r) => (laSo(r[c]) ? so(r[c]) : NaN));
    const kieuSo = cot.map((_, c) => { const co = hang.filter((r) => r[c] !== ''); return co.length > 0 && co.filter((r) => laSo(r[c])).length >= co.length * 0.6; });
    const tim = (ten) => { const n = String(ten || '').trim().toLowerCase(); return n ? cot.findIndex((c) => c.toLowerCase() === n) : -1; };
    return { cot, hang, soCot, kieuSo, tim };
  }
  const xep = (a) => a.slice().sort((p, q) => p - q);
  const trungVi = (s) => (s.length ? (s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2) : NaN);
  // thống kê mô tả của một dãy số (bỏ ô thiếu); tứ phân vị theo cách SGK Toán 10 (trung vị của hai nửa)
  function moTa(vals) {
    const a = vals.filter((v) => !isNaN(v)), s = xep(a), n = a.length;
    if (!n) return { n: 0, thieu: vals.length };
    const tb = a.reduce((x, y) => x + y, 0) / n, ds = Math.sqrt(a.reduce((x, y) => x + (y - tb) * (y - tb), 0) / n);
    const q1 = n > 1 ? trungVi(s.slice(0, Math.floor(n / 2))) : s[0], q3 = n > 1 ? trungVi(s.slice(Math.ceil(n / 2))) : s[0], iqr = q3 - q1;
    const dem = {};
    a.forEach((v) => { dem[v] = (dem[v] || 0) + 1; });
    const mx = Math.max(...Object.values(dem)), mot = mx > 1 ? Object.keys(dem).filter((k) => dem[k] === mx).map(Number) : [];
    const ngoai = a.filter((v) => v < q1 - 1.5 * iqr || v > q3 + 1.5 * iqr);
    return { n, thieu: vals.length - n, tb, tv: trungVi(s), mot, min: s[0], max: s[n - 1], ds, q1, q3, ngoai };
  }
  function tuongQuan(x, y) {
    const P = x.map((v, i) => [v, y[i]]).filter((p) => !isNaN(p[0]) && !isNaN(p[1])), n = P.length;
    if (n < 2) return NaN;
    const mx = P.reduce((s, p) => s + p[0], 0) / n, my = P.reduce((s, p) => s + p[1], 0) / n;
    let sxy = 0, sxx = 0, syy = 0;
    P.forEach(([a, b]) => { sxy += (a - mx) * (b - my); sxx += (a - mx) * (a - mx); syy += (b - my) * (b - my); });
    return sxx && syy ? sxy / Math.sqrt(sxx * syy) : NaN;
  }
  // vẽ một bảng: rows (mảng các dòng), dòng 0 là tiêu đề; mau(i, j) → [nền, màu chữ, đậm]
  function veBang(rows, x0, y0, fs, mau) {
    const nc = Math.max(...rows.map((r) => r.length)), cw = [];
    for (let j = 0; j < nc; j++) cw.push(Math.min(fs * 16, Math.max(fs * 2.6, ...rows.map((r) => tw(r[j] === undefined ? '' : r[j], fs) + fs * 1.1))));
    const rh = fs * 1.7, W = cw.reduce((a, b) => a + b, 0), H = rh * rows.length, P = [];
    let x = x0;
    cw.forEach((w, j) => {
      rows.forEach((r, i) => {
        const [nen, chu, dam, nghieng] = mau ? mau(i, j) || [] : [];
        const bg = nen || (i === 0 ? '#e3f2fd' : '');
        if (bg) P.push(rc(x, y0 + i * rh, w, rh, bg));
        const t = r[j] === undefined ? '' : String(r[j]), lr = i > 0 && laSo(t);
        P.push(tx(lr ? x + w - fs * 0.5 : x + fs * 0.5, y0 + i * rh + rh / 2, t, { fs, a: lr ? 'end' : 'start', b: i === 0 || dam, i: nghieng, fill: chu || (i === 0 ? '#0d47a1' : INK) }));
      });
      x += w;
    });
    for (let i = 0; i <= rows.length; i++) P.push(ln(x0, y0 + i * rh, x0 + W, y0 + i * rh, i <= 1 || i === rows.length ? INK : '#c8c8c8', i <= 1 || i === rows.length ? 1.4 : 1));
    x = x0;
    [0, ...cw].forEach((w) => { x += w; P.push(ln(x, y0, x, y0 + H, '#c8c8c8', 1)); });
    P.push(ln(x0, y0, x0, y0 + H, INK, 1.4), ln(x0 + W, y0, x0 + W, y0 + H, INK, 1.4));
    return { P, W, H };
  }

  // ======================= MÔ TẢ DỮ LIỆU =======================
  const TEN_TK = [['n', 'Số giá trị'], ['thieu', 'Giá trị thiếu'], ['tb', 'Trung bình'], ['tv', 'Trung vị'], ['mot', 'Mốt'], ['min', 'Nhỏ nhất'], ['max', 'Lớn nhất'], ['kbt', 'Khoảng biến thiên'], ['ds', 'Độ lệch chuẩn'], ['q1', 'Tứ phân vị Q1'], ['q3', 'Tứ phân vị Q3'], ['ngoai', 'Giá trị ngoại lai']];
  function renderMoTa(o, w, h, out) {
    const B = docBang(o.data), fs = +o.fs || 15, hien = o.hien || 'ca', P = [];
    const cs = B.cot.map((_, c) => c).filter((c) => B.kieuSo[c]), M = {};
    cs.forEach((c) => { M[c] = moTa(B.soCot(c)); });
    let y = 0, W = 0;
    if (hien !== 'mota') {
      const tb = veBang([B.cot, ...B.hang.map((r) => r.map((v) => (v === '' ? '(trống)' : v)))], 0, y + fs * 1.8, fs, (i, j) => {
        if (!i) return null;
        const v = B.hang[i - 1][j];
        if (v === '') return ['#fff59d', '#9e9e9e', false, true];
        if (M[j] && M[j].ngoai && laSo(v) && M[j].ngoai.includes(so(v))) return ['#ffcdd2', RED, true];
        return null;
      });
      P.push(tx(0, y + 10, 'Bảng dữ liệu (' + B.hang.length + ' dòng, ' + B.cot.length + ' cột)', { fs: fs * 1.1, b: true, fill: BLUE }));
      P.push(...tb.P);
      y += tb.H + fs * 1.8 + fs * 1.6;
      W = Math.max(W, tb.W);
    }
    if (hien !== 'bang' && cs.length) {
      const cell = (k, m) => {
        if (!m.n) return k === 'thieu' ? String(m.thieu) : '—';
        if (k === 'mot') return m.mot.length && m.mot.length <= 3 ? m.mot.map((v) => fmt(v, 2)).join('; ') : '—';
        if (k === 'kbt') return fmt(m.max - m.min, 2);
        if (k === 'ngoai') return m.ngoai.length ? m.ngoai.map((v) => fmt(v, 2)).join('; ') : 'không';
        if (k === 'n' || k === 'thieu') return String(m[k]);
        return fmt(m[k], 2);
      };
      const rows = [['Thống kê', ...cs.map((c) => B.cot[c])], ...TEN_TK.map(([k, t]) => [t, ...cs.map((c) => cell(k, M[c]))])];
      const y0 = y;
      const tb = veBang(rows, 0, y0 + fs * 1.8, fs, (i, j) => (i && j === 0 ? ['#f5f5f5', INK, true] : i && TEN_TK[i - 1][0] === 'ngoai' && rows[i][j] !== 'không' ? ['', RED, true] : i && TEN_TK[i - 1][0] === 'thieu' && rows[i][j] !== '0' ? ['', '#f57f17', true] : null));
      P.push(tx(0, y0 + 10, 'Thống kê mô tả các cột số', { fs: fs * 1.1, b: true, fill: BLUE }), ...tb.P);
      y = y0 + fs * 1.8 + tb.H + fs * 1.4;
      W = Math.max(W, tb.W);
    }
    const chu = 'Ô vàng: giá trị thiếu · ô đỏ: giá trị ngoại lai (nhỏ hơn Q1 − 1,5·IQR hoặc lớn hơn Q3 + 1,5·IQR, IQR = Q3 − Q1)';
    P.push(tx(0, y, chu, { fs: fs * 0.85, i: true, fill: '#555' }));
    khung(out, Math.max(W, tw(chu, fs * 0.85)) + 10, y + fs * 1.2, w, h, ['<g transform="translate(5,5)">', ...P, '</g>']);
  }

  // ======================= TRỰC QUAN HOÁ DỮ LIỆU =======================
  const BD_K = { cot: 'Biểu đồ cột', duong: 'Biểu đồ đường', tron: 'Biểu đồ tròn', phantan: 'Biểu đồ phân tán (điểm) + đường xu hướng', tanso: 'Biểu đồ tần số (histogram)', hop: 'Biểu đồ hộp (box plot)' };
  // trục số liệu đứng cao H, từ a đến b
  function trucY(a, b, H, X0, X1, khong0) {
    if (!khong0 && a > 0) a = 0;
    if (!khong0 && b < 0) b = 0;
    if (b - a < 1e-12) b = a + 1;
    const st = buocDep((b - a) / 5), lo = Math.floor(a / st) * st, hi = Math.ceil(b / st) * st, Y = (v) => H - (v - lo) / (hi - lo) * H, P = [];
    for (let v = lo; v <= hi + st / 1e6; v += st) { P.push(ln(X0, Y(v), X1, Y(v), '#e3e6ea', 1), tx(X0 - 6, Y(v), fmt(v, 4), { fs: 13, a: 'end', fill: '#555' })); }
    P.push(ln(X0, 0, X0, H, INK, 1.6), ln(X0, khong0 ? H : Y(0), X1, khong0 ? H : Y(0), INK, 1.6));
    return { Y, P };
  }
  function renderBieuDo(o, w, h, out, errs) {
    const B = docBang(o.data), kieu = o.kieu || 'cot', P = [], CW = 480, CH = 280;
    const ix = B.tim(o.cotx), iy0 = B.tim(o.coty), soC = B.cot.map((_, c) => c).filter((c) => B.kieuSo[c]);
    // tên cột ghi sai: báo ngay, không lặng lẽ lấy cột khác
    for (const [ten, i] of [[o.cotx, ix], [o.coty, iy0]]) if (String(ten || '').trim() && i < 0) { errs.push('Không có cột "' + String(ten).trim() + '". Các cột: ' + B.cot.join(', ')); return; }
    const iy = iy0 >= 0 ? iy0 : soC.find((c) => c !== ix);
    const nhanX = ix >= 0 ? B.hang.map((r) => r[ix]) : B.hang.map((r, i) => String(i + 1));
    let tieuDe = String(o.tieude || '').trim(), ghi = '';
    let W = CW + 60, H = CH + 60;
    const can = (c, ten) => { if (c === undefined || c < 0 || !B.kieuSo[c]) { errs.push('Chưa có ' + ten + ' (ghi đúng tên một cột số)'); return false; } return true; };
    if (kieu === 'cot' || kieu === 'duong') {
      if (!can(iy, 'cột số liệu')) return;
      const v = B.soCot(iy), n = v.length, A = trucY(Math.min(0, ...v.filter((x) => !isNaN(x))), Math.max(...v.filter((x) => !isNaN(x))), CH, 0, CW), bw = CW / n;
      P.push(...A.P);
      const pts = [];
      v.forEach((y, i) => {
        const cx = bw * (i + 0.5);
        if (!isNaN(y)) {
          if (kieu === 'cot') P.push(rc(cx - bw * 0.32, Math.min(A.Y(y), A.Y(0)), bw * 0.64, Math.abs(A.Y(y) - A.Y(0)), MAU[1]));
          else pts.push([cx, A.Y(y)]);
          P.push(tx(cx, A.Y(y) - (y >= 0 ? 12 : -12), fmt(y, 2), { fs: 13, a: 'middle', b: true }));
        }
        P.push(tx(cx, CH + 16, nhanX[i], { fs: 13, a: 'middle' }));
      });
      if (kieu === 'duong') { P.push(pl(pts, MAU[0], 2.6)); pts.forEach((p) => P.push(ci(p[0], p[1], 5, MAU[0], '#ffffff', 1.5))); }
      tieuDe = tieuDe || B.cot[iy] + (ix >= 0 ? ' theo ' + B.cot[ix] : '');
      P.push(tx(0, -16, B.cot[iy], { fs: 14, i: true }));
    } else if (kieu === 'tron') {
      let nhan, v;
      if (iy0 >= 0 && B.kieuSo[iy0]) { nhan = nhanX; v = B.soCot(iy0).map((x) => (isNaN(x) ? 0 : Math.max(0, x))); }
      else { const c = ix >= 0 ? ix : 0, dem = {}; B.hang.forEach((r) => { if (r[c] !== '') dem[r[c]] = (dem[r[c]] || 0) + 1; }); nhan = Object.keys(dem); v = nhan.map((k) => dem[k]); tieuDe = tieuDe || 'Tỉ lệ theo ' + B.cot[c]; }
      const tong = v.reduce((a, b) => a + b, 0) || 1, R = 120, cx = 140, cy = 140;
      let goc = -Math.PI / 2;
      v.forEach((x, i) => {
        const g = x / tong * 2 * Math.PI, m = MAU[i % MAU.length];
        if (g >= 2 * Math.PI - 1e-9) P.push(ci(cx, cy, R, m, '#ffffff', 2));
        else if (g > 0) P.push(`<path d="M${cx} ${cy}L${r1(cx + R * Math.cos(goc))} ${r1(cy + R * Math.sin(goc))}A${R} ${R} 0 ${g > Math.PI ? 1 : 0} 1 ${r1(cx + R * Math.cos(goc + g))} ${r1(cy + R * Math.sin(goc + g))}Z" fill="${m}" stroke="#ffffff" stroke-width="2"/>`);
        if (g > 0.25) P.push(tx(cx + R * 0.62 * Math.cos(goc + g / 2), cy + R * 0.62 * Math.sin(goc + g / 2), fmt(x / tong * 100, 1) + '%', { fs: 14, a: 'middle', b: true, fill: '#ffffff' }));
        P.push(rc(300, 30 + i * 28 - 8, 16, 16, m), tx(324, 30 + i * 28, nhan[i] + ' (' + fmt(x, 2) + ')', { fs: 15 }));
        goc += g;
      });
      W = Math.max(330 + Math.max(...nhan.map((k, i) => tw(k + ' (' + fmt(v[i], 2) + ')', 15))), 300);
      H = Math.max(2 * R + 40, 30 + v.length * 28);
    } else if (kieu === 'phantan') {
      if (!can(ix, 'cột trục ngang') || !can(iy, 'cột trục đứng')) return;
      const xv = B.soCot(ix), yv = B.soCot(iy), D = xv.map((x, i) => [x, yv[i]]).filter((p) => !isNaN(p[0]) && !isNaN(p[1]));
      if (D.length < 2) { errs.push('Cần ít nhất 2 cặp số'); return; }
      const n = D.length, mx = D.reduce((s, p) => s + p[0], 0) / n, my = D.reduce((s, p) => s + p[1], 0) / n;
      const sxx = D.reduce((s, p) => s + (p[0] - mx) ** 2, 0), a = sxx ? D.reduce((s, p) => s + (p[0] - mx) * (p[1] - my), 0) / sxx : 0, b = my - a * mx;
      const x0 = Math.min(...D.map((p) => p[0])), x1 = Math.max(...D.map((p) => p[0]));
      // hệ trục chứa cả hai đầu đường xu hướng
      const ysT = D.map((p) => p[1]).concat(o.xuhuong ? [a * x0 + b, a * x1 + b] : []);
      const A = truc(D.map((p) => p[0]), ysT, CW, CH, false, B.cot[ix], B.cot[iy]);
      P.push(...A.P);
      const r = tuongQuan(xv, yv);
      if (o.xuhuong) {
        P.push(ln(A.X(x0), A.Y(a * x0 + b), A.X(x1), A.Y(a * x1 + b), RED, 2.2));
        ghi = 'Đường xu hướng: y = ' + fmt(a) + 'x ' + (b < 0 ? '− ' + fmt(-b) : '+ ' + fmt(b)) + '     ';
      }
      D.forEach((p) => P.push(ci(A.X(p[0]), A.Y(p[1]), 5.5, MAU[1], '#ffffff', 1.4)));
      ghi += 'Hệ số tương quan r = ' + fmt(r) + ' (' + moTaR(r) + ')';
      tieuDe = tieuDe || B.cot[iy] + ' và ' + B.cot[ix];
      W = A.w + 40; H = A.h + 50;
    } else if (kieu === 'tanso') {
      if (!can(iy, 'cột số liệu')) return;
      const v = B.soCot(iy).filter((x) => !isNaN(x)), k = clamp(Math.round(+o.nhom || 5), 2, 20), lo = Math.min(...v), hi = Math.max(...v), d = (hi - lo) / k || 1;
      const dem = new Array(k).fill(0);
      v.forEach((x) => { dem[Math.min(k - 1, Math.floor((x - lo) / d))]++; });
      const A = trucY(0, Math.max(...dem), CH, 0, CW), bw = CW / k;
      P.push(...A.P);
      dem.forEach((c, i) => {
        P.push(rc(i * bw, A.Y(c), bw, CH - A.Y(c), '#90caf9', INK, 1.2));
        if (c) P.push(tx((i + 0.5) * bw, A.Y(c) - 11, c, { fs: 13, a: 'middle', b: true }));
        P.push(tx(i * bw, CH + 16, fmt(lo + i * d, 2), { fs: 12, a: 'middle' }));
      });
      P.push(tx(CW, CH + 16, fmt(hi, 2), { fs: 12, a: 'middle' }), tx(0, -16, 'Tần số', { fs: 14, i: true }), tx(CW, CH + 38, B.cot[iy], { fs: 14, a: 'end', i: true }));
      tieuDe = tieuDe || 'Phân bố ' + B.cot[iy] + ' (' + k + ' nhóm)';
      H = CH + 50;
    } else {
      if (!can(iy, 'cột số liệu')) return;
      const v = B.soCot(iy), nhom = ix >= 0 ? [...new Set(B.hang.map((r) => r[ix]).filter((s) => s !== ''))] : [''];
      const G = nhom.map((g) => moTa(v.filter((x, i) => ix < 0 || B.hang[i][ix] === g)));
      const all = v.filter((x) => !isNaN(x)), A = trucY(Math.min(...all), Math.max(...all), CH, 0, CW, true), bw = CW / nhom.length;
      P.push(...A.P);
      G.forEach((m, i) => {
        if (!m.n) return;
        const cx = (i + 0.5) * bw, hw = Math.min(50, bw * 0.3), lo = Math.max(m.min, m.q1 - 1.5 * (m.q3 - m.q1)), hi = Math.min(m.max, m.q3 + 1.5 * (m.q3 - m.q1));
        const loR = Math.min(...v.filter((x, j) => !isNaN(x) && (ix < 0 || B.hang[j][ix] === nhom[i]) && x >= lo)), hiR = Math.max(...v.filter((x, j) => !isNaN(x) && (ix < 0 || B.hang[j][ix] === nhom[i]) && x <= hi));
        P.push(ln(cx, A.Y(loR), cx, A.Y(m.q1), INK, 1.5), ln(cx, A.Y(m.q3), cx, A.Y(hiR), INK, 1.5), ln(cx - hw / 2, A.Y(loR), cx + hw / 2, A.Y(loR), INK, 1.5), ln(cx - hw / 2, A.Y(hiR), cx + hw / 2, A.Y(hiR), INK, 1.5));
        P.push(`<rect x="${r1(cx - hw)}" y="${r1(A.Y(m.q3))}" width="${r1(hw * 2)}" height="${r1(A.Y(m.q1) - A.Y(m.q3))}" fill="${MAU[i % MAU.length]}" fill-opacity="0.33" stroke="${INK}" stroke-width="1.6"/>`, ln(cx - hw, A.Y(m.tv), cx + hw, A.Y(m.tv), INK, 2.6));
        m.ngoai.forEach((x) => P.push(ci(cx, A.Y(x), 4, '#ffffff', RED, 1.6)));
        P.push(tx(cx, CH + 16, nhom[i] || B.cot[iy], { fs: 14, a: 'middle', b: true }), tx(cx + hw + 4, A.Y(m.tv), 'Me = ' + fmt(m.tv, 2), { fs: 12, fill: '#555' }));
      });
      P.push(tx(0, -16, B.cot[iy], { fs: 14, i: true }));
      ghi = 'Hộp: từ Q1 đến Q3, vạch giữa là trung vị; râu tới giá trị xa nhất không ngoại lai; chấm đỏ: ngoại lai';
      tieuDe = tieuDe || B.cot[iy] + (ix >= 0 ? ' theo ' + B.cot[ix] : '');
    }
    const Q = [tx(W / 2 - 40, -48, tieuDe, { fs: 18, a: 'middle', b: true }), ...P];
    if (ghi) Q.push(tx(-40, H + 20, ghi, { fs: 14, i: true, fill: '#555' }));
    khung(out, Math.max(W + 60, tw(ghi, 14) + 20, tw(tieuDe, 18) + 20), H + 110, w, h, ['<g transform="translate(56,74)">', ...Q, '</g>']);
  }
  const moTaR = (r) => (isNaN(r) ? 'không xác định' : (Math.abs(r) >= 0.7 ? 'tương quan mạnh' : Math.abs(r) >= 0.3 ? 'tương quan vừa' : 'tương quan yếu') + (Math.abs(r) >= 0.3 ? (r > 0 ? ', thuận' : ', nghịch') : ''));

  // ======================= NHÓM VÀ TỔNG HỢP (GROUP BY) =======================
  const PHEP = { dem: 'Đếm số dòng (count)', tong: 'Tổng (sum)', tb: 'Trung bình (mean)', max: 'Lớn nhất (max)', min: 'Nhỏ nhất (min)' };
  function nhomDL(o) {
    const B = docBang(o.data), ig = B.tim(o.cotnhom), iv = B.tim(o.cotso), phep = o.phep || 'tb';
    if (ig < 0) throw Error('Chưa có cột để nhóm (ghi đúng tên cột)');
    if (phep !== 'dem' && (iv < 0 || !B.kieuSo[iv])) throw Error('Chưa có cột số để tính (ghi đúng tên một cột số)');
    const v = iv >= 0 ? B.soCot(iv) : [], keys = [...new Set(B.hang.map((r) => r[ig]).filter((s) => s !== ''))];
    const kq = keys.map((k) => {
      const idx = B.hang.map((r, i) => (r[ig] === k ? i : -1)).filter((i) => i >= 0), a = idx.map((i) => v[i]).filter((x) => !isNaN(x));
      const val = phep === 'dem' ? idx.length : !a.length ? NaN : phep === 'tong' ? a.reduce((s, x) => s + x, 0) : phep === 'tb' ? a.reduce((s, x) => s + x, 0) / a.length : phep === 'max' ? Math.max(...a) : Math.min(...a);
      return [k, val];
    });
    return { B, ig, iv, phep, kq };
  }
  function renderNhom(o, w, h, out) {
    const R = nhomDL(o), fs = 15, ten = R.phep === 'dem' ? 'Số dòng' : { tong: 'Tổng', tb: 'Trung bình', max: 'Lớn nhất', min: 'Nhỏ nhất' }[R.phep] + ' ' + R.B.cot[R.iv];
    const tb = veBang([[R.B.cot[R.ig], ten], ...R.kq.map(([k, v]) => [k, fmt(v, 2)])], 0, 34, fs), P = [...tb.P];
    const ma = R.phep === 'dem' ? 'df.groupby("' + R.B.cot[R.ig] + '").size()' : 'df.groupby("' + R.B.cot[R.ig] + '")["' + R.B.cot[R.iv] + '"].' + { tong: 'sum', tb: 'mean', max: 'max', min: 'min' }[R.phep] + '()';
    P.push(tx(0, 10, ma, { fs: 14, font: T._ve.MONO, fill: '#6639ba' }));
    const x0 = tb.W + 50, bw = 260, mx = Math.max(...R.kq.map((k) => (isNaN(k[1]) ? 0 : Math.abs(k[1]))), 1e-9), rh = fs * 1.7;
    R.kq.forEach(([k, v], i) => {
      const y = 34 + (i + 1) * rh, l = isNaN(v) ? 0 : Math.abs(v) / mx * bw;
      P.push(rc(x0, y + rh * 0.18, l, rh * 0.64, MAU[i % MAU.length]), tx(x0 + l + 6, y + rh / 2, fmt(v, 2), { fs: 14, b: true }));
    });
    P.push(ln(x0, 34 + rh, x0, 34 + rh * (R.kq.length + 1), INK, 1.4), tx(x0, 34 + rh / 2, ten, { fs: 14, i: true }));
    khung(out, Math.max(x0 + bw + 70, ma.length * 14 * 0.6) + 10, 34 + tb.H + 10, w, h, ['<g transform="translate(5,5)">', ...P, '</g>']);
  }

  // ======================= MA TRẬN TƯƠNG QUAN =======================
  function renderTuongQuan(o, w, h, out, errs) {
    const B = docBang(o.data), cs = B.cot.map((_, c) => c).filter((c) => B.kieuSo[c]);
    if (cs.length < 2) { errs.push('Cần ít nhất 2 cột số'); return; }
    const fs = 15, cell = 78, lw = Math.max(...cs.map((c) => tw(B.cot[c], fs))) + 14, P = [];
    const mau = (r) => { if (isNaN(r)) return '#eeeeee'; const t = Math.min(1, Math.abs(r)), c = r >= 0 ? [30, 136, 229] : [229, 57, 53]; return 'rgb(' + c.map((x) => Math.round(255 - (255 - x) * t)).join(',') + ')'; };
    cs.forEach((a, i) => {
      P.push(tx(lw - 8, lw + i * cell + cell / 2, B.cot[a], { fs, a: 'end', b: true }));
      P.push(`<text x="${r1(lw + i * cell + cell / 2)}" y="${r1(lw - 8)}" font-family="${FONT}" font-size="${fs}" font-weight="bold" fill="${INK}" transform="rotate(-35 ${r1(lw + i * cell + cell / 2)} ${r1(lw - 8)})">${esc(B.cot[a])}</text>`);
      cs.forEach((b, j) => {
        const r = tuongQuan(B.soCot(a), B.soCot(b));
        P.push(rc(lw + j * cell, lw + i * cell, cell, cell, mau(r), '#ffffff', 2));
        P.push(tx(lw + j * cell + cell / 2, lw + i * cell + cell / 2, isNaN(r) ? '—' : fmt(r, 2), { fs: 16, a: 'middle', b: true, fill: Math.abs(r) > 0.6 ? '#ffffff' : INK }));
      });
    });
    const y = lw + cs.length * cell + 24, chu = 'Hệ số tương quan r từ −1 đến 1: xanh đậm — tương quan thuận mạnh, đỏ đậm — tương quan nghịch mạnh, gần 0 — hầu như không liên hệ';
    P.push(tx(0, y, chu, { fs: 13, i: true, fill: '#555' }));
    khung(out, Math.max(lw + cs.length * cell, tw(chu, 13)) + 10, y + 16, w, h, ['<g transform="translate(5,5)">', ...P, '</g>']);
  }

  // ======================= SÂN ROBOT MÔ PHỎNG =======================
  const HUONG = { 'đông': 0, phải: 0, e: 0, east: 0, nam: 1, xuống: 1, s: 1, south: 1, 'tây': 2, trái: 2, w: 2, west: 2, 'bắc': 3, lên: 3, n: 3, north: 3 };
  const DX = [1, 0, -1, 0], DY = [0, 1, 0, -1], TEN_H = ['đông', 'nam', 'tây', 'bắc'];
  const cap = (s) => String(s || '').split(';').map((p) => dsSo(p)).filter((p) => p.length >= 2).map((p) => [Math.round(p[0]), Math.round(p[1])]);
  // dịch chương trình thành dãy lệnh đơn (mỗi bước đi một ô), kèm số dòng để tô sáng
  function dichRobot(src) {
    const lines = String(src || '').split('\n'), out = [];
    function khoi(i, dung) {
      const ds = [];
      for (; i < lines.length; i++) {
        const s = lines[i].trim().toLowerCase();
        if (!s || s.startsWith('#')) continue;
        if (/^(hết|hết lặp|kết thúc|end)\b/.test(s)) { if (dung) return [ds, i]; continue; }
        let m;
        if ((m = s.match(/^(lặp lại|lặp|repeat)\s+(\d+)/))) { const [con, j] = khoi(i + 1, true); for (let k = 0; k < Math.min(+m[2], 50); k++) ds.push(...con); i = j; continue; }
        if ((m = s.match(/^(tiến|đi tới|đi|forward|move)\s*(\d+)?/))) { for (let k = 0; k < Math.min(+(m[2] || 1), 50); k++) ds.push({ l: i, k: 'tien' }); continue; }
        if ((m = s.match(/^(lùi|back|backward)\s*(\d+)?/))) { for (let k = 0; k < Math.min(+(m[2] || 1), 50); k++) ds.push({ l: i, k: 'lui' }); continue; }
        if (/^(rẽ|quay)\s+trái|^(turn )?left/.test(s)) { ds.push({ l: i, k: 'trai' }); continue; }
        if (/^(rẽ|quay)\s+phải|^(turn )?right/.test(s)) { ds.push({ l: i, k: 'phai' }); continue; }
        ds.push({ l: i, k: 'loi', t: lines[i].trim() });
      }
      return [ds, i];
    }
    out.push(...khoi(0, false)[0]);
    return out;
  }
  function robotBuoc(o) {
    const g = dsSo(o.luoi), C = clamp(Math.round(g[0] || 8), 2, 20), R = clamp(Math.round(g[1] || 6), 2, 20);
    const bd = String(o.batdau || '1 1 đông').trim().split(/[\s;,]+/), cn = cap(o.vatcan), dich = cap(o.dich)[0];
    let x = clamp(Math.round(so(bd[0]) || 1), 1, C), y = clamp(Math.round(so(bd[1]) || 1), 1, R), d = HUONG[(bd[2] || 'đông').toLowerCase()] || 0;
    const path = [[x, y]], S = [{ x, y, d, path: path.slice(), l: -1, msg: 'Robot ở ô (' + x + ', ' + y + '), hướng ' + TEN_H[d] }];
    const ds = dichRobot(o.lenh);
    for (const c of ds.slice(0, 400)) {
      if (c.k === 'loi') { S.push({ x, y, d, path: path.slice(), l: c.l, msg: 'Không hiểu lệnh "' + c.t + '"', loi: true }); break; }
      if (c.k === 'trai' || c.k === 'phai') { d = (d + (c.k === 'phai' ? 1 : 3)) % 4; S.push({ x, y, d, path: path.slice(), l: c.l, msg: 'Rẽ ' + (c.k === 'phai' ? 'phải' : 'trái') + ': quay về hướng ' + TEN_H[d] }); continue; }
      const s = c.k === 'tien' ? 1 : -1, nx = x + DX[d] * s, ny = y + DY[d] * s;
      if (nx < 1 || ny < 1 || nx > C || ny > R) { S.push({ x, y, d, path: path.slice(), l: c.l, msg: 'Dừng: robot sẽ đi ra ngoài sân!', loi: true }); break; }
      if (cn.some((p) => p[0] === nx && p[1] === ny)) { S.push({ x, y, d, path: path.slice(), l: c.l, msg: 'Dừng: phía trước là vật cản ở ô (' + nx + ', ' + ny + ')!', loi: true }); break; }
      x = nx; y = ny; path.push([x, y]);
      const toi = dich && x === dich[0] && y === dich[1];
      S.push({ x, y, d, path: path.slice(), l: c.l, msg: (c.k === 'tien' ? 'Tiến' : 'Lùi') + ' 1 ô tới (' + x + ', ' + y + ')' + (toi ? ' — đã tới đích sau ' + (path.length - 1) + ' ô!' : ''), toi });
      if (toi) break;
    }
    const cuoi = S[S.length - 1];
    if (!cuoi.loi && !cuoi.toi && dich && S.length > 1) cuoi.msg += ' — hết chương trình, chưa tới đích';
    return { C, R, cn, dich, S };
  }
  function renderRobot(o, w, h, out) {
    const G = robotBuoc(o), i = clamp(Math.round(+o.st || 0), 0, G.S.length - 1), s = G.S[i], c = 46, P = [];
    const cx = (x) => (x - 0.5) * c, cy = (y) => (y - 0.5) * c;
    P.push(rc(0, 0, G.C * c, G.R * c, '#fafafa'));
    for (let x = 0; x <= G.C; x++) P.push(ln(x * c, 0, x * c, G.R * c, '#cfd8dc', 1));
    for (let y = 0; y <= G.R; y++) P.push(ln(0, y * c, G.C * c, y * c, '#cfd8dc', 1));
    for (let x = 1; x <= G.C; x++) P.push(tx(cx(x), -12, x, { fs: 13, a: 'middle', fill: '#777' }));
    for (let y = 1; y <= G.R; y++) P.push(tx(-12, cy(y), y, { fs: 13, a: 'middle', fill: '#777' }));
    G.cn.forEach(([x, y]) => P.push(rc((x - 1) * c + 2, (y - 1) * c + 2, c - 4, c - 4, '#546e7a', null, 0, 4)));
    if (G.dich) {
      const [x, y] = G.dich;
      P.push(rc((x - 1) * c + 2, (y - 1) * c + 2, c - 4, c - 4, '#c8e6c9', '#2e7d32', 1.5, 4));
      P.push(ln(cx(x) - 6, cy(y) + 14, cx(x) - 6, cy(y) - 15, INK, 2), `<path d="M${r1(cx(x) - 6)} ${r1(cy(y) - 15)}L${r1(cx(x) + 12)} ${r1(cy(y) - 9)}L${r1(cx(x) - 6)} ${r1(cy(y) - 3)}Z" fill="#e53935"/>`);
    }
    if (s.path.length > 1) P.push(pl(s.path.map(([x, y]) => [cx(x), cy(y)]), '#fb8c00', 4));
    const rx = cx(s.x), ry = cy(s.y), an = [0, 90, 180, 270][s.d];
    P.push(ci(rx, ry, 17, s.loi ? '#e53935' : BLUE, '#ffffff', 2));
    P.push(`<polygon points="${r1(rx + 13)},${r1(ry)} ${r1(rx - 7)},${r1(ry - 9)} ${r1(rx - 3)},${r1(ry)} ${r1(rx - 7)},${r1(ry + 9)}" fill="#ffffff" transform="rotate(${an} ${r1(rx)} ${r1(ry)})"/>`);
    // chương trình, dòng đang chạy tô vàng
    const lines = String(o.lenh || '').split('\n'), x0 = G.C * c + 40, lh = 24;
    P.push(tx(x0, -12, 'Chương trình', { fs: 15, b: true, fill: BLUE }));
    lines.forEach((l, j) => {
      if (j === s.l) P.push(rc(x0 - 4, j * lh, 230, lh, '#fff59d'));
      P.push(tx(x0, j * lh + lh / 2, (j + 1) + '  ' + l.replace(/\t/g, '  '), { fs: 14, font: T._ve.MONO, fill: j === s.l ? INK : '#444' }));
    });
    const Hh = Math.max(G.R * c, lines.length * lh), tieuDe = 'Robot trên sân ' + G.C + ' × ' + G.R + '   ·   bước ' + (i + 1) + '/' + G.S.length;
    P.push(tx(-24, -42, tieuDe, { fs: 17, b: true }), tx(-24, Hh + 26, s.msg, { fs: 16, b: !!(s.loi || s.toi), fill: s.loi ? RED : s.toi ? '#2e7d32' : BLUE }));
    khung(out, Math.max(x0 + 240, tw(s.msg, 16)) + 40, Hh + 96, w, h, ['<g transform="translate(34,58)">', ...P, '</g>']);
  }

  // ======================= ĐĂNG KÝ =======================
  const DL_MAU = 'Họ tên | Lớp | Chiều cao (cm) | Cân nặng (kg) | Điểm Tin | Giờ dùng mạng/ngày\n' +
    'An | 10A1 | 165 | 54 | 8,5 | 2\nBình | 10A1 | 158 | 49 | 7 | 3\nChi | 10A1 | 152 | 45 | 9 | 1,5\nDũng | 10A1 | 170 | 62 | 6,5 | 4\nGiang | 10A1 | 160 | | 8 | 2,5\n' +
    'Hà | 10A2 | 155 | 47 | 7,5 | 3\nKhang | 10A2 | 175 | 66 | 5,5 | 5\nLinh | 10A2 | 162 | 50 | 9,5 | 1\nMinh | 10A2 | 168 | 58 | 6 | 4,5\nNga | 10A2 | 157 | 48 | 8 | 12';
  const BD_MAU = 'Tháng | Số lượt truy cập | Số bài đăng\n9 | 1200 | 35\n10 | 1850 | 48\n11 | 1600 | 41\n12 | 2300 | 60\n1 | 2100 | 52\n2 | 1400 | 30';
  const PANDAS = 'import pandas as pd\n\ndf = pd.read_csv("hocsinh.csv")\nprint(df.head())          # 5 dòng đầu\nprint(df.describe())      # thống kê mô tả\nprint(df.isna().sum())    # đếm giá trị thiếu\n\ndf = df.dropna()          # bỏ dòng thiếu dữ liệu\ntb = df.groupby("Lop")["DiemTin"].mean()\nprint(tb)\n\ndf.plot.scatter(x="ChieuCao", y="CanNang")';
  const buocRB = (o, v) => { o.st = clamp(v, 0, robotBuoc(o).S.length - 1); };
  T.dangKy({
    ve: { mota: renderMoTa, bieudo: renderBieuDo, nhomdl: renderNhom, tuongquan: renderTuongQuan, robot: renderRobot },
    groups: [
      ['Khoa học dữ liệu', 'tin', {
        dlMoTa: ['Mô tả dữ liệu: thống kê, giá trị thiếu, ngoại lai', { ve: 'mota', data: DL_MAU, hien: 'ca', fs: 15, w: 600, h: 560 }],
        dlCot: ['Biểu đồ cột từ bảng dữ liệu', { ve: 'bieudo', kieu: 'cot', data: BD_MAU, cotx: 'Tháng', coty: 'Số lượt truy cập', nhom: 5, xuhuong: false, tieude: '', w: 520, h: 360 }],
        dlDuong: ['Biểu đồ đường từ bảng dữ liệu', { ve: 'bieudo', kieu: 'duong', data: BD_MAU, cotx: 'Tháng', coty: 'Số bài đăng', nhom: 5, xuhuong: false, tieude: '', w: 520, h: 360 }],
        dlTron: ['Biểu đồ tròn (tỉ lệ theo nhóm)', { ve: 'bieudo', kieu: 'tron', data: DL_MAU, cotx: 'Lớp', coty: '', nhom: 5, xuhuong: false, tieude: 'Tỉ lệ học sinh theo lớp', w: 460, h: 320 }],
        dlPhanTan: ['Biểu đồ phân tán, đường xu hướng, hệ số tương quan', { ve: 'bieudo', kieu: 'phantan', data: DL_MAU, cotx: 'Chiều cao (cm)', coty: 'Cân nặng (kg)', nhom: 5, xuhuong: true, tieude: '', w: 540, h: 400 }],
        dlTanSo: ['Biểu đồ tần số (histogram)', { ve: 'bieudo', kieu: 'tanso', data: DL_MAU, cotx: '', coty: 'Chiều cao (cm)', nhom: 5, xuhuong: false, tieude: '', w: 520, h: 360 }],
        dlHop: ['Biểu đồ hộp so sánh các nhóm (box plot)', { ve: 'bieudo', kieu: 'hop', data: DL_MAU, cotx: 'Lớp', coty: 'Giờ dùng mạng/ngày', nhom: 5, xuhuong: false, tieude: '', w: 520, h: 380 }],
        dlNhom: ['Nhóm và tổng hợp dữ liệu (groupby)', { ve: 'nhomdl', data: DL_MAU, cotnhom: 'Lớp', cotso: 'Điểm Tin', phep: 'tb', w: 520, h: 140 }],
        dlTuongQuan: ['Ma trận tương quan (bản đồ nhiệt)', { ve: 'tuongquan', data: DL_MAU, w: 520, h: 480 }],
        dlPandas: ['Mã Python xử lí dữ liệu (pandas)', { ve: 'code', lang: 'python', src: PANDAS, title: 'phan_tich.py', th: 'sang', num: true, fs: 14, w: 440, h: 300 }],
      }],
      ['Lập trình robot', 'tin', {
        robotSan: ['Sân robot mô phỏng: đi tới đích, tránh vật cản', { ve: 'robot', luoi: '8 6', batdau: '1 1 đông', vatcan: '3 1; 3 2; 3 3; 5 5; 5 6; 7 3; 7 4', dich: '8 6', lenh: 'tiến 1\nrẽ phải\ntiến 3\nrẽ trái\ntiến 4\nrẽ phải\ntiến 2\nrẽ trái\ntiến 2', st: 0, w: 560, h: 340 }],
        robotLap: ['Robot dùng vòng lặp (đi theo hình vuông)', { ve: 'robot', luoi: '6 6', batdau: '2 2 đông', vatcan: '', dich: '', lenh: 'lặp 4\n  tiến 3\n  rẽ phải\nhết', st: 0, w: 520, h: 340 }],
      }],
    ],
    fields: {
      mota: [['data', 'Bảng dữ liệu: dòng đầu là tên cột, các ô ngăn bằng dấu | (dán từ Excel được)', 'area'], ['hien', 'Hiện', 'sel', { ca: 'Bảng dữ liệu và thống kê mô tả', bang: 'Chỉ bảng dữ liệu', mota: 'Chỉ thống kê mô tả' }], ['fs', 'Cỡ chữ', 'num']],
      bieudo: [['kieu', 'Loại biểu đồ', 'sel', BD_K], ['data', 'Bảng dữ liệu: dòng đầu là tên cột, các ô ngăn bằng dấu |', 'area'], ['cotx', 'Cột nhãn / trục ngang (ghi tên cột)'], ['coty', 'Cột số liệu (ghi tên cột)'], ['nhom', 'Số nhóm', 'num'], ['xuhuong', 'Vẽ đường xu hướng', 'chk'], ['tieude', 'Tiêu đề (để trống: tự đặt)']],
      nhomdl: [['data', 'Bảng dữ liệu: dòng đầu là tên cột, các ô ngăn bằng dấu |', 'area'], ['cotnhom', 'Nhóm theo cột'], ['cotso', 'Cột số cần tính'], ['phep', 'Phép tổng hợp', 'sel', PHEP]],
      tuongquan: [['data', 'Bảng dữ liệu: dòng đầu là tên cột, các ô ngăn bằng dấu | (chỉ tính các cột số)', 'area']],
      robot: [['lenh', 'Chương trình: tiến n, lùi n, rẽ trái, rẽ phải, lặp n … hết', 'area'], ['luoi', 'Kích thước sân (số cột, số hàng)'], ['batdau', 'Vị trí và hướng ban đầu (vd 1 1 đông)'], ['vatcan', 'Vật cản (vd 3 1; 3 2)'], ['dich', 'Ô đích (vd 8 6)'], ['st', 'Bước đang xem (bắt đầu từ 0)', 'num']],
    },
    help: {
      mota: 'Tự nhận các cột số; ô trống được coi là giá trị thiếu (tô vàng); giá trị ngoại lai tô đỏ. Độ lệch chuẩn, tứ phân vị tính như SGK Toán 10.',
      bieudo: 'Ghi đúng tên cột như ở dòng đầu bảng. Biểu đồ tròn: bỏ trống "Cột số liệu" thì đếm số dòng theo từng giá trị của cột nhãn. Biểu đồ hộp: "Cột nhãn" là cột để chia nhóm so sánh.',
      nhomdl: 'Giống df.groupby(…) của thư viện pandas: gom các dòng có cùng giá trị ở một cột rồi đếm / tính tổng / trung bình… Dòng mã Python tương ứng hiện ở trên bảng.',
      tuongquan: 'Hệ số tương quan Pearson giữa từng cặp cột số (ô thiếu bị bỏ qua).',
      robot: 'Bấm ⏮ ◀ ▶ ⏭ để chạy từng lệnh; dòng lệnh đang chạy được tô vàng, đường đi màu cam. Ô (cột, hàng) đánh số từ góc trên bên trái; hướng: đông, tây, nam, bắc. Robot dừng khi gặp vật cản, ra ngoài sân hoặc tới đích.',
    },
    label: { robot: (o, key, l) => (key === 'st' ? 'Bước đang xem (0 – ' + (robotBuoc(o).S.length - 1) + ')' : l) },
    use: { bieudo: (o, key) => (key === 'nhom' ? o.kieu === 'tanso' : key === 'xuhuong' ? o.kieu === 'phantan' : true) },
    nut: { robot: (o) => [['⏮', 'Về bước đầu', () => buocRB(o, 0)], ['◀', 'Bước trước', () => buocRB(o, (+o.st || 0) - 1)], ['▶', 'Bước sau', () => buocRB(o, (+o.st || 0) + 1)], ['⏭', 'Bước cuối', () => buocRB(o, 1e9)]] },
  });
  Object.assign(T, { docBang, moTa, tuongQuan, nhomDL, robotBuoc, dichRobot });
})(typeof window !== 'undefined' ? window : globalThis);

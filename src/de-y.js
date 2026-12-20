// Đọc đề từng ý (hình phẳng): mỗi ý của đề phải khớp TRỌN một phép dựng, mỗi điều kiện được đo lại trên hình.
// doc(đề đã chuẩn hoá) → { y: [{ cau, loai: 'cho' | 'chung_minh', ketQua: 've' | 'khong_ve' | 'chua' }], script, kiem, loi, dat }.
// Chỉ khi "dat" (không ý nào chưa hiểu, mọi điều kiện đạt) kịch bản mới được dùng. Thiết kế: docs/superpowers/specs/2026-12-20-doc-de-tung-y-design.md
(function (root) {
  'use strict';
  const P1 = "[A-Z](?![a-zà-ỹ'\\d])";
  const re = (s) => new RegExp('^(?:' + s.replace(/ /g, '\\s*').replace(/XY/g, '(' + P1 + ')(' + P1 + ')').replace(/\bX\b/g, '(' + P1 + ')').replace(/\bW(?=\(\[a-z)/g, '([A-Z])') + ')');
  const DT = '(?:(?:nửa )?đường tròn )?(?:tâm )?(?:\\( O(?: ; R)? \\)|O(?![a-zà-ỹ]))';
  const phu = (s, ve, an) => { const z = 'Z' + (++s.so); s.dung(z, z + ' = ' + ve); if (an !== false) s.an.add(z); return z; };
  const tiep = (s, X) => X + ', ' + phu(s, 'quay(O, ' + X + ', 90)'); // tiếp tuyến tại X: đường thẳng qua X và điểm phụ
  // đường thẳng có tên (m, n, p): kéo dài hai phía, ghi tên ở đầu
  const duongTen = (s, A, B, ten) => { const a = phu(s, 'chia(' + A + ', ' + B + ', -0.25)', false), b = phu(s, 'chia(' + A + ', ' + B + ', 1.25)', false); s.ve('doan ' + a + ' ' + b); s.ve('nhan ' + a + ' = '); s.ve('nhan ' + b + ' = ' + ten); };

  // [mẫu, việc dựng]; việc dựng trả false khi không áp dụng được (thiếu điểm) → ý đó là "chưa hiểu"
  const LUAT = [
    [re('cho (?:tam giác )X(' + P1 + ')(' + P1 + ') vuông tại X'), (s, [A, B, C, v]) => {
      const [b, c] = [A, B, C].filter((x) => x !== v);
      if (b === undefined || c === undefined) return false;
      s.tamGiac = [A, B, C]; s.dung(b, b + ' = (0, 0)'); s.dung(c, c + ' = (6.5, 0)'); s.dung(v, v + ' = (4.16, 3.12)');
      s.ve('dagiac ' + A + B + C); s.ve('vuong ' + b + v + c); s.kiem(v + b + ' vuonggoc ' + v + c);
    }],
    [re('đường cao XY'), (s, [A, H]) => { const bc = (s.tamGiac || []).filter((x) => x !== A); if (bc.length !== 2 || s.co(H)) return false; s.dung(H, H + ' = chan(' + A + ', ' + bc.join(', ') + ')'); s.ve('doan ' + A + H); s.ve('vuong ' + A + H + bc[1]); s.kiem(H + ' tren ' + bc.join('')); s.kiem(A + H + ' vuonggoc ' + bc.join('')); }],
    [re('(?:gọi )?X , X (?:lần lượt )?là (?:các )?hình chiếu (?:vuông góc )?của X (?:trên|lên|xuống) XY , XY'), (s, [M, N, H, a, b, c, d]) => {
      [[M, a, b], [N, c, d]].forEach(([X, U, V]) => { s.dung(X, X + ' = chan(' + H + ', ' + U + ', ' + V + ')'); s.ve('doan ' + H + X); s.ve('vuong ' + H + X + U); s.kiem(X + ' tren ' + U + V); s.kiem(H + X + ' vuonggoc ' + U + V); });
    }],
    [re('(?:cho )?(nửa )?đường tròn (?:tâm )?(?:\\( O(?: ; R)? \\)|O(?![a-zà-ỹ])) (?:có )?đường kính XY(?: = 2 R)?'), (s, [nua, A, B]) => {
      if (s.tron) return false;
      s.tron = true; s.nua = !!nua; s.kinh = [A, B];
      s.dung('r', 'r = 3'); s.dung('O', 'O = (0, 0)'); s.dung(A, A + ' = tron(O, r, 180)'); s.dung(B, B + ' = tron(O, r, 0)');
      s.ve(nua ? 'cung O ' + B + ' ' + A : 'duongtron O r'); s.ve('doan ' + A + B); s.ve('diem O'); s.kiem('O' + A + ' = O' + B);
    }],
    [re('(?:và )?(?:các )?đường thẳng ([a-z]) , ([a-z]) , ([a-z]) (?:lần lượt )?tiếp xúc (?:với )?(?:đường tròn )?(?:\\( O(?: ; R)? \\) )?tại X , X , X'), (s, [m, n, p, A, B, C]) => {
      if (!s.tron || !s.co(A) || !s.co(B) || s.co(C)) return false;
      s.dung(C, C + ' = tron(O, r, 115)'); s.kiem('O' + C + ' = O' + A); s.tt = { [m]: A, [n]: B, [p]: C };
    }],
    [re('đường thẳng ([a-z]) cắt ([a-z]) , ([a-z]) lần lượt tại (?:hai điểm )?X , X'), (s, [p, m, n, D, E]) => {
      const C = s.tt && s.tt[p];
      if (!C || !s.tt[m] || !s.tt[n]) return false;
      const tc = tiep(s, C);
      [[D, m], [E, n]].forEach(([X, ten]) => {
        const G = s.tt[ten];
        s.dung(X, X + ' = giao(' + tc + ', ' + tiep(s, G) + ')'); duongTen(s, G, X, ten); s.ve('vuong ' + X + G + 'O');
        s.kiem(G + X + ' vuonggoc O' + G); s.kiem(X + G + ' = ' + X + C);
      });
      duongTen(s, D, E, p); s.ve('doan O' + C); s.ve('vuong O' + C + D); s.ve('vuong ' + D + 'O' + E); s.kiem(C + ' tren ' + D + E); s.kiem('O' + C + ' vuonggoc ' + D + E);
    }],
    [re('(?:gọi )?X là trung điểm (?:của )?(?:đoạn (?:thẳng )?)?XY'), (s, [M, A, B]) => { if (!s.co(A) || !s.co(B) || s.co(M)) return false; s.dung(M, M + ' = trungdiem(' + A + ', ' + B + ')'); s.ve('bang ' + A + M + ' ' + M + B); s.kiem(A + M + ' = ' + M + B); s.kiem(M + ' tren ' + A + B); }],
    [re('(?:từ X )?(?:kẻ|vẽ) dây XY (?:đi qua X )?(?:của (?:đường tròn )?\\( O \\) )?vuông góc (?:với )?(?:đường kính )?XY(?: tại X)?'), (s, [tu, A, B, qua, P, Q, tai]) => {
      const D = tu || qua || tai;
      if (!s.tron || s.co(A) || s.co(B) || !s.co(P) || !s.co(Q)) return false;
      if (D && s.co(D)) {
        // dây qua điểm D đã có: A ở phía trên
        const h = phu(s, 'quay(' + Q + ', ' + D + ', 90)');
        s.dung(A, A + ' = giaotron(' + D + ', ' + h + ', O, r, 2)'); s.dung(B, B + ' = giaotron(' + D + ', ' + h + ', O, r, 1)');
        s.ve('vuong ' + A + D + Q); s.kiem(D + ' tren ' + A + B);
      } else if (D) {
        // "dây MN vuông góc với AB tại H": M đã biết hoặc lấy điểm đầu làm chuẩn
        return false;
      } else return false;
      s.ve('doan ' + A + B); s.kiem(A + B + ' vuonggoc ' + P + Q); s.kiem('O' + A + ' = O' + P); s.kiem('O' + B + ' = O' + P);
    }],
    [re('(?:kẻ|vẽ) dây XY vuông góc (?:với )?XY tại X'), (s, [M, N, A, B, H]) => {
      if (!s.tron || !s.co(M) || s.co(N) || s.co(H)) return false;
      s.dung(H, H + ' = chan(' + M + ', ' + A + ', ' + B + ')'); s.dung(N, N + ' = doixung(' + M + ', ' + H + ')');
      s.ve('doan ' + M + N); s.ve('vuong ' + M + H + B); s.kiem(M + N + ' vuonggoc ' + A + B); s.kiem(H + ' tren ' + A + B); s.kiem(H + ' tren ' + M + N); s.kiem('O' + N + ' = O' + M);
    }],
    [re('(?:lấy )?(?:điểm )?X (?:bất k[ìỳ] )?(?:trên|thuộc) cung nhỏ XY'), (s, [M, A, B]) => {
      if (!s.tron || s.co(M) || !s.co(A) || !s.co(B)) return false;
      const g = (X) => Math.atan2(s.toa(X)[1], s.toa(X)[0]) * 180 / Math.PI;
      let a = g(A), d = g(B) - a; while (d > 180) d -= 360; while (d < -180) d += 360;
      s.dung(M, M + ' = tron(O, r, ' + Math.round(a + d * 0.6) + ')'); s.kiem(M + ' cung ' + A + B + ' O');
    }],
    [re('(?:lấy )?(?:điểm )?X (?:thuộc|trên) ' + DT + '(?: sao cho XY < XY)?'), (s, [M, a, b, c, d]) => {
      if (!s.tron || s.co(M)) return false;
      // MA < MB: M lệch về phía A
      let goc = 122;
      if (a) { if (a !== M || c !== M || !s.kinh.includes(b) || !s.kinh.includes(d)) return false; goc = b === s.kinh[0] ? 122 : 58; }
      s.dung(M, M + ' = tron(O, r, ' + goc + ')'); s.kiem('O' + M + ' = O' + s.kinh[0]);
      if (a) s.nho.push([M + b, M + d]);
    }],
    [re('(?:dây |đường thẳng )?XY cắt (?:dây |đường thẳng |đoạn (?:thẳng )?)?XY tại X'), (s, [a, b, c, d, I]) => {
      if (![a, b, c, d].every((x) => s.co(x)) || s.co(I)) return false;
      s.dung(I, I + ' = giao(' + a + ', ' + b + ', ' + c + ', ' + d + ')');
      [[a, b], [c, d]].forEach(([u, v]) => { s.ve('noi ' + u + v + I); s.kiem(I + ' thang ' + u + v); });
    }],
    [re('(?:gọi )?X là (?:một )?điểm (?:nằm )?trên (?:dây|đoạn) XY sao cho XY = XY'), (s, [C, a, b, u, v, x, y]) => {
      // AM = CM với C trên dây MB: từ M đo một đoạn bằng MA
      const M = [x, y].find((t) => t !== C), goc = [a, b].includes(M), N = a === M ? b : a, A = u === M ? v : u;
      if (!goc || (x !== C && y !== C) || (u !== M && v !== M) || s.co(C)) return false;
      s.dung(C, C + ' = giaotron(' + M + ', ' + N + ', ' + M + ', ' + A + ', 2)'); s.ve('doan ' + a + b); s.ve('doan ' + A + C); s.ve('diem ' + C); s.ve('bang ' + A + M + ' ' + C + M); s.kiem(C + ' tren ' + a + b); s.kiem(u + v + ' = ' + x + y);
    }],
    [re('(?:đường thẳng )?(?:kẻ )?qua X vuông góc (?:với )?XY tại X'), (s, [C, A, B, K]) => {
      if (!s.co(C) || !s.co(A) || !s.co(B) || s.co(K)) return false;
      s.dung(K, K + ' = chan(' + C + ', ' + A + ', ' + B + ')'); s.ve('doan ' + C + K); s.ve('vuong ' + C + K + B); s.ve('noi ' + A + B + K); s.kiem(C + K + ' vuonggoc ' + A + B); s.kiem(K + ' thang ' + A + B);
      s.duong = [C, K];
    }],
    [re('cắt (?:đường thẳng )?XY tại X'), (s, [a, b, D]) => {
      if (!s.duong || !s.co(a) || !s.co(b) || s.co(D)) return false;
      const [C, K] = s.duong;
      s.dung(D, D + ' = giao(' + C + ', ' + K + ', ' + a + ', ' + b + ')'); s.ve('noi ' + C + K + D); s.ve('noi ' + a + b + D); s.kiem(D + ' thang ' + C + K); s.kiem(D + ' thang ' + a + b);
    }],
    [re('(?:trên cùng (?:một )?(?:nửa mặt phẳng |phía )(?:có )?bờ (?:là )?XY , )?(?:vẽ|kẻ) (?:hai |các )?tiếp tuyến W([a-z]) , W([a-z])'), (s, [u, v, A, x, B, y]) => {
      if (!s.tron || !s.co(A) || !s.co(B)) return false;
      s.tia = { [A + x]: [A, x], [B + y]: [B, y] };
    }],
    [re('từ (?:một )?(?:điểm )?X (?:thuộc|trên) ' + DT + '(?: \\( X (?:khác )?X và X \\))? , (?:(?:kẻ|vẽ) )?tiếp tuyến tại X cắt W([a-z]) , W([a-z]) lần lượt tại X và X'), (s, a) => {
      const [M, , , , N, A, x, B, y, C, D] = a, t = s.tia || {};
      if (M !== N || !t[A + x] || !t[B + y] || s.co(M) || s.co(C) || s.co(D)) return false;
      s.dung(M, M + ' = tron(O, r, 117)'); s.kiem('O' + M + ' = O' + A);
      const tm = tiep(s, M);
      [[C, A, x], [D, B, y]].forEach(([X, G, ten]) => {
        const G2 = G === s.kinh[0] ? s.kinh[1] : s.kinh[0];
        const g = phu(s, 'quay(' + G2 + ', ' + G + ', ' + (G === s.kinh[0] ? -90 : 90) + ')');
        s.dung(X, X + ' = giao(' + tm + ', ' + G + ', ' + g + ')'); const dau = phu(s, 'chia(' + G + ', ' + g + ', -0.92)', false); // hai tia Ax, By cao bằng nhau
        s.ve('doan ' + G + ' ' + dau); s.ve('nhan ' + dau + ' = ' + ten); s.ve('vuong ' + X + G + 'O');
        s.kiem(G + X + ' vuonggoc ' + s.kinh.join('')); s.kiem(X + G + ' = ' + X + M);
      });
      s.ve('doan ' + C + D); s.ve('doan O' + M); s.ve('vuong O' + M + C); s.ve('vuong ' + C + 'O' + D); s.kiem(M + ' tren ' + C + D); s.kiem('O' + M + ' vuonggoc ' + C + D);
    }],
  ];

  // phần "chứng minh / tính": không dựng gì mới, chỉ nối các đoạn được nhắc tới giữa những điểm đã có
  function noiTheoCau(s, cau) {
    const dk = /đường tròn đường kính\s+([A-Z])([A-Z])(?![A-Za-z])/.exec(cau);
    if (dk && s.co(dk[1]) && s.co(dk[2])) { const z = phu(s, 'trungdiem(' + dk[1] + ', ' + dk[2] + ')'); s.ve('duongtron ' + z + ' ' + dk[1] + ' netdut'); return; }
    if (/cùng (?:thuộc|nằm)/i.test(cau)) return;
    const t = cau.replace(/(?<![A-Za-z])(góc|tam giác)\s+([A-Z])([A-Z])([A-Z])(?![A-Za-z])/g, (m, k, a, b, c) => ' ' + a + b + ' ' + b + c + (k === 'góc' ? ' ' : ' ' + c + a + ' '));
    (t.match(/(?<![A-Za-z])[A-Z]{2,3}(?![a-z])/g) || []).forEach((g) => {
      const n = g.split('');
      if (n.length === 2 && n[0] !== n[1] && n.every((x) => s.co(x))) s.ve('doan ' + g);
    });
  }

  function doc(de) {
    const s = {
      so: 0, L: [], K: [], V: [], an: new Set(), pts: new Set(), nho: [],
      co: (x) => s.pts.has(x),
      dung: (ten, dong) => { if (!s.pts.has(ten)) { s.pts.add(ten); s.L.push(dong); } },
      ve: (d) => { if (!s.V.includes(d)) s.V.push(d); },
      kiem: (k) => { s.K.push('kiem ' + k); },
      toa: (x) => root.Plane.points(s.L.join('\n'))[x],
    };
    const y = [];
    let chungMinh = false;
    const viec = [];
    const manh = String(de || '').replace(/\s+/g, ' ').replace(/^\s*(?:câu|bài)\s*\d+\s*[.:]?\s*/i, '').split(/(?=(?:^|\s)[a-e]\)\s)/).map((x) => x.trim()).filter(Boolean);
    manh.forEach((khoi) => khoi.replace(/^[a-e]\)\s*/, '').split(/(?<=[.;])\s+(?![^()]*\))/).forEach((cau) => {
      let c = cau.trim().replace(/\s*[.;]$/, '').replace(/^[.;,]\s*/, '');
      if (!c) return;
      if (chungMinh || /^(?:chứng minh|chứng tỏ|tính|xác định|tìm|so sánh|hãy)/i.test(c)) {
        if (/(?:chứng minh|chứng tỏ)(?:\s+rằng)?\s*:$/i.test(cau.trim())) chungMinh = true;
        y.push({ cau: c, loai: 'chung_minh', ketQua: 'khong_ve' }); viec.push(c); return;
      }
      // câu đề cho kết thúc bằng "Chứng minh rằng:"
      const cm = /(?:^|[.;]\s*)(chứng minh(?:\s+rằng)?\s*:?)$/i.exec(c);
      if (cm) { c = c.slice(0, cm.index).trim(); chungMinh = true; }
      // từng ý trong câu: khớp một mẫu ở đầu phần còn lại; không khớp được thì cả phần còn lại là "chưa hiểu"
      let con = c;
      while (con) {
        const boc = con.replace(/^(?:[,;]\s*|(?:và|rồi|sau đó)\s+)+/i, '').replace(/^[A-ZĐ](?=[a-zà-ỹ])/, (ch) => ch.toLowerCase());
        let khop = null;
        for (const [mau, dung] of LUAT) {
          const m = mau.exec(boc);
          if (!m) continue;
          const truoc = { L: s.L.length, V: s.V.length, K: s.K.length, pts: new Set(s.pts) };
          if (dung(s, m.slice(1)) === false) { s.L.length = truoc.L; s.V.length = truoc.V; s.K.length = truoc.K; s.pts = truoc.pts; continue; }
          khop = m[0]; break;
        }
        if (!khop) { y.push({ cau: boc, loai: 'cho', ketQua: 'chua' }); break; }
        y.push({ cau: khop.trim(), loai: 'cho', ketQua: 've' });
        con = boc.slice(khop.length).trim();
      }
    }));
    viec.forEach((c) => noiTheoCau(s, c));
    // chốt chặn: điểm nào đề nhắc tới mà chưa dựng thì không đạt (R là bán kính, "S = …" là biểu thức)
    const nhac = new Set(String(de || '').replace(/(?<![A-Za-z])S(?=\s*=)/g, ' ').replace(/(?<![A-Za-zÀ-ỹ])[A-Z]{1,4}(?![a-zà-ỹ])/g, (w) => ' ' + w.split('').join(' ') + ' ').match(/(?<![A-Za-zÀ-ỹ])[A-Z](?![A-Za-zÀ-ỹ])/g) || []);
    if (y.some((x) => x.ketQua === 've')) nhac.forEach((x) => { if (x !== 'R' && !s.co(x)) y.push({ cau: 'điểm ' + x + ' chưa dựng được', loai: 'cho', ketQua: 'chua' }); });
    // "noi ABX": thẳng hàng → một đoạn nối hai điểm xa nhất
    const veDong = s.V.map((d) => d.replace(/^noi (.)(.)(.)$/, 'thanghang $1 $2 $3'));
    const script = s.L.concat(veDong, s.an.size ? ['an ' + [...s.an].join(' ')] : []).join('\n');
    const kiem = s.K.join('\n');
    let loi = [];
    const hieu = y.some((x) => x.ketQua === 've') && !y.some((x) => x.ketQua === 'chua');
    if (hieu) {
      loi = root.Plane.loi(script + '\n' + kiem);
      const P = root.Plane.points(script), d = (t) => Math.hypot(P[t[0]][0] - P[t[1]][0], P[t[0]][1] - P[t[1]][1]);
      const ten = [...s.pts].filter((x) => P[x] && !s.an.has(x) && !/^(?:r|Z\d)$/.test(x));
      ten.forEach((a, i) => ten.slice(i + 1).forEach((b) => { if (d([a, b]) < 0.3) loi.push('hai điểm ' + a + ', ' + b + ' trùng hoặc quá sát nhau'); }));
      s.nho.forEach(([a, b]) => { if (!(d(a) < 0.95 * d(b))) loi.push(a + ' < ' + b); });
    }
    return { y, script, kiem, loi, dat: hieu && !loi.length };
  }

  const api = { doc };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.DeY = api;
})(typeof window !== 'undefined' ? window : globalThis);

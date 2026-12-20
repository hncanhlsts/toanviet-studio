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

  const trungDiem = (s, M, a, b) => { s.dung(M, M + ' = trungdiem(' + a + ', ' + b + ')'); s.ve('bang ' + a + M + ' ' + M + b); s.ve('diem ' + M); s.kiem(a + M + ' = ' + M + b); s.kiem(M + ' tren ' + a + b); };
  const giaoDiem = (s, I, a, b, c, d) => { s.dung(I, I + ' = giao(' + a + ', ' + b + ', ' + c + ', ' + d + ')'); [[a, b], [c, d]].forEach(([u, v]) => { s.ve('noi ' + u + v + I); s.kiem(I + ' thang ' + u + v); }); };
  const phanGiac = (s, V, a, b, D) => { s.dung(D, D + ' = phangiac(' + V + ', ' + a + ', ' + b + ')'); s.ve('doan ' + V + D); s.ve('goc ' + a + V + D + ' x1'); s.ve('goc ' + D + V + b + ' x1'); s.kiem(D + ' tren ' + a + b); s.pg.push([V, a, b, D]); };

  const catTron = (s, a, b, c, d, E, F) => {
    if (!s.kinh || s.co(E) || s.co(F) || !s.co('O')) return false;
    for (const [u, v, X] of [[a, b, E], [c, d, F]]) {
      const K = [u, v].find((x) => s.kinh.includes(x)), A = [u, v].find((x) => x !== K);
      if (!K || s.kinh.includes(A) || !s.co(A)) return false;
      s.dung(X, X + ' = giaotronkhac(' + A + ', ' + K + ', O, ' + K + ', ' + K + ')');
      s.ve('noi ' + A + K + X); s.kiem(X + ' thang ' + A + K); s.kiem('O' + X + ' = O' + K);
    }
  };
  // [mẫu, việc dựng]; việc dựng trả false khi không áp dụng được (thiếu điểm) → ý đó là "chưa hiểu"
  const LUAT = [
    // tam giác (nhọn, cân, đều, vuông, vuông cân; AB < AC, AB > AC, AB = AC): đỉnh đặc biệt ở trên, hai đỉnh kia là đáy
    [re('cho (?:tam giác )(' + P1 + ')(' + P1 + ')(' + P1 + ')( nhọn| đều)?(?: (vuông cân|vuông|cân) (?:tại|ở) X)?( nhọn| đều)?(?: (?:có |với )?(?:\\( )?XY ([<>=]) XY(?: \\))?)?'), (s, [A, B, C, k1, kieu, v0, k2, a, b, dau, c, d]) => {
      if (s.tamGiac) return false;
      const ten = [A, B, C], deu = /đều/.test((k1 || '') + (k2 || ''));
      let v = v0 || A;
      if (dau === '=' && !v0) { v = [a, b].find((x) => x === c || x === d); if (!v) return false; }
      if (!ten.includes(v)) return false;
      const [p, q] = ten.filter((x) => x !== v);
      // AB < AC: đỉnh trên lệch về phía đầu mút của cạnh ngắn hơn
      let lech = false;
      if (dau && dau !== '=') {
        if (![a, b].includes(v) || ![c, d].includes(v)) return false;
        const ngan = dau === '<' ? (a === v ? b : a) : (c === v ? d : c);
        lech = ngan !== p;
      }
      const can = (kieu && /cân/.test(kieu)) || dau === '=', vuong = kieu && /vuông/.test(kieu);
      const dinh = deu ? '(3, 5.196)' : vuong ? (can ? '(3, 3)' : lech ? '(3.84, 2.88)' : '(2.16, 2.88)') : can ? '(3, 4.4)' : lech ? '(3.8, 4)' : '(2.2, 4)';
      s.tamGiac = ten; s.goc3 = { p, q, v, vuong: !!vuong }; s.dung(p, p + ' = (0, 0)'); s.dung(q, q + ' = (6, 0)'); s.dung(v, v + ' = ' + dinh);
      s.ve('dagiac ' + ten.join(''));
      if (vuong) { s.ve('vuong ' + p + v + q); s.kiem(v + p + ' vuonggoc ' + v + q); }
      if (can || deu) { s.ve('bang ' + v + p + ' ' + v + q); s.kiem(v + p + ' = ' + v + q); }
      if (deu) s.kiem(v + p + ' = ' + p + q);
    }],
    [re('đường cao XY'), (s, [A, H]) => { const bc = (s.tamGiac || []).filter((x) => x !== A); if (bc.length !== 2 || s.co(H)) return false; s.dung(H, H + ' = chan(' + A + ', ' + bc.join(', ') + ')'); s.ve('doan ' + A + H); s.ve('vuong ' + A + H + bc[1]); s.kiem(H + ' tren ' + bc.join('')); s.kiem(A + H + ' vuonggoc ' + bc.join('')); }],
    [re('(?:gọi )?X , X (?:lần lượt )?là (?:các )?hình chiếu (?:vuông góc )?của X (?:trên|lên|xuống) XY , XY'), (s, [M, N, H, a, b, c, d]) => {
      [[M, a, b], [N, c, d]].forEach(([X, U, V]) => { s.dung(X, X + ' = chan(' + H + ', ' + U + ', ' + V + ')'); s.ve('doan ' + H + X); s.ve('vuong ' + H + X + U); s.kiem(X + ' tren ' + U + V); s.kiem(H + X + ' vuonggoc ' + U + V); });
    }],
    [re('(?:cho |vẽ |kẻ |dựng )?(nửa )?đường tròn (?:tâm )?(?:\\( O(?: ; R)? \\)|O(?![a-zà-ỹ])) (?:có )?đường kính XY(?: = 2 R)?'), (s, [nua, A, B]) => {
      if (s.tron) return false;
      // đường kính là cạnh đã có (cạnh BC của tam giác): tâm là trung điểm cạnh đó
      if (s.co(A) || s.co(B)) {
        if (nua || !s.co(A) || !s.co(B) || s.co('O')) return false;
        s.tron = true; s.kinh = [A, B];
        s.dung('O', 'O = trungdiem(' + A + ', ' + B + ')');
        const P = s.diem(); s.dung('r', 'r = ' + Math.round(Math.hypot(P[A][0] - P.O[0], P[A][1] - P.O[1]) * 10000) / 10000);
        s.ve('duongtron O ' + A); s.ve('diem O'); s.kiem('O' + A + ' = O' + B); s.kiem('O thang ' + A + B);
        return;
      }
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
      if (a) { if (a !== M || c !== M || !s.kinh || !s.kinh.includes(b) || !s.kinh.includes(d)) return false; goc = b === s.kinh[0] ? 122 : 58; }
      s.dung(M, M + ' = tron(O, r, ' + goc + ')'); if (s.kinh) s.kiem('O' + M + ' = O' + s.kinh[0]);
      if (a) s.nho.push([M + b, M + d]);
    }],
    [re('(?:dây |đường thẳng |tia )?XY cắt (?:dây |đường thẳng |đoạn (?:thẳng )?|tia |cạnh )?XY (?:tại|ở) X'), (s, [a, b, c, d, I]) => {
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
    // đường tròn đường kính BC cắt hai cạnh AB, AC tại E, F (mỗi giao khác đầu mút đường kính)
    [re('(?:lần lượt )?cắt (?:các |hai )?(?:cạnh |đường thẳng )?XY (?:,|và) (?:cạnh )?XY (?:lần lượt )?(?:tại|ở) (?:các điểm |hai điểm )?X (?:và|,) X'), (s, [a, b, c, d, E, F]) => catTron(s, a, b, c, d, E, F)],
    [re('(?:lần lượt )?cắt (?:cạnh |đường thẳng )?XY (?:tại|ở) X (?:và|,) (?:cắt )?(?:cạnh |đường thẳng )?XY (?:tại|ở) X'), (s, [a, b, E, c, d, F]) => catTron(s, a, b, c, d, E, F)],
    // số đo các cạnh của tam giác (lúc chưa dựng gì thêm): đặt lại đỉnh cho đúng tỉ lệ
    [re('(?:, )?(?:biết |có |với )?(?:độ dài )?(?:cạnh (?:huyền )?)?XY = (\\d+(?:[.,]\\d+)?) (?: ?(?:cm|dm|m))? (?:, |và )(?:cạnh (?:huyền )?)?XY = (\\d+(?:[.,]\\d+)?) (?: ?(?:cm|dm|m))?(?![\\d²√])(?: (?:, |và )XY = (\\d+(?:[.,]\\d+)?) (?: ?(?:cm|dm|m))?(?![\\d²√]))?'), (s, [a, b, x, c, d, y, e, f, z]) => {
      const g = s.goc3;
      if (!g || s.pts.size !== 3) return false;
      const { p, q, v } = g, ma = (u, w) => [u, w].sort().join(''), dai = {};
      [[a, b, x], [c, d, y], [e, f, z]].forEach(([u, w, so]) => { if (u) dai[ma(u, w)] = +so.replace(',', '.'); });
      if (Object.keys(dai).some((k) => k !== ma(p, q) && k !== ma(v, p) && k !== ma(v, q))) return false;
      let m = dai[ma(v, p)], n = dai[ma(v, q)], c0 = dai[ma(p, q)];
      if (g.vuong) { if (!c0 && m && n) c0 = Math.hypot(m, n); else if (!m && c0 > n) m = Math.sqrt(c0 * c0 - n * n); else if (!n && c0 > m) n = Math.sqrt(c0 * c0 - m * m); }
      if (!(m > 0 && n > 0 && c0 > 0) || m + n <= c0 || m + c0 <= n || n + c0 <= m || (g.vuong && Math.abs(m * m + n * n - c0 * c0) > 0.02 * c0 * c0)) return false;
      const k = 6 / c0, X = (m * m - n * n + c0 * c0) / (2 * c0) * k, Y = Math.sqrt(Math.max(0, m * m * k * k - X * X)), r4 = (t) => Math.round(t * 10000) / 10000;
      s.L[s.L.findIndex((l) => l.startsWith(v + ' = '))] = v + ' = (' + r4(X) + ', ' + r4(Y) + ')';
      s.kiem(v + p + ' = ' + r4(m * k)); s.kiem(v + q + ' = ' + r4(n * k));
    }],
    // phân giác từ một đỉnh tam giác: "phân giác AD", "đường phân giác BD"
    [re('(?:, )?(?:kẻ |vẽ )?(?:đường |tia )?phân giác XY(?! (?:của )?(?:góc|[A-Z]{3}))(?![A-Z])'), (s, [V, D]) => {
      const c = (s.tamGiac || []).filter((x) => x !== V);
      if (c.length !== 2 || !s.co(V) || s.co(D)) return false;
      phanGiac(s, V, c[0], c[1], D);
    }],
    // đường tròn (O; R) và một điểm trên đó; tiếp tuyến Ax tại điểm ấy
    [re('cho (?:đường tròn )(?:tâm )?(?:\\( O(?: ; R)? \\)|O(?![a-zà-ỹ]))(?: và|,) (?:một )?(?:điểm )?X (?:cố định )?(?:thuộc|nằm trên|ở trên) (?:đường tròn)?(?: \\( O \\))?'), (s, [A]) => {
      if (s.tron || s.tamGiac) return false;
      s.tron = true;
      s.dung('r', 'r = 3'); s.dung('O', 'O = (0, 0)'); s.dung(A, A + ' = tron(O, r, 90)');
      s.ve('duongtron O r'); s.ve('diem O'); s.ve('doan O' + A);
    }],
    [re('(?:từ X )?(?:qua X )?(?:kẻ |vẽ |dựng )?(?:tia )?tiếp tuyến W([a-z])(?: (?:với|của) (?:đường tròn )?(?:\\( O(?: ; R)? \\))?)?'), (s, [tu, qua, A, x]) => {
      if (!s.tron || !s.co(A) || !s.co('O') || (s.tia && s.tia[A + x]) || (tu && tu !== A)) return false;
      const Z = phu(s, 'quay(O, ' + A + ', 90)');
      (s.tia = s.tia || {})[A + x] = [A, x, Z];
    }],
    [re('(?:và )?trên (?:tia |tiếp tuyến )?W([a-z]) (?:, )?(?:ta )?(?:lấy |xác định |vẽ )?(?:điểm )?X sao cho XY = (\\d*) ?R'), (s, [A, x, M, c, d, k]) => {
      const tia = s.tia && s.tia[A + x], so = +k || 1;
      if (!tia || !tia[2] || s.co(M) || ![c, d].includes(M) || ![c, d].includes(A)) return false;
      s.dung(M, M + ' = dat(' + A + ', ' + tia[2] + ', ' + 3 * so + ')');
      const cuoi = phu(s, 'dat(' + A + ', ' + tia[2] + ', ' + (3 * so + 1.2) + ')', false);
      s.ve('doan ' + A + ' ' + cuoi); s.ve('nhan ' + cuoi + ' = ' + x); s.ve('vuong O' + A + M);
      s.kiem(A + M + ' = ' + 3 * so); s.kiem('O' + A + ' vuonggoc ' + A + M);
    }],
    // dây từ một điểm trên đường tròn, vuông góc với một đường thẳng đã có
    [re('(?:kẻ|vẽ|dựng) dây XY (?:của (?:đường tròn )?(?:\\( O \\) )?)?vuông góc (?:với )?XY tại X'), (s, [A, B, p, q, H]) => {
      if (!s.tron || !s.co(A) || s.co(B) || s.co(H) || !s.co(p) || !s.co(q) || (p !== 'O' && q !== 'O')) return false;
      s.dung(H, H + ' = chan(' + A + ', ' + p + ', ' + q + ')'); s.dung(B, B + ' = doixung(' + A + ', ' + H + ')');
      s.ve('doan ' + A + B); s.ve('doan ' + p + q); s.ve('doan O' + B); s.ve('vuong ' + A + H + 'O');
      s.kiem('O' + B + ' = O' + A); s.kiem(A + B + ' vuonggoc ' + p + q); s.kiem(H + ' thang ' + p + q);
    }],
    // đường vuông góc hạ từ một điểm, có tên chân: "từ B kẻ BI ⊥ MA tại I"
    [re('(?:(?:từ|qua) X )?(?:kẻ |vẽ |dựng )?XY (?:⊥ |vuông góc (?:với )?)XY tại X'), (s, [tu, A, I, a, b, tai]) => {
      if (tai !== I || (tu && tu !== A) || !s.co(A) || !s.co(a) || !s.co(b) || s.co(I)) return false;
      s.dung(I, I + ' = chan(' + A + ', ' + a + ', ' + b + ')');
      s.ve('doan ' + A + I); s.ve('noi ' + a + b + I); s.ve('vuong ' + A + I + (I === a ? b : a)); s.kiem(A + I + ' vuonggoc ' + a + b); s.kiem(I + ' thang ' + a + b);
    }],
    // đường thẳng qua M vuông góc với đường thẳng HI tại K (K có thể ở phần kéo dài)
    [re('(?:(?:từ|qua) X )?(?:kẻ |vẽ |dựng )?(?:một )?đường thẳng vuông góc (?:với )?(?:đường thẳng )?XY tại X'), (s, [M, a, b, K]) => {
      if (!M || !s.co(M) || !s.co(a) || !s.co(b) || s.co(K)) return false;
      s.dung(K, K + ' = chan(' + M + ', ' + a + ', ' + b + ')');
      s.ve('noi ' + a + b + K); s.ve('doan ' + M + K); s.ve('vuong ' + M + K + a); s.kiem(M + K + ' vuonggoc ' + a + b); s.kiem(K + ' thang ' + a + b);
    }],
    // ===== lớp 9: nội tiếp, đường cao, đường kính, tiếp tuyến =====
    [re('(?:\\( XY [<>] XY \\) )?(?:, )?(?:không cân )?(?:, )?(?:\\( XY [<>] XY \\) )?nội tiếp (?:trong )?(?:đường tròn )?(?:tâm )?(?:\\( O(?: ; R)? \\)|O(?![a-zà-ỹ]))(?: \\( XY [<>] XY \\))?'), (s) => {
      const t = s.tamGiac;
      if (!t || s.tron || s.co('O')) return false;
      s.tron = true;
      s.dung('O', 'O = tamngoai(' + t.join(', ') + ')');
      const P = s.diem(); s.dung('r', 'r = ' + Math.round(Math.hypot(P[t[0]][0] - P.O[0], P[t[0]][1] - P.O[1]) * 10000) / 10000);
      s.ve('duongtron O ' + t[0]); s.ve('diem O'); s.kiem('O' + t[0] + ' = O' + t[1]); s.kiem('O' + t[0] + ' = O' + t[2]);
    }],
    [re('(?:có )?(?:kẻ |vẽ )?(?:các |hai |ba )?đường cao XY (?:,|và) XY(?: (?:,|và) XY)?(?: (?:của tam giác(?: [A-Z]{3})? )?(?:cắt nhau|đồng quy) (?:tại|ở) X)?'), (s, [A, D, B, E, C, F, H]) => {
      const t = s.tamGiac;
      if (!t) return false;
      for (const [u, x] of [[A, D], [B, E], [C, F]]) {
        if (!u) continue;
        const canh = t.filter((y) => y !== u);
        if (canh.length !== 2 || s.co(x)) return false;
        s.dung(x, x + ' = chan(' + u + ', ' + canh.join(', ') + ')'); s.ve('doan ' + u + x); s.ve('noi ' + canh.join('') + x); s.ve('vuong ' + u + x + canh[1]); s.kiem(u + x + ' vuonggoc ' + canh.join('')); s.kiem(x + ' thang ' + canh.join(''));
      }
      if (H) { if (s.co(H)) return false; giaoDiem(s, H, A, D, B, E); }
    }],
    [re('(?:và )?(?:kẻ |vẽ )?đường kính XY(?: của (?:đường tròn )?(?:\\( O \\)|\\( O ; R \\)|O))?'), (s, [A, D]) => {
      if (!s.tron || !s.co(A) || s.co(D)) return false;
      s.dung(D, D + ' = doixung(' + A + ', O)'); s.ve('doan ' + A + D); s.kiem('O' + D + ' = O' + A); s.kiem('O thang ' + A + D);
    }],
    [re('cho (?:đường tròn )(?:tâm )?(?:\\( O(?: ; R)? \\)|O(?![a-zà-ỹ]))(?: ,)? (?:và )?(?:một )?(?:điểm )?X (?:nằm |ở )?(?:bên )?ngoài (?:đường tròn)?(?: \\( O \\))?'), (s, [A]) => {
      if (s.tron || s.tamGiac) return false;
      s.tron = true;
      s.dung('r', 'r = 3'); s.dung('O', 'O = (0, 0)'); s.dung(A, A + ' = (6.2, 0)'); s.ve('duongtron O r'); s.ve('diem O'); s.ve('diem ' + A); s.ngoai = A;
    }],
    [re('(?:từ X )?(?:kẻ |vẽ )?(?:hai |các )?tiếp tuyến XY (?:,|và) XY(?: (?:với|đến|của|tới) (?:đường tròn )?(?:\\( O(?: ; R)? \\)|O))?(?: \\( X (?:,|và) X là (?:hai |các )?tiếp điểm \\))?'), (s, [tu, A, B, A2, C]) => {
      if (!s.ngoai || A !== s.ngoai || A2 !== A || (tu && tu !== A) || s.co(B) || s.co(C)) return false;
      const g = Math.round(Math.acos(3 / 6.2) * 1800 / Math.PI) / 10;
      for (const [X, goc] of [[B, g], [C, -g]]) { s.dung(X, X + ' = tron(O, r, ' + goc + ')'); s.ve('doan ' + A + X); s.ve('doan O' + X); s.ve('vuong ' + A + X + 'O'); s.kiem(A + X + ' vuonggoc O' + X); }
      s.ve('doan O' + A); s.kiem(A + B + ' = ' + A + C);
    }],
    // ===== lớp 8: tứ giác, đối xứng =====
    [re('cho (?:một )?(?:tứ giác )?hình (vuông|chữ nhật|bình hành|thoi|thang cân|thang vuông|thang) (' + P1 + ')(' + P1 + ')(' + P1 + ')(' + P1 + ')(?: (?:có )?cạnh (?:bằng )?a)?(?: \\( XY (?:∥|//) XY \\))?(?: (?:có )?(?:hai đáy (?:là )?XY (?:,|và) XY|XY (?:∥|//) XY))?(?: vuông tại X (?:,|và) X)?'), (s, a) => {
      const [loai, A, B, C, D] = a;
      if (s.tuGiac || s.tamGiac) return false;
      const toa = { 'vuông': [[0, 5], [5, 5], [5, 0], [0, 0]], 'chữ nhật': [[0, 3.8], [6.4, 3.8], [6.4, 0], [0, 0]], 'bình hành': [[1.8, 3.6], [7.8, 3.6], [6, 0], [0, 0]], 'thoi': [[2.4, 3.2], [6.4, 3.2], [4, 0], [0, 0]], 'thang': [[1.4, 3.4], [4.8, 3.4], [7, 0], [0, 0]], 'thang cân': [[1.5, 3.4], [5.5, 3.4], [7, 0], [0, 0]], 'thang vuông': [[0, 3.4], [4, 3.4], [6.5, 0], [0, 0]] }[loai.toLowerCase()];
      s.tuGiac = [A, B, C, D];
      [A, B, C, D].forEach((x, i) => s.dung(x, x + ' = (' + toa[i].join(', ') + ')'));
      s.ve('dagiac ' + A + B + C + D);
      s.kiem(A + B + ' ssong ' + C + D);
      if (!/^thang/i.test(loai)) s.kiem(A + D + ' ssong ' + B + C);
      if (/^(?:vuông|chữ nhật)$/i.test(loai)) { s.ve('vuong ' + D + A + B); s.kiem(A + B + ' vuonggoc ' + A + D); }
      if (/^(?:vuông|thoi)$/i.test(loai)) { s.ve('bang ' + A + B + ' ' + B + C + ' ' + C + D + ' ' + D + A); s.kiem(A + B + ' = ' + B + C); }
      if (/cân/.test(loai)) s.kiem(A + D + ' = ' + B + C);
      if (/thang vuông/.test(loai)) { s.ve('vuong ' + D + A + B); s.ve('vuong ' + A + D + C); }
    }],
    [re('(?:có )?(?:hai đường chéo )?XY (?:và|,) XY cắt nhau (?:tại|ở) X'), (s, [a, b, c, d, O]) => { if (![a, b, c, d].every((x) => s.co(x)) || s.co(O)) return false; giaoDiem(s, O, a, b, c, d); }],
    [re('(?:có )?XY cắt XY (?:tại|ở) X'), (s, [a, b, c, d, O]) => { if (![a, b, c, d].every((x) => s.co(x)) || s.co(O)) return false; giaoDiem(s, O, a, b, c, d); }],
    [re('(?:gọi )?X là giao điểm (?:của )?(?:hai )?(?:đường chéo |đường thẳng )?XY (?:và|,) (?:đường thẳng )?XY'), (s, [O, a, b, c, d]) => { if (![a, b, c, d].every((x) => s.co(x)) || s.co(O)) return false; giaoDiem(s, O, a, b, c, d); }],
    [re('(?:hai đường chéo (?:của (?:hình [a-zà-ỹ ]+ )?)?cắt nhau (?:tại|ở) X)'), (s, [O]) => { const q = s.tuGiac; if (!q || s.co(O)) return false; giaoDiem(s, O, q[0], q[2], q[1], q[3]); }],
    [re('\\( X khác X(?: (?:,|và) X)? \\)'), () => {}],
    [re('(?:và )?(?:gọi |vẽ |lấy )?(?:điểm )?X (?:là (?:điểm )?)?đối xứng (?:với |của )?(?:điểm )?X qua (?:điểm )?X(?![A-Z])'), (s, [D, A, M]) => {
      if (!s.co(A) || !s.co(M) || s.co(D)) return false;
      s.dung(D, D + ' = doixung(' + A + ', ' + M + ')'); s.ve('doan ' + A + D); s.ve('bang ' + A + M + ' ' + M + D); s.kiem(A + M + ' = ' + M + D); s.kiem(M + ' tren ' + A + D);
    }],
    [re('(?:và )?(?:gọi |vẽ |lấy )?(?:điểm )?X (?:là (?:điểm )?)?đối xứng (?:với |của )?(?:điểm )?X qua (?:đường thẳng )?XY'), (s, [D, A, b, c]) => {
      if (![A, b, c].every((x) => s.co(x)) || s.co(D)) return false;
      s.dung(D, D + ' = doixungtruc(' + A + ', ' + b + ', ' + c + ')'); s.ve('doan ' + A + D); s.kiem(A + D + ' vuonggoc ' + b + c); s.kiem(b + A + ' = ' + b + D);
    }],
    [re('(?:vẽ (?:các )?điểm X (?:và|,) X sao cho )?XY là (?:đường )?trung trực (?:của )?(?:đoạn (?:thẳng )?)?XY'), (s, [x, y, b, c, A, D]) => {
      if (![b, c, A].every((t) => s.co(t)) || s.co(D)) return false;
      s.dung(D, D + ' = doixungtruc(' + A + ', ' + b + ', ' + c + ')'); s.ve('doan ' + A + D); s.kiem(A + D + ' vuonggoc ' + b + c); s.kiem(b + A + ' = ' + b + D);
    }],
    // hình vuông dựng ra phía ngoài: ABDE kề cạnh AB, phía không chứa đỉnh còn lại
    [re('(?:(?:vẽ|dựng) )?(?:ra )?(?:về )?phía ngoài (?:của )?(?:tam giác|tứ giác|hình [a-zà-ỹ ]+?) [A-Z]{3,4} (?:, )?(?:ta )?(?:(?:vẽ|dựng) )?(?:các )?(?:hai )?hình vuông ([A-Z]{4}(?: , [A-Z]{4})*(?: và [A-Z]{4})?)'), (s, [ds]) => {
      const goc = s.tamGiac || s.tuGiac;
      if (!goc) return false;
      for (const q of ds.match(/[A-Z]{4}/g)) {
        const [A, B, M, N] = q.split(''), C = goc.find((x) => x !== A && x !== B);
        if (!s.co(A) || !s.co(B) || s.co(M) || s.co(N)) return false;
        const P = s.diem(), ben = (X) => Math.sign((P[B][0] - P[A][0]) * (X[1] - P[A][1]) - (P[B][1] - P[A][1]) * (X[0] - P[A][0]));
        const n = [P[A][0] - (P[B][1] - P[A][1]), P[A][1] + (P[B][0] - P[A][0])], g = ben(n) !== ben(P[C]) ? 90 : -90;
        s.dung(N, N + ' = quay(' + B + ', ' + A + ', ' + g + ')'); s.dung(M, M + ' = quay(' + A + ', ' + B + ', ' + -g + ')');
        s.ve('dagiac ' + A + B + M + N); s.ve('vuong ' + N + A + B); s.kiem(A + B + ' = ' + A + N); s.kiem(A + B + ' = ' + B + M); s.kiem(A + B + ' ssong ' + M + N); s.kiem(A + B + ' vuonggoc ' + A + N);
      }
    }],
    // ===== lớp 7 =====
    [re('(?:có )?(?:ba |cả ba )?góc (?:đều )?(?:là góc )?nhọn'), (s) => { if (!s.tamGiac) return false; }],
    [re('(?:gọi |vẽ |kẻ )?XY là (?:tia |đường )?phân giác (?:của )?(?:góc )?([A-Z]{1,3})(?: \\( X (?:∈|thuộc) XY \\))?'), (s, [V, D, g, x, a, b]) => {
      const t = s.tamGiac, canh = a ? [a, b] : (t || []).filter((c) => c !== V), dinh = g.length === 3 ? g[1] : g;
      if (dinh !== V || canh.length !== 2 || s.co(D) || !s.co(V) || !canh.every((c) => s.co(c))) return false;
      phanGiac(s, V, canh[0], canh[1], D);
    }],
    [re('(?:kẻ |vẽ )?(?:tia |đường )?phân giác XY (?:của )?(?:góc )?([A-Z]{1,3})(?: \\( X (?:∈|thuộc) XY \\))?'), (s, [V, D, g, x, a, b]) => {
      const t = s.tamGiac, canh = a ? [a, b] : (t || []).filter((c) => c !== V), dinh = g.length === 3 ? g[1] : g;
      if (dinh !== V || canh.length !== 2 || s.co(D) || !s.co(V) || !canh.every((c) => s.co(c))) return false;
      phanGiac(s, V, canh[0], canh[1], D);
    }],
    [re('(?:trên )?nửa mặt phẳng (?:có )?bờ (?:là )?(?:đường thẳng )?XY không chứa (?:điểm )?X , (?:ta )?(?:vẽ|lấy) (?:đoạn (?:thẳng )?)?XY (?:⊥ |vuông góc (?:với )?)XY và XY = XY'), (s, [a, b, C, A, D, u, v, e, f, g, h]) => {
      const B = a === A ? b : a;
      if ((a !== A && b !== A) || !s.co(A) || !s.co(B) || !s.co(C) || s.co(D) || e !== A || f !== D || ![u, v].includes(A) || ![g, h].includes(A)) return false;
      const P = s.diem(), phia = (X) => Math.sign((P[B][0] - P[A][0]) * (X[1] - P[A][1]) - (P[B][1] - P[A][1]) * (X[0] - P[A][0]));
      const quay = phia([P[A][0] - (P[B][1] - P[A][1]), P[A][1] + (P[B][0] - P[A][0])]) === phia(P[C]) ? -90 : 90;
      s.dung(D, D + ' = quay(' + B + ', ' + A + ', ' + quay + ')');
      s.ve('doan ' + A + D); s.ve('vuong ' + D + A + B); s.ve('bang ' + A + D + ' ' + A + B); s.kiem(A + D + ' vuonggoc ' + A + B); s.kiem(A + D + ' = ' + g + h);
    }],
    // đoạn vuông góc và bằng một cạnh, phía được nói rõ so với điểm thứ ba
    [re('(?:vẽ )?(?:đoạn (?:thẳng )?)?XY vuông góc (?:với )?XY và XY = XY \\( X (?:và|,) X (khác|cùng) (?:phía|nửa mặt phẳng) (?:so )?(?:với |đối với |bờ )?XY \\)'), (s, [A, D, a, b, e, f, g, h, x, y, kieu]) => {
      const B = a === A ? b : a, C = [x, y].find((c) => c !== D);
      if ((a !== A && b !== A) || !s.co(A) || !s.co(B) || !s.co(C) || s.co(D) || ![e, f].includes(D) || ![g, h].includes(B)) return false;
      const P = s.diem(), phia = (X) => Math.sign((P[B][0] - P[A][0]) * (X[1] - P[A][1]) - (P[B][1] - P[A][1]) * (X[0] - P[A][0]));
      const thu = [P[A][0] - (P[B][1] - P[A][1]), P[A][1] + (P[B][0] - P[A][0])];
      const quay = (phia(thu) === phia(P[C])) === (kieu === 'cùng') ? 90 : -90;
      s.dung(D, D + ' = quay(' + B + ', ' + A + ', ' + quay + ')');
      s.ve('doan ' + A + D); s.ve('vuong ' + D + A + B); s.ve('bang ' + A + D + ' ' + A + B); s.kiem(A + D + ' vuonggoc ' + A + B); s.kiem(A + D + ' = ' + g + h);
    }],
    // điểm thứ tư: "trên nửa mặt phẳng bờ AC không chứa B, lấy D sao cho AD ∥ BC và AD = BC"
    [re('(?:trên )?nửa mặt phẳng (?:có )?bờ (?:là )?(?:đường thẳng )?XY không chứa (?:điểm )?X , (?:ta )?(?:lấy|vẽ) (?:điểm )?X sao cho XY (?:∥|//) XY và XY = XY'), (s, [a, c, B, D, p, q, u, v, m, n, x, y]) => {
      if (![a, c, B].every((t) => s.co(t)) || s.co(D) || p + q !== a + D || m + n !== a + D || u + v !== B + c || x + y !== B + c) return false;
      s.dung(D, D + ' = tinhtien(' + a + ', ' + B + ', ' + c + ')'); s.ve('doan ' + a + D); s.ve('doan ' + c + D); s.ve('bang ' + a + D + ' ' + B + c); s.kiem(a + D + ' ssong ' + B + c); s.kiem(a + D + ' = ' + B + c);
    }],
    [re('(?:đường thẳng )?qua X song song (?:với )?XY cắt đường thẳng (?:đi )?qua X song song (?:với )?XY (?:tại|ở) X'), (s, [A, a, b, C, c, d, D]) => {
      if (![A, a, b, C, c, d].every((t) => s.co(t)) || s.co(D)) return false;
      const h = phu(s, 'tinhtien(' + A + ', ' + a + ', ' + b + ')'), k = phu(s, 'tinhtien(' + C + ', ' + c + ', ' + d + ')');
      s.dung(D, D + ' = giao(' + A + ', ' + h + ', ' + C + ', ' + k + ')'); s.ve('doan ' + A + D); s.ve('doan ' + C + D); s.kiem(A + D + ' ssong ' + a + b); s.kiem(C + D + ' ssong ' + c + d);
    }],
    [re('(?:gọi )?(?:X là (?:một )?điểm (?:bất k[ìỳ] )?(?:nằm )?(?:trên|thuộc)(?: cạnh| đoạn(?: thẳng)?)? XY|X nằm giữa X (?:và|,) X)'), (s, [M, a, b, M2, c, d]) => {
      const X = M || M2, u = a || c, v = b || d;
      if (!s.co(u) || !s.co(v) || s.co(X)) return false;
      s.dung(X, X + ' = chia(' + u + ', ' + v + ', 0.62)'); s.ve('diem ' + X); s.ve('noi ' + u + v + X); s.kiem(X + ' tren ' + u + v);
    }],
    [re('(?:gọi )?X (?:,|và) X (?:lần lượt )?là (?:các )?trung điểm (?:của )?(?:các )?(?:cạnh |đoạn (?:thẳng )?)?XY (?:,|và) (?:cạnh )?XY'), (s, [M, N, a, b, c, d]) => {
      if (![a, b, c, d].every((x) => s.co(x)) || s.co(M) || s.co(N)) return false;
      trungDiem(s, M, a, b); trungDiem(s, N, c, d);
    }],
    [re('(?:gọi )?(?:trung điểm X (?:của )?(?:cạnh |đoạn (?:thẳng )?)?XY|X là trung điểm (?:của )?cạnh XY)'), (s, [M, a, b, M2, c, d]) => {
      const X = M || M2, u = a || c, v = b || d;
      if (!s.co(u) || !s.co(v) || s.co(X)) return false;
      trungDiem(s, X, u, v);
    }],
    [re('(?:kẻ |vẽ )?(?:hai )?(?:các )?(?:đường )?trung tuyến XY(?: (?:và|,) XY)?(?: cắt nhau (?:tại|ở) X)?'), (s, [A, M, B, N, G]) => {
      const t = s.tamGiac;
      if (!t || (G && !B)) return false;
      for (const [u, x] of [[A, M], [B, N]]) {
        if (!u) continue;
        const canh = t.filter((y) => y !== u);
        if (canh.length !== 2 || s.co(x)) return false;
        trungDiem(s, x, canh[0], canh[1]); s.ve('doan ' + u + x);
      }
      if (G) giaoDiem(s, G, A, M, B, N);
    }],
    // tia đối, cạnh, tia, đoạn: lấy một điểm, có hoặc không có "sao cho XY = XY"
    [re('(?:và )?trên (tia đối (?:của )?(?:tia )?|cạnh |tia |đoạn (?:thẳng )?)XY (?:, )?(?:ta )?(?:lấy |xác định |vẽ )?(?:điểm )?X(?: sao cho XY = XY)?'), (s, [loai, a, b, X, c, d, e, f]) => {
      if (!s.co(a) || !s.co(b) || s.co(X)) return false;
      const doi = /đối/.test(loai), P = s.diem(), dai = (u, v) => Math.hypot(P[u][0] - P[v][0], P[u][1] - P[v][1]);
      let k = doi ? -0.6 : /tia/.test(loai) ? 1.35 : 0.62;
      if (c) {
        // một vế đi từ X tới đầu mút a hoặc b, vế kia là đoạn đã biết
        const co = [[c, d, e, f], [e, f, c, d]].find(([u, v, x, y]) => (u === X) !== (v === X) && [a, b].includes(u === X ? v : u) && s.co(x) && s.co(y));
        if (!co) return false;
        const [u, v, x, y] = co, O = u === X ? v : u, t = dai(x, y) / dai(a, b);
        if (doi && O !== a) return false;
        k = doi ? -t : O === a ? t : 1 - t;
        s.ve('bang ' + O + X + ' ' + x + y); s.kiem(O + X + ' = ' + x + y);
      }
      s.dung(X, X + ' = chia(' + a + ', ' + b + ', ' + Math.round(k * 10000) / 10000 + ')');
      if (doi) { s.ve('doan ' + b + X); s.kiem(a + ' tren ' + X + b); }
      else if (/tia/.test(loai)) s.ve('doan ' + a + ' ' + (k > 1 ? X : b));
      else s.kiem(X + ' tren ' + a + b);
      s.ve('diem ' + X);
    }],
    [re('(?:lấy )?(?:điểm )?X (?:bất k[ìỳ] )?(?:thuộc|trên|nằm trên) (?:cạnh|đoạn(?: thẳng)?) XY'), (s, [M, a, b]) => {
      if (!s.co(a) || !s.co(b) || s.co(M)) return false;
      s.dung(M, M + ' = chia(' + a + ', ' + b + ', 0.62)'); s.ve('diem ' + M); s.kiem(M + ' tren ' + a + b);
    }],
    // đường vuông góc: "kẻ DE ⊥ AB (E ∈ AB)", "DF ⊥ AC tại F"
    [re('(?:(?:từ|qua) X )?(?:kẻ |vẽ )?XY (?:⊥|vuông góc (?:với )?(?:cạnh |đường thẳng )?)XY(?: (?:tại|ở) X)?(?: \\( X (?:∈|thuộc) XY \\))?'), (s, [tu, A, H, b, c]) => {
      if (!s.co(A) || !s.co(b) || !s.co(c) || (tu && tu !== A)) return false;
      if (s.co(H)) { s.kiem(A + H + ' vuonggoc ' + b + c); s.ve('doan ' + A + H); return; }
      s.dung(H, H + ' = chan(' + A + ', ' + b + ', ' + c + ')'); s.ve('doan ' + A + H); s.ve('noi ' + b + c + H); s.ve('vuong ' + A + H + (H === c ? b : c));
      s.kiem(A + H + ' vuonggoc ' + b + c); s.kiem(H + ' thang ' + b + c);
    }],
    // "(E ∈ AB, F ∈ AC)" đi sau: kiểm lại
    [re('\\( X (?:∈|thuộc) XY(?: , X (?:∈|thuộc) XY)? \\)'), (s, [X, a, b, Y, c, d]) => {
      for (const [x, u, v] of [[X, a, b], [Y, c, d]]) { if (!x) continue; if (![x, u, v].every((t) => s.co(t))) return false; s.kiem(x + ' thang ' + u + v); }
    }],
    // tia phân giác của góc cắt cạnh đối
    [re('(?:kẻ |vẽ )?(?:tia |đường )?phân giác (?:của )?(?:góc )?([A-Z]{1,3}) cắt (?:cạnh )?XY (?:tại|ở) X'), (s, [g, a, b, D]) => {
      const V = g.length === 3 ? g[1] : g;
      if (g.length === 2 || ![V, a, b].every((x) => s.co(x)) || s.co(D) || V === a || V === b) return false;
      phanGiac(s, V, a, b, D);
    }],
    [re('(?:kẻ |vẽ )?(?:tia |đường )?phân giác XY(?: \\( X (?:∈|thuộc) XY \\))?'), (s, [V, D, D2, a, b]) => {
      const t = s.tamGiac, canh = a ? [a, b] : (t || []).filter((x) => x !== V);
      if (canh.length !== 2 || !s.co(V) || s.co(D) || (D2 && D2 !== D) || !canh.every((x) => s.co(x))) return false;
      phanGiac(s, V, canh[0], canh[1], D);
    }],
    // qua một điểm kẻ đường song song / vuông góc, cắt một đường
    [re('(?:qua|từ) X (?:kẻ |vẽ )?(?:một )?(?:đường thẳng )?(?:d )?(song song|∥|//|vuông góc) (?:với )?(?:cạnh |đường thẳng )?XY(?: , (?:đường thẳng này )?|(?: đường thẳng này)? )cắt (?:đường thẳng |cạnh |tia )?XY (?:tại|ở) X'), (s, [P, loai, u, v, a, b, E]) => {
      if (![P, u, v, a, b].every((x) => s.co(x)) || s.co(E)) return false;
      const vg = loai === 'vuông góc', h = phu(s, vg ? 'quay(' + u + ', ' + phu(s, 'chan(' + P + ', ' + u + ', ' + v + ')') + ', 90)' : 'tinhtien(' + P + ', ' + u + ', ' + v + ')');
      s.dung(E, E + ' = giao(' + P + ', ' + (vg ? phu(s, 'chan(' + P + ', ' + u + ', ' + v + ')') : h) + ', ' + a + ', ' + b + ')');
      s.ve('doan ' + P + E); s.ve('noi ' + a + b + E); s.kiem(P + E + (vg ? ' vuonggoc ' : ' ssong ') + u + v); s.kiem(E + ' thang ' + a + b);
    }],
    [re('(?:hai đường thẳng )?XY và XY cắt nhau (?:tại|ở) X'), (s, [a, b, c, d, I]) => {
      if (![a, b, c, d].every((x) => s.co(x)) || s.co(I)) return false;
      giaoDiem(s, I, a, b, c, d);
    }],
    [re('nối X với X'), (s, [a, b]) => { if (!s.co(a) || !s.co(b)) return false; s.ve('doan ' + a + b); }],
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

  // cách viết khác nhau của cùng một ý → một dạng
  function gon(de) {
    return String(de || '').replace(/\s+/g, ' ').replace(/\*\*/g, '').replace(/^\s*(?:#C\s*)?(?:(?:Câu|Bài|Ví dụ)\s*\d+\s*[.:]?\s*)?/i, '')
      .replace(/^[\s\-–]*(?:(?:MĐ|mĐ)\s*\d|NB|TH|VDC|VD)(?![A-Za-zÀ-ỹ])[\s\-–:.]*/, '')
      // chữ chép từ PDF: ghi chú đề thi, số thứ tự, "( ) O" thay cho "(O)", "12cm = AB" thay cho "AB = 12cm"
      .replace(/\(\s*(?:[Đđ]ề\s+)?(?:thi|Thi)\s[^()]*\)|\([^()]*\b20\d\d\s*[-–]\s*20\d\d[^()]*\)/g, ' ')
      .replace(/^\s*\d{1,2}\s*[:.)]\s*(?=[A-Za-zÀ-ỹ])/, '')
      .replace(/\(\s*\)\s*;\s*O\s+R(?![a-zà-ỹ])/g, '(O; R)').replace(/\(\s*\)\s*O(?![a-zà-ỹ])/g, '(O)')
      .replace(/(^|[,;]\s*|(?:biết|có|và)\s+)(\d+(?:[.,]\d+)?\s*(?:cm|dm|m))\s*=\s*([A-Z]{2})(?![A-Za-z])/g, '$1$3 = $2').replace(/\s+/g, ' ').trim()
      .replace(/tam giác\s+tam giác/g, 'tam giác')
      .replace(/(^|[.;]\s*)([Cc]ho)\s+([A-Z]{3})(?=\s+(?:vuông|cân|đều|nhọn|có\s+ba\s+góc|nội tiếp))/g, '$1$2 tam giác $3') // ký hiệu ∆ bị rơi khi chép từ PDF
      .replace(/(tam giác\s+[A-Z]{3})\s+(?:có\s+)?(?:ba|cả ba)\s+góc\s+(?:đều\s+)?(?:là\s+góc\s+)?nhọn/g, '$1 nhọn')
      .replace(/([A-Z])(?:\s*ˆ|\s+A(?=\s*=\s*\d+\s*°))(?![a-zà-ỹ])/g, 'góc $1')
      .replace(/(tam giác\s+([A-Z]{3})(?:\s+nhọn)?)\s*,?\s*có\s*:?\s*(?:góc\s+)?([A-Z])\s*=\s*90\s*°/g, (m, dau, t, v) => (t.includes(v) ? dau + ' vuông tại ' + v : m))
      .replace(/(tam giác\s+([A-Z]{3})(?:\s+nhọn)?)\s*,?\s*có\s*:?\s*(?:góc\s+)?([A-Z])\s*=\s*(?:góc\s+)?([A-Z])(?![A-Za-z=])/g, (m, dau, t, x, y) => { const v = t.split('').find((c) => c !== x && c !== y); return t.includes(x) && t.includes(y) && x !== y ? dau + ' cân tại ' + v : m; })
      .replace(/có\s*:\s*/g, 'có ').replace(/(tam giác\s+[A-Z]{3})\s*,\s*(?=có\s)/g, '$1 ');
  }

  function doc(de) {
    const s = {
      so: 0, L: [], K: [], V: [], an: new Set(), pts: new Set(), nho: [],
      co: (x) => s.pts.has(x), pg: [],
      diem: () => root.Plane.points(s.L.join('\n')),
      dung: (ten, dong) => { if (!s.pts.has(ten)) { s.pts.add(ten); s.L.push(dong); } },
      ve: (d) => { if (!s.V.includes(d)) s.V.push(d); },
      kiem: (k) => { s.K.push('kiem ' + k); },
      toa: (x) => root.Plane.points(s.L.join('\n'))[x],
    };
    const y = [];
    let chungMinh = false;
    const viec = [];
    const manh = gon(de).replace(/^\s*(?:câu|bài)\s*\d+\s*[.:]?\s*/i, '').split(/(?=(?:^|\s)[a-e]\)\s)/).map((x) => x.trim()).filter(Boolean);
    manh.forEach((khoi) => khoi.replace(/^[a-e]\)\s*/, '').split(/(?<=[.;])\s+(?![^()]*\))/).forEach((cau) => {
      let c = cau.trim().replace(/\s*[.;]$/, '').replace(/^[.;,]\s*/, '');
      if (!c) return;
      if ((chungMinh && !/^(?:gọi|trên|lấy|kẻ|vẽ|qua|từ)\s/i.test(c)) || /^(?:chứng minh|chứng tỏ|tính|xác định|tìm|so sánh|hãy)/i.test(c)) {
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
    const nhac = tenDiem(de);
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
      s.pg.forEach(([V, a, b, D]) => {
        const g = (x, z) => { const u = [P[x][0] - P[V][0], P[x][1] - P[V][1]], w = [P[z][0] - P[V][0], P[z][1] - P[V][1]]; return Math.acos((u[0] * w[0] + u[1] * w[1]) / Math.hypot(...u) / Math.hypot(...w)); };
        if (Math.abs(g(a, D) - g(D, b)) > 0.03) loi.push(V + D + ' không là phân giác');
      });
      s.nho.forEach(([a, b]) => { if (!(d(a) < 0.95 * d(b))) loi.push(a + ' < ' + b); });
    }
    return { y, script, kiem, loi, dat: hieu && !loi.length };
  }

  // tên điểm mà đề nhắc tới ("S = …" là biểu thức)
  function tenDiem(de) {
    return new Set(gon(de).replace(/(?<![A-Za-z])S(?=\s*=)/g, ' ').replace(/(?<![A-Za-zÀ-ỹ])[A-Z]{1,4}(?![a-zà-ỹ])/g, (w) => ' ' + w.split('').join(' ') + ' ').match(/(?<![A-Za-zÀ-ỹ])[A-Z](?![A-Za-zÀ-ỹ])/g) || []);
  }

  // ===== nhờ AI đọc ý chưa hiểu: AI viết kịch bản + dòng kiem gắn "# ý n", ToanViet đo lại =====
  const bangY = (r) => r.y.filter((x) => !/^điểm [A-Z] chưa dựng được$/.test(x.cau)).map((x, i) => ({ n: i + 1, cau: x.cau, ketQua: x.ketQua }));
  const docAnToan = (de) => { try { return doc(de); } catch (e) { return { y: [{ cau: String(de).trim(), loai: 'cho', ketQua: 'chua' }], kiem: '' }; } };
  // các dòng kiem của kịch bản theo số ý: "kiem AM = CM  # ý 3" hoặc một dòng "# ý 3" đứng trên
  function kiemTheoY(script) {
    const theo = new Map(); let dang = [];
    String(script || '').split('\n').forEach((dong) => {
      const h = dong.indexOf('#'), ma = (h < 0 ? dong : dong.slice(0, h)).trim();
      const m = h < 0 ? null : /(?:^|\s)ý\s*(\d+(?:\s*,\s*\d+)*)/i.exec(dong.slice(h + 1).normalize('NFC'));
      const so = m ? m[1].split(',').map(Number) : null;
      if (!ma) { dang = so || []; return; }
      if (!/^kiem\s/i.test(ma)) { dang = []; return; }
      // "kiem AB = BA" lúc nào cũng đúng: không tính
      const hai = /^kiem\s+([A-Z]'?)([A-Z]'?)\s*=\s*([A-Z]'?)([A-Z]'?)$/i.exec(ma);
      if (hai && ((hai[1] === hai[3] && hai[2] === hai[4]) || (hai[1] === hai[4] && hai[2] === hai[3]))) return;
      (so || dang).forEach((n) => theo.set(n, (theo.get(n) || []).concat(ma)));
    });
    return theo;
  }
  // đo một kịch bản bất kỳ (AI, bộ đọc cũ, sửa tay) theo đề → { y: [{n, cau, trangThai}], loi, dat }
  function kiemAI(de, script) {
    const r = docAnToan(de), theo = kiemTheoY(script), Pl = root.Plane;
    const loi = Pl.loi(script).slice(), P = Pl.points(script);
    const can = [...tenDiem(de)].filter((x) => x !== 'R');
    can.forEach((x) => { if (!P[x]) loi.push('đề có điểm ' + x + ' nhưng kịch bản chưa dựng'); });
    // điều kiện ToanViet tự đọc từ đề: đo trên hình của AI, AI không bỏ hay thay được
    const nen = Pl.loi(script).length;
    const dk = [...new Set(dieuKien(de).concat((r.kiem || '').split('\n')))].filter((k) => k && !/Z\d/.test(k));
    dk.forEach((k) => {
      const ten = k.slice(5).match(/[A-Z]'?/g) || [];
      if (ten.every((x) => P[x]) && Pl.loi(script + '\n' + k).length > nen) loi.push('sai điều kiện của đề: ' + k.slice(5).replace(' vuonggoc ', ' ⊥ ').replace(' ssong ', ' ∥ ').replace(' tren ', ' nằm trên '));
    });
    const co = can.filter((x) => P[x]), xs = co.map((x) => P[x][0]), ys = co.map((x) => P[x][1]);
    const nguong = co.length ? 0.03 * Math.hypot(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) : 0;
    co.forEach((a, i) => co.slice(i + 1).forEach((b) => { if (Math.hypot(P[a][0] - P[b][0], P[a][1] - P[b][1]) <= nguong) loi.push('hai điểm ' + a + ', ' + b + ' trùng hoặc quá sát nhau'); }));
    const y = bangY(r).map((x) => ({ n: x.n, cau: x.cau, trangThai: x.ketQua === 'khong_ve' ? 'bo' : x.ketQua === 've' ? 'may' : theo.has(x.n) ? 'ai' : 'chua' }));
    return { y, loi, dat: !loi.length && !y.some((x) => x.trangThai === 'chua') && y.some((x) => x.trangThai !== 'bo') };
  }
  // lệnh chép cho AI: lời nhắc dựng hình + bảng ý; kèm lỗi nếu đã có kịch bản chưa đạt
  function lenhAI(goc, de, script) {
    const ten = { ve: 'đã đọc', chua: 'CHƯA ĐỌC ĐƯỢC', khong_ve: 'phải chứng minh, không vẽ' };
    let s = goc + '\n## Đọc đề theo từng ý\n\nToanViet đã tách đề trên thành các ý dưới đây. Hãy dựng hình đúng với MỌI ý đề cho. Với mỗi ý [CHƯA ĐỌC ĐƯỢC], sau phần dựng hãy viết các dòng kiem đo đúng điều ý đó nói, cuối mỗi dòng ghi "# ý n" (n là số của ý), ví dụ: kiem AM = CM  # ý 3. Thuộc đường tròn tâm O viết kiem OA = r; tiếp tuyến viết kiem OA vuonggoc AB; trên đường thẳng hoặc tia viết kiem K thang HI. Không vẽ sẵn điều phải chứng minh.\n\n' +
      bangY(docAnToan(de)).map((x) => 'Ý ' + x.n + ' [' + ten[x.ketQua] + ']: ' + x.cau).join('\n') + '\n';
    if (script) {
      const loi = kiemAI(de, script).loi;
      if (loi.length) s += '\nKịch bản lần trước còn sai:\n' + loi.map((e) => '- ' + e).join('\n') + '\n\n```toanviet\n' + script + '\n```\nHãy sửa và gửi lại cả khối.\n';
    }
    return s;
  }

  // điều kiện viết rõ trong phần đề cho (độc lập với cách dựng) → các dòng kiem
  function dieuKien(de) {
    const t = String(de || '').split(/(?<![a-zà-ỹ])(?:chứng minh|chứng tỏ|so sánh|tính|hỏi)(?![a-zà-ỹ])/i)[0], out = [];
    const tim = (mau, f) => {
      const r = new RegExp(mau.replace(/XY/g, '(' + P1 + ')(' + P1 + ')').replace(/\bX\b/g, '(' + P1 + ')').replace(/ /g, '\\s*'), 'g');
      let m; while ((m = r.exec(t))) out.push(...[].concat(f(m.slice(1))));
    };
    tim('(?<![A-Za-z])X là trung điểm (?:của )?(?:cạnh |đoạn (?:thẳng )?)?XY', ([m, a, b]) => [a + m + ' = ' + m + b, m + ' tren ' + a + b]);
    tim('(?<![A-Za-z])XY ⊥ XY(?![A-Z])', ([a, b, c, d]) => a + b + ' vuonggoc ' + c + d);
    tim('(?<![A-Za-z])XY (?:∥|//) XY(?![A-Z])', ([a, b, c, d]) => a + b + ' ssong ' + c + d);
    tim('(?<![A-Za-z=+−-] ?)XY = XY(?![A-Z=+−])', ([a, b, c, d]) => a + b + ' = ' + c + d);
    return [...new Set(out)].map((x) => 'kiem ' + x);
  }
  // những điều kiện không đúng trên hình (điểm chưa có thì bỏ qua: phần "chưa hiểu" đã báo)
  function lechDe(de, script) {
    const nen = root.Plane.loi(script).length;
    return dieuKien(de).filter((k) => root.Plane.loi(script + '\n' + k).slice(nen).some((e) => e.indexOf('Hình sai với đề') === 0)).map((k) => k.slice(5).replace(' vuonggoc ', ' ⊥ ').replace(' ssong ', ' ∥ ').replace(' tren ', ' nằm trên '));
  }

  const api = { doc, dieuKien, lechDe, kiemAI, lenhAI };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.DeY = api;
})(typeof window !== 'undefined' ? window : globalThis);

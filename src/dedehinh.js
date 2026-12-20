// Đọc đề hình học không gian (tiếng Việt, cách viết của SGK) → kịch bản hình ToanViet (src/space.js), không cần AI.
// Nhận: hình chóp (thường, đều; đáy tam giác / vuông / chữ nhật / bình hành / thoi / thang), lăng trụ (đứng, xiên, đều),
// hình hộp, hình lập phương, tứ diện (thường, đều, ba cạnh đôi một vuông góc); vị trí đỉnh (SA ⊥ đáy, chóp đều, mặt bên
// vuông góc với đáy, hình chiếu của S); độ dài theo a; điểm phụ: trung điểm, giao điểm, tâm, trọng tâm, hình chiếu,
// "kẻ AH ⊥ SC", điểm chia đoạn theo tỉ số; nối các đoạn, mặt được nhắc tới. Câu không hiểu được liệt kê để giáo viên sửa.
(function (root) {
  'use strict';
  const PN = "[A-Z](?:'{1,2}|\\d(?!\\d|[.,]\\d))?"; // tên điểm: A, A', A'', G1 (viết G_1 trong đề)
  const re = (s, f) => new RegExp(s.replace(/PN/g, PN), f || '');
  const namesIn = (s) => String(s).match(re('PN', 'g')) || [];

  // chữ trong đề: bỏ $, đổi LaTeX sang kí hiệu thường
  function norm(t) {
    // chữ toán nghiêng / đậm chép từ PDF, Word (𝐴𝐵𝐶, 𝑂) → chữ thường dùng; dấu mũ trên tên góc → "góc"
    let s = String(t).replace(/[\u{1D400}-\u{1D7FF}ℎ]/gu, (c) => c.normalize('NFKC')).replace(/(?<![A-Za-z])([A-Z]{3})\s*[\u0302ˆ]/g, 'góc $1').replace(/∘/g, '°').replace(/\$+/g, ' ').replace(/\\(text|mathrm)\{([^{}]*)\}/g, '$2')
      .replace(/\^\{?\\prime\\prime\}?/g, "''").replace(/\^\{?\\prime\}?|′|’/g, "'")
      .replace(/\\cap/g, '∩').replace(/\\(alpha|beta|gamma)\b/g, (m, g) => ({ alpha: 'α', beta: 'β', gamma: 'γ' })[g]).replace(/\\perp/g, '⊥').replace(/\\(parallel|sslash)|⫽|∥/g, '∥').replace(/\\left|\\right/g, '')
      .replace(/\\[dt]?frac\{([^{}]*)\}\{([^{}]*)\}/g, '($1)/($2)').replace(/\\sqrt\{([^{}]*)\}/g, '√($1)').replace(/\\sqrt\s*(\d+)/g, '√$1')
      .replace(/\\(widehat|angle)\s*\{?((?:[A-Z]'?){3}|[a-z][A-Z][a-z])\}?/g, 'góc $2').replace(/\\(widehat|hat|angle)\s*\{?([A-Z]'?)\}?/g, 'góc $2')
      .replace(/∠\s*/g, 'góc ').replace(/△\s*/g, 'tam giác ').replace(/\\(overrightarrow|vec)\s*\{?((?:[A-Z]'?){2})\}?/g, 'vectơ $2').replace(/\^\{?\\circ\}?/g, '°').replace(/\\cdot|\\times/g, '*')
      .replace(/([A-Z])_\{?(\d)\}?/g, '$1$2').replace(/\\(Delta|triangle)\s*/g, 'tam giác ').replace(/[Δ∆]\s*(?=[A-Z]{3}(?![A-Za-z]))/g, 'tam giác ').replace(/\\[,;: ]/g, ' ').replace(/\\(in)(?![a-z])/g, '∈').replace(/[{}]/g, '');
    s = s.replace(/\s+/g, ' ').trim();
    // (O; R), (O'; 3 cm): dấu chấm phẩy trong ngoặc không phải hết câu → viết liền để không bị cắt câu
    s = s.replace(/\(\s*([A-Z]'?)\s*;\s*([^()]*?)\s*\)/g, '($1;$2)');
    // chữ đầu câu của một từ tiếng Việt (Cho, Gọi, Kẻ, Lấy…) viết thường để mẫu câu khớp; tên điểm (hai chữ hoa) giữ nguyên
    // kể cả sau nhãn câu nhỏ "c) Trên…", "**b)** Gọi…"
    s = s.replace(/(^|[.;:]\s+|\(\s*|(?:^|\s)\**[a-zđ]\)\**\s+)([A-ZÀ-ỸĐ])(?=[a-zà-ỹđ])/g, (m0, p, c) => p + c.toLowerCase());
    return dongNghiaTrungDiem(dongNghia(s));
  }
  // Các cách viết khác nhau của cùng một ý (ngân hàng src/ngan-hang-hinh.js) → một dạng chuẩn để các luật phía sau chỉ cần biết một cách
  function dongNghia(s) {
    return s
      .replace(re('(?:các\\s+|hai\\s+)?tam giác\\s+(đều)\\s+((?:PN){3})\\s+(?:và|,)\\s+((?:PN){3})(?![A-Za-z])', 'g'), 'tam giác đều $2 và tam giác đều $3')
      .replace(re('(?:các\\s+|hai\\s+)?tam giác\\s+((?:PN){3})\\s+(?:và|,)\\s+(?:tam giác\\s+)?((?:PN){3})\\s+(vuông cân\\s+tại\\s+PN)', 'g'), 'tam giác $1 $3 và tam giác $2 $3')
      .replace(re('tam giác\\s+((?:PN){3})\\s+đều(?![a-zà-ỹ])', 'g'), 'tam giác đều $1')
      .replace(re('tam giác\\s+(đều|vuông cân|cân)\\s+tam giác\\s+((?:PN){3})\\s+(?:và|,)\\s+tam giác\\s+((?:PN){3})', 'g'), 'tam giác $1 $2 và tam giác $1 $3').replace(re('tam giác\\s+(đều)\\s+tam giác\\s+((?:PN){3})', 'g'), 'tam giác $1 $2')
      .replace(/(?<![A-Za-zà-ỹ])(?:điểm\s+)?chính giữa\s+(?:của\s+)?(?=(?:cạnh|đoạn|[A-Z]{2}(?![A-Za-z]))(?!\s+cung))/gi, 'trung điểm của ')
      .replace(/(?<![a-zà-ỹ])thỏa mãn|(?<![a-zà-ỹ])thoả mãn|(?<![a-zà-ỹ])thỏa(?![a-zà-ỹ])|(?<![a-zà-ỹ])thoả(?![a-zà-ỹ])/g, 'sao cho')
      .replace(re('(PN)\\s+(?:là\\s+)?(?:một\\s+)?(?:điểm\\s+)?nằm trên\\s+((?:cạnh|đoạn(?:\\s+thẳng)?)\\s+(?:PN){2})\\s+(?:và|,)\\s+(?=(?:PN){2}\\s*=)', 'g'), '$1 là điểm trên $2 sao cho ')
      .replace(/(điểm\s+(?:[A-Z]'*\d?\s+)?)(?:bất kì|bất kỳ|tuỳ ý|tùy ý|di động|di chuyển)\s*/g, '$1').replace(/(là\s+(?:một\s+)?)điểm\s+(?:bất kì|bất kỳ|tuỳ ý|tùy ý|di động|di chuyển)\s*/g, '$1điểm ')
      .replace(re('(PN)\\s+(?:bất kì|bất kỳ|tuỳ ý|tùy ý)\\s+(?=(?:trên|thuộc)\\s)', 'g'), '$1 ')
      .replace(/giao điểm\s+(?:của\s+)?hai\s+(?:đường chéo|đường thẳng|cạnh)\s+/g, 'giao điểm của ').replace(/(?<![a-zà-ỹ])giao\s+của\s+/g, 'giao điểm của ')
      .replace(/trọng tâm\s+(?:của\s+)?mặt\s+(?:bên\s+)?(?=[A-Z]{3}(?![A-Za-z]))/g, 'trọng tâm tam giác ')
      .replace(re('(PN)\\s+là\\s+chân\\s+đường\\s+vuông góc\\s+(?:hạ|kẻ|dựng)\\s+từ\\s+(PN)\\s+(?:xuống|đến|tới|lên)\\s+(?:đường thẳng\\s+|cạnh\\s+)?((?:PN){2})', 'g'), '$1 là hình chiếu vuông góc của $2 trên $3')
      .replace(re('(?<![a-zà-ỹ])(?:dựng|vẽ)\\s+(?=(?:PN){2}\\s*(?:⊥|vuông góc))', 'g'), 'kẻ ')
      // qua M kẻ MN ∥ AB (N ∈ XY) · kẻ MN song song với AB với N thuộc cạnh XY → qua M kẻ đường thẳng song song với AB cắt XY tại N
      .replace(re('(?:(?:qua|từ)\\s+(?:điểm\\s+)?(PN)\\s*,?\\s*)?(?:kẻ|vẽ|dựng)\\s+(?:đường thẳng\\s+)?(PN)(PN)\\s*(?:∥|song song với)\\s*(?:đường thẳng\\s+)?((?:PN){2})\\s*,?\\s*\\(?\\s*(?:với\\s+|và\\s+)?(?:điểm\\s+)?(PN)\\s*(?:∈|thuộc)\\s+(?:cạnh\\s+|đoạn\\s+|đường thẳng\\s+)?((?:PN){2})\\s*\\)?', 'g'),
        (m0, M0, M1, N1, ab, N2, xy) => (N1 === N2 && (!M0 || M0 === M1) ? 'qua ' + M1 + ' kẻ đường thẳng song song với ' + ab + ' cắt ' + xy + ' tại ' + N1 : m0))
      .replace(/nằm bên ngoài/g, 'nằm ngoài')
      .replace(/tiếp xúc\s+(ngoài|trong)\s+với\s+nhau/g, 'tiếp xúc $1 nhau')
      .replace(re('(?:đường thẳng\\s+)?qua\\s+(PN)\\s+và\\s+(song song|vuông góc)\\s+với', 'g'), 'qua $1 kẻ đường thẳng $2 với')
      // I = BN ∩ CM → I là giao điểm của BN và CM
      .replace(re('(PN)\\s*=\\s*((?:PN){2})\\s*∩\\s*((?:PN){2})(?![A-Za-z\'])', 'g'), '$1 là giao điểm của $2 và $3')
      .replace(re('(?:gọi\\s+)?(PN)\\s+là\\s+chân\\s+đường\\s+cao\\s+(?:hạ|kẻ|vẽ|xuất phát)\\s+từ\\s+(?:đỉnh\\s+)?(PN)(?![A-Za-z\'])', 'g'), 'kẻ đường cao $2$1')
      .replace(re('(?:gọi\\s+)?(PN)\\s+là\\s+chân\\s+đường\\s+phân giác\\s+(?:hạ|kẻ|vẽ|xuất phát)\\s+từ\\s+(?:đỉnh\\s+)?(PN)(?![A-Za-z\'])', 'g'), 'kẻ phân giác $2$1')
      .replace(re('(PN)\\s+là\\s+(?:một\\s+)?điểm\\s+nằm giữa\\s', 'g'), '$1 nằm giữa ')
      .replace(re('gọi\\s+\\((PN)\\)\\s+là\\s+đường tròn ngoại tiếp\\s+(?:tam giác\\s+)?([A-Z]{3})', 'g'), 'gọi $1 là tâm đường tròn ngoại tiếp tam giác $2')
      .replace(re('(?<![a-zà-ỹ])kéo dài\\s+(PN)(PN)\\s+(?:về phía\\s+PN\\s+)?một đoạn\\s+(PN)(PN)\\s*=\\s*', 'g'), (m0, a, b, c, d) => (c === b ? 'trên tia đối của tia ' + b + a + ' lấy điểm ' + d + ' sao cho ' + c + d + ' = ' : m0))
      .replace(re('lấy\\s+(PN)\\s+(?:thuộc|trên)\\s+(?:phần\\s+)?tia đối\\s+(?:của\\s+)?tia\\s+((?:PN){2})', 'g'), 'trên tia đối của tia $2 lấy điểm $1')
      .replace(/(vuông|cân|vuông cân|đều)\s+ở\s+(?=[A-Z])/g, '$1 tại ')
      .replace(re('đường tròn\\s+\\((PN)\\)\\s+ngoại tiếp\\s+tam giác\\s+([A-Z]{3})', 'g'), 'tam giác $2 nội tiếp đường tròn ($1)')
      .replace(re('tam giác\\s+([A-Z]{3})\\s+có\\s+(PN)(PN)\\s*(?:⊥|vuông góc với)\\s*(PN)(PN)(?![A-Za-z\'])', 'g'), (m0, t3, a, b, c, d) => { const sh = [a, b].filter((x) => x === c || x === d); return sh.length === 1 && t3.includes(sh[0]) ? 'tam giác ' + t3 + ' vuông tại ' + sh[0] : m0; })
      .replace(/tứ giác\s+([A-Z]{4})\s+là\s+(hình (?:vuông|chữ nhật|bình hành|thoi|thang(?: vuông| cân)?))/g, '$2 $1')
      .replace(re('tứ giác\\s+([A-Z]{4})\\s+có\\s+(PN)(PN)\\s*∥\\s*(PN)(PN)\\s+và\\s+(PN)(PN)\\s*∥\\s*(PN)(PN)', 'g'), (m0, n4, a, b, c, d, e, f, g, h) => { const pr = (x, y) => [x, y].sort().join(''); const ok = (x) => x.length === 2 && n4.includes(x[0]) && n4.includes(x[1]); return [pr(a, b), pr(c, d), pr(e, f), pr(g, h)].every(ok) ? 'hình bình hành ' + n4 : m0; })
      .replace(/hình thang\s+(?=[A-Z]{4}\s*(?:\([^)]*\)\s*)?,?\s*vuông tại)/g, 'hình thang vuông ')
      // I là tâm của mặt bên ABB'A' → I là giao điểm của AB' và A'B
      .replace(re('(?:tâm\\s+(?:của\\s+)?(?:mặt\\s+bên|mặt)\\s+)(PN)(PN)(PN)(PN)(?![A-Za-z\'])', 'g'), (m0, a, b, c, d) => 'giao điểm của ' + a + c + ' và ' + b + d);
  }
  // độ dài theo a (a = 1): "a", "2a", "a√2", "(a√3)/2", "3a/2" → số; không phải biểu thức theo a thì null
  function lenVal(x) {
    let e = String(x).trim().replace(/\s+/g, '').replace(/[.,]$/, '');
    if (!/a/.test(e) && !/^[\d.()√/*+-]+$/.test(e)) return null;
    e = e.replace(/√\(([^()]*)\)/g, 'R($1)').replace(/√(\d+(?:\.\d+)?)/g, 'R($1)').replace(/(\d|\)|a)(?=a|R|\()/g, '$1*').replace(/a/g, '1');
    if (!/^[\d.()*/+\-R]*$/.test(e)) return null;
    e = e.replace(/R/g, 'Math.sqrt');
    try { const v = new Function('return ' + e)(); return isFinite(v) && v > 0 ? v : null; } catch (err) { return null; }
  }
  const fx = (v) => String(Math.round(v * 1000) / 1000);
  // Điều kiện chia tỉ số của điểm n trên đoạn sg = [E, F], viết ở mọi dạng thường gặp: SP = 2PC, MA = 2MS, PC = SP/2, SM = 2/3 SC,
  // AM = (1)/(3)AB … Trả về t (vị trí tính từ E, 0 – 1) hoặc null nếu không hiểu.
  function tiSo(n, sg, cond) {
    let c = String(cond || '').replace(/\s+/g, '').replace(/[.;,]+$/, '').replace(/\\(?:d|t)?frac\{([^{}]*)\}\{([^{}]*)\}/g, '($1)/($2)');
    c = c.replace(/vectơ/g, '').replace(/→/g, '');
    const mt = re('^(PN)(PN)[/:](PN)(PN)=\\(?([\\d.]+)\\)?(?:[/:]\\(?([\\d.]+)\\)?)?$').exec(c); // SM/SC = 2/3 · SM : MC = 2 : 1
    const m = mt ? null : (re('^(PN)(PN)=([\\d.()/]*)(PN)(PN)$').exec(c) || re('^(PN)(PN)=(PN)(PN)(?:/|:)?([\\d.]*)$').exec(c));
    if (!m && !mt) return null;
    let a, b, r;
    if (mt) { a = [mt[1], mt[2]]; b = [mt[3], mt[4]]; r = +mt[5] / (mt[6] ? +mt[6] : 1); }
    else if (/^[A-Z]/.test(m[3] || '') && m.length === 6 && /^[A-Z]/.test(m[3])) { a = [m[1], m[2]]; b = [m[3], m[4]]; r = m[5] ? 1 / lenVal(m[5]) : 1; if (!isFinite(r)) return null; }
    else { a = [m[1], m[2]]; b = [m[4], m[5]]; r = m[3] === '' ? 1 : lenVal(m[3]); }
    if (!r) return null;
    const [E, F] = sg, has = (x, y) => x.includes(n) ? x.find((q) => q !== n) : null;
    const whole = (x) => x.length === 2 && x.includes(E) && x.includes(F);
    const ea = has(a, n), eb = has(b, n);
    if (ea && eb && ((ea === E && eb === F) || (ea === F && eb === E))) { const t = ea === E ? r / (1 + r) : 1 / (1 + r); return t > 0 && t < 1 ? t : null; } // hai đoạn con
    if (ea && whole(b)) { const t = ea === E ? r : 1 - r; return t > 0 && t < 1 ? t : null; } // một đoạn con so với cả cạnh
    if (eb && whole(a)) { const k = 1 / r, t = eb === E ? k : 1 - k; return t > 0 && t < 1 ? t : null; }
    return null;
  }

  // cách viết riêng của hình không gian (ở hình phẳng "AB cắt CD tại E" có luật riêng, giữ nguyên)
  function dongNghiaTrungDiem(s) {
    const ds = (x) => x.match(/[A-Z]'*/g) || [];
    return s
      .replace(/vòng tròn/g, 'đường tròn')
      // hai đường tròn đồng tâm (O; a) và (O; b) → một đường tròn rồi vẽ thêm đường tròn cùng tâm
      .replace(re('(?:hai\\s+đường tròn\\s+(?:đồng tâm\\s+)?)\\(\\s*(PN)\\s*;\\s*([^)]*?)\\s*\\)\\s+và\\s+(?:đường tròn\\s*)?\\(\\s*\\1\\s*;\\s*([^)]*?)\\s*\\)(?:\\s+đồng tâm)?', 'g'), 'đường tròn ($1; $2). vẽ thêm đường tròn tâm $1 bán kính $3')
      // "đường thẳng d cắt AB, AC tại D, E sao cho DE // BC" (Thalès)
      .replace(re('(?:đường thẳng\\s+[a-z]\\s+|một\\s+đường thẳng\\s+)cắt\\s+(?:các\\s+cạnh\\s+)?(PN)(PN)\\s*,\\s*(PN)(PN)\\s+(?:lần lượt\\s+)?tại\\s+(PN)\\s*(?:,|và)\\s*(PN)\\s+sao cho\\s+\\5\\6\\s*(?:∥|\\/\\/|song song với)\\s*(PN)(PN)', 'g'), 'lấy $5 thuộc cạnh $1$2. qua $5 kẻ đường thẳng song song với $7$8 cắt $3$4 tại $6')
      // MA + MB = 0 → trung điểm; GA + GB + GC = 0 → trọng tâm
      .replace(re('(?:điểm\\s+)?(PN)\\s+(?:sao cho|thỏa mãn)\\s+(?:vectơ\\s+)?\\1(PN)\\s*\\+\\s*(?:vectơ\\s+)?\\1(PN)\\s*=\\s*(?:vectơ\\s+)?(?:0|\\\\vec\\s*0)(?!\\d)', 'g'), '$1 là trung điểm $2$3')
      .replace(re('(?:điểm\\s+)?(PN)\\s+(?:sao cho|thỏa mãn)\\s+(?:vectơ\\s+)?\\1(PN)\\s*\\+\\s*(?:vectơ\\s+)?\\1(PN)\\s*\\+\\s*(?:vectơ\\s+)?\\1(PN)\\s*=\\s*(?:vectơ\\s+)?(?:0|\\\\vec\\s*0)(?!\\d)', 'g'), '$1 là trọng tâm tam giác $2$3$4')
      // đường cao AH (H thuộc CD) → AH vuông góc CD tại H
      .replace(re('đường cao\\s+(PN)(PN)\\s*\\(\\s*\\2\\s+(?:thuộc|∈)\\s+(?:đường thẳng\\s+|cạnh\\s+)?(PN)(PN)\\s*\\)', 'g'), '$1$2 vuông góc với $3$4 tại $2')
      // "M chia đôi BC" = trung điểm; "đối xứng … qua tâm M" = qua điểm M; "ba điểm A, B, C không thẳng hàng" = tam giác
      .replace(re('(?<![A-Za-z])(PN)\\s+chia đôi\\s+(?:đoạn\\s+(?:thẳng\\s+)?|cạnh\\s+)?(PN)(PN)(?![A-Za-z])', 'g'), '$1 là trung điểm $2$3')
      .replace(re('(?<=đối xứng\\s+(?:của|với)\\s+(?:PN)\\s+qua\\s+)tâm\\s+(?=PN)', 'g'), 'điểm ')
      .replace(re('(?<![a-zà-ỹ])(?:cho\\s+)?(?:ba điểm\\s+)(PN)\\s*,\\s*(PN)\\s*,?\\s*(?:và\\s+)?(PN)\\s+không thẳng hàng', 'gi'), 'Cho tam giác $1$2$3')
      // giao điểm của ba đường trung trực / phân giác / cao / trung tuyến (không nêu tên tam giác) → tâm tương ứng
      .replace(re('(PN)\\s+là\\s+giao điểm\\s+(?:của\\s+)?(?:hai\\s+|ba\\s+)?(?:các\\s+)?đường trung trực\\s+(?:của\\s+)?(?:các\\s+cạnh\\s+)?(?:của\\s+)?tam giác(?:\\s+(PN)(PN)(PN))?(?![A-Za-z])', 'g'), (m0, o, a, b, c) => o + ' là tâm đường tròn ngoại tiếp tam giác' + (a ? ' ' + a + b + c : ''))
      .replace(re('(PN)\\s+là\\s+giao điểm\\s+(?:của\\s+)?(?:hai\\s+|ba\\s+)?(?:các\\s+)?(?:tia\\s+|đường\\s+)phân giác(?:\\s+trong)?\\s+(?:của\\s+)?(?:các\\s+góc\\s+)?(?:của\\s+)?tam giác(?:\\s+(PN)(PN)(PN))?(?![A-Za-z])', 'g'), (m0, o, a, b, c) => o + ' là tâm đường tròn nội tiếp tam giác' + (a ? ' ' + a + b + c : ''))
      .replace(re('(PN)\\s+là\\s+giao điểm\\s+(?:của\\s+)?(?:hai\\s+|ba\\s+)?(?:các\\s+)?đường cao\\s+(?:kẻ từ\\s+(?:PN)\\s*(?:,|và)\\s*(?:PN)(?:\\s*(?:,|và)\\s*PN)?\\s*)?(?:của\\s+)?(?:tam giác(?:\\s+(PN)(PN)(PN))?)?(?![A-Za-z])', 'g'), (m0, o, a, b, c) => o + ' là trực tâm tam giác' + (a ? ' ' + a + b + c : ''))
      .replace(re('(PN)\\s+là\\s+giao điểm\\s+(?:của\\s+)?(?:hai\\s+|ba\\s+)?(?:các\\s+)?(?:đường\\s+)?trung tuyến\\s+(?:của\\s+)?tam giác(?:\\s+(PN)(PN)(PN))?(?![A-Za-z])', 'g'), (m0, o, a, b, c) => o + ' là trọng tâm tam giác' + (a ? ' ' + a + b + c : ''))
      // vẽ / kẻ đường kính AB của (O) → AB là đường kính của đường tròn (O)
      .replace(re('(?:vẽ|kẻ|dựng)\\s+đường kính\\s+(PN)(PN)\\s+của\\s+(?:đường tròn\\s*)?\\(\\s*(PN)\\s*(?:;[^)]*)?\\)', 'g'), (m0, x, y, o, off, whole) => { const rest = whole.slice(0, off) + whole.slice(off + m0.length); return !rest.includes(x) && !rest.includes(y) ? 'lấy ' + x + ' thuộc đường tròn (' + o + '). gọi ' + y + ' là điểm đối xứng của ' + x + ' qua điểm ' + o : m0; })
      .replace(re('(?<![A-Za-z])(PN)\\s+và\\s+(PN)\\s+đối xứng\\s+(?:với\\s+)?nhau\\s+qua\\s+(?:điểm|tâm)\\s+(PN)(?![A-Za-z])', 'g'), '$1 là điểm đối xứng của $2 qua điểm $3')
      // gọi (I) là đường tròn … → đường tròn (I) …
      .replace(re('(?:gọi|cho)\\s+\\(\\s*(PN)\\s*(?:;[^)]*)?\\)\\s+là\\s+đường tròn\\s+(nội|ngoại) tiếp', 'g'), 'đường tròn ($1) $2 tiếp')
      // đường tròn ngoại tiếp tam giác ABC có tâm O, bán kính R → thêm câu "O là tâm đường tròn ngoại tiếp"
      .replace(re('đường tròn\\s+ngoại tiếp\\s+tam giác\\s+((?:PN){3})\\s*,?\\s*(?:có\\s+)?tâm\\s+(PN)(?:\\s*,?\\s*(?:và\\s+)?bán kính\\s+R)?', 'g'), 'tam giác $1 . gọi $2 là tâm đường tròn ngoại tiếp tam giác $1 ')
      .replace(re('đường tròn\\s*\\(\\s*(PN)\\s*\\)\\s+đường kính', 'g'), 'đường tròn tâm $1 đường kính')
      // trung điểm cung AB → điểm chính giữa cung AB
      .replace(re('(?<![a-zà-ỹ])trung điểm\\s+(?:của\\s+)?cung\\s+', 'g'), 'điểm chính giữa cung ')
      // giao điểm của tia AO và cạnh BC → giao điểm của AO và BC
      .replace(re('giao điểm\\s+(?:của\\s+)?(?:tia|cạnh|đường thẳng|đoạn thẳng|đường)\\s+((?:PN){2})\\s+(?:và|với)\\s+(?:tia|cạnh|đường thẳng|đoạn thẳng|đường)?\\s*((?:PN){2})(?![A-Za-z])', 'g'), 'giao điểm của $1 và $2')
      // D, E, F là các chân đường cao (của tam giác ABC) kẻ từ A, B, C
      .replace(re('((?:PN)(?:\\s*(?:,|và)\\s*PN)*)\\s+(?:tương ứng\\s+|lần lượt\\s+|theo thứ tự\\s+)?là\\s+(?:các\\s+)?chân\\s+(?:các\\s+)?đường cao\\s+(?:của\\s+tam giác\\s+(?:PN){3}\\s+)?(?:kẻ|hạ|xuất phát)\\s+từ\\s+(?:các\\s+)?(?:đỉnh\\s+)?((?:PN)(?:\\s*(?:,|và)\\s*PN)*)', 'g'), (m0, a, b) => { const F = ds(a), V = ds(b); return F.length === V.length ? V.map((v, i) => 'kẻ đường cao ' + v + F[i]).join(' . ') + ' ' : m0; })
      // D là chân đường phân giác (trong) góc A / giao điểm của phân giác góc A với BC
      .replace(re('(PN)\\s+là\\s+(?:chân\\s+đường\\s+phân giác|giao điểm\\s+của\\s+(?:đường\\s+|tia\\s+)?phân giác)\\s+(?:trong\\s+)?(?:của\\s+)?(?:góc\\s+)?(PN)(?![A-Za-z])(?:\\s+(?:với|và)\\s+(?:cạnh\\s+)?(?:PN){2})?', 'g'), 'kẻ phân giác $2$1 ')
      // từ H dựng HM, HN lần lượt vuông góc với AC, AB
      .replace(re('(?:từ\\s+)?(PN)\\s+(?:kẻ|dựng|vẽ)\\s+(PN)(PN)\\s*(?:,|và)\\s*(PN)(PN)\\s+(?:lần lượt|theo thứ tự)\\s+(?:vuông góc|⊥)\\s+(?:với\\s+)?(PN)(PN)\\s*(?:,|và)\\s*(PN)(PN)', 'g'), 'từ $1 kẻ $2$3 ⊥ $6$7 . từ $1 kẻ $4$5 ⊥ $8$9 ')
      // "nằm khác phía với C đối với đường thẳng AB" → "trên nửa mặt phẳng bờ AB không chứa C"
      .replace(re('(?:và\\s+)?(?:nằm\\s+|lấy\\s+)?(cùng|khác)\\s+phía\\s+(?:với\\s+)?(?:điểm\\s+)?(PN)\\s+(?:đối với|so với)\\s+(?:đường thẳng\\s+)?(PN)(PN)', 'g'), (m0, k, w, u, v) => ', trên nửa mặt phẳng bờ ' + u + v + (k === 'khác' ? ' không chứa ' : ' chứa ') + w + ' ')
      .replace(re('(PN)\\s+là\\s+giao điểm\\s+(?:của\\s+)?(?:hai\\s+)?đường trung trực\\s+(?:của\\s+)?(?:cạnh\\s+|đoạn thẳng\\s+)?(PN)(PN)\\s+và\\s+(?:đường trung trực\\s+)?(?:của\\s+)?(?:cạnh\\s+|đoạn thẳng\\s+)?(PN)(PN)(?![A-Za-z])', 'g'), 'đường trung trực của $2$3 và $4$5 cắt nhau tại $1 ')
      .replace(re('(?:hai\\s+(?:đoạn thẳng|đường thẳng)\\s+)?(PN)(PN)\\s+và\\s+(PN)(PN)\\s+cắt nhau\\s+tại\\s+(?:điểm\\s+)?(PN)\\s*[.,;]?\\s*(?:biết\\s+(?:rằng\\s+)?)?(?=\\5\\s+là\\s+trung điểm)', 'g'), 'hai đoạn thẳng $1$2 và $3$4 . ')
      // các đường cao BM và CN (của tam giác) cắt nhau tại H → kẻ hai đường cao rồi giao
      .replace(re('(?:các\\s+|hai\\s+)?đường cao\\s+(PN)(PN)\\s+và\\s+(?:đường cao\\s+)?(PN)(PN)\\s*(?:của\\s+tam giác\\s+(?:PN){3}\\s*)?cắt nhau\\s+tại\\s+(?:điểm\\s+)?(PN)', 'g'), 'kẻ đường cao $1$2 . kẻ đường cao $3$4 . gọi $5 là giao điểm của $1$2 và $3$4 ')
      .replace(re('(?:hai\\s+(?:đoạn thẳng|đường thẳng)\\s+)?(PN)(PN)\\s+và\\s+(PN)(PN)\\s+cắt nhau\\s+tại\\s+trung điểm\\s+(PN)\\s+của\\s+mỗi\\s+(?:đoạn|đường)(?:\\s+thẳng)?', 'g'), 'hai đoạn thẳng $1$2 và $3$4 . $5 là trung điểm của $1$2 và $3$4 ')
      .replace(re('(?:hai\\s+(?:đoạn thẳng|đường thẳng)\\s+)?(PN)(PN)\\s+và\\s+(PN)(PN)\\s+có\\s+chung\\s+trung điểm\\s+(?:là\\s+)?(PN)', 'g'), 'hai đoạn thẳng $1$2 và $3$4 . $5 là trung điểm của $1$2 và $3$4 ')
      // hai đường cao BD ⊥ AC và CE ⊥ AB cắt nhau tại H
      .replace(re('(PN)(PN)\\s*⊥\\s*(?:cạnh\\s+)?(?:PN)(?:PN)\\s*(?:\\([^)]*\\))?\\s*(?:,|và)\\s*(PN)(PN)\\s*⊥\\s*(?:cạnh\\s+)?(?:PN)(?:PN)\\s*(?:\\([^)]*\\))?\\s*cắt nhau\\s+tại\\s+(?:điểm\\s+)?(PN)', 'g'), '$& . gọi $5 là giao điểm của $1$2 và $3$4 ');
  }
  function dongNghiaKg(s0) {
    // tên đáy: "đáy ABCD" hoặc "S.ABCD"
    const day = (/đáy\s+([A-Z]{3,4})(?![A-Za-z])/.exec(s0) || /(?<![A-Za-z])[A-Z]\.([A-Z]{3,4})(?![A-Za-z])/.exec(s0) || [])[1];
    let s = s0;
    if (day && day.length === 4) {
      // O là tâm của hình vuông / chữ nhật / bình hành / thoi (đáy) → giao điểm hai đường chéo
      s = s.replace(re('(PN)\\s+là\\s+tâm\\s+(?:của\\s+)?(?:hình\\s+(?:vuông|chữ nhật|bình hành|thoi)|đáy|mặt đáy)(?:\\s+[A-Z]{4})?', 'g'), (m0, o) => o + ' là giao điểm của ' + day[0] + day[2] + ' và ' + day[1] + day[3]);
    }
    if (day) {
      // chân đường cao hạ từ S xuống đáy / kẻ đường cao SH xuống đáy → hình chiếu vuông góc
      s = s.replace(re('(PN)\\s+là\\s+chân\\s+đường cao\\s+(?:của\\s+hình chóp\\s+)?(?:hạ|kẻ)\\s+từ\\s+(PN)\\s+(?:xuống|trên|lên)\\s+(?:mặt phẳng\\s+)?(?:đáy|mặt đáy|\\([A-Z]{3,4}\\))', 'g'), (m0, h, d) => h + ' là hình chiếu vuông góc của ' + d + ' trên mặt phẳng (' + day + ')')
       .replace(re('(?:kẻ|vẽ)\\s+đường cao\\s+(PN)(PN)\\s+(?:của\\s+hình chóp\\s+)?(?:xuống|trên|lên|của)\\s*(?:mặt phẳng\\s+)?(?:đáy|mặt đáy|\\([A-Z]{3,4}\\))?', 'g'), (m0, d, h) => 'gọi ' + h + ' là hình chiếu vuông góc của ' + d + ' trên mặt phẳng (' + day + ')');
    }
    return s
      .replace(re('(?:hai\\s+)?(?:đường chéo|đường thẳng)\\s+((?:PN){2})\\s+(?:và|với)\\s+((?:PN){2})\\s+cắt nhau\\s+(?:tại|ở)\\s+(?:điểm\\s+)?(PN)', 'g'), 'gọi $3 là giao điểm của $1 và $2')
      .replace(re('(?:đường chéo|đường thẳng)\\s+((?:PN){2})\\s+cắt\\s+(?:đường chéo\\s+|đường thẳng\\s+)?((?:PN){2})\\s+(?:tại|ở)\\s+(?:điểm\\s+)?(PN)(?![A-Za-z])', 'g'), 'gọi $3 là giao điểm của $1 và $2');
  }

  function space(text) {
    const t = dongNghiaKg(norm(text));
    const notes = [], unknown = [];
    let m;
    // ---------- 1. Khối chính ----------
    let kind = '', apex = '', base = [], top = [], regular = false, upright = true, solidKind = '';
    if ((m = re('(?:hình\\s+|khối\\s+)?chóp\\s+(?:(tam giác|tứ giác)\\s+)?(đều\\s+)?(?:(tam giác|tứ giác)\\s+(đều)\\s+)?([A-Z])\\s*\\.\\s*([A-Z]{3,6})').exec(t))) {
      kind = 'chop'; regular = !!(m[2] || m[4]); apex = m[5]; base = m[6].split('');
    } else if ((m = re("(?:hình\\s+|khối\\s+)?lăng trụ\\s+(đứng\\s+|đều\\s+)?(?:(tam giác|tứ giác)\\s+)?(đều\\s+)?((?:[A-Z]){3,4})\\s*\\.\\s*((?:[A-Z]'){3,4})").exec(t))) {
      kind = 'langtru'; base = m[4].split(''); top = namesIn(m[5]); regular = /đều/i.test((m[1] || '') + (m[3] || '')); upright = /đứng|đều/i.test((m[1] || '') + (m[3] || ''));
    } else if ((m = re("(?:hình|khối) hộp\\s*(chữ nhật)?\\s+([A-Z]{4})\\s*\\.\\s*((?:[A-Z]'){4})").exec(t))) {
      kind = 'langtru'; solidKind = m[1] ? 'hopcn' : 'hop'; base = m[2].split(''); top = namesIn(m[3]); upright = !!m[1];
    } else if ((m = re("(?:hình\\s+|khối\\s+)?lập phương\\s+([A-Z]{4})\\s*\\.\\s*((?:[A-Z]'){4})").exec(t))) {
      kind = 'langtru'; solidKind = 'lapphuong'; base = m[1].split(''); top = namesIn(m[2]); upright = true;
    } else if ((m = /tứ diện\s+(đều\s+)?([A-Z]{4})/i.exec(t))) {
      kind = 'tudien'; regular = !!m[1]; base = m[2].split('');
    } else {
      // khối tròn xoay: dựng theo mẫu của phần mềm (bán kính, chiều cao chỉnh ở khung Thuộc tính)
      const rt = /(?:hình|khối)\s+(nón cụt|nón|trụ|cầu)(?![a-zà-ỹ])|mặt\s+(cầu)(?![a-zà-ỹ])/.exec(t);
      if (!rt) {
        // hai hình bình hành (chữ nhật, hình vuông) có chung một cạnh, nằm trong hai mặt phẳng khác nhau: ABCD và ABEF
        const hh = re('hai\\s+hình\\s+(bình hành|chữ nhật|vuông)\\s+((?:PN){4})\\s+và\\s+((?:PN){4})(?![A-Za-z\'])').exec(t);
        if (hh) {
          const n1 = namesIn(hh[2]), n2 = namesIn(hh[3]), ch = n1.filter((c) => n2.includes(c));
          const adj = (n, x, y) => { const i = n.indexOf(x), j = n.indexOf(y); return i >= 0 && j >= 0 && (Math.abs(i - j) === 1 || Math.abs(i - j) === n.length - 1); };
          if (ch.length === 2 && adj(n1, ch[0], ch[1]) && adj(n2, ch[0], ch[1])) {
            const [U, V] = ch, W = [0.9, -2.4, 1.8], q1 = hh[1] === 'bình hành' ? [[0, 0], [4, 0], [5.2, 2.2], [1.2, 2.2]] : hh[1] === 'vuông' ? [[0, 0], [3, 0], [3, 3], [0, 3]] : [[0, 0], [4, 0], [4, 2.4], [0, 2.4]];
            const P3 = {}; n1.forEach((c, i) => { P3[c] = [q1[i][0], q1[i][1], 0]; });
            // đỉnh kề V trong hình thứ hai = V + W, đỉnh kề U = U + W (đi xuống phía trước và lên cao)
            const k = n2.indexOf(V), nx = (i) => n2[(i + n2.length) % n2.length];
            const kU = n2.indexOf(U), dir = nx(kU + 1) === V ? 1 : -1; // chiều đi từ U sang V trong tên hình thứ hai
            const eV = nx(k + dir), fU = nx(kU - dir);
            P3[eV] = P3[V].map((x, i) => x + W[i]); P3[fU] = P3[U].map((x, i) => x + W[i]);
            const L = Object.keys(P3).map((c) => (/'/.test(c) ? c.replace(/'/g, '1') : c) + ' = (' + P3[c].map(fx).join(', ') + ')');
            L.push('dagiac ' + n1.join(''), 'dagiac ' + n2.join(''));
            return { kind: 'k_tudien', script: L.join('\n'), notes: ['hai hình ' + hh[1] + ' ' + n1.join('') + ' và ' + n2.join('') + ' có chung cạnh ' + U + V + ', khác mặt phẳng'], unknown: [] };
          }
        }
        return null;
      }
      const k2 = { 'nón cụt': 'k_noncut', 'nón': 'k_non', 'trụ': 'k_tru', 'cầu': 'k_cau' }[rt[1] || rt[2]];
      return { kind: k2, script: '', round: true, notes: ['hình ' + (rt[1] || 'cầu') + ' theo mẫu'], unknown: [] };
    }
    const lo = t.toLowerCase();

    // ---------- 2. Độ dài (theo a) ----------
    const L = {}; // "AB" -> giá trị
    const key = (p, q) => [p, q].sort().join('|');
    const setL = (p, q, v) => { L[key(p, q)] = v; };
    const getL = (p, q) => L[key(p, q)];
    t.split(/[;.](?!\d)|,(?![^(.;]*\))|\s+và\s+|\s+với\s+/).forEach((cl) => {
      const mm = re('^\\s*((?:\\s*(?:PN)(?:PN)\\s*=)+)\\s*([^=]+)$').exec(cl);
      if (!mm) return;
      const v = lenVal(mm[2]);
      if (v == null) return;
      (mm[1].match(re('(PN)(PN)\\s*=', 'g')) || []).forEach((pq) => { const nn = namesIn(pq); if (nn.length === 2) setL(nn[0], nn[1], v); });
    });
    // độ dài ghi giữa câu (không đứng đầu mệnh đề): "… tại A và D có AB = 2a, CD = a", "với AD = 2BC" không tính
    { const rl = re('(?<![A-Za-z])(PN)(PN)\\s*=\\s*((?:\\d+(?:[.,]\\d+)?)?a?(?:\\s*√\\s*\\(?\\d+\\)?)?(?:/\\d+)?)(?![A-Za-z0-9(])', 'g'); let w;
      while ((w = rl.exec(t))) { if (!w[3] || getL(w[1], w[2]) != null) continue; const v = lenVal(w[3]); if (v != null) setL(w[1], w[2], v); } }
    let side = null, lateral = null, height = null;
    if ((m = /cạnh đáy\s*(?:bằng|là|=)?\s*([^,;.]+?)(?=[,;.]|\s+và\s|\s+cạnh|$)/i.exec(t))) side = lenVal(m[1]);
    if (side == null && (m = /(?:có\s+)?cạnh\s*(?:bằng|là|=)?\s*((?:\d+|\(?\d*\s*a)[^,;.]*?)(?=[,;.]|\s+và\s|\s+[A-Z]|$)/i.exec(t))) side = lenVal(m[1]);
    if ((m = /cạnh bên\s*(?:bằng|là|=)?\s*([^,;.]+?)(?=[,;.]|\s+và\s|$)/i.exec(t))) lateral = lenVal(m[1]);
    if ((m = /chiều cao\s*(?:của hình (?:chóp|lăng trụ))?\s*(?:bằng|là|=)\s*([^,;.]+?)(?=[,;.]|\s+và\s|$)/i.exec(t))) height = lenVal(m[1]);

    // ---------- 3. Đáy ----------
    // hình dạng đáy: chỉ xét câu nói về đáy (tên trùng các đỉnh đáy, hoặc "đáy là …"), không lẫn với mặt bên
    const baseSet = new Set(base);
    const isBaseName = (n) => n && n.length === base.length && n.split('').every((c) => baseSet.has(c)) && (!apex || !n.includes(apex));
    let shape = '', at = '';
    const triRe = /(?:tam giác\s+([A-Z]{3})|([A-Z]{3})\s+là\s+(?:một\s+)?tam giác|đáy\s+(?:là\s+)?(?:một\s+)?tam giác)\s*(vuông cân|vuông|cân|đều)?(?:\s+tại\s+([A-Z]))?/gi;
    const quadRe = /(?:đáy\s+(?:([A-Z]{4})\s+)?(?:là\s+)?(?:một\s+)?|([A-Z]{4})\s+là\s+(?:một\s+)?|(?:hình)\s+)(hình vuông|hình chữ nhật|hình bình hành|hình thoi|hình thang(?:\s+vuông)?(?:\s+cân)?)(?:\s+([A-Z]{4}))?((?:\s+vuông)?\s+tại\s+([A-Z])\s+và\s+([A-Z]))?/gi;
    if (base.length === 3 || kind === 'tudien') {
      while ((m = triRe.exec(t))) { const n = m[1] || m[2]; if ((n && isBaseName(n)) || (!n && /đáy/i.test(m[0]))) { shape = (m[3] || 'thường').toLowerCase(); at = m[4] || ''; break; } }
    } else if (base.length === 4) {
      while ((m = quadRe.exec(t))) { const n = m[1] || m[2] || m[4]; if (!n || isBaseName(n)) { shape = m[3].toLowerCase(); at = m[6] ? m[6] + m[7] : ''; break; } }
    }
    if (!shape && base.length === 4 && /tứ giác\s+(?:lồi|thường|bất\s+kì|bất\s+kỳ)|tứ giác\s+[A-Z]{4}\s*\(?[^.]*không song song|đáy\s+là\s+(?:một\s+)?tứ giác/i.test(t)) shape = 'tứ giác lồi';
    if (solidKind === 'lapphuong') shape = 'hình vuông';
    if (solidKind === 'hopcn' && !shape) shape = 'hình chữ nhật';
    if (regular && base.length === 3 && !shape) shape = 'đều';
    if (regular && base.length === 4 && !shape) shape = 'hình vuông';
    if (shape) notes.push('đáy: ' + shape + (at ? ' (' + at + ')' : ''));

    // toạ độ đáy (mặt phẳng z = 0, x sang phải, y ra sau) — đơn vị: a, sau đó đổi tỉ lệ cho hình vừa khung
    const [A, B, C, D] = base;
    const P = {};
    const s0 = side || getL(A, B) || getL(B, C) || 1;
    if (kind !== 'tudien' && base.length === 4) {
      const p = getL(A, B) || side || 1, q = getL(A, D) || getL(B, C) || (shape.includes('vuông') && !shape.includes('thang') ? p : p * 0.75);
      if (/hình vuông/.test(shape)) { P[A] = [0, 0]; P[B] = [p, 0]; P[C] = [p, p]; P[D] = [0, p]; }
      else if (/chữ nhật/.test(shape)) { P[A] = [0, 0]; P[B] = [p, 0]; P[C] = [p, q]; P[D] = [0, q]; }
      else if (/thoi/.test(shape)) { const c = Math.cos(70 * Math.PI / 180), s = Math.sin(70 * Math.PI / 180); P[A] = [0, 0]; P[B] = [p, 0]; P[C] = [p + p * c, p * s]; P[D] = [p * c, p * s]; }
      else if (/thang/.test(shape)) {
        const v = at;
        if (v === A + B || v === B + A) { const h2 = getL(A, B) || 0.8 * p, ad = getL(A, D) || 2 * (getL(B, C) || h2 * 0.75), bc = getL(B, C) || ad / 2; P[A] = [0, 0]; P[D] = [ad, 0]; P[B] = [0, h2]; P[C] = [bc, h2]; }
        else if (v === A + D || v === D + A) { const ab = getL(A, B) || p, ad = getL(A, D) || 0.75 * ab, dc = getL(C, D) || ab / 2; P[A] = [0, 0]; P[B] = [ab, 0]; P[D] = [0, ad]; P[C] = [dc, ad]; }
        else if (/AD\s*∥\s*BC|BC\s*∥\s*AD|đáy lớn AD|đáy lớn là AD/.test(t)) { const kr = (re('AD\\s*=\\s*(\\d*(?:[.,]\\d+)?)\\s*BC').exec(t) || [])[1], kAD = kr === undefined ? 2 : (kr === '' ? 1 : parseFloat(kr.replace(',', '.'))) || 2; const ad = getL(A, D) || 2 * p, bc = getL(B, C) || ad / kAD, hh = 0.7 * ad; P[A] = [0, 0]; P[D] = [ad, 0]; P[B] = [(ad - bc) / 2, hh]; P[C] = [(ad + bc) / 2, hh]; }
        else { const ab = getL(A, B) || 1.4 * p, cd = getL(C, D) || ab / 2, hh = 0.55 * ab; P[A] = [0, 0]; P[B] = [ab, 0]; P[C] = [(ab + cd) / 2, hh]; P[D] = [(ab - cd) / 2, hh]; }
      } else if (/tứ giác/.test(shape)) { P[A] = [0, 0]; P[B] = [p, 0]; P[C] = [0.76 * p, 0.6 * p * 1.2]; P[D] = [0.05 * p, 0.4 * p * 1.2]; // tứ giác lồi: không cặp cạnh đối nào song song (AB ∩ CD, AD ∩ BC đều có)
      } else { const sh = 0.45 * q; P[A] = [0, 0]; P[B] = [p, 0]; P[C] = [p + sh, q]; P[D] = [sh, q]; } // hình bình hành
    } else if (kind !== 'tudien' && base.length === 3) {
      // tam giác: đỉnh đặc biệt (vuông / cân tại X) ở gốc, hai đỉnh còn lại theo hai phương
      const X = at || A, others = base.filter((c) => c !== X), Y = others[0], Z = others[1];
      const xy = getL(X, Y) || s0, xz = getL(X, Z) || (/cân/.test(shape) ? xy : s0 * 1.2);
      if (/đều/.test(shape)) { const a = getL(A, B) || side || 1; P[A] = [0, 0]; P[C] = [a, 0]; P[B] = [a / 2, -a * Math.sqrt(3) / 2]; }
      else if (/vuông/.test(shape)) { P[X] = [0, 0]; P[Z] = [xz, 0]; P[Y] = [0, -xy]; }
      else if (/cân/.test(shape)) { const yz = getL(Y, Z) || xy; const hh = Math.sqrt(Math.max(xy * xy - yz * yz / 4, 0.2)); P[Y] = [0, 0]; P[Z] = [yz, 0]; P[X] = [yz / 2, -hh]; }
      else { const ab = getL(A, B) || s0, ac = getL(A, C) || 1.25 * ab; P[A] = [0, 0]; P[C] = [ac, 0]; P[B] = [ab * Math.cos(55 * Math.PI / 180), -ab * Math.sin(55 * Math.PI / 180)]; }
    }
    // tỉ lệ: cạnh đáy lớn nhất ≈ 4,4 đơn vị vẽ
    const span = (pts) => { const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]); return Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys), 0.1); };
    const K = Object.keys(P).length ? 4.4 / span(Object.values(P)) : 4.4;
    const p3 = {}; // tên điểm -> [x, y, z] (đơn vị vẽ)
    Object.keys(P).forEach((n) => { p3[n] = [P[n][0] * K, P[n][1] * K, 0]; });
    const center = (ns) => ns.reduce((s, n) => [s[0] + p3[n][0] / ns.length, s[1] + p3[n][1] / ns.length, 0], [0, 0, 0]);

    // ---------- 4. Đỉnh, đáy trên ----------
    const lines = [], made = new Set(base), extra = [], marks = [];
    const nm = (n) => n.replace(/^([A-Z])''$/, '$12').replace(/^([A-Z])'$/, '$11'); // A' → A1 (nhãn đổi lại ở cuối)
    if (kind === 'chop') {
      let foot = null, fname = '';
      const h0 = (v) => (v == null ? null : v * K);
      // SA ⊥ (đáy)
      const perp = re('([A-Z])([A-Z])\\s*(?:⊥|vuông góc với)\\s*(?:mặt phẳng\\s*)?(?:\\(\\s*([A-Z]{3,4})\\s*\\)|mặt đáy|đáy)').exec(t);
      // hình chiếu (vuông góc) của S trên (đáy) là …
      const proj = re('hình chiếu\\s+(?:vuông góc\\s+)?(?:của\\s+)?' + apex + '\\s+(?:trên|lên|xuống)\\s+(?:mặt phẳng\\s*)?(?:\\(\\s*[A-Z]{3,4}\\s*\\)|mặt đáy|đáy)\\s+(?:là\\s+)?(?:điểm\\s+)?(trung điểm|trọng tâm|giao điểm|tâm)?\\s*([A-Z])?\\s*(?:của\\s+)?(?:đoạn\\s+|cạnh\\s+|tam giác\\s+)?([A-Z]{2,4})?(?:\\s+(?:và|với)\\s+([A-Z]{2}))?').exec(t);
      // mặt bên SAB … vuông góc với đáy
      const side3 = re('(?:mặt bên|tam giác)\\s*\\(?\\s*(' + apex + '[A-Z]{2}|[A-Z]' + apex + '[A-Z]|[A-Z]{2}' + apex + ')\\s*\\)?[^.;]*?(đều|vuông cân|cân|vuông)?[^.;]*?(?:nằm trong mặt phẳng vuông góc với|vuông góc với)\\s*(?:mặt phẳng\\s*)?(?:đáy|\\(\\s*[A-Z]{3,4}\\s*\\))').exec(t);
      if (perp && perp[1] === apex && baseSet.has(perp[2])) { foot = p3[perp[2]]; notes.push(apex + perp[2] + ' ⊥ đáy'); }
      else if (proj && (proj[2] || proj[1])) {
        const nn = proj[3] ? proj[3].split('') : [];
        fname = proj[2] || (proj[1] && proj[1].includes('trọng') ? 'G' : 'H');
        if (/trung điểm/i.test(proj[1] || '') && nn.length === 2) foot = center(nn);
        else if (/trọng tâm/i.test(proj[1] || '') && nn.length === 3) foot = center(nn);
        else if (/giao điểm/i.test(proj[1] || '') && nn.length === 2 && proj[4]) extra.push(fname + ' = giao(' + nm(nn[0]) + ', ' + nm(nn[1]) + ', ' + nm(proj[4][0]) + ', ' + nm(proj[4][1]) + ')');
        else foot = center(base);
        notes.push('chân đường cao: ' + fname);
      } else if (side3) {
        const face = side3[1].split('').filter((c) => c !== apex);
        fname = /\bH\b/.test(t) ? 'H' : 'H';
        foot = center(face);
        const ty = (side3[2] || '').toLowerCase(), e = Math.hypot(p3[face[0]][0] - p3[face[1]][0], p3[face[0]][1] - p3[face[1]][1]);
        if (!height) height = (/đều/.test(ty) ? e * Math.sqrt(3) / 2 : /vuông/.test(ty) ? e / 2 : e) / K;
        notes.push('mặt bên ' + side3[1] + ' vuông góc với đáy');
      } else if (regular) { foot = center(base); fname = /\bO\b/.test(t) ? 'O' : 'O'; notes.push('chóp đều: đỉnh ở trên tâm đáy'); }
      else { const c = center(base); foot = [c[0] + 0.15 * K, c[1] + 0.1 * K, 0]; }
      // chiều cao
      let h = h0(height);
      if (h == null && perp && perp[1] === apex) h = h0(getL(apex, perp[2]));
      if (h == null && fname) h = h0(getL(apex, fname));
      if (h == null && lateral && foot) { const b0 = p3[base[0]], r = Math.hypot(b0[0] - foot[0], b0[1] - foot[1]); const l = lateral * K; if (l > r) h = Math.sqrt(l * l - r * r); }
      if (h == null) h = 4.2;
      h = Math.min(Math.max(h, 3), 6.5); // hình minh hoạ: chiều cao trong khoảng dễ nhìn (SGK cũng không vẽ đúng tỉ lệ)
      base.forEach((n) => lines.push(nm(n) + ' = (' + p3[n].map(fx).join(', ') + ')'));
      if (foot) {
        if (fname) { lines.push(fname + ' = (' + foot.map(fx).join(', ') + ')'); made.add(fname); }
        lines.push(apex + ' = (' + fx(foot[0]) + ', ' + fx(foot[1]) + ', ' + fx(h) + ')');
      }
      made.add(apex);
      lines.push('chop ' + apex + ' ' + base.join(''));
      if (perp && perp[1] === apex && baseSet.has(perp[2])) { const v = perp[2], i = base.indexOf(v), nb = [base[(i + 1) % base.length], base[(i + base.length - 1) % base.length]]; marks.push('vuong ' + nb.map((x) => apex + v + x).join(' ')); }
      if (fname && foot) { lines.push('doan ' + apex + fname); if (regular && base.length === 4) lines.push('doan ' + A + C + ' ' + B + D); }
    } else if (kind === 'langtru') {
      const h = (getL(base[0], top[0]) || lateral || height || (solidKind === 'lapphuong' ? (getL(A, B) || side || 1) : null)) ;
      const H = Math.min(Math.max(h ? h * K : 3.6, 2.6), 5); // chiều cao dễ nhìn so với đáy (cạnh lớn nhất ≈ 4,4)
      if (solidKind === 'hop' || solidKind === 'hopcn' || solidKind === 'lapphuong') { /* đáy đã có */ }
      const off = upright ? [0, 0, H] : [0.9, 0.55, H];
      base.forEach((n) => lines.push(nm(n) + ' = (' + p3[n].map(fx).join(', ') + ')'));
      top.forEach((n, i) => { const b = p3[base[i]]; p3[n] = [b[0] + off[0], b[1] + off[1], off[2]]; lines.push(nm(n) + ' = (' + p3[n].map(fx).join(', ') + ')'); made.add(n); });
      lines.push('langtru ' + base.join('') + ' ' + top.map(nm).join(''));
      notes.push((solidKind === 'lapphuong' ? 'hình lập phương' : solidKind ? 'hình hộp' : 'lăng trụ ' + (upright ? 'đứng' : 'xiên')));
    } else if (kind === 'tudien') {
      const [W, X, Y, Z] = base;
      const ortho = re('(' + '[A-Z]' + ')([A-Z])\\s*,\\s*\\1([A-Z])\\s*,\\s*\\1([A-Z])\\s*đôi một vuông góc').exec(t);
      if (ortho) {
        const o = ortho[1], [a1, a2, a3] = [ortho[2], ortho[3], ortho[4]];
        const la = (getL(o, a1) || 1), lb = (getL(o, a2) || 1), lc = (getL(o, a3) || 1), k = 3.8 / Math.max(la, lb, lc);
        p3[o] = [0, 0, 0]; p3[a1] = [0, -la * k * 0.9, 0]; p3[a2] = [lb * k, 0, 0]; p3[a3] = [0, 0, lc * k];
        notes.push('tứ diện có ' + o + a1 + ', ' + o + a2 + ', ' + o + a3 + ' đôi một vuông góc');
      } else if (regular) {
        const a = 4.2;
        p3[X] = [0, 0, 0]; p3[Y] = [a, 0, 0]; p3[Z] = [a / 2, a * Math.sqrt(3) / 2, 0]; p3[W] = [a / 2, a * Math.sqrt(3) / 6, a * Math.sqrt(2 / 3)];
        notes.push('tứ diện đều');
      } else { p3[X] = [0, 0, 0]; p3[Y] = [4.2, -0.6, 0]; p3[Z] = [3.4, 2.8, 0]; p3[W] = [1.8, 0.6, 3.8]; }
      base.forEach((n) => lines.push(nm(n) + ' = (' + p3[n].map(fx).join(', ') + ')'));
      lines.push('tudien ' + base.join(''));
    }

    // ---------- 5. Điểm phụ ----------
    const cons = []; // { name, need: [tên điểm], line, src }
    const add = (name, need, line, src) => { if (!cons.some((c) => c.name === name) && !made.has(name)) cons.push({ name, need, line, src }); };
    const pairOf = (s) => namesIn(s);
    let hidPl = 0, hidSp = 0;
    const planeLine = (ns) => { const id = 'Q' + (++hidPl); return { id, line: 'mp ' + id + ': ' + ns.map(nm).join(' ') + ' an', need: ns }; };
    const listNames = (s) => namesIn(String(s).replace(/\s+(?:và|,)\s+/g, ','));
    const listPairs = (s) => String(s).split(/\s*(?:,|và)\s*/).map((x) => x.replace(/^(?:cạnh|đoạn|các cạnh)\s+/, '').trim()).filter(Boolean);
    const sentences = t.split(/(?<=[.;])\s+|\.\s*$/).filter(Boolean);
    const used = new Set();
    sentences.forEach((snt, si) => {
      let hit = false, q;
      // trung điểm (M là trung điểm của AB; M, N lần lượt là trung điểm của SB, SD; trung điểm M của AB)
      const r1 = re('(?<![A-Za-z])((?:PN)(?:\\s*(?:,|và)\\s*PN)*)\\s+(?:lần lượt|tương ứng|theo thứ tự)?\\s*là\\s+(?:các\\s+)?trung điểm\\s+(?:của\\s+)?(?:các\\s+)?(?:cạnh\\s+|đoạn\\s+(?:thẳng\\s+)?|dây\\s+(?:cung\\s+)?)?((?:PN){2}(?:\\s*(?:,|và)\\s*(?:cạnh\\s+)?(?:PN){2})*)', 'g');
      while ((q = r1.exec(snt))) {
        const segs = listPairs(q[2]), ns0 = listNames(q[1]), ns = ns0.slice(Math.max(0, ns0.length - segs.length)); // "trọng tâm G và M là trung điểm của BC": chỉ M
        ns.forEach((n, i) => { const sg = pairOf(segs[i] || ''); if (sg.length === 2) { add(n, sg, n + ' = trungdiem(' + nm(sg[0]) + ', ' + nm(sg[1]) + ')', 'trung điểm'); hit = true; } });
      }
      const r1b = re('trung điểm\\s+(PN)\\s+(?:của\\s+)?(?:cạnh\\s+|đoạn\\s+)?((?:PN){2})', 'g');
      while ((q = r1b.exec(snt))) { const sg = pairOf(q[2]); add(q[1], sg, q[1] + ' = trungdiem(' + nm(sg[0]) + ', ' + nm(sg[1]) + ')', 'trung điểm'); hit = true; }
      // giao điểm của AC và BD; giao điểm O của AC và BD; giao điểm của SC với (AMN)
      const r2 = re('(?:(PN)\\s+là\\s+giao điểm|giao điểm\\s+(PN))\\s+(?:của\\s+)?(?:hai\\s+)?(?:đường thẳng\\s+)?((?:PN){2})\\s+(?:và|với)\\s+(?:đường thẳng\\s+|mặt phẳng\\s+)?(\\(\\s*(?:PN){3,4}\\s*\\)|(?:PN){2})', 'g');
      while ((q = r2.exec(snt))) {
        const n = q[1] || q[2], a = pairOf(q[3]), b = pairOf(q[4]);
        if (b.length === 2) add(n, a.concat(b), n + ' = giao(' + a.map(nm).join(', ') + ', ' + b.map(nm).join(', ') + ')', 'giao điểm');
        else { const pl = planeLine(b); add(n, a.concat(b), pl.line + '\n' + n + ' = giao(' + a.map(nm).join(', ') + ', ' + pl.id + ')', 'giao điểm với mặt phẳng'); }
        hit = true;
      }
      // E = AB ∩ CD · I = SD ∩ (MNP) (viết ký hiệu, thường trong lời giải: "Trong (SAC), gọi K = AN ∩ SO")
      const r2b = re('(PN)\\s*=\\s*((?:PN){2})\\s*∩\\s*(\\(\\s*(?:PN){3,4}\\s*\\)|(?:PN){2})', 'g');
      while ((q = r2b.exec(snt))) {
        const n = q[1], a = pairOf(q[2]), b = pairOf(q[3]);
        if (b.length === 2) add(n, a.concat(b), n + ' = giao(' + a.map(nm).join(', ') + ', ' + b.map(nm).join(', ') + ')', 'giao điểm');
        else { const pl = planeLine(b); add(n, a.concat(b), pl.line + '\n' + n + ' = giao(' + a.map(nm).join(', ') + ', ' + pl.id + ')', 'giao điểm với mặt phẳng'); }
        hit = true;
      }
      // AM cắt SO tại (điểm) K · đường thẳng AN cắt BC tại E
      const r2c = re('(?<!song song với\\s+(?:đường thẳng\\s+)?)(?:đường thẳng\\s+)?((?:PN){2})\\s+cắt\\s+(?:đường thẳng\\s+|mặt phẳng\\s+)?(\\(\\s*(?:PN){3,4}\\s*\\)|(?:PN){2})\\s+(?:tại|ở)\\s+(?:điểm\\s+)?(PN)(?![A-Za-z])', 'g');
      while ((q = r2c.exec(snt))) {
        const n = q[3], a = pairOf(q[1]), b = pairOf(q[2]);
        if (b.length === 2 && !/vuông góc/.test(q[0])) add(n, a.concat(b), n + ' = giao(' + a.map(nm).join(', ') + ', ' + b.map(nm).join(', ') + ')', 'giao điểm');
        else if (b.length > 2) { const pl = planeLine(b); add(n, a.concat(b), pl.line + '\n' + n + ' = giao(' + a.map(nm).join(', ') + ', ' + pl.id + ')', 'giao điểm với mặt phẳng'); }
        hit = true;
      }
      // đáy ABCD là hình bình hành / hình thoi / hình vuông / hình chữ nhật tâm O
      const r3b = re('(?:hình\\s+(?:bình hành|thoi|vuông|chữ nhật)|đáy)\\s*(?:[A-Z]{4})?\\s*,?\\s*(?:có\\s+)?tâm\\s+(PN)(?![A-Za-z])', 'g');
      while ((q = r3b.exec(snt))) {
        if (base.length !== 4) continue;
        add(q[1], base, q[1] + ' = giao(' + nm(base[0]) + ', ' + nm(base[2]) + ', ' + nm(base[1]) + ', ' + nm(base[3]) + ')', 'tâm đáy');
        hit = true;
      }
      // tâm của đáy / hình vuông ABCD / tam giác đều ABC; trọng tâm G của tam giác ABC
      // G1, G2 lần lượt là trọng tâm của các tam giác ABC và ABD
      const r3l = re('((?:PN)(?:\\s*(?:,|và)\\s*PN)+)\\s+lần lượt\\s+là\\s+(?:các\\s+)?trọng tâm\\s+(?:của\\s+)?(?:các\\s+)?(?:tam giác\\s+)?([A-Z]{3}(?:\\s*(?:,|và)\\s*(?:tam giác\\s+)?[A-Z]{3})+)', 'g');
      while ((q = r3l.exec(snt))) {
        const ns = listNames(q[1]), ts = q[2].match(/[A-Z]{3}/g);
        ns.forEach((n, i) => { const tr = ts[i] && ts[i].split(''); if (tr && tr.every((c) => p3[c] || base.includes(c) || c === apex)) add(n, tr, n + ' = trongtam(' + tr.map(nm).join(', ') + ')', 'trọng tâm'); });
        hit = true;
      }
      const r3 = re('(?:(PN)\\s+là\\s+(trọng tâm|tâm)|(trọng tâm|tâm)\\s+(PN))\\s+(?:của\\s+)?(?:mặt\\s+)?(?:đáy|hình vuông|hình chữ nhật|hình bình hành|hình thoi|tam giác(?:\\s+đều)?|tứ giác)?\\s*([A-Z]{3,4})?', 'g');
      while ((q = r3.exec(snt))) {
        const n = q[1] || q[4], ns = q[5] ? q[5].split('') : (q[0].includes('đáy') ? base : null);
        if (!n || !ns || ns.some((c) => !p3[c] && !base.includes(c) && c !== apex)) continue;
        if (ns.length === 4) add(n, ns, n + ' = giao(' + nm(ns[0]) + ', ' + nm(ns[2]) + ', ' + nm(ns[1]) + ', ' + nm(ns[3]) + ')', 'tâm');
        else if (ns.length === 3) add(n, ns, n + ' = trongtam(' + ns.map(nm).join(', ') + ')', 'trọng tâm');
        hit = true;
      }
      // hình chiếu (vuông góc) của A trên SB / (SBC); M, N lần lượt là hình chiếu của A trên SB, SD
      const r4 = re('((?:PN)(?:\\s*(?:,|và)\\s*PN)*)\\s+(?:lần lượt|tương ứng|theo thứ tự)?\\s*là\\s+(?:các\\s+)?hình chiếu\\s+(?:vuông góc\\s+)?(?:của\\s+)?(?:điểm\\s+)?(PN)\\s+(?:trên|lên|xuống)\\s+((?:(?:đường thẳng|mặt phẳng)\\s+)?(?:\\(\\s*(?:PN){3,4}\\s*\\)|(?:PN){2})(?:\\s*(?:,|và)\\s*(?:\\(\\s*(?:PN){3,4}\\s*\\)|(?:PN){2}))*)', 'g');
      while ((q = r4.exec(snt))) {
        const ns = listNames(q[1]), src = q[2], tg = q[3].replace(/đường thẳng|mặt phẳng/g, '').split(/\s*(?:,|và)\s*/).map((x) => x.trim()).filter(Boolean);
        ns.forEach((n, i) => {
          const g = tg[i] || tg[0]; if (!g) return;
          const ps = pairOf(g);
          if (ps.length === 2) { add(n, [src].concat(ps), n + ' = chan(' + nm(src) + ', ' + ps.map(nm).join(', ') + ')', 'hình chiếu'); extra.push('doan ' + nm(src) + nm(n)); marks.push('vuong ' + src + n + ps[0]); }
          else { const pl = planeLine(ps); add(n, [src].concat(ps), pl.line + '\n' + n + ' = chan(' + nm(src) + ', ' + pl.id + ')', 'hình chiếu lên mặt phẳng'); extra.push('doan ' + nm(src) + nm(n)); }
          hit = true;
        });
      }
      // kẻ AH ⊥ SC (H ∈ SC) / kẻ AH vuông góc với (SBC)
      const r5 = re('kẻ\\s+(PN)(PN)\\s*(?:⊥|vuông góc với)\\s*(?:đường thẳng\\s+|mặt phẳng\\s+)?(\\(\\s*(?:PN){3,4}\\s*\\)|(?:PN){2})', 'g');
      while ((q = r5.exec(snt))) {
        const src = q[1], n = q[2], ps = pairOf(q[3]);
        if (ps.length === 2) { add(n, [src].concat(ps), n + ' = chan(' + nm(src) + ', ' + ps.map(nm).join(', ') + ')', 'đường vuông góc'); marks.push('vuong ' + src + n + ps[0]); }
        else { const pl = planeLine(ps); add(n, [src].concat(ps), pl.line + '\n' + n + ' = chan(' + nm(src) + ', ' + pl.id + ')', 'đường vuông góc với mặt phẳng'); }
        extra.push('doan ' + nm(src) + nm(n));
        hit = true;
      }
      // tỉ số của điểm n trên đoạn sg: dạng chữ (SM = 2MC, SM/SC = 2/3 …) hoặc so với độ dài một cạnh của đáy ("E thuộc AD sao cho ED = BC")
      const tiSo2 = (n, sg, cond) => {
        const t = tiSo(n, sg, cond); if (t !== null) return t;
        const w2 = re('^\\s*(PN)(PN)\\s*=\\s*(PN)(PN)\\s*$').exec(cond);
        const ln = (x, y) => Math.hypot(...P[x].map((v, i2) => v - P[y][i2]));
        if (w2 && [w2[1], w2[2]].includes(n) && P[w2[3]] && P[w2[4]] && P[sg[0]] && P[sg[1]]) {
          const o = w2[1] === n ? w2[2] : w2[1];
          if (sg.includes(o)) { const r0 = ln(w2[3], w2[4]) / ln(sg[0], sg[1]), tt = o === sg[0] ? r0 : 1 - r0; if (tt > 0.02 && tt < 0.98) return tt; }
        }
        return null;
      };
      // điểm trên cạnh, chia theo tỉ số: M thuộc SC sao cho SM = 2MC / SM = (1)/(3)SC
      const r6 = re('(PN)\\s+(?:là\\s+)?(?:một\\s+)?(?:điểm\\s+)?(?:thuộc|nằm trên|trên|∈)\\s+(?:cạnh\\s+|đoạn\\s+(?:thẳng\\s+)?|đường thẳng\\s+)?((?:PN){2})(?:\\s*\\([^)]*\\))?(?:\\s+(?:sao cho|với)\\s+([^,;.]+))?', 'g');
      while ((q = r6.exec(snt))) {
        const n = q[1], sg = pairOf(q[2]); if (sg.length !== 2 || made.has(n) || cons.some((c) => c.name === n)) continue;
        let k = 0.4, ok = !q[3];
        if (q[3]) { const t = tiSo2(n, sg, q[3]); if (t !== null) { k = t; ok = true; } }
        add(n, sg, n + ' = chia(' + nm(sg[0]) + ', ' + nm(sg[1]) + ', ' + fx(k) + ')', 'điểm trên cạnh');
        if (!ok) notes.push('điểm ' + n + ' trên ' + sg.join('') + ': chưa rõ vị trí, đặt tạm');
        hit = true;
      }
      // qua M kẻ đường thẳng song song với AB cắt XY tại N
      const r9 = re('(?:qua|từ)\\s+(?:điểm\\s+)?(PN)\\s+(?:kẻ|vẽ|dựng)\\s+(?:đường thẳng\\s+)?(?:song song với)\\s+(?:đường thẳng\\s+)?((?:PN){2})\\s*,?\\s*(?:và\\s+)?cắt\\s+(?:cạnh\\s+|đoạn\\s+|đường thẳng\\s+)?((?:PN){2})\\s+(?:tại|ở)\\s+(?:điểm\\s+)?(PN)(?![A-Za-z])', 'g');
      while ((q = r9.exec(snt))) {
        const M0 = q[1], ab = pairOf(q[2]), xy = pairOf(q[3]), n = q[4], h = 'Z' + (++hidSp);
        if (ab.length === 2 && xy.length === 2) { add(n, [M0].concat(ab, xy), h + ' = tinhtien(' + nm(M0) + ', ' + nm(ab[0]) + ', ' + nm(ab[1]) + ')\nan ' + h + '\n' + n + ' = giao(' + nm(M0) + ', ' + h + ', ' + nm(xy[0]) + ', ' + nm(xy[1]) + ')', 'đường song song', ['doan ' + nm(M0) + nm(n)]); hit = true; }
      }
      // E đối xứng với A qua B · điểm đối xứng của A qua B
      const r10 = re('(?:(PN)\\s+(?:là\\s+)?(?:điểm\\s+)?)?đối xứng\\s+(?:với|của)\\s+(?:điểm\\s+)?(PN)\\s+qua\\s+(?:điểm\\s+)?(PN)(?![A-Za-z])', 'g');
      while ((q = r10.exec(snt))) { const n = q[1]; if (!n) continue; add(n, [q[2], q[3]], n + ' = chia(' + nm(q[2]) + ', ' + nm(q[3]) + ', 2)', 'điểm đối xứng', ['doan ' + nm(q[2]) + nm(n)]); hit = true; }
      // trên tia đối của tia BA lấy điểm E sao cho BE = BA (= k·BA)
      const r11 = re('tia đối\\s+(?:của\\s+)?(?:tia\\s+)?(PN)(PN)\\s*,?\\s*(?:lấy|xác định)\\s+(?:một\\s+)?(?:điểm\\s+)?(PN)\\s+sao cho\\s+(PN)(PN)\\s*=\\s*([\\d./()]*)\\s*(PN)(PN)', 'g');
      while ((q = r11.exec(snt))) { const X = q[1], Y = q[2], n = q[3]; if (q[4] !== X || q[5] !== n) continue; const kk = q[6] ? lenVal(q[6].replace(/\(|\)/g, '')) : 1; const k = kk || 1; add(n, [X, Y], n + ' = chia(' + nm(X) + ', ' + nm(Y) + ', ' + fx(-k) + ')', 'tia đối', ['doan ' + nm(X) + nm(n)]); hit = true; }
      // E là điểm sao cho B là trung điểm của AE
      const r12 = re('(PN)\\s+là\\s+điểm\\s+sao cho\\s+(PN)\\s+là\\s+trung điểm\\s+(?:của\\s+)?(?:đoạn\\s+(?:thẳng\\s+)?)?((?:PN){2})', 'g');
      while ((q = r12.exec(snt))) { const n = q[1], mid = q[2], sg = pairOf(q[3]); if (sg.length !== 2 || !sg.includes(n)) continue; const X = sg.find((c) => c !== n); add(n, [X, mid], n + ' = chia(' + nm(X) + ', ' + nm(mid) + ', 2)', 'điểm đối xứng', ['doan ' + nm(X) + nm(n)]); hit = true; }
      // mặt phẳng (α) đi qua M ∈ SA … song song với (ABCD), cắt SB, SC, SD tại N, P, Q → N, P, Q cùng tỉ số với M (thiết diện song song đáy)
      const r8 = re('song song với\\s+(?:mặt phẳng\\s+)?\\(\\s*(?:PN){3,4}\\s*\\)[^.;]*?cắt\\s+(?:các\\s+)?(?:cạnh\\s+)?((?:PN){2}(?:\\s*(?:,|và)\\s*(?:PN){2})*)\\s+(?:lần lượt\\s+)?(?:tại|ở)\\s+(?:các\\s+)?(?:điểm\\s+)?((?:PN)(?:\\s*(?:,|và)\\s*PN)*)');
      if ((q = r8.exec(snt))) {
        const sgs = listPairs(q[1]).map(pairOf), ns = listNames(q[2]);
        const th = re('(?:đi qua|qua)\\s+(?:điểm\\s+)?(PN)').exec(snt.slice(0, q.index));
        let k = null; const cc = th && cons.find((c) => c.name === th[1]);
        if (cc) { const mk = /chia\(\s*[^,]+,\s*[^,]+,\s*(-?[\d.]+)\)/.exec(cc.line); if (mk) { k = +mk[1]; const e0 = cc.need; k = { k, apex: e0[0] }; } }
        const ap = k && k.apex, kk = k ? k.k : 0.5;
        ns.forEach((n, i) => {
          const sg = sgs[i]; if (!sg || sg.length !== 2 || made.has(n) || cons.some((c) => c.name === n)) return;
          const a0 = ap && sg.includes(ap) ? ap : sg[0], b0 = sg.find((x) => x !== a0) || sg[1];
          add(n, sg, n + ' = chia(' + nm(a0) + ', ' + nm(b0) + ', ' + fx(kk) + ')', 'thiết diện song song đáy');
        });
        if (!k) notes.push('mặt phẳng song song đáy: tỉ số chưa rõ, đặt tạm 1/2');
        hit = true;
      }
      // lấy các điểm M, N, P lần lượt thuộc các cạnh SA, SB, SC sao cho … → trên các cạnh SA, SB, SC lần lượt lấy các điểm M, N, P sao cho …
      { const r7b = re('(?:lấy|chọn)\\s+(?:các\\s+)?(?:điểm\\s+)?((?:PN)(?:\\s*(?:,|và)\\s*PN)*)\\s+(?:lần lượt\\s+)?(?:thuộc|nằm trên|trên)\\s+(?:các\\s+)?(?:cạnh\\s+)?((?:PN){2}(?:\\s*(?:,|và)\\s*(?:PN){2})*)(?:\\s+sao cho\\s+(.+))?');
        const w = r7b.exec(snt); if (w) snt = 'trên các cạnh ' + w[2] + ' lần lượt lấy các điểm ' + w[1] + (w[3] ? ' sao cho ' + w[3] : ''); }
      // trên các cạnh SA, SB, SC lần lượt lấy các điểm M, N, P sao cho SM = 2MA, SN = 2NB, SP = 2PC
      const r7 = re('(?:trên|thuộc)\\s+(?:các\\s+)?(?:cạnh\\s+|đoạn\\s+(?:thẳng\\s+)?)?((?:PN){2}(?:\\s*(?:,|và)\\s*(?:PN){2})*)\\s+(?:lần lượt\\s+)?(?:lấy|chọn|xác định)\\s+(?:các\\s+)?(?:điểm\\s+)?((?:PN)(?:\\s*(?:,|và)\\s*PN)*)(?:\\s+sao cho\\s+(.+))?', 'g');
      while ((q = r7.exec(snt))) {
        const sgs = listPairs(q[1]).map(pairOf), ns = listNames(q[2]);
        const conds = q[3] ? q[3].split(re('\\s*(?:,|và)\\s*(?=(?:PN)(?:PN)\\s*=)')).map((x) => x.trim()) : [];
        ns.forEach((n, i) => {
          const sg = sgs[i]; if (!sg || sg.length !== 2 || made.has(n) || cons.some((c) => c.name === n)) return;
          const cd = conds.find((x) => namesIn(x.split('=')[0]).includes(n) && namesIn(x.split('=')[0]).some((c) => c === sg[0] || c === sg[1])) || conds[i];
          const t = cd ? tiSo2(n, sg, cd) : null;
          add(n, sg, n + ' = chia(' + nm(sg[0]) + ', ' + nm(sg[1]) + ', ' + fx(t === null ? 0.4 : t) + ')', 'điểm trên cạnh');
          if (t === null) notes.push('điểm ' + n + ' trên ' + sg.join('') + ': chưa rõ vị trí, đặt tạm');
        });
        hit = true;
      }
      if (hit) used.add(si);
    });
    // dựng theo thứ tự phụ thuộc (điểm dùng điểm chưa có thì dựng sau)
    let guard = 0;
    while (cons.length && guard++ < 50) {
      const i = cons.findIndex((c) => c.need.every((n) => made.has(n)));
      if (i < 0) break;
      const c = cons.splice(i, 1)[0];
      lines.push(c.line); made.add(c.name);
    }
    cons.forEach((c) => unknown.push('không dựng được điểm ' + c.name + ' (' + c.src + '): thiếu điểm ' + c.need.filter((n) => !made.has(n)).join(', ')));
    // các đoạn, mặt được nhắc tới trong đề, lời giải: SC, MN, (AMN)…
    const segs = new Set(extra);
    const known = (n) => made.has(n);
    // cạnh của khối (đã vẽ): không vẽ lại
    const edges = new Set();
    const edge = (p, q) => edges.add([p, q].sort().join('|'));
    const cyc = (ns) => ns.forEach((n, i) => edge(n, ns[(i + 1) % ns.length]));
    if (kind === 'chop') { cyc(base); base.forEach((n) => edge(apex, n)); }
    if (kind === 'langtru') { cyc(base); cyc(top); base.forEach((n, i) => edge(n, top[i])); }
    if (kind === 'tudien') base.forEach((p, i) => base.slice(i + 1).forEach((q) => edge(p, q)));
    const isEdge = (p, q) => edges.has([p, q].sort().join('|'));
    (t.match(re('\\((?:PN){3,4}\\)', 'g')) || []).forEach((pl) => { const ns = namesIn(pl); if (ns.every(known) && !(ns.length === base.length && ns.every((n) => baseSet.has(n)))) segs.add('dagiac ' + ns.map(nm).join('')); });
    (t.match(re('(?<![A-Za-zÀ-ỹ.(])(?:PN){2}(?![A-Za-zÀ-ỹ(])', 'g')) || []).forEach((sg) => { const ns = namesIn(sg); if (ns.length === 2 && ns.every(known) && ns[0] !== ns[1] && !isEdge(ns[0], ns[1])) segs.add('doan ' + ns.map(nm).join('')); });
    segs.forEach((s) => lines.push(s));
    marks.forEach((s) => { const gs = s.slice(6).trim().split(/\s+/).map(namesIn).filter((g) => g.length === 3 && g.every(known)); if (gs.length) lines.push('vuong ' + gs.map((g) => g.map(nm).join('')).join(' ')); });
    const aux = [...made].filter((n) => !base.includes(n) && !top.includes(n) && n !== apex);
    if (aux.length) lines.push('diem ' + aux.map(nm).join(' '));
    [...made].filter((n) => /'/.test(n)).forEach((n) => lines.push('nhan ' + nm(n) + ' = ' + n));
    // tên có chỉ số trong đề (G_1, G_2): nhãn viết chỉ số dưới
    [...made].filter((n) => /^[A-Z]\d$/.test(n)).forEach((n) => lines.push('nhan ' + n + ' = ' + n[0] + '_{' + n[1] + '}'));
    // câu có vẻ là dựng hình nhưng chưa hiểu
    sentences.forEach((snt, si) => {
      if (used.has(si)) return;
      if (/(chứng minh|tính|tìm|xác định|hỏi|so sánh|giải thích)/i.test(snt)) return;
      // câu suy luận của lời giải (vì … nên, suy ra, do đó, bước 2: …) chỉ nêu kết quả, không dựng thêm gì
      if (/(?:^|[\s("“])(?:vì|diện tích|thể tích|ta có|khi đó|do đó|suy ra|nên|vậy|bước\s*\d|⇒|⟹|theo (?:tính chất|định lí|định lý))(?![a-zà-ỹ])/i.test(snt) && !/(?:kẻ|dựng|lấy điểm|sao cho)\s/i.test(snt)) return;
      if (re('(PN)\\s+(?:là|thuộc)\\s+|kẻ\\s+|sao cho|lấy điểm|dựng\\s+').test(snt) && !/(?:hình|khối)\s+(?:chóp|lăng trụ|hộp|lập phương|tứ diện|nón|trụ|cầu)(?![a-zà-ỹ])|chóp\s+[A-Z]\s*\.|lăng trụ|lập phương|tứ diện|mặt cầu/i.test(snt)) unknown.push(snt.trim());
    });
    const tpl = kind === 'chop' ? (base.length === 3 ? 'k_chop3sa' : 'k_chop4sa') : kind === 'tudien' ? 'k_tudien' : solidKind === 'lapphuong' ? 'k_lapphuong' : solidKind ? 'k_hop' : base.length === 3 ? 'k_langtru3' : 'k_hop';
    return { kind: tpl, script: lines.join('\n'), notes, unknown };
  }

  // ======================= HÌNH PHẲNG (src/plane.js) =======================
  // Nhận: tam giác (thường, nhọn, tù, vuông, cân, vuông cân, đều; cạnh, góc cho trước), tứ giác (vuông, chữ nhật, bình hành,
  // thoi, thang, thang vuông, thang cân, tứ giác thường; nội tiếp đường tròn), đường tròn (tâm, bán kính, đường kính, điểm
  // trên đường tròn, dây, tiếp tuyến), điểm cho bằng toạ độ trong mặt phẳng Oxy. Điểm phụ: trung điểm, đối xứng, giao điểm,
  // trọng tâm, trực tâm, tâm đường tròn ngoại / nội tiếp, đường cao, trung tuyến, phân giác, hình chiếu, điểm trên cạnh theo
  // tỉ số, đỉnh thứ tư của hình bình hành, đường thẳng qua một điểm song song / vuông góc với một đường. Cách đặt đỉnh theo các
  // mẫu hình phẳng của phần mềm: tam giác ABC có A ở trên; tứ giác ABCD có A trên trái, B trên phải, C dưới phải, D dưới trái.
  const r2 = (v) => String(Math.round(v * 1000) / 1000);
  const lab = (v) => String(Math.round(v * 100) / 100).replace('.', '{,}');
  function numEval(x) {
    const e = String(x).replace(/\s+/g, '').replace(/(\d),(\d)/g, '$1.$2').replace(/−/g, '-');
    if (!/^[-+]?[\d.()/*+\-√]+$/.test(e)) return null;
    const v = lenVal(e.replace(/^[-+]/, ''));
    return v == null ? (/^[-+]?0+(\.0+)?$/.test(e) ? 0 : null) : (e[0] === '-' ? -v : v);
  }
  // "3 cm", "1,5", "2a", "a√3", "2R" → { v, tex } (R tính theo bán kính rr)
  function lenOf(x, rr) {
    let s = String(x).trim().replace(/\s*(cm|mm|dm|km|m)\s*$/, '').replace(/(\d),(\d)/g, '$1.$2').replace(/\s+/g, '');
    const unit = /\d\s*cm\s*$/.test(String(x).trim()) ? 'cm' : '';
    if (/^\d+(\.\d+)?$/.test(s)) return +s > 0 ? { v: +s, tex: lab(+s) + (unit ? '\\,\\text{cm}' : '') } : null;
    const rel = /R/.test(s);
    if (rel) s = s.replace(/R/g, 'a');
    const v = lenVal(s);
    if (v == null) return null;
    const tex = s.replace(/\*/g, '').replace(/√\(([^()]*)\)/g, '\\sqrt{$1}').replace(/√(\d+)/g, '\\sqrt{$1}').replace(/\(([^()]*)\)\/\(([^()]*)\)/g, '\\frac{$1}{$2}');
    return { v: rel ? v * rr : v, tex: rel ? tex.replace(/a/g, 'R') : tex };
  }

  // ---------- Bảng từ ngữ chỉ vị trí (đặt điểm đề không cho cách dựng) ----------
  // Mỗi dòng: mẫu câu tiếng Việt nói về điểm @ → phép dựng cho hình cân đối. Dò theo thứ tự; điểm tham chiếu phải đã có.
  // Cùng nội dung với bảng "Từ ngữ chỉ vị trí" trong lời nhắc cho AI (src/loi-nhac-ai.js).
  const KHONG_CHU = "(?![A-Za-z'\\d])";
  const VI_TRI = [
    // OB ∥ O'C (B thuộc (O), C thuộc (O')): bán kính song song; cùng phía (cùng chiều) hoặc ngược chiều theo đề
    { rx: '(?<![A-Za-z])(PN)(PN)\\s*∥\\s*(PN)@(?![A-Za-z])',
      mk: (q, c) => { const k = c.c2 && c.c2[q[3]] && c.c2[q[1]] ? c.c2[q[3]][2] / c.c2[q[1]][2] : null; return k && c.co(q[1], q[2], q[3]) && { kb: 'tohop(1, ' + q[3] + ', ' + (c.cungChieu ? '' : '-') + k.toFixed(4) + ', ' + q[2] + ', ' + (c.cungChieu ? '-' : '') + k.toFixed(4) + ', ' + q[1] + ')', cach: 'bán kính ' + q[3] + c.n + ' song song ' + q[1] + q[2], chac: true, more: ['doan ' + q[3] + c.n, 'doan ' + q[1] + q[2]] }; } },
    // hai tiếp tuyến PA, PB (của đường tròn tâm O): P là giao hai tiếp tuyến, nằm ngoài đường tròn (vị trí tuỳ ý, không phải đặt tạm)
    { rx: 'tiếp tuyến\\s+(?:@(PN)|(PN)@)\\s+và\\s+(?:@(PN)|(PN)@)(?![A-Za-z])',
      mk: (q, c) => c.co('O') && { kb: 'tron(O, r*2.3, 40)', cach: 'giao điểm hai tiếp tuyến, nằm ngoài đường tròn', chac: true, more: [] } },
    // điểm cách tâm một khoảng cho trước: "AO = 5 cm" (O là tâm đường tròn đã có) → A nằm ngoài đường tròn, cách O đúng khoảng đó
    { rx: '(?<![A-Za-z])(?:@(O\'?)|(O\'?)@)\\s*=\\s*(\\d+(?:[.,]\\d+)?)(?:\\s*cm)?(?![A-Za-z\\d])',
      mk: (q, c) => { const O = q[1] || q[2]; return c.co(O) && { kb: 'tron(' + O + ', ' + q[3].replace(',', '.') + ', ' + (20 + 40 * (c.k % 3)) + ')', cach: 'cách tâm ' + O + ' đúng ' + q[3] + ' cm', chac: true, more: [] }; } },
    // AH ⊥ BC, AH vuông góc với Oy (H là chân)
    { rx: '(?<![A-Za-z])(PN)@\\s*(?:⊥|vuông góc(?:\\s+với)?)\\s*(?:đường thẳng\\s+|cạnh\\s+|tia\\s+)?((?:PN){2})(?![A-Za-z])',
      mk: (q, c) => { const [U, V] = namesIn(q[2]); return c.co(q[1], U, V) && { kb: 'chan(' + q[1] + ', ' + U + ', ' + V + ')', cach: 'chân đường vuông góc kẻ từ ' + q[1] + ' xuống ' + c.hien(U + V), more: ['doan ' + q[1] + c.n + ' ' + U + c.n, 'vuong ' + q[1] + c.n + U] }; } },
    // trên tia đối của tia XY lấy @ / @ thuộc tia đối của tia XY
    { rx: 'tia đối\\s+(?:của\\s+)?(?:tia\\s+)?((?:PN){2})\\s*,?\\s*(?:lấy\\s+)?(?:một\\s+)?(?:điểm\\s+)?@' + KHONG_CHU, mk: (q, c) => doiTia(q[1], c) },
    { rx: '(?<![A-Za-z])@\\s*(?:∈|thuộc|nằm trên|trên)\\s+tia đối\\s+(?:của\\s+)?(?:tia\\s+)?((?:PN){2})', mk: (q, c) => doiTia(q[1], c) },
    // trên tia phân giác của góc XOY
    { rx: '(?<![A-Za-z])@\\s*(?:∈|thuộc|nằm trên|trên)\\s+tia phân giác\\s+(?:của\\s+)?góc\\s+((?:PN){3})',
      mk: (q, c) => { const [X, O, Y] = namesIn(q[1]); return c.co(X, O, Y) && { kb: 'phangiacgoc(' + X + ', ' + O + ', ' + Y + ')', cach: 'trên tia phân giác của góc ' + c.hien(X + O + Y), more: ['doan ' + O + c.n] }; } },
    // @ nằm giữa X và Y
    { rx: '(?<![A-Za-z])@\\s+nằm giữa\\s+(?:hai\\s+điểm\\s+)?(PN)\\s+và\\s+(PN)', mk: (q, c) => c.co(q[1], q[2]) && { kb: 'chia(' + q[1] + ', ' + q[2] + ', 0.4)', cach: 'nằm giữa ' + q[1] + ' và ' + q[2], seg: [q[1], q[2]] } },
    // trên phần kéo dài của XY / XY kéo dài (về phía Y)
    { rx: '(?<![A-Za-z])@\\s*(?:∈|thuộc|nằm trên|trên)\\s+(?:phần\\s+)?(?:kéo dài\\s+(?:của\\s+)?(?:cạnh\\s+|đoạn\\s+)?((?:PN){2})|(?:cạnh\\s+|đoạn\\s+)?((?:PN){2})\\s+kéo dài)',
      mk: (q, c) => { const [X, Y] = namesIn(q[1] || q[2]); return c.co(X, Y) && { kb: 'chia(' + X + ', ' + Y + ', 1.4)', cach: 'trên phần kéo dài của ' + c.hien(X + Y), more: ['doan ' + Y + c.n] }; } },
    // @ thuộc / trên (cạnh | đoạn | tia | đường thẳng) XY; trên cạnh XY lấy @
    { rx: '(?<![A-Za-z])@\\s*(?:∈|thuộc|nằm trên|trên|là điểm (?:thuộc|trên))\\s+(?:(tia)\\s+|cạnh\\s+|đoạn thẳng\\s+|đoạn\\s+|đường thẳng\\s+)?((?:PN){2})(?![A-Za-z])', mk: (q, c) => trenDuong(q[2], !!q[1], c) },
    { rx: 'trên\\s+(?:(tia)\\s+|cạnh\\s+|đoạn thẳng\\s+|đoạn\\s+|đường thẳng\\s+)((?:PN){2})\\s*,?\\s*lấy\\s+(?:một\\s+)?(?:điểm\\s+)?@' + KHONG_CHU, mk: (q, c) => trenDuong(q[2], !!q[1], c) },
    // @ nằm trong góc XOY (miền trong của góc)
    { rx: '(?<![A-Za-z])@\\s+(?:là\\s+(?:một\\s+)?điểm\\s+)?(?:bất k[ìỳ]\\s+)?(?:nằm\\s+)?(?:ở\\s+)?(?:bên\\s+|phía\\s+)?(?:trong|thuộc)\\s+(?:miền trong\\s+(?:của\\s+)?)?góc\\s+((?:PN){3})',
      mk: (q, c) => { const [X, O, Y] = namesIn(q[1]); return c.co(X, O, Y) && { kb: 'phangiacgoc(' + X + ', ' + O + ', ' + Y + ')', cach: 'trong góc ' + c.hien(X + O + Y) }; } },
    // @ nằm trong / ngoài tam giác (tứ giác) ABC
    { rx: '(?<![A-Za-z])@\\s+(?:là\\s+(?:một\\s+)?điểm\\s+)?(?:bất k[ìỳ]\\s+)?(?:nằm\\s+)?(?:ở\\s+)?(?:bên\\s+|phía\\s+|miền\\s+)?(trong|ngoài)\\s+(?:của\\s+)?(?:tam giác|tứ giác|hình\\s+\\S+(?:\\s+\\S+)?)\\s+([A-Z]{3,4})(?![A-Za-z])',
      mk: (q, c) => { const v = q[2].split(''); if (!c.co(...v)) return null; const w = q[1] === 'trong' ? (v.length === 3 ? [0.45, 0.3, 0.25] : [0.3, 0.25, 0.2, 0.25]) : (v.length === 3 ? [-0.35, 0.7, 0.65] : [-0.3, 0.45, 0.4, 0.45]); return { kb: 'tohop(' + v.map((x, i) => w[i] + ', ' + x).join(', ') + ')', cach: q[1] + ' ' + (v.length === 3 ? 'tam giác ' : 'tứ giác ') + q[2] }; } },
    // @ và Z (Z và @) nằm khác phía / cùng phía đối với (đường thẳng) XY
    { rx: '(?<![A-Za-z])@\\s+và\\s+(PN)\\s+(?:nằm\\s+)?(?:ở\\s+)?(khác|cùng)\\s+phía\\s+(?:đối\\s+)?(?:với|so với)\\s+(?:đường thẳng\\s+|cạnh\\s+)?((?:PN){2})', mk: (q, c) => phia(q[1], q[2], q[3], c) },
    { rx: '(?<![A-Za-z])(PN)\\s+và\\s+@\\s+(?:nằm\\s+)?(?:ở\\s+)?(khác|cùng)\\s+phía\\s+(?:đối\\s+)?(?:với|so với)\\s+(?:đường thẳng\\s+|cạnh\\s+)?((?:PN){2})', mk: (q, c) => phia(q[1], q[2], q[3], c) },
    // trên nửa mặt phẳng bờ XY (không) chứa Z … lấy @
    { rx: 'nửa mặt phẳng\\s+bờ\\s+(?:là\\s+)?(?:đường thẳng\\s+)?((?:PN){2})\\s+(không\\s+)?chứa\\s+(?:điểm\\s+)?(PN)[^.;]*?(?<![A-Za-z])@' + KHONG_CHU, mk: (q, c) => phia(q[3], q[2] ? 'khác' : 'cùng', q[1], c) },
  ];
  const doiTia = (xy, c) => { const [X, Y] = namesIn(xy); return c.co(X, Y) && { kb: 'chia(' + X + ', ' + Y + ', -0.6)', cach: 'trên tia đối của tia ' + c.hien(X + Y), more: ['doan ' + X + c.n] }; };
  const trenDuong = (xy, ray, c) => { const [U, V] = namesIn(xy); if (!c.co(U, V)) return null; const tia = ray || c.lcLabel[V]; return { kb: 'chia(' + U + ', ' + V + ', ' + (tia ? 0.6 : 0.4 + 0.2 * (c.k % 2)) + ')', cach: (tia ? 'trên tia ' : 'trên ') + c.hien(U + V), seg: [U, V] }; };
  const phia = (Z, kieu, xy, c) => { const [X, Y] = namesIn(xy); if (!c.co(Z, X, Y)) return null; const w = kieu === 'khác' ? [-0.5, 0.75, 0.75] : [0.5, 0.2, 0.3]; return { kb: 'tohop(' + w[0] + ', ' + Z + ', ' + w[1] + ', ' + X + ', ' + w[2] + ', ' + Y + ')', cach: kieu + ' phía với ' + Z + ' đối với ' + c.hien(X + Y) }; };

  // hình phẳng từ đề. Bộ đọc cũ được giữ khi nó trọn vẹn; khi nó còn chỗ chưa hiểu, đặt tạm, sai điều kiện — hoặc đề về
  // đường tròn, hình chiếu — thì dùng bộ đọc từng ý (de-y.js) nếu bộ này hiểu mọi ý và mọi điều kiện đo đều đạt
  function plane(text) {
    const r = docPhang(text);
    const G = typeof window !== 'undefined' ? window : globalThis;
    const DY = G.DeY || (typeof require === 'function' && typeof module !== 'undefined' ? require('./de-y.js') : null);
    if (!DY || !G.Plane) return r;
    const t = norm(text), lech = r && r.script && !r.y ? DY.lechDe(t, r.script) : [];
    const tron = !r || !r.script || lech.length || (r.unknown || []).length || (r.chuaHieu || []).length || (r.tam || []).length;
    if (tron || /đường tròn|hình chiếu/.test(t)) {
      let d = { dat: false };
      try { d = DY.doc(t); } catch (e) { /* bộ đọc từng ý lỗi thì giữ kết quả bộ cũ */ }
      if (d.dat) return { kind: 'duongtron', script: d.script, notes: ['đã kiểm ' + d.kiem.split('\n').length + ' điều kiện của đề trên hình'], unknown: [], chuaHieu: [], thieu: [], diem: [], tam: [], y: d.y };
    }
    if (lech.length) { const w = 'hình chưa đúng: ' + lech.join(', '); r.unknown = (r.unknown || []).concat(w); r.chuaHieu = (r.chuaHieu || []).concat(w); }
    return r;
  }
  function docPhang(text) {
    let t = norm(text);
    // bài toán thực tế: "hai trạm A và B cách nhau 24 km cùng xác định vị trí máy bay T; góc giữa hướng AB và AT là 46°…" → tam giác ABT
    t = t.replace(re('hai\\s+(?:[a-zà-ỹ]+\\s+){1,3}?(PN)\\s+và\\s+(PN)\\s+cách nhau\\s+(\\d+(?:[.,]\\d+)?)\\s*([a-z]{1,3})?[^.]*?(?:một|vị trí)\\s+(?:[a-zà-ỹ]+\\s+){0,3}?(PN)\\s*\\.', 'g'), (m0, a1, b1, d1, u1, c1) => 'cho tam giác ' + a1 + b1 + c1 + ' có ' + a1 + b1 + ' = ' + d1 + ' ' + (u1 || '') + ' .')
      .replace(re('góc giữa hướng\\s+(PN)(PN)\\s+và\\s+\\1(PN)\\s+là\\s+', 'g'), 'góc $2$1$3 = ');
    // tàu B cách tàu A một khoảng d theo hướng N45°E, B đi về hướng đông (vận tốc v1), A đi để gặp B tại C (vận tốc v2): tam giác ABC
    {
      const mt = re('tàu\\s+(PN)\\s+ban đầu\\s+cách\\s+tàu\\s+(PN)\\s+một khoảng\\s+(\\d+(?:[.,]\\d+)?)(?:\\s*√\\(\\s*(\\d+)\\s*\\))?[^.]*?hướng\\s+([NS])\\s*(\\d+(?:[.,]\\d+)?)°\\s*([EW])').exec(t);
      const mv = /về hướng đông[^.]*?vận tốc\s+(\d+(?:[.,]\d+)?)/.exec(t), mw = /(?:tàu\s+[A-Z]\s+)chuyển động thẳng đều với vận tốc\s+(\d+(?:[.,]\d+)?)[^.]*?gặp\s+tàu\s+[A-Z]\s+tại\s+(?:điểm\s+)?([A-Z])/.exec(t);
      if (mt && mv && mw) {
        const [Bn, An] = [mt[1], mt[2]], Cn = mw[2], num = (x) => parseFloat(String(x).replace(',', '.'));
        const d = num(mt[3]) * (mt[4] ? Math.sqrt(num(mt[4])) : 1), th = num(mt[6]) * Math.PI / 180, v1 = num(mv[1]), v2 = num(mw[1]);
        const bx = d * Math.sin(th) * (mt[7] === 'W' ? -1 : 1), by = d * Math.cos(th) * (mt[5] === 'S' ? -1 : 1);
        // (bx + v1 t)² + by² = (v2 t)²  → (v1² − v2²) t² + 2 bx v1 t + bx² + by² = 0
        const qa = v1 * v1 - v2 * v2, qb = 2 * bx * v1, qc = bx * bx + by * by; let tt = null;
        const ds = qb * qb - 4 * qa * qc;
        if (Math.abs(qa) > 1e-9 && ds >= 0) { const r1 = (-qb + Math.sqrt(ds)) / (2 * qa), r2 = (-qb - Math.sqrt(ds)) / (2 * qa); tt = [r1, r2].filter((x) => x > 0).sort((x, y) => x - y)[0] || null; }
        if (tt) {
          const k = 6 / Math.max(d, v2 * tt), f = (x) => Math.round(x * 1000) / 1000, cx = bx + v1 * tt;
          const L = [An + ' = (0, 0)', Bn + ' = (' + f(bx * k) + ', ' + f(by * k) + ')', Cn + ' = (' + f(cx * k) + ', ' + f(by * k) + ')', 'dagiac ' + An + Bn + Cn, 'ghi ' + An + Bn + ' = ' + f(d) + '\\,\\text{km}', 'ghi ' + Bn + Cn + ' = ' + f(v1 * tt) + '\\,\\text{km}', 'ghi ' + An + Cn + ' = ' + f(v2 * tt) + '\\,\\text{km}'];
          return { kind: 'tamgiac', script: L.join('\n'), notes: ['tàu ' + Bn + ' đi về hướng đông, tàu ' + An + ' đuổi theo gặp ở ' + Cn + ' (giải phương trình gặp nhau)'], unknown: [], chuaHieu: [], thieu: [], diem: [An, Bn, Cn], tam: [] };
        }
      }
    }
    // tứ giác ABCD biết ba cạnh AB, BC, CD và hai góc ABC, BCD (mảnh đất, hình thang…): dựng bằng toạ độ
    {
      const mq = re('tứ giác(?:\\s+lồi)?\\s+(PN)(PN)(PN)(PN)(?![A-Za-z\'])').exec(t);
      if (mq && [mq[1], mq[2], mq[3], mq[4]].every((x) => x.length === 1)) {
        const [A0, B0, C0, D0] = [mq[1], mq[2], mq[3], mq[4]], len0 = {};
        const rch = /(?<![A-Za-z])((?:[A-Z]{2}\s*=\s*)+)(\d+(?:[.,]\d+)?)(?!\s*°|\d)\s*(m|cm|km|dm|mm)?/g; let mm, don = '';
        while ((mm = rch.exec(t))) { (mm[1].match(/[A-Z]{2}/g) || []).forEach((nm) => { len0[nm] = parseFloat(mm[2].replace(',', '.')); len0[nm[1] + nm[0]] = len0[nm]; }); if (mm[3]) don = mm[3]; }
        const gc = (X, Y, Z) => { const m = new RegExp('góc\\s+' + X + Y + Z + '\\s*=\\s*(\\d+(?:[.,]\\d+)?)\\s*°').exec(t) || new RegExp('góc\\s+' + Z + Y + X + '\\s*=\\s*(\\d+(?:[.,]\\d+)?)\\s*°').exec(t); return m ? parseFloat(m[1].replace(',', '.')) : null; };
        const ab = len0[A0 + B0], bc = len0[B0 + C0], cd = len0[C0 + D0], gB = gc(A0, B0, C0), gC = gc(B0, C0, D0);
        if (ab && bc && cd && gB && gC && gB < 180 && gC < 180) {
          const k = 6 / Math.max(ab, bc, cd), f = (x) => Math.round(x * 1000) / 1000, rad = Math.PI / 180;
          const Cx = bc * k, Ax = ab * k * Math.cos(gB * rad), Ay = ab * k * Math.sin(gB * rad), Dx = Cx + cd * k * Math.cos((180 - gC) * rad), Dy = cd * k * Math.sin((180 - gC) * rad);
          const u = don ? '\\,\\text{' + don + '}' : '';
          const L = [B0 + ' = (0, 0)', C0 + ' = (' + f(Cx) + ', 0)', A0 + ' = (' + f(Ax) + ', ' + f(Ay) + ')', D0 + ' = (' + f(Dx) + ', ' + f(Dy) + ')', 'dagiac ' + A0 + B0 + C0 + D0];
          if (Math.abs(gB - 90) < 1e-6) L.push('vuong ' + A0 + B0 + C0); else L.push('goc ' + A0 + B0 + C0 + ' = ' + gB + '^{\\circ}');
          if (Math.abs(gC - 90) < 1e-6) L.push('vuong ' + B0 + C0 + D0); else L.push('goc ' + B0 + C0 + D0 + ' = ' + gC + '^{\\circ}');
          L.push('ghi ' + A0 + B0 + ' = ' + ab + u, 'ghi ' + B0 + C0 + ' = ' + bc + u, 'ghi ' + C0 + D0 + ' = ' + cd + u);
          return { kind: 'tugiac', script: L.join('\n'), notes: ['tứ giác dựng theo ba cạnh và hai góc'], unknown: [], chuaHieu: [], thieu: [], diem: [A0, B0, C0, D0], tam: [] };
        }
      }
    }
    // đề kiểm tra: bỏ điểm số "(0,5đ)", "(1 điểm)"; chữ đầu ý nhỏ sau "a)", "b)" viết thường như đầu câu ("b) Vẽ …" → "b) vẽ …")
    t = t.replace(/\(\s*\d+(?:[.,]\d+)?\s*(?:đ|điểm)\s*\)/gi, ' ')
      .replace(/((?:^|[\s.;:])[a-zđ]\)\s*)(Vẽ|Kẻ|Gọi|Lấy|Trên|Qua|Cho|Từ|Chứng|Biết|Tính|Dựng|Nối|Tìm|So sánh|Xác định)/g, (m0, p, w) => p + w.toLowerCase());
    // "hai đường thẳng a và b bị cắt bởi đường thẳng c tại (hai điểm) A và B" → "… a và b . đường thẳng c cắt a tại A và cắt b tại B"
    t = t.replace(/(đường thẳng\s+([a-z])\s+và\s+([a-z]))\s+(?:bị\s+)?cắt\s+bởi\s+(?:một\s+)?(?:đường thẳng\s+)?([a-z])\s+(?:lần lượt\s+)?tại\s+(?:hai\s+điểm\s+)?([A-Z])\s+và\s+([A-Z])/g,
      (m0, ab, a, b, c, A, B) => ab + ' . đường thẳng ' + c + ' cắt ' + a + ' tại ' + A + ' và cắt ' + b + ' tại ' + B);
    const notes = [], unknown = [], chuaHieu = [];
    // câu / tên hiển thị cho giáo viên: tên tia, đường thẳng viết thường như trong đề (OZ → Oz, XOY → xOy, XU → d)
    const hien = (s) => String(s).replace(/(?<![A-Za-zÀ-ỹ])[A-Z][A-Z']*(?![a-zà-ỹ])/g, (w) => w.split('').filter((c) => !lcHide.includes(c)).map((c) => lcLabel[c] || c).join(''));
    let m, q;
    // tên viết thường của tia, đường thẳng, góc (góc xOy, tia Ox, tia phân giác Ot, đường thẳng d, xy): đổi sang chữ hoa
    // chưa dùng trong đề để dựng như điểm; cuối cùng ghi lại nhãn viết thường (nhan X = x)
    const LC = {}, lcLabel = {}, lcHide = [];
    // tên đường thẳng có dấu phẩy trên (d', a'): tạm đổi sang một chữ thường chưa dùng để dựng, cuối cùng ghi lại nhãn d'
    const PHAY = {};
    t = t.replace(/(?<![A-Za-zÀ-ỹ])([a-z]'{1,2})(?![A-Za-zÀ-ỹ'])/g, (m0) => {
      if (!PHAY[m0]) { const c = 'qkwjvghf'.split('').find((x) => !new RegExp('(?<![A-Za-zÀ-ỹ])' + x + '(?![A-Za-zÀ-ỹ])').test(t) && !Object.values(PHAY).includes(x)); if (!c) return m0; PHAY[m0] = c; }
      return PHAY[m0];
    });
    {
      const used = new Set(t.match(/[A-Z]/g) || []);
      const pool = 'XYZTUVWSRQPLKJG'.split('').filter((c) => !used.has(c));
      const take = () => pool.shift();
      const ray = new Set(), lineN = new Set();
      Object.values(PHAY).forEach((c) => lineN.add(c));
      // "d ⊥ AB", "d // BC": tên đường thẳng viết thường đứng trước kí hiệu
      t.replace(/(?<![A-Za-zÀ-ỹ])([a-z])\s*(?:⊥|∥|\/\/)\s*[A-Z]/g, (m0, a) => { lineN.add(a); return m0; });
      t.replace(/góc\s+(?:(?:nhọn|tù|vuông|bẹt)\s+)?([a-z])([A-Z])([a-z])(?![A-Za-zÀ-ỹ])/g, (m0, a, o, b) => { ray.add(a); ray.add(b); return m0; });
      t.replace(/tia\s+(?:phân giác\s+)?([A-Z])([a-z])(?![A-Za-zÀ-ỹ])/g, (m0, o, a) => { ray.add(a); return m0; });
      // "vẽ Ax ∥ BC", "vẽ Ax ⊥ AB" (không có chữ tia): Ax là tia
      t.replace(/(?:vẽ|kẻ|dựng)\s+([A-Z])([a-z])\s*(?:∥|\/\/|⊥|song song|vuông góc)/g, (m0, o, a) => { ray.add(a); return m0; });
      // "Oz là tia phân giác (của góc xOy)"
      t.replace(/(?<![A-Za-zÀ-ỹ])([A-Z])([a-z])\s+(?:là\s+)?(?:tia\s+)?(?:đường\s+)?phân giác/g, (m0, o, a) => { ray.add(a); return m0; });
      // các tiếp tuyến Ax và By (mọi tên dạng Ax trong cùng câu)
      t.replace(/tiếp tuyến[^.;]*/g, (seg) => { seg.replace(/(?<![A-Za-zÀ-ỹ])([A-Z])([a-z])(?![A-Za-zÀ-ỹ])/g, (m0, o, a) => { ray.add(a); return m0; }); return seg; });
      t.replace(/đường thẳng\s+([a-z]{1,2})(?![A-Za-zÀ-ỹ])/g, (m0, a) => { lineN.add(a); return m0; });
      // tên góc viết kiểu xOy, mOn, yOz ở bất kì đâu (hai góc kề bù xOy và yOz…); hai đường thẳng a và b / a, b, c;
      // đường trung trực d
      t.replace(/(?<![A-Za-zÀ-ỹ\\])([a-z])([A-Z])([a-z])(?![A-Za-zÀ-ỹ])/g, (m0, a, o, b) => { ray.add(a); ray.add(b); return m0; });
      t.replace(/đường thẳng\s+(?:song song\s+)?([a-z])(?:\s*(?:,|và)\s*([a-z])(?![A-Za-zÀ-ỹ]))(?:\s*(?:,|và)\s*([a-z])(?![A-Za-zÀ-ỹ]))?/g, (m0, a, b, c) => { [a, b, c].forEach((x) => x && lineN.add(x)); return m0; });
      t.replace(/đường trung trực\s+([a-z])(?![A-Za-zÀ-ỹ])/g, (m0, a) => { lineN.add(a); return m0; });
      ray.forEach((a) => { if (!LC[a]) { const c = take(); if (c) { LC[a] = c; lcLabel[c] = a; } } });
      lineN.forEach((nm) => {
        if (nm.length === 2) nm.split('').forEach((a) => { if (!LC[a]) { const c = take(); if (c) { LC[a] = c; lcLabel[c] = a; } } });
        else if (!LC[nm]) { const c1 = take(), c2 = take(); if (c1 && c2) { LC[nm] = c1 + c2; lcLabel[c1] = nm; lcHide.push(c2); } }
      });
      if (Object.keys(LC).length) {
        const ln = (nm) => (nm.length === 2 ? (LC[nm[0]] && LC[nm[1]] ? LC[nm[0]] + LC[nm[1]] : '') : LC[nm] || '');
        t = t.replace(/(góc\s+(?:(?:nhọn|tù|vuông|bẹt)\s+)?)([a-z])([A-Z])([a-z])(?![A-Za-zÀ-ỹ])/g, (m0, p, a, o, b) => (LC[a] && LC[b] ? p + LC[a] + o + LC[b] : m0));
        t = t.replace(/(?<![A-Za-zÀ-ỹ])([A-Z])([a-z])(?![A-Za-zÀ-ỹ'])/g, (m0, o, a) => (ray.has(a) && LC[a] ? o + LC[a] : m0));
        t = t.replace(/(?<![A-Za-zÀ-ỹ\\])([a-z])([A-Z])([a-z])(?![A-Za-zÀ-ỹ])/g, (m0, a, o, b) => (LC[a] && LC[b] && ray.has(a) && ray.has(b) ? LC[a] + o + LC[b] : m0));
        t = t.replace(/(đường thẳng|đường trung trực|song song|⊥|∥|vuông góc với|cắt|trên|thuộc|với|và|,)(\s*)([a-z]{1,2})(?![A-Za-zÀ-ỹ])/g, (m0, k, sp, nm) => (lineN.has(nm) && ln(nm) ? k + sp + ln(nm) : m0));
        t = t.replace(/(?<![A-Za-zÀ-ỹ])([a-z]{2})(?![A-Za-zÀ-ỹ])/g, (m0, nm) => (lineN.has(nm) && ln(nm) ? ln(nm) : m0));
        // tên một chữ còn lại đứng riêng (d ⊥ AB, d và q cắt nhau): đổi theo tên đường thẳng
        t = t.replace(/(?<![A-Za-zÀ-ỹ\\])([a-z])(?![A-Za-zÀ-ỹ'])(?=\s*(?:⊥|∥|\/\/|và\s+[A-Z]|cắt))/g, (m0, nm) => (lineN.has(nm) && ln(nm) ? ln(nm) : m0));
      }
      // nhãn của tên có dấu phẩy trên: q → d'
      Object.keys(lcLabel).forEach((c) => { const k = Object.keys(PHAY).find((p) => PHAY[p] === lcLabel[c]); if (k) lcLabel[c] = k; });
    }
    // ---------- Viết lại các cách diễn đạt khác nhau về dạng chuẩn bộ đọc đã hiểu (quy tắc vẽ hình lớp 7) ----------
    {
      const NM = "[A-Z](?:'{1,2}|\\d)?";
      const baseName0 = (/tam giác\s+(?:[a-zà-ỹ]+\s+)?([A-Z]{3})(?![A-Za-z])/.exec(t) || [])[1];
      // "… cắt đường tròn ngoại tiếp tam giác ABC tại D": đường tròn chưa có tên → đặt tên cho tâm (O hoặc chữ còn trống) ngay sau câu đầu
      if (baseName0 && /cắt\s+(?:lại\s+)?đường tròn\s+ngoại tiếp(?:\s+tam giác(?:\s+[A-Z]{3})?)?(?!\s*\()/.test(t) && !/tâm\s+đường tròn\s+ngoại tiếp|nội tiếp\s+(?:trong\s+)?đường tròn|ngoại tiếp\s+tam giác\s+[A-Z]{3}\s*(?:,\s*)?(?:có\s+)?tâm|\(\s*[A-Z]\s*(?:;[^)]*)?\)/.test(t)) {
        const L0 = ['O', 'Q', 'K', 'J', 'W'].find((c) => !new RegExp('(?<![A-Za-z])' + c + "(?![A-Za-z'\\d])").test(t));
        if (L0) { t = t.replace(/cắt\s+(lại\s+)?đường tròn\s+ngoại tiếp(?:\s+tam giác(?:\s+[A-Z]{3})?)?(?!\s*\()/g, (m0, l) => 'cắt ' + (l || '') + 'đường tròn (' + L0 + ')'); const kk = t.search(/\.\s/); const ins = ' Gọi ' + L0 + ' là tâm đường tròn ngoại tiếp tam giác ' + baseName0 + '.'; t = kk < 0 ? t + ins : t.slice(0, kk + 1) + ins + t.slice(kk + 1); }
      }
      const R2 = (s, f) => new RegExp(s.replace(/NM/g, NM), f || 'g');
      t = t
        // "góc $\widehat{AMC}$" → "góc góc AMC": một chữ góc
        .replace(/góc\s+góc\s+/g, 'góc ')
        // "góc B = góc C = 45°" → "góc B = 45° , góc C = 45°"; "AK = AI = 1 cm" → "AK = 1 cm và AI = 1 cm"
        .replace(R2('góc\\s+((?:NM){1,3})\\s*=\\s*góc\\s+((?:NM){1,3})\\s*=\\s*(\\d+(?:[.,]\\d+)?\\s*°)'), 'góc $1 = $3 , góc $2 = $3')
        .replace(R2('(?<![A-Za-z])(NMNM)\\s*=\\s*(NMNM)\\s*=\\s*(\\d+(?:[.,]\\d+)?\\s*(?:cm|m|dm|mm)?)(?![\\d.,])'), '$1 = $3 và $2 = $3')
        // "cắt nhau ở K", "cân ở A", "theo thứ tự ở D và E" → "tại"; "giao nhau" → "cắt nhau"; "hạ AH ⊥ BC" → "kẻ"
        .replace(/(^|\s)ở\s+(?=[A-Z](?![a-zà-ỹ]))/g, '$1tại ')
        .replace(/giao nhau/g, 'cắt nhau')
        .replace(/(^|[\s,.;])hạ\s+/g, '$1kẻ ')
        // "M ∈ CB" → "M thuộc CB"
        .replace(/\s*∈\s*/g, ' thuộc ')
        // "(trên) tia đối (của) (tia) CB lấy E" → "trên tia đối của tia CB lấy E"
        .replace(R2('(?:trên\\s+)?tia đối\\s+(?:của\\s+)?(?:tia\\s+)?(NMNM)(?![A-Za-z])'), 'trên tia đối của tia $1')
        .replace(/trên\s+trên\s+/g, 'trên ')
        // "trên tia phân giác Oz của góc xOy lấy H" → "trên tia phân giác OZ lấy H"
        .replace(R2('(tia phân giác\\s+NMNM)\\s+của\\s+góc\\s+NMNMNM(?=\\s*,?\\s*lấy)'), '$1')
        // "từ M kẻ (vẽ) đường thẳng …" → "qua M kẻ đường thẳng …" (một điểm; "từ A và D kẻ" giữ nguyên)
        // ("từ trung điểm M của BC kẻ …" → "M là trung điểm của BC . qua M kẻ …"; "từ M kẻ MA ⊥ Ox" → "kẻ MA ⊥ Ox")
        .replace(R2('(^|[\\s,.;])từ\\s+(?:điểm\\s+)?(trung điểm\\s+)?(NM)(?:\\s+(?:của|thuộc|trên|nằm trên)\\s+(?:cạnh\\s+|đoạn thẳng\\s+)?(NMNM))?\\s*,?\\s*(kẻ|vẽ|dựng)\\s+(?=(?:một\\s+)?đường thẳng)'),
          (m0, p, td, n, seg, v) => p + (td && seg ? n + ' là trung điểm của ' + seg + ' . ' : seg ? n + ' thuộc cạnh ' + seg + ' . ' : '') + 'qua ' + n + ' ' + v + ' ')
        .replace(R2('(^|[\\s,.;])từ\\s+(NM)\\s*,?\\s*(?:kẻ|hạ|vẽ)\\s+(?=\\2NM\\s*(?:⊥|vuông góc))'), '$1kẻ ')
        // "đường thẳng vuông góc với BC tại B cắt (đường thẳng) AH tại D" → "qua B kẻ đường thẳng vuông góc với BC cắt AH tại D"
        .replace(R2('(?:^|(?<=[\\s,.;]))(?:kẻ\\s+|vẽ\\s+)?đường thẳng\\s+(?:⊥|vuông góc)\\s*(?:với\\s+)?(?:đường thẳng\\s+|cạnh\\s+)?(NMNM)\\s+tại\\s+(NM)\\s+(?=cắt)'), 'qua $2 kẻ đường thẳng vuông góc với $1 ')
        // "các tam giác ABM và CAN vuông cân tại A", "các tam giác ABD và ACE đều" → kiểu đứng trước tên
        .replace(R2('(?:các|hai)\\s+tam giác\\s+([A-Z]{3}(?:\\s*(?:,|và)\\s*[A-Z]{3})+)\\s+(vuông cân|đều)(?=\\s|$|[.,;])'), 'các tam giác $2 $1')
        // "kẻ DH và EK (cùng) vuông góc với (đường thẳng) BC", "kẻ AE, BF cùng ⊥ OM" → từng đường
        .replace(R2('kẻ\\s+((?:NMNM)(?:\\s*(?:,|và)\\s*NMNM)+)\\s+(?:cùng\\s+|lần lượt\\s+)?(?:⊥|vuông góc(?:\\s+với)?)\\s*(?:đường thẳng\\s+|cạnh\\s+)?(NMNM)(?![A-Za-z])'),
          (m0, ds, bc) => ds.split(/\s*(?:,|và)\s*/).map((d) => 'kẻ ' + d + ' ⊥ ' + bc).join(' , '))
        // "vẽ ra phía ngoài tam giác (ABC | đó)", "dựng bên ngoài tam giác ABC" → "vẽ về phía ngoài tam giác ABC"
        .replace(/(vẽ|dựng)\s+(?:ra\s+|về\s+)?(?:(?:phía|bên)\s+)?ngoài\s+(?:của\s+)?tam giác\s+(?:(?:đó|này)(?![a-zà-ỹ])|(?![A-Z]{3}(?![A-Za-z]))(?!(?:đều|vuông|cân)(?![a-zà-ỹ])))/g, (m0, v) => v + ' về phía ngoài tam giác ' + (baseName0 || '') + ' ')
        .replace(/(vẽ|dựng)\s+(?:ra\s+|về\s+)?(?:(?:phía|bên)\s+)?ngoài\s+(?:của\s+)?tam giác\s+([A-Z]{3})/g, '$1 về phía ngoài tam giác $2')
        .replace(/  +/g, ' ');
      // "góc đó", "góc này" → góc của đề (góc xOy)
      const g0 = /góc\s+(?:nhọn\s+|tù\s+|vuông\s+)?([A-Z][A-Z][A-Z])(?![A-Za-z])/.exec(t);
      if (g0) t = t.replace(/góc\s+(?:đó|này)(?![a-zà-ỹ])/g, 'góc ' + g0[1]);
      // "trên AB, AC lần lượt lấy", "trên BC lấy D" (không có chữ cạnh): cạnh; trên Ax (tia tên chữ thường) lấy: tia
      t = t.replace(R2('trên\\s+(NMNM)(?![A-Za-z])((?:\\s*(?:,|và)\\s*NMNM)*)\\s*,?\\s*(?=(?:lần lượt\\s+|tương ứng\\s+|theo thứ tự\\s+)?lấy)'),
        (m0, a, more) => (lcLabel[a.slice(-1)] ? 'trên tia ' : more ? 'trên các cạnh ' : 'trên cạnh ') + a + more + ' ');
      // "tia phân giác của góc AMC cắt AI và AN theo thứ tự tại O và K" → hai câu, mỗi giao điểm một câu
      t = t.replace(R2('((?:tia\\s+|đường\\s+)?phân giác\\s+(?:của\\s+)?góc\\s+NMNMNM)\\s+cắt\\s+(?:các\\s+(?:cạnh|đoạn thẳng|đường thẳng)\\s+)?(NMNM)\\s*(?:,|và)\\s*(NMNM)\\s+(?:theo thứ tự|lần lượt)\\s+tại\\s+(?:các\\s+điểm\\s+)?(NM)\\s*(?:,|và)\\s*(NM)'),
        '$1 cắt $2 tại $4 . $1 cắt $3 tại $5');
      // "kẻ đường thẳng d ⊥ AB tại B, d' ⊥ AC tại C" → vế sau cũng là "kẻ đường thẳng d' ⊥ AC tại C"
      t = t.replace(R2(',\\s*(NM)(NM)\\s*(?=(?:⊥|vuông góc(?:\\s+với)?)\\s*(?:đường thẳng\\s+|cạnh\\s+)?NMNM\\s+tại)'), (m0, a, b) => (lcLabel[a] && lcHide.includes(b) ? ' , kẻ đường thẳng ' + a + b + ' ' : m0));
      // "vẽ Ax ∥ BC" (Ax là tia tên chữ thường) → "vẽ tia Ax ∥ BC"
      t = t.replace(R2('(vẽ|kẻ|dựng)\\s+(?=NM([A-Z])\\s*(?:∥|//|⊥|song song|vuông góc))'), (m0, v, x) => (lcLabel[x] ? v + ' tia ' : m0));
      // "trên tia đối của tia MB và NC lấy tương ứng (hai điểm) D và E sao cho MB = MD và NC = NE" → hai câu, mỗi tia một điểm
      t = t.replace(R2('trên tia đối của tia (NMNM)\\s+và\\s+(?:của\\s+)?(?:tia\\s+)?(NMNM)\\s*,?\\s*lấy\\s+(?:lần lượt\\s+|tương ứng\\s+|theo thứ tự\\s+)?(?:hai\\s+|các\\s+)?(?:điểm\\s+)?(NM)\\s+và\\s+(NM)(?:\\s+sao cho\\s+([^.;]+))?'),
        (m0, t1, t2, p1, p2, dk) => {
          const ds = (dk || '').split(/\s+và\s+/).map((x) => x.trim()).filter(Boolean);
          const d1 = ds.length >= 2 ? ds[0] : '', d2 = ds.length >= 2 ? ds[1] : ds[0] || '';
          return 'trên tia đối của tia ' + t1 + ' lấy điểm ' + p1 + (d1 ? ' sao cho ' + d1 : '') + ' . trên tia đối của tia ' + t2 + ' lấy điểm ' + p2 + (d2 ? ' sao cho ' + d2 : '');
        });
    }
    // ---------- 1. Độ dài, góc cho trước ----------
    const Lraw = {}, given = new Set(); // given: độ dài cho trong đề (trước #G) — chỉ những độ dài này được ghi lên hình
    const key = (p, qq) => [p, qq].sort().join('|');
    const gi = t.indexOf('#G');
    [[gi >= 0 ? t.slice(0, gi) : t, true], [gi >= 0 ? t.slice(gi) : '', false]].forEach(([part, isGiven]) => part.split(/[;.](?!\d)|,(?![^(.;]*\))(?!\d)|\s+và\s+|\s+với\s+/).forEach((cl) => {
      const mm = re('^\\s*(?:\\S+\\s+)*?((?:\\s*(?:PN)(?:PN)\\s*=)+)\\s*([^=<>]+)$').exec(cl);
      if (!mm || !lenOf(mm[2].trim(), 1)) return;
      (mm[1].match(re('(PN)(PN)\\s*=', 'g')) || []).forEach((pq) => { const nn = namesIn(pq), k = nn.length === 2 && key(nn[0], nn[1]); if (k && !Lraw[k]) { Lraw[k] = mm[2].trim(); if (isGiven) given.add(k); } });
    }));
    const ANG = {};
    // số đo góc chỉ lấy ở phần giả thiết: "Chứng minh góc ABD = 90°", "Tính góc C" là điều phải tìm
    const tGiven = t.split(/(?<=[.;])\s+/).map((s) => s.replace(/(?:^|\s)(?:chứng minh|chứng tỏ|suy ra|từ đó|tính|so sánh|tìm|xác định)(?=\s|$)[\s\S]*$/i, '')).join(' ');
    // góc ba chữ chỉ là góc của tam giác khi cả ba điểm là đỉnh tam giác ("góc DBC = 18°" không phải góc B)
    const tg0 = (/tam giác\s+(?:[a-zà-ỹ]+\s+)?([A-Z]{3})(?![A-Za-z])/.exec(t) || [])[1];
    tGiven.replace(re('góc\\s+(?:(?:nhọn|tù)\\s+)?((?:PN){1,3})\\s*(?:có\\s+)?(?:số đo\\s+)?(?:=|bằng|là)\\s*(\\d+(?:[.,]\\d+)?)\\s*°', 'g'), (m0, g, v) => { const ns = namesIn(g); if (ns.length === 3 && tg0 && !ns.every((c) => tg0.includes(c))) return m0; ANG[ns.length === 3 ? ns[1] : ns[0]] = +v.replace(',', '.'); return m0; });
    // "góc A tù", "Â tù" (không cho số đo): vẽ góc tù rõ ràng
    tGiven.replace(re('góc\\s+((?:PN){1,3})\\s+(?:là\\s+góc\\s+)?tù(?![a-zà-ỹ])', 'g'), (m0, g) => { const ns = namesIn(g), v = ns.length === 3 ? ns[1] : ns[0]; if (!ANG[v]) ANG[v] = 115; return m0; });
    let rr = 3, rTex = '';
    const getL = (p, qq) => { const raw = Lraw[key(p, qq)]; const o = raw ? lenOf(raw, rr) : null; return o ? o.v : null; };
    const texL = (p, qq) => { const raw = given.has(key(p, qq)) && Lraw[key(p, qq)]; const o = raw ? lenOf(raw, rr) : null; return o ? o.tex : ''; };
    let side = null;
    if ((m = /(?:có\s+)?(?:độ dài\s+)?cạnh\s*(?:bằng|là|=)?\s*(\d+(?:,\d+)?\s*(?:cm)?|\(?\d*\s*a[^,;.]*?)(?=[,;.]|\s+và\s|\s+[A-Z]|\s*$)/.exec(t))) { const o = lenOf(m[1], rr); if (o) side = o; }

    // ---------- 2. Hình chính ----------
    const QT = '(hình vuông|hình chữ nhật|hình bình hành|hình thoi|hình thang(?:\\s+vuông)?(?:\\s+cân)?|tứ giác(?:\\s+lồi)?)';
    const TT = '(vuông cân|vuông|cân|đều|nhọn|tù)';
    const cand = [];
    const triRe = new RegExp('tam giác\\s+(?:' + TT + '\\s+)?([A-Z]{3})(?![A-Za-z\'])(?:\\s*\\(?\\s*(?:có\\s+)?' + TT + '?(?:\\s+tại\\s+([A-Z]))?)?', 'g');
    if ((m = triRe.exec(t))) cand.push({ i: m.index, end: m.index + m[0].length, k: 'tri', name: m[2], type: m[1] || m[3] || '', at: m[4] || '' });
    const quadRe = new RegExp(QT + '\\s+([A-Z]{4})(?![A-Za-z\'])|([A-Z]{4})\\s+là\\s+(?:một\\s+)?' + QT, 'g');
    if ((m = quadRe.exec(t))) cand.push({ i: m.index, end: m.index + m[0].length, k: 'quad', name: m[2] || m[3], type: (m[1] || m[4]).replace(/\s+/g, ' ') });
    const cirRe = re('(?:(nửa\\s+)?đường tròn\\s*|(?<![A-Za-z])(?=\\(\\s*PN\\s*;))(?:\\(\\s*(PN)\\s*(?:;\\s*([^()]*?))?\\s*\\)|tâm\\s+(PN)(?:\\s*,?\\s*bán kính\\s*(?:(?:R|r)\\s*=\\s*)?(\\d+(?:,\\d+)?\\s*(?:cm)?|[A-Za-z]\\b))?)(?:\\s*,?\\s*(?:có\\s+)?đường kính\\s+(PN)(PN))?');
    if ((m = cirRe.exec(t))) cand.push({ i: m.index, end: m.index + m[0].length, k: 'cir', o: m[2] || m[4], r: m[3] || m[5] || '', dia: m[6] ? [m[6], m[7]] : null, half: !!m[1] });
    // hai đường tròn (O) và (O') cắt nhau tại A và B / tiếp xúc ngoài (trong) tại A / ở ngoài nhau
    const cir2Re = re('hai\\s+đường tròn\\s*(?:\\(\\s*(PN)(?:\\s*;[^)]*)?\\)|tâm\\s+(PN))\\s+và\\s+(?:đường tròn\\s*)?(?:\\(\\s*(PN)(?:\\s*;[^)]*)?\\)|tâm\\s+(PN))\\s*(cắt nhau|tiếp xúc ngoài|tiếp xúc trong|tiếp xúc|ở ngoài nhau|ngoài nhau|không giao nhau|đựng nhau)?(?:\\s+(?:nhau\\s+)?tại\\s+(?:hai\\s+điểm\\s+)?(?:điểm\\s+)?(PN)(?:\\s+và\\s+(PN))?)?');
    if ((m = cir2Re.exec(t))) cand.push({ i: m.index - 0.1, end: m.index + m[0].length, k: 'cir2', o1: m[1] || m[2], o2: m[3] || m[4], rel: m[5] || 'cắt nhau', a: m[6] || '', b: m[7] || '' });
    // góc xOy (tên tia viết thường đã đổi sang chữ hoa ở trên), đoạn thẳng AB
    const angRe = re('góc\\s+(?:(nhọn|tù|vuông|bẹt|kề bù)\\s+)?(PN)(PN)(PN)(?![A-Za-z\'])');
    if ((m = angRe.exec(t)) && lcLabel[m[2]] && lcLabel[m[4]]) cand.push({ i: m.index, end: m.index + m[0].length, k: 'ang', o: m[3], a: m[2], b: m[4], type: m[1] || '' });
    const hexRe = re('lục giác đều\\s+([A-Z]{6})(?![A-Za-z\'])(?:\\s+(?:có\\s+)?tâm\\s+(?:là\\s+)?(PN)|\\s+nội tiếp\\s+(?:trong\\s+)?đường tròn\\s*(?:\\(\\s*(PN)|tâm\\s+(PN)))?');
    if ((m = hexRe.exec(t))) cand.push({ i: m.index, end: m.index + m[0].length, k: 'hex', name: m[1], o: m[2] || m[3] || m[4] || '', ins: !!(m[3] || m[4]) });
    const segRe0 = /đoạn thẳng\s+([A-Z])([A-Z])(?![A-Za-z'])/;
    if ((m = segRe0.exec(t))) cand.push({ i: m.index, end: m.index + m[0].length, k: 'seg', a: m[1], b: m[2] });
    // hình tự do lớp 6, 7 (không có đa giác, đường tròn): ba điểm thẳng hàng, hai tia đối nhau, một tia, hai đường thẳng
    // cắt nhau / song song, một đường thẳng và điểm nằm ngoài. Chỉ dùng khi không có hình chính nào khác.
    {
      const F = [
        ['coll', re('(?:ba\\s+điểm\\s+)?(?<![A-Za-z])(PN)\\s*,\\s*(PN)\\s*(?:,|và)\\s*(PN)\\s+thẳng hàng')],
        ['btw', re('(?:điểm\\s+)?(PN)\\s+nằm giữa\\s+(?:hai\\s+điểm\\s+)?(PN)\\s+và\\s+(PN)')],
        ['opp', re('(?:hai\\s+)?tia\\s+(?:(PN)(PN)\\s+và\\s+(PN)(PN)\\s+(?:là\\s+)?(?:hai\\s+tia\\s+)?đối nhau|đối nhau\\s+(PN)(PN)\\s+và\\s+(PN)(PN))')],
        ['x2', re('(?:hai\\s+)?(?:đường thẳng\\s+)?(?<![A-Za-z])(PN)(PN)\\s+và\\s+(?:đường thẳng\\s+)?(PN)(PN)\\s+cắt nhau\\s+tại\\s+(?:điểm\\s+)?(PN)(?![A-Za-z])')],
        ['par', re('(?:hai\\s+)?đường thẳng\\s+(?:song song\\s+)?(PN)(PN)\\s+và\\s+(PN)(PN)(?:\\s+song song)?|(?<![A-Za-z])(PN)(PN)\\s*∥\\s*(PN)(PN)')],
        ['side', re('(?:hai\\s+)?(?:điểm\\s+)?(?<![A-Za-z])(PN)\\s+và\\s+(PN)\\s+(?:nằm\\s+)?(?:ở\\s+)?(cùng|khác)\\s+phía\\s+(?:đối\\s+)?(?:với|so với)\\s+(?:đường thẳng\\s+)?(PN)(PN)')],
        ['out', re('(?:điểm\\s+)?(PN)\\s+(?:nằm\\s+)?(?:ở\\s+)?ngoài\\s+đường thẳng\\s+(PN)(PN)|đường thẳng\\s+(PN)(PN)\\s+và\\s+(?:một\\s+)?điểm\\s+(PN)\\s+(?:không thuộc|nằm ngoài)')],
        ['ray', re('tia\\s+(PN)(PN)(?![A-Za-z])')],
      ];
      for (const [k, r0] of F) {
        if (!(m = r0.exec(t))) continue;
        // hai đường thẳng a và b: vẽ song song khi đề nói song song (kể cả điều cần chứng minh "a // b") hoặc có đường cắt ngang
        if (k === 'par' && !/song song|∥/.test(m[0] + t.slice(m.index + m[0].length, m.index + m[0].length + 20)) && !(/song song|∥|\/\//.test(t) && /cắt\s+(?:[A-Z]{2}\s+)?tại/.test(t))) continue;
        if (k === 'ray' && !lcLabel[m[2]]) continue;
        cand.push({ i: m.index + 0.5, end: m.index + m[0].length, k: 'free', f: k, g: m.slice(1).filter(Boolean), raw: m.slice(1) });
        break;
      }
    }
    const pts0 = [];
    if (/O\s*xy|toạ độ|tọa độ/.test(t)) {
      const pr = re('(?<![A-Za-z])(PN)\\s*\\(\\s*([-+−]?[\\d.,/()√]+)\\s*[;,]\\s*([-+−]?[\\d.,/()√]+)\\s*\\)', 'g');
      while ((q = pr.exec(t))) { const x = numEval(q[2]), y = numEval(q[3]); if (x != null && y != null && !pts0.some((p) => p[0] === q[1])) pts0.push([q[1], x, y]); }
      // đã đọc toạ độ: bỏ "(1; 2)" sau tên điểm để các câu "M(1; 2) là trung điểm của BC" khớp mẫu câu
      if (pts0.length) t = t.replace(pr, (m0, n, x, y) => (numEval(x) != null && numEval(y) != null ? n : m0));
    }
    const P = {}, lines = [], marks = [], made = new Set(), edges = new Set(), dots = new Set();
    const edge = (p, qq) => edges.add(key(p, qq));
    const cyc = (ns) => ns.forEach((n, i) => edge(n, ns[(i + 1) % ns.length]));
    let tickN = 0;
    const tick = (pairs) => { tickN++; marks.push('bang ' + pairs.join(' ') + ' = ' + Math.min(tickN, 4)); };
    const angMark = (ns, v) => { const i = ns.indexOf(v); if (i < 0 || ANG[v] == null || ANG[v] === 90) return; const a = ns[(i + ns.length - 1) % ns.length], b = ns[(i + 1) % ns.length]; marks.push('goc ' + a + v + b + ' = ' + lab(ANG[v]) + '^{\\circ}'); };
    let tpl = '', baseNames = [], cir = null, inscribed = false;
    cand.sort((a, b) => a.i - b.i);
    // hình chính phải được nêu trong câu dựng đề ("Cho tam giác…", "Xét…", "Vẽ…", "Từ điểm M…"), không phải câu nhắc qua;
    // hình tự do ở câu đầu của đề ("Hai đường thẳng AB và CD cắt nhau tại O.") cũng là câu dựng đề
    const valid = (c) => {
      const st = Math.max(t.lastIndexOf('.', c.i), t.lastIndexOf(';', c.i), t.lastIndexOf('#', c.i)) + 1;
      return /(^|\s)(cho|xét|vẽ|dựng|từ|lấy|gọi|trên)\s/i.test(t.slice(st, Math.ceil(c.i) + 1)) || (c.k === 'free' && /^\s*(?:#\w+\s*)?(?:\**(?:bài|câu|ví dụ)\s*\d+\s*[.:]?\**)?\s*$/i.test(t.slice(0, st)));
    };
    let ok = cand.filter(valid);
    // đề mở đầu thẳng bằng hình ("Tam giác ABC vuông tại A."), không có chữ Cho / Xét: hình đứng đầu câu cũng là câu dựng đề
    if (!ok.length) ok = cand.filter((c) => { const st = Math.max(t.lastIndexOf('.', c.i), t.lastIndexOf(';', c.i), t.lastIndexOf('#', c.i)) + 1; return /^\s*(?:\**(?:bài|câu|ví dụ)\s*\d+\s*[.:]?\**)?\s*$/i.test(t.slice(st, Math.ceil(c.i))); });
    // hình tự do (điểm, tia, đường thẳng) chỉ dùng khi đề không có đa giác, đường tròn, góc, đoạn thẳng làm hình chính
    let base = ok.find((c) => c.k !== 'free') || ok[0];
    if (pts0.length >= 2 && (!base || base.k !== 'cir')) base = { k: 'oxy' };
    if (!base) return null;
    if (base.k === 'tri' || base.k === 'quad') {
      // đa giác nội tiếp đường tròn (tâm O)
      const after = t.slice(base.end, base.end + 160).split(/[.;](?!\d)/)[0];
      const ins = re('nội tiếp\\s+(?:trong\\s+)?(?:nửa\\s+)?đường tròn\\s*(?:\\(\\s*(PN)|tâm\\s+(PN))?').exec(after);
      if (ins) { inscribed = true; cir = { o: ins[1] || ins[2] || '' }; }
    }
    if (base.k === 'cir') {
      const o = lenOf(base.r || '', 3);
      if (o && !/^[A-Za-z]$/.test(base.r.trim())) { rr = o.v; rTex = o.tex; }
      else if (base.r && /^[A-Za-z]$/.test(base.r.trim())) rTex = base.r.trim();
    }

    if (base.k === 'tri') {
      // "tam giác ABC có AB = AC" (trong câu dựng đề): cân tại A; "vuông tại A có AB = AC": vuông cân
      {
        const sEnd = t.slice(base.i).search(/[.;](?!\d)/), sent = t.slice(base.i, sEnd < 0 ? undefined : base.i + sEnd);
        const eq = re('(PN)(PN)\\s*=\\s*(PN)(PN)').exec(sent), nm3 = base.name.split('');
        if (eq) {
          const s1 = [eq[1], eq[2]], s2 = [eq[3], eq[4]], v = s1.find((c) => s2.includes(c));
          if (v && [...s1, ...s2].every((c) => nm3.includes(c)) && new Set([...s1, ...s2]).size === 3) {
            if (/vuông/.test(base.type) && (!base.at || base.at === v)) { base.type = 'vuông cân'; base.at = v; }
            else if (!base.type || base.type === 'nhọn') { base.type = 'cân'; base.at = v; }
          }
        }
        // "có Â = 90° và AB = AC": vuông cân tại A; "có Â = 90°" (không nói chữ vuông): vuông tại A
        const v90 = base.name.split('').find((c) => ANG[c] === 90);
        if (v90 && base.type === 'cân' && base.at === v90) base.type = 'vuông cân';
        else if (v90 && !base.type) { base.type = 'vuông'; base.at = v90; }
      }
      const ns = base.name.split(''), [n0, n1, n2] = ns, ty = base.type;
      baseNames = ns; cyc(ns);
      // đường cao từ đỉnh góc vuông: SGK vẽ cạnh huyền nằm ngang
      if (/vuông/.test(ty)) {
        const X = base.at || n0, [Y, Z] = ns.filter((c) => c !== X);
        let l1 = getL(X, Y), l2 = getL(X, Z); const hy = getL(Y, Z);
        if (/cân/.test(ty)) { l1 = l1 || l2 || (hy ? hy / Math.SQRT2 : 4); l2 = l1; tick([X + Y, X + Z]); }
        else {
          if (!l1 && !l2 && ANG[Y] && ANG[Y] < 90) { l1 = hy ? hy * Math.cos(ANG[Y] * Math.PI / 180) : 3.6; }
          if (!l1 && !l2 && ANG[Z] && ANG[Z] < 90) { l2 = hy ? hy * Math.cos(ANG[Z] * Math.PI / 180) : 5.4; }
          if (l1 && !l2) l2 = hy && hy > l1 ? Math.sqrt(hy * hy - l1 * l1) : ANG[Y] ? l1 * Math.tan(ANG[Y] * Math.PI / 180) : ANG[Z] ? l1 / Math.tan(ANG[Z] * Math.PI / 180) : 1.5 * l1;
          if (l2 && !l1) l1 = hy && hy > l2 ? Math.sqrt(hy * hy - l2 * l2) : ANG[Z] ? l2 * Math.tan(ANG[Z] * Math.PI / 180) : ANG[Y] ? l2 / Math.tan(ANG[Y] * Math.PI / 180) : l2 / 1.5;
          if (!l1 && !l2) { if (hy) { l1 = 0.55 * hy; l2 = Math.sqrt(hy * hy - l1 * l1); } else { l1 = 3.6; l2 = 5.4; } }
        }
        // "(AB > AC)": hai cạnh góc vuông cho so sánh (không cho độ dài) → vẽ đúng lớn hơn / nhỏ hơn
        { const g = re('(PN)(PN)\\s*([<>])\\s*(PN)(PN)(?!\\s*[<>])').exec(t); if (g && !getL(X, Y) && !getL(X, Z) && l1 && l2) { const k = (u, v) => [u, v].sort().join(''), lo = g[3] === '>' ? [k(g[1], g[2]), k(g[4], g[5])] : [k(g[4], g[5]), k(g[1], g[2])]; if (lo[0] === k(X, Y) && lo[1] === k(X, Z) && l1 < l2) { const w = l1; l1 = l2; l2 = w; } else if (lo[0] === k(X, Z) && lo[1] === k(X, Y) && l2 < l1) { const w = l1; l1 = l2; l2 = w; } } }
        const alt = re('đường cao\\s+' + X + '[A-Z]|' + X + '[A-Z]\\s*(?:⊥|vuông góc với)\\s*(?:' + Y + Z + '|' + Z + Y + ')|hình chiếu\\s+(?:vuông góc\\s+)?(?:của\\s+)?(?:điểm\\s+)?' + X + '\\s+(?:trên|lên|xuống)').test(t);
        if (alt) { const h = Math.hypot(l1, l2); P[Y] = [0, 0]; P[Z] = [h, 0]; P[X] = [l1 * l1 / h, l1 * l2 / h]; }
        else { P[X] = [0, 0]; P[Y] = [0, l1]; P[Z] = [l2, 0]; }
        marks.push('vuong ' + Y + X + Z);
        tpl = /cân/.test(ty) ? 'vuongcan' : 'vuong';
        notes.push('tam giác ' + base.name + ' vuông' + (/cân/.test(ty) ? ' cân' : '') + ' tại ' + X);
      } else if (/đều/.test(ty)) {
        const s = getL(n0, n1) || getL(n1, n2) || getL(n0, n2) || (side && side.v) || 5;
        P[n1] = [0, 0]; P[n2] = [s, 0]; P[n0] = [s / 2, s * Math.sqrt(3) / 2];
        tick([n0 + n1, n1 + n2, n2 + n0]); tpl = 'deu'; notes.push('tam giác ' + base.name + ' đều');
      } else if (/cân/.test(ty)) {
        const X = base.at || n0, [Y, Z] = ns.filter((c) => c !== X);
        let l = getL(X, Y) || getL(X, Z), b = getL(Y, Z);
        if (ANG[X] && ANG[X] < 180) { l = l || (b ? b / (2 * Math.sin(ANG[X] * Math.PI / 360)) : 5.5); b = b || 2 * l * Math.sin(ANG[X] * Math.PI / 360); }
        const bA = ANG[Y] || ANG[Z];
        if (bA && bA < 90 && !(l && b)) { b = b || (l ? 2 * l * Math.cos(bA * Math.PI / 180) : 5); l = l || b / (2 * Math.cos(bA * Math.PI / 180)); }
        // không cho số đo: góc ở đỉnh khoảng 70° (đường trung trực cạnh bên cắt cạnh đáy, hình không quá nhọn)
        if (l && !b) b = l / 1.1; if (b && !l) l = 1.1 * b; if (!l) { l = 5.2; b = 6; }
        if (l <= b / 2) l = 0.65 * b;
        P[Y] = [0, 0]; P[Z] = [b, 0]; P[X] = [b / 2, Math.sqrt(l * l - b * b / 4)];
        tick([X + Y, X + Z]); tpl = 'can'; notes.push('tam giác ' + base.name + ' cân tại ' + X);
      } else {
        // tam giác thường: B, C nằm ngang, A ở trên (A bên trái hướng B → C)
        const D0 = [6, 5.2, 4.4];
        let a = getL(n1, n2), b = getL(n0, n2), c = getL(n0, n1);
        const f = a ? a / D0[0] : b ? b / D0[1] : c ? c / D0[2] : side ? side.v / D0[0] : 1;
        if (/AB\s*>\s*AC/.test(t) && !b && !c) { D0[1] = 4.4; D0[2] = 5.2; }
        // phân giác góc A cắt đường tròn ngoại tiếp tại điểm chính giữa cung BC: tam giác lệch hẳn để A không sát điểm đối tâm
        else if (!b && !c && /phân giác[^.;]*cắt[^.;]*(?:đường tròn|\(\s*[A-Z]\s*\))/.test(t)) { D0[1] = 5.6; D0[2] = 3.9; }
        // đường tròn đường kính BC cắt AB, AC: tam giác cao hơn để hai giao điểm cách xa A và cách xa nhau
        else if (!b && !c && re('đường tròn\\s+(?:có\\s+)?đường kính\\s+(?:' + n1 + n2 + '|' + n2 + n1 + ')').test(t)) { D0[1] = 5.9; D0[2] = 5.4; }
        a = a || D0[0] * f; b = b || D0[1] * f; c = c || D0[2] * f;
        let al = ANG[n0], be = ANG[n1], ga = ANG[n2];
        if (/tù/.test(ty) && !al) al = 115;
        if (al && be && !ga) ga = 180 - al - be; if (al && ga && !be) be = 180 - al - ga;
        const R = (d) => d * Math.PI / 180;
        P[n1] = [0, 0];
        if (be && ga) { P[n2] = [a, 0]; const cc = a * Math.sin(R(ga)) / Math.sin(R(be + ga)); P[n0] = [cc * Math.cos(R(be)), cc * Math.sin(R(be))]; }
        else if (be) { P[n2] = [a, 0]; P[n0] = [c * Math.cos(R(be)), c * Math.sin(R(be))]; }
        else if (ga) { P[n2] = [a, 0]; P[n0] = [a - b * Math.cos(R(ga)), b * Math.sin(R(ga))]; }
        else if (!al && !getL(n1, n2) && !getL(n0, n2) && !getL(n0, n1) && re('tiếp tuyến\\s+(?:\\S+\\s+){0,5}?tại\\s+(?:điểm\\s+)?' + n0 + '(?![A-Za-z\'])').test(t)) {
          // tiếp tuyến tại A cắt BC: góc B, C chênh nhau nhiều để giao điểm nằm gần hình (như hình SGK)
          [[n0, 130], [n1, 215], [n2, 335]].forEach(([n, d]) => { P[n] = [3 * Math.cos(R(d)), 3 * Math.sin(R(d))]; });
        } else {
          if (al) a = Math.sqrt(b * b + c * c - 2 * b * c * Math.cos(R(al)));
          if (a >= b + c || b >= a + c || c >= a + b) { a = D0[0] * f; b = D0[1] * f; c = D0[2] * f; notes.push('ba cạnh không tạo thành tam giác: vẽ tạm'); }
          P[n2] = [a, 0]; const x = (c * c - b * b + a * a) / (2 * a); P[n0] = [x, Math.sqrt(Math.max(0, c * c - x * x))];
        }
        tpl = 'tamgiac';
      }
      ns.forEach((v) => angMark(ns, v));
    } else if (base.k === 'quad') {
      const ns = base.name.split(''), [A, B, C, D] = ns, ty = base.type;
      baseNames = ns; cyc(ns);
      const g = (p, qq, d) => getL(p, qq) || d;
      if (/hình vuông/.test(ty)) {
        const s = g(A, B, g(B, C, g(C, D, g(D, A, side ? side.v : 4))));
        P[D] = [0, 0]; P[C] = [s, 0]; P[B] = [s, s]; P[A] = [0, s];
        marks.push('vuong ' + A + D + C); tick([A + B, B + C, C + D, D + A]); tpl = 'vuongh';
      } else if (/chữ nhật/.test(ty)) {
        let w = g(A, B, g(C, D, 0)), h = g(A, D, g(B, C, 0)); const dg = getL(A, C) || getL(B, D);
        // tỉ số hai cạnh kề: "AB = 2BC", "AD = 2AB"
        const rk2 = re('(PN)(PN)\\s*=\\s*(\\d+(?:[.,]\\d+)?)\\s*(PN)(PN)').exec(tGiven);
        if (rk2) {
          const horiz = (x, y) => [A + B, B + A, C + D, D + C].includes(x + y), k = +rk2[3].replace(',', '.');
          const h1 = horiz(rk2[1], rk2[2]), h2 = horiz(rk2[4], rk2[5]);
          if (h1 !== h2) { if (w && !h) h = h1 ? w / k : w * k; else if (h && !w) w = h1 ? h * k : h / k; else if (!w && !h) { if (h1) { h = 3; w = 3 * k; } else { w = 4; h = 4 * k; } } }
        }
        if (w && !h) h = dg && dg > w ? Math.sqrt(dg * dg - w * w) : 0.57 * w; if (h && !w) w = dg && dg > h ? Math.sqrt(dg * dg - h * h) : h / 0.57; if (!w) { w = 5.6; h = 3.2; }
        P[D] = [0, 0]; P[C] = [w, 0]; P[B] = [w, h]; P[A] = [0, h];
        marks.push('vuong ' + A + D + C); tpl = 'chunhat';
      } else if (/bình hành/.test(ty)) {
        let a = g(A, B, g(C, D, 0)), b = g(A, D, g(B, C, 0));
        // tỉ số hai cạnh kề: "AD = 2AB", "AB = 2BC"
        const rkb = re('(PN)(PN)\\s*=\\s*(\\d+(?:[.,]\\d+)?)\\s*(PN)(PN)').exec(tGiven);
        if (rkb && !(a && b)) {
          const hz = (x, y) => [A + B, B + A, C + D, D + C].includes(x + y), k = +rkb[3].replace(',', '.'), h1 = hz(rkb[1], rkb[2]), h2 = hz(rkb[4], rkb[5]);
          if (h1 !== h2) { if (a) b = h1 ? a / k : a * k; else if (b) a = h1 ? b * k : b / k; else if (h1) { b = 2.6; a = 2.6 * k; } else { a = 3; b = 3 * k; } }
        }
        const a1 = a || (b ? b / 0.68 : 5), b1 = b || 0.68 * a1;
        const gd = ANG[D] || (ANG[B]) || (ANG[A] ? 180 - ANG[A] : ANG[C] ? 180 - ANG[C] : 65), R = gd * Math.PI / 180;
        P[D] = [0, 0]; P[C] = [a1, 0]; P[A] = [b1 * Math.cos(R), b1 * Math.sin(R)]; P[B] = [P[A][0] + a1, P[A][1]];
        tpl = 'binhhanh';
      } else if (/thoi/.test(ty)) {
        const s = g(A, B, g(B, C, side ? side.v : 3.8)), ga = ANG[A] || ANG[C] || (ANG[B] ? 180 - ANG[B] : ANG[D] ? 180 - ANG[D] : 64), R = ga * Math.PI / 360;
        P[A] = [0, 0]; P[B] = [s * Math.cos(R), s * Math.sin(R)]; P[D] = [s * Math.cos(R), -s * Math.sin(R)]; P[C] = [2 * s * Math.cos(R), 0];
        tick([A + B, B + C, C + D, D + A]); tpl = 'thoi';
      } else if (/thang/.test(ty)) {
        const after = t.slice(base.end, base.end + 120);
        const rt = /^\s*\(?\s*(?:vuông\s+)?tại\s+([A-Z])\s+và\s+([A-Z])/.exec(after);
        const par = re('(PN)(PN)\\s*∥\\s*(PN)(PN)').exec(t);
        const adBc = (par && new Set([par[1] + par[2], par[3] + par[4]].map((x) => x.split('').sort().join(''))).has([A, D].sort().join(''))) || re('đáy\\s+(?:lớn\\s+)?' + A + D + '|' + A + D + '\\s*∥|đáy\\s+' + B + C + '\\s+(?:và|,)\\s*' + A + D).test(t);
        const vu = /vuông/.test(ty) || !!rt, can = /cân/.test(ty);
        if (adBc) {
          // hai đáy AD (dưới) và BC (trên): A dưới trái, B trên trái, C trên phải, D dưới phải
          const big = g(A, D, 6.5), small = g(B, C, big / 2), h = getL(A, B) && vu ? getL(A, B) : 0.46 * big;
          const lech = vu ? 0 : can ? (big - small) / 2 : 0.22 * big;
          P[A] = [0, 0]; P[D] = [big, 0]; P[B] = [lech, h]; P[C] = [lech + small, h];
          if (vu) marks.push('vuong ' + D + A + B, 'vuong ' + A + B + C);
          if (can) tick([A + B, C + D]);
          marks.push('ssong ' + B + C + ' ' + A + D);
        } else {
          const big = g(C, D, 6.5), small = g(A, B, big / 2), h = vu && getL(A, D) ? getL(A, D) : 0.46 * big;
          const lech = vu ? 0 : can ? (big - small) / 2 : 0.22 * big;
          P[D] = [0, 0]; P[C] = [big, 0]; P[A] = [lech, h]; P[B] = [lech + small, h];
          if (vu) marks.push('vuong ' + C + D + A, 'vuong ' + D + A + B);
          if (can) tick([A + D, B + C]);
          marks.push('ssong ' + A + B + ' ' + D + C);
        }
        tpl = can ? 'thangcan' : 'hinhthang';
      } else if (inscribed) {
        // hai cạnh đối kéo dài cắt nhau (AB cắt CD tại E, AD cắt BC tại F): đặt đỉnh để giao điểm cách tâm khoảng 1,7R
        // (đặt tuỳ ý thì giao điểm có thể ở rất xa, hình bị thu nhỏ, các điểm dồn vào nhau)
        const sd = (p, q2) => '(?:' + p + q2 + '|' + q2 + p + ')';
        const meet = t.split(/[.;]/).some((s) => /cắt/.test(s) && ((re(sd(A, B)).test(s) && re(sd(C, D)).test(s)) || (re(sd(A, D)).test(s) && re(sd(B, C)).test(s))));
        const o = (meet ? [135, 75, -55, 175] : [120, 30, -50, 205]).map((d) => d * Math.PI / 180);
        ns.forEach((n, i) => { P[n] = [3 * Math.cos(o[i]), 3 * Math.sin(o[i])]; });
        tpl = 'tgnoitiep';
      } else { P[D] = [0, 0]; P[C] = [6, 0]; P[B] = [5, 3.6]; P[A] = [0.8, 3.1]; tpl = 'tgnoitiep'; }
      notes.push(ty + ' ' + base.name);
      ns.forEach((v) => angMark(ns, v));
    } else if (base.k === 'ang') {
      // góc xOy: O ở gốc, tia Ox nằm ngang, tia Oy theo số đo (nhọn 55°, tù 125°, vuông 90°)
      const d = ANG[base.o] || { 'nhọn': 55, 'tù': 125, 'vuông': 90, 'bẹt': 180 }[base.type] || 60, R = d * Math.PI / 180;
      P[base.o] = [0, 0]; P[base.a] = [8, 0]; P[base.b] = [8 * Math.cos(R), 8 * Math.sin(R)]; // tia dài, nhãn x, y ở đầu mút
      tpl = 'goc'; notes.push('góc ' + lcLabel[base.a] + base.o + lcLabel[base.b]);
      // số đo cho trong đề: ghi lên hình (góc vuông: kí hiệu vuông)
      if (ANG[base.o] === 90) marks.push('vuong ' + base.a + base.o + base.b);
      else if (ANG[base.o]) marks.push('goc ' + base.a + base.o + base.b + ' = ' + lab(ANG[base.o]) + '^{\\circ}');
      // hai góc kề bù xOy và yOz: tia Oz là tia đối của tia Ox
      const kb = re('kề bù\\s+(?:góc\\s+)?(PN)(PN)(PN)\\s+và\\s+(?:góc\\s+)?(PN)(PN)(PN)').exec(t);
      if (kb && kb[2] === base.o && kb[5] === base.o) {
        const z = [kb[4], kb[6]].find((c) => c !== base.a && c !== base.b);
        if (z && !P[z]) { P[z] = [-8, 0]; base.extra = z; notes.push('góc kề bù'); }
      }
    } else if (base.k === 'hex') {
      // lục giác đều: A trên trái, đi theo chiều kim đồng hồ (như hình SGK); tâm O ở gốc
      const ns = base.name.split('');
      [120, 60, 0, -60, -120, 180].forEach((d, i) => { P[ns[i]] = [4 * Math.cos(d * Math.PI / 180), 4 * Math.sin(d * Math.PI / 180)]; });
      if (base.o) { P[base.o] = [0, 0]; dots.add(base.o); }
      if (base.ins) base.ext = ['duongtron ' + base.o + ' ' + base.name[0]];
      baseNames = ns; cyc(ns); tick(ns.map((n, i) => n + ns[(i + 1) % 6]));
      tpl = 'lucgiac'; notes.push('lục giác đều ' + base.name);
    } else if (base.k === 'seg') {
      const l = getL(base.a, base.b) || 6;
      P[base.a] = [0, 0]; P[base.b] = [l, 0]; edge(base.a, base.b); dots.add(base.a); dots.add(base.b); // đoạn thẳng: chấm hai đầu mút để phân biệt với đường thẳng (lớp 6)
      tpl = 'doan'; notes.push('đoạn thẳng ' + base.a + base.b);
    } else if (base.k === 'cir2') {
      // (O) bán kính 3 ở gốc, (O') bán kính nhỏ hơn bên phải, khoảng cách tâm theo vị trí tương đối
      const rel = base.rel, inner = /trong|đựng/.test(rel);
      // bán kính cho trong đề: (O; 3 cm), R = 3, R' = 1 → vẽ đúng tỉ lệ (R lớn nhất = 3 đơn vị)
      const bk = (nm, fb) => { const a1 = re('\\(\\s*' + escRe(nm) + "\\s*;\\s*(\\d+(?:[.,]\\d+)?)").exec(t); const a2 = fb && fb.exec(t); const v = a1 ? a1[1] : a2 ? a2[1] : null; return v ? parseFloat(v.replace(',', '.')) : null; };
      const Ra = bk(base.o1, /(?<![A-Za-z'])R\s*=\s*(\d+(?:[.,]\d+)?)/), Rb = bk(base.o2, /R'\s*=\s*(\d+(?:[.,]\d+)?)/);
      let r1 = 3, r2v = inner ? 1.8 : 2.2;
      if (Ra && Rb) { const big = Math.max(Ra, Rb); r1 = 3 * Ra / big; r2v = 3 * Rb / big; }
      const d = /tiếp xúc ngoài|^tiếp xúc$/.test(rel) ? r1 + r2v : /tiếp xúc trong/.test(rel) ? r1 - r2v : /đựng/.test(rel) ? 0.6 : /ngoài nhau|không giao/.test(rel) ? r1 + r2v + 2 : 4;
      const O1 = base.o1, O2 = base.o2;
      P[O1] = [0, 0]; P[O2] = [d, 0]; dots.add(O1); dots.add(O2);
      if (/cắt/.test(rel) && base.a) { const x = (d * d + r1 * r1 - r2v * r2v) / (2 * d), h = Math.sqrt(r1 * r1 - x * x); P[base.a] = [x, h]; if (base.b) P[base.b] = [x, -h]; }
      else if (/tiếp xúc/.test(rel) && base.a) P[base.a] = [r1, 0];
      base.c2 = { [O1]: [0, 0, r1], [O2]: [d, 0, r2v] };
      cir = { o: O1 }; rr = r1;
      notes.push('hai đường tròn (' + O1 + ') và (' + O2 + ') ' + rel);
      tpl = 'duongtron';
    } else if (base.k === 'free') {
      const g = base.g, ext = [];
      // đường thẳng đặt tên bằng hai điểm (AB, CD): vẽ kéo dài quá hai điểm, chấm hai điểm — phân biệt với đoạn thẳng như
      // SGK lớp 6; đường thẳng tên chữ thường (a, b, d, xy) vẽ như cũ, tên ở cuối nét
      const lineCmd = (a, b) => (lcLabel[a] || lcLabel[b] || lcHide.includes(a) || lcHide.includes(b) ? 'doan' : (dots.add(a), dots.add(b), 'duongthang'));
      if (base.f === 'coll' || base.f === 'btw') {
        // thứ tự trên đường thẳng: điểm nằm giữa ở giữa ("B nằm giữa A và C" có thể ở câu khác)
        let ord = base.f === 'btw' ? [g[1], g[0], g[2]] : g.slice();
        const bw = re('(PN)\\s+nằm giữa\\s+(?:hai\\s+điểm\\s+)?(PN)\\s+và\\s+(PN)').exec(t);
        if (base.f === 'coll' && bw && [bw[1], bw[2], bw[3]].every((c) => ord.includes(c))) ord = [bw[2], bw[1], bw[3]];
        [[0, 0], [3.2, 0], [7.5, 0]].forEach((p, i) => { P[ord[i]] = p; dots.add(ord[i]); });
        ext.push('duongthang ' + ord[0] + ord[2]); // ba điểm thẳng hàng: nằm trên một đường thẳng (vẽ kéo dài, các điểm được chấm) notes.push('ba điểm thẳng hàng ' + ord.join(', '));
      } else if (base.f === 'opp') {
        const [O, X, , Y] = g; P[O] = [0, 0]; P[X] = [6, 0]; P[Y] = [-6, 0]; dots.add(O);
        ext.push('doan ' + O + X + ' ' + O + Y); notes.push('hai tia đối nhau');
      } else if (base.f === 'ray') {
        const [O, X] = g; P[O] = [0, 0]; P[X] = [8, 0]; dots.add(O); ext.push('doan ' + O + X); notes.push('tia ' + O + (lcLabel[X] || X));
      } else if (base.f === 'x2') {
        const [A, B, C, D, O] = g; P[O] = [0, 0]; P[A] = [-5, -1.6]; P[B] = [5, 1.6]; P[C] = [-1.8, 4.2]; P[D] = [1.8, -4.2];
        ext.push(lineCmd(A, B) + ' ' + A + B, lineCmd(C, D) + ' ' + C + D); notes.push('hai đường thẳng cắt nhau tại ' + O);
      } else if (base.f === 'par') {
        const [A, B, C, D] = g; P[A] = [-5, 2]; P[B] = [5, 2]; P[C] = [-5, -1.2]; P[D] = [5, -1.2];
        ext.push(lineCmd(A, B) + ' ' + A + B, lineCmd(C, D) + ' ' + C + D); notes.push('hai đường thẳng song song');
      } else if (base.f === 'out') {
        const w = base.raw, [A, X, Y] = w[0] ? [w[0], w[1], w[2]] : [w[5], w[3], w[4]];
        P[X] = [-5, 0]; P[Y] = [5, 0]; P[A] = [-0.6, 3.2]; dots.add(A);
        ext.push('doan ' + X + Y); notes.push('điểm ' + A + ' nằm ngoài đường thẳng');
      } else if (base.f === 'side') {
        // hai điểm A, B cùng phía / khác phía đối với đường thẳng d
        const [A, B, kieu, X, Y] = base.raw;
        P[X] = [-5, 0]; P[Y] = [5, 0]; P[A] = [-2.2, 2.4]; P[B] = [2.6, kieu === 'cùng' ? 4 : -3]; dots.add(A); dots.add(B);
        ext.push('doan ' + X + Y); notes.push('hai điểm ' + A + ', ' + B + ' ' + kieu + ' phía đối với đường thẳng');
      }
      // đường thẳng đặt tên chữ thường còn lại (đường thẳng c cắt a tại A và cắt b tại B): một cát tuyến xiên
      const tv = [[-1.6, 4.4], [1.6, -3.6], [-3.5, -3.8], [3.5, 4.2]];
      Object.keys(LC).filter((k2) => k2.length === 1 && LC[k2].length === 2).forEach((k2, i) => {
        const [c1, c2] = LC[k2].split(''); if (P[c1] || P[c2] || i > 1) return;
        P[c1] = tv[2 * (i % 2)]; P[c2] = tv[2 * (i % 2) + 1]; ext.push('doan ' + c1 + c2);
      });
      base.ext = ext; tpl = 'doan';
    } else if (base.k === 'oxy') {
      pts0.forEach(([n, x, y]) => { P[n] = [x, y]; dots.add(n); });
      tpl = 'vt_oxy'; notes.push('mặt phẳng toạ độ Oxy: ' + pts0.map((p) => p[0]).join(', '));
    }
    if (base.k !== 'cir' && base.k !== 'oxy') {
      // độ dài cho trước ghi lên cạnh
      baseNames.forEach((n, i) => { const n2 = baseNames[(i + 1) % baseNames.length], tx = texL(n, n2); if (tx && baseNames.length === 3) marks.push('ghi ' + n + n2 + ' = ' + tx); });
    }
    Object.keys(P).forEach((n) => { lines.push(n + ' = (' + r2(P[n][0]) + ', ' + r2(P[n][1]) + ')'); made.add(n); });
    if (base.k === 'oxy') {
      const xs = pts0.map((p) => p[1]).concat(0), ys = pts0.map((p) => p[2]).concat(0);
      lines.unshift('truc ' + [Math.floor(Math.min(...xs)) - 1, Math.ceil(Math.max(...xs)) + 1, Math.floor(Math.min(...ys)) - 1, Math.ceil(Math.max(...ys)) + 1].join(' '));
    }
    if (baseNames.length) lines.push('dagiac ' + baseNames.join(''));
    if (base.k === 'ang') lines.push('doan ' + base.o + base.a + ' ' + base.o + base.b + (base.extra ? ' ' + base.o + base.extra : ''));
    if (base.k === 'seg') lines.push('doan ' + base.a + base.b);
    if ((base.k === 'free' || base.k === 'hex') && base.ext) base.ext.forEach((l) => lines.push(l));
    // đường tròn chính / đường tròn ngoại tiếp đa giác nội tiếp
    const circPool = [];
    if (base.k === 'cir') {
      cir = { o: base.o };
      lines.push('r = ' + r2(rr) + '   # Bán kính');
      lines.push(base.o + ' = (0, 0)'); made.add(base.o); dots.add(base.o);
      if (base.dia) { lines.push(base.dia[0] + ' = tron(' + base.o + ', r, 180)', base.dia[1] + ' = tron(' + base.o + ', r, 0)'); base.dia.forEach((n) => made.add(n)); lines.push('doan ' + base.dia.join('')); edge(base.dia[0], base.dia[1]); circPool.push(65, 125, 35, 150, -60, -120); }
      else circPool.push(70, 215, 325, 120, 30, -50, 160);
      lines.push(base.half && base.dia ? 'cung ' + base.o + ' ' + base.dia[1] + ' ' + base.dia[0] : 'duongtron ' + base.o + ' r');
      notes.push('đường tròn (' + base.o + (rTex ? '; ' + rTex : '') + ')' + (base.dia ? ', đường kính ' + base.dia.join('') : ''));
      tpl = 'duongtron';
    } else if (base.k === 'cir2') {
      const ks = Object.keys(base.c2);
      lines.unshift('r = ' + r2(base.c2[ks[0]][2]) + '   # Bán kính (' + ks[0] + ')');
      lines.push('duongtron ' + ks[0] + ' r', 'duongtron ' + ks[1] + ' ' + r2(base.c2[ks[1]][2]));
      circPool.push(110, 200, 250, 150);
    } else if (inscribed) {
      const o = cir.o || 'O';
      lines.push(o + ' = tamngoai(' + baseNames.slice(0, 3).join(', ') + ')', 'duongtron ' + o + ' ' + baseNames[0]);
      made.add(o); dots.add(o); notes.push('nội tiếp đường tròn (' + o + ')');
    }

    // ---------- 3. Điểm phụ ----------
    const cons = [];
    const onSeg = {}; // điểm lấy trên một đoạn / tia → hai đầu (để quyết định có chấm điểm hay không)
    const rArg = base.k === 'cir' || base.k === 'cir2' ? 'r' : baseNames[0];
    const isDef = (n) => made.has(n) || cons.some((c) => c.name === n);
    const add = (name, need, line, src, more) => { if (!isDef(name)) cons.push({ name, need, line, src, more: more || [] }); };
    let hid = 0;
    const helper = () => 'Z' + (++hid);
    const hidden = [];
    const tris = []; // các tam giác được nhắc tới (để tìm cạnh đối diện của đường cao, trung tuyến)
    (t.match(/tam giác\s+(?:\S+\s+)?([A-Z]{3})(?![A-Za-z'])/g) || []).forEach((x) => tris.push(/([A-Z]{3})$/.exec(x)[1]));
    if (baseNames.length === 3) tris.unshift(baseNames.join(''));
    const opp = (v, hint) => { const tr = (hint && hint.length === 3 && hint.includes(v) ? hint : tris.find((x) => x.includes(v))) || ''; return tr ? tr.split('').filter((c) => c !== v) : null; };
    const listNames = (s) => namesIn(String(s).replace(/\s+(?:và|,)\s+/g, ','));
    const listPairs = (s) => String(s).split(/\s*(?:,|và)\s*/).map((x) => x.replace(/^(?:cạnh|đoạn|các cạnh|đoạn thẳng)\s+/, '').trim()).filter(Boolean);
    const foot = (n, src, ps, srcTxt) => { add(n, [src].concat(ps), n + ' = chan(' + src + ', ' + ps.join(', ') + ')', srcTxt, ['doan ' + src + n, 'vuong ' + src + n + ps[0]]); };
    const sentences = t.split(/(?<=[.;])\s+|\.\s*$/).filter(Boolean);
    let lastMP = null; // nửa mặt phẳng nhắc gần nhất ("nửa mặt phẳng còn lại")
    const chonPhia = []; // điểm cần đúng phía: dựng thử rồi đổi chiều quay nếu sai (sau khi dựng)
    const used = new Set();
    const onCirc = [], chordFirst = []; // dây cung cho trước (dây BC cố định): hai đầu nằm dưới, điểm khác trên cung lớn
    const lineThrough = {}, linePts = {}; // đường thẳng (hai điểm phụ) → điểm nó đi qua; số điểm đã lấy trên đó
    const vtx = (P0) => (base.k === 'tri' && baseNames.includes(P0)) || (base.k === 'quad' && baseNames.includes(P0));
    // đường tròn đã có: tâm → bán kính (điểm trên đường tròn hoặc thông số r); điểm nằm trên đường tròn chính
    const circReg = {}, circOn = {}, diaReg = {}; // tâm → bán kính; tâm → điểm đã nằm trên đường tròn; đường kính → tâm phụ
    if (cir && cir.o) circReg[cir.o] = rArg;
    if (base.k === 'cir2') { const ks = Object.keys(base.c2); circReg[ks[1]] = r2(base.c2[ks[1]][2]); }
    let lastC = cir && cir.o ? cir.o : '';
    const onC = new Set(base.k === 'cir' && base.dia ? base.dia : inscribed ? baseNames : base.k === 'cir2' ? [base.a, base.b].filter(Boolean) : []);
    const tanH = {}; // tiếp tuyến tại X → [Z1, Z2] (hai điểm phụ trên tiếp tuyến)
    const tanAt = (X, O) => { if (tanH[X]) return tanH[X]; const h1 = helper(), h2 = helper(); hidden.push(h1, h2); cons.push({ name: h1, need: [X, O], line: h1 + ' = quay(' + O + ', ' + X + ', 90)\n' + h2 + ' = quay(' + O + ', ' + X + ', -90)', src: '', more: ['vuong ' + O + X + h1] }); cons.push({ name: h2, need: [h1], line: '', src: '', more: [] }); tanH[X] = [h1, h2]; return tanH[X]; };
    const cOf = (s) => { const m2 = re('\\(\\s*(PN)\\s*(?:;[^)]*)?\\)').exec(s || ''); return m2 && circReg[m2[1]] !== undefined ? m2[1] : lastC; };
    sentences.forEach((snt0, si) => {
      let hit = false, tanDone = false;
      // dữ kiện để dựng hình: bỏ phần "chứng minh / suy ra / từ đó…" (đó là điều phải chứng minh, không phải dữ kiện),
      // nhưng giữ các chú thích "(với AD là đường kính…)"
      const cutAt = snt0.search(/(?:^|\s)(?:chứng minh|suy ra|từ đó|chứng tỏ)(?:\s|$)/i);
      const snt = cutAt < 0 ? snt0 : snt0.slice(0, cutAt) + ' ' + (snt0.slice(cutAt).match(/\(\s*với[^()]*(?:\([^()]*\)[^()]*)*\)|với\s+mọi\s+điểm[^.;]*/g) || []).join(' ');
      // các tiếp tuyến với (O) tại A và B cắt nhau tại M
      const rtt = re('tiếp tuyến\\s+(?:của\\s+|với\\s+)?(?:đường tròn\\s*)?\\(\\s*(PN)\\s*(?:;[^)]*)?\\)\\s+tại\\s+(?:hai điểm\\s+)?(PN)\\s*(?:,|và)\\s*(PN)\\s+cắt nhau\\s+(?:tại|ở)\\s+(?:điểm\\s+)?(PN)(?![A-Za-z])', 'g');
      while ((q = rtt.exec(snt))) {
        const O = q[1], A0 = q[2], B0 = q[3], M0 = q[4]; if (isDef(M0)) continue;
        const ta = tanAt(A0, O), tb = tanAt(B0, O);
        add(M0, [A0, B0, O], M0 + ' = giao(' + A0 + ', ' + ta[0] + ', ' + B0 + ', ' + tb[0] + ')', 'hai tiếp tuyến cắt nhau', ['doan ' + A0 + M0 + ' ' + B0 + M0]); hit = true;
      }
      // các tiếp tuyến vẽ từ B và C của đường tròn (O) cắt nhau tại A
      const rtt3 = re('tiếp tuyến\\s+(?:vẽ|kẻ|dựng)\\s+(?:từ|tại)\\s+(?:hai điểm\\s+)?(PN)\\s*(?:,|và)\\s*(PN)\\s+(?:của|với)\\s+(?:đường tròn\\s*)?(?:\\(\\s*(PN)\\s*(?:;[^)]*)?\\)\\s*)?cắt nhau\\s+tại\\s+(?:điểm\\s+)?(PN)(?![A-Za-z])', 'g');
      while ((q = rtt3.exec(snt))) {
        const O = q[3] || lastC, A0 = q[1], B0 = q[2], M0 = q[4]; if (!O || circReg[O] === undefined || isDef(M0)) continue;
        const ta = tanAt(A0, O), tb = tanAt(B0, O);
        add(M0, [A0, B0, O], M0 + ' = giao(' + A0 + ', ' + ta[0] + ', ' + B0 + ', ' + tb[0] + ')', 'hai tiếp tuyến cắt nhau', ['doan ' + A0 + M0 + ' ' + B0 + M0]); hit = true;
      }
      // P là giao điểm thứ hai của AH với (O) (P khác A)
      const rgd2 = re('(?<![A-Za-z])(PN)\\s+là\\s+giao điểm\\s+thứ\\s+(?:hai|2)\\s+của\\s+(?:đường thẳng\\s+|tia\\s+)?(PN)(PN)\\s+(?:với|và)\\s+(?:đường tròn\\s*)?\\(\\s*(PN)\\s*(?:;[^)]*)?\\)(?:\\s*\\(\\s*(?:PN\\s+)?khác\\s+(PN)\\s*\\))?', 'g');
      while ((q = rgd2.exec(snt))) {
        const n = q[1], U = q[2], V = q[3], O = q[4]; if (isDef(n) || circReg[O] === undefined) continue;
        const onO = (c) => (circOn[O] || []).includes(c) || (O === (cir && cir.o) && onC.has(c));
        const ex = q[5] || (onO(U) ? U : onO(V) ? V : U), o2 = ex === U ? V : U;
        add(n, [U, V, O], n + ' = giaotronkhac(' + ex + ', ' + o2 + ', ' + O + ', ' + circReg[O] + ', ' + ex + ')', 'giao điểm thứ hai với đường tròn', ['doan ' + ex + n]); onC.add(n); hit = true;
      }
      // hai đường tròn đường kính AB và AC (chung đầu mút A) cắt nhau tại M: M là chân đường cao hạ từ A
      const r2dk = re('đường tròn\\s+đường kính\\s+(PN)(PN)\\s+và\\s+(?:đường tròn\\s+)?(?:đường kính\\s+)?(PN)(PN)\\s*,?\\s*(?:chúng\\s+|hai đường tròn\\s+)?cắt nhau\\s+tại\\s+(?:điểm\\s+)?(?:thứ\\s+(?:hai|2)\\s+)?(PN)(?![A-Za-z])', 'g');
      while ((q = r2dk.exec(snt))) {
        const a = [q[1], q[2]], b = [q[3], q[4]], n = q[5], com = a.find((c) => b.includes(c)); if (!com || isDef(n)) continue;
        const o1 = a.find((c) => c !== com), o2 = b.find((c) => c !== com); if (!isDef(o1) || !isDef(o2)) continue;
        add(n, [com, o1, o2], n + ' = chan(' + com + ', ' + o1 + ', ' + o2 + ')', 'giao điểm thứ hai của hai đường tròn đường kính chung đầu mút', ['doan ' + com + n]); hit = true;
      }
      // vẽ đường tròn tâm D tiếp xúc với BC tại E (D, E chưa có): E trên BC, D trên đường vuông góc với BC tại E
      const rtx9 = re('đường tròn\\s+(?:tâm\\s+|\\(\\s*)(PN)\\s*\\)?\\s*tiếp xúc\\s+(?:với\\s+)?(?:đường thẳng\\s+|cạnh\\s+)?(PN)(PN)\\s+tại\\s+(?:điểm\\s+)?(PN)(?![A-Za-z])', 'g');
      while ((q = rtx9.exec(snt))) {
        const D0 = q[1], U = q[2], V = q[3], E0 = q[4]; if (!isDef(U) || !isDef(V) || isDef(D0)) continue;
        if (!isDef(E0)) add(E0, [U, V], E0 + ' = chia(' + U + ', ' + V + ', 0.45)', 'tiếp điểm trên ' + U + V, ['diem ' + E0]);
        const h = helper(); hidden.push(h);
        add(D0, [U, V, E0], h + ' = quay(' + V + ', ' + E0 + ', 90)\n' + D0 + ' = chia(' + E0 + ', ' + h + ', 0.5)', 'tâm đường tròn tiếp xúc ' + U + V + ' tại ' + E0, ['duongtron ' + D0 + ' ' + E0, 'doan ' + D0 + E0, 'vuong ' + D0 + E0 + V]); hit = true;
      }
      // kẻ dây BC vuông góc với OA tại H: H là chân đường vuông góc hạ từ B xuống OA, C đối xứng với B qua H (cả hai trên đường tròn)
      const rdv = re('dây\\s+(?:cung\\s+)?(PN)(PN)\\s+vuông góc với\\s+(?:đường thẳng\\s+|bán kính\\s+)?(PN)(PN)(?:\\s+tại\\s+(?:điểm\\s+)?(PN))?', 'g');
      while ((q = rdv.exec(snt))) {
        const e1 = q[1], e2 = q[2], X = q[3], Y = q[4];
        const first = (isDef(e1) || onC.has(e1)) ? e1 : e2, other = first === e1 ? e2 : e1;
        if (isDef(other) || !lastC) continue;
        let H = q[5];
        if (!H || isDef(H)) { H = helper(); hidden.push(H); }
        add(H, [first, X, Y], H + ' = chan(' + first + ', ' + X + ', ' + Y + ')', 'trung điểm của dây (chân đường vuông góc)', ['doan ' + first + H], ['vuong ' + first + H + X]);
        add(other, [first, H], other + ' = doixung(' + first + ', ' + H + ')', 'đầu kia của dây', ['doan ' + first + other]); onC.add(other); hit = true;
      }
      // đường kính XY (X đã có): Y đối xứng với X qua tâm; "AD là đường kính của (O)"
      const rdk = re('(?:(?:kẻ|vẽ)\\s+)?đường kính\\s+(PN)(PN)(?![A-Za-z])(?:\\s+của\\s+(?:đường tròn\\s*)?\\(\\s*(PN))?|(PN)(PN)\\s+là\\s+(?:một\\s+)?đường kính(?:\\s+của\\s+(?:đường tròn\\s*)?\\(\\s*(PN))?', 'g');
      while ((q = rdk.exec(snt))) {
        const X = q[1] || q[4], Y = q[2] || q[5], O = q[3] || q[6] || lastC;
        if (!O || circReg[O] === undefined) continue;
        if (isDef(X) && !isDef(Y)) { add(Y, [X, O], Y + ' = doixung(' + X + ', ' + O + ')', 'đường kính', ['doan ' + X + Y]); if (O === (cir && cir.o)) onC.add(Y); hit = true; }
        else if (isDef(Y) && !isDef(X)) { add(X, [Y, O], X + ' = doixung(' + Y + ', ' + O + ')', 'đường kính', ['doan ' + X + Y]); if (O === (cir && cir.o)) onC.add(X); hit = true; }
      }
      // đường tròn tâm O đường kính AH (đường tròn phụ, có tên tâm)
      const rdt = re('đường tròn\\s+tâm\\s+(PN)\\s*,?\\s*đường kính\\s+(PN)(PN)', 'g');
      while ((q = rdt.exec(snt))) { if (!isDef(q[1])) { add(q[1], [q[2], q[3]], q[1] + ' = trungdiem(' + q[2] + ', ' + q[3] + ')', 'tâm đường tròn', ['duongtron ' + q[1] + ' ' + q[2], 'diem ' + q[1]]); circReg[q[1]] = q[2]; circOn[q[1]] = [q[2], q[3]]; lastC = q[1]; hit = true; } }
      // đường tròn đường kính CD (đường tròn (O)) cắt AC ở E (E ≠ C): một giao điểm, khác điểm đã nằm trên đường tròn
      const rc1 = re('(?<!(?:của|với)\\s+)đường tròn\\s*(?:\\(\\s*(PN)\\s*(?:;[^)]*)?\\)|đường kính\\s+(PN)(PN))\\s+cắt\\s+(?:cạnh\\s+|đường thẳng\\s+|đoạn thẳng\\s+|tia\\s+)?(PN)(PN)\\s+(?:tại|ở)\\s+(?:điểm\\s+)?(PN)(?![A-Za-z])(?!\\s*(?:,|và)\\s*PN)', 'g');
      while ((q = rc1.exec(snt))) {
        let O = q[1] || lastC;
        if (q[2]) {
          const k = [q[2], q[3]].sort().join('');
          if (!diaReg[k]) { const h = helper(); hidden.push(h); cons.push({ name: h, need: [q[2], q[3]], line: h + ' = trungdiem(' + q[2] + ', ' + q[3] + ')', src: '', more: ['duongtron ' + h + ' ' + q[2]] }); diaReg[k] = h; circReg[h] = q[2]; circOn[h] = [q[2], q[3]]; }
          O = diaReg[k]; lastC = O;
        }
        const U = q[4], V = q[5], n = q[6];
        if (!O || circReg[O] === undefined || isDef(n)) continue;
        const on = (c) => (circOn[O] || []).includes(c) || (O === (cir && cir.o) && onC.has(c));
        const ex = on(U) ? U : (on(V) ? V : U);
        add(n, [U, V, O], n + ' = giaotronkhac(' + U + ', ' + V + ', ' + O + ', ' + circReg[O] + ', ' + ex + ')', 'giao với đường tròn', ['doan ' + U + n + ' ' + V + n]);
        (circOn[O] = circOn[O] || []).push(n); hit = true;
      }
      // tia phân giác của góc BAC cắt đường tròn (O) tại D (D khác A) / qua A kẻ đường thẳng song song (vuông góc) với BC cắt (O) tại D
      {
        const onO = (O, c) => (circOn[O] || []).includes(c) || (O === (cir && cir.o) && onC.has(c));
        const rpc2 = re('(?:tia\\s+|đường\\s+)?phân giác\\s+(?:của\\s+)?(?:góc\\s+)?(PN)(PN)(PN)\\s+cắt\\s+(?:lại\\s+)?(?:đường tròn\\s*)?\\(\\s*(PN)\\s*(?:;[^)]*)?\\)\\s+(?:tại|ở)\\s+(?:điểm\\s+)?(?:thứ\\s+(?:hai|2)\\s+)?(PN)(?![A-Za-z])', 'g');
        while ((q = rpc2.exec(snt))) {
          const [X, V, Y, O, n] = [q[1], q[2], q[3], q[4], q[5]]; if (isDef(n) || circReg[O] === undefined || !isDef(V) || !isDef(X) || !isDef(Y)) continue;
          const h = helper(); hidden.push(h);
          add(n, [X, V, Y, O], h + ' = phangiacgoc(' + X + ', ' + V + ', ' + Y + ')\n' + n + ' = giaotronkhac(' + V + ', ' + h + ', ' + O + ', ' + circReg[O] + ', ' + V + ')', 'phân giác cắt đường tròn', ['doan ' + V + n]); onC.add(n); circOn[O] = (circOn[O] || []).concat([n]); hit = true;
        }
        const rq9c = re('(?:qua|từ)\\s+(?:điểm\\s+)?(PN)\\s*,?\\s*(?:kẻ|vẽ|dựng)?\\s*(?:đường thẳng|tia)?\\s*(song song|vuông góc)\\s+với\\s+(?:đường thẳng\\s+|cạnh\\s+)?(PN)(PN)\\s*,?\\s*(?:và\\s+)?cắt\\s+(?:lại\\s+)?(?:đường tròn\\s*)?\\(\\s*(PN)\\s*(?:;[^)]*)?\\)\\s+(?:tại|ở)\\s+(?:điểm\\s+)?(?:thứ\\s+(?:hai|2)\\s+)?(PN)(?![A-Za-z])', 'g');
        while ((q = rq9c.exec(snt))) {
          const [P0, kd, X, Y, O, n] = [q[1], q[2], q[3], q[4], q[5], q[6]]; if (isDef(n) || circReg[O] === undefined || !isDef(P0) || !onO(O, P0)) continue;
          const h = helper(); hidden.push(h);
          add(n, [P0, X, Y, O], (kd === 'song song' ? h + ' = tinhtien(' + P0 + ', ' + X + ', ' + Y + ')' : (() => { const h2 = helper(); hidden.push(h2); return h2 + ' = tinhtien(' + P0 + ', ' + X + ', ' + Y + ')\n' + h + ' = quay(' + h2 + ', ' + P0 + ', 90)'; })()) + '\n' + n + ' = giaotronkhac(' + P0 + ', ' + h + ', ' + O + ', ' + circReg[O] + ', ' + P0 + ')', 'đường qua ' + P0 + ' cắt đường tròn', ['doan ' + P0 + n]); onC.add(n); circOn[O] = (circOn[O] || []).concat([n]); hit = true;
        }
      }
      // "C nằm giữa B và E" (E chưa có): E trên tia BC, qua C; phân giác ngoài tại A cắt đường thẳng BC tại D
      {
        const rbt = re('(?<![A-Za-z])(PN)\\s+nằm giữa\\s+(?:hai\\s+điểm\\s+)?(PN)\\s+và\\s+(PN)(?![A-Za-z])', 'g');
        while ((q = rbt.exec(snt))) {
          const [m, a, b] = [q[1], q[2], q[3]];
          const riengCau = (x) => sentences.filter((y) => new RegExp('(?<![A-Za-z])' + x + "(?![A-Za-z'\\d])").test(y)).length === 1; // điểm chỉ xuất hiện ở câu này
          if (!/thẳng hàng/.test(snt)) continue;
          if (isDef(m) && isDef(a) && !isDef(b) && riengCau(b)) { add(b, [a, m], b + ' = chia(' + a + ', ' + m + ', 1.6)', b + ' nằm trên tia ' + a + m + ', qua ' + m, ['doan ' + a + b]); hit = true; }
          else if (isDef(m) && isDef(b) && !isDef(a) && riengCau(a)) { add(a, [b, m], a + ' = chia(' + b + ', ' + m + ', 1.6)', a + ' nằm trên tia ' + b + m + ', qua ' + m, ['doan ' + a + b]); hit = true; }
        }
        const rpn = re('(?:tia\\s+|đường\\s+)?phân giác ngoài\\s+(?:của\\s+(?:góc\\s+)?|tại\\s+đỉnh\\s+|(?:của\\s+)?(?:tam giác\\s+[A-Z]{3}\\s+)?tại\\s+)(PN)\\s*(?:của\\s+tam giác\\s+[A-Z]{3}\\s+)?cắt\\s+(?:đường thẳng\\s+|cạnh\\s+)?(PN)(PN)\\s+tại\\s+(PN)(?![A-Za-z])', 'g');
        while ((q = rpn.exec(snt))) {
          const [A0, U, V, n] = [q[1], q[2], q[3], q[4]]; if (isDef(n) || !isDef(A0) || !isDef(U) || !isDef(V)) continue;
          const h = helper(), h2 = helper(); hidden.push(h, h2);
          add(n, [A0, U, V], h + ' = phangiacgoc(' + U + ', ' + A0 + ', ' + V + ')\n' + h2 + ' = quay(' + h + ', ' + A0 + ', 90)\n' + n + ' = giao(' + A0 + ', ' + h2 + ', ' + U + ', ' + V + ')', 'phân giác ngoài cắt ' + U + V, ['doan ' + A0 + n]); hit = true;
        }
      }
      // vẽ thêm đường tròn tâm O bán kính b (đồng tâm); đường tròn ngoại tiếp hình chữ nhật / hình vuông; hình quạt; tam giác đồng dạng theo tỉ số k
      {
        const rcc = re('(?:vẽ|dựng)\\s+thêm\\s+đường tròn\\s+tâm\\s+(PN)\\s+bán kính\\s+([^.;,]*)', 'g');
        while ((q = rcc.exec(snt))) {
          const O0 = q[1]; if (!isDef(O0) || circReg[O0] === undefined) continue;
          const nb = (x) => { const m = /(\d+(?:[.,]\d+)?)/.exec(x || ''); return m ? parseFloat(m[1].replace(',', '.')) : null; };
          const a0 = (re('\\(\\s*' + escRe(O0) + '\\s*;\\s*([^)]*)\\)').exec(t) || [])[1];
          const va = nb(a0), vb = nb(q[2]); const rr = va && vb && vb < va ? (3 * vb / va).toFixed(3).replace(/0+$/, '').replace(/\.$/, '') : '1.8';
          cons.push({ name: '', need: [O0], line: '', src: '', more: ['duongtron ' + O0 + ' ' + rr] }); hit = true;
        }
        const rnq = re('đường tròn(?:\\s+tâm\\s+(PN))?\\s+ngoại tiếp\\s+(?:hình chữ nhật|hình vuông)(?:\\s+(?:PN){4})?', 'g');
        while ((q = rnq.exec(snt))) {
          if (base.k !== 'quad' || baseNames.length !== 4) continue;
          const n = q[1] || 'O'; if (isDef(n)) { cons.push({ name: '', need: [n, baseNames[0]], line: '', src: '', more: ['duongtron ' + n + ' ' + baseNames[0]] }); hit = true; continue; }
          add(n, [baseNames[0], baseNames[2]], n + ' = trungdiem(' + baseNames[0] + ', ' + baseNames[2] + ')', 'tâm đường tròn ngoại tiếp (giao hai đường chéo)', ['duongtron ' + n + ' ' + baseNames[0], 'diem ' + n]); hit = true;
        }
        const rqt = re('hình quạt(?:\\s+tròn)?[^.;]*?cung\\s+(PN)(PN)', 'g');
        while ((q = rqt.exec(snt))) { const Oq = lastC; if (!Oq) continue; cons.push({ name: '', need: [Oq, q[1], q[2]], line: '', src: '', more: ['doan ' + Oq + q[1], 'doan ' + Oq + q[2]] }); hit = true; }
        const rsm = re('tam giác\\s+(PN)(PN)(PN)\\s+đồng dạng\\s+(?:với\\s+)?tam giác\\s+(PN)(PN)(PN)\\s+(?:theo\\s+)?tỉ số(?:\\s+đồng dạng)?\\s*(?:k\\s*=\\s*)?(\\d+(?:[.,]\\d+)?)', 'g');
        while ((q = rsm.exec(snt))) {
          const [A1, B1, C1, A0, B0, C0] = [q[1], q[2], q[3], q[4], q[5], q[6]], k0 = Math.min(4, Math.max(0.3, parseFloat(q[7].replace(',', '.'))));
          if (![A0, B0, C0].every(isDef) || [A1, B1, C1].some(isDef)) continue;
          const x = helper(), y = helper(), z = helper(); hidden.push(x, y, z);
          add(A1, [A0, B0, C0], x + ' = chia(' + B0 + ', ' + C0 + ', ' + (1 + 1.4 * Math.max(1, k0)).toFixed(2) + ')\n' + A1 + ' = tinhtien(' + A0 + ', ' + B0 + ', ' + x + ')', 'tam giác đồng dạng đặt bên phải, tỉ số ' + k0, ['diem ' + A1]);
          add(B1, [A1, A0, B0], y + ' = chia(' + A0 + ', ' + B0 + ', ' + k0 + ')\n' + B1 + ' = tinhtien(' + y + ', ' + A0 + ', ' + A1 + ')', 'B′ = A′ + k·AB', ['diem ' + B1]);
          add(C1, [A1, A0, C0], z + ' = chia(' + A0 + ', ' + C0 + ', ' + k0 + ')\n' + C1 + ' = tinhtien(' + z + ', ' + A0 + ', ' + A1 + ')', 'C′ = A′ + k·AC', ['diem ' + C1, 'dagiac ' + A1 + B1 + C1]); hit = true;
        }
      }
      // đường tròn (O) / đường kính BC cắt AB, AC lần lượt tại E, F: mỗi giao điểm là giao điểm khác điểm đã nằm trên đường tròn
      const rc2 = re('(?<!(?:của|với)\\s+)đường tròn\\s*(?:\\(\\s*(PN)\\s*(?:;[^)]*)?\\)|tâm\\s+(PN)(?:\\s+đường kính\\s+(PN)(PN))?|đường kính\\s+(PN)(PN))\\s+cắt\\s+(?:các\\s+)?(?:cạnh\\s+|đường thẳng\\s+|đoạn thẳng\\s+)?(PN)(PN)\\s*(?:,|và)\\s*(?:cạnh\\s+|đường thẳng\\s+|đoạn thẳng\\s+)?(PN)(PN)\\s+(?:lần lượt\\s+|theo thứ tự\\s+|tương ứng\\s+)?(?:tại|ở)\\s+(?:các\\s+)?(?:điểm\\s+)?(PN)\\s*(?:,|và)\\s*(PN)(?![A-Za-z])', 'g');
      while ((q = rc2.exec(snt))) {
        let O = q[1] || q[2], dk = q[3] ? [q[3], q[4]] : q[5] ? [q[5], q[6]] : null;
        if (dk && !(O && circReg[O] !== undefined)) { const k = dk.slice().sort().join(''); if (!diaReg[k]) { const h = helper(); hidden.push(h); cons.push({ name: h, need: dk, line: h + ' = trungdiem(' + dk[0] + ', ' + dk[1] + ')', src: '', more: ['duongtron ' + h + ' ' + dk[0]] }); diaReg[k] = h; circReg[h] = dk[0]; circOn[h] = dk.slice(); } O = diaReg[k]; lastC = O; }
        if (!O || circReg[O] === undefined) continue;
        const on2 = (c) => (circOn[O] || []).includes(c) || (O === (cir && cir.o) && onC.has(c));
        [[q[7], q[8], q[11]], [q[9], q[10], q[12]]].forEach(([U, V, n]) => {
          if (isDef(n)) return; const ex = on2(U) ? U : on2(V) ? V : U, o2 = ex === U ? V : U;
          add(n, [U, V, O], n + ' = giaotronkhac(' + ex + ', ' + o2 + ', ' + O + ', ' + circReg[O] + ', ' + ex + ')', 'đường tròn cắt ' + U + V, ['doan ' + ex + n]); onC.add(n); circOn[O] = (circOn[O] || []).concat([n]);
        }); hit = true;
      }
      // đường tròn (này) cắt các cạnh AB và AC lần lượt tại D và E (khác A)
      // đường tròn (này / (O) / đường kính BC) cắt AB, AC lần lượt tại E và D: giao điểm khác điểm đã nằm trên đường tròn
      const rcc = re('đường tròn\\s*(?:này|\\(\\s*(PN)\\s*\\)|đường kính\\s+(PN)(PN))?\\s+cắt\\s+(?:các\\s+)?(?:cạnh\\s+|đường thẳng\\s+|đoạn thẳng\\s+)?(PN)(PN)\\s*(?:,|và)\\s*(?:cạnh\\s+)?(PN)(PN)\\s+(?:lần lượt\\s+)?tại\\s+(?:các\\s+điểm\\s+|điểm\\s+)?(PN)\\s*(?:,|và)\\s*(PN)', 'g');
      while ((q = rcc.exec(snt))) {
        let O = q[1] || lastC;
        if (q[2]) {
          const k = [q[2], q[3]].sort().join('');
          if (!diaReg[k]) { const h = helper(); hidden.push(h); cons.push({ name: h, need: [q[2], q[3]], line: h + ' = trungdiem(' + q[2] + ', ' + q[3] + ')', src: '', more: ['duongtron ' + h + ' ' + q[2]] }); diaReg[k] = h; circReg[h] = q[2]; circOn[h] = [q[2], q[3]]; }
          O = diaReg[k]; lastC = O;
        }
        const s1 = [q[4], q[5]], s2 = [q[6], q[7]], A0 = s1.find((c) => s2.includes(c)) || s1[0];
        if (!O || circReg[O] === undefined) continue;
        const on = (c) => (circOn[O] || []).includes(c) || (O === (cir && cir.o) && onC.has(c));
        [[s1, q[8]], [s2, q[9]]].forEach(([sg, n]) => {
          if (isDef(n)) return;
          const o2 = sg.find((c) => c !== A0) || sg[1], ex = on(o2) ? o2 : A0;
          add(n, [A0, o2, O], n + ' = giaotronkhac(' + A0 + ', ' + o2 + ', ' + O + ', ' + circReg[O] + ', ' + ex + ')', 'giao với đường tròn');
          (circOn[O] = circOn[O] || []).push(n);
        });
        hit = true;
      }
      // cát tuyến SCD từ điểm S ngoài đường tròn (C nằm giữa S và D)
      const rct = re('cát tuyến\\s+(PN)(PN)(PN)(?![A-Za-z])', 'g');
      while ((q = rct.exec(snt))) {
        const [S, Cc, Dd] = [q[1], q[2], q[3]], O = cOf(snt) || (cir && cir.o);
        if (!O || isDef(Cc) || isDef(Dd)) continue;
        const h = helper(); hidden.push(h);
        // "tia SD nằm giữa hai tia SO và SB": hướng cát tuyến giữa hai tia đó
        const bt = re('tia\\s+' + S + Dd + '\\s+nằm giữa\\s+(?:hai\\s+)?tia\\s+' + S + '(PN)\\s+và\\s+' + S + '(PN)').exec(t);
        const hl = bt ? h + ' = chia(' + bt[1] + ', ' + bt[2] + ', 0.55)' : h + ' = quay(' + O + ', ' + S + ', 14)';
        add(Cc, [S, O].concat(bt ? [bt[1], bt[2]] : []), hl + '\n' + Cc + ' = giaotron(' + S + ', ' + h + ', ' + O + ', ' + circReg[O] + ', 1)\n' + Dd + ' = giaotron(' + S + ', ' + h + ', ' + O + ', ' + circReg[O] + ', 2)', 'cát tuyến', ['doan ' + S + Dd]);
        cons.push({ name: Dd, need: [Cc], line: '', src: '', more: [] }); onC.add(Cc); onC.add(Dd); hit = true;
      }
      // điểm trên cung nhỏ / cung lớn BC
      const rcg = re('(PN)\\s+(?:di động\\s+|bất k[ìỳ]\\s+)?(?:nằm\\s+)?(?:trên|thuộc)\\s+cung\\s+(nhỏ|lớn)\\s+(PN)(PN)', 'g');
      while ((q = rcg.exec(snt))) {
        const n = q[1], O = cOf(snt) || (cir && cir.o); if (isDef(n) || !O) continue;
        const h = helper(); hidden.push(h);
        const hl = q[2] === 'nhỏ' ? h + ' = chia(' + q[3] + ', ' + q[4] + ', 0.38)' : helper() + ' = chia(' + q[3] + ', ' + q[4] + ', 0.62)';
        const line = q[2] === 'nhỏ' ? hl + '\n' + n + ' = dat(' + O + ', ' + h + ', ' + O + ', ' + q[3] + ')' : hl + '\n' + h + ' = doixung(Z' + hid + ', ' + O + ')\n' + n + ' = dat(' + O + ', ' + h + ', ' + O + ', ' + q[3] + ')';
        if (q[2] !== 'nhỏ') hidden.push('Z' + hid);
        add(n, [q[3], q[4], O], line, 'điểm trên cung'); onC.add(n); hit = true;
      }
      // đường thẳng XY cắt đường tròn (O) tại (điểm thứ hai) N (N khác X); "N là giao điểm của đường thẳng EF và (O)"
      const rxc = re('(?<!(?:song song|vuông góc) với\\s+(?:đường thẳng\\s+|cạnh\\s+)?)(?:(?:đoạn thẳng|đường thẳng|tia)\\s+)?(?<![A-Za-z])(PN)(PN)\\s+cắt\\s+(?:lại\\s+)?(?:đường tròn\\s*)?(\\(\\s*PN\\s*(?:;[^)]*)?\\)|đường tròn(?:\\s+này)?)\\s+tại\\s+(?:điểm\\s+)?(?:thứ hai\\s+)?(?:là\\s+)?(?:điểm\\s+)?(PN)(?![A-Za-z])', 'g');
      const rxg = re('(PN)\\s+là\\s+giao điểm\\s+(?:thứ hai\\s+)?của\\s+(?:đường thẳng\\s+|tia\\s+|đoạn thẳng\\s+)?(PN)(PN)\\s+(?:và|với)\\s+(?:đường tròn\\s*)?(\\(\\s*PN\\s*(?:;[^)]*)?\\))', 'g');
      const lineCirc = (X, Y, cs, n) => {
        const O = cOf(cs); if (!O || isDef(n) || !isDef(X) || !isDef(Y)) return false;
        const R = circReg[O];
        let line;
        const bw = re('(PN)\\s+nằm giữa\\s+' + n + '\\s+và\\s+(PN)|(PN)\\s+nằm giữa\\s+(PN)\\s+và\\s+' + n).exec(t);
        if (bw) { const mid = bw[1] || bw[3], far = bw[2] || bw[4]; line = n + ' = giaotron(' + far + ', ' + mid + ', ' + O + ', ' + R + ', 2)'; }
        else if (onC.has(X) && O === (cir && cir.o)) line = n + ' = giaotronkhac(' + X + ', ' + Y + ', ' + O + ', ' + R + ', ' + X + ')';
        else if (onC.has(Y) && O === (cir && cir.o)) line = n + ' = giaotronkhac(' + X + ', ' + Y + ', ' + O + ', ' + R + ', ' + Y + ')';
        else line = n + ' = giaotron(' + X + ', ' + Y + ', ' + O + ', ' + R + ', 2)';
        add(n, [X, Y, O], line, 'giao với đường tròn', ['doan ' + X + n + ' ' + Y + n]); if (O === (cir && cir.o)) onC.add(n);
        return true;
      };
      while ((q = rxc.exec(snt))) if (lineCirc(q[1], q[2], q[3], q[4])) hit = true;
      while ((q = rxg.exec(snt))) if (lineCirc(q[2], q[3], q[4], q[1])) hit = true;
      // qua B kẻ đường thẳng song song (vuông góc) với AC, cắt đường tròn (O) tại điểm thứ hai D
      const rqc = re('qua\\s+(?:điểm\\s+)?(PN)\\s*,?\\s*(?:kẻ|vẽ)?\\s*(?:đường thẳng|tia)?\\s*(song song|vuông góc)\\s+với\\s+(?:đường thẳng\\s+)?(PN)(PN)\\s*,?\\s*(?:và\\s+)?cắt\\s+(?:đường tròn\\s*)?(\\(\\s*PN\\s*\\))\\s+tại\\s+(?:điểm\\s+)?(?:thứ hai\\s+)?(?:là\\s+)?(?:điểm\\s+)?(PN)', 'g');
      while ((q = rqc.exec(snt))) {
        const P0 = q[1], [X, Y] = [q[3], q[4]], n = q[6], O = cOf(q[5]); if (isDef(n) || !O) continue;
        const h = helper(), h2 = helper(); hidden.push(h, h2);
        const hl = q[2] === 'song song' ? h + ' = tinhtien(' + P0 + ', ' + X + ', ' + Y + ')\n' + h2 + ' = chia(' + P0 + ', ' + h + ', 1)' : h2 + ' = tinhtien(' + P0 + ', ' + X + ', ' + Y + ')\n' + h + ' = quay(' + h2 + ', ' + P0 + ', 90)';
        add(n, [P0, X, Y, O], hl + '\n' + n + ' = giaotronkhac(' + P0 + ', ' + h + ', ' + O + ', ' + circReg[O] + ', ' + P0 + ')', 'đường song song cắt đường tròn', ['doan ' + P0 + n]);
        if (O === (cir && cir.o)) onC.add(n); hit = true;
      }
      // qua O kẻ đường thẳng vuông góc (song song) với AB (tại G) và cắt tia BC (đường thẳng XY / tiếp tuyến tại A của đường tròn) tại E
      const rq9 = re('(?:qua|từ)\\s+(?:điểm\\s+)?(PN)\\s*,?\\s*(?:kẻ|vẽ|dựng)?\\s*(?:đường thẳng|tia)?\\s*(song song|vuông góc)\\s+với\\s+(?:đường thẳng\\s+)?(PN)(PN)(?:\\s+tại\\s+(?:điểm\\s+)?(PN))?\\s*,?\\s*(?:và\\s+)?cắt\\s+(?:(?:tia|đường thẳng|cạnh|đoạn thẳng)\\s+(PN)(PN)|tiếp tuyến\\s+tại\\s+(PN)(?:\\s+của\\s+(?:đường tròn\\s*)?(?:\\(\\s*PN\\s*(?:;[^)]*)?\\))?)?)\\s*,?\\s+(?:tại|ở)\\s+(?:điểm\\s+)?(PN)', 'g');
      while ((q = rq9.exec(snt))) {
        const P0 = q[1], X = q[3], Y = q[4], G0 = q[5], U = q[6], V = q[7], T = q[8], W = q[9];
        if (isDef(W)) continue;
        const h = helper(), h2 = helper(); hidden.push(h, h2);
        const hl = q[2] === 'song song' ? h + ' = tinhtien(' + P0 + ', ' + X + ', ' + Y + ')' : h2 + ' = tinhtien(' + P0 + ', ' + X + ', ' + Y + ')\n' + h + ' = quay(' + h2 + ', ' + P0 + ', 90)';
        if (G0 && q[2] === 'vuông góc' && !isDef(G0)) { add(G0, [P0, X, Y], G0 + ' = chan(' + P0 + ', ' + X + ', ' + Y + ')', 'chân đường vuông góc', ['doan ' + P0 + G0], ['vuong ' + P0 + G0 + X]); }
        if (U) add(W, [P0, X, Y, U, V], hl + '\n' + W + ' = giao(' + P0 + ', ' + h + ', ' + U + ', ' + V + ')', 'đường vuông góc / song song cắt đường thẳng', ['doan ' + P0 + W]);
        else if (T && lastC) { const th = tanAt(T, lastC); add(W, [P0, X, Y, T, lastC], hl + '\n' + W + ' = giao(' + P0 + ', ' + h + ', ' + T + ', ' + th[0] + ')', 'đường thẳng cắt tiếp tuyến', ['doan ' + P0 + W, 'doan ' + T + W]); }
        else continue;
        hit = true;
      }
      // tia phân giác góc A cắt cạnh BC tại D và cắt đường tròn (O) tại M
      const rpc = re('phân giác\\s+(?:của\\s+)?(?:góc\\s+)?((?:PN){3}|PN)\\s+cắt\\s+(?:cạnh\\s+)?(PN)(PN)\\s+tại\\s+(?:điểm\\s+)?(PN)\\s+và\\s+cắt\\s+(?:đường tròn\\s*)?(\\(\\s*PN\\s*\\))\\s+tại\\s+(?:điểm\\s+)?(PN)', 'g');
      while ((q = rpc.exec(snt))) {
        const g3 = namesIn(q[1]), V = g3.length === 3 ? g3[1] : g3[0], O = cOf(q[5]), n = q[6];
        if (isDef(n) || !O) continue;
        // D có thể chưa dựng ở bước này (mẫu "phân giác … cắt BC tại D" xử lý sau): cần D
        if (!isDef(q[4])) add(q[4], [V, q[2], q[3]], q[4] + ' = phangiacgoc(' + [q[2], V, q[3], q[2], q[3]].join(', ') + ')', 'phân giác', ['doan ' + V + q[4], 'goc ' + q[2] + V + q[4] + ' ' + q[4] + V + q[3]]);
        add(n, [V, q[4], O], n + ' = giaotronkhac(' + V + ', ' + q[4] + ', ' + O + ', ' + circReg[O] + ', ' + V + ')', 'phân giác cắt đường tròn', ['doan ' + q[4] + n]);
        if (O === (cir && cir.o)) onC.add(n); hit = true;
      }
      // M là điểm chính giữa (của) cung nhỏ / cung lớn BC
      const rcm = re('(PN)\\s+là\\s+điểm chính giữa\\s+(?:của\\s+)?cung\\s+(?:(nhỏ|lớn)\\s+)?(PN)(PN)|điểm chính giữa\\s+(PN)\\s+(?:của\\s+)?cung\\s+(?:(nhỏ|lớn)\\s+)?(PN)(PN)', 'g');
      while ((q = rcm.exec(snt))) {
        const n = q[1] || q[5], kind = q[2] || q[6] || 'nhỏ', B0 = q[3] || q[7], C0 = q[4] || q[8], O = cOf(snt) || (cir && cir.o);
        if (!O || isDef(n)) continue;
        // trung điểm dây → tia từ tâm qua đó cắt cung nhỏ; cung lớn: điểm đối xứng qua tâm
        const h = helper(), h2 = helper(); hidden.push(h, h2);
        const line = h + ' = trungdiem(' + B0 + ', ' + C0 + ')\n' + (kind === 'nhỏ' ? n + ' = dat(' + O + ', ' + h + ', ' + O + ', ' + B0 + ')' : h2 + ' = dat(' + O + ', ' + h + ', ' + O + ', ' + B0 + ')\n' + n + ' = doixung(' + h2 + ', ' + O + ')');
        add(n, [B0, C0, O], line, 'điểm chính giữa cung');
        onC.add(n); hit = true;
      }
      // tiếp tuyến tại C cắt (hai) tiếp tuyến tại A và B lần lượt tại M và N
      const rt3 = re('tiếp tuyến\\s+tại\\s+(PN)\\s+cắt\\s+(?:hai\\s+)?(?:các\\s+)?tiếp tuyến\\s+tại\\s+(PN)\\s+và\\s+(PN)[^.;]*?lần lượt\\s+tại\\s+(?:điểm\\s+)?(PN)\\s+và\\s+(PN)', 'g');
      while ((q = rt3.exec(snt))) {
        const O = cOf(snt) || (cir && cir.o); if (!O) continue;
        const tc = tanAt(q[1], O), ta = tanAt(q[2], O), tb = tanAt(q[3], O);
        [[ta, q[4], q[2]], [tb, q[5], q[3]]].forEach(([tx, n, X]) => add(n, [tc[1], tx[1]], n + ' = giao(' + tc.join(', ') + ', ' + tx.join(', ') + ')', 'giao hai tiếp tuyến', ['doan ' + X + n]));
        cons.push({ name: '', need: [q[4], q[5]], line: '', src: '', more: ['doan ' + q[4] + q[5]] }); hit = true; tanDone = true;
      }
      // tiếp tuyến tại D (của đường tròn (O)) cắt (đường thẳng) BC tại K
      const rtk = re('tiếp tuyến\\s+tại\\s+(?:điểm\\s+)?(PN)\\s+(?:của\\s+(?:đường tròn\\s*)?(\\(\\s*PN\\s*(?:;[^)]*)?\\))\\s+)?cắt\\s+(?:đường thẳng\\s+|cạnh\\s+|tia\\s+|đoạn thẳng\\s+)?(PN)(PN)\\s+tại\\s+(?:điểm\\s+)?(PN)(?![A-Za-z])', 'g');
      while ((q = rtk.exec(snt))) {
        const O = cOf(q[2] || snt), n = q[5]; if (!O || isDef(n) || (cir && cir.o === O)) continue; // đường tròn chính: xử lý ở mẫu "tiếp tuyến tại …" phía dưới (vẽ tia)
        const tx = tanAt(q[1], O);
        add(n, [tx[1], q[3], q[4]], n + ' = giao(' + tx.join(', ') + ', ' + q[3] + ', ' + q[4] + ')', 'giao của tiếp tuyến', ['doan ' + q[1] + n + ' ' + q[3] + n + ' ' + q[4] + n]); hit = true; tanDone = true;
      }
      // tia đối của tia EC cắt tiếp tuyến tại B (của (O)) tại S
      const rtd = re('tia đối của tia\\s+(PN)(PN)\\s+cắt\\s+tiếp tuyến\\s+tại\\s+(PN)[^.;]*?\\s+tại\\s+(?:điểm\\s+)?(PN)(?![A-Za-z])', 'g');
      while ((q = rtd.exec(snt))) {
        const O = cOf(snt) || (cir && cir.o), n = q[4]; if (!O || isDef(n)) continue;
        const tb = tanAt(q[3], O);
        add(n, [q[1], q[2], tb[1]], n + ' = giao(' + q[1] + ', ' + q[2] + ', ' + tb.join(', ') + ')', 'giao với tiếp tuyến', ['doan ' + q[2] + n + ' ' + q[3] + n]); hit = true; tanDone = true;
      }
      // hai đường tròn: tiếp tuyến chung ngoài (trong) BC, B thuộc (O), C thuộc (O')
      const rtc = re('tiếp tuyến chung\\s+(ngoài|trong)?\\s*(PN)(PN)(?![A-Za-z])', 'g');
      while (base.c2 && (q = rtc.exec(snt))) {
        const ks = Object.keys(base.c2), [x1, , ra] = base.c2[ks[0]], [x2, , rb] = base.c2[ks[1]], d = x2 - x1;
        let [B0, C0] = [q[2], q[3]];
        const own = re('(PN)\\s*(?:∈|thuộc)\\s*\\(\\s*(PN)').exec(t); if (own && own[1] === C0 && own[2] === ks[0]) [B0, C0] = [C0, B0];
        if (isDef(B0) || isDef(C0)) continue;
        const inner = q[1] === 'trong', ph = Math.acos(inner ? (ra + rb) / d : (ra - rb) / d);
        if (!isFinite(ph)) continue;
        const pB = [x1 + ra * Math.cos(ph), ra * Math.sin(ph)], pC = inner ? [x2 - rb * Math.cos(ph), -rb * Math.sin(ph)] : [x2 + rb * Math.cos(ph), rb * Math.sin(ph)];
        add(B0, [], B0 + ' = (' + r2(pB[0]) + ', ' + r2(pB[1]) + ')', 'tiếp tuyến chung', ['doan ' + B0 + C0 + ' ' + ks[0] + B0 + ' ' + ks[1] + C0, 'vuong ' + ks[0] + B0 + C0 + ' ' + ks[1] + C0 + B0]);
        add(C0, [], C0 + ' = (' + r2(pC[0]) + ', ' + r2(pC[1]) + ')', 'tiếp tuyến chung');
        hit = true;
      }
      // tiếp tuyến Ax tại điểm A của đường tròn (tên tia viết thường)
      // (các) tiếp tuyến Ax và By: hai tiếp tuyến tại hai đầu đường kính vẽ về cùng một phía như hình SGK
      const rtx = re('tiếp tuyến\\s+((?:PN)(?:PN)(?:\\s*(?:,|và)\\s*(?:PN)(?:PN))*)(?![A-Za-z])', 'g');
      while ((q = rtx.exec(snt))) {
        const O = cOf(snt) || (cir && cir.o);
        listPairs(q[1]).map(namesIn).forEach(([A0, X]) => {
          if (!O || !X || !lcLabel[X] || isDef(X) || !(onC.has(A0) || isDef(A0))) return;
          const sg = base.dia && A0 === base.dia[1] ? -90 : 90;
          add(X, [A0, O], X + ' = quay(' + O + ', ' + A0 + ', ' + sg + ')', 'tiếp tuyến', ['doan ' + A0 + X, 'vuong ' + O + A0 + X]); hit = true;
        });
      }
      // tiếp tuyến tại M cắt Ax, By (hai đường thẳng) lần lượt tại C và D
      const rt2l = re('tiếp tuyến\\s+tại\\s+(?:điểm\\s+)?(PN)\\s+(?:của\\s+[^,]*?\\s+)?cắt\\s+(?:các\\s+(?:tiếp tuyến|đường thẳng)\\s+)?(PN)(PN)\\s*(?:,|và)\\s*(PN)(PN)\\s+(?:lần lượt\\s+)?tại\\s+(?:điểm\\s+)?(PN)\\s*(?:,|và)\\s*(PN)', 'g');
      while ((q = rt2l.exec(snt))) {
        const O = cOf(snt) || (cir && cir.o); if (!O) continue;
        const tm = tanAt(q[1], O);
        [[q[2], q[3], q[6]], [q[4], q[5], q[7]]].forEach(([U, V, n]) => {
          // tia Ax (tên chữ thường) đã dựng ngắn: hướng chuyển sang điểm phụ, đầu tia x đặt quá giao điểm để chữ x ở cuối nét
          let dir = V; const cx = cons.find((c) => c.name === V && /= quay\(/.test(c.line));
          if (cx && lcLabel[V]) {
            dir = helper(); hidden.push(dir);
            cons.push({ name: dir, need: cx.need, line: cx.line.replace(new RegExp('^' + V + ' ='), dir + ' ='), src: '', more: [] });
            cx.line = V + ' = chia(' + U + ', ' + n + ', 1.3)'; cx.need = [U, n];
          }
          add(n, [tm[1], U, dir], n + ' = giao(' + tm.join(', ') + ', ' + U + ', ' + dir + ')', 'giao của tiếp tuyến', ['doan ' + U + n]);
        });
        cons.push({ name: '', need: [q[6], q[7]], line: '', src: '', more: ['doan ' + q[6] + q[7]] }); hit = true; tanDone = true;
      }
      // đẳng thức vectơ cho một điểm chưa có: MA + MB + 2MC = 0, AM = 2MB, 3MB + MC = 0, AM + 2BM − CM = 0
      {
        const CO = '(?:\\d+(?:[.,]\\d+)?|\\(\\d+\\)/\\(\\d+\\))';
        const TERM = '([+-]?)\\s*(' + CO + ')?\\s*\\*?\\s*vectơ\\s*(PN)(PN)';
        const SIDE = '(?:[+-]?\\s*' + CO + '?\\s*\\*?\\s*vectơ\\s*(?:PN)(?:PN)\\s*)+';
        const reEq = re('(' + SIDE + ')=\\s*(' + SIDE + '|\\\\vec\\s*0|0)', 'g');
        let qe;
        while ((qe = reEq.exec(snt))) {
          const terms = [];
          const grab = (s, sign) => { const r = re(TERM, 'g'); let u; while ((u = r.exec(s))) { const c = u[2] ? numEval(u[2]) : 1; if (c == null) return false; terms.push({ c: sign * (u[1] === '-' ? -1 : 1) * c, P: u[3], Q: u[4] }); } return true; };
          if (!grab(qe[1], 1) || !grab(/vectơ/.test(qe[2]) ? qe[2] : '', -1)) continue;
          const unk = [...new Set(terms.flatMap((x) => [x.P, x.Q]))].filter((n) => !isDef(n));
          if (unk.length !== 1) continue;
          const n = unk[0], wt = {}; let a = 0;
          terms.forEach(({ c, P, Q }) => { if (Q === n) a += c; else wt[Q] = (wt[Q] || 0) + c; if (P === n) a -= c; else wt[P] = (wt[P] || 0) - c; });
          if (Math.abs(a) < 1e-12) continue;
          // a·n + Σ w·X = 0  →  n = Σ (−w/a)·X  (tổng trọng số bằng 1)
          const ks = Object.keys(wt).filter((X) => Math.abs(wt[X]) > 1e-12);
          add(n, ks, n + ' = tohop(' + ks.map((X) => r2(-wt[X] / a) + ', ' + X).join(', ') + ')', 'đẳng thức vectơ', ['diem ' + n]);
          hit = true;
        }
      }
      // hình bình hành (chữ nhật, thoi, vuông) ABCD tâm O
      // "hình vuông ABCD tâm O", "hình vuông ABCD cạnh a, tâm O", "… có tâm là O"
      const rtam = re('(?:hình vuông|hình chữ nhật|hình bình hành|hình thoi)\\s+([A-Z]{4})\\s+(?:[^.;]{0,30}?,\\s*)?(?:có\\s+)?tâm\\s+(?:là\\s+)?(PN)(?![A-Za-z])', 'g');
      while ((q = rtam.exec(snt))) { const ns = q[1].split(''), n = q[2]; if (!isDef(n)) { add(n, ns, n + ' = giao(' + ns[0] + ', ' + ns[2] + ', ' + ns[1] + ', ' + ns[3] + ')', 'tâm', ['doan ' + ns[0] + ns[2] + ' ' + ns[1] + ns[3], 'diem ' + n]); hit = true; } }
      // điểm M tuỳ ý (không nằm trên đường nào): đặt ngoài hình, phía trên bên phải
      const rfree = re('(?:với\\s+mọi\\s+điểm\\s+(PN)|điểm\\s+(PN)\\s+(?:tùy ý|tuỳ ý|bất kì|bất kỳ)|(PN)\\s+là\\s+(?:một\\s+)?điểm\\s+(?:tùy ý|tuỳ ý|bất kì|bất kỳ))(?!\\s+(?:trên|thuộc|nằm))', 'g');
      while ((q = rfree.exec(snt))) {
        const n = q[1] || q[2] || q[3]; if (isDef(n)) continue;
        // "Trên đoạn MI, lấy điểm K tùy ý": điểm nằm trên đoạn / cạnh / tia / đường thẳng đã nêu, không phải điểm ngoài hình
        if (re('(?:trên|thuộc)\\s+(?:đoạn thẳng|đoạn|cạnh|tia|đường thẳng|nửa đường tròn|đường tròn|cung)\\s').test(snt) || re(n + '\\s+(?:nằm\\s+)?(?:trên|thuộc|trong)\\s').test(snt)) continue;
        const vs = Object.values(P); if (!vs.length) continue;
        const xs = vs.map((v) => v[0]), ys = vs.map((v) => v[1]), sp = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys), 1);
        add(n, [], n + ' = (' + r2((Math.min(...xs) + Math.max(...xs)) / 2 + 0.2 * sp) + ', ' + r2(Math.max(...ys) + 0.45 * sp) + ')', 'điểm tuỳ ý', ['diem ' + n]); hit = true;
      }
      // giao với trục toạ độ: "C nằm trên trục Ox sao cho A, B, C thẳng hàng", "giao điểm M của đường thẳng AB với trục tung Oy"
      const axisPts = (ax) => { const h1 = helper(), h2 = helper(); hidden.push(h1, h2); return [h1, h2, h1 + ' = (0, 0)\n' + h2 + (/x|hoành/.test(ax) ? ' = (1, 0)' : ' = (0, 1)')]; };
      const rax1 = re('(PN)\\s+(?:nằm\\s+)?(?:trên|thuộc)\\s+trục\\s+(Ox|Oy|hoành|tung)[^.;]*?sao cho\\s+(PN)\\s*,\\s*(PN)\\s*,\\s*(PN)\\s+thẳng hàng', 'g');
      while ((q = rax1.exec(snt))) { const n = q[1], two = [q[3], q[4], q[5]].filter((c) => c !== n); if (isDef(n) || two.length !== 2) continue; const [h1, h2, ln] = axisPts(q[2]); add(n, two, ln + '\n' + n + ' = giao(' + two.join(', ') + ', ' + h1 + ', ' + h2 + ')', 'giao với trục', ['doan ' + two[0] + n + ' ' + two[1] + n, 'diem ' + n]); hit = true; }
      const rax2 = re('giao điểm\\s+(PN)\\s+của\\s+(?:đường thẳng\\s+)?(PN)(PN)\\s+(?:với|và)\\s+trục\\s+(Ox|Oy|hoành|tung)', 'g');
      while ((q = rax2.exec(snt))) { const n = q[1]; if (isDef(n)) continue; const [h1, h2, ln] = axisPts(q[4]); add(n, [q[2], q[3]], ln + '\n' + n + ' = giao(' + q[2] + ', ' + q[3] + ', ' + h1 + ', ' + h2 + ')', 'giao với trục', ['doan ' + q[2] + n + ' ' + q[3] + n, 'diem ' + n]); hit = true; }
      // tia phân giác Oz (của góc xOy); "góc xOy có tia phân giác Ot"
      // "tia phân giác Oz (của góc xOy)"; "Oz là (tia) phân giác (của góc xOy)"
      // ("Ot là tia phân giác của xOz" — thiếu chữ góc — vẫn là góc xOz, không phải góc của đề)
      const rpz = re('tia phân giác\\s+(PN)(PN)(?:\\s+của\\s+(?:góc\\s+)?(PN)(PN)(PN)(?![A-Za-z]))?|(?<![A-Za-z])(PN)(PN)\\s+là\\s+(?:tia\\s+)?(?:đường\\s+)?phân giác(?:\\s+(?:của\\s+)?(?:góc\\s+)?(PN)(PN)(PN)(?![A-Za-z]))?', 'g');
      while ((q = rpz.exec(snt))) {
        if (q[6]) q = [q[0], q[6], q[7], q[8], q[9], q[10]];
        const O = q[1], Z = q[2], A0 = q[3] || (base.k === 'ang' ? base.a : ''), B0 = q[5] || (base.k === 'ang' ? base.b : '');
        if (isDef(Z) || !A0 || !B0 || (q[4] && q[4] !== O)) continue;
        // góc của tam giác (tứ giác): "tia phân giác AD của góc BAC" — D nằm trên cạnh đối diện BC
        if (baseNames.includes(O) && baseNames.includes(A0) && baseNames.includes(B0)) add(Z, [A0, O, B0], Z + ' = phangiacgoc(' + [A0, O, B0, A0, B0].join(', ') + ')', 'tia phân giác', ['doan ' + O + Z, 'goc ' + A0 + O + Z + ' ' + Z + O + B0]);
        else add(Z, [A0, O, B0], Z + ' = phangiacgoc(' + A0 + ', ' + O + ', ' + B0 + ')', 'tia phân giác', ['doan ' + O + Z, 'goc ' + A0 + O + Z + ' ' + Z + O + B0]);
        hit = true;
      }
      // "đoạn thẳng AB có trung điểm (là) O"
      const rmo = re('((?:PN){2})\\s+có\\s+trung điểm\\s+(?:là\\s+)?(PN)(?![A-Za-z])', 'g');
      while ((q = rmo.exec(snt))) { const sg = namesIn(q[1]), n = q[2]; if (!isDef(n)) { onSeg[n] = sg; add(n, sg, n + ' = trungdiem(' + sg.join(', ') + ')', 'trung điểm', ['bang ' + sg[0] + n + ' ' + n + sg[1] + ' = #']); hit = true; } }
      // O là trung điểm của AB và CD (hai đoạn chung trung điểm): AB đã có thì O = trung điểm AB; CD vẽ xiên qua O
      {
        const r2m = re('(?<![A-Za-z])(PN)\\s+là\\s+trung điểm\\s+(?:của\\s+)?(?:hai\\s+đoạn(?:\\s+thẳng)?\\s+)?(PN)(PN)\\s+và\\s+(?:đoạn\\s+(?:thẳng\\s+)?)?(PN)(PN)(?![A-Za-z])', 'g');
        while ((q = r2m.exec(snt))) {
          const O = q[1], S1 = [q[2], q[3]], S2 = [q[4], q[5]];
          if (S1.some((c) => !isDef(c)) || (isDef(S2[0]) && isDef(S2[1]))) continue;
          if (!isDef(O)) { add(O, S1, O + ' = trungdiem(' + S1.join(', ') + ')', 'trung điểm', ['bang ' + S1[0] + O + ' ' + O + S1[1] + ' = #']); onSeg[O] = S1; }
          if (!isDef(S2[0]) && !isDef(S2[1])) { const h = helper(); hidden.push(h); add(S2[0], [S1[0], S1[1], O], h + ' = quay(' + S1[1] + ', ' + O + ', 62)\n' + S2[0] + ' = chia(' + O + ', ' + h + ', 0.8)', 'đầu đoạn thứ hai qua trung điểm', ['doan ' + S2[0] + S2[1]]); }
          const [a, b] = isDef(S2[0]) ? S2 : [S2[1], S2[0]];
          if (!isDef(b)) add(b, [a, O], b + ' = doixung(' + a + ', ' + O + ')', 'đối xứng qua trung điểm', ['bang ' + a + O + ' ' + O + b + ' = #', 'doan ' + S2[0] + S2[1]]);
          hit = true;
        }
      }
      // ===== Quy tắc vẽ hình lớp 7 (tam giác bằng nhau, cân, đều, các đường đồng quy) =====
      // nửa mặt phẳng trong câu: "bờ UV (không) chứa W", "(không) chứa W bờ UV", "còn lại" (ngược với nửa trước), "phía ngoài tam giác"
      const nuaMP = (s) => {
        let h = re('nửa mặt phẳng\\s+bờ\\s+(?:là\\s+)?(?:đường thẳng\\s+)?(PN)(PN)\\s+(không\\s+)?chứa\\s+(?:điểm\\s+)?(PN)').exec(s);
        if (h) return (lastMP = { U: h[1], V: h[2], W: h[4], cung: !h[3] });
        h = re('nửa mặt phẳng\\s+(không\\s+)?chứa\\s+(?:điểm\\s+)?(PN)\\s+bờ\\s+(?:là\\s+)?(?:đường thẳng\\s+)?(PN)(PN)').exec(s);
        if (h) return (lastMP = { U: h[3], V: h[4], W: h[2], cung: !h[1] });
        if (/nửa mặt phẳng\s+còn lại/.test(s) && lastMP) return Object.assign({}, lastMP, { cung: !lastMP.cung });
        return null;
      };
      // phía ngoài tam giác: điểm mới trên đường XZ khác phía với đỉnh còn lại của tam giác
      const ngoaiTG = (X, Z) => { const tr = tris.find((t3) => t3.includes(X) && t3.includes(Z)) || baseNames.join(''); const W = tr.split('').find((c) => c !== X && c !== Z); return W ? { U: X, V: Z, W, cung: false } : null; };
      // "AD vuông góc và bằng AB", "vẽ Ax ⊥ AB và AD = AB", "dựng AD ⊥ AB, AD = AB" (theo nửa mặt phẳng / phía ngoài tam giác)
      {
        const mp = nuaMP(snt), ngoai = /phía ngoài|bên ngoài/.test(snt);
        const r1v = re('(PN)(PN)\\s+vuông góc\\s+và\\s+bằng\\s+(PN)(PN)', 'g');
        while ((q = r1v.exec(snt))) {
          const X = q[1], n = q[2], Z = q[3] === X ? q[4] : q[4] === X ? q[3] : null;
          if (!Z || isDef(n)) continue;
          const ph = mp || (ngoai ? ngoaiTG(X, Z) : null);
          add(n, [X, Z], n + ' = quay(' + Z + ', ' + X + ', 90)', 'vuông góc và bằng', ['doan ' + X + n, 'vuong ' + n + X + Z, 'bang ' + X + n + ' ' + X + Z + ' = #']);
          if (ph) chonPhia.push({ n, flip: [n], U: ph.U, V: ph.V, W: ph.W, cung: ph.cung });
          hit = true;
        }
        const r2v = re('(?:vẽ|dựng|kẻ)\\s+(?:tia\\s+)?(PN)(PN)\\s*(?:⊥|vuông góc(?:\\s+với)?)\\s*(?:cạnh\\s+|đường thẳng\\s+)?(PN)(PN)\\s*(?:,|và)\\s*(?:trên\\s+(?:tia\\s+)?(?:PN)(?:PN)\\s+)?(?:lấy\\s+(?:điểm\\s+)?)?(PN)(PN)\\s*=\\s*(PN)(PN)', 'g');
        while ((q = r2v.exec(snt))) {
          const X = q[1], Z = q[3] === X ? q[4] : q[4] === X ? q[3] : null, n = q[5] === X ? q[6] : null;
          if (!Z || !n || isDef(n) || ![q[7], q[8]].includes(X)) continue;
          const ph = mp || (ngoai ? ngoaiTG(X, Z) : null);
          add(n, [X, Z], n + ' = quay(' + Z + ', ' + X + ', 90)', 'vuông góc và bằng', ['doan ' + X + n, 'vuong ' + n + X + Z, 'bang ' + X + n + ' ' + X + Z + ' = #']);
          if (ph) chonPhia.push({ n, flip: [n], U: ph.U, V: ph.V, W: ph.W, cung: ph.cung });
          // tia Ax (tên chữ thường) chứa D: vẽ tia quá D một chút
          if (q[2] !== n && lcLabel[q[2]] && !isDef(q[2])) { add(q[2], [X, n], q[2] + ' = chia(' + X + ', ' + n + ', 1.3)', 'tia', ['doan ' + n + q[2]]); }
          hit = true;
        }
      }
      // nửa mặt phẳng nêu trong câu chỉ dùng cho cạnh đáy của nó (cùng đường thẳng); cạnh đáy khác mà "không chứa …" → phía ngoài tam giác
      const phiaTG = (mp, ngoai, X, Z) => { if (mp && (mp.cung || ([X, Z].includes(mp.U) && [X, Z].includes(mp.V)))) return mp; return mp || ngoai || /không chứa/.test(snt) ? ngoaiTG(X, Z) : null; };
      // tam giác vuông cân ABD tại A (A, B đã có): D = quay(B, A, 90) về phía đã nêu
      {
        const mp = nuaMP(snt), ngoai = /phía ngoài|bên ngoài/.test(snt);
        const rvc = re('tam giác\\s+(PN)(PN)(PN)\\s+vuông cân\\s+tại\\s+(PN)(?![A-Za-z])', 'g');
        while ((q = rvc.exec(snt))) {
          const ns3 = [q[1], q[2], q[3]], A0 = q[4], moi = ns3.filter((c) => !isDef(c) && c !== A0);
          if (moi.length !== 1 || !ns3.includes(A0) || !isDef(A0)) continue;
          const n = moi[0], Z = ns3.find((c) => c !== A0 && c !== n); if (!Z || !isDef(Z)) continue;
          const ph = phiaTG(mp, ngoai, A0, Z);
          add(n, [A0, Z], n + ' = quay(' + Z + ', ' + A0 + ', 90)', 'tam giác vuông cân', ['doan ' + A0 + n + ' ' + Z + n, 'vuong ' + n + A0 + Z, 'bang ' + A0 + n + ' ' + A0 + Z + ' = #']);
          if (ph) chonPhia.push({ n, flip: [n], U: ph.U, V: ph.V, W: ph.W, cung: ph.cung });
          hit = true;
        }
      }
      // tam giác đều ABN trên nửa mặt phẳng bờ AB (không) chứa C; tam giác BCM cân tại M có góc ở đáy 15° (phía ngoài)
      {
        const mp = nuaMP(snt), ngoai = /phía ngoài|bên ngoài/.test(snt);
        const rdeu = re('tam giác đều\\s+(PN)(PN)(PN)(?![A-Za-z])', 'g');
        while ((q = rdeu.exec(snt))) {
          const ns3 = [q[1], q[2], q[3]], moi = ns3.filter((c) => !isDef(c));
          if (moi.length !== 1 || (!mp && !ngoai && !/không chứa/.test(snt))) continue;
          const [X, Z] = ns3.filter((c) => c !== moi[0]), n = moi[0], ph = phiaTG(mp, ngoai, X, Z);
          add(n, [X, Z], n + ' = quay(' + Z + ', ' + X + ', 60)', 'tam giác đều', ['doan ' + X + n + ' ' + Z + n, 'bang ' + X + Z + ' ' + X + n + ' ' + Z + n + ' = #']);
          if (ph) chonPhia.push({ n, flip: [n], U: ph.U, V: ph.V, W: ph.W, cung: ph.cung });
          hit = true;
        }
        const rcg = re('tam giác\\s+(PN)(PN)(PN)\\s+cân\\s+tại\\s+(PN)\\s+(?:có\\s+)?góc\\s+(?:ở\\s+)?đáy\\s+(?:bằng\\s+)?([\\d.,]+)\\s*°', 'g');
        while ((q = rcg.exec(snt))) {
          const n = q[4], [X, Z] = [q[1], q[2], q[3]].filter((c) => c !== n), g = parseFloat(q[5].replace(',', '.'));
          if (isDef(n) || !g) continue;
          const h1 = helper(), h2 = helper(); hidden.push(h1, h2);
          add(n, [X, Z], h1 + ' = quay(' + Z + ', ' + X + ', ' + g + ')\n' + h2 + ' = quay(' + X + ', ' + Z + ', ' + (-g) + ')\n' + n + ' = giao(' + X + ', ' + h1 + ', ' + Z + ', ' + h2 + ')', 'tam giác cân', ['doan ' + X + n + ' ' + Z + n, 'bang ' + X + n + ' ' + Z + n + ' = #']);
          const ph = mp || (ngoai ? ngoaiTG(X, Z) : null);
          if (ph) chonPhia.push({ n, flip: [h1, h2], U: ph.U, V: ph.V, W: ph.W, cung: ph.cung });
          hit = true;
        }
      }
      // "Trên tia phân giác của góc xOy lấy (điểm) M", "M thuộc tia phân giác của góc BAC"
      {
        const rpm = re('(?:trên\\s+tia phân giác\\s+(?:của\\s+)?góc\\s+((?:PN){3})\\s*,?\\s*lấy\\s+(?:một\\s+)?(?:điểm\\s+)?(PN)|(?<![A-Za-z])(PN)\\s+(?:là\\s+(?:một\\s+)?điểm\\s+)?(?:thuộc|nằm trên|trên)\\s+tia phân giác\\s+(?:của\\s+)?góc\\s+((?:PN){3}))', 'g');
        while ((q = rpm.exec(snt))) {
          const g3 = namesIn(q[1] || q[4]), n = q[2] || q[3];
          if (isDef(n) || g3.length !== 3) continue;
          const [X, O, Y] = g3, h = helper(), h2 = helper(); hidden.push(h, h2);
          add(n, [X, O, Y], h + ' = phangiacgoc(' + X + ', ' + O + ', ' + Y + ')\n' + n + ' = chia(' + O + ', ' + h + ', 0.75)\n' + h2 + ' = chia(' + O + ', ' + h + ', 1.25)', 'điểm trên tia phân giác', ['doan ' + O + h2, 'goc ' + X + O + n + ' ' + n + O + Y + ' x2']);
          dots.add(n); hit = true;
        }
      }
      // "Ox là đường trung trực của MN" (M đã có): N đối xứng với M qua Ox
      {
        const rdx = re('(?<![A-Za-z])(PN)(PN)\\s+là\\s+(?:đường\\s+)?trung trực\\s+(?:của\\s+)?(?:đoạn\\s+(?:thẳng\\s+)?)?(PN)(PN)(?![A-Za-z])', 'g');
        while ((q = rdx.exec(snt))) {
          // điểm đã có (hoặc sẽ đặt sau, như "M nằm trong góc"): mặc định điểm đầu của đoạn
          const [U, V, a, b] = [q[1], q[2], q[3], q[4]], cu = isDef(a) && !isDef(b) ? a : isDef(b) && !isDef(a) ? b : !isDef(a) && !isDef(b) ? a : null;
          if (!cu) continue;
          const n = cu === a ? b : a, h = helper(); hidden.push(h);
          add(n, [cu, U, V], h + ' = chan(' + cu + ', ' + U + ', ' + V + ')\n' + n + ' = doixungtruc(' + cu + ', ' + U + ', ' + V + ')', 'đối xứng qua đường thẳng', ['doan ' + cu + n, 'vuong ' + cu + h + U, 'bang ' + cu + h + ' ' + h + n + ' = #']);
          hit = true;
        }
      }
      // "điểm M nằm giữa A và B (MA < MB)" (A, B đã có): M trên đoạn AB, lệch theo điều kiện
      {
        const rng = re('(?:điểm\\s+)?(?<![A-Za-z])(PN)\\s+nằm giữa\\s+(?:hai\\s+điểm\\s+)?(PN)\\s+và\\s+(PN)(?:\\s*\\(?\\s*(PN)(PN)\\s*([<>])\\s*(PN)(PN)\\s*\\)?)?', 'g');
        while ((q = rng.exec(snt))) {
          const [n, X, Y] = [q[1], q[2], q[3]];
          if (isDef(n) || !isDef(X) || !isDef(Y)) continue;
          // "MA < MB": M gần A hơn
          let k = 0.45;
          if (q[6]) { const l = [q[4], q[5]].includes(X) ? X : Y; k = (q[6] === '<') === (l === X) ? 0.35 : 0.65; }
          add(n, [X, Y], n + ' = chia(' + X + ', ' + Y + ', ' + k + ')', 'điểm nằm giữa');
          dots.add(n); onSeg[n] = [X, Y]; hit = true;
        }
      }
      // "vẽ tia Mx ⊥ AB, lấy C và D sao cho MA = MC, MD = MB": các điểm trên tia vừa vẽ, độ dài theo điều kiện
      {
        const rtl = re('tia\\s+(PN)([A-Z])(?![A-Za-z])[^.;]*?,?\\s*(?:trên\\s+(?:tia\\s+)?(?:PN)[A-Z]\\s+)?lấy\\s+(?:các\\s+|hai\\s+)?(?:điểm\\s+)?(PN)\\s+và\\s+(PN)\\s+sao cho\\s+([^.;]+)', 'g');
        while ((q = rtl.exec(snt))) {
          const [O, X] = [q[1], q[2]];
          if (!lcLabel[X]) continue;
          const eqs = q[5].replace(/\s+/g, '').split(/[,;]|và/).map((c) => re('^(PN)(PN)=(PN)(PN)$').exec(c)).filter(Boolean);
          [q[3], q[4]].forEach((n) => {
            if (isDef(n)) return;
            const e = eqs.map((w) => ([w[1], w[2]].sort().join() === [O, n].sort().join() ? [w[3], w[4]] : [w[3], w[4]].sort().join() === [O, n].sort().join() ? [w[1], w[2]] : null)).find((sd) => sd && !sd.includes(n));
            if (!e) return;
            add(n, [O, X].concat(e), n + ' = dat(' + O + ', ' + X + ', ' + e.join(', ') + ')', 'điểm trên tia', ['bang ' + O + n + ' ' + e.join('') + ' = #']);
            dots.add(n);
          });
          hit = true;
        }
      }
      // "Trên cạnh BC lấy (các điểm) D, E sao cho BD = DE = EC": chia ba đoạn
      {
        const r3d = re('trên\\s+(?:cạnh|đoạn thẳng|đoạn)\\s+(PN)(PN)\\s*,?\\s*lấy\\s+(?:các\\s+|hai\\s+)?(?:điểm\\s+)?(PN)\\s*(?:,|và)\\s*(PN)\\s+sao cho\\s+(PN)(PN)\\s*=\\s*(PN)(PN)\\s*=\\s*(PN)(PN)', 'g');
        while ((q = r3d.exec(snt))) {
          const [B0, C0, D0, E0] = [q[1], q[2], q[3], q[4]];
          if (isDef(D0) || isDef(E0)) continue;
          add(D0, [B0, C0], D0 + ' = chia(' + B0 + ', ' + C0 + ', 1/3)', 'chia ba đoạn', ['bang ' + B0 + D0 + ' ' + D0 + E0 + ' ' + E0 + C0 + ' = #']);
          add(E0, [B0, C0], E0 + ' = chia(' + B0 + ', ' + C0 + ', 2/3)', 'chia ba đoạn');
          dots.add(D0); dots.add(E0); hit = true;
        }
      }
      // "(các) đường trung trực của AB và AC cắt (cạnh) BC (lần lượt) tại D và E (và hai trung trực cắt nhau tại F)",
      // "đường trung trực của AC cắt AC tại H, cắt BC tại D", "đường trung trực của AC cắt BC tại D"
      {
        const tt = {}; // đoạn → [trung điểm, điểm phụ trên trung trực]
        const ttOf = (X, Y) => {
          const k = X + Y; if (tt[k]) return tt[k];
          const m = helper(), h = helper(); hidden.push(m, h);
          cons.push({ name: m, need: [X, Y], line: m + ' = trungdiem(' + X + ', ' + Y + ')\n' + h + ' = quay(' + X + ', ' + m + ', 90)', src: '', more: ['vuong ' + X + m + h, 'bang ' + X + m + ' ' + m + Y + ' = #'] });
          cons.push({ name: h, need: [m], line: '', src: '', more: [] });
          return (tt[k] = [m, h]);
        };
        const rtt = re('(?:các\\s+|hai\\s+)?đường trung trực\\s+(?:của\\s+)?(?:các\\s+|hai\\s+)?(?:cạnh\\s+|đoạn thẳng\\s+)?(PN)(PN)(?:\\s*(?:,|và)\\s*(?:cạnh\\s+)?(PN)(PN))?\\s+cắt\\s+(?:cạnh\\s+|đường thẳng\\s+|đoạn thẳng\\s+)?(PN)(PN)\\s+(?:lần lượt\\s+|theo thứ tự\\s+)?tại\\s+(?:điểm\\s+)?(PN)(?:\\s*(?:,|và)\\s*(PN))?', 'g');
        while ((q = rtt.exec(snt))) {
          const segs = [[q[1], q[2]]].concat(q[3] ? [[q[3], q[4]]] : []), [U, V] = [q[5], q[6]], ds = [q[7]].concat(q[8] ? [q[8]] : []);
          segs.forEach(([X, Y], i) => {
            const n = ds[i]; if (!n || isDef(n)) return;
            const [m, h] = ttOf(X, Y);
            if ([X, Y].sort().join() === [U, V].sort().join()) add(n, [X, Y, m], n + ' = trungdiem(' + X + ', ' + Y + ')', 'trung điểm');
            else add(n, [m, h, U, V], n + ' = giao(' + m + ', ' + h + ', ' + U + ', ' + V + ')', 'trung trực cắt cạnh', ['doan ' + m + n]);
            dots.add(n);
          });
          // tiếp: ", cắt BC tại D" (cùng một trung trực)
          const w2 = re('^\\s*,?\\s*(?:và\\s+)?cắt\\s+(?:cạnh\\s+|đường thẳng\\s+)?(PN)(PN)\\s+tại\\s+(?:điểm\\s+)?(PN)').exec(snt.slice(rtt.lastIndex));
          if (w2 && segs.length === 1 && !isDef(w2[3])) { const [m, h] = ttOf(segs[0][0], segs[0][1]); add(w2[3], [m, h, w2[1], w2[2]], w2[3] + ' = giao(' + m + ', ' + h + ', ' + w2[1] + ', ' + w2[2] + ')', 'trung trực cắt cạnh', ['doan ' + m + w2[3]]); dots.add(w2[3]); }
          // "hai trung trực cắt nhau tại F"
          const w3 = re('(?:hai\\s+|các\\s+)?(?:đường\\s+)?trung trực\\s+(?:đó\\s+|này\\s+)?cắt nhau\\s+tại\\s+(?:điểm\\s+)?(PN)').exec(snt.slice(rtt.lastIndex));
          if (w3 && segs.length === 2 && !isDef(w3[1])) { const [m1, h1] = ttOf(...segs[0]), [m2, h2] = ttOf(...segs[1]); add(w3[1], [m1, h1, m2, h2], w3[1] + ' = giao(' + m1 + ', ' + h1 + ', ' + m2 + ', ' + h2 + ')', 'giao hai trung trực', ['doan ' + m1 + w3[1] + ' ' + m2 + w3[1]]); dots.add(w3[1]); }
          hit = true;
        }
        // "(hai) đường trung trực của BD và AC cắt nhau tại E" (hai đoạn bất kì, có thể không chung đỉnh): giao hai trung trực
        const rtt2 = re('(?:các\\s+|hai\\s+)?đường trung trực\\s+(?:của\\s+)?(?:các\\s+|hai\\s+)?(?:cạnh\\s+|đoạn thẳng\\s+|đoạn\\s+)?(PN)(PN)\\s*(?:,|và)\\s*(?:đường trung trực\\s+(?:của\\s+)?)?(?:cạnh\\s+|đoạn thẳng\\s+|đoạn\\s+)?(PN)(PN)\\s+cắt nhau\\s+tại\\s+(?:điểm\\s+)?(PN)', 'g');
        while ((q = rtt2.exec(snt))) {
          const n = q[5]; if (isDef(n)) continue;
          const [m1, h1] = ttOf(q[1], q[2]), [m2, h2] = ttOf(q[3], q[4]);
          add(n, [m1, h1, m2, h2], n + ' = giao(' + m1 + ', ' + h1 + ', ' + m2 + ', ' + h2 + ')', 'giao hai trung trực', ['doan ' + m1 + n + ' ' + m2 + n]);
          dots.add(n); hit = true;
        }
      }
      // "E, I, K theo thứ tự là giao điểm của các đường phân giác (trung tuyến, cao, trung trực) của tam giác ABC, ABH, ACH"
      {
        const FNT = { 'phân giác': 'tamnoi', 'trung tuyến': 'trongtam', cao: 'tructam', 'trung trực': 'tamngoai' };
        const rgd = re('((?:PN)(?:\\s*(?:,|và)\\s*PN)*)\\s+(?:theo thứ tự\\s+|lần lượt\\s+|tương ứng\\s+)?là\\s+giao điểm\\s+(?:của\\s+)?(?:ba\\s+|các\\s+)?đường\\s+(phân giác|trung tuyến|cao|trung trực)\\s+(?:của\\s+)?(?:các\\s+)?tam giác\\s+([A-Z]{3}(?:\\s*(?:,|và)\\s*(?:tam giác\\s+)?[A-Z]{3})*)', 'g');
        while ((q = rgd.exec(snt))) {
          const ns = listNames(q[1]), trs = q[3].match(/[A-Z]{3}/g);
          if (ns.length !== trs.length) continue;
          ns.forEach((n, i) => { if (!isDef(n)) { add(n, trs[i].split(''), n + ' = ' + FNT[q[2]] + '(' + trs[i].split('').join(', ') + ')', 'giao điểm các đường ' + q[2]); dots.add(n); } });
          hit = true;
        }
      }
      // "các (đường | tia) phân giác (của các) góc ngoài tại B và C cắt nhau tại K": tâm đường tròn bàng tiếp
      {
        const rpn = re('(?:các\\s+|hai\\s+)?(?:đường\\s+|tia\\s+)?phân giác\\s+(?:của\\s+)?(?:các\\s+|hai\\s+)?góc ngoài\\s+(?:tại\\s+|ở\\s+)?(?:đỉnh\\s+)?(PN)\\s+và\\s+(?:tại\\s+)?(PN)(?:\\s+của tam giác\\s+[A-Z]{3})?\\s+cắt nhau\\s+tại\\s+(?:điểm\\s+)?(PN)', 'g');
        while ((q = rpn.exec(snt))) {
          const [B0, C0, n] = [q[1], q[2], q[3]], tr = tris.find((t3) => t3.includes(B0) && t3.includes(C0)) || baseNames.join(''), A0 = tr.split('').find((c) => c !== B0 && c !== C0);
          if (isDef(n) || !A0) continue;
          const i0 = helper(), h1 = helper(), h2 = helper(); hidden.push(i0, h1, h2);
          add(n, [A0, B0, C0], i0 + ' = tamnoi(' + A0 + ', ' + B0 + ', ' + C0 + ')\n' + h1 + ' = quay(' + i0 + ', ' + B0 + ', 90)\n' + h2 + ' = quay(' + i0 + ', ' + C0 + ', 90)\n' + n + ' = giao(' + B0 + ', ' + h1 + ', ' + C0 + ', ' + h2 + ')', 'phân giác ngoài', ['doan ' + B0 + n + ' ' + C0 + n]);
          dots.add(n); hit = true;
        }
      }
      // "qua M kẻ đường thẳng vuông góc với tia phân giác của góc BAC (góc A) tại N (cắt tia này tại H), cắt (tia) AB tại E, cắt AC tại F"
      {
        const rvp = re('qua\\s+(?:điểm\\s+)?(PN)\\s+kẻ\\s+(?:một\\s+)?đường thẳng\\s+(?:⊥|vuông góc(?:\\s+với)?)\\s*(?:tia\\s+|đường\\s+)?phân giác\\s+(?:của\\s+)?góc\\s+((?:PN){3}|PN)(?![A-Za-z])', 'g');
        while ((q = rvp.exec(snt))) {
          const M0 = q[1], g = namesIn(q[2]); let X, O, Y;
          if (g.length === 3) [X, O, Y] = g; else { O = g[0]; const o2 = opp(O); if (!o2) continue; [X, Y] = o2; }
          const rest = snt.slice(rvp.lastIndex), b = helper(); hidden.push(b);
          cons.push({ name: b, need: [X, O, Y], line: b + ' = phangiacgoc(' + X + ', ' + O + ', ' + Y + ')', src: '', more: [] });
          const n0 = (re('^\\s*(?:,\\s*)?(?:và\\s+)?(?:cắt\\s+(?:tia\\s+)?(?:này|phân giác)\\s+)?tại\\s+(?:điểm\\s+)?(PN)').exec(rest) || [])[1];
          let foot = n0;
          if (n0 && !isDef(n0)) add(n0, [M0, O, b], n0 + ' = chan(' + M0 + ', ' + O + ', ' + b + ')', 'chân đường vuông góc', ['doan ' + O + n0 + ' ' + M0 + n0, 'vuong ' + M0 + n0 + O]);
          if (!foot) { foot = helper(); hidden.push(foot); cons.push({ name: foot, need: [M0, O, b], line: foot + ' = chan(' + M0 + ', ' + O + ', ' + b + ')', src: '', more: [] }); }
          const rc2 = re('cắt\\s+(?:tia\\s+|cạnh\\s+|đường thẳng\\s+)?(PN)(PN)\\s+tại\\s+(?:điểm\\s+)?(PN)|(?:,|và)\\s+(PN)(PN)\\s+tại\\s+(?:điểm\\s+)?(PN)', 'g');
          let w;
          while ((w = rc2.exec(rest))) {
            const U = w[1] || w[4], V = w[2] || w[5], n = w[3] || w[6];
            if (isDef(n) || n === foot) continue;
            add(n, [M0, foot, U, V], n + ' = giao(' + M0 + ', ' + foot + ', ' + U + ', ' + V + ')', 'giao điểm', ['doan ' + M0 + n + ' ' + U + n]);
            dots.add(n);
          }
          hit = true;
        }
      }
      // "vẽ đường thẳng d vuông góc với a tại C" (C chưa có: lấy trên a): d qua C, vuông góc a, kéo dài cắt qua các đường khác
      const rvt = re('(?:vẽ|kẻ|dựng)\\s+(?:một\\s+)?đường thẳng\\s+((?:PN){2})\\s*(?:⊥|vuông góc(?:\\s+với)?)\\s*(?:đường thẳng\\s+)?((?:PN){2})\\s+tại\\s+(?:điểm\\s+)?(PN)(?![A-Za-z])', 'g');
      while ((q = rvt.exec(snt))) {
        const [U, V] = namesIn(q[1]), [X, Y] = namesIn(q[2]), C0 = q[3];
        if (isDef(U) || isDef(V)) continue;
        if (!isDef(C0)) {
          // đặt C xa giao điểm đã có trên đường thẳng (A = giao(…, X, Y)) cho hình thoáng
          const P0 = cons.find((c) => c.name && new RegExp('^' + c.name + ' = giao\\((?:\\w+, \\w+, )?' + X + ', ' + Y + '\\)').test(c.line || ''));
          add(C0, P0 ? [P0.name, Y] : [X, Y], P0 ? C0 + ' = chia(' + P0.name + ', ' + Y + ', 0.7)' : C0 + ' = chia(' + X + ', ' + Y + ', 0.7)', 'điểm trên đường thẳng'); dots.add(C0);
        }
        const h1 = helper(), h2 = helper(); hidden.push(h1, h2);
        add(U, [C0, X, Y], h1 + ' = tinhtien(' + C0 + ', ' + X + ', ' + Y + ')\n' + h2 + ' = quay(' + h1 + ', ' + C0 + ', 90)\n' + U + ' = chia(' + C0 + ', ' + h2 + ', 0.35)\n' + V + ' = chia(' + C0 + ', ' + h2 + ', -1)', 'đường vuông góc', ['doan ' + U + V, 'vuong ' + U + C0 + (Y === C0 ? X : Y)]);
        cons.push({ name: V, need: [U], line: '', src: '', more: [] }); // điểm thứ hai đã dựng cùng dòng trên
        hit = true;
      }
      // "vẽ tia Bx ∥ AC (song song / vuông góc với AC)", có thể kèm "trên nửa mặt phẳng bờ BC (không) chứa A":
      // Bx là tia gốc B, x là điểm ẩn theo hướng AC (đổi hướng cho đúng nửa mặt phẳng khi biết toạ độ)
      const rtp = re('(?:vẽ|kẻ|dựng)\\s+(?:tia|đường thẳng)\\s+(PN)(PN)(?![A-Za-z])\\s*(song song với|song song|∥|//|vuông góc với|vuông góc|⊥)\\s*(?:đường thẳng\\s+|cạnh\\s+|đoạn thẳng\\s+|tia\\s+)?(PN)(PN)(?![A-Za-z])', 'g');
      while ((q = rtp.exec(snt))) {
        const O = q[1], X = q[2], [U, W] = [q[4], q[5]];
        // gốc tia là điểm thật (B), không phải tên viết thường (đường thẳng xy)
        if (!lcLabel[X] || isDef(X) || lcLabel[O] || lcHide.includes(O)) continue;
        const ss = /song|∥|\/\//.test(q[3]);
        let [a, b] = [U, W];
        const hp = re('nửa mặt phẳng\\s+bờ\\s+(?:là\\s+)?(?:đường thẳng\\s+)?(PN)(PN)\\s+(không\\s+)?chứa\\s+(?:điểm\\s+)?(PN)').exec(snt);
        if (hp && [O, U, W, hp[1], hp[2], hp[4]].every((c) => P[c])) {
          const d = [P[W][0] - P[U][0], P[W][1] - P[U][1]], dir = ss ? d : [-d[1], d[0]];
          const side = (p) => (P[hp[2]][0] - P[hp[1]][0]) * (p[1] - P[hp[1]][1]) - (P[hp[2]][1] - P[hp[1]][1]) * (p[0] - P[hp[1]][0]);
          const sx = side([P[O][0] + dir[0], P[O][1] + dir[1]]), sa = side(P[hp[4]]);
          if (sx * sa !== 0 && (sx * sa > 0) === !!hp[3]) [a, b] = [W, U];
        }
        const h = helper(); hidden.push(h);
        const line = ss ? X + ' = tinhtien(' + O + ', ' + a + ', ' + b + ')' : h + ' = tinhtien(' + O + ', ' + a + ', ' + b + ')\n' + X + ' = quay(' + h + ', ' + O + ', 90)';
        add(X, [O, U, W], line, 'tia ' + (ss ? 'song song' : 'vuông góc'), ['doan ' + O + X].concat(ss ? [] : ['vuong ' + X + O + W]));
        // "… Fx ⊥ FA cắt DE kéo dài tại M": giao của tia vừa vẽ với đường thẳng DE
        const w2 = re('^\\s*,?\\s*(?:và\\s+)?cắt\\s+(?:đường thẳng\\s+|tia\\s+|đoạn thẳng\\s+|cạnh\\s+)?(PN)(PN)\\s+(?:kéo dài\\s+|\\(\\s*kéo dài\\s*\\)\\s+)?tại\\s+(?:điểm\\s+)?(PN)').exec(snt.slice(rtp.lastIndex));
        if (w2 && !isDef(w2[3])) { add(w2[3], [O, X, w2[1], w2[2]], w2[3] + ' = giao(' + O + ', ' + X + ', ' + w2[1] + ', ' + w2[2] + ')', 'giao điểm', ['doan ' + O + w2[3] + ' ' + w2[1] + w2[3] + ' ' + w2[2] + w2[3]]); dots.add(w2[3]); }
        hit = true;
      }
      // qua P kẻ / vẽ đường thẳng d (xy) [vuông góc với AB | không vuông góc với AB | sao cho …]
      // qua M vẽ đường thẳng d (vuông góc / song song / ⊥ / // với BC)
      const rql = re('qua\\s+(?:điểm\\s+)?(PN)\\s*,?\\s*(?:kẻ|vẽ)\\s+(?:một\\s+)?đường thẳng\\s+((?:PN){2})(?![A-Za-z])(\\s*\\(?\\s*(không\\s+)?(vuông góc|song song|⊥|∥|//)\\s*(?:với\\s+)?(?:đường thẳng\\s+|đoạn thẳng\\s+|cạnh\\s+)?((?:PN){2}))?', 'g');
      while ((q = rql.exec(snt))) {
        if (q[3]) q = [q[0], q[1], q[2], q[3], q[4], q[6], /song|∥|\/\//.test(q[5])];
        const P0 = q[1], [U, V] = namesIn(q[2]);
        if (isDef(U) || isDef(V)) continue;
        const h1 = helper(), h2 = helper();
        let line;
        if (q[3] && !q[4] && q[6]) { const [X, Y] = namesIn(q[5]); line = h1 + ' = tinhtien(' + P0 + ', ' + X + ', ' + Y + ')\n' + h2 + ' = chia(' + P0 + ', ' + h1 + ', 1)\n' + U + ' = chia(' + P0 + ', ' + h2 + ', ' + r2(5 / Math.max(1, getL(X, Y) || 6)) + ')'; }
        else if (q[3] && !q[4]) { const [X, Y] = namesIn(q[5]); line = h1 + ' = tinhtien(' + P0 + ', ' + X + ', ' + Y + ')\n' + h2 + ' = quay(' + h1 + ', ' + P0 + ', 90)\n' + U + ' = chia(' + P0 + ', ' + h2 + ', 0.6)'; marks.push('vuong ' + U + P0 + Y); }
        else if (vtx(P0) && baseNames.length === 3) { const [Y, Z] = baseNames.filter((c) => c !== P0); line = h1 + ' = trungdiem(' + Y + ', ' + Z + ')\n' + h2 + ' = quay(' + h1 + ', ' + P0 + ', 100)\n' + U + ' = chia(' + P0 + ', ' + h2 + ', 1.6)'; }
        else { const R0 = base.k === 'seg' ? (base.b === P0 ? base.a : base.b) : [...made].find((c) => c !== P0); line = h1 + ' = quay(' + R0 + ', ' + P0 + ', 35)\n' + h2 + ' = chia(' + P0 + ', ' + h1 + ', 1)\n' + U + ' = chia(' + P0 + ', ' + h2 + ', 1.6)'; }
        hidden.push(h1, h2);
        add(U, [P0].concat(q[5] ? namesIn(q[5]) : []), line + '\n' + V + ' = doixung(' + U + ', ' + P0 + ')', 'đường thẳng qua ' + P0, ['doan ' + U + V]);
        cons.push({ name: V, need: [U], line: '', src: '', more: [] }); // điểm thứ hai đã dựng cùng dòng trên
        lineThrough[U + V] = P0; lineThrough[V + U] = P0; hit = true;
      }
      // lấy điểm M (bất kỳ) trên đường thẳng d [sao cho I nằm giữa M và N]
      const rol = re('(PN)\\s+(?:là\\s+(?:một\\s+)?điểm\\s+)?(?:bất k[ìỳ]\\s+)?(?:thuộc|nằm trên|trên)\\s+đường thẳng\\s+((?:PN){2})(?![A-Za-z])', 'g');
      while ((q = rol.exec(snt))) {
        const n = q[1], ln2 = q[2], [U, V] = namesIn(ln2), thr = lineThrough[ln2];
        if (isDef(n)) continue;
        const btw = re('sao cho\\s+(PN)\\s+nằm giữa\\s+(PN)\\s+và\\s+(PN)').exec(snt.slice(q.index));
        const k = (linePts[ln2] = (linePts[ln2] || 0) + 1);
        let line, need = [U, V];
        if (btw && [btw[2], btw[3]].includes(n)) { const o = btw[2] === n ? btw[3] : btw[2]; line = n + ' = chia(' + o + ', ' + btw[1] + ', 1.7)'; need = [o, btw[1]]; }
        else if (thr) line = n + ' = chia(' + thr + ', ' + (k === 1 ? U : V) + ', ' + (k === 1 ? 0.75 : 0.6) + ')';
        else line = n + ' = chia(' + U + ', ' + V + ', ' + (k === 1 ? 0.3 : 0.7) + ')';
        add(n, need, line, 'điểm trên đường thẳng'); onSeg[n] = [U, V]; hit = true;
      }
      // trung điểm; đối xứng khi trung điểm đã có và một đầu mút chưa có
      const r1 = re('(?<![A-Za-z])((?:PN)(?:\\s*(?:,|và)\\s*PN)*)\\s+(?:lần lượt|tương ứng|theo thứ tự)?\\s*là\\s+(?:các\\s+)?trung điểm\\s+(?:của\\s+)?(?:các\\s+)?(?:cạnh\\s+|đoạn\\s+(?:thẳng\\s+)?|dây\\s+(?:cung\\s+)?)?((?:PN){2}(?:\\s*(?:,|và)\\s*(?:cạnh\\s+)?(?:PN){2})*)', 'g');
      while ((q = r1.exec(snt))) {
        const segs = listPairs(q[2]), ns0 = listNames(q[1]), ns = ns0.slice(Math.max(0, ns0.length - segs.length)); // "trọng tâm G và M là trung điểm của BC": chỉ M
        ns.forEach((n, i) => {
          const sg = namesIn(segs[i] || ''); if (sg.length !== 2) return;
          if (!isDef(n)) { onSeg[n] = sg; add(n, sg, n + ' = trungdiem(' + sg.join(', ') + ')', 'trung điểm', ['bang ' + sg[0] + n + ' ' + n + sg[1] + ' = #']); hit = true; }
          else if (isDef(sg[0]) !== isDef(sg[1])) { const k = isDef(sg[0]) ? 0 : 1; add(sg[1 - k], [sg[k], n], sg[1 - k] + ' = doixung(' + sg[k] + ', ' + n + ')', 'đối xứng', ['bang ' + sg[0] + n + ' ' + n + sg[1] + ' = #']); hit = true; }
        });
      }
      const r1b = re('trung điểm\\s+(PN)\\s+(?:của\\s+)?(?:cạnh\\s+|đoạn\\s+(?:thẳng\\s+)?)?((?:PN){2})', 'g');
      while ((q = r1b.exec(snt))) { const sg = namesIn(q[2]); onSeg[q[1]] = onSeg[q[1]] || sg; add(q[1], sg, q[1] + ' = trungdiem(' + sg.join(', ') + ')', 'trung điểm', ['bang ' + sg[0] + q[1] + ' ' + q[1] + sg[1] + ' = #']); hit = true; }
      // đối xứng qua điểm / qua đường thẳng
      const rs = re('(PN)\\s+(?:là\\s+(?:điểm\\s+)?)?đối xứng\\s+(?:của\\s+|với\\s+)?(?:điểm\\s+)?(PN)\\s+qua\\s+(?:điểm\\s+|đường thẳng\\s+|cạnh\\s+)?((?:PN){1,2})(?![A-Za-z])', 'g');
      while ((q = rs.exec(snt))) {
        // nối điểm với điểm đối xứng của nó (qua tâm: đoạn đi qua tâm; qua trục: đoạn vuông góc với trục tại chân)
        const ax = namesIn(q[3]), [n, s0] = [q[1], q[2]];
        if (ax.length === 1) add(n, [s0].concat(ax), n + ' = doixung(' + s0 + ', ' + ax[0] + ')', 'đối xứng', ['doan ' + s0 + n]);
        else { const h = helper(); hidden.push(h); add(n, [s0].concat(ax), h + ' = chan(' + s0 + ', ' + ax.join(', ') + ')\n' + n + ' = doixungtruc(' + s0 + ', ' + ax.join(', ') + ')', 'đối xứng', ['doan ' + s0 + n, 'vuong ' + s0 + h + ax[0], 'bang ' + s0 + h + ' ' + h + n + ' = #']); }
        hit = true;
      }
      // đầu câu "qua điểm A (thuộc tia Ox / trên cạnh AB), (ta) kẻ / vẽ (một)": dùng chung cho các mẫu đường qua một điểm
      const QUA = 'qua\\s+(?:điểm\\s+)?(PN)(?:\\s*\\(?\\s*(?:thuộc|nằm trên|trên|nằm trong)\\s+(?:tia|cạnh|đoạn thẳng|đoạn|đường thẳng|góc)?\\s*(?:PN){2,3}\\s*\\)?)?\\s*,?\\s*(?:ta\\s+)?(?:kẻ|vẽ|dựng)?\\s*(?:một\\s+)?';
      // (đường thẳng) qua K vuông góc (song song) với MI cắt (các) cạnh MN, MP lần lượt tại E, F;
      // "qua M kẻ đường thẳng vuông góc với AD, đường thẳng này cắt AB và AC lần lượt tại K và H"
      const rq2 = re(QUA + '(?:đường thẳng|tia)?\\s*(?:(PN)\\s+)?(song song|vuông góc)\\s+với\\s+(?:đường thẳng\\s+|cạnh\\s+|đoạn thẳng\\s+)?(PN)(PN)\\s*,?\\s*(?:(?:đường thẳng|đường) này\\s+|nó\\s+)?(?:và\\s+)?cắt\\s+(?:các\\s+|hai\\s+)?(?:cạnh\\s+|đường thẳng\\s+|đoạn thẳng\\s+|tia\\s+)?(PN)(PN)\\s*(?:,|và)\\s*(?:cạnh\\s+|đường thẳng\\s+|tia\\s+)?(PN)(PN)\\s+(?:lần lượt\\s+|theo thứ tự\\s+)?tại\\s+(?:các\\s+điểm\\s+|điểm\\s+|hai\\s+điểm\\s+)?(PN)\\s*(?:,|và)\\s*(PN)', 'g');
      while ((q = rq2.exec(snt))) {
        const M0 = q[1], [X, Y] = [q[4], q[5]], E = q[10], F = q[11];
        if (isDef(E) || isDef(F)) continue;
        const h = helper(); hidden.push(h);
        let dirLine;
        if (q[3] === 'song song') dirLine = h + ' = tinhtien(' + M0 + ', ' + X + ', ' + Y + ')';
        else { const h2 = helper(); hidden.push(h2); dirLine = h2 + ' = tinhtien(' + M0 + ', ' + X + ', ' + Y + ')\n' + h + ' = quay(' + h2 + ', ' + M0 + ', 90)'; }
        // góc vuông đánh dấu tại M0 khi M0 nằm trên đường XY (K trên MI, M trên AD)
        const onXY = onSeg[M0] && onSeg[M0].slice().sort().join() === [X, Y].sort().join();
        const mk = q[3] === 'vuông góc' && onXY ? ['vuong ' + E + M0 + Y] : q[3] === 'vuông góc' ? [] : [];
        add(E, [M0, X, Y, q[6], q[7]], dirLine + '\n' + E + ' = giao(' + M0 + ', ' + h + ', ' + q[6] + ', ' + q[7] + ')', 'đường ' + q[3], ['doan ' + E + F].concat(mk));
        add(F, [E, h, q[8], q[9]], F + ' = giao(' + M0 + ', ' + h + ', ' + q[8] + ', ' + q[9] + ')', 'đường ' + q[3]);
        hit = true;
      }
      // qua M kẻ đường thẳng song song (vuông góc) với BC, cắt AC tại N
      // cả cách viết kí hiệu: "qua A vẽ đường thẳng d // BC, d cắt AB tại E", "… ⊥ BC, nó cắt …"
      const rq = re(QUA + '(?:đường thẳng|tia)?\\s*(?:((?:PN){1,2})\\s+)?(song song|vuông góc|∥|//|⊥)\\s*(?:với\\s+)?(?:đường thẳng\\s+|cạnh\\s+)?(PN)(PN)\\s*,?\\s*(?:(?:(?:PN){1,2}|đường thẳng này|đường này|nó)\\s+)?(?:và\\s+)?cắt\\s+(?:cạnh\\s+|đường thẳng\\s+|tia\\s+)?(PN)(PN)\\s+(?:lần lượt\\s+)?tại\\s+(?:điểm\\s+)?(PN)', 'g');
      while ((q = rq.exec(snt))) {
        q[3] = /song|∥|\/\//.test(q[3]) ? 'song song' : 'vuông góc';
        const M = q[1], [X, Y] = [q[4], q[5]], [U, W] = [q[6], q[7]], n = q[8], h = helper();
        const hl = q[3] === 'song song' ? h + ' = tinhtien(' + M + ', ' + X + ', ' + Y + ')' : h + ' = quay(tinhtien(' + M + ', ' + X + ', ' + Y + '), ' + M + ', 90)';
        if (q[3] === 'vuông góc') { const h2 = helper(); add(n, [M, X, Y, U, W], h2 + ' = tinhtien(' + M + ', ' + X + ', ' + Y + ')\n' + h + ' = quay(' + h2 + ', ' + M + ', 90)\n' + n + ' = giao(' + M + ', ' + h + ', ' + U + ', ' + W + ')', 'đường vuông góc', ['doan ' + M + n]); hidden.push(h, h2); }
        else { add(n, [M, X, Y, U, W], hl + '\n' + n + ' = giao(' + M + ', ' + h + ', ' + U + ', ' + W + ')', 'đường song song', ['doan ' + M + n]); hidden.push(h); }
        // "… cắt AB tại H và cắt AD tại K": giao tiếp theo của cùng đường đó
        const w2 = re('^\\s*,?\\s*(?:và\\s+)?cắt\\s+(?:cạnh\\s+|đường thẳng\\s+|đoạn thẳng\\s+|tia\\s+)?(PN)(PN)\\s+tại\\s+(?:điểm\\s+)?(PN)(?![A-Za-z])').exec(snt.slice(rq.lastIndex));
        if (w2 && !isDef(w2[3])) add(w2[3], [n, w2[1], w2[2]], w2[3] + ' = giao(' + M + ', ' + n + ', ' + w2[1] + ', ' + w2[2] + ')', 'giao điểm', ['doan ' + M + w2[3] + ' ' + n + w2[3] + ' ' + w2[1] + w2[3] + ' ' + w2[2] + w2[3]]);
        hit = true;
      }
      // "Từ A và D kẻ đường thẳng vuông góc (song song) với BE cắt BC lần lượt tại M và N": mỗi điểm một đường
      const rq2d = re('(?:từ|qua)\\s+(?:các\\s+|hai\\s+)?(?:điểm\\s+)?(PN)\\s*(?:,|và)\\s*(PN)\\s*,?\\s*(?:lần lượt\\s+)?(?:kẻ|vẽ|dựng)\\s+(?:các\\s+|hai\\s+)?(?:đường thẳng|đường|tia)\\s+(vuông góc|song song|⊥|∥|//)\\s*(?:với\\s+)?(?:đường thẳng\\s+|cạnh\\s+|đoạn thẳng\\s+)?(PN)(PN)\\s*,?\\s*(?:chúng\\s+|và\\s+)?cắt\\s+(?:cạnh\\s+|đường thẳng\\s+|đoạn thẳng\\s+|tia\\s+)?(PN)(PN)\\s+(?:lần lượt\\s+|theo thứ tự\\s+|tương ứng\\s+)?tại\\s+(?:các\\s+điểm\\s+|hai\\s+điểm\\s+|điểm\\s+)?(PN)\\s*(?:,|và)\\s*(PN)', 'g');
      while ((q = rq2d.exec(snt))) {
        const vg = !/song|∥|\/\//.test(q[3]), [X, Y, U, W] = [q[4], q[5], q[6], q[7]];
        [[q[1], q[8]], [q[2], q[9]]].forEach(([P0, n]) => {
          if (isDef(n)) return;
          const h = helper(), h2 = helper(); hidden.push(h, h2);
          const line = h + ' = tinhtien(' + P0 + ', ' + X + ', ' + Y + ')\n' + (vg ? h2 + ' = quay(' + h + ', ' + P0 + ', 90)' : h2 + ' = chia(' + P0 + ', ' + h + ', 1)') + '\n' + n + ' = giao(' + P0 + ', ' + h2 + ', ' + U + ', ' + W + ')';
          const more = ['doan ' + P0 + n];
          // góc vuông tại chân đường vuông góc trên XY (chân phụ, ẩn tên)
          if (vg) { const f = helper(); hidden.push(f); more.push('vuong ' + P0 + f + X); cons.push({ name: f, need: [P0, X, Y], line: f + ' = chan(' + P0 + ', ' + X + ', ' + Y + ')', src: '', more: [] }); }
          add(n, [P0, X, Y, U, W], line, vg ? 'đường vuông góc' : 'đường song song', more);
        });
        hit = true;
      }
      // giao điểm: "O là giao điểm của AC và BD", "giao điểm O của …", "AC cắt BD tại O", "hai đường chéo cắt nhau tại O"
      const rg = re('(?:(PN)\\s+là\\s+giao điểm|giao điểm\\s+(PN))\\s+(?:của\\s+)?(?:hai\\s+)?(?:đường thẳng\\s+|đường chéo\\s+|tia\\s+)?((?:PN){2})\\s+(?:và|với)\\s+(?:đường thẳng\\s+|tia\\s+)?((?:PN){2})', 'g');
      while ((q = rg.exec(snt))) { const n = q[1] || q[2], a = namesIn(q[3]), b = namesIn(q[4]); add(n, a.concat(b), n + ' = giao(' + a.concat(b).join(', ') + ')', 'giao điểm', ['doan ' + a.join('') + ' ' + b.join('')]); hit = true; }
      // "các đường cao AD, BE, CF cắt nhau tại H": giao của hai đường đầu
      const rn = re('(?<![A-Za-z])((?:PN)(?:PN))\\s*(?:,|và)\\s*((?:PN)(?:PN))(?:\\s*(?:,|và)\\s*(?:PN)(?:PN))*\\s+(?:đồng quy|cắt nhau)\\s+tại\\s+(?:điểm\\s+)?(PN)(?![A-Za-z])', 'g');
      while ((q = rn.exec(snt))) { const a = namesIn(q[1]), b = namesIn(q[2]); if (!isDef(q[3])) { add(q[3], a.concat(b), q[3] + ' = giao(' + a.concat(b).join(', ') + ')', 'giao điểm'); hit = true; } }
      // "…song song với Oy cắt Oz tại M": Oy là đường được so sánh, không phải đường đi qua M — không dùng mẫu giao này
      const rc = re('(?<![A-Za-z])(?<!(?:(?:song song|vuông góc)\\s+với|⊥|∥|//)\\s*(?:đường thẳng\\s+|cạnh\\s+|đoạn thẳng\\s+)?)(PN)(PN)\\s+(?:và\\s+(PN)(PN)\\s+)?cắt\\s+(?:nhau\\s+)?(?:đường thẳng\\s+|đoạn thẳng\\s+|đoạn\\s+|tia\\s+|cạnh\\s+)?(?:(PN)(PN)\\s+(?:kéo dài\\s+|\\(\\s*kéo dài\\s*\\)\\s+)?)?tại\\s+(?:điểm\\s+)?(PN)(?![A-Za-z])', 'g');
      const giaoDraw = (a, b, n) => {
        add(n, a.concat(b), n + ' = giao(' + a.concat(b).join(', ') + ')', 'giao điểm', ['doan ' + a.join('') + ' ' + b.join('') + ' ' + a[0] + n + ' ' + a[1] + n + ' ' + b[0] + n + ' ' + b[1] + n]);
        // giao của hai đường thẳng có tên (a, b, c…): chấm điểm như SGK lớp 6–7
        if (a.concat(b).some((x) => lcLabel[x] || lcHide.includes(x))) dots.add(n);
      };
      // "… cắt CH tại I và cắt AN tại K": cùng một đường cắt tiếp đường khác
      const chainRe = re('^\\s*,?\\s*(?:và\\s+)?cắt\\s+(?:đường thẳng\\s+|đoạn thẳng\\s+|đoạn\\s+|tia\\s+|cạnh\\s+)?(PN)(PN)\\s+tại\\s+(?:điểm\\s+)?(PN)(?![A-Za-z])');
      while ((q = rc.exec(snt))) {
        const a = [q[1], q[2]], b = q[3] ? [q[3], q[4]] : q[5] ? [q[5], q[6]] : null, n = q[7];
        if (b && !isDef(n)) { giaoDraw(a, b, n); hit = true; }
        let w2;
        if (b && !q[3] && (w2 = chainRe.exec(snt.slice(rc.lastIndex))) && !isDef(w2[3])) { giaoDraw(a, [w2[1], w2[2]], w2[3]); hit = true; }
      }
      if (baseNames.length === 4 && (q = re('(?:hai\\s+)?đường chéo\\s+(?:(PN)(PN)\\s+(?:và\\s+)?(PN)(PN)\\s+)?cắt nhau\\s+tại\\s+(?:điểm\\s+)?(PN)').exec(snt))) {
        const [A, B, C, D] = baseNames; add(q[5], baseNames, q[5] + ' = giao(' + A + ', ' + C + ', ' + B + ', ' + D + ')', 'giao điểm hai đường chéo', ['doan ' + A + C + ' ' + B + D]); hit = true;
      }
      // tâm đường tròn ngoại tiếp / nội tiếp; đường tròn ngoại / nội tiếp không nêu tên tâm
      // "I là tâm đường tròn nội tiếp tam giác." (không nhắc tên): tam giác chính; "xác định tâm O và bán kính đường tròn ngoại tiếp…"
      const rt = re('(?:(PN)\\s+là\\s+tâm\\s+(?:của\\s+)?đường tròn|tâm\\s+(PN)\\s+(?:và\\s+[^.;]*?\\s+)?(?:của\\s+)?đường tròn|đường tròn\\s*(?:\\(\\s*(PN)\\s*\\)|tâm\\s+(PN))?)\\s+(ngoại|nội)\\s+tiếp\\s*(?:tam giác\\s*)?([A-Z]{3})?', 'g');
      while ((q = rt.exec(snt))) {
        const n = q[1] || q[2] || q[3] || q[4], ns = (q[6] || (baseNames.length === 3 ? baseNames.join('') : tris[0] || '')).split(''), out = q[5] === 'ngoại';
        if (ns.length !== 3) continue;
        if (n) add(n, ns, n + ' = ' + (out ? 'tamngoai' : 'tamnoi') + '(' + ns.join(', ') + ')', out ? 'tâm đường tròn ngoại tiếp' : 'tâm đường tròn nội tiếp', [(out ? 'duongtron ' + n + ' ' + ns[0] : 'noitiep ' + ns.join('')), 'diem ' + n]);
        if (n && out) { circReg[n] = ns[0]; circOn[n] = ns.slice(); if (!lastC) lastC = n; }
        else if (ns.every(isDef)) cons.push({ name: '', need: ns, line: '', src: '', more: [(out ? 'ngoaitiep ' : 'noitiep ') + ns.join('')] });
        hit = true;
      }
      // trọng tâm, trực tâm, tâm của hình vuông / hình bình hành…
      const r3 = re('(?:(PN)\\s+là\\s+(trọng tâm|trực tâm|tâm)|(trọng tâm|trực tâm|tâm)\\s+(PN))\\s*(?:của\\s+)?(?:hình vuông|hình chữ nhật|hình bình hành|hình thoi|tam giác(?:\\s+đều)?|tứ giác)?\\s*([A-Z]{3,4})?(?![A-Za-z])', 'g');
      while ((q = r3.exec(snt))) {
        const n = q[1] || q[4], kind = q[2] || q[3];
        // "G là trọng tâm." (không nhắc lại tên tam giác): tam giác chính của đề
        const tri0 = baseNames.length === 3 ? baseNames.join('') : tris.find((x) => x.split('').every(isDef)) || '';
        if (!q[5] && (kind === 'tâm' || !tri0)) continue;
        if (isDef(n)) { hit = true; continue; }
        const ns = (q[5] || tri0).split('');
        if (ns.length === 4) add(n, ns, n + ' = giao(' + ns[0] + ', ' + ns[2] + ', ' + ns[1] + ', ' + ns[3] + ')', 'tâm', ['doan ' + ns[0] + ns[2] + ' ' + ns[1] + ns[3]]);
        else if (kind === 'trực tâm') add(n, ns, n + ' = tructam(' + ns.join(', ') + ')', 'trực tâm', ['diem ' + n]);
        else if (kind === 'tâm') add(n, ns, n + ' = tamngoai(' + ns.join(', ') + ')', 'tâm', ['diem ' + n]);
        else {
          // trọng tâm: vẽ các trung tuyến tới trung điểm cạnh đối diện đã có (G nằm trên đó, như hình SGK)
          const med = ns.map((v) => { const o2 = ns.filter((c) => c !== v).sort().join(); const mm = Object.keys(onSeg).find((k2) => onSeg[k2].slice().sort().join() === o2); return mm ? 'doan ' + v + mm : ''; }).filter(Boolean);
          add(n, ns, n + ' = trongtam(' + ns.join(', ') + ')', 'trọng tâm', ['diem ' + n].concat(med));
        }
        hit = true;
      }
      // trong phần kết luận vẫn có thể định nghĩa điểm: "…thì trọng tâm G của tam giác ACD luôn chạy trên…"
      if (cutAt >= 0) {
        const r3k = re('(trọng tâm|trực tâm)\\s+(PN)\\s+(?:của\\s+)?tam giác\\s+([A-Z]{3})(?![A-Za-z])', 'g');
        while ((q = r3k.exec(snt0.slice(cutAt)))) {
          const n = q[2], ns = q[3].split(''); if (isDef(n)) continue;
          add(n, ns, n + ' = ' + (q[1] === 'trực tâm' ? 'tructam' : 'trongtam') + '(' + ns.join(', ') + ')', q[1], ['diem ' + n]);
        }
      }
      // đường cao, trung tuyến, phân giác: "đường cao AH", "các đường trung tuyến AM, BN", "AD là phân giác của tam giác ABC"
      const rl = re('(?:các\\s+)?(đường cao|đường trung tuyến|trung tuyến|đường phân giác(?:\\s+trong)?|phân giác)\\s+((?:PN)(?:PN)(?:\\s*(?:,|và)\\s*(?:PN)(?:PN))*)(?:\\s+(?:của\\s+)?tam giác\\s+([A-Z]{3}))?|(?<![A-Za-z])((?:PN)(?:PN)(?:\\s*(?:,|và)\\s*(?:PN)(?:PN))*)\\s+(?:lần lượt\\s+)?là\\s+(?:một\\s+|hai\\s+|ba\\s+|các\\s+)?(?:tia\\s+)?(đường cao|đường trung tuyến|trung tuyến|đường phân giác|phân giác)(?:\\s+(?:của\\s+)?tam giác\\s+([A-Z]{3}))?', 'g');
      while ((q = rl.exec(snt))) {
        const kind = q[1] || q[5], hint = q[3] || q[6];
        listPairs(q[2] || q[4]).forEach((pq) => {
          const [v, n] = namesIn(pq); if (!v || !n || !isDef(v)) return;
          if (isDef(n)) { hit = true; return; } // điểm đã dựng (vd lời giải nhắc lại "AM là đường trung tuyến"): câu đã hiểu
          const o = opp(v, hint); if (!o) return;
          if (/cao/.test(kind)) foot(n, v, o, 'đường cao');
          else if (/trung tuyến/.test(kind)) add(n, o, n + ' = trungdiem(' + o.join(', ') + ')', 'trung tuyến', ['doan ' + v + n, 'bang ' + o[0] + n + ' ' + n + o[1] + ' = #']);
          else add(n, [v].concat(o), n + ' = phangiac(' + v + ', ' + o.join(', ') + ')', 'phân giác', ['doan ' + v + n, 'goc ' + o[0] + v + n + ' ' + n + v + o[1]]);
          hit = true;
        });
      }
      // tia phân giác của góc BAC cắt BC tại D
      const rp = re('phân giác\\s+(?:của\\s+)?góc\\s+((?:PN){3}|PN)\\s+cắt\\s+(?:cạnh\\s+|đường thẳng\\s+)?(PN)(PN)\\s+tại\\s+(?:điểm\\s+)?(PN)', 'g');
      while ((q = rp.exec(snt))) {
        const g3 = namesIn(q[1]); let X, V, Y;
        if (g3.length === 3) [X, V, Y] = g3; else { V = g3[0]; const o = opp(V); if (!o) continue; [X, Y] = o; }
        add(q[4], [X, V, Y, q[2], q[3]], q[4] + ' = phangiacgoc(' + [X, V, Y, q[2], q[3]].join(', ') + ')', 'phân giác', ['doan ' + V + q[4], 'goc ' + X + V + q[4] + ' ' + q[4] + V + Y]); hit = true;
      }
      // hình chiếu, chân đường vuông góc, kẻ AH ⊥ BC
      const r4 = re('((?:PN)(?:\\s*(?:,|và)\\s*PN)*)\\s+(?:lần lượt|tương ứng|theo thứ tự)?\\s*là\\s+(?:các\\s+)?(?:hình chiếu\\s+(?:vuông góc\\s+)?|chân\\s+(?:các\\s+)?đường (?:vuông góc|cao)\\s+(?:kẻ\\s+)?)(?:của\\s+|từ\\s+)?(?:điểm\\s+)?(PN)\\s+(?:trên|lên|xuống|đến|tới)\\s+((?:(?:cạnh|đường thẳng)\\s+)?(?:PN){2}(?:\\s*(?:,|và)\\s*(?:PN){2})*)', 'g');
      while ((q = r4.exec(snt))) {
        const ns = listNames(q[1]), src = q[2], tg = listPairs(q[3].replace(/cạnh|đường thẳng/g, ''));
        ns.forEach((n, i) => { const ps = namesIn(tg[i] || tg[0] || ''); if (ps.length === 2) { foot(n, src, ps, 'hình chiếu'); hit = true; } });
      }
      const r5 = re('(?:kẻ\\s+)?(PN)(PN)\\s*(?:⊥|vuông góc(?:\\s+với)?)\\s*(?:đường thẳng\\s+|cạnh\\s+)?(PN)(PN)(?![A-Za-z])', 'g');
      while ((q = r5.exec(snt))) {
        if (!isDef(q[2]) && isDef(q[1])) {
          foot(q[2], q[1], [q[3], q[4]], 'đường vuông góc'); hit = true;
          // từ điểm trên đường tròn hạ vuông góc xuống cạnh: chân có thể nằm trên phần kéo dài của cạnh (đường thẳng Simson)
          if (onC.has(q[1])) cons.push({ name: '', need: [q[2]], line: '', src: '', more: ['doan ' + q[3] + q[2] + ' ' + q[4] + q[2]] });
        }
      }
      // đỉnh thứ tư: "lấy điểm E sao cho ABCE là hình bình hành"
      const rh = re('(?:tứ giác\\s+)?([A-Z]{4})\\s+là\\s+(?:một\\s+)?(hình bình hành|hình chữ nhật|hình thoi|hình vuông)', 'g');
      while ((q = rh.exec(snt))) {
        const ns = q[1].split(''), miss = ns.filter((n) => !isDef(n));
        if (miss.length !== 1 || (base.k === 'quad' && base.name === q[1])) continue;
        const i = ns.indexOf(miss[0]), p = ns[(i + 3) % 4], o = ns[(i + 2) % 4], nx = ns[(i + 1) % 4];
        add(miss[0], [p, o, nx], miss[0] + ' = hbh(' + nx + ', ' + o + ', ' + p + ')', 'đỉnh thứ tư của ' + q[2], ['doan ' + p + miss[0] + ' ' + miss[0] + nx]); hit = true;
      }
      // trên tia (đối của tia) OX lấy điểm N sao cho ON = PQ; "N thuộc tia đối của tia OX sao cho …"
      // trên các cạnh AB, BC, CA lấy các điểm D, E, F (sao cho AD = BE = CF)
      const rcl = re('trên\\s+(?:các\\s+)?(?:cạnh|đoạn thẳng|đoạn)\\s+((?:PN){2}(?:\\s*(?:,|và)\\s*(?:PN){2})+)\\s*,?\\s*(?:(?:lần lượt|tương ứng|theo thứ tự)\\s+)?lấy\\s+(?:(?:lần lượt|tương ứng|theo thứ tự)\\s+)?(?:các\\s+|hai\\s+|ba\\s+)?(?:điểm\\s+)?((?:PN)(?:\\s*(?:,|và)\\s*PN)+)(?:\\s+sao cho\\s+([^.;]+))?', 'g');
      while ((q = rcl.exec(snt))) {
        const sgs = listPairs(q[1]).map(namesIn), ns = listNames(q[2]);
        const terms = (q[3] || '').split('=').map((x) => namesIn(x)).filter((x) => x.length === 2);
        let first = null;
        ns.forEach((n, i) => {
          const sg = sgs[i]; if (!sg || sg.length !== 2 || isDef(n)) return;
          const tm = terms.find((x) => x.includes(n)), P0 = tm ? tm.find((x) => x !== n) : sg[0], Q0 = sg.find((x) => x !== P0) || sg[1];
          if (tm && first && sg.includes(P0)) add(n, [P0, Q0].concat(first), n + ' = dat(' + P0 + ', ' + Q0 + ', ' + first.join(', ') + ')', 'điểm trên cạnh');
          else { add(n, [P0, Q0], n + ' = chia(' + P0 + ', ' + Q0 + ', ' + (tm ? 0.35 : 0.45) + ')', 'điểm trên cạnh'); if (tm) first = [P0, n]; }
          onSeg[n] = sg;
        });
        if (terms.length >= 2) cons.push({ name: '', need: ns, line: '', src: '', more: ['bang ' + terms.map((x) => x.join('')).join(' ') + ' = #'] });
        hit = true;
      }
      // đường trung trực d của đoạn thẳng AB (đường thẳng có tên); điểm trên đó dựng bởi các mẫu "M thuộc d"
      const rtr = re('đường trung trực\\s+(PN)(PN)\\s+(?:của\\s+)?(?:đoạn thẳng\\s+|đoạn\\s+|cạnh\\s+)?(PN)(PN)(?![A-Za-z])', 'g');
      while ((q = rtr.exec(snt))) {
        const [X, Y, A0, B0] = [q[1], q[2], q[3], q[4]]; if (isDef(X)) continue;
        const z = helper(), h = helper(); hidden.push(z, h);
        add(X, [A0, B0], z + ' = trungdiem(' + A0 + ', ' + B0 + ')\n' + h + ' = quay(' + A0 + ', ' + z + ', 90)\n' + X + ' = chia(' + z + ', ' + h + ', 1.7)\n' + Y + ' = doixung(' + X + ', ' + z + ')', 'đường trung trực', ['doan ' + X + Y, 'vuong ' + X + z + B0, 'bang ' + A0 + z + ' ' + z + B0 + ' = #']);
        cons.push({ name: Y, need: [X], line: '', src: '', more: [] }); lineThrough[X + Y] = z; hit = true;
      }
      // các đường trung trực của AB và AC cắt nhau tại O / O là giao điểm của các đường trung trực…
      const rtr2 = re('(?:(PN)\\s+là\\s+giao điểm\\s+(?:của\\s+)?)?(?:các\\s+|hai\\s+|ba\\s+)?đường trung trực\\s+(?:của\\s+)?(?:các\\s+|hai\\s+)?(?:cạnh\\s+|đoạn thẳng\\s+)?(PN)(PN)\\s*(?:,|và)\\s*(?:cạnh\\s+|đoạn thẳng\\s+)?(PN)(PN)(?:\\s*(?:,|và)\\s*(?:PN)(?:PN))?(?:\\s+(?:của tam giác\\s+[A-Z]{3}\\s+)?cắt nhau\\s+tại\\s+(?:điểm\\s+)?(PN))?', 'g');
      while ((q = rtr2.exec(snt))) {
        const n = q[1] || q[6], ns = [...new Set([q[2], q[3], q[4], q[5]])]; if (!n || isDef(n) || ns.length !== 3) continue;
        const m1 = helper(), m2 = helper(); hidden.push(m1, m2);
        add(n, ns, m1 + ' = trungdiem(' + q[2] + ', ' + q[3] + ')\n' + m2 + ' = trungdiem(' + q[4] + ', ' + q[5] + ')\n' + n + ' = tamngoai(' + ns.join(', ') + ')', 'giao các đường trung trực',
          ['doan ' + m1 + n + ' ' + m2 + n, 'vuong ' + n + m1 + q[3] + ' ' + n + m2 + q[5], 'bang ' + q[2] + m1 + ' ' + m1 + q[3] + ' = #', 'bang ' + q[4] + m2 + ' ' + m2 + q[5] + ' = #', 'diem ' + n]);
        hit = true;
      }
      // "tam giác ABC và tam giác MNP có AB = MN, …": tam giác MNP là bản sao của ABC dời sang phải (A→M, B→N, C→P)
      {
        const r2t = re('(?:hai\\s+)?tam giác\\s+(PN)(PN)(PN)\\s+và\\s+(?:tam giác\\s+)?(PN)(PN)(PN)(?![A-Za-z])', 'g');
        while ((q = r2t.exec(snt))) {
          const T1 = [q[1], q[2], q[3]], T2 = [q[4], q[5], q[6]];
          if (!T1.every(isDef) || T2.some(isDef) || new Set(T1.concat(T2)).size !== 6) continue;
          add(T2[1], T1, T2[1] + ' = chia(' + T1[1] + ', ' + T1[2] + ', 1.5)', 'tam giác bằng nhau (bản sao dời sang phải)', ['doan ' + T2[0] + T2[1] + ' ' + T2[1] + T2[2] + ' ' + T2[2] + T2[0]]);
          add(T2[0], T1.concat([T2[1]]), T2[0] + ' = tinhtien(' + T1[0] + ', ' + T1[1] + ', ' + T2[1] + ')', 'tam giác bằng nhau');
          add(T2[2], T1.concat([T2[1]]), T2[2] + ' = tinhtien(' + T1[2] + ', ' + T1[1] + ', ' + T2[1] + ')', 'tam giác bằng nhau');
          hit = true;
        }
      }
      // vẽ hình bình hành ACMN (đã có ba đỉnh, một đỉnh mới): đỉnh mới = hai đỉnh kề − đỉnh đối
      {
        const rhb = re('(?:vẽ|dựng)\\s+(?:thêm\\s+)?hình bình hành\\s+(PN)(PN)(PN)(PN)(?![A-Za-z])', 'g');
        while ((q = rhb.exec(snt))) {
          const v = [q[1], q[2], q[3], q[4]], moi = v.filter((c) => !isDef(c));
          // hai đỉnh liền nhau chưa có (ACMN, A và C đã có): M xoay A quanh C một góc nhọn, N = A + (M − C)
          if (moi.length === 2 && isDef(v[0]) && isDef(v[1])) { add(v[2], [v[0], v[1]], v[2] + ' = quay(' + v[0] + ', ' + v[1] + ', -72)', 'hình bình hành (đỉnh còn thiếu)', ['doan ' + v[1] + v[2]]); add(v[3], [v[0], v[1], v[2]], v[3] + ' = tinhtien(' + v[0] + ', ' + v[1] + ', ' + v[2] + ')', 'hình bình hành', ['doan ' + v[2] + v[3] + ' ' + v[3] + v[0]]); hit = true; continue; }
          if (moi.length !== 1) continue;
          const i = v.indexOf(moi[0]), pr = v[(i + 3) % 4], nx = v[(i + 1) % 4], op = v[(i + 2) % 4];
          add(moi[0], [pr, nx, op], moi[0] + ' = tinhtien(' + pr + ', ' + op + ', ' + nx + ')', 'hình bình hành', ['doan ' + v[0] + v[1] + ' ' + v[1] + v[2] + ' ' + v[2] + v[3] + ' ' + v[3] + v[0]]); hit = true;
        }
      }
      // trên đường thẳng qua H vuông góc với BC lấy điểm P sao cho HP = BC (độ dài bằng một đoạn đã có)
      {
        const rvh = re('(?:trên\\s+)?(?:đường thẳng\\s+)?qua\\s+(PN)\\s+(?:và\\s+|kẻ\\s+đường thẳng\\s+)?vuông góc\\s+(?:với\\s+)?(PN)(PN)\\s*,?\\s*(?:lấy|xác định)\\s+(?:điểm\\s+)?(PN)\\s+sao cho\\s+(?:(PN)(PN)\\s*=\\s*(PN)(PN)|(PN)(PN)\\s*=\\s*(PN)(PN))', 'g');
        while ((q = rvh.exec(snt))) {
          const H0 = q[1], X = q[2], Y = q[3], n = q[4], a = [q[5] || q[9], q[6] || q[10]], b = [q[7] || q[11], q[8] || q[12]];
          if (isDef(n) || !a.includes(H0) || !a.includes(n) || !isDef(b[0]) || !isDef(b[1])) continue;
          const h = helper(); hidden.push(h);
          add(n, [H0, X, Y, b[0], b[1]], h + ' = quay(' + b[1] + ', ' + b[0] + ', 90)\n' + n + ' = tinhtien(' + H0 + ', ' + b[0] + ', ' + h + ')', 'trên đường vuông góc, cách ' + H0 + ' đúng ' + b[0] + b[1], ['doan ' + H0 + n, 'vuong ' + n + H0 + X]); hit = true;
        }
      }
      // "hai đường cao này cắt nhau tại H" (đã kẻ hai đường cao ở câu trước): H là trực tâm
      {
        const rht = re('(?:hai|các)\\s+đường cao\\s+(?:này|đó|trên|ấy)\\s+cắt nhau\\s+tại\\s+(?:điểm\\s+)?(PN)(?![A-Za-z])', 'g');
        while ((q = rht.exec(snt))) {
          const n = q[1], tr = baseNames.length === 3 ? baseNames : (tris[0] || '').split(''); if (isDef(n) || tr.length !== 3) continue;
          add(n, tr, n + ' = tructam(' + tr.join(', ') + ')', 'giao hai đường cao (trực tâm)'); hit = true;
        }
      }
      // đường tròn (I) nội tiếp tam giác ABC, tiếp xúc với BC, CA, AB lần lượt tại D, E, F
      {
        const rin = re('đường tròn\\s*(?:tâm\\s+(PN)|\\(\\s*(PN)\\s*(?:;[^)]*)?\\))\\s*nội tiếp\\s+(?:tam giác\\s*((?:PN){3})?\\s*)?,?\\s*(?:và\\s+)?tiếp xúc\\s+(?:với\\s+)?(?:(?:các\\s+)?(?:cạnh\\s+|đường thẳng\\s+))?((?:PN){2})\\s*,\\s*((?:PN){2})\\s*,?\\s*(?:và\\s+)?((?:PN){2})\\s*,?\\s*(?:lần lượt\\s+|theo thứ tự\\s+|tương ứng\\s+)?(?:tại|ở)\\s+(?:các\\s+)?(?:điểm\\s+)?(PN)\\s*,?\\s*(?:và\\s+)?(PN)\\s*,?\\s*(?:và\\s+)?(PN)(?![A-Za-z])', 'g');
        while ((q = rin.exec(snt))) {
          const I0 = q[1] || q[2], tr = (q[3] ? q[3].match(/[A-Z]'*/g) : baseNames.length === 3 ? baseNames : (tris[0] || '').split('')); if (!tr || tr.length !== 3) continue;
          const sides = [q[4], q[5], q[6]], pts = [q[7], q[8], q[9]];
          if (!isDef(I0)) add(I0, tr, I0 + ' = tamnoi(' + tr.join(', ') + ')', 'tâm đường tròn nội tiếp', []);
          pts.forEach((n, i) => { const [U, V] = sides[i].match(/[A-Z]'*/g); if (!isDef(n)) add(n, [I0, U, V], n + ' = chan(' + I0 + ', ' + U + ', ' + V + ')', 'tiếp điểm của đường tròn nội tiếp', ['doan ' + I0 + n, 'vuong ' + I0 + n + U]); });
          hit = true;
        }
      }
      // đường tròn tâm B bán kính BA và đường tròn tâm C bán kính CA cắt nhau tại D (khác A): D đối xứng với A qua BC
      {
        const r2b = re('đường tròn\\s+tâm\\s+(PN)\\s+bán kính\\s+(PN)(PN)\\s+và\\s+(?:đường tròn\\s+)?tâm\\s+(PN)\\s+bán kính\\s+(PN)(PN)\\s*,?\\s*(?:chúng\\s+)?cắt nhau\\s+tại\\s+(?:điểm\\s+)?(PN)(?:\\s+khác\\s+(PN))?', 'g');
        while ((q = r2b.exec(snt))) {
          const X = q[1], Y = q[4], A0 = q[2] === X ? q[3] : q[2], n = q[7]; if (q[3] !== q[6] && q[2] !== q[5] && q[2] !== q[6] && q[3] !== q[5]) continue;
          if (isDef(n) || !isDef(X) || !isDef(Y)) continue;
          const com = [q[2], q[3]].find((c) => c !== X), h = helper(); hidden.push(h);
          add(n, [X, Y, com], h + ' = chan(' + com + ', ' + X + ', ' + Y + ')\n' + n + ' = doixung(' + com + ', ' + h + ')', 'giao điểm thứ hai của hai đường tròn (đối xứng qua đường nối tâm)', ['doan ' + X + com + ' ' + X + n + ' ' + Y + com + ' ' + Y + n, 'duongtron ' + X + ' ' + com, 'duongtron ' + Y + ' ' + com]); hit = true;
        }
      }
      // các đường thẳng (tia) AM, BM, CM cắt các cạnh đối diện (BC, CA, AB) lần lượt tại D, E, F
      {
        const rcv = re('(?:các\\s+)?(?:đường thẳng|tia|đoạn thẳng)\\s+(PN)(PN)\\s*,\\s*(PN)(PN)\\s*,?\\s*(?:và\\s+)?(PN)(PN)\\s+cắt\\s+(?:các\\s+)?(?:(?:cạnh\\s+)?đối diện|(?:các\\s+)?(?:cạnh\\s+)?(PN)(PN)\\s*,\\s*(PN)(PN)\\s*,?\\s*(?:và\\s+)?(PN)(PN))\\s+(?:lần lượt\\s+|theo thứ tự\\s+|tương ứng\\s+)?(?:tại|ở)\\s+(?:các\\s+)?(?:điểm\\s+)?(PN)\\s*,\\s*(PN)\\s*,?\\s*(?:và\\s+)?(PN)(?![A-Za-z])', 'g');
        while ((q = rcv.exec(snt))) {
          const cev = [[q[1], q[2]], [q[3], q[4]], [q[5], q[6]]], M0 = cev[0][1], res = [q[13], q[14], q[15]];
          if (!cev.every((c) => c[1] === M0) || !isDef(M0)) continue;
          const tr = baseNames.length === 3 ? baseNames : (tris[0] || '').split(''); if (tr.length !== 3) continue;
          cev.forEach(([V, , ], i) => { const [U, W] = q[7] ? [q[7 + 2 * i], q[8 + 2 * i]] : tr.filter((c) => c !== V); if (!isDef(res[i]) && isDef(V) && isDef(U) && isDef(W)) add(res[i], [V, M0, U, W], res[i] + ' = giao(' + V + ', ' + M0 + ', ' + U + ', ' + W + ')', 'cát tuyến qua ' + M0 + ' cắt cạnh đối diện', ['doan ' + V + res[i]]); });
          hit = true;
        }
      }
      // M đối xứng với B qua trung điểm của AC
      {
        const rdx2 = re('(?:(?<![A-Za-z])(PN)\\s+(?:là\\s+(?:điểm\\s+)?)?đối xứng\\s+(?:với|của)\\s+(PN)|điểm\\s+(PN)\\s+đối xứng\\s+(?:với|của)\\s+(PN))\\s+qua\\s+trung điểm\\s+(?:của\\s+)?(?:đoạn(?:\\s+thẳng)?\\s+|cạnh\\s+)?(PN)(PN)(?![A-Za-z])', 'g');
        while ((q = rdx2.exec(snt))) {
          const n = q[1] || q[3], X = q[2] || q[4], U = q[5], V = q[6]; if (isDef(n) || !isDef(X) || !isDef(U) || !isDef(V)) continue;
          const h = helper(); hidden.push(h);
          add(n, [X, U, V], h + ' = trungdiem(' + U + ', ' + V + ')\n' + n + ' = doixung(' + X + ', ' + h + ')', 'đối xứng qua trung điểm', ['doan ' + X + n]); hit = true;
        }
      }
      // I là giao điểm của (hai) tia phân giác góc B và góc C → như "cắt nhau tại I"
      {
        const rpg3 = re('(?<![A-Za-z])(PN)\\s+là\\s+giao điểm\\s+(?:của\\s+)?(?:các\\s+|hai\\s+)?(?:tia\\s+|đường\\s+)?phân giác\\s+(?:trong\\s+)?(?:của\\s+)?(?:các\\s+|hai\\s+)?góc\\s+(PN)\\s+và\\s+(?:góc\\s+)?(PN)(?![A-Za-z])', 'g');
        while ((q = rpg3.exec(snt))) {
          const n = q[1], tr = (tris.find((x) => x.includes(q[2]) && x.includes(q[3])) || (baseNames.length === 3 ? baseNames.join('') : '')).split(''); if (isDef(n) || tr.length !== 3) continue;
          const o = tr.find((c) => c !== q[2] && c !== q[3]);
          add(n, tr, n + ' = tamnoi(' + tr.join(', ') + ')', 'giao hai phân giác', ['doan ' + q[2] + n + ' ' + q[3] + n, 'goc ' + o + q[2] + n + ' ' + n + q[2] + q[3], 'goc ' + o + q[3] + n + ' ' + n + q[3] + q[2]]); hit = true;
        }
      }
      // các tia phân giác của góc B và góc C cắt nhau tại I
      const rpg2 = re('(?:các\\s+|hai\\s+)?(?:tia\\s+|đường\\s+)?phân giác\\s+(?:trong\\s+)?(?:của\\s+)?(?:các\\s+|hai\\s+)?góc\\s+(PN)\\s+(?:và|,)\\s+(?:(?:tia\\s+|đường\\s+)?phân giác\\s+(?:của\\s+)?)?(?:góc\\s+)?(PN)(?:\\s+của tam giác\\s+[A-Z]{3})?\\s+cắt nhau\\s+tại\\s+(?:điểm\\s+)?(PN)', 'g');
      while ((q = rpg2.exec(snt))) {
        const n = q[3], tr = (tris.find((x) => x.includes(q[1]) && x.includes(q[2])) || (baseNames.length === 3 ? baseNames.join('') : '')).split(''); if (isDef(n) || tr.length !== 3) continue;
        const o = tr.find((c) => c !== q[1] && c !== q[2]);
        add(n, tr, n + ' = tamnoi(' + tr.join(', ') + ')', 'giao hai phân giác', ['doan ' + q[1] + n + ' ' + q[2] + n, 'goc ' + o + q[1] + n + ' ' + n + q[1] + q[2], 'goc ' + o + q[2] + n + ' ' + n + q[2] + q[1]]);
        hit = true;
      }
      // điểm M nằm (bên) trong tam giác ABC: không trùng trọng tâm để không lẫn với điểm đặc biệt
      const rin = re('(?:điểm\\s+)?(?<![A-Za-z])(PN)\\s+(?:là\\s+(?:một\\s+)?điểm\\s+)?(?:bất k[ìỳ]\\s+)?(?:nằm\\s+)?(?:ở\\s+)?(?:bên\\s+)?trong\\s+(?:tam giác|tứ giác)\\s*([A-Z]{3,4})?(?![A-Za-z])', 'g');
      while ((q = rin.exec(snt))) {
        const n = q[1], ns = (q[2] || (baseNames.length >= 3 ? baseNames.join('') : '')).split(''); if (isDef(n) || ns.length < 3) continue;
        add(n, ns.slice(0, 3), n + ' = tohop(0.5, ' + ns[0] + ', 0.3, ' + ns[1] + ', 0.2, ' + ns[2] + ')', 'điểm trong tam giác', ['diem ' + n]); hit = true;
      }
      // dựng ra phía ngoài (trong) tam giác ABC: tam giác đều ABD, ACE; hình vuông ABDE; tam giác vuông cân ABD tại A
      const rout2 = re('(?:vẽ|dựng)\\s+(?:về\\s+)?(?:phía\\s+ngoài\\s+(?:của\\s+)?tam giác\\s+[A-Z]{3}\\s+)?(?:các\\s+|hai\\s+)?(tam giác đều|tam giác vuông cân|hình vuông)\\s+((?:[A-Z]{3,4})(?:\\s*(?:,|và)\\s*[A-Z]{3,4})*)(?:\\s+tại\\s+(PN))?([^.;]*)', 'g');
      while ((q = rout2.exec(snt))) {
        const kind = q[1], shapes = q[2].match(/[A-Z]{3,4}/g), rest = q[0];
        const inside = /phía\s+trong|cùng phía/.test(rest) && !/ngoài|khác phía/.test(rest);
        shapes.forEach((sh) => {
          const ns = sh.split(''), known = ns.filter((c) => P[c]), fresh = ns.filter((c) => !P[c] && !isDef(c));
          if (known.length !== 2 || !fresh.length) return;
          const [X, Y] = known, W = baseNames.find((c) => c !== X && c !== Y && P[c]);
          const rot = (p, o, deg) => { const a = deg * Math.PI / 180, dx = p[0] - o[0], dy = p[1] - o[1]; return [o[0] + dx * Math.cos(a) - dy * Math.sin(a), o[1] + dx * Math.sin(a) + dy * Math.cos(a)]; };
          const far = (deg) => { if (!W) return 1; const c = rot(P[Y], P[X], deg), d = Math.hypot(c[0] - P[W][0], c[1] - P[W][1]); const c2 = rot(P[Y], P[X], -deg), d2 = Math.hypot(c2[0] - P[W][0], c2[1] - P[W][1]); return (d > d2) !== inside ? 1 : -1; };
          if (kind === 'tam giác đều') { const Z = fresh[0], s = far(60); add(Z, [X, Y], Z + ' = quay(' + Y + ', ' + X + ', ' + 60 * s + ')', 'tam giác đều', ['doan ' + X + Z + ' ' + Y + Z, 'bang ' + X + Y + ' ' + Y + Z + ' ' + Z + X + ' = #']); }
          else if (kind === 'tam giác vuông cân') { const V = q[3] && known.includes(q[3]) ? q[3] : X, U = V === X ? Y : X, Z = fresh[0], s = far(90); add(Z, [X, Y], Z + ' = quay(' + U + ', ' + V + ', ' + 90 * s * (V === X ? 1 : -1) + ')', 'tam giác vuông cân', ['doan ' + V + Z + ' ' + U + Z, 'vuong ' + U + V + Z, 'bang ' + V + U + ' ' + V + Z + ' = #']); }
          else if (fresh.length === 2) {
            // hình vuông XYZT theo thứ tự đỉnh trong tên: hai đỉnh mới quay từ hai đỉnh đã có
            const i0 = ns.indexOf(X), i1 = ns.indexOf(Y), [A1, B1] = (i1 === (i0 + 1) % 4) ? [X, Y] : [Y, X];
            const C1 = ns[(ns.indexOf(B1) + 1) % 4], D1 = ns[(ns.indexOf(B1) + 2) % 4];
            const s = (() => { const rA = rot(P[A1], P[B1], 90), rB = rot(P[A1], P[B1], -90); if (!W) return 1; return (Math.hypot(rA[0] - P[W][0], rA[1] - P[W][1]) > Math.hypot(rB[0] - P[W][0], rB[1] - P[W][1])) !== inside ? 1 : -1; })();
            add(C1, [A1, B1], C1 + ' = quay(' + A1 + ', ' + B1 + ', ' + 90 * s + ')\n' + D1 + ' = hbh(' + B1 + ', ' + A1 + ', ' + C1 + ')', 'hình vuông', ['doan ' + B1 + C1 + ' ' + C1 + D1 + ' ' + D1 + A1, 'vuong ' + A1 + B1 + C1]);
            cons.push({ name: D1, need: [C1], line: '', src: '', more: [] });
          }
        });
        hit = true;
      }
      // O là giao điểm (của) hai đường chéo (tứ giác chính)
      if (baseNames.length === 4 && (q = re('(PN)\\s+là\\s+giao điểm\\s+(?:của\\s+)?(?:hai\\s+)?đường chéo').exec(snt))) {
        const [A, B, C, D] = baseNames; add(q[1], baseNames, q[1] + ' = giao(' + A + ', ' + C + ', ' + B + ', ' + D + ')', 'giao điểm hai đường chéo', ['doan ' + A + C + ' ' + B + D]); hit = true;
      }
      // qua O kẻ (một) đường thẳng cắt AB tại E và cắt CD tại F / cắt AB, CD lần lượt tại E, F
      const rqo = re('qua\\s+(?:điểm\\s+)?(PN)\\s*,?\\s*(?:kẻ|vẽ)\\s+(?:một\\s+)?đường thẳng\\s+(?:bất k[ìỳ]\\s+)?(?:\\(?[^()]{0,40}\\)?\\s*)?cắt\\s+(?:cạnh\\s+|đường thẳng\\s+)?(PN)(PN)\\s+(?:tại\\s+(PN)\\s+và\\s+cắt\\s+(?:cạnh\\s+|đường thẳng\\s+)?(PN)(PN)\\s+tại\\s+(PN)|(?:,|và)\\s*(?:cạnh\\s+)?(PN)(PN)\\s+(?:lần lượt\\s+)?tại\\s+(PN)\\s*(?:,|và)\\s*(PN))', 'g');
      while ((q = rqo.exec(snt))) {
        const O = q[1], [X, Y] = [q[2], q[3]], [U, V] = q[4] ? [q[5], q[6]] : [q[8], q[9]], E = q[4] || q[10], F = q[7] || q[11];
        if (isDef(E) || isDef(F)) continue;
        add(E, [X, Y], E + ' = chia(' + X + ', ' + Y + ', 0.3)', 'đường thẳng qua ' + O, ['doan ' + E + F]);
        add(F, [E, O, U, V], F + ' = giao(' + E + ', ' + O + ', ' + U + ', ' + V + ')', 'đường thẳng qua ' + O);
        onSeg[E] = [X, Y]; hit = true;
      }
      // vẽ tia Ot nằm trong góc xOy (giữa hai tia, lệch về phía Ox)
      const rtg = re('tia\\s+(PN)(PN)\\s+(?:nằm\\s+)?(?:trong|ở trong|nằm giữa)\\s+(?:góc\\s+)?(PN)(PN)(PN)', 'g');
      while ((q = rtg.exec(snt))) {
        const [O, T, A0, V, B0] = [q[1], q[2], q[3], q[4], q[5]];
        if (O !== V || isDef(T)) continue;
        const h = helper(); hidden.push(h); add(T, [O, A0, B0], h + ' = chia(' + A0 + ', ' + B0 + ', 0.42)\n' + T + ' = dat(' + O + ', ' + h + ', ' + O + ', ' + A0 + ')', 'tia nằm trong góc', ['doan ' + O + T]); hit = true;
      }
      // trên tia Ox lấy hai điểm A và B (sao cho OA = 3 cm, OB = 6 cm)
      const rtia2 = re('trên\\s+tia\\s+(PN)(PN)\\s*,?\\s*lấy\\s+(?:hai|ba|các)\\s+điểm\\s+((?:PN)(?:\\s*(?:,|và)\\s*PN)+)', 'g');
      while ((q = rtia2.exec(snt))) {
        const O = q[1], X = q[2], ns = listNames(q[3]);
        ns.forEach((n, i) => {
          if (isDef(n)) return;
          const w = re('(?:' + O + n + '|' + n + O + ')\\s*=\\s*(\\d+(?:[.,]\\d+)?)').exec(snt), r = w && lenOf(w[1]);
          add(n, [O, X], n + (r ? ' = dat(' + O + ', ' + X + ', ' + r2(r.v) + ')' : ' = chia(' + O + ', ' + X + ', ' + r2((i + 1) / (ns.length + 1)) + ')'), 'điểm trên tia', ['doan ' + O + n]);
          onSeg[n] = [O, X];
        });
        hit = true;
      }
      // "lấy các điểm A, B theo thứ tự thuộc Ox và Oy sao cho OA = OB", "M, N lần lượt thuộc cạnh AB, AC sao cho AM = AN"
      const rlst = re('(?:(?:lấy|cho|vẽ)\\s+)?(?:các\\s+|hai\\s+|ba\\s+)?(?:điểm\\s+)?(?<![A-Za-z])((?:PN)(?:\\s*(?:,|và)\\s*PN)+)\\s+(?:theo thứ tự|lần lượt|tương ứng)\\s+(?:thuộc|nằm trên|trên|là điểm (?:thuộc|trên))\\s+(?:các\\s+|hai\\s+)?(tia\\s+|cạnh\\s+|đoạn thẳng\\s+|đoạn\\s+|đường thẳng\\s+)?((?:PN){2}(?:\\s*(?:,|và)\\s*(?:tia\\s+|cạnh\\s+|đoạn thẳng\\s+|đường thẳng\\s+)?(?:PN){2})+)(?:\\s*\\([^)]*\\))?(?:\\s*,?\\s*sao cho\\s+([^;.]+))?', 'g');
      while ((q = rlst.exec(snt))) {
        const ns = listNames(q[1]), sgs = q[3].split(/\s*(?:,|và)\s*/).map((x) => namesIn(x.replace(/^(?:tia|cạnh|đoạn thẳng|đường thẳng)\s+/, ''))).filter((x) => x.length === 2);
        if (ns.length !== sgs.length || ns.some((n) => isDef(n))) continue;
        const eqs = (q[4] || '').replace(/\s+/g, '').split(/[,;]|và/).map((c) => re('^(PN)(PN)=(PN)(PN)$').exec(c)).filter(Boolean);
        ns.forEach((n, i) => {
          const [U, V] = sgs[i], ray = /tia/.test(q[2] || '') || lcLabel[V];
          // độ dài bằng một đoạn đã có (OB = OA, AN = AM): đặt trên tia UV cách U đúng đoạn đó
          const e = eqs.map((w) => ([w[1], w[2]].sort().join() === [U, n].sort().join() ? [w[3], w[4]] : [w[3], w[4]].sort().join() === [U, n].sort().join() ? [w[1], w[2]] : null)).find((sd) => sd && !sd.includes(n) && sd.every((x) => ns.indexOf(x) < i));
          const line = e ? n + ' = dat(' + U + ', ' + V + ', ' + e.join(', ') + ')' : n + ' = chia(' + U + ', ' + V + ', ' + (ray ? 0.6 : 0.4 + 0.2 * (i % 2)) + ')';
          add(n, e ? [U, V].concat(e) : [U, V], line, ray ? 'điểm trên tia' : 'điểm trên đoạn', ['doan ' + U + n].concat(e ? ['bang ' + U + n + ' ' + e.join('') + ' = #'] : []));
          onSeg[n] = [U, V]; dots.add(n);
        });
        hit = true;
      }
      const rtia = re('(?:trên\\s+tia\\s+(?:phân giác\\s+)?(đối\\s+của\\s+tia\\s+)?(PN)(PN)\\s*,?\\s*lấy\\s+(?:một\\s+)?(?:điểm\\s+)?(PN)|(PN)\\s+(?:là\\s+(?:một\\s+)?điểm\\s+)?(?:bất k[ìỳ]\\s+)?(?:thuộc|nằm trên|trên)\\s+tia\\s+(?:phân giác\\s+)?(đối\\s+của\\s+tia\\s+)?(PN)(PN))(?:\\s+sao cho\\s+([^,;.]+))?', 'g');
      while ((q = rtia.exec(snt))) {
        const opp = !!(q[1] || q[6]), O = q[2] || q[7], X = q[3] || q[8], n = q[4] || q[5];
        if (isDef(n) || !O || !X) continue;
        const c3 = ((q[9] || '').split(/\s+và\s+/).find((p) => namesIn(p).includes(n)) || q[9] || '').replace(/\s+/g, ''), w = re('^(PN)(PN)=(PN)(PN)$').exec(c3), wn = re('^(PN)(PN)=([\\d.,]+)(?:cm)?$').exec(c3);
        let line, need = [O, X], tk = [];
        const side = w && ([w[1], w[2]].sort().join() === [O, n].sort().join() ? [w[3], w[4]] : [w[3], w[4]].sort().join() === [O, n].sort().join() ? [w[1], w[2]] : null);
        let dir = X, pre = '';
        if (opp) { dir = helper(); pre = dir + ' = doixung(' + X + ', ' + O + ')\n'; hidden.push(dir); }
        if (side && opp && side.sort().join() === [O, X].sort().join()) { line = n + ' = doixung(' + X + ', ' + O + ')'; pre = ''; hidden.pop(); tk = [O + X, O + n]; }
        else if (side) { line = pre + n + ' = dat(' + O + ', ' + dir + ', ' + side.join(', ') + ')'; need = need.concat(side); tk = [side.join(''), O + n]; }
        else if (wn && [wn[1], wn[2]].sort().join() === [O, n].sort().join()) { const r = lenOf(wn[3]); line = pre + n + ' = dat(' + O + ', ' + dir + ', ' + r2(r ? r.v : 1) + ')'; }
        else {
          // tia đã có điểm khác (H trên Oz rồi lấy C trên Oz): đặt xa hơn, không trùng; "sao cho HC > HO": C ở phía ngoài H
          const cung = Object.keys(onSeg).filter((k) => k !== n && onSeg[k][0] === O && onSeg[k][1] === X);
          // điểm trên tia khác cùng gốc (A trên Ox, B trên Oy): khác khoảng cách, tránh vô tình OA = OB (trường hợp đặc biệt)
          const tiaKhac = Object.keys(onSeg).some((k2) => k2 !== n && onSeg[k2][0] === O && onSeg[k2][1] !== X);
          const k = opp ? 0.8 : !cung.length ? (tiaKhac ? 0.85 : 0.6) : /[>]/.test(c3) || cung.length === 1 ? 0.95 : 0.3;
          line = pre + n + ' = chia(' + O + ', ' + (opp ? dir : X) + ', ' + k + ')';
          if (c3 && !/[<>]/.test(c3)) notes.push('điểm ' + n + ' trên tia ' + O + X + ': chưa rõ vị trí, đặt tạm');
        }
        add(n, need, line, opp ? 'điểm trên tia đối' : 'điểm trên tia', ['doan ' + O + n].concat(tk.length ? ['bang ' + tk.join(' ') + ' = #'] : []));
        onSeg[n] = [O, X];
        hit = true;
      }
      // ba điểm X, Y, Z thẳng hàng: nối hai điểm ngoài (đường qua điểm giữa)
      const rk = re('(?:ba\\s+điểm\\s+)?(PN)\\s*,\\s*(PN)\\s*(?:,|và)\\s*(PN)\\s+thẳng hàng', 'g');
      while ((q = rk.exec(snt))) { cons.push({ name: '', need: [q[1], q[2], q[3]], line: '', src: '', more: ['doan ' + q[1] + q[3]] }); hit = true; }
      // điều phải chứng minh "ba điểm D, E, F thẳng hàng" (các điểm đã dựng): vẽ đường thẳng qua ba điểm như hình SGK
      if (snt !== snt0) { const rk2 = re('(?:ba\\s+điểm\\s+)?(PN)\\s*,\\s*(PN)\\s*(?:,|và)\\s*(PN)\\s+thẳng hàng', 'g'); while ((q = rk2.exec(snt0.slice(cutAt)))) cons.push({ name: '', need: [q[1], q[2], q[3]], line: '', src: '', more: ['thanghang ' + q[1] + ' ' + q[2] + ' ' + q[3]] }); }
      // điểm trên cạnh theo tỉ số / độ dài
      const r6 = re('(?:(PN)\\s+(?:là\\s+(?:một\\s+)?điểm\\s+)?(?:bất k[ìỳ]\\s+)?(?:thuộc|nằm trên|trên)\\s+(?:cạnh\\s+|đoạn\\s+(?:thẳng\\s+)?)?((?:PN){2})|trên\\s+(?:cạnh\\s+|đoạn\\s+(?:thẳng\\s+)?)((?:PN){2})\\s*,?\\s*lấy\\s+(?:một\\s+)?(?:điểm\\s+)?(PN)(?:\\s+(?:tùy ý|tuỳ ý|bất k[ìỳ]))?)(?:\\s+sao cho\\s+([^,;.]+))?', 'g');
      while ((q = r6.exec(snt))) {
        const n = q[1] || q[4], sg = namesIn(q[2] || q[3]); if (sg.length !== 2 || isDef(n)) continue;
        // điều kiện ở vế sau cùng câu ("trên AC lấy K, trên tia đối của AB lấy I sao cho AK = AI = 1 cm")
        if (!q[5]) { const sau = (re('sao cho\\s+([^.;]+)').exec(snt.slice(r6.lastIndex)) || [])[1]; if (sau && re('(?<![A-Za-z])(?:PN)?' + escRe(n) + '(?:PN)?\\s*=\\s*\\d').test(sau)) q[5] = sau; }
        let k = 0.4, ok = !q[5] || /bất k[ìỳ]/.test(q[0]);
        // "lấy điểm B thuộc d (B) khác H": đặt xa điểm đã nêu để hai điểm không sát nhau
        // (khác cả hai đầu mút "M khác A và D" thì giữ vị trí giữa đoạn)
        const kh = re('^\\s*,?\\s*\\(?\\s*(?:PN\\s*)?(?:khác|≠|\\\\ne)\\s+(?:điểm\\s+)?(PN)(?:\\s*(?:,|và)\\s*(PN))?').exec(snt.slice(r6.lastIndex) + ' ');
        if (kh && !(kh[2] && sg.includes(kh[1]) && sg.includes(kh[2]))) k = 0.82;
        if (q[5]) {
          { const tt = tiSo(n, sg, q[5].split(/\s+và\s+/).find((x) => namesIn(x).includes(n)) || q[5]); if (tt !== null) { add(n, sg, n + ' = chia(' + sg[0] + ', ' + sg[1] + ', ' + fx(tt) + ')', 'điểm trên cạnh'); onSeg[n] = sg; dots.add(n); hit = true; continue; } }
          // "sao cho AK = 1 cm và AI = 1 cm": vế nói về chính điểm này
          const c3 = (q[5].split(/\s+và\s+/).find((p) => namesIn(p).includes(n)) || q[5]).replace(/\s+/g, '');
          let w;
          // "CD = 2" (D trên BC, không biết độ dài cả cạnh): D cách C đúng 2 đơn vị theo hướng CB
          // (chỉ khi cạnh của hình chính có độ dài trong đề — cùng tỉ lệ với hình; phần còn lại cũng cho thì chia theo tỉ lệ)
          const coCanh = baseNames.some((a, i) => baseNames.slice(i + 1).some((b) => getL(a, b)));
          if ((w = re('^(PN)(PN)=([\\d.,]+)(?:cm|m|dm|mm)?$').exec(c3)) && [w[1], w[2]].includes(n) && !getL(sg[0], sg[1])) {
            const P = w[1] === n ? w[2] : w[1], Q = sg.find((x) => x !== P), r = lenOf(w[3]), con = getL(n, Q);
            if (sg.includes(P) && r && con) { add(n, [P, Q], n + ' = chia(' + P + ', ' + Q + ', ' + r2(r.v / (r.v + con)) + ')', 'điểm trên cạnh'); onSeg[n] = sg; dots.add(n); hit = true; continue; }
            if (sg.includes(P) && r && coCanh) { add(n, [P, Q], n + ' = dat(' + P + ', ' + Q + ', ' + r2(r.v) + ')', 'điểm trên cạnh'); onSeg[n] = sg; dots.add(n); hit = true; continue; }
          }
          if ((w = re('^(PN)(PN)=([\\d.,()/]*)(PN)(PN)$').exec(c3)) && [w[1], w[2]].includes(n) && [w[4], w[5]].includes(n)) {
            // N chia đoạn: "BN = 2NC", "NC = 2NB" (mọi thứ tự viết): |N L| = k·|N R|
            const Lp = w[1] === n ? w[2] : w[1], Rp = w[4] === n ? w[5] : w[4], r = w[3] ? lenOf(w[3]) : { v: 1 };
            if (r && sg.includes(Lp) && sg.includes(Rp) && Lp !== Rp) { const kk = r.v / (r.v + 1); k = Lp === sg[0] ? kk : 1 - kk; ok = true; }
          }
          else if ((w = re('^(PN)(PN)=([\\d.,()/]+)(PN)(PN)$').exec(c3)) && w[2] === n) { const r = lenOf(w[3]); if (r && r.v < 1) { k = w[1] === sg[0] ? r.v : 1 - r.v; ok = true; } }
          else if ((w = re('^(PN)(PN)=([\\d.,]+(?:cm)?)$').exec(c3)) && w[2] === n) { const r = lenOf(w[3]), whole = getL(sg[0], sg[1]); if (r && whole && r.v < whole && sg.includes(w[1])) { add(n, sg, n + ' = dat(' + w[1] + ', ' + sg.find((x) => x !== w[1]) + ', ' + r2(r.v) + ')', 'điểm trên cạnh'); onSeg[n] = sg; hit = true; continue; } }
          else if ((w = re('^(PN)(PN)=(PN)(PN)$').exec(c3))) {
            // hai đoạn bằng nhau, vd AE = DF với F trên CD: F cách D một đoạn bằng AE
            const s1 = [w[1], w[2]], s2 = [w[3], w[4]], mine = s1.includes(n) ? s1 : s2.includes(n) ? s2 : null, other = mine === s1 ? s2 : s1;
            const P = mine && mine.find((x) => x !== n);
            if (mine && P && sg.includes(P) && !other.includes(n)) {
              const Q = sg.find((x) => x !== P);
              add(n, [P, Q].concat(other), n + ' = dat(' + P + ', ' + Q + ', ' + other.join(', ') + ')', 'điểm trên cạnh', ['bang ' + other.join('') + ' ' + P + n + ' = #']);
              onSeg[n] = sg; hit = true; continue;
            }
          }
        }
        // đường thẳng có điểm gốc (trung trực d qua trung điểm): đặt điểm cách gốc một khoảng vừa phải, không sát đoạn AB
        const thr = lineThrough[sg.join('')];
        if (thr && !q[5]) add(n, sg, n + ' = chia(' + thr + ', ' + (lcLabel[sg[0]] ? sg[1] : sg[0]) + ', 0.75)', 'điểm trên đường thẳng');
        else add(n, sg, n + ' = chia(' + sg.join(', ') + ', ' + r2(k) + ')', 'điểm trên cạnh');
        onSeg[n] = sg;
        if (!ok) notes.push('điểm ' + n + ' trên ' + sg.join('') + ': chưa rõ vị trí, đặt tạm');
        hit = true;
      }
      // đường tròn (B; BA), đường tròn tâm B bán kính BA, đường tròn đường kính BC
      const rd = re('đường tròn\\s*(?:\\(\\s*(PN)\\s*;\\s*(PN)(PN)\\s*\\)|tâm\\s+(PN)\\s*,?\\s*bán kính\\s+(PN)(PN)|đường kính\\s+(PN)(PN))', 'g');
      while ((q = rd.exec(snt))) {
        if (q[7] && diaReg[[q[7], q[8]].sort().join('')]) { hit = true; continue; }
        if (q[7]) { const h = helper(); diaReg[[q[7], q[8]].sort().join('')] = h; circReg[h] = q[7]; circOn[h] = [q[7], q[8]]; cons.push({ name: h, need: [q[7], q[8]], line: h + ' = trungdiem(' + q[7] + ', ' + q[8] + ')', src: '', more: ['duongtron ' + h + ' ' + q[7]] }); hidden.push(h); }
        else { const c = q[1] || q[4], a = q[1] ? q[2] : q[5], b = q[1] ? q[3] : q[6]; cons.push({ name: '', need: [c, a, b], line: '', src: '', more: ['duongtron ' + c + ' ' + (a === c ? b : a)] }); }
        hit = true;
      }
      // điểm trên đường tròn, dây, tiếp tuyến
      if (cir && cir.o) {
        const O = cir.o;
        const ro = re('(?:lấy\\s+)?(?:(?:các|hai|một|ba)\\s+)?(?:điểm\\s+)?((?:PN)(?:\\s*(?:,|và)\\s*PN)*)\\s+(?:là\\s+)?(?:(?:các|hai|một|ba)\\s+)?(?:điểm\\s+)?(?:bất kì\\s+|phân biệt\\s+|khác\\s+[A-Z]\\s+)?(?:nằm\\s+)?(?:trên|thuộc)\\s+(?:nửa\\s+)?(?:đường tròn|\\(\\s*' + O + '\\s*[);]|cung)', 'g');
        while ((q = ro.exec(snt))) { listNames(q[1]).forEach((n) => { if (!isDef(n) && n !== O) { onCirc.push(n); cons.push({ name: n, need: [O], line: '', src: 'điểm trên đường tròn', more: [] }); hit = true; } }); }
        const rch = re('dây\\s+(?:cung\\s+)?((?:PN){2})', 'g');
        while ((q = rch.exec(snt))) { namesIn(q[1]).forEach((n) => { if (!isDef(n)) { if (!onCirc.length) chordFirst.push(n); else if (chordFirst.length === 1 && onCirc.length === 1) chordFirst.push(n); onCirc.push(n); cons.push({ name: n, need: [O], line: '', src: 'dây', more: [] }); } }); cons.push({ name: '', need: namesIn(q[1]), line: '', src: '', more: ['doan ' + q[1]] }); hit = true; }
        const rout = re('(?:điểm\\s+)?(PN)\\s+(?:nằm\\s+)?(?:ở\\s+)?ngoài\\s+(?:đường tròn|\\(\\s*' + O + ')', 'g');
        while ((q = rout.exec(snt))) { const d = getL(O, q[1]) || 2.3 * rr; add(q[1], [O], q[1] + ' = tron(' + O + ', ' + r2(d) + ', 0)', 'điểm ngoài đường tròn', ['diem ' + q[1]]); hit = true; }
        // hai tiếp tuyến MA, MB (A, B là các tiếp điểm)
        const rtt = re('(?:hai\\s+)?tiếp tuyến\\s+((?:PN)(?:PN)(?:\\s*(?:,|và)\\s*(?:PN)(?:PN))*)(?![A-Za-z])', 'g');
        while ((q = rtt.exec(snt))) {
          let k = 0;
          listPairs(q[1]).forEach((pq) => { const [M, A] = namesIn(pq); if (!M || !A || isDef(A)) return; k++; add(A, [M, O], A + ' = tiepdiem(' + M + ', ' + O + ', ' + rArg + ', ' + k + ')', 'tiếp điểm', ['doan ' + M + A + ' ' + O + A, 'vuong ' + O + A + M]); hit = true; });
          if (k) cons.push({ name: '', need: [O], line: '', src: '', more: ['doan ' + O + namesIn(q[1])[0]] });
        }
        // tiếp tuyến tại A (… cắt BC tại M; hai tiếp tuyến tại A và B cắt nhau tại M)
        const rta = re('tiếp tuyến\\s+(?:của\\s+(?:đường tròn\\s+)?\\(\\s*PN\\s*\\)\\s+)?tại\\s+(?:điểm\\s+)?((?:PN)(?:\\s+và\\s+PN)?)([^.;]*)', 'g');
        while (!tanDone && (q = rta.exec(snt))) {
          const at = namesIn(q[1]), hs = at.map((A) => { const h1 = helper(), h2 = helper(); hidden.push(h1, h2); cons.push({ name: h1, need: [A, O], line: h1 + ' = quay(' + O + ', ' + A + ', 90)\n' + h2 + ' = quay(' + O + ', ' + A + ', -90)', src: '', more: ['duongthang ' + h1 + h2, 'vuong ' + O + A + h1] }); return [h1, h2, A]; });
          let w;
          // tiếp tuyến có giao điểm N: vẽ tia từ N qua tiếp điểm (vượt quá tiếp điểm một chút) thay cho đường thẳng tự do
          const toN = (N) => hs.forEach((h) => { const c = cons.find((x) => x.name === h[0]); if (c) c.more[0] = 'tia ' + N + h[2]; });
          if (hs.length === 2 && (w = re('cắt nhau\\s+tại\\s+(?:điểm\\s+)?(PN)').exec(q[2]))) toN(w[1]);
          else if (hs.length === 1 && (w = re('cắt\\s+(?:đường thẳng\\s+|tia\\s+)?(PN)(PN)\\s+tại\\s+(?:điểm\\s+)?(PN)').exec(q[2]))) toN(w[3]);
          w = null;
          if (hs.length === 2 && (w = re('cắt nhau\\s+tại\\s+(?:điểm\\s+)?(PN)').exec(q[2]))) add(w[1], [hs[0][0], hs[1][0]], w[1] + ' = giao(' + hs[0][0] + ', ' + hs[0][1] + ', ' + hs[1][0] + ', ' + hs[1][1] + ')', 'giao hai tiếp tuyến');
          else if (hs.length === 1 && (w = re('cắt\\s+(?:đường thẳng\\s+|tia\\s+)?(PN)(PN)\\s+tại\\s+(?:điểm\\s+)?(PN)').exec(q[2]))) add(w[3], [hs[0][0], w[1], w[2]], w[3] + ' = giao(' + hs[0][0] + ', ' + hs[0][1] + ', ' + w[1] + ', ' + w[2] + ')', 'giao của tiếp tuyến', ['doan ' + w[1] + w[2] + ' ' + w[3] + w[1] + ' ' + w[3] + w[2]]);
          hit = true;
        }
      }
      if (hit) used.add(si);
    });
    // điểm cho bằng góc: "D trên AC sao cho góc DBC = 18°" (D trên đoạn: giao với tia quay từ đỉnh B),
    // "E nằm trong tam giác sao cho góc EAC = góc ECA = 15°" (hai góc ở hai đỉnh: giao hai tia) — tia quay vào phía trong tam giác
    {
      const gocs = [];
      tGiven.replace(re('góc\\s+((?:PN){3})\\s*=\\s*(\\d+(?:[.,]\\d+)?)\\s*°', 'g'), (m0, g, v) => { const ns = namesIn(g); if (ns.length === 3) gocs.push({ a: ns[0], o: ns[1], c: ns[2], v: +v.replace(',', '.') }); return m0; });
      const theo = {};
      gocs.forEach((g) => {
        [[g.a, g.c], [g.c, g.a]].forEach(([n, W]) => {
          if (baseNames.includes(n) || !baseNames.includes(g.o) || !baseNames.includes(W)) return;
          (theo[n] = theo[n] || []).push({ o: g.o, W, v: g.v, ten: g.a + g.o + g.c });
        });
      });
      Object.keys(theo).forEach((n) => {
        const ds = theo[n].filter((d, i, a) => a.findIndex((x) => x.o === d.o) === i);
        const tia = (d) => { const h = helper(), T = baseNames.find((c) => c !== d.o && c !== d.W); hidden.push(h); if (T) chonPhia.push({ n: h, flip: [h], U: d.o, V: d.W, W: T, cung: true }); return { h, line: h + ' = quay(' + d.W + ', ' + d.o + ', ' + d.v + ')' }; };
        const cu = cons.find((c) => c.name === n), sg = onSeg[n];
        let line = '', need = [];
        if (cu && sg && ds.length >= 1) { const t1 = tia(ds[0]); line = t1.line + '\n' + n + ' = giao(' + sg[0] + ', ' + sg[1] + ', ' + ds[0].o + ', ' + t1.h + ')'; need = sg.concat([ds[0].o, ds[0].W]); }
        else if (ds.length >= 2) { const t1 = tia(ds[0]), t2 = tia(ds[1]); line = t1.line + '\n' + t2.line + '\n' + n + ' = giao(' + ds[0].o + ', ' + t1.h + ', ' + ds[1].o + ', ' + t2.h + ')'; need = [ds[0].o, ds[0].W, ds[1].o, ds[1].W]; }
        if (!line) return;
        const more = ds.map((d) => 'doan ' + d.o + n).concat(ds.map((d) => 'goc ' + d.ten + ' = ' + d.v + '^{\\circ}'));
        if (cu) { cu.line = line; cu.need = need; cu.more = (cu.more || []).concat(more); } else cons.push({ name: n, need, line, src: 'điểm cho bằng góc', more });
        dots.add(n);
      });
    }
    // điểm trên đường tròn: rải theo các góc chưa dùng
    if (cir && cir.o) {
      const pool = chordFirst.length === 2 && !base.dia ? [210, 330, 100, 40, 150, -90] : circPool.length ? circPool : [70, 215, 325, 120, 30, -50, 160];
      onCirc.forEach((n, i) => { const c = cons.find((x) => x.name === n); if (c) c.line = n + ' = tron(' + cir.o + ', ' + rArg + ', ' + pool[i % pool.length] + ')'; });
    }
    // dựng theo thứ tự phụ thuộc
    const after = [], built = [];
    let guard = 0;
    const dung = () => {
      while (cons.length && guard++ < 120) {
        const i = cons.findIndex((c) => c.need.every((n) => made.has(n)));
        if (i < 0) break;
        const c = cons.splice(i, 1)[0];
        if (c.line) { lines.push(c.line); c.line.split('\n').forEach((l) => { const d = /^([A-Z]\d*)\s*=/.exec(l); if (d) made.add(d[1]); }); }
        if (c.name) { made.add(c.name); built.push(c.name); }
        c.more.forEach((x) => after.push(x));
      }
    };
    dung();
    // chọn đúng phía (nửa mặt phẳng bờ … chứa / không chứa …, phía ngoài tam giác): dựng thử, đo toạ độ thật, sai phía thì đổi chiều quay
    if (chonPhia.length) {
      const PLc = root.Plane || (typeof globalThis !== 'undefined' && globalThis.Plane);
      chonPhia.forEach((c) => {
        let Q; try { Q = PLc.points(lines.join('\n')); } catch (e) { return; }
        const [u, v, w, p] = [Q[c.U], Q[c.V], Q[c.W], Q[c.n]];
        if (!u || !v || !w || !p) return;
        const s = (z) => (v[0] - u[0]) * (z[1] - u[1]) - (v[1] - u[1]) * (z[0] - u[0]);
        if ((s(p) * s(w) > 0) === c.cung) return;
        for (let i = 0; i < lines.length; i++) {
          c.flip.forEach((f) => { lines[i] = lines[i].replace(new RegExp('(^|\\n)(' + f + ' = quay\\([^,]+, [^,]+, )(-?[\\d.]+)\\)'), (m0, a, b, d) => a + b + (-parseFloat(d)) + ')'); });
        }
      });
    }
    // điểm có trong giả thiết mà đề không cho đủ cách dựng (không có phép dựng nào): đặt TẠM ở vị trí hợp lý —
    // trên đường / tia / đoạn đề nói nó thuộc, nếu không thì chỗ trống của hình — để các điểm dựng từ nó vẽ tiếp được.
    // Giáo viên xem lại / mô tả lại điểm đặt tạm trong khung "Hình chưa vẽ đủ".
    const tam = [], tamXY = []; // tamXY: toạ độ các điểm tự do đã đặt tạm (điểm sau không đặt trùng chỗ)
    {
      const gtTxt = sentences.map((s) => s.replace(/#[A-Z]+\d*\b[^.]*\.?/g, ' ')).map((s) => { const c = s.search(/(?:^|\s)(?:chứng minh|chứng tỏ|suy ra|từ đó|tính|so sánh|tìm|xác định)(?=\s|$)/i); return c < 0 ? s : s.slice(0, c); }).join(' . ');
      // R, R' là bán kính ("(O;R)", "R = 5 cm", "OA = 2R"), không phải điểm
      const gtTen = gtTxt.replace(/;\s*R'?(?=\s*\))/g, ';').replace(/(?<![A-Za-zÀ-ỹ])R'?(?=\s*=\s*[\d.,]+)/g, ' ').replace(/(\d)\s*R'?(?![A-Za-zÀ-ỹ'])/g, '$1').replace(/(?<![A-Za-zÀ-ỹ])R'?(?=\s*[<>≥≤])|(?<=[<>≥≤]\s*)R'?(?![A-Za-zÀ-ỹ'])/g, ' ');
      const ten = [...new Set(namesIn(gtTen.replace(re('(?<![A-Za-zÀ-ỹ])(?:PN){2,}', 'g'), (m0) => ' ' + m0 + ' ')))].filter((n) => !lcLabel[n] && !lcHide.includes(n) && !made.has(n) && !cons.some((c) => c.name === n))
        // chữ O của "Oxy", "Ox" (dính chữ thường) không phải điểm cần đặt
        .filter((n) => re('(?<![A-Za-zÀ-ỹ])(?:PN)*' + escRe(n) + '(?:PN)*(?![a-zà-ỹ\'\\d])').test(gtTxt))
        // tên góc đánh số Â₁, B̂₂ ("góc A1 = 65°"): không phải điểm
        .filter((n) => !(/^[A-Z]\d$/.test(n) && (made.has(n[0]) || cons.some((c) => c.name === n[0]) || gtTxt.includes(n[0])) && !re('(?<!góc\\s)(?<![A-Za-zÀ-ỹ])' + n + '(?![\\d\'])').test(gtTxt.replace(/góc\s+góc/g, 'góc'))));
      const PLx = root.Plane || (typeof globalThis !== 'undefined' && globalThis.Plane);
      ten.forEach((n) => {
        const N = escRe(n);
        const co = (...xs) => xs.every((x) => made.has(x) || cons.some((c) => c.name === x));
        let line = '', cach = '', vung = false, chacChan = false; // chacChan: vị trí đề đã cho đủ (không phải đặt tạm)
        // bảng từ ngữ chỉ vị trí: mẫu câu nói về điểm n → phép dựng hợp lý
        for (const v of VI_TRI) {
          const q = re(v.rx.replace(/@/g, N)).exec(gtTxt);
          const r = q && v.mk(q, { n, co, hien, lcLabel, k: tam.length, c2: base && base.c2, cungChieu: /cùng phía|cùng chiều/.test(gtTxt) });
          if (!r) continue;
          line = n + ' = ' + r.kb; cach = r.cach; chacChan = !!r.chac; (r.more || []).forEach((x) => after.push(x)); if (r.seg) onSeg[n] = r.seg;
          // đề cho điểm tuỳ ý trong một vùng (trên cạnh, trong góc, trong tam giác, khác phía…): vị trí nào trong vùng cũng đúng — không báo đặt tạm
          vung = /^(?:nằm giữa|trên (?!phần)|trong |ngoài |khác phía|cùng phía)/.test(cach);
          break;
        }
        if (!line && PLx && PLx.points) {
          // chỗ trống: trong khung hình (nới rộng), xa các điểm đã có nhất
          let Q = {};
          try { Q = PLx.points(lines.join('\n')); } catch (e) { Q = {}; }
          const pts = Object.keys(Q).filter((k) => !hidden.includes(k)).map((k) => Q[k]).concat(tamXY);
          if (!pts.length) pts.push([0, 0]);
          const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
          const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), w = Math.max(x1 - x0, 4), h = Math.max(y1 - y0, 4);
          let best = null;
          for (let i = 0; i <= 8; i++) for (let j = 0; j <= 8; j++) {
            const p = [x0 - 0.15 * w + 1.3 * w * i / 8, y0 - 0.15 * h + 1.3 * h * j / 8], d = Math.min(...pts.map((a) => Math.hypot(a[0] - p[0], a[1] - p[1])));
            if (!best || d > best[1] + 1e-9) best = [p, d];
          }
          tamXY.push(best[0]); line = n + ' = (' + r2(best[0][0]) + ', ' + r2(best[0][1]) + ')'; cach = 'chỗ trống của hình';
        }
        if (!line) return;
        cons.push({ name: n, need: namesIn(line.replace(/^[^=]*=/, '')).filter((x) => x !== n), line, src: 'đặt tạm', more: [] });
        dots.add(n);
        if (vung) return;
        if (!chacChan) tam.push({ ten: n, cach, cau: sentences.filter((x) => re('(?<![A-Za-z])' + N + '(?![a-z\'])').test(x)).map((x) => hien(x.trim()))[0] || '' });
        notes.push('điểm ' + n + ': đề chưa cho đủ vị trí, đặt tạm ' + cach);
      });
      if (cons.length) dung(); // dựng các điểm vừa đặt (kể cả điểm trong vùng không báo đặt tạm)
    }
    cons.forEach((c) => { if (c.name && !/^Z\d+$/.test(c.name)) unknown.push('không dựng được điểm ' + c.name + ' (' + c.src + '): thiếu điểm ' + c.need.filter((n) => !made.has(n)).join(', ')); });

    // ---------- 4. Đoạn, đa giác được nhắc tới ----------
    const out = [], seen = new Set();
    const push = (s) => { if (!seen.has(s)) { seen.add(s); out.push(s); } };
    after.filter((s) => /^(doan|duongthang|tia|duongtron|ngoaitiep|noitiep|thanghang)/.test(s)).forEach((s) => { push(s); if (/^doan/.test(s)) s.slice(5).trim().split(/\s+/).forEach((sg) => { const ns = namesIn(sg); if (ns.length === 2) edge(ns[0], ns[1]); }); });
    // đa giác được nhắc tới: "tứ giác ABCD", "hình chữ nhật ABDC", và cả "ABDC là hình chữ nhật" (tên đứng trước)
    const polyM = (t.match(/(?:tam giác|tứ giác|hình bình hành|hình chữ nhật|hình thoi|hình vuông|hình thang)\s+(?:\S+\s+)?([A-Z]{3,4})(?![A-Za-z'])/g) || [])
      .concat((t.match(/(?<![A-Za-z])[A-Z]{4}(?=\s+(?:là|cũng là)\s+(?:một\s+)?(?:tứ giác|hình bình hành|hình chữ nhật|hình thoi|hình vuông|hình thang))/g) || []));
    polyM.forEach((x) => {
      const ns = namesIn(/([A-Z]{3,4})$/.exec(x)[1]);
      if (ns.every((n) => made.has(n)) && ns.join('') !== baseNames.join('')) { const sg = ns.map((n, i) => [n, ns[(i + 1) % ns.length]]).filter((p) => !edges.has(key(p[0], p[1]))); if (sg.length) push('doan ' + sg.map((p) => p.join('')).join(' ')); cyc(ns); }
    });
    let mq;
    const segRe = re('(vectơ\\s+)?(?<![A-Za-zÀ-ỹ.(])((?:PN){2})(?![A-Za-zÀ-ỹ(])', 'g');
    while ((mq = segRe.exec(t))) {
      const ns = namesIn(mq[2]);
      if (ns.length !== 2 || ns[0] === ns[1] || !ns.every((n) => made.has(n))) continue;
      // vectơ được nhắc trong đề: vẽ đoạn thẳng như hình SGK (không thêm mũi tên chồng lên cạnh)
      if (!edges.has(key(ns[0], ns[1]))) { push('doan ' + ns.join('')); edge(ns[0], ns[1]); }
    }
    out.forEach((s) => lines.push(s));
    // dấu: góc vuông, cạnh bằng nhau, góc cho trước
    after.filter((s) => /^(vuong|bang|goc|diem)/.test(s)).forEach((s) => {
      if (/^bang .* = #$/.test(s)) { tickN++; s = s.replace('#', String(Math.min(tickN, 4))); }
      marks.push(s);
    });
    const markOk = (s) => { const g = s.replace(/=.*$/, '').trim().split(/\s+/).slice(1); return g.every((x) => namesIn(x).every((n) => made.has(n))); };
    // góc chính có tia nằm trong (tia phân giác, tia Ot…) đã đánh dấu các góc con: bỏ cung số đo của góc lớn để không chồng
    if (base.k === 'ang') {
      const big = 'goc ' + base.a + base.o + base.b + ' =';
      if (marks.some((s) => /^goc /.test(s) && !s.startsWith(big) && markOk(s) && s.slice(4).trim().split(/\s+/).some((g) => namesIn(g)[1] === base.o))) {
        for (let i = marks.length - 1; i >= 0; i--) if (marks[i].startsWith(big)) marks.splice(i, 1);
      }
    }
    const vs = marks.filter((s) => /^vuong/.test(s) && markOk(s)).map((s) => s.slice(6).trim()).filter((v, i, a) => a.indexOf(v) === i);
    if (vs.length) lines.push('vuong ' + vs.join(' '));
    // ký hiệu góc: các góc bằng nhau cùng ký hiệu, các góc khác nhau khác ký hiệu (1, 2, 3… cung).
    // Nhóm góc bằng nhau không ghi số đo (cặp góc của tia phân giác) dùng cung đơn trước; góc ghi số đo: cùng số đo cùng ký hiệu.
    {
      const gs = marks.filter((s) => /^goc /.test(s) && markOk(s));
      const keyOf = (s) => { const lb = (/=\s*(.+)$/.exec(s) || [])[1]; return lb ? 'v:' + lb.trim() : 'm:' + s; };
      const keys = [...new Set(gs.filter((s) => !/=/.test(s)).map(keyOf).concat(gs.filter((s) => /=/.test(s)).map(keyOf)))];
      marks.forEach((s, i) => {
        if (!/^goc /.test(s) || !markOk(s)) return;
        const n = Math.min(4, keys.indexOf(keyOf(s)) + 1), m2 = /^goc\s+([^=]+?)\s*(=.*)?$/.exec(s);
        if (n > 1 && m2) marks[i] = 'goc ' + m2[1] + ' x' + n + (m2[2] ? ' ' + m2[2] : '');
      });
    }
    // cạnh có điểm lấy trên đó (vd trung điểm M của AB): không ghi độ dài giữa cạnh để khỏi đè tên điểm
    const busyEdge = (s) => { const m3 = /^ghi\s+(\S+)/.exec(s); if (!m3) return false; const e = namesIn(m3[1]).sort().join(); return Object.keys(onSeg).some((n) => made.has(n) && onSeg[n].slice().sort().join() === e); };
    // dấu bằng nhau đặt ở giữa cạnh: cạnh đã có điểm lấy trên đó (D trên AB của tam giác đều…) thì bỏ dấu của cạnh nguyên,
    // để không lẫn với dấu của các đoạn con (AD = BE = CF)
    const baseEdge = (e) => baseNames.some((n, i) => [n, baseNames[(i + 1) % baseNames.length]].sort().join() === e);
    const busyTick = (s) => /^bang /.test(s) && s.replace(/=.*$/, '').trim().split(/\s+/).slice(1).some((g) => { const e = namesIn(g).sort().join(); return baseEdge(e) && Object.keys(onSeg).some((n) => made.has(n) && onSeg[n].slice().sort().join() === e); });
    marks.filter((s) => !/^(vuong|diem)/.test(s) && markOk(s) && !busyEdge(s) && !busyTick(s)).forEach((s) => { if (!lines.includes(s)) lines.push(s); });
    marks.filter((s) => /^diem/.test(s)).forEach((s) => namesIn(s.slice(5)).forEach((n) => dots.add(n)));
    // điểm lấy trên một đoạn mà không có đường nào khác đi tới: bộ vẽ (plane.js) tự chấm theo toạ độ thật — giao điểm
    // của hai đường (K trên MI, nơi đường EF đi qua) đã rõ vị trí nên không chấm (như SGK)
    // nhãn viết thường của tia, đường thẳng (x, y, z, t, d); điểm thứ hai của đường thẳng một tên (d) thì ẩn
    Object.keys(lcLabel).forEach((c) => { if (made.has(c)) { lines.push('nhan ' + c + ' = ' + lcLabel[c]); dots.delete(c); } });
    lcHide.forEach((c) => { if (made.has(c)) { hidden.push(c); dots.delete(c); } });
    // tên có chỉ số (G_1, G_2 trong đề): nhãn viết chỉ số dưới
    [...made].filter((n) => /^[A-Z]\d$/.test(n) && !lcLabel[n] && !hidden.includes(n) && !/^Z\d+$/.test(n)).forEach((n) => lines.push('nhan ' + n + ' = ' + n[0] + '_{' + n[1] + '}'));
    const dd = [...dots].filter((n) => made.has(n));
    if (dd.length) lines.push('diem ' + dd.join(' '));
    const hh = hidden.filter((n) => made.has(n));
    if (hh.length) lines.push('an ' + hh.join(' '));
    // câu có vẻ là dựng hình nhưng chưa hiểu
    sentences.forEach((snt, si) => {
      if (used.has(si)) return;
      if (/(chứng minh|chứng tỏ|tính|tìm|xác định|hỏi|so sánh|giải thích|vì sao|có bằng|có song song|có vuông góc)/i.test(snt)) return;
      if (base.i != null && t.indexOf(snt) <= base.i && t.indexOf(snt) + snt.length >= base.end) return;
      if (re('(PN)\\s+(?:là|thuộc)\\s+|kẻ\\s+|vẽ\\s+|sao cho|lấy điểm|dựng\\s+').test(snt)) { unknown.push(snt.trim()); chuaHieu.push(hien(snt.trim())); }
    });
    // điểm có tên trong phần giả thiết mà chưa dựng được (kèm lí do: thiếu điểm nào), để gợi ý giáo viên sửa câu
    const thieu = [];
    {
      // bỏ nhãn của định dạng Bài giải (#C Câu 2., #G, #H1…) — không phải tên điểm
      const gt = sentences.map((s) => s.replace(/#[A-Z]+\d*\b[^.]*\.?/g, ' ')).map((s) => { const c = s.search(/(?:^|\s)(?:chứng minh|chứng tỏ|suy ra|từ đó|tính|so sánh|tìm|xác định)(?=\s|$)/i); return c < 0 ? s : s.slice(0, c); }).join(' ').replace(/;\s*R'?(?=\s*\))/g, ';').replace(/(?<![A-Za-zÀ-ỹ])R'?(?=\s*=\s*[\d.,]+)/g, ' ').replace(/(\d)\s*R'?(?![A-Za-zÀ-ỹ'])/g, '$1').replace(/(?<![A-Za-zÀ-ỹ])R'?(?=\s*[<>≥≤])|(?<=[<>≥≤]\s*)R'?(?![A-Za-zÀ-ỹ'])/g, ' ');
      const all = [...new Set(namesIn(gt.replace(re('(?<![A-Za-zÀ-ỹ])(?:PN){2,}', 'g'), (m0) => ' ' + m0 + ' ')))].filter((n) => !lcLabel[n] && !lcHide.includes(n))
        // tên góc đánh số ("góc A1 = 65°"): không phải điểm
        .filter((n) => !(/^[A-Z]\d$/.test(n) && !re('(?<!góc\\s)(?<![A-Za-zÀ-ỹ])' + n + '(?![\\d\'])').test(gt.replace(/góc\s+góc/g, 'góc'))))
        // chữ hoa đầu từ tiếng Việt ("Tại sao", "Vì") không phải tên điểm: phải có lần đứng riêng / trong tên đoạn, góc
        .filter((n) => re('(?<![A-Za-zÀ-ỹ])(?:PN)*' + escRe(n) + '(?:PN)*(?![a-zà-ỹ\'\\d])').test(gt));
      all.forEach((n) => {
        if (made.has(n)) return;
        const c = cons.find((x) => x.name === n), can = c ? c.need.filter((x) => !made.has(x)) : [];
        // câu nói tới điểm (bỏ câu kết luận "chứng minh …")
        const cau = sentences.filter((s) => re('(?<![A-Za-z])' + escRe(n) + '(?![a-z\'])').test(s) && !/^\s*(?:chứng minh|chứng tỏ|suy ra|tính|so sánh|tìm|xác định)(?=\s|$)/i.test(s)).map((s) => hien(s.trim())).slice(0, 2);
        thieu.push({ ten: n, can: can.map((x) => hien(x)), cau });
      });
    }
    // tia đặt tên chữ thường (Ox, Oz…): điểm dựng thêm nằm trên tia mà xa hơn đầu tia (M trên Oz) thì kéo dài tia qua điểm đó
    // — đầu tia (mang tên x, z) luôn ở cuối nét, không có điểm nào "lòi" ra ngoài tia (tính bằng toạ độ thật của src/plane.js)
    const PLN = root.Plane || (typeof globalThis !== 'undefined' && globalThis.Plane);
    if (PLN && PLN.points && Object.keys(lcLabel).length) {
      try {
        const Q = PLN.points(lines.join('\n'));
        Object.keys(lcLabel).forEach((X) => {
          if (!Q[X] || lcHide.includes(X)) return;
          const segL = lines.find((l) => re('^doan\\s.*(?<![A-Za-z])(PN)' + X + '(?![A-Za-z\'])').test(l));
          const mO = segL && re('(?<![A-Za-z])(PN)' + X + '(?![A-Za-z\'])').exec(segL.slice(5)); if (!mO || !Q[mO[1]]) return;
          const O = mO[1], o = Q[O], x = Q[X], dx = x[0] - o[0], dy = x[1] - o[1], L2 = dx * dx + dy * dy; if (!L2) return;
          let tmax = 0;
          Object.keys(Q).forEach((n) => {
            if (n === X || n === O || /^Z\d+$/.test(n) || lcLabel[n]) return;
            const p = Q[n], t = ((p[0] - o[0]) * dx + (p[1] - o[1]) * dy) / L2, d = Math.abs((p[0] - o[0]) * dy - (p[1] - o[1]) * dx) / Math.sqrt(L2);
            if (d < 1e-6 && t > tmax) tmax = t;
          });
          if (tmax <= 0.8) return;
          // giữ X cho các phép dựng khác (điểm khác dựng theo X); nét tia vẽ tới điểm phụ E xa hơn, tên tia chuyển sang E
          const i = lines.findIndex((l) => l.startsWith(X + ' = ')); if (i < 0) return;
          const E = helper();
          lines.splice(i + 1, 0, E + ' = chia(' + O + ', ' + X + ', ' + r2(tmax + 0.22) + ')');
          const seg = new RegExp('(^|\\s)(' + O + X + '|' + X + O + ')(?=\\s|$)');
          for (let j = 0; j < lines.length; j++) if (/^doan /.test(lines[j]) && seg.test(lines[j])) lines[j] = lines[j].replace(seg, '$1' + O + E);
          for (let j = 0; j < lines.length; j++) if (lines[j] === 'nhan ' + X + ' = ' + lcLabel[X]) lines[j] = 'nhan ' + E + ' = ' + lcLabel[X];
          hidden.push(X);
        });
        const hh2 = hidden.filter((n) => made.has(n) || lines.some((l) => l.startsWith(n + ' = ')));
        const ai = lines.findIndex((l) => /^an /.test(l));
        if (hh2.length) { if (ai >= 0) lines[ai] = 'an ' + [...new Set(hh2)].join(' '); else lines.push('an ' + [...new Set(hh2)].join(' ')); }
      } catch (err) { /* giữ nguyên */ }
    }
    if (lines.filter((l) => /^[A-Z]/.test(l)).length < 2 && !(lines.filter((l) => /^duongtron /.test(l)).length >= 2)) return null;
    if (base.k === 'oxy' && !lines.some((l) => /^(doan|dagiac|vecto|duongtron|duongthang) /.test(l))) return null; // chỉ có điểm: không cần hình
    // Oxy: khung trục phủ cả các điểm dựng thêm (khi có src/plane.js để tính)
    if (base.k === 'oxy' && root.Plane && root.Plane.points) {
      try {
        const Q = root.Plane.points(lines.join('\n')), ps = Object.keys(Q).filter((n) => !/^Z\d+$/.test(n)).map((n) => Q[n]);
        const xs = ps.map((p) => p[0]).concat(0), ys = ps.map((p) => p[1]).concat(0);
        lines[0] = 'truc ' + [Math.floor(Math.min(...xs)) - 1, Math.ceil(Math.max(...xs)) + 1, Math.floor(Math.min(...ys)) - 1, Math.ceil(Math.max(...ys)) + 1].join(' ');
      } catch (err) { /* giữ khung theo các điểm cho trước */ }
    }
    // các điểm đã dựng từ lời đề (không kể đỉnh hình chính, điểm phụ): để giáo viên mô tả lại điểm vẽ sai
    const diem = built.filter((n) => !/^Z\d+$/.test(n) && !lcLabel[n] && !lcHide.includes(n) && !hidden.includes(n) && !baseNames.includes(n))
      .map((n) => ({ ten: n, cau: sentences.filter((s) => re('(?<![A-Za-z])' + escRe(n) + '(?![a-z\'])').test(s)).map((s) => hien(s.trim()))[0] || '' }))
      .filter((d, i, a) => d.cau && a.findIndex((x) => x.ten === d.ten) === i);
    return { kind: tpl || 'tamgiac', script: lines.join('\n'), notes, unknown, chuaHieu, thieu, diem, tam };
  }

  const escRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  const api = { space, plane, norm, lenVal };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.DeHinh = api;
})(this);

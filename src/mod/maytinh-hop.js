// Hộp "Máy tính khoa học" (Ctrl+Shift+K): bàn phím kiểu Casio fx-880BTG, kết quả phân số / thập phân, giải phương trình,
// và nút chèn "Hướng dẫn bấm máy" (src/maytinh.js) vào trang để đưa sang Word / PowerPoint.
(function (root) {
  'use strict';
  root.TVM = root.TVM || {};
  root.TVM.maytinh = function (C) {
    const { esc, msg, insert, commit } = C;
    let d = null, rad = false, ans, hist = [], showDec = false;

    // phím: [nhãn, văn bản chèn, nhãn vàng (SHIFT), văn bản chèn khi có SHIFT, lớp]; '@lệnh' là phím chức năng.
    // Bố cục theo thân máy fx-880BTG PLUS: hai hàng đầu 6 cột, bốn hàng sau 5 cột. Nhãn vàng chưa dùng được vẽ mờ.
    const KEYS6 = [
      [['𝒙', 'x', '', '', 'g'], ['■/■', '/', '', '', 'g'], ['√■', '√(', '³√', 'cbrt(', 'g'], ['x■', '^(', '', '', 'g'], ['x²', '^2', 'log', 'log(', 'g'], ['log■', 'log(', 'ln', 'ln(', 'g']],
      [['Ans', 'Ans', 'Pre Ans', 'Ans'], ['sin', 'sin(', 'sin⁻¹', 'asin('], ['cos', 'cos(', 'cos⁻¹', 'acos('], ['tan', 'tan(', 'tan⁻¹', 'atan('], ['(', '(', '=', '('], [')', ')', ',', ',']],
    ];
    const KEYS = [
      [['7', '7', 'π', 'π', 'n'], ['8', '8', 'e', 'e', 'n'], ['9', '9', 'i', '', 'n'], ['⌫', '@del', 'INS', '', 'c'], ['AC', '@ac', '', '', 'c']],
      [['4', '4', 'A', '', 'n'], ['5', '5', 'B', '', 'n'], ['6', '6', 'C', '', 'n'], ['×', '×', 'Abs', 'abs('], ['÷', '÷', '%', '%']],
      [['1', '1', 'D', '', 'n'], ['2', '2', 'T', '', 'n'], ['3', '3', 'F', '', 'n'], ['+', '+', '° ′ ″', ''], ['−', '−', '(−)', '−']],
      [['0', '0', 'x', '', 'n'], ['.', '.', 'y', '', 'n'], ['×10ˣ', '×10^(', 'z', ''], ['FORMAT', '@fmt', '', '', 'f'], ['EXE', '@exe', '', '', 'e']],
    ];
    const CAT = [['n!', '!'], ['%', '%'], ['nCr', 'C('], ['nPr', 'P('], ['GCD', 'gcd('], ['LCM', 'lcm('], ['Abs', 'abs('], ['³√', 'cbrt('], ['eˣ', 'exp(']];

    const kbtn = (k) => '<button type="button" data-k="' + esc(k[1]) + '" data-s="' + esc(k[3] || '') + '" class="k ' + (k[4] || '') + '">' + (k[2] ? '<i' + (k[3] ? '' : ' class="off"') + '>' + esc(k[2]) + '</i>' : '') + esc(k[0]) + '</button>';
    function build() {
      d = document.createElement('dialog'); d.id = 'mtdlg';
      d.innerHTML = '<div class="tvhead"><b>Máy tính khoa học</b><span class="mtgoc"><label><input type="radio" name="mtgoc" value="deg" checked> Độ</label> <label><input type="radio" name="mtgoc" value="rad"> Rad</label></span><button type="button" id="mtx" title="Đóng (Esc)">✕</button></div>' +
        '<div class="mtbody"><div class="mtface"><div class="mtlcd"><div class="mtst"><span id="mtst1">DEG</span><span>FRAC</span><span>NORM</span><span class="mtmn">≡</span></div><div id="mthist"></div><input id="mtin" type="text" spellcheck="false" autocomplete="off" placeholder="Gõ biểu thức rồi bấm Enter, ví dụ (3/4+1/2)*√(16)"><div id="mtout"></div></div>' +
        '<div class="mtpad"><div class="mtg6 top">' +
        '<span class="dial" title="Phím nguồn (ON)"></span>' +
        '<button type="button" class="k home" data-k="@ac" title="HOME (xóa màn hình)"><svg viewBox="0 0 24 24"><path d="M3 12 12 4l9 8M6 10v9h12v-9" fill="none" stroke="currentColor" stroke-width="2.2"/></svg></button>' +
        '<button type="button" class="k up" data-k="@up" title="Lên (gọi lại biểu thức trước)">︿</button>' +
        '<span class="rock"><button type="button" data-k="@up" title="Cuộn lên">⇞</button><button type="button" data-k="@down" title="Cuộn xuống">⇟</button></span>' +
        '<button type="button" class="k set" data-k="@set" title="SETTINGS: đổi Độ / Radian"><svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16M9 5v4M15 10v4M8 15v4" fill="none" stroke="currentColor" stroke-width="2.2"/></svg></button>' +
        '<button type="button" class="k back" data-k="@del" title="BACK (xóa một ký tự)"><svg viewBox="0 0 24 24"><path d="M9 7 4 12l5 5M4 12h11a5 5 0 0 1 0 8h-3" fill="none" stroke="currentColor" stroke-width="2.2"/></svg></button>' +
        '<button type="button" class="k left" data-k="@left">‹</button><button type="button" class="k ok" data-k="@exe">OK</button><button type="button" class="k right" data-k="@right">›</button>' +
        '<button type="button" class="k shift" id="mtshift" data-k="@shift"><i class="t">SHIFT</i><svg viewBox="0 0 24 24"><path d="M12 4 4 13h5v7h6v-7h5z" fill="currentColor"/></svg></button>' +
        '<button type="button" class="k var" data-k="" title="VARIABLE (chưa dùng)"><i class="t">VARIABLE</i>x̲</button>' +
        '<button type="button" class="k func" data-k="" title="FUNCTION (chưa dùng)"><i class="t">FUNCTION</i><em>f</em>(x)</button>' +
        '<button type="button" class="k down" data-k="@down">﹀</button>' +
        '<button type="button" class="k cat" data-k="@cat" title="CATALOG: n!, %, nCr, nPr, GCD, LCM…"><i class="t">CATALOG</i>▤</button>' +
        '<button type="button" class="k tools" data-k="" title="TOOLS (chưa dùng)"><i class="t">TOOLS</i>○○○</button>' +
        '</div><div id="mtcat" hidden>' + CAT.map((k) => '<button type="button" data-k="' + esc(k[1]) + '">' + esc(k[0]) + '</button>').join('') + '</div>' +
        '<div class="mtg6">' + KEYS6.map((r) => r.map(kbtn).join('')).join('') + '</div>' +
        '<div class="mtg5">' + KEYS.map((r) => r.map(kbtn).join('')).join('') + '</div></div></div>' +
        '<div class="mtside"><div class="mtrow"><button type="button" id="mtbam" class="primary" title="Chèn vào trang hình các phím cần bấm trên Casio fx-880BTG cho biểu thức này">⌨ Chèn hướng dẫn bấm máy</button><button type="button" id="mtcopy">Chép kết quả</button></div>' +
        '<details class="mtpt"><summary>Giải phương trình, hệ phương trình</summary><div class="mtrow"><select id="mtloai"><option value="pt2">Bậc 2: ax²+bx+c=0</option><option value="pt3">Bậc 3: ax³+bx²+cx+d=0</option><option value="he2">Hệ 2 ẩn: a1 b1 c1  a2 b2 c2</option><option value="he3">Hệ 3 ẩn: a1 b1 c1 d1  a2 b2 c2 d2  a3 b3 c3 d3</option><option value="bpt2">Bất phương trình bậc 2: a b c</option></select><select id="mtdau" title="Dấu bất phương trình"><option value="≥">≥ 0</option><option value="≤">≤ 0</option><option value=">">&gt; 0</option><option value="<">&lt; 0</option></select><input id="mthe" type="text" value="1 -5 6" placeholder="các hệ số, cách nhau dấu cách"><button type="button" id="mtgiai">Giải</button></div><div id="mtptkq"></div><div class="mtrow"><button type="button" id="mtbampt">⌨ Chèn hướng dẫn bấm máy (giải phương trình)</button></div></details>' +
        '<details class="mtpt"><summary>Thống kê, véc-tơ, bảng giá trị, đổi dạng số, Euclid</summary><div class="mtrow"><select id="mtl2"><option value="thongke">Thống kê một biến</option><option value="vec">Véc-tơ</option><option value="bang">Bảng giá trị (Table)</option><option value="doi">Đổi phân số, hỗn số, thập phân</option><option value="euclid">ƯCLN bằng Euclid</option><option value="nto">Phân tích thừa số nguyên tố</option><option value="chiadu">Chia có dư ÷R</option><option value="tyle">Tỉ lệ thức (Ratio)</option><option value="matran">Ma trận</option><option value="daoham">Đạo hàm tại một điểm, tiếp tuyến</option><option value="tichphan">Tích phân xác định</option><option value="tong">Tổng Σ của dãy số</option><option value="ghepnhom">Số liệu ghép nhóm</option><option value="xsdl">Xác suất nhân (độc lập)</option><option value="xstp">Xác suất toàn phần</option><option value="bangtinh">Dãy số trên bảng tính</option><option value="gioihan">Dự đoán giới hạn</option><option value="luonggiac">Lượng giác, góc độ phút giây</option><option value="sophuc">Số phức</option><option value="coso">Cơ số n (Base-N)</option><option value="tamgiac">Giải tam giác</option><option value="tgdeu">Tam giác đều</option><option value="cungtron">Cung tròn, hình quạt</option><option value="khoangcach">Khoảng cách hai điểm</option><option value="xucxac">Tung xúc xắc, đồng xu</option></select><select id="mtph"><option value="tong">k1A+k2B+k3C</option><option value="dot">A·B</option><option value="cross">A×B</option><option value="goc">Góc(A,B)</option><option value="dai">|A|</option></select><select id="mtdg"><option value="hon">phân số → hỗn số</option><option value="nhap">hỗn số → phân số</option><option value="tuanhoan">thập phân tuần hoàn → phân số</option></select></div><div class="mtrow"><input id="mtd1" type="text" placeholder=""><input id="mtd2" type="text" placeholder=""><input id="mtd3" type="text" placeholder=""></div><div class="mtrow"><button type="button" id="mtgiai2">Tính</button><button type="button" id="mtbam2">⌨ Chèn hướng dẫn bấm máy</button></div><div id="mtkq2"></div></details>' +
        '<div class="mtnote">Máy tính tính chính xác phân số, căn, giai thừa, tổ hợp, lượng giác theo độ hoặc rad. Chữ vàng trên phím: bấm SHIFT trước. CATALOG mở !, %, nCr, nPr, Abs, ³√, eˣ. Phím viền vàng nét đứt trong hướng dẫn bấm máy là phím chưa đối chiếu.</div></div></div>';
      document.body.appendChild(d);
      const $$ = (s) => d.querySelector(s), inp = $$('#mtin');
      const put = (t) => { const a = inp.selectionStart, b = inp.selectionEnd; inp.setRangeText(t, a, b, 'end'); inp.focus(); };
      const exe = () => {
        const e = inp.value.trim(); if (!e) return;
        const r = MayTinh.tinh(e, { rad, ans });
        hist.push({ e, r }); if (r.ok) ans = r.exact || r.value;
        showDec = false; draw(r, e); inp.value = '';
      };
      const draw = (r, e) => {
        $$('#mthist').innerHTML = hist.slice(-4).map((h) => '<div><span>' + esc(h.e) + '</span><b>' + esc(h.r.ok ? h.r.text : h.r.error) + '</b></div>').join('');
        if (!r) { $$('#mtout').textContent = ''; return; }
        $$('#mtout').innerHTML = r.ok ? (r.frac && !showDec ? '<span class="mtbig">' + esc(r.frac) + '</span>' + (r.dec !== r.frac ? '<small>≈ ' + esc(r.dec) + '</small>' : '') : '<span class="mtbig">' + esc(r.dec) + '</span>') : '<span class="mtbig mterr">' + esc(r.error) + '</span>';
      };
      let last = null;
      const redraw = () => draw(last, '');
      let shift = false;
      const setShift = (v) => { shift = v; $$('#mtshift').classList.toggle('on', v); d.querySelector('.mtpad').classList.toggle('shifted', v); };
      const press = (b) => {
        let k = b.dataset.k;
        if (k === '@shift') { setShift(!shift); return; }
        if (k === '@set') { rad = !rad; d.querySelector('input[name=mtgoc][value=' + (rad ? 'rad' : 'deg') + ']').checked = true; $$('#mtst1').textContent = rad ? 'RAD' : 'DEG'; return; }
        if (k === '@fmt') { showDec = !showDec; if (hist.length) draw(hist[hist.length - 1].r); return; }
        if (k === '@cat') { $$('#mtcat').hidden = !$$('#mtcat').hidden; return; }
        if (shift && b.dataset.s) k = b.dataset.s;
        setShift(false);
        if (k === '@exe') { exe(); last = hist.length ? hist[hist.length - 1].r : null; }
        else if (k === '@ac') { inp.value = ''; hist = []; ans = undefined; last = null; draw(null); inp.focus(); }
        else if (k === '@del') { const a = inp.selectionStart; if (a > 0) inp.setRangeText('', a - 1, a, 'end'); inp.focus(); }
        else if (k === '@left') { inp.focus(); inp.setSelectionRange(Math.max(0, inp.selectionStart - 1), Math.max(0, inp.selectionStart - 1)); }
        else if (k === '@right') { inp.focus(); inp.setSelectionRange(inp.selectionEnd + 1, inp.selectionEnd + 1); }
        else if (k === '@up') { if (hist.length) { inp.value = hist[hist.length - 1].e; inp.focus(); } }
        else if (k === '@down') { inp.value = ''; inp.focus(); }
        else if (k) { put(k); $$('#mtcat').hidden = true; }
      };
      d.querySelectorAll('.mtcas button, .mtpad button, #mtcat button').forEach((bt) => { bt.onclick = () => press(bt); });
      inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); exe(); last = hist[hist.length - 1].r; } e.stopPropagation(); });
      // gõ trực tiếp x, *, / bằng bàn phím máy tính: giữ nguyên, bộ đọc hiểu cả hai kiểu
      d.querySelectorAll('input[name=mtgoc]').forEach((r) => { r.onchange = () => { rad = r.value === 'rad'; $$('#mtst1').textContent = rad ? 'RAD' : 'DEG'; }; });
      
      $$('#mtcopy').onclick = async () => { const h = hist[hist.length - 1]; if (!h || !h.r.ok) return; try { await navigator.clipboard.writeText(h.r.text); msg('Đã chép kết quả ' + h.r.text); } catch (e) { msg(h.r.text); } };
      $$('#mtx').onclick = () => d.close();
      d.addEventListener('click', (e) => { if (e.target === d) d.close(); });
      $$('#mtbam').onclick = () => {
        const e = (inp.value.trim() || (hist.length ? hist[hist.length - 1].e : '')); if (!e) return msg('Hãy gõ biểu thức cần hướng dẫn bấm máy', true);
        const t = MayTinh.tinh(e, { rad }); if (!t.ok) return msg('Biểu thức chưa đúng: ' + t.error, true);
        insert('maytinh', 'bamTinh', { bt: e.replace(/√/g, 'sqrt').replace(/−/g, '-').replace(/×/g, '*').replace(/÷/g, '/'), goc: rad ? 'rad' : 'deg' }); commit(); d.close(); msg('Đã chèn hướng dẫn bấm máy — sửa biểu thức ở khung Thuộc tính');
      };
      $$('#mtgiai').onclick = () => {
        const loai = $$('#mtloai').value, he = $$('#mthe').value, k = MayTinh.ketQua({ loai, he, dau: $$('#mtdau').value });
        $$('#mtptkq').innerHTML = k.loi ? '<span class="mterr">' + esc(k.loi) + '</span>' : k.dong.map((x) => '<div>' + esc(x.l) + '</div>').join('');
      };
      $$('#mtbampt').onclick = () => { const loai = $$('#mtloai').value, he = $$('#mthe').value; insert('maytinh', 'bamPT2', { loai, he, dau: $$('#mtdau').value }); commit(); d.close(); msg('Đã chèn hướng dẫn bấm máy giải phương trình'); };
      const MAU2 = { thongke: ['bamTK', ['Dữ liệu: 25:4 30:8 35:12 (giá trị:tần số)', '', ''], (v) => ({ dl: v[0] })], vec: ['bamVec', ['Véc-tơ A: -2 1', 'Véc-tơ B: 1 3', 'C và hệ số k1 k2 k3: 3 -2 | 1 -3 4'], (v, p) => { const c = v[2].split('|'); return { phep: p, va: v[0], vb: v[1], vc: (c[0] || '').trim(), hs: (c[1] || '1 1 1').trim() }; }], bang: ['bamBang', ['f(x), ví dụ x^2+1', 'Start End: -1 1', 'Step: 0.5'], (v) => { const t = v[1].trim().split(/\s+/); return { bt: v[0], ta: t[0], tb: t[1], bc: v[2] }; }], doi: ['bamDoi', ['Số: 29/8 hoặc 8 3/7 hoặc 0,(36)', '', ''], (v, p, g) => ({ dang: g, so: v[0] })], euclid: ['bamEuclid', ['a', 'b', ''], (v) => ({ a: v[0], b: v[1] })], nto: ['bamNTo', ['Số nguyên dương, ví dụ 1014', '', ''], (v) => ({ n: v[0] })], chiadu: ['bamChiaDu', ['Số bị chia', 'Số chia', ''], (v) => ({ a: v[0], b: v[1] })], tyle: ['bamTyLe', ['Ba hệ số: 3 8 12', '', ''], (v, p) => ({ tl: v[0], kieu: p })], daoham: ['bamDaoHam', ['f(x), ví dụ x^3-3x^2+4', 'Điểm x0: 1', ''], (v) => ({ bt: v[0], xa: v[1] })], tichphan: ['bamTichPhan', ['f(x), ví dụ x^2+1', 'Cận dưới và cận trên: 0 2', ''], (v) => { const t = v[1].trim().split(/\s+/); return { bt: v[0], xa: t[0], xb: t[1] }; }], tong: ['bamTong', ['Số hạng tổng quát theo x, ví dụ 2*3^(x-1)', 'x bắt đầu và kết thúc: 1 9', ''], (v) => { const t = v[1].trim().split(/\s+/); return { bt: v[0], xa: t[0], xb: t[1] }; }], ghepnhom: ['bamGhepNhom', ['Start End Step: 0 240 40', 'Các tần số: 11 10 6 8 4 1', ''], (v) => ({ gb: v[0], gf: v[1] })], xsdl: ['bamXSDL', ['P(A) P(B): 0.8 0.85', '', ''], (v) => ({ p: v[0] })], xstp: ['bamXSTP', ['P(A) P(B|A) P(B|Ā): 0.6 0.2 0.6', '', ''], (v) => ({ p: v[0] })], bangtinh: ['bamFib', ['Tham số: 9 (Fibonacci) | 10000 1000 14 (cấp số)', '', ''], (v, p) => ({ ts: p, p: v[0] })], gioihan: ['bamGioiHan', ['f(x), vd (sqrt(x+9)*6-18)/x; dãy số dùng x thay n', 'x tiến tới (để trống nếu x→∞): 0', ''], (v) => ({ bt: v[0], xa: v[1] })], luonggiac: ['bamLuongGiac', ['Góc: 41 32 57 hoặc 30 hoặc pi/6; giá trị nếu là hàm ngược: 0.5', '', ''], (v, p, g) => ({ ham: p, gt: v[0], dv: g })], sophuc: ['bamSoPhuc', ['Biểu thức: (1+i)^4+(1-i)^2', '', ''], (v) => ({ z: v[0] })], coso: ['bamCoSo', ['Biểu thức trong cơ số đã chọn: 11+1, 1F+1, 1010 and 1100', '', ''], (v, p) => ({ bt: v[0], cs: p })], tamgiac: ['bamTamGiac', ['Hai cạnh và góc xen giữa: 5 5 70; hoặc ba cạnh: 3 4 5', '', ''], (v, p) => ({ p: v[0], tgm: p })], tgdeu: ['bamTgDeu', ['Độ dài cạnh: 5', '', ''], (v) => ({ p: v[0] })], cungtron: ['bamCungTron', ['Bán kính và góc ở tâm (độ): 5 60', '', ''], (v) => ({ p: v[0] })], khoangcach: ['bamKhoangCach', ['x1 y1 x2 y2: 1 2 4 6', '', ''], (v) => ({ p: v[0] })], xucxac: ['bamXucXac', ['Số xúc xắc (hoặc số đồng xu) và số lần tung: 1 150', '', ''], (v, p) => ({ p: v[0], mo: p })], matran: ['bamMatTran', ['MatA: 2 1;1 1', 'MatB: 2 -1;-1 2', ''], (v, p) => ({ ma: v[0], mb: v[1], mphep: p })] };
      const OPT = { vec: [['tong', 'k1A+k2B+k3C'], ['dot', 'A·B'], ['cross', 'A×B'], ['goc', 'Góc(A,B)'], ['dai', '|A|']], xucxac: [['xucxac', 'Xúc xắc'], ['dongxu', 'Đồng xu']], luonggiac: [['sin', 'sin'], ['cos', 'cos'], ['tan', 'tan'], ['asin', 'sin⁻¹'], ['acos', 'cos⁻¹'], ['atan', 'tan⁻¹']], coso: [['2', 'Nhị phân'], ['16', 'Thập lục phân'], ['8', 'Bát phân'], ['10', 'Thập phân']], tamgiac: [['ccg', 'Hai cạnh + góc xen giữa'], ['ccc', 'Ba cạnh → ba góc'], ['heron', 'Ba cạnh → diện tích']], bangtinh: [['fib', 'Fibonacci'], ['csc', 'Cấp số cộng u1 d n'], ['csn', 'Cấp số nhân u1 q n']], tyle: [['xd', 'A:B = X:D'], ['cx', 'A:B = C:X']], matran: [['tich', 'A×B'], ['tong', 'A+B'], ['hieu', 'A−B'], ['det', 'Det A'], ['nghich', 'A⁻¹'], ['chuyenvi', 'Trn A'], ['binhphuong', 'A²']] };
      const tt2 = () => { const m = MAU2[$$('#mtl2').value]; ['#mtd1', '#mtd2', '#mtd3'].forEach((q, i) => { $$(q).placeholder = m[1][i]; $$(q).hidden = !m[1][i]; }); const ol = OPT[$$('#mtl2').value]; const dgo = $$('#mtl2').value === 'luonggiac'; $$('#mtdg').innerHTML = dgo ? '<option value="deg">Độ</option><option value="rad">Radian</option><option value="dms">Độ phút giây</option>' : '<option value="hon">phân số → hỗn số</option><option value="nhap">hỗn số → phân số</option><option value="tuanhoan">thập phân tuần hoàn → phân số</option>'; $$('#mtph').hidden = !ol; if (ol) $$('#mtph').innerHTML = ol.map((x) => '<option value="' + x[0] + '">' + x[1] + '</option>').join(''); $$('#mtdg').hidden = !(dgo || $$('#mtl2').value === 'doi'); };
      const dat2 = () => { const l = $$('#mtl2').value, m = MAU2[l]; return Object.assign({ loai: l }, m[2]([$$('#mtd1').value, $$('#mtd2').value, $$('#mtd3').value], $$('#mtph').value, $$('#mtdg').value)); };
      $$('#mtl2').onchange = tt2; tt2();
      $$('#mtgiai2').onclick = () => { const k = MayTinh.ketQua(dat2()); $$('#mtkq2').innerHTML = k.loi ? '<span class="mterr">' + esc(k.loi) + '</span>' : k.dong.map((x) => '<div>' + esc(x.l) + '</div>').join(''); };
      $$('#mtbam2').onclick = () => { const o = dat2(), k = MayTinh.ketQua(o); if (k.loi) { $$('#mtkq2').innerHTML = '<span class="mterr">' + esc(k.loi) + '</span>'; return; } insert('maytinh', MAU2[o.loai][0], o); commit(); d.close(); msg('Đã chèn hướng dẫn bấm máy'); };
      d.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.preventDefault(); d.close(); } });
    }
    // vừa khung hình: thân máy giữ tỉ lệ như máy thật (rộng : cao ≈ 1 : 2), thu nhỏ theo chiều cao cửa sổ để không phải cuộn
    function fit() {
      if (!d) return; const f = d.querySelector('.mtface'); if (!f) return;
      f.style.zoom = 1; const nat = f.offsetHeight || 760, chrome = 46 + 24 + 34;
      const s = Math.max(0.55, Math.min(1, (window.innerHeight - chrome - 64) / nat));
      f.style.zoom = String(Math.round(s * 100) / 100);
    }
    window.addEventListener('resize', fit);
    function open() { if (!d) build(); if (!d.open) d.show(); fit(); d.querySelector('#mtin').focus(); }
    return { open };
  };
})(window);

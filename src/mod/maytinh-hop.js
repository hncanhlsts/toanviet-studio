// Hộp "Máy tính khoa học" (Ctrl+Shift+K): bàn phím kiểu Casio fx-880BTG, kết quả phân số / thập phân, giải phương trình,
// và nút chèn "Hướng dẫn bấm máy" (src/maytinh.js) vào trang để đưa sang Word / PowerPoint.
(function (root) {
  'use strict';
  root.TVM = root.TVM || {};
  root.TVM.maytinh = function (C) {
    const { esc, msg, insert, commit } = C;
    let d = null, rad = false, ans, hist = [], showDec = false;

    // phím: [nhãn, văn bản chèn vào biểu thức] hoặc [nhãn, '@lệnh']
    const KEYS = [
      [['sin⁻¹', 'asin('], ['cos⁻¹', 'acos('], ['tan⁻¹', 'atan('], ['π', 'π'], ['e', 'e']],
      [['sin', 'sin('], ['cos', 'cos('], ['tan', 'tan('], ['(', '('], [')', ')']],
      [['x²', '^2'], ['xⁿ', '^('], ['√', '√('], ['a/b', '/'], ['n!', '!']],
      [['ln', 'ln('], ['log', 'log('], ['Ans', 'Ans'], ['nCr', 'C('], ['nPr', 'P(']],
      [['7', '7'], ['8', '8'], ['9', '9'], ['DEL', '@del'], ['AC', '@ac']],
      [['4', '4'], ['5', '5'], ['6', '6'], ['×', '×'], ['÷', '÷']],
      [['1', '1'], ['2', '2'], ['3', '3'], ['+', '+'], ['−', '−']],
      [['0', '0'], ['.', '.'], [',', ','], ['(−)', '−'], ['=', '@exe']],
    ];

    function build() {
      d = document.createElement('dialog'); d.id = 'mtdlg';
      d.innerHTML = '<div class="tvhead"><b>Máy tính khoa học</b><span class="mtgoc"><label><input type="radio" name="mtgoc" value="deg" checked> Độ</label> <label><input type="radio" name="mtgoc" value="rad"> Rad</label></span><button type="button" id="mtx" title="Đóng (Esc)">✕</button></div>' +
        '<div class="mtbody"><div class="mtlcd"><div id="mthist"></div><input id="mtin" type="text" spellcheck="false" autocomplete="off" placeholder="Gõ biểu thức rồi bấm Enter, ví dụ (3/4+1/2)*√(16)"><div id="mtout"></div></div>' +
        '<div class="mtpad">' + KEYS.map((r) => r.map((k) => '<button type="button" data-k="' + esc(k[1]) + '"' + (/^\d$|^\.$/.test(k[0]) ? ' class="n"' : k[0] === '=' ? ' class="e"' : /DEL|AC/.test(k[0]) ? ' class="c"' : '') + '>' + esc(k[0]) + '</button>').join('')).join('') + '</div>' +
        '<div class="mtrow"><button type="button" id="mtsd" title="Đổi giữa phân số và số thập phân (S⇔D)">S⇔D</button><button type="button" id="mtbam" class="primary" title="Chèn vào trang hình các phím cần bấm trên Casio fx-880BTG cho biểu thức này">⌨ Chèn hướng dẫn bấm máy</button><button type="button" id="mtcopy">Chép kết quả</button></div>' +
        '<details class="mtpt"><summary>Giải phương trình, hệ phương trình</summary><div class="mtrow"><select id="mtloai"><option value="pt2">Bậc 2: ax²+bx+c=0</option><option value="pt3">Bậc 3: ax³+bx²+cx+d=0</option><option value="he2">Hệ 2 ẩn: a1 b1 c1  a2 b2 c2</option><option value="he3">Hệ 3 ẩn: a1 b1 c1 d1  a2 b2 c2 d2  a3 b3 c3 d3</option></select><input id="mthe" type="text" value="1 -5 6" placeholder="các hệ số, cách nhau dấu cách"><button type="button" id="mtgiai">Giải</button></div><div id="mtptkq"></div><div class="mtrow"><button type="button" id="mtbampt">⌨ Chèn hướng dẫn bấm máy (giải phương trình)</button></div></details>' +
        '<div class="mtnote">Máy tính tính chính xác phân số, căn, giai thừa, tổ hợp, lượng giác theo độ hoặc rad. Phím viền vàng nét đứt trong hướng dẫn bấm máy là phím chưa đối chiếu với máy thật.</div></div>';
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
      d.querySelectorAll('.mtpad button').forEach((b) => { b.onclick = () => { const k = b.dataset.k; if (k === '@exe') { exe(); last = hist.length ? hist[hist.length - 1].r : null; } else if (k === '@ac') { inp.value = ''; hist = []; ans = undefined; last = null; draw(null); inp.focus(); } else if (k === '@del') { const a = inp.selectionStart; if (a > 0) { inp.setRangeText('', a - 1, a, 'end'); } inp.focus(); } else put(k); }; });
      inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); exe(); last = hist[hist.length - 1].r; } e.stopPropagation(); });
      // gõ trực tiếp x, *, / bằng bàn phím máy tính: giữ nguyên, bộ đọc hiểu cả hai kiểu
      d.querySelectorAll('input[name=mtgoc]').forEach((r) => { r.onchange = () => { rad = r.value === 'rad'; }; });
      $$('#mtsd').onclick = () => { showDec = !showDec; if (hist.length) draw(hist[hist.length - 1].r); };
      $$('#mtcopy').onclick = async () => { const h = hist[hist.length - 1]; if (!h || !h.r.ok) return; try { await navigator.clipboard.writeText(h.r.text); msg('Đã chép kết quả ' + h.r.text); } catch (e) { msg(h.r.text); } };
      $$('#mtx').onclick = () => d.close();
      d.addEventListener('click', (e) => { if (e.target === d) d.close(); });
      $$('#mtbam').onclick = () => {
        const e = (inp.value.trim() || (hist.length ? hist[hist.length - 1].e : '')); if (!e) return msg('Hãy gõ biểu thức cần hướng dẫn bấm máy', true);
        const t = MayTinh.tinh(e, { rad }); if (!t.ok) return msg('Biểu thức chưa đúng: ' + t.error, true);
        insert('maytinh', 'bamTinh', { bt: e.replace(/√/g, 'sqrt').replace(/−/g, '-').replace(/×/g, '*').replace(/÷/g, '/'), goc: rad ? 'rad' : 'deg' }); commit(); d.close(); msg('Đã chèn hướng dẫn bấm máy — sửa biểu thức ở khung Thuộc tính');
      };
      $$('#mtgiai').onclick = () => {
        const loai = $$('#mtloai').value, he = $$('#mthe').value, k = MayTinh.ketQua({ loai, he });
        $$('#mtptkq').innerHTML = k.loi ? '<span class="mterr">' + esc(k.loi) + '</span>' : k.dong.map((x) => '<div>' + esc(x.l) + '</div>').join('');
      };
      $$('#mtbampt').onclick = () => { const loai = $$('#mtloai').value, he = $$('#mthe').value; insert('maytinh', 'bamPT2', { loai, he }); commit(); d.close(); msg('Đã chèn hướng dẫn bấm máy giải phương trình'); };
      d.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.preventDefault(); d.close(); } });
    }
    function open() { if (!d) build(); if (!d.open) d.show(); d.querySelector('#mtin').focus(); }
    return { open };
  };
})(window);

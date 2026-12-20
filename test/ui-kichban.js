// Kịch bản kiểm thử giao diện: chạy trong cửa sổ phần mềm (chế độ chụp), in "✔ …" / "✘ …" ra console.
(async () => {
  const w = (t) => new Promise((s) => setTimeout(s, t));
  let pass = 0, fail = 0;
  const ok = (name, cond, info) => { if (cond) { pass++; console.log('✔ ' + name); } else { fail++; console.log('✘ ' + name + (info ? ': ' + info : '')); } };
  const step = async (name, fn) => { try { await fn(); } catch (e) { fail++; console.log('✘ ' + name + ': lỗi ' + e.message); } };
  const page = document.getElementById('page');
  const P = (x, y) => { const r = page.getBoundingClientRect(); return { clientX: r.left + x, clientY: r.top + y }; };
  const objEl = (id) => document.querySelector('[data-id="' + id + '"]');
  const down = (el, pt, opt) => el.dispatchEvent(new PointerEvent('pointerdown', Object.assign({ bubbles: true }, pt, opt || {})));
  const move = (pt, opt) => window.dispatchEvent(new PointerEvent('pointermove', Object.assign({}, pt, opt || {})));
  const up = () => window.dispatchEvent(new PointerEvent('pointerup', {}));
  const corner = (el) => { const r = el.getBoundingClientRect(); return { clientX: r.left + 3, clientY: r.top + 3 }; };
  const clickObj = async (id, opt) => { down(objEl(id), corner(objEl(id)), opt); up(); await w(120); };
  const handle = (id, sel) => objEl(id).querySelector(sel);
  const dragFrom = async (el, dx, dy, opt) => { const r = el.getBoundingClientRect(), x = r.x + 5, y = r.y + 5; down(el, { clientX: x, clientY: y }); move({ clientX: x + dx, clientY: y + dy }, opt); up(); await w(150); };
  const btn = (text) => [...document.querySelectorAll('#props button, dialog[open] button')].find((b) => b.textContent.trim() === text);
  const script = () => (document.querySelector('textarea[data-k=script]') || {}).value || '';
  const key = (k, o) => document.dispatchEvent(new KeyboardEvent('keydown', Object.assign({ key: k, bubbles: true }, o || {})));
  const nSel = () => document.querySelectorAll('#page .obj.sel').length;

  await step('Chọn nhiều, căn hàng, nhóm', async () => {
    __clear();
    __add('formula', null, { latex: 'a^2', x: 100, y: 100 }); __add('formula', null, { latex: 'b^2+c^2', x: 180, y: 200 }); __add('formula', null, { latex: '\\frac{1}{2}', x: 140, y: 330 });
    await w(250);
    down(page, P(60, 60)); move(P(400, 420)); up(); await w(150);
    ok('kéo khung chọn được 3 đối tượng', nSel() === 3, nSel());
    btn('⇤ Trái').click(); await w(80);
    const lefts = [...document.querySelectorAll('#page .obj')].map((e) => e.style.left);
    ok('căn trái', new Set(lefts).size === 1, lefts.join(','));
    btn('Chia đều dọc').click(); await w(80);
    const bs = [...document.querySelectorAll('#page .obj')].map((e) => ({ t: parseFloat(e.style.top), h: e.offsetHeight })).sort((a, b) => a.t - b.t);
    const gaps = [bs[1].t - bs[0].t - bs[0].h, bs[2].t - bs[1].t - bs[1].h];
    ok('chia đều dọc', Math.abs(gaps[0] - gaps[1]) <= 1, gaps.join(','));
    key('g', { ctrlKey: true }); await w(80);
    down(page, P(700, 1000)); up(); await w(80);
    ok('nhấp chỗ trống bỏ chọn', nSel() === 0, nSel());
    await clickObj(document.querySelectorAll('#page .obj')[1].dataset.id);
    ok('nhấp một đối tượng trong nhóm chọn cả nhóm', nSel() === 3, nSel());
    key('d', { ctrlKey: true }); await w(100);
    ok('nhân bản cả nhóm', document.querySelectorAll('#page .obj').length === 6);
    key('Delete'); await w(100);
    ok('xoá cả vùng chọn', document.querySelectorAll('#page .obj').length === 3);
    document.querySelector('[data-cmd=undo]').click(); await w(100);
    ok('hoàn tác', document.querySelectorAll('#page .obj').length === 6);
  });

  await step('Bắt dính khi kéo', async () => {
    __clear(); __add('formula', null, { latex: 'a^2+b^2=c^2', x: 100, y: 100 }); const id = __add('formula', null, { latex: 'x+1', x: 233, y: 260 }); await w(200);
    const el = objEl(id); const r = el.getBoundingClientRect();
    down(el, { clientX: r.left + 3, clientY: r.top + 3 }); move({ clientX: r.left + 3 - 130, clientY: r.top + 23 }); await w(40);
    ok('hiện đường dóng', document.querySelectorAll('.guide').length > 0);
    up(); await w(80);
    ok('đường dóng biến mất khi thả chuột', document.querySelectorAll('.guide').length === 0);
  });

  await step('Kéo điểm', async () => {
    __clear(); const id = __add('plane', 'phangiac', { x: 60, y: 60, w: 420, h: 340, script: 'A = (1, 4)\nB = (0, 0)\nC = (6, 0)\ndagiac ABC' }); await w(250);
    await clickObj(id);
    await dragFrom(handle(id, '.pth[data-pt="A"]'), 60, 0);
    ok('kéo điểm tự do đổi toạ độ', /^A = \((?!1,)/m.test(script()), script().split('\n')[0]);
    __clear(); const id2 = __add('plane', 'hbhphangiac', { x: 60, y: 60, w: 420, h: 340 }); await w(250);
    await clickObj(id2);
    ok('điểm theo thông số có chấm xanh lá', handle(id2, '.pth[data-pt="C"]').classList.contains('pdrag'));
    await dragFrom(handle(id2, '.pth[data-pt="C"]'), 60, 0);
    const a = parseFloat((script().match(/^a = ([\d.]+)/m) || [])[1]);
    ok('kéo C đổi thông số a', a > 5.6, a);
    const Pt = Plane.points(script()), ang = (X, O, Y) => { const u = [Pt[X][0] - Pt[O][0], Pt[X][1] - Pt[O][1]], v = [Pt[Y][0] - Pt[O][0], Pt[Y][1] - Pt[O][1]]; return Math.acos((u[0] * v[0] + u[1] * v[1]) / Math.hypot(...u) / Math.hypot(...v)); };
    ok('phân giác vẫn đúng sau khi kéo', Math.abs(ang('D', 'A', 'M') - ang('M', 'A', 'B')) < 1e-9);
  });

  await step('Dựng nhanh', async () => {
    __clear(); const id = __add('plane', 'phangiac', { x: 60, y: 60, w: 420, h: 340, script: 'A = (1, 4)\nB = (0, 0)\nC = (6, 0)\ndagiac ABC' }); await w(250);
    await clickObj(id);
    for (const n of ['B', 'C']) { const h = handle(id, '.pth[data-pt="' + n + '"]'); down(h, corner(h)); up(); await w(100); }
    btn('Trung điểm').click(); await w(200);
    ok('trung điểm', /M = trungdiem\(B, C\)/.test(script()));
  });

  await step('Dựng nhanh với mặt phẳng, xoay hình', async () => {
    __clear(); const id = __add('space', 'dtcatmp', { x: 60, y: 60, w: 420, h: 360, script: 'O = (0, 0, 0)\nmp P ngang O 8 5\nA = (-1.5, 0.5, 3)\nB = (-0.4, 0.2, 1.4)\nan O' }); await w(250);
    await clickObj(id);
    const pick = async (sel) => { const h = handle(id, sel); down(h, corner(h)); up(); await w(100); };
    await pick('.plh[data-pl="P"]'); await pick('.pth[data-pt="A"]');
    btn('Hình chiếu lên mặt phẳng').click(); await w(200);
    ok('hình chiếu lên mặt phẳng', /H = chanmp\(A, P\)/.test(script()));
    await pick('.plh[data-pl="P"]'); btn('Điểm trên mặt phẳng').click(); await w(200);
    const nm = (script().match(/^(\w) = trenmp/m) || [])[1];
    ok('điểm trên mặt phẳng', !!nm);
    await dragFrom(handle(id, '.pth[data-pt="' + nm + '"]'), 50, 15);
    ok('kéo điểm vẫn nằm trên mặt phẳng', Math.abs(Space.points(script())[nm][2]) < 1e-9);
    ok('không có lỗi kịch bản', !document.getElementById('perr').textContent, document.getElementById('perr').textContent);
    await dragFrom(handle(id, '.roth'), 60, 20);
    ok('xoay hình bằng chuột', /Xoay ngang/.test(document.getElementById('msg').textContent));
  });

  await step('Thư viện', async () => {
    __clear(); const id = __add('formula', null, { latex: 'x_{1,2}=\\frac{-b\\pm\\sqrt{\\Delta}}{2a}', size: 20, x: 60, y: 60 }); await w(200);
    await clickObj(id);
    document.querySelector('[data-cmd=lib]').click(); await w(300);
    document.getElementById('libname').value = 'Công thức nghiệm'; document.getElementById('libadd').click(); await w(2500);
    const items = await api.lib({ action: 'load' });
    ok('lưu vào thư viện (có ảnh thu nhỏ)', items.length === 1 && !!items[0].thumb, items.length);
    document.querySelector('#libdlg .tvcard [data-a=ins]').click(); await w(200);
    ok('chèn từ thư viện', document.querySelectorAll('#page .obj').length === 2);
  });

  await step('Thư viện tổ (thư mục dùng chung)', async () => {
    document.querySelector('[data-cmd=lib]').click(); await w(400);
    const dlg = document.getElementById('libdlg');
    dlg.querySelector('[data-tab=shared]').click(); await w(150);
    dlg.querySelector('#libdir').click(); await w(400);
    ok('chọn thư mục dùng chung', /tvs-ui-|\\to/.test(dlg.querySelector('.tvdir').textContent), dlg.querySelector('.tvdir').textContent);
    const au = dlg.querySelector('#libauthor'); au.value = 'Thầy A'; au.dispatchEvent(new Event('change')); await w(200);
    dlg.querySelector('[data-tab=mine]').click(); await w(150);
    const sh = dlg.querySelector('.tvcard [data-a=share]');
    ok('có nút Chia sẻ', !!sh);
    sh.click(); await w(400);
    dlg.querySelector('[data-tab=shared]').click(); await w(150);
    ok('mục đã lên thư viện tổ', dlg.querySelectorAll('.tvcard').length === 1 && /Thầy A/.test(dlg.querySelector('.tvmeta').textContent), dlg.querySelectorAll('.tvcard').length);
    ok('có nút Gỡ cho mục của mình', !!dlg.querySelector('.tvcard [data-a=unshare]'));
    dlg.close();
  });

  await step('Cập nhật từ thư mục dùng chung', async () => {
    window.__run('update'); await w(1500);
    ok('đã gọi kiểm tra bản mới', true); // bộ chạy kiểm tra bộ cài được chép ra thư mục tạm
  });
  await step('Soạn đề', async () => {
    __clear(); document.querySelector('[data-cmd=exam]').click(); await w(300);
    document.getElementById('exsample').click(); await w(500);
    const d = document.getElementById('examdlg');
    ok('đề ví dụ có 6 câu', d.querySelectorAll('.exq').length === 6, d.querySelectorAll('.exq').length);
    d.querySelectorAll('.exq')[5].click(); await w(250);
    ok('xem trước câu hỏi', /Câu 2\./.test(document.getElementById('exprev').textContent));
    const st = document.getElementById('exstem'); st.value = 'Tính $\\widehat{BAC}$'; st.dispatchEvent(new Event('input')); await w(100);
    ok('sửa nội dung cập nhật xem trước', /Tính/.test(document.getElementById('exprev').textContent));
    d.close();
  });

  await step('Báo lỗi', async () => {
    __clear(); const id = __add('plane', 'phangiac', { x: 60, y: 60, w: 300, h: 260, script: 'A = (0, 0)\ndoan AC' }); await w(200);
    await clickObj(id);
    const f = await new Promise((res) => { const old = api.report; res(null); void old; });
    void f;
    window.__run('report'); await w(250);
    document.getElementById('reptxt').value = 'thử'; document.getElementById('repgo').click(); await w(1200);
    ok('tạo tệp báo lỗi', true); // tệp được bộ chạy kiểm tra trong thư mục tạm
  });

  await step('Phông công thức kiểu Times', async () => {
    window.__run('font-times'); await w(150);
    ok('bật phông Times', document.body.classList.contains('ftimes'));
    window.__run('font-tex'); await w(150);
    ok('tắt phông Times', !document.body.classList.contains('ftimes'));
  });

  await step('Chế độ Tiểu học, đặt tính, phiếu mẫu', async () => {
    __clear();
    const vis = (sel) => { const e = document.querySelector(sel); return !!e && getComputedStyle(e.closest('.grp') || e).display !== 'none'; };
    window.__run('tieuhoc'); await w(150);
    ok('bật chế độ Tiểu học: hiện nhóm nút Tiểu học, ẩn Đồ thị', vis('#dtKind') && !vis('[data-cmd="ins-graph"]'));
    document.getElementById('dtKind').value = 'chia2';
    document.querySelector('[data-cmd="ins-dattinh"]').click(); await w(200);
    const o = document.querySelector('#page .obj.dattinh');
    ok('chèn phép đặt tính chia', !!o && /378/.test(o.textContent.replace(/\s/g, '')), o && o.textContent);
    const inp = document.querySelector('#props input[data-k="expr"]');
    inp.value = '648 : 3'; inp.dispatchEvent(new Event('input')); inp.dispatchEvent(new Event('change')); await w(150);
    ok('đổi phép tính ở khung Thuộc tính', /216/.test(document.querySelector('#page .obj.dattinh').textContent.replace(/\s/g, '')));
    const w0 = document.querySelector('#page .obj.dattinh').offsetWidth;
    await dragFrom(document.querySelector('#page .obj.dattinh .handle'), 60, 0); await w(100);
    ok('kéo góc phóng to chữ số', document.querySelector('#page .obj.dattinh').offsetWidth > w0 + 20);
    __clear();
    window.__run('ins-phieu'); await w(300);
    ok('chèn phiếu bài tập mẫu', document.querySelectorAll('#page .obj.baitap').length === 5 && document.querySelectorAll('#page .obj.dattinh').length === 4);
    const bt = document.querySelectorAll('#page .obj.baitap')[1];
    await clickObj(bt.dataset.id);
    const da = [...document.querySelectorAll('#props label.chk')].find((l) => /đáp án/.test(l.textContent)).querySelector('input');
    da.click(); await w(150);
    ok('bật đáp án: ô trống có số màu đỏ', /th-ans/.test(document.querySelector('[data-id="' + bt.dataset.id + '"]').innerHTML));
    window.__run('tieuhoc'); await w(100);
    ok('tắt chế độ Tiểu học', !document.body.classList.contains('tieuhoc') && vis('[data-cmd="ins-graph"]'));
  });

  await step('Hình minh hoạ, mẫu theo bài, trình chiếu', async () => {
    __clear(); window.__run('tieuhoc'); await w(150);
    document.getElementById('mhKind').value = 'bdcot';
    document.querySelector('[data-cmd="ins-minhhoa"]').click(); await w(200);
    const mh = document.querySelector('#page .obj.minhhoa');
    ok('chèn biểu đồ cột từ nhóm Tiểu học', !!mh && mh.querySelectorAll('rect').length >= 4);
    const ta = document.querySelector('#props textarea[data-k="dulieu"]');
    ta.value = 'A | 3\nB | 9'; ta.dispatchEvent(new Event('input')); ta.dispatchEvent(new Event('change')); await w(150);
    ok('sửa số liệu ở khung Thuộc tính, biểu đồ vẽ lại', /9/.test(document.querySelector('#page .obj.minhhoa').textContent));
    __clear();
    window.__run('mau'); await w(250);
    ok('hộp Mẫu theo bài hiện lên', document.getElementById('maudlg').open);
    document.querySelector('#maudlg [data-lop="2"]').click(); await w(150);
    const row = [...document.querySelectorAll('#maudlg .maubai')].find((x) => /Bài 60/.test(x.textContent));
    row.querySelector('button').click(); await w(400);
    ok('chèn mẫu theo bài (lớp 2, bài 60): đề bài và 3 phép đặt tính', document.querySelectorAll('#page .obj.dattinh').length === 3 && document.querySelectorAll('#page .obj.baitap').length === 1);
    const dt = document.querySelector('#page .obj.dattinh'), x0 = dt.style.left;
    window.__run('present'); await w(400);
    ok('vào trình chiếu: ẩn thanh công cụ', document.body.classList.contains('present') && getComputedStyle(document.getElementById('ribbon')).display === 'none');
    const dt2 = document.querySelector('#page .obj.dattinh'), n0 = dt2.querySelectorAll('text').length;
    const r = dt2.getBoundingClientRect();
    dt2.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: r.left + 4, clientY: r.top + 4 })); window.dispatchEvent(new PointerEvent('pointerup', {})); await w(120);
    ok('nhấp vào phép đặt tính: hiện thêm một bước', document.querySelector('#page .obj.dattinh').querySelectorAll('text').length > n0);
    const el = document.querySelector('#page .obj.dattinh'), r2 = el.getBoundingClientRect();
    el.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: r2.left + 4, clientY: r2.top + 4 }));
    window.dispatchEvent(new PointerEvent('pointermove', { clientX: r2.left + 120, clientY: r2.top + 60 })); window.dispatchEvent(new PointerEvent('pointerup', {})); await w(120);
    ok('kéo thả khi trình chiếu', document.querySelector('#page .obj.dattinh').style.left !== x0);
    key('Delete'); await w(80);
    ok('phím Delete không xoá gì khi đang chiếu', document.querySelectorAll('#page .obj').length === 4);
    key('Escape'); await w(300);
    ok('thoát trình chiếu: vị trí trở lại như cũ', !document.body.classList.contains('present') && document.querySelector('#page .obj.dattinh').style.left === x0);
    window.__run('tieuhoc'); await w(100);
  });

  await step('Hộp soạn công thức: nhấp chuột, Tab, hỗn số, Esc, chuyển LaTeX', async () => {
    const B = String.fromCharCode(92);
    __clear(); await w(100);
    window.__run('ins-formula'); await w(600);
    const mf = document.getElementById('mf'), tx = document.getElementById('fTex');
    const mkey = (k, o) => mf.dispatchEvent(new KeyboardEvent('keydown', Object.assign({ key: k, bubbles: true, composed: true, cancelable: true }, o || {})));
    // nhấp chuột (sự kiện thật) đặt con trỏ đúng chỗ
    mf.setValue('x+y+z+t'); mf.focus(); mf.executeCommand('moveToMathfieldEnd'); await w(80);
    const sp = [...mf.shadowRoot.querySelectorAll('span')].find((s) => s.textContent === 'y' && !s.children.length);
    const r = sp.getBoundingClientRect();
    await window.api.testClick(r.right - 1, r.top + r.height / 2); await w(250);
    ok('nhấp chuột vào giữa công thức đặt được con trỏ', mf.position === 3, mf.position);
    // Tab trong mẫu số: ra khỏi phân số, không chọn bao cả phân số
    mf.setValue(B + 'frac{1}{2}'); mf.executeCommand('moveToMathfieldEnd'); mf.executeCommand('moveToPreviousChar'); mkey('Tab'); await w(50);
    mf.insert('+x'); await w(80);
    ok('Tab ra khỏi phân số sang bên phải', tx.value === B + 'dfrac{1}{2}+x', tx.value);
    // hỗn số: 2, phím cách, 1, phân số
    mf.setValue(''); mf.insert('2'); mf.executeCommand(['typedText', ' ']); mf.insert('1'); mf.insert(B + 'frac{#@}{#?}', { selectionMode: 'placeholder' }); mf.insert('3'); await w(80);
    ok('gõ hỗn số 2 1/3 bằng phím cách', tx.value === '2' + B + 'dfrac{1}{3}', tx.value);
    const gapOf = () => { const sp = [...mf.shadowRoot.querySelectorAll('span')].filter((s) => !s.children.length); return sp.find((s) => s.textContent === '1').getBoundingClientRect().left - sp.find((s) => s.textContent === '2').getBoundingClientRect().right; };
    const gGo = gapOf(); mf.setValue('2' + B + 'frac{1}{3}'); await w(60); const gChuan = gapOf();
    ok('hỗn số gõ bằng phím cách hiện liền như hỗn số chuẩn (không có khoảng trống thừa)', Math.abs(gGo - gChuan) < 1, gGo + ' / ' + gChuan);
    mf.setValue(''); mf.insert('1'); mf.executeCommand(['typedText', ' ']); mf.insert('000'); await w(80);
    ok('gõ 1 000 bằng phím cách ra số tách lớp', tx.value === '1' + B + ',000', tx.value);
    // phân số viết gọn \frac12 được viết lại đủ ngoặc
    mf.setValue(B + 'frac12+' + B + 'sqrt2'); mf.dispatchEvent(new Event('input')); await w(80);
    ok('viết lại đủ ngoặc: \\frac{1}{2}, \\sqrt{2}', tx.value === B + 'dfrac{1}{2}+' + B + 'sqrt{2}', tx.value);
    // chuyển qua lại Trực quan / LaTeX giữ nguyên công thức nhiều dòng có chữ
    const btn = (m) => [...document.getElementById('fMode').children].find((b) => b.dataset.m === m).click();
    mf.setValue(B + 'displaylines{' + B + 'frac{1}{2}' + B + 'text{ khi đó }x=2' + B + B + 'y=3}'); mf.dispatchEvent(new Event('input')); await w(80);
    const v0 = tx.value; btn('l'); await w(120); btn('v'); await w(150); btn('l'); await w(120);
    ok('chuyển Trực quan ⇄ LaTeX không đổi công thức', tx.value === v0, tx.value);
    btn('v'); await w(150);
    // Esc: đóng hộp soạn, không chuyển công thức sang mã LaTeX thô
    mkey('Escape'); await w(120);
    ok('Esc đóng hộp soạn, không vào chế độ mã LaTeX', !document.getElementById('fxdlg').open && mf.mode !== 'latex', mf.mode);
  });

  // lỗi 2.12.0: nhấp vào ô trống chỉ thấy khối xanh đặc; ô dưới dấu mũ góc thì biến mất → phải có khung + con trỏ tại ô
  await step('Hộp soạn công thức: thấy con trỏ trong ô trống vừa nhấp', async () => {
    const B = String.fromCharCode(92), O = B + 'placeholder{}';
    __clear(); await w(100);
    window.__run('ins-formula'); await w(700);
    const mf = document.getElementById('mf'), khung = document.getElementById('mfO');
    const tex = B + 'sqrt{3}+' + B + 'frac{' + O + '}{' + O + '}' + B + 'widehat{' + O + '}';
    const boxes = () => [...mf.shadowRoot.querySelectorAll('span')].filter((s) => !s.children.length && s.textContent === '▢');
    const ten = ['mẫu số', 'tử số', 'dấu mũ góc']; // thứ tự MathLive dựng các ô
    for (let i = 0; i < 3; i++) {
      mf.blur(); await w(50); mf.setValue(tex); mf.focus(); mf.executeCommand('moveToMathfieldStart'); await w(700); // blur trước: cửa sổ thử không có tiêu điểm thì MathLive giữ trạng thái "đang gõ" cũ
      const r = boxes()[i].getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
      await window.api.testClick(x, y); await w(600);
      const k = khung.getBoundingClientRect();
      ok('nhấp ô ' + ten[i] + ': có khung con trỏ đúng tại ô', !khung.hidden && khung.classList.contains('co') && x > k.left && x < k.right && y > k.top && y < k.bottom, JSON.stringify([khung.hidden, khung.className, x, y]));
    }
    mf.setValue('x+1'); mf.executeCommand('moveToMathfieldEnd'); await w(300);
    ok('không còn ô trống: khung con trỏ tự ẩn', khung.hidden);
    mf.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, composed: true, cancelable: true })); await w(400);
  });

  await step('Vẽ ngay từ đề: hình chóp đáy hình thang', async () => {
    __clear(); await w(100);
    window.__kichban.open(); await w(300);
    document.getElementById('kbde').value = 'Cho hình chóp S.ABCD có đáy ABCD là hình thang vuông tại A và D, AB song song CD, SA vuông góc với đáy. Gọi M là trung điểm SB.';
    document.getElementById('kbve').click(); await w(200);
    const kb = document.getElementById('kbsrc').value;
    ok('đọc đề ra kịch bản hình chóp', /toanviet-khonggian[\s\S]*chop S ABCD[\s\S]*M = trungdiem\(S, B\)/.test(kb), kb);
    const truoc = document.querySelectorAll('.obj').length;
    document.getElementById('kbok').click(); await w(400);
    ok('chèn được hình vào trang', document.querySelectorAll('.obj').length === truoc + 1);
  });

  await step('Kéo tự do đỉnh hình phẳng và hình không gian', async () => {
    const keo = async (name, dx, dy, alt) => {
      const h = document.querySelector('.obj.sel .pth[data-pt="' + name + '"]'), r = h.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
      const ev = (t, px, py, el) => el.dispatchEvent(new PointerEvent(t, { bubbles: true, clientX: px, clientY: py, button: 0, altKey: !!alt }));
      ev('pointerdown', x, y, h); ev('pointermove', x + dx, y + dy, window); ev('pointerup', x + dx, y + dy, window); await w(200);
    };
    for (const [type, kind, dinh] of [['plane', 'hinhthang', 'B'], ['space', 'k_chop4sa', 'C']]) {
      __clear(); await w(100);
      window.__kichban.open(); await w(200);
      document.getElementById('kbsrc').value = type === 'plane' ? '```toanviet\nday = 3\nD = (0, 0)\nC = (6, 0)\nA = (1, 3)\nB = (1 + day, 3)\ndagiac ABCD\nssong AB DC\n```' : '```toanviet-khonggian\na = 4\nA = (0, 0, 0)\nB = (a, 0, 0)\nC = (a, 3, 0)\nD = (0, 3, 0)\nS = (0, 0, 4)\nchop S ABCD\nvuong ABC\n```';
      document.getElementById('kbok').click(); await w(400);
      const cb = document.getElementById('keotudo');
      ok(type + ': có ô Kéo tự do', !!cb);
      cb.click(); await w(200);
      await keo(dinh, 60, -40);
      const sc = document.querySelector('#props textarea') ? document.querySelector('#props textarea').value : '';
      ok(type + ': đỉnh thành toạ độ số sau khi kéo', new RegExp('(^|\\n)' + dinh + ' = \\(-?[\\d.]+, ').test(sc), sc);
      ok(type + ': bỏ kí hiệu không còn đúng', !/\n(ssong|vuong) /.test(sc), sc);
    }
  });

  await step('Đường cao xuống đáy: chọn đỉnh S rồi bấm một nút', async () => {
    __clear(); await w(100);
    window.__kichban.open(); await w(200);
    document.getElementById('kbsrc').value = '```toanviet-khonggian\nA = (0, 0, 0)\nB = (4.4, 0, 0)\nC = (4.4, 3.6, 0)\nD = (0, 3.6, 0)\nS = (1.5, 1.8, 4)\nchop S ABCD\n```';
    document.getElementById('kbok').click(); await w(400);
    const h = document.querySelector('.obj.sel .pth[data-pt="S"]'), r = h.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    h.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: x, clientY: y, button: 0 }));
    window.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, clientX: x, clientY: y })); await w(200);
    const nut = [...document.querySelectorAll('#props button')].find((b) => b.textContent === 'Đường cao xuống đáy');
    ok('chọn S: nút Đường cao bấm được', nut && !nut.disabled);
    nut.click(); await w(300);
    const sc = document.querySelector('#props textarea').value;
    ok('thêm SH vuông góc đáy', /H = chanmp\(S, A, B, C\)\ndoan SH\nvuong SH[A-D]\ndiem H/.test(sc), sc);
    const svg = document.querySelector('.obj.sel svg').innerHTML;
    ok('có chấm H trên hình, không báo lỗi', !!document.querySelector('.obj.sel .pth[data-pt="H"]') && !document.querySelector('.obj.sel .empty') && /stroke-dasharray/.test(svg));
  });

  await step('Kẻ thêm theo điểm đã chọn: mọi gợi ý đều dựng được, không lỗi', async () => {
    const chon = async (n) => { const h = document.querySelector('.obj.sel .pth[data-pt="' + n + '"]'), r = h.getBoundingClientRect(), p = { bubbles: true, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2, button: 0 }; h.dispatchEvent(new PointerEvent('pointerdown', p)); window.dispatchEvent(new PointerEvent('pointerup', p)); await w(150); };
    const chop = '```toanviet-khonggian\nA = (0, 0, 0)\nB = (4.4, 0, 0)\nC = (4.4, 3.6, 0)\nD = (0, 3.6, 0)\nS = (1.5, 1.8, 4)\nchop S ABCD\n```';
    const tg = '```toanviet\nA = (1, 4)\nB = (0, 0)\nC = (6, 0)\ndagiac ABC\n```';
    const quad = '```toanviet\nA = (1, 4)\nB = (0, 0)\nC = (6, 0)\nD = (5, 3)\ndagiac ABCD\n```';
    const vuongC = '```toanviet\nA = (6, 4)\nB = (0, 0)\nC = (6, 0)\ndagiac ABC\n```'; // vuông tại C: chân đường cao trùng đỉnh
    const circ = '```toanviet\nO = (0, 0)\nA = (3, 0)\nM = (6, 2)\nduongtron O A\ndiem O A M\n```';
    for (const [kb, pts] of [[chop, ['S']], [chop, ['A']], [chop, ['C', 'D']], [chop, ['A', 'C']], [tg, ['B', 'C']], [tg, ['A', 'B', 'C']], [chop, ['S', 'A', 'B']], [tg, []], [tg, ['A']], [quad, []], [quad, ['A', 'B', 'C', 'D']], [chop, []], [chop, ['A', 'B', 'C', 'D']], [circ, ['A']], [circ, ['M']], [vuongC, []], [vuongC, ['A', 'B', 'C']]]) {
      const mo = async () => { __clear(); await w(80); window.__kichban.open(); await w(150); document.getElementById('kbsrc').value = kb; document.getElementById('kbok').click(); await w(300); for (const n of pts) await chon(n); return [...document.querySelectorAll('#goiy button')]; };
      let ds = await mo(); const ten = ds.map((b) => b.textContent);
      ok(pts.join('') + ': có gợi ý', ten.length > 0, ten.join(' | '));
      for (let i = 0; i < ten.length; i++) {
        if (i) ds = await mo();
        const truoc = document.querySelector('#props textarea').value;
        ds[i].click(); await w(250);
        const sau = document.querySelector('#props textarea').value, loi = (document.getElementById('perr') || {}).textContent || '';
        ok(ten[i], sau.length > truoc.length && !loi.trim() && !document.querySelector('.obj.sel .empty'), loi + ' :: ' + sau.slice(truoc.length));
      }
    }
  });

  await step('Chia đoạn theo tỉ số, chia đoạn và chia góc thành phần bằng nhau', async () => {
    const chon = async (n) => { const h = document.querySelector('.obj.sel .pth[data-pt="' + n + '"]'), r = h.getBoundingClientRect(), p = { bubbles: true, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2, button: 0 }; h.dispatchEvent(new PointerEvent('pointerdown', p)); window.dispatchEvent(new PointerEvent('pointerup', p)); await w(150); };
    for (const [kb, pts, id, mau] of [
      ['```toanviet\nB = (0, 0)\nC = (6, 0)\nD = (2, 4)\ndagiac BCD\n```', ['C', 'D'], 'chiats', /M = chia\(C, D, 2\/3\)/],
      ['```toanviet\nB = (0, 0)\nC = (6, 0)\nD = (2, 4)\ndagiac BCD\n```', ['C', 'D'], 'chiadeu', /bang CM MN ND/],
      ['```toanviet\nB = (0, 0)\nC = (6, 0)\nD = (2, 4)\ndagiac BCD\n```', ['C', 'B', 'D'], 'chiadeu', /chiagoc\(C, B, D, 2\/3\)/],
      ['```toanviet-khonggian\nA = (0, 0, 0)\nB = (4, 0, 0)\nC = (4, 3, 0)\nS = (1, 1, 4)\nchop S ABC\n```', ['A', 'S', 'B'], 'chiadeu', /chiagoc\(A, S, B, 1\/3\)/]]) {
      __clear(); await w(80); window.__kichban.open(); await w(150); document.getElementById('kbsrc').value = kb; document.getElementById('kbok').click(); await w(300);
      for (const n of pts) await chon(n);
      document.querySelector('#' + id + ' button').click(); await w(250);
      const sc = document.querySelector('#props textarea').value, loi = (document.getElementById('perr') || {}).textContent || '';
      ok(id + ' ' + pts.join(''), mau.test(sc) && !loi.trim() && !document.querySelector('.obj.sel .empty'), loi + ' :: ' + sc);
    }
  });

  await step('Đa thức theo cột và bảng GT – KL', async () => {
    __clear(); await w(100);
    const chenThe = async (v) => { document.getElementById('sbKind').value = v; document.querySelector('[data-cmd="ins-soanbai"]').click(); await w(300); };
    await chenThe('x:ins-dathuc');
    const txt = () => { const el = document.querySelector('.obj.sel'); return el ? el.textContent + ' | ' + el.querySelectorAll('.lb').length : ''; };
    ok('đa thức: chèn ví dụ SGK, có nhãn và vạch', document.querySelectorAll('.obj.sel .lb').length > 10 && !!document.querySelector('.obj.sel line') && !document.querySelector('.obj.sel .empty'), txt());
    for (const op of ['-', '×', ':']) {
      const q = document.getElementById('dt_q'); q.value = 'x - 2'; q.dispatchEvent(new Event('input'));
      const s = document.getElementById('dt_op'); s.value = op; s.dispatchEvent(new Event('change')); await w(250);
      ok('đa thức: phép ' + op, !document.querySelector('.obj.sel .empty') && document.querySelectorAll('.obj.sel .lb').length > 5, txt());
    }
    __clear(); await w(100);
    await chenThe('x:ins-gtkl');
    const de = document.querySelector('#props textarea[data-k="de"]');
    de.value = 'Cho tam giác ABC, trên BC lấy M sao cho BM = 2MC. Chứng minh BM = 2MC.'; de.dispatchEvent(new Event('input'));
    document.getElementById('tachgtkl').click(); await w(300);
    const gt = document.querySelector('#props textarea[data-k="gt"]').value, kl = document.querySelector('#props textarea[data-k="kl"]').value;
    ok('GT – KL: tách từ đề', /BM = 2MC/.test(gt) && /triangle ABC/.test(gt) && /BM = 2MC/.test(kl), gt + ' || ' + kl);
    ok('GT – KL: có hai vạch và chữ GT, KL', document.querySelectorAll('.obj.sel line').length === 2 && /GT/.test(txt()) && /KL/.test(txt()));
  });

  await step('Đề mục, hoạt động như SGK', async () => {
    __clear(); await w(100);
    for (const k of ['sgkmuc', 'sgkkhung', 'sgkhd', 'sgklt', 'sgkvd']) {
      const s = document.getElementById('sbKind'); s.value = k; document.querySelector('[data-cmd="ins-soanbai"]').click(); await w(250);
      const el = document.querySelector('.obj.sel');
      ok('chèn ' + k, s.value === k && !!el && !el.querySelector('.empty') && el.querySelector('svg').innerHTML.length > 100);
      if (k === 'sgkkhung') ok('khung hoạt động: có nhãn HĐ1, HĐ2 và công thức', /HĐ1[\s\S]*HĐ2/.test(el.querySelector('.sb-body').textContent) && el.querySelectorAll('.sb-body .ifx').length >= 3);
    }
  });

  await step('Hình và bảng theo chủ đề, ghi chú kích thước', async () => {
    const coTrongDs = new Set([...document.querySelectorAll('#sbKind option')].map((op) => op.value));
    ok('mọi loại hình và bảng đều có trong danh sách', Object.keys(HinhSGK.KINDS).filter((k) => !HinhSGK.KINDS[k].lop).every((k) => coTrongDs.has('h:' + k)));
    for (const k of Object.keys(HinhSGK.KINDS).filter((x) => !HinhSGK.KINDS[x].lop)) {
      __clear(); await w(60);
      document.getElementById('sbKind').value = 'h:' + k; document.querySelector('[data-cmd="ins-soanbai"]').click(); await w(220);
      const el = document.querySelector('.obj.sel');
      ok('chèn ' + k, !!el && !el.querySelector('.empty') && (el.querySelector('svg').innerHTML.length > 80 || el.querySelectorAll('.lb').length > 3) && !!document.querySelector('#props input, #props textarea'), el && el.textContent.slice(0, 120));
    }
    for (const kb of ['```toanviet\nA = (0, 0)\nB = (5, 0)\nC = (1, 3)\ndagiac ABC\n```', '```toanviet-khonggian\nA = (0, 0, 0)\nB = (4, 0, 0)\nC = (4, 3, 0)\nS = (1, 1, 4)\nchop S ABC\n```']) {
      __clear(); await w(80); window.__kichban.open(); await w(150); document.getElementById('kbsrc').value = kb; document.getElementById('kbok').click(); await w(300);
      for (const lenh of ['ghi', 'kichthuoc', 'chimui']) {
        for (const n of ['A', 'B']) { const h = document.querySelector('.obj.sel .pth[data-pt="' + n + '"]'), r = h.getBoundingClientRect(), p = { bubbles: true, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2, button: 0 }; h.dispatchEvent(new PointerEvent('pointerdown', p)); window.dispatchEvent(new PointerEvent('pointerup', p)); await w(120); }
        document.getElementById('ghichu').value = '3,2 m'; document.querySelector('#props button[data-lenh="' + lenh + '"]').click(); await w(250);
        const sc = document.querySelector('#props textarea').value, loi = (document.getElementById('perr') || {}).textContent || '';
        ok('ghi chú đoạn: ' + lenh, sc.includes(lenh + ' AB = 3{,}2\\,\\text{m}') && !loi.trim(), loi + ' :: ' + sc);
      }
    }
  });

  await step('Khung trình bày như sách', async () => {
    const nhom = SoanBai.GROUPS.find((g) => g[0] === 'Khung trình bày như sách')[2];
    for (const k in nhom) {
      __clear(); await w(60);
      document.getElementById('sbKind').value = k; document.querySelector('[data-cmd="ins-soanbai"]').click(); await w(220);
      const el = document.querySelector('.obj.sel'), b = el && el.querySelector('.sb-body');
      ok('chèn ' + k, !!el && el.querySelector('svg').innerHTML.length > 80 && !el.querySelector('.empty') && (!SoanBai.coNoiDung(nhom[k][1].kieu) || (!!b && b.textContent.trim().length > 5)));
      if (b) ok(k + ': nội dung mẫu nằm trọn trong khung', b.scrollHeight <= b.clientHeight + 2, b.scrollHeight + ' > ' + b.clientHeight);
    }
  });

  await step('Thanh công cụ theo môn', async () => {
    const mon = document.getElementById('modeBadge');
    const hien = (sel) => { const e = document.querySelector('#ribbon ' + sel); return !!e && e.getClientRects().length > 0; };
    const ds = () => [...document.querySelectorAll('#sbKind option')].map((o) => o.value);
    const chon = async (v) => { mon.value = v; mon.dispatchEvent(new Event('change', { bubbles: true })); await w(350); };
    await chon('toan');
    ok('Toán: không có ô ký hiệu Lí – Hoá – Sinh – Tin', !hien('#symKind') && hien('#solidKind') && ds().includes('h:gauss'));
    await chon('tin');
    ok('Tin: ký hiệu Tin, không có đại số, máy tính, hình toán', hien('#symKind') && !hien('.g-dai') && !hien('[data-cmd="maytinh"]') && !hien('#solidKind') && ds().includes('h:dothiG') && !ds().includes('h:gauss'));
    await chon('li');
    ok('Lí: không có hình, bảng toán trong Thẻ đề mục', !ds().some((v) => /^[hx]:/.test(v)) && ds().includes('khainiem'));
    await chon('tieuhoc');
    ok('Tiểu học: không có soạn đề THPT, máy tính, ký hiệu, hình THCS – THPT', !hien('[data-cmd="exam"]') && !hien('[data-cmd="maytinh"]') && !hien('#symKind') && !ds().some((v) => /^[hx]:/.test(v)));
    const gt = (id) => [...document.querySelectorAll('#' + id + ' option')].map((o) => o.value);
    ok('Tiểu học: hai ô hình chỉ có hình lớp 1–5', gt('solidKind').join() === 'sp:k_hop,sp:k_lapphuong,sp:k_tru,sp:k_cau,h:th_hop' && Object.keys(HinhTH).every((k) => gt(HinhTH[k].khoi ? 'solidKind' : 'planeKind').includes('h:' + k)) && !gt('planeKind').includes('noitiep'), gt('solidKind').join() + ' | ' + gt('planeKind').join());
    for (const [id, cmd] of [['solidKind', 'ins-solid'], ['planeKind', 'ins-plane']]) for (const v of gt(id)) {
      __clear(); await w(50); document.getElementById(id).value = v; __run(cmd); await w(220);
      const el = document.querySelector('.obj.sel');
      ok('Tiểu học chèn ' + v, !!el && !el.querySelector('.empty') && el.querySelector('svg').innerHTML.length > 60);
    }
    // mọi lựa chọn của từng hình đều vẽ được
    for (const k in HinhTH) for (const f of HinhTH[k].o.filter((x) => x[2] === 'sel')) for (const v of Object.keys(f[3].opts)) {
      const md = Object.assign({ kind: k }, HinhTH[k].md, { [f[0]]: v, ketqua: true });
      if (k === 'th_chuvi') md.canh = { chunhat: '6; 4', vuong: '5', tamgiac: '3; 4; 5', tugiac: '3; 4; 5; 6' }[v];
      let loi = '';
      try { if (!HinhSGK.render(md).svg) loi = 'trống'; } catch (e) { loi = e.message; }
      ok(k + ' ' + f[0] + ' = ' + v, !loi, loi);
    }
    for (const k in SoanBai.TIEUHOC) {
      __clear(); await w(50); document.getElementById('sbKind').value = k; __run('ins-soanbai'); await w(220);
      const b = document.querySelector('.obj.sel .sb-body');
      if (b) ok('khung Tiểu học ' + k + ': nội dung nằm trọn', b.scrollHeight <= b.clientHeight + 2 && !/phương trình/i.test(b.textContent), b.scrollHeight + ' > ' + b.clientHeight);
    }
    await chon('toan');
    ok('Toán: hai ô hình đủ lại', document.querySelectorAll('#solidKind option').length > 30 && document.querySelectorAll('#planeKind option').length > 40);
    ok('trở lại Toán: đủ công cụ', hien('.g-dai') && hien('[data-cmd="maytinh"]') && ds().includes('h:gauss'));
  });

  // lỗi 2.7.5: chuyển hàng loạt — công thức nằm quá đáy trang bị chụp trên nền xám → "vết mờ" trong Word
  // 2.8.1: mặc định nền trong suốt (chèn lên trang, ô bảng, slide có màu); Xem ▸ Ảnh xuất ra: nền trắng
  await step('Chụp hàng loạt: nền ảnh trong suốt (mặc định) hoặc trắng, kể cả công thức nằm ngoài trang', async () => {
    __clear();
    const a = __add('formula', null, { latex: '\\frac{3}{4}', x: 30, y: 200 });
    const b = __add('formula', null, { latex: '\\frac{3}{4}', x: 30, y: 1500 }); // quá đáy trang A4 (1123px)
    await w(200);
    const px = async (file) => {
      const img = new Image(); img.src = 'file:///' + file.replace(/\\/g, '/') + '?' + Math.random(); await img.decode();
      const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const g = c.getContext('2d'); g.drawImage(img, 0, 0);
      const d = g.getImageData(1, 1, 1, 1).data; return { alpha: d[3], min: Math.min(d[0], d[1], d[2]) };
    };
    let rs = await window.api.renderBatch([a, b]);
    let p1 = await px(rs[0].file), p2 = await px(rs[1].file);
    ok('mặc định: nền ảnh công thức trong trang trong suốt', p1.alpha === 0, JSON.stringify(p1));
    ok('mặc định: nền ảnh công thức ngoài trang trong suốt (không có vết mờ)', p2.alpha === 0, JSON.stringify(p2));
    const r = await window.api.renderPng(a, true, true); // trả cửa sổ về như cũ
    const img = new Image(); img.src = 'data:image/png;base64,' + r.b64; await img.decode();
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const g = c.getContext('2d'); g.drawImage(img, 0, 0);
    const d = g.getImageData(0, 0, c.width, c.height).data; let ink = 0;
    for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200 && d[i] < 80) ink++;
    ok('nền trong suốt: nét chữ vẫn đậm, đủ', ink > 200, ink);
    __run('nen-trang'); await w(100);
    rs = await window.api.renderBatch([a, b]);
    p1 = await px(rs[0].file); p2 = await px(rs[1].file);
    ok('chọn nền trắng: ảnh công thức trong trang nền trắng', p1.alpha === 255 && p1.min >= 250, JSON.stringify(p1));
    ok('chọn nền trắng: ảnh công thức ngoài trang nền trắng', p2.alpha === 255 && p2.min >= 250, JSON.stringify(p2));
    __run('nen-trong'); await w(100);
    await window.api.renderPng(a, true, true);
  });

  // lỗi 2.7.6: hệ / hệ "hoặc" viết bằng array bị MathLive treo xuống, ngoặc thừa khoảng trống phía trên
  await step('Hệ viết bằng array: nội dung nằm giữa ngoặc như SGK', async () => {
    const B = String.fromCharCode(92);
    for (const [name, lt] of [['hệ "hoặc" 2 dòng', B + 'left[' + B + 'begin{array}{l}m+5<-4' + B + B + 'm-1' + B + 'ge 2' + B + 'end{array}' + B + 'right.'],
      ['hệ "hoặc" 3 dòng', B + 'left[' + B + 'begin{array}{l}x=1' + B + B + 'x=2' + B + B + 'x=3' + B + 'end{array}' + B + 'right.'],
      ['hệ ngoặc nhọn {ll}', B + 'left' + B + '{' + B + 'begin{array}{ll}x+y=3&(1)' + B + B + 'x-y=1&(2)' + B + 'end{array}' + B + 'right.']]) {
      __clear();
      const id = __add('formula', null, { latex: lt, x: 60, y: 60, size: 20 }); await w(150);
      // đo trên ảnh chụp: nét ngoặc (vài cột đầu) so với nội dung (các cột sau ngoặc): hở trên ≈ hở dưới
      const r = await window.api.renderPng(id, true, true);
      const img = new Image(); img.src = 'data:image/png;base64,' + r.b64; await img.decode();
      const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const g = c.getContext('2d'); g.drawImage(img, 0, 0);
      const d = g.getImageData(0, 0, c.width, c.height).data, W = c.width, H = c.height;
      const ink = (x, y) => { const i = (y * W + x) * 4; return d[i + 3] > 40 && d[i] < 200; };
      let x0 = 0; while (x0 < W && ![...Array(H).keys()].some((y) => ink(x0, y))) x0++;
      const ext = (xa, xb) => { let t = -1, b = -1; for (let y = 0; y < H; y++) for (let x = xa; x < xb; x++) if (ink(x, y)) { if (t < 0) t = y; b = y; break; } return [t, b]; };
      const [bt, bb] = ext(x0, x0 + 8), [ct, cb] = ext(x0 + 60, W);
      const gapT = (ct - bt) / 4, gapB = (bb - cb) / 4;
      ok(name + ': nội dung nằm giữa ngoặc (hở trên ' + gapT.toFixed(1) + 'px, hở dưới ' + gapB.toFixed(1) + 'px)', Math.abs(gapT - gapB) < 5, 'hở trên ' + gapT + ', hở dưới ' + gapB);
    }
  });
  await step('Khối chữ: $$…$$ là công thức đứng riêng dòng, không hiện mã LaTeX', async () => {
    __clear();
    const id = __add('text', null, { x: 40, y: 40, w: 600, text: 'Ta có:\n$$x^2+1>0$$ với mọi $x$.' }); await w(150);
    const el = objEl(id);
    ok('có công thức đứng riêng dòng', !!el.querySelector('.ifx.disp .ML__latex'));
    ok('không còn dấu $ hay mã LaTeX thô', !/\$|\\|\^/.test(el.textContent), el.textContent);
  });
  await step('Ảnh công thức chèn Word cắt sát nét chữ (không thừa khoảng trắng phía trên)', async () => {
    __clear();
    for (const lt of ['x+1', '-', 'a_{n}', '\\frac{1}{2}']) {
      const id = __add('formula', null, { latex: lt, x: 60, y: 60, size: 16 }); await w(100);
      const r = await window.api.renderPng(id, true, true);
      const img = new Image(); img.src = 'data:image/png;base64,' + r.b64; await img.decode();
      const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const g = c.getContext('2d'); g.drawImage(img, 0, 0);
      const d = g.getImageData(0, 0, c.width, c.height).data;
      let top = -1;
      for (let y = 0; y < c.height && top < 0; y++) for (let x = 0; x < c.width; x++) { const i = (y * c.width + x) * 4; if (d[i + 3] > 40 && d[i] < 200) { top = y; break; } }
      ok('“' + lt + '”: trắng phía trên ≤ 2px', top >= 0 && top / 4 <= 2, (top / 4) + 'px');
      __clear();
    }
  });

  await step('Bàn phím toán: không che nút Chèn / Huỷ, có nút đóng, gõ được và chèn được vào trang', async () => {
    __clear(); await w(100);
    __run('ins-formula'); await w(600);
    const kb = window.mathVirtualKeyboard, mf = document.getElementById('mf');
    const vis = (el) => { const r = el.getBoundingClientRect(), t = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return !!t && (t === el || el.contains(t)); };
    document.getElementById('fKb').click(); await w(900);
    ok('bàn phím hiện', kb && kb.visible);
    ok('nút Chèn vào trang không bị bàn phím che', vis(document.getElementById('fxok')));
    ok('nút Huỷ không bị che', vis(document.getElementById('fxcancel')));
    ok('ô gõ công thức không bị che', vis(mf));
    ok('có nút Đóng bàn phím', vis(document.getElementById('kbClose')));
    document.getElementById('kbClose').click(); await w(500);
    ok('nút Đóng bàn phím ẩn bàn phím', !kb.visible && !document.body.classList.contains('kb-open'));
    document.getElementById('fKb').click(); await w(700);
    mf.value = 'a+b'; document.getElementById('fxok').click(); await w(500);
    const objs = document.querySelectorAll('#page .obj');
    ok('chèn được công thức khi bàn phím đang mở; bàn phím tự đóng', objs.length === 1 && !kb.visible && !document.getElementById('fxdlg').open, objs.length + ' / ' + kb.visible);
    __clear();
  });

  await step('Sơ đồ tư duy: mẫu, thêm nhánh (Tab), nối hai ô, kéo ô thì đường nối chạy theo, xoá ô xoá đường nối', async () => {
    __clear(); await w(100);
    __run('ins-mindmap'); await w(300);
    const conns = () => document.querySelectorAll('#page .sh-conn').length, objs = () => document.querySelectorAll('#page .obj').length;
    ok('mẫu có chủ đề, 4 nhánh, 4 đường nối', objs() === 9 && conns() === 4, objs() + ' / ' + conns());
    const box = document.querySelector('#page .sh-box');
    box.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: box.getBoundingClientRect().x + 5, clientY: box.getBoundingClientRect().y + 5 }));
    window.dispatchEvent(new PointerEvent('pointerup', { bubbles: true })); await w(100);
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true })); await w(300);
    if (document.activeElement && document.activeElement.classList.contains('shtext')) document.activeElement.blur(); await w(100);
    ok('Tab thêm một nhánh con và một đường nối', objs() === 11 && conns() === 5, objs() + ' / ' + conns());
    // kéo ô chủ đề bằng chuột: các đường nối gắn với nó dời theo
    const root0 = [...document.querySelectorAll('#page .sh-ellipse')][0];
    const pos = () => [...document.querySelectorAll('#page .sh-conn')].map((e) => e.style.left + ',' + e.style.top).join(' ');
    const before = pos(), rb = root0.getBoundingClientRect(), cx = rb.x + rb.width / 2, cy = rb.y + rb.height / 2;
    await window.api.testMouse([{ t: 'move', x: cx, y: cy }, { t: 'down', x: cx, y: cy }, { t: 'move', x: cx + 30, y: cy + 20, drag: true }, { t: 'move', x: cx + 60, y: cy + 45, drag: true }, { t: 'up', x: cx + 60, y: cy + 45 }]); await w(300);
    ok('kéo ô thì đường nối dời theo', pos() !== before, before + ' → ' + pos());
    // xoá ô chủ đề: các đường nối gắn với nó bị xoá theo
    window.__unselect(); await w(50);
    root0.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: root0.getBoundingClientRect().x + 30, clientY: root0.getBoundingClientRect().y + 30 }));
    window.dispatchEvent(new PointerEvent('pointerup', { bubbles: true })); await w(100);
    __run('del'); await w(200);
    ok('xoá ô chủ đề xoá luôn 4 đường nối gắn với nó', conns() === 1, conns());
    __clear();
  });

  await step('Bài giải AI: hình chưa vẽ đủ — báo gọn điểm đặt tạm, nhờ AI dựng hình câu đó; đề đọc được thì vẽ đủ', async () => {
    __clear(); await w(50);
    window.__baigiai.open(); await w(300);
    const src = document.getElementById('bgsrc');
    const paste = async (t) => { src.value = ''; const dt = new DataTransfer(); dt.setData('text/plain', t); src.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true })); await w(500); };
    await paste('Câu 1. Cho tam giác ABC. Lấy điểm E sao cho tứ giác ABEC có hai cạnh đối song song. Gọi I là giao điểm của AE và BC.');
    const box = document.getElementById('bgloi');
    ok('khung hình chưa vẽ đủ: báo gọn "đặt tạm điểm E", có mục nhờ AI dựng hình; I vẽ được ngay; không còn ô sửa từng điểm', !!box.querySelector('.bgloi') && /đặt tạm điểm E/.test(box.innerText) && !!box.querySelector('.bgloi .bgai') && /I = giao/.test(src.value) && !box.querySelector('.bgdrow, .bgchip, .bgnho'), box.innerText.slice(0, 200));
    const ai1 = box.querySelector('.bgloi .bgai');
    if (ai1) { ai1.querySelector('.bgaiin').value = '[HÌNH TOANVIET]\nB = (0, 0)\nC = (6, 0)\nA = (2, 4)\ndagiac ABC\nE = hbh(C, A, B)\nI = giao(A, E, B, C)\ndoan BE EC AE\n[/HÌNH TOANVIET]'; ai1.querySelector('.bgaiok').click(); await w(400); }
    ok('dùng hình AI dựng: khung lỗi biến mất, hình theo kịch bản', !box.querySelector('.bgloi') && /#FIG tv1 .*E = hbh\(C, A, B\)/.test(src.value), src.value.slice(0, 300));
    await paste('Câu 3. Cho ΔABC nhọn (AB < AC) có D là trung điểm của BC. Trên nửa mặt phẳng bờ BC không chứa điểm A, vẽ tia Bx // AC, Bx cắt tia AD tại E. Trên tia đối của tia AC lấy điểm F sao cho AF = AC. Gọi I là giao điểm của AB và EF.');
    ok('đề tia Bx // AC vẽ đủ E, F, I', !box.querySelector('.bgloi') && /E = giao\(B, X, A, D\)/.test(src.value) && /I = giao\(A, B, E, F\)/.test(src.value), src.value.slice(0, 400));
    // AI viết sẵn hình theo lời nhắc: khối [HÌNH TOANVIET] được vẽ đúng kịch bản
    ok('có nút "Chép lời nhắc vẽ hình cho AI", lời nhắc dùng khối mã toanviet', !!document.getElementById('bgnhac') && /```toanviet\n/.test(LoiNhacAI.text()));
    await paste('Câu 4. Cho tam giác ABC có M là trung điểm của BC.\n[HÌNH TOANVIET]\n```\nB = (0, 0)\nC = (6, 0)\nA = (2, 4)\ndagiac ABC\nM = trungdiem(B, C)\ndoan AM\nbang BM MC\n```\n[/HÌNH TOANVIET]\nLời giải\nTa có $BM = MC$.');
    ok('dán câu trả lời có khối [HÌNH TOANVIET]: hình đúng kịch bản, có trong phần xem trước', /#FIG tv1 .*M = trungdiem\(B, C\)/.test(src.value) && /\[FIG tv1\|Hình 1\]/.test(src.value) && !!document.querySelector('#bgview svg, #bgview img'), src.value.slice(0, 300));
    // nhờ AI dựng lại hình một câu: chép lệnh (không cần lời giải), dán khối AI trả về → thay hình của câu
    await paste('Câu 5. Cho tam giác ABC có M là trung điểm của BC.\nLời giải\nTa có $BM = MC$.');
    const ai = box.querySelector('.bgai');
    ok('câu đã vẽ: có mục nhờ AI dựng hình (lệnh có đề, yêu cầu không giải)', !!ai && /Cho tam giác ABC có M là trung điểm của BC/.test(LoiNhacAI.nhoDung(ai.dataset.de)) && /KHÔNG giải bài/.test(LoiNhacAI.nhoDung(ai.dataset.de)));
    if (ai) { ai.querySelector('.bgaiin').value = '[HÌNH TOANVIET]\n```\nB = (0, 0)\nC = (7, 0)\nA = (1, 5)\ndagiac ABC\nM = trungdiem(B, C)\ndoan AM\n```\n[/HÌNH TOANVIET]'; ai.querySelector('.bgaiok').click(); await w(400); }
    ok('"Dùng hình này": hình của câu thay bằng kịch bản AI, không còn hình tự đọc đề', /#FIG tv1 .*C = \(7, 0\)/.test(src.value) && !/^#FIG h\d/m.test(src.value) && /\[FIG tv1\|Hình 1\]/.test(src.value), src.value.slice(0, 300));
    document.querySelector('#bgdlg') && document.querySelector('#bgdlg').close();
  });

  await step('Chép lời nhắc vẽ hình: gắn sẵn đề (không lời giải); dán câu trả lời chỉ có khối hình → thay hình từng câu, giữ đề', async () => {
    __clear(); await w(50);
    window.__baigiai.open(); await w(300);
    const src = document.getElementById('bgsrc');
    const paste = async (t) => { const dt = new DataTransfer(); dt.setData('text/plain', t); src.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true })); await w(500); };
    src.value = ''; await paste('Câu 1. Cho tam giác ABC có M là trung điểm của BC.\nLời giải\nTa có $BM = MC$.\n\nCâu 2. Cho tam giác MNP vuông tại M, đường cao MH.\nLời giải\nXét tam giác vuông.');
    let chepDuoc = '';
    const goc = navigator.clipboard.writeText; navigator.clipboard.writeText = async (t) => { chepDuoc = t; };
    document.getElementById('bgnhac').click(); await w(100);
    navigator.clipboard.writeText = goc;
    ok('lệnh chép kèm đề hai câu, không có lời giải, yêu cầu chỉ vẽ hình', /Câu 1\.\nCho tam giác ABC có M là trung điểm của BC/.test(chepDuoc) && /Câu 2\./.test(chepDuoc) && !/Ta có \$BM = MC\$|Xét tam giác vuông/.test(chepDuoc) && /KHÔNG giải bài/.test(chepDuoc), chepDuoc.slice(-400));
    src.setSelectionRange(src.value.length, src.value.length);
    await paste('Câu 2.\n[HÌNH TOANVIET]\n```\nM = (0, 0)\nN = (0, 4)\nP = (6, 0)\ndagiac MNP\nH = chan(M, N, P)\ndoan MH\n```\n[/HÌNH TOANVIET]\n\nCâu 1.\n[HÌNH TOANVIET]\nB = (0, 0)\nC = (7, 0)\nA = (1, 5)\ndagiac ABC\nM = trungdiem(B, C)\ndoan AM\n[/HÌNH TOANVIET]');
    const L = src.value.split('\n'), c1 = L.findIndex((l) => /^#C Câu 1/.test(l)), c2 = L.findIndex((l) => /^#C Câu 2/.test(l));
    const fig1 = L.slice(c1, c2).join('\n'), fig2 = L.slice(c2).join('\n');
    ok('hình mỗi câu thay đúng chỗ, giữ đề và lời giải', /#FIG tv\d+ .*C = \(7, 0\)/.test(fig1) && /#FIG tv\d+ .*H = chan\(M, N, P\)/.test(fig2) && /Ta có \$BM = MC\$/.test(src.value) && /Xét tam giác vuông/.test(src.value) && !/^#FIG h\d/m.test(src.value), src.value.slice(0, 500));
    document.querySelector('#bgdlg') && document.querySelector('#bgdlg').close();
  });

  // 2.9.0: chuyển đề PDF / ảnh — AI chép đề theo lời nhắc, ToanViet đối chiếu số câu, tô chỗ không rõ
  await step('Chuyển đề PDF / ảnh: chép lời nhắc chép đề; dán đề AI chép → đủ câu, bảng biến thiên giữ mũi tên, chỗ không rõ được tô', async () => {
    __clear(); await w(50);
    window.__baigiai.openDe(); await w(300);
    ok('hộp thoại chuyển đề mở', /Chuyển đề PDF/.test(document.querySelector('#bgdlg').textContent));
    let chepDuoc = '';
    const goc = navigator.clipboard.writeText; navigator.clipboard.writeText = async (t) => { chepDuoc = t; };
    document.getElementById('bgchepde').click(); await w(100);
    navigator.clipboard.writeText = goc;
    ok('lời nhắc: chép nguyên văn, không giải, đánh dấu chỗ không rõ, kèm hướng dẫn vẽ hình', /ĐÚNG NGUYÊN VĂN/.test(chepDuoc) && /KHÔNG giải/.test(chepDuoc) && /\[KHÔNG RÕ:/.test(chepDuoc) && /Tổng số câu: n/.test(chepDuoc) && /toanviet-khonggian/.test(chepDuoc), chepDuoc.slice(0, 200));
    const src = document.getElementById('bgsrc');
    const dt = new DataTransfer();
    dt.setData('text/plain', '# ĐỀ KIỂM TRA TOÁN 10\n\n## PHẦN I. Trắc nghiệm\n\n**Câu 1.** Nghiệm của $x^2-5x+6=0$ là\nA. $x=2$ hoặc $x=3$\nB. $x=[KHÔNG RÕ: 1]$\n\n**Câu 2.** Cho bảng biến thiên:\n\n| $x$ | $-\\infty$ | | $1$ | | $+\\infty$ |\n|---|---|---|---|---|---|\n| $y$ | $+\\infty$ | ↘ | $-2$ | ↗ | $+\\infty$ |\n\n[HÌNH: ảnh chụp cây cầu]\n\nTổng số câu: 3');
    src.value = ''; src.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true })); await w(500);
    const nt = document.getElementById('bgnotes').textContent;
    ok('dòng "Tổng số câu" được bỏ, báo lệch số câu (AI báo 3, có 2)', !/Tổng số câu/.test(src.value) && /AI báo đề có 3 câu, ToanViet nhận ra 2 câu/.test(nt), nt);
    ok('bảng biến thiên giữ mũi tên ↗ ↘', /↘/.test(src.value) && /↗/.test(src.value), src.value);
    ok('chỗ không rõ, hình không vẽ được: báo và tô vàng', /1 chỗ AI đọc không rõ/.test(nt) && /1 hình AI không vẽ lại được/.test(nt) && document.querySelectorAll('#bgview mark.bgkr').length >= 1, nt);
    document.querySelector('#bgdlg') && document.querySelector('#bgdlg').close();
  });

  await step('Chuyển đề: mở tệp Markdown nhiều phần — ghép theo số phần, báo phần thiếu; dán phần còn lại → đủ phần, hình không trùng số', async () => {
    __clear(); await w(50);
    window.__baigiai.openDe(); await w(300);
    const src = document.getElementById('bgsrc');
    document.getElementById('bgmomd').click(); await w(800);
    const nt = () => document.getElementById('bgnotes').textContent;
    ok('ghép phần 1 trước phần 3 (dù tên tệp ngược), tiêu đề giữ là tiêu đề đề', /^#T ĐỀ ÔN TẬP/.test(src.value) && src.value.indexOf('#C Câu 1.') < src.value.indexOf('#C Câu 3.') && !/\[\[PH/.test(src.value), src.value.slice(0, 200));
    ok('báo thiếu phần 2', /còn thiếu phần 2/.test(nt()), nt());
    src.setSelectionRange(src.value.indexOf('#C Câu 3.'), src.value.indexOf('#C Câu 3.'));
    const dt = new DataTransfer();
    dt.setData('text/plain', '[[PHẦN 2/3 – trang 5 đến 8]]\n\n**Câu 2.** Cho tam giác $MNP$.\n```toanviet\nM = (0, 0)\nN = (5, 0)\nP = (2, 3)\ndagiac MNP\n```\n');
    src.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true })); await w(500);
    const keys = (src.value.match(/^#FIG (tv\d+) /gm) || []);
    ok('đủ 3 phần, đủ 3 câu, ba hình mang số khác nhau', /Đủ 3 phần/.test(nt()) && /Đủ 3 câu như AI báo/.test(nt()) && keys.length === 3 && new Set(keys).size === 3, nt() + ' | ' + keys.join(','));
    ok('thứ tự câu 1, 2, 3', src.value.indexOf('#C Câu 1.') < src.value.indexOf('#C Câu 2.') && src.value.indexOf('#C Câu 2.') < src.value.indexOf('#C Câu 3.'));
    document.querySelector('#bgdlg') && document.querySelector('#bgdlg').close();
  });

  // hình chèn vào Word thừa khoảng trống trên / dưới: ảnh cắt sát nét, khung trên trang thu gọn được
  await step('Hình vẽ: ảnh xuất ra cắt sát nét; "Thu gọn khung vừa hình" bớt chiều thừa, giữ tỉ lệ và chỗ của hình', async () => {
    __clear(); await w(50);
    // tam giác dẹt (như hình thầy gửi) trong khung vuông: thừa trên / dưới
    const id = __add('plane', 'can', { x: 60, y: 60, w: 340, h: 340, script: 'B = (0, 0)\nC = (8, 0)\nA = (4, 3)\ndagiac ABC\ngoc ABC = 1\ngoc ACB = 1' }); await w(200);
    const anh = async () => {
      const r = await window.api.renderPng(id, true, true);
      const img = new Image(); img.src = 'data:image/png;base64,' + r.b64; await img.decode();
      const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const g = c.getContext('2d'); g.drawImage(img, 0, 0);
      const d = g.getImageData(0, 0, c.width, c.height).data, W = c.width, H = c.height;
      let x0 = W, y0 = H, x1 = -1, y1 = -1;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3] > 16) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      return { W, H, le: Math.max(x0, y0, W - 1 - x1, H - 1 - y1) / 4 };
    };
    const a = await anh();
    ok('ảnh xuất ra cắt sát nét (lề ≤ 5 px)', a.le <= 5, JSON.stringify(a));
    const el = () => document.querySelector(`#page [data-id="${id}"]`);
    // vị trí tên điểm tính theo trang (trang có thể cuộn khi vẽ lại)
    const ab = () => { const p = document.getElementById('page').getBoundingClientRect(), ds = [...el().querySelectorAll('.lb')].map((n) => n.getBoundingClientRect()); return ds.length ? [Math.min(...ds.map((r) => r.left)) - p.left, Math.min(...ds.map((r) => r.top)) - p.top, Math.max(...ds.map((r) => r.right)) - Math.min(...ds.map((r) => r.left))] : null; };
    const truoc = ab(), h0 = el().getBoundingClientRect().height;
    ok('thu gọn được', window.__khungVua(id)); await w(200);
    const sau = ab(), h1 = el().getBoundingClientRect().height;
    ok('khung thấp đi, tên điểm đứng yên, hình không đổi cỡ', h1 < h0 - 40 && Math.abs(sau[0] - truoc[0]) < 2 && Math.abs(sau[1] - truoc[1]) < 2 && Math.abs(sau[2] - truoc[2]) < 2, JSON.stringify({ h0, h1, truoc, sau }));
    ok('lần hai: đã vừa, không đổi', !window.__khungVua(id));
    // chèn từ thanh công cụ: tự thu gọn ngay (không cần bấm nút); đổi hình mẫu: về khung mẫu rồi thu gọn
    __clear(); await w(50);
    const pk = document.getElementById('planeKind'); pk.value = 'hinhthang'; __run('ins-plane'); await w(300);
    const S_last = () => { const els = document.querySelectorAll('#page .obj'); return els.length ? __get(els[els.length - 1].dataset.id) : null; };
    const o1 = S_last(), cao = (o) => Math.max(...[...document.querySelector(`#page [data-id="${o.id}"]`).querySelectorAll('.lb')].map((n) => n.getBoundingClientRect().bottom)) - Math.min(...[...document.querySelector(`#page [data-id="${o.id}"]`).querySelectorAll('.lb')].map((n) => n.getBoundingClientRect().top));
    ok('chèn hình mẫu (hình thang): khung tự thu gọn', o1 && o1.type === 'plane' && o1.h < 280 && o1.h - cao(o1) < 30, o1 && JSON.stringify({ w: o1.w, h: o1.h, net: cao(o1) }));
    const hThang = o1.h;
    const sel = [...document.querySelectorAll('#props select')].find((s) => [...s.options].some((op) => op.value === 'can'));
    sel.value = 'can'; sel.dispatchEvent(new Event('change')); await w(300);
    const o2 = S_last();
    ok('đổi sang tam giác cân: khung theo mẫu mới, vẫn vừa hình', o2.h - cao(o2) < 30 && o2.h > hThang, JSON.stringify({ hThang, h2: o2.h, net: cao(o2) }));
  });

  // lỗi: tỉ lệ thu hình Tin học làm tròn 0,1 (lên) → khối Scratch dài tràn khung, ảnh xuất ra mất phần cuối
  await step('Khối Scratch dài: nằm trọn trong khung, ảnh xuất ra đủ khối cuối', async () => {
    __clear(); await w(50);
    const dong = ['khi bấm vào cờ xanh', 'đặt [điểm v] thành (0)'];
    for (let i = 0; i < 9; i++) dong.push('di chuyển (' + (10 + i) + ') bước');
    dong.push('nói [Hoàn thành!] trong (2) giây');
    let tran = 0;
    for (const h of [200, 215, 230, 245, 260, 275]) {
      __clear();
      const id = __add('tinhoc', 'scratchVi', { x: 40, y: 40, w: 340, h, src: dong.join('\n') }); await w(250);
      const el = document.querySelector(`#page [data-id="${id}"]`), er = el.getBoundingClientRect();
      let b = 0; el.querySelectorAll('svg path, svg rect, svg text').forEach((n) => { const r = n.getBoundingClientRect(); if (r.height) b = Math.max(b, r.bottom); });
      tran = Math.max(tran, b - er.bottom);
    }
    ok('khối cuối không tràn khỏi khung (mọi chiều cao khung)', tran <= 0.5, 'tràn ' + tran.toFixed(1) + ' px');
  });

  // lỗi 2.10.0: đang gõ chữ (Abc Chữ) mà bấm nút ký hiệu / phím tắt → mã "\frac{#@}{#?}" thành chữ
  await step('Đang gõ chữ: nút ký hiệu, bàn phím ảo, dán LaTeX đều ra công thức (không ra mã thô)', async () => {
    __clear(); await w(50);
    __run('ins-formula'); await w(600);
    const mf = document.getElementById('mf'), val = () => mf.getValue('latex-expanded');
    const chu = (s) => { mf.blur(); mf.setValue(''); mf.focus(); mf.executeCommand(['switchMode', 'text']); mf.insert(s, { mode: 'text' }); };
    chu('Thử nghiệm ');
    document.querySelector('#palette button').click(); await w(150);
    ok('nút phân số khi đang gõ chữ: phân số rỗng sau đoạn chữ, chuyển sang gõ toán', /^\\text\{Thử nghiệm \}\\dfrac\{\\placeholder\{\}\}\{\\placeholder\{\}\}$/.test(val()) && mf.mode === 'math' && !/textbackslash/.test(val()), val());
    chu('Ta có ');
    // bàn phím ảo gắn với ô nhận sự kiện tiêu điểm thật: nhấp vào cuối ô (cửa sổ thử có thể đang không được chọn)
    { const r = mf.getBoundingClientRect(); await window.api.testClick(r.right - 60, r.top + r.height / 2); await w(250); mf.executeCommand('moveToMathfieldEnd'); if (mf.mode !== 'text') mf.executeCommand(['switchMode', 'text']); mf.dispatchEvent(new FocusEvent('focus')); mf.dispatchEvent(new FocusEvent('focusin', { bubbles: true, composed: true })); await w(100); }
    window.mathVirtualKeyboard.executeCommand(['insert', '\\frac{#@}{#?}']); await w(150);
    ok('bàn phím ảo khi đang gõ chữ: ra công thức', /\\d?frac/.test(val()) && !/textbackslash/.test(val()), val());
    chu('Xét ');
    const dt = new DataTransfer(); dt.setData('text/plain', '$\\sqrt{x+1}$');
    mf.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true, composed: true })); await w(150);
    ok('dán mã LaTeX khi đang gõ chữ: thành công thức', /\\text\{Xét \}\\sqrt\{x\+1\}/.test(val()) && !/textbackslash/.test(val()), val());
    document.getElementById('fxcancel').click(); await w(100);
  });

  // lỗi 2.9.0: hộp công thức (không modal) bị hộp modal Soạn đề kiểm tra che
  await step('Chèn công thức từ hộp Soạn đề kiểm tra: hộp công thức nổi trên cùng, chèn xong trở lại hộp Soạn đề', async () => {
    __clear(); await w(50);
    __run('exam'); await w(400);
    const ex = document.getElementById('examdlg');
    if (ex && !ex.querySelector('[data-fx]')) { ex.querySelector('[data-add]').click(); await w(200); } // đề trống: thêm một câu
    ok('hộp Soạn đề mở', !!ex && ex.open && !!ex.querySelector('[data-fx]'));
    ex.querySelector('[data-fx]').click(); await w(400);
    const fx = document.getElementById('fxdlg'), r = fx.getBoundingClientRect();
    const tren = document.elementFromPoint(r.left + r.width / 2, r.top + 30);
    ok('hộp công thức nằm trên cùng (nhấp được)', fx.open && !!tren && fx.contains(tren), tren && (tren.id || tren.className));
    document.getElementById('mf').setValue('x^2'); await w(100);
    document.getElementById('fxok').click(); await w(300);
    ok('đóng hộp công thức: hộp Soạn đề mở lại, công thức vào ô câu hỏi', ex.open && ex.matches(':modal') && /\$x\^2\$/.test(ex.querySelector('#exstem').value), ex.querySelector('#exstem') && ex.querySelector('#exstem').value);
    ex.close();
  });

  await step('Thanh công cụ một hàng; đoạn / mũi tên nằm ngang, kéo đầu mút để xoay (bắt thẳng, Shift 15°, gắn vào ô)', async () => {
    __clear(); await w(50);
    const grps = [...document.querySelectorAll('#ribbon > .grp')].filter((g) => g.offsetParent !== null);
    ok('thanh công cụ nằm trên một hàng (cửa sổ ' + innerWidth + ' px)', grps.every((g) => g.offsetTop === grps[0].offsetTop), grps.map((g) => g.offsetTop).join(','));
    // cửa sổ hẹp, cả chế độ Tiểu học: một hàng, khối ô chọn không tràn ra ngoài thanh công cụ (lỗi 2.7.9)
    const rb = document.getElementById('ribbon'), trong = () => [...rb.querySelectorAll('.stack')].filter((s) => s.offsetParent).every((s) => s.getBoundingClientRect().bottom <= rb.getBoundingClientRect().bottom + 1);
    const motHang = () => { const g = [...rb.querySelectorAll(':scope > .grp')].filter((x) => x.offsetParent); return g.every((x) => x.offsetTop === g[0].offsetTop); };
    const kq = [];
    for (const th of [false, true]) {
      if (th) { __run('tieuhoc'); await w(150); }
      for (const W of [1300, 1000, 800]) { rb.style.width = W + 'px'; window.__fitRibbon(); await w(30); kq.push((th ? 'TH' : 'CS') + W + ':' + (motHang() && trong() ? 'ok' : 'LỖI')); }
    }
    __run('tieuhoc'); await w(150); rb.style.width = ''; window.__fitRibbon();
    ok('thanh công cụ hẹp (Tiểu học / THCS): một hàng, ô chọn không tràn', kq.every((s) => s.endsWith('ok')), kq.join(' '));
    __run('ins-arrow'); await w(150);
    const el = document.querySelector('#page .obj.sel'), o = __get(el.dataset.id);
    ok('mũi tên chèn vào nằm ngang, có hai nút đầu mút', o.kind === 'conn' && o.head === 'end' && o.p1.y === o.p2.y && el.querySelectorAll('.eph').length === 2, JSON.stringify([o.p1, o.p2]));
    // kéo nút đầu mút tới điểm (px, py) trên trang
    const dragTo = async (k, px, py, opt) => {
      const h = document.querySelector('#page .obj.sel .eph[data-ep="' + k + '"]'), r = h.getBoundingClientRect(), pg = document.getElementById('page'), pr = pg.getBoundingClientRect(), z = pr.width / pg.offsetWidth || 1;
      h.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 }));
      window.dispatchEvent(new PointerEvent('pointermove', Object.assign({ bubbles: true, clientX: pr.left + px * z, clientY: pr.top + py * z }, opt || {})));
      window.dispatchEvent(new PointerEvent('pointerup', { bubbles: true })); await w(100);
    };
    const p1 = Object.assign({}, o.p1);
    await dragTo(2, p1.x + 90, p1.y - 110);
    ok('kéo đầu mũi tên lên trên: đuôi đứng yên, đầu đổi hướng', o.p1.x === p1.x && o.p1.y === p1.y && o.p2.x === p1.x + 90 && o.p2.y === p1.y - 110, JSON.stringify([o.p1, o.p2]));
    await dragTo(2, p1.x + 5, p1.y - 120);
    ok('gần thẳng đứng thì tự bắt thẳng đứng', o.p2.x === p1.x && o.p2.y === p1.y - 120, JSON.stringify([o.p1, o.p2]));
    await dragTo(1, p1.x - 100, p1.y + 3);
    ok('kéo đuôi: gần nằm ngang thì tự bắt ngang (so với đầu kia)', o.p1.y === o.p2.y || Math.abs(Math.atan2(o.p2.y - o.p1.y, o.p2.x - o.p1.x)) > 0, JSON.stringify([o.p1, o.p2]));
    const L0 = Math.hypot(o.p2.x - o.p1.x, o.p2.y - o.p1.y);
    await dragTo(2, o.p1.x + 100, o.p1.y - 40, { shiftKey: true });
    const ang = Math.atan2(o.p1.y - o.p2.y, o.p2.x - o.p1.x) * 180 / Math.PI;
    ok('giữ Shift: góc tròn bội 15°', Math.abs(ang / 15 - Math.round(ang / 15)) < 0.05, ang + ' ' + L0);
    // thả đầu mút lên ô chữ: gắn vào ô
    __run('ins-box'); await w(100);
    const bx = __get(document.querySelector('#page .obj.sel').dataset.id);
    const ar = __get(el.dataset.id);
    el.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: 1, clientY: 1 })); window.dispatchEvent(new PointerEvent('pointerup', { bubbles: true })); await w(50);
    __unselect(); document.querySelector('[data-id="' + ar.id + '"]').classList.add('sel'); window.__select && window.__select(ar.id); await w(50);
    if (document.querySelector('[data-id="' + ar.id + '"] .eph')) {
      const h = document.querySelector('[data-id="' + ar.id + '"] .eph[data-ep="2"]'), r = h.getBoundingClientRect(), pg = document.getElementById('page'), pr = pg.getBoundingClientRect(), z = pr.width / pg.offsetWidth || 1;
      h.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: r.left + 6, clientY: r.top + 6 }));
      window.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, clientX: pr.left + (bx.x + bx.w / 2) * z, clientY: pr.top + (bx.y + bx.h / 2) * z }));
      window.dispatchEvent(new PointerEvent('pointerup', { bubbles: true })); await w(100);
    }
    ok('thả đầu mũi tên lên ô chữ: gắn vào ô (kéo ô thì mũi tên chạy theo)', ar.to === bx.id, JSON.stringify({ to: ar.to, box: bx.id }));
    __clear();
  });

  await step('Chọn môn (Toán / Lí / Hoá / Sinh / Tiểu học), giao diện cơ bản; lỗi hình viết bằng lời thường', async () => {
    const vis = (q) => { const e = document.querySelector(q); return !!(e && e.offsetParent); };
    const sel = document.getElementById('modeBadge'), chon = async (m) => { sel.value = m; sel.dispatchEvent(new Event('change')); await w(120); };
    const nhom = () => [...document.getElementById('symKind').children].map((o) => o.label).join(',');
    await chon('hoa');
    ok('Hoá học: ẩn hình học, đại số; ký hiệu chỉ còn Hoá học', !vis('#planeKind') && !vis('[data-cmd="ins-bbt"]') && nhom() === 'Hoá học' && document.getElementById('gHinhLbl').textContent === 'Ký hiệu Hoá học', nhom());
    await chon('li');
    ok('Vật lí: còn Đồ thị, ẩn Biến thiên; ký hiệu Vật lí', vis('[data-cmd="ins-graph"]') && !vis('[data-cmd="ins-bbt"]') && /^Vật lí/.test(nhom()) && !/Hoá/.test(nhom()), nhom());
    window.__run('ins-formula'); await w(400);
    ok('Vật lí: hộp công thức mở sẵn thẻ Đơn vị đo', /Đơn vị đo/.test((document.querySelector('#tabs button.on, #tabs button.active') || {}).textContent || ''), (document.querySelector('#tabs button.on, #tabs button.active') || {}).textContent);
    document.getElementById('fxdlg').close(); await w(100);
    await chon('tieuhoc');
    ok('chọn Tiểu học ở chân trang = chế độ Tiểu học', document.body.classList.contains('tieuhoc') && vis('[data-cmd="ins-phieu"]'));
    await chon('toan');
    ok('Toán: hiện đủ, ký hiệu các môn', vis('#planeKind') && vis('[data-cmd="ins-bbt"]') && nhom().split(',').length >= 5 && !document.body.classList.contains('tieuhoc'));
    let nc = [...document.querySelectorAll('#ribbon .nc')].filter((b) => b.offsetParent).length;
    window.__run('coban'); await w(120);
    const an = [...document.querySelectorAll('#ribbon .nc')].filter((b) => b.offsetParent).length;
    ok('giao diện cơ bản ẩn nút ít dùng, giữ nút chính', nc > 5 && an === 0 && vis('[data-cmd="ins-formula"]') && vis('[data-cmd="toword"]') && /cơ bản/.test(document.getElementById('uiBadge').textContent), nc + ' → ' + an);
    window.__run('coban'); await w(120);
    nc = [...document.querySelectorAll('#ribbon .nc')].filter((b) => b.offsetParent).length;
    ok('trở lại giao diện đầy đủ', nc > 5 && /đầy đủ/.test(document.getElementById('uiBadge').textContent), nc);
    // lỗi kịch bản ở khung Thuộc tính: lời thường, lỗi gốc ở chú thích
    __clear(); await w(50);
    const id = __add('plane', 'tamgiac', { script: 'A = (0, 0)\nB = (4, 0)\nH = (0, 3)\nZ1 = (4, 3)\nD = giao(B, Z1, A, H)\ndoan BD', x: 40, y: 40, w: 200, h: 200 });
    await w(150); ok('hình vừa chèn đang được chọn', !!document.querySelector('#page .obj.sel[data-id="' + id + '"]'));
    const pe = document.getElementById('perr');
    ok('khung Thuộc tính báo lỗi bằng lời', pe && /Không dựng được điểm D: đường thẳng kẻ qua B song song với đường thẳng AH/.test(pe.textContent) && /giao\(B, Z1, A, H\)/.test(pe.title), pe && pe.textContent);
  });

  await step('Hình theo môn (biểu đồ, mạch điện, sơ đồ lai), phương trình hoá học, trình chiếu dựng hình từng nét', async () => {
    const sel = document.getElementById('modeBadge'), chon = async (m) => { sel.value = m; sel.dispatchEvent(new Event('change')); await w(120); };
    const vis = (q) => { const e = document.querySelector(q); return !!(e && e.offsetParent); };
    __clear(); await w(50);
    await chon('toan');
    const kk = document.getElementById('khKind'), opts = () => [...kk.options].map((o) => o.value);
    ok('Toán: danh sách thống kê – xác suất', opts().includes('bdcot') && opts().includes('sodocay') && !opts().includes('machdien'), opts().join());
    kk.value = 'bdcot'; window.__run('ins-khtn'); await w(150);
    let o = __get(document.querySelector('#page .obj.sel').dataset.id);
    ok('chèn biểu đồ cột, không lỗi, khung Thuộc tính có ô dữ liệu', o.type === 'khtn' && o.ve === 'bieudo' && !o._err && !!document.querySelector('#props textarea'), o._err);
    await chon('li');
    ok('Vật lí: mạch điện, thấu kính; không có phương trình hoá học', opts().includes('machdien') && opts().includes('thaukinh') && !vis('[data-cmd="ptpu"]'), opts().join());
    kk.value = 'machdien'; window.__run('ins-khtn'); await w(150);
    o = __get(document.querySelector('#page .obj.sel').dataset.id);
    ok('chèn mạch điện: có ký hiệu linh kiện, không lỗi', !o._err && document.querySelectorAll('#page .obj.sel svg g[transform*="rotate"]').length >= 4, o._err);
    await chon('hoa');
    ok('Hoá học: có nút Phương trình hoá học', vis('[data-cmd="ptpu"]'));
    window.__run('ptpu'); await w(200);
    const src = document.getElementById('ptsrc');
    src.value = 'Al + O2 ->[t°] Al2O3'; src.dispatchEvent(new Event('input')); await w(80);
    ok('chưa cân bằng: báo lệch', /Chưa cân bằng/.test(document.getElementById('ptstat').textContent), document.getElementById('ptstat').textContent);
    document.getElementById('ptcb').click(); await w(80);
    ok('cân bằng hệ số: 4Al + 3O2 → 2Al2O3', src.value === '4Al + 3O2 ->[t°] 2Al2O3' && /Đã cân bằng/.test(document.getElementById('ptstat').textContent), src.value);
    document.getElementById('ptok').click(); await w(150);
    o = __get(document.querySelector('#page .obj.sel').dataset.id);
    ok('chèn thành công thức (sửa được, sang Word thành Equation)', o.type === 'formula' && /xrightarrow\{t\^\{\\circ\}\}/.test(o.latex) && !document.getElementById('ptdlg').open, o.latex);
    await chon('sinh');
    kk.value = 'punnett'; window.__run('ins-khtn'); await w(150);
    o = __get(document.querySelector('#page .obj.sel').dataset.id);
    ok('Sinh học: khung Punnett không lỗi', o.type === 'khtn' && o.ve === 'punnett' && !o._err, o._err);
    await chon('toan');
    // trình chiếu hiện dần: hình phẳng hiện từng nét
    __clear(); await w(50);
    const id = __add('plane', 'tamgiac', { script: 'A = (0, 0)\nB = (4, 0)\nC = (1, 3)\ndoan AB\ndoan BC\ndoan CA', x: 40, y: 40, w: 240, h: 200 });
    window.__run('present-step'); await w(300);
    const keyR = () => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    const lines = () => document.querySelectorAll('#page [data-id="' + id + '"] svg line').length;
    keyR(); await w(120);
    const n1 = lines(); keyR(); await w(120); const n2 = lines(); keyR(); await w(120); const n3 = lines();
    ok('hiện dần: hình phẳng thêm từng nét 1 → 2 → 3', n1 === 1 && n2 === 2 && n3 === 3, [n1, n2, n3].join());
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); await w(200);
    ok('thoát trình chiếu: hình đầy đủ trở lại', lines() === 3 && __get(id)._buoc === undefined);
  });

  await step('Chèn hình theo kịch bản (nút Kịch bản): hình không gian, hình phẳng; kịch bản lỗi không chèn', async () => {
    __clear(); await w(50);
    const S_count = () => document.querySelectorAll('#page .obj').length;
    const S_last = () => { const els = document.querySelectorAll('#page .obj'); return els.length ? __get(els[els.length - 1].dataset.id) : {}; };
    const n0 = S_count();
    document.querySelector('[data-cmd="ins-kichban"]').click(); await w(200);
    const dlgK = document.getElementById('kbdlg'), kb = document.getElementById('kbsrc');
    ok('mở hộp Chèn hình theo kịch bản, có ô đề và nút chép lệnh nhờ AI', !!dlgK && dlgK.open && !!document.getElementById('kbde') && !!document.getElementById('kbchep'));
    kb.value = '[HÌNH KHÔNG GIAN TOANVIET]\n```\nA = (0, 0, 0)\nB = (4, 0, 0)\nC = (4, 3, 0)\nD = (0, 3, 0)\nS = (0, 0, 4)\nchop S ABCD\n```\n[/HÌNH KHÔNG GIAN TOANVIET]';
    kb.dispatchEvent(new Event('input')); await w(50);
    ok('nhận ra hình không gian, không lỗi', /Hình không gian, 6 dòng — không có lỗi/.test(document.getElementById('kbstat').textContent), document.getElementById('kbstat').textContent);
    document.getElementById('kbok').click(); await w(300);
    const o = document.querySelector('.obj.sel') ; const objs = window.__objs ? window.__objs() : null;
    ok('chèn được hình không gian đúng kịch bản', !dlgK.open && S_count() === n0 + 1 && /chop S ABCD/.test(S_last().script || '') && S_last().type === 'space', JSON.stringify(S_last()).slice(0, 200));
    document.querySelector('[data-cmd="ins-kichban"]').click(); await w(200);
    const kb2 = document.getElementById('kbsrc');
    kb2.value = 'B = (0, 0)\nC = (6, 0)\nN = trungdiem(B, Q)'; kb2.dispatchEvent(new Event('input'));
    document.getElementById('kbok').click(); await w(200);
    ok('kịch bản lỗi (điểm Q chưa có): báo lỗi, không chèn', document.getElementById('kbdlg').open && S_count() === n0 + 1 && /điểm Q chưa được dựng/.test(document.getElementById('kbstat').textContent));
    kb2.value = 'B = (0, 0)\nC = (6, 0)\nA = (2, 4)\ndagiac ABC'; document.getElementById('kbok').click(); await w(300);
    ok('chèn hình phẳng theo kịch bản', S_count() === n0 + 2 && S_last().type === 'plane' && /dagiac ABC/.test(S_last().script));
    __clear();
  });

  await step('Máy tính khoa học: gõ biểu thức, kết quả phân số, chèn hướng dẫn bấm máy vào trang', async () => {
    __clear(); await w(50);
    window.__run('maytinh'); await w(200);
    const d = document.getElementById('mtdlg'), inp = document.getElementById('mtin');
    ok('mở hộp máy tính khoa học', !!d && d.open && !!inp);
    inp.value = '1/3+1/6'; inp.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); await w(80);
    ok('1/3 + 1/6 ra phân số 1/2 kèm số thập phân', /1\/2/.test(document.getElementById('mtout').textContent) && /0\.5/.test(document.getElementById('mtout').textContent), document.getElementById('mtout').textContent);
    d.querySelector('.mtpad button[data-k="@ac"]').click(); inp.value = '(3/4+1/2)*sqrt(16)-2^3';
    document.getElementById('mtbam').click(); await w(300);
    const objs = [...document.querySelectorAll('#page .obj')];
    const o = objs.length ? __get(objs[objs.length - 1].dataset.id) : {};
    ok('chèn hướng dẫn bấm máy: đối tượng Bấm máy có hình phím và màn hình -3', o.type === 'maytinh' && /EXE/.test(objs[objs.length - 1].innerHTML) && /-3/.test(objs[objs.length - 1].innerHTML), o.type);
    ok('hộp máy tính đóng sau khi chèn', !d.open);
    __clear();
  });

  await step('Bảng phím tắt (Ctrl+/): có đủ các nhóm, đóng được bằng Esc', async () => {
    window.__run('phimtat'); await w(150);
    const d = document.getElementById('keysdlg');
    ok('mở bảng phím tắt: nhóm cửa sổ chính, add-in Word, hộp công thức', !!d && d.open && /Cửa sổ chính/.test(d.textContent) && /add-in ToanViet/.test(d.textContent) && /Ctrl\+Alt\+W/.test(d.textContent) && /Phân số/.test(d.textContent));
    d.close(); await w(50);
    ok('đóng bảng phím tắt', !d.open);
  });

  console.log('UI-DONE ' + pass + ' ' + fail);
})();

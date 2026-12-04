// Máy tính khoa học và hướng dẫn bấm máy Casio fx-880BTG (src/maytinh.js)
nhom('Máy tính khoa học: tính chính xác, giải phương trình, dãy phím, hình hướng dẫn bấm máy');

const MT = (e, o) => MayTinh.tinh(e, o);

thu('tính chính xác: phân số, căn, lũy thừa, giai thừa, tổ hợp, chỉnh hợp', () => {
  dung(MT('(3/4+1/2)*sqrt(16)-2^3').text === '-3', '(3/4+1/2)·√16 − 2³ = −3: ' + MT('(3/4+1/2)*sqrt(16)-2^3').text);
  dung(MT('1/3+1/6').text === '1/2' && MT('1/3+1/6').dec === '0.5', '1/3 + 1/6 = 1/2');
  dung(MT('5!').text === '120' && MT('C(10,3)').text === '120' && MT('P(5;2)').text === '20', '5!, C(10,3), P(5;2)');
  dung(MT('2^10').text === '1024' && MT('sqrt(2)').text === '1.414213562', '2^10, √2');
  dung(MT('3,5+1,25').text === '19/4', 'dấu phẩy thập phân 3,5 + 1,25 = 19/4');
  dung(MT('2pi').dec === '6.283185307' && MT('(1+2)(3+4)').text === '21', '2π, nhân ngầm');
});
thu('lượng giác theo độ và rad; kết quả đặc biệt ra phân số như máy Casio', () => {
  dung(MT('sin(30)').text === '1/2' && MT('cos(60)').text === '1/2' && MT('sin(30)+cos(60)').text === '1', 'sin 30° = 1/2');
  dung(MT('sin(pi/6)', { rad: true }).text === '1/2', 'sin(π/6) rad = 1/2');
  dung(MT('asin(0.5)').text === '30', 'sin⁻¹ 0,5 = 30°');
  dung(MT('tan(90)').error === 'Math ERROR', 'tan 90° báo lỗi');
});
thu('báo lỗi như máy: chia cho 0, cú pháp', () => {
  dung(MT('1/0').error === 'Math ERROR' && MT('ln(0)').error === 'Math ERROR' && MT('sqrt(-4)').error === 'Math ERROR', 'Math ERROR');
  dung(MT('2+*').error === 'Syntax ERROR' && MT('abc').error === 'Syntax ERROR', 'Syntax ERROR');
});
thu('giải phương trình bậc 2, bậc 3, hệ 2 – 3 ẩn', () => {
  dung(MayTinh.giaiPT([1, -5, 6]).nghiem.map((x) => x.s).join(',') === '3,2', 'x² − 5x + 6 = 0');
  dung(MayTinh.giaiPT([1, -6, 11, -6]).nghiem.map((x) => x.s).sort().join(',') === '1,2,3', 'x³ − 6x² + 11x − 6 = 0');
  dung(MayTinh.giaiPT([1, 2, 5]).nghiem.map((x) => x.s).join(',') === '-1 + 2i,-1 − 2i', 'nghiệm phức');
  dung(MayTinh.giaiHe([[2, 1, 5], [1, -1, 1]]).nghiem.map((x) => x.s).join(',') === '2,1', 'hệ 2 ẩn');
  dung(MayTinh.giaiHe([[1, 1, 1, 6], [0, 2, 1, 7], [1, 0, 1, 3]]).nghiem.map((x) => x.s).join(',') === '2,3,1', 'hệ 3 ẩn');
  dung(!MayTinh.giaiHe([[1, 1, 2], [2, 2, 4]]).ok, 'hệ vô số nghiệm báo lỗi');
});
thu('dãy phím fx-880BTG: phân số, căn, mũ cần ▶ để thoát ô; hàm SHIFT; kết thúc EXE', () => {
  const L = (e) => MayTinh.phim(e).map((k) => (k.vang ? '[' + k.vang + ']' : '') + k.l).join(' ');
  dung(L('1/2+3/4') === '■/■ 1 ▶ 2 ▶ + ■/■ 3 ▶ 4 EXE', L('1/2+3/4'));
  dung(L('sqrt(16)') === '√■ 1 6 EXE' && L('2^3') === '2 x■ 3 EXE' && L('5^2') === '5 x² EXE', L('sqrt(16)') + ' | ' + L('2^3'));
  dung(L('asin(0.5)') === 'SHIFT [sin⁻¹]sin 0 . 5 EXE', L('asin(0.5)'));
  dung(L('log(1000)') === 'SHIFT [log]x² 1 0 0 0 EXE' && L('2pi') === '2 SHIFT [π]7 EXE', 'log, π qua SHIFT');
  dung(L('5!') === '5 SHIFT CATALOG 0 EXE' && L('20%') === '2 0 SHIFT [%]÷ EXE' && L('abs(-5)') === 'SHIFT [Abs]× SHIFT [(−)]− 5 EXE', 'bản PLUS: n!, %, Abs: ' + L('5!') + ' | ' + L('20%') + ' | ' + L('abs(-5)'));
  dung(MayTinh.phim('5!', 'thuong').some((k) => /Factorial/.test(k.ghi || '')), 'bản thường: n! qua CATALOG');
  dung(MayTinh.phim('Ans+1').some((k) => k.l === 'Ans'), 'phím Ans');
  dung(L('C(10,3)') === '1 0 CATALOG 2 4 3 EXE' && L('P(5;2)') === '5 CATALOG 2 3 2 EXE', 'bản PLUS: nCr = CATALOG 2 4, nPr = CATALOG 2 3: ' + L('C(10,3)'));
  dung(MayTinh.phim('C(10,3)', 'thuong').some((k) => k.l === 'CATALOG' && /Combination/.test(k.ghi)), 'bản thường: nCr qua CATALOG ▸ Probability');
  dung(L('gcd(12,18)') === 'SHIFT CATALOG . 1 2 SHIFT [,]) 1 8 EXE' && L('lcm(4,6)') === 'CATALOG 3 2 4 SHIFT [,]) 6 EXE', 'GCD, LCM: ' + L('gcd(12,18)') + ' | ' + L('lcm(4,6)'));
});
thu('ƯCLN, BCNN; bất phương trình bậc hai và các bước HOME + phím số của bản PLUS', () => {
  dung(MT('gcd(12,18)').text === '6' && MT('lcm(4,6)').text === '12' && MT('gcd(0,5)').error === 'Math ERROR', 'gcd, lcm');
  const kq = (he, dau) => MayTinh.ketQua({ loai: 'bpt2', he, dau }).dong[1].l;
  dung(kq('1 -5 4', '≥') === 'x≤1, 4≤x' && kq('1 -5 4', '≤') === '1≤x≤4' && kq('-1 0 4', '>') === '-2<x<2' && kq('1 0 1', '<').startsWith('∅') && kq('1 2 1', '>') === 'x ≠ -1', 'tập nghiệm: ' + kq('1 -5 4', '≥') + ' | ' + kq('-1 0 4', '>'));
  const P = (o) => MayTinh.buoc(o).map((b) => b.k.map((k) => k.l).join(' ')).join(' | ');
  dung(P({ loai: 'bpt2', he: '1 -5 4', dau: '≥' }).startsWith('HOME 7 1 | 3 | 1 EXE'), 'bpt2: HOME 7 1, phím 3: ' + P({ loai: 'bpt2', he: '1 -5 4', dau: '≥' }));
  dung(P({ loai: 'pt2', he: '1 -5 6' }).startsWith('HOME 6 2 1 | 1 EXE') && P({ loai: 'he2', he: '2 1 5 1 -1 1' }).startsWith('HOME 6 1 1'), 'pt2: HOME 6 2 1; hệ 2 ẩn: HOME 6 1 1');
});
thu('thống kê, véc-tơ, bảng giá trị, đổi dạng số, Euclid: kết quả và dãy phím', () => {
  const K = (o) => MayTinh.ketQua(o), P = (o) => MayTinh.buoc(o).map((b) => b.k.map((k) => k.l).join(' ')).join(' | ');
  const tk = K({ loai: 'thongke', dl: '1:1 2:2 3:1 4:2 5:2 6:2 7:3 8:4 9:2 10:1' }).dong.map((x) => x.l).join(' ');
  dung(/x̄ = 5\.95/.test(tk) && /n = 20/.test(tk) && /Med = 6\.5/.test(tk) && /Σx² = 837/.test(tk), 'thống kê: ' + tk);
  dung(P({ loai: 'thongke', dl: '25:4 30:8' }).startsWith('HOME 2 1 | TOOLS AC'), 'thống kê: HOME 2 1');
  const v = (o) => K(o).dong.map((x) => x.l).join(' | ');
  dung(/\(7; -16\)/.test(v({ loai: 'vec', phep: 'tong', va: '-2 1', vb: '1 3', vc: '3 -2', hs: '1 -3 4' })), 'véc-tơ tổng: ' + v({ loai: 'vec', phep: 'tong', va: '-2 1', vb: '1 3', vc: '3 -2', hs: '1 -3 4' }));
  dung(/81\.86989765/.test(v({ loai: 'vec', phep: 'goc', va: '-2 1', vb: '1 3' })), 'góc giữa hai véc-tơ');
  dung(/5\/4/.test(v({ loai: 'bang', bt: 'x^2+1', ta: '-1', tb: '1', bc: '0.5' })), 'bảng giá trị x²+1');
  dung(/3 5\/8/.test(v({ loai: 'doi', dang: 'hon', so: '29/8' })) && /59\/7/.test(v({ loai: 'doi', dang: 'nhap', so: '8 3/7' })) && /4\/11/.test(v({ loai: 'doi', dang: 'tuanhoan', so: '0,(36)' })) && /37\/30/.test(v({ loai: 'doi', dang: 'tuanhoan', so: '1,2(3)' })), 'đổi dạng số');
  dung(/ƯCLN = 65/.test(v({ loai: 'euclid', a: '193019541975', b: '78910' })), 'Euclid: ' + v({ loai: 'euclid', a: '193019541975', b: '78910' }));
});
thu('thừa số nguyên tố, chia có dư, tỉ lệ thức, ma trận', () => {
  const v = (o) => MayTinh.ketQua(o).dong.map((x) => x.l).join(' | ');
  dung(/2 × 3 × 13²/.test(v({ loai: 'nto', n: '1014' })), 'phân tích 1014: ' + v({ loai: 'nto', n: '1014' }));
  dung(/Thương = 3/.test(v({ loai: 'chiadu', a: '17', b: '5' })) && /Số dư = 2/.test(v({ loai: 'chiadu', a: '17', b: '5' })), '17 ÷R 5');
  dung(/X = 9\/2/.test(v({ loai: 'tyle', kieu: 'xd', tl: '3 8 12' })) && /X = 20/.test(v({ loai: 'tyle', kieu: 'cx', tl: '1 2 10' })), 'tỉ lệ thức');
  const m = (p, a, b) => v({ loai: 'matran', mphep: p, ma: a, mb: b });
  dung(/\[3  0\] \[1  1\]/.test(m('tich', '2 1;1 1', '2 -1;-1 2')) && /\| 1$/.test(m('det', '2 1;1 1')) && /\[1  -1\] \[-1  2\]/.test(m('nghich', '2 1;1 1')), 'ma trận: tích, định thức, nghịch đảo');
  dung(/Math ERROR/.test(m('nghich', '1 2;2 4')) && /Dimension ERROR/.test(m('tich', '1 2 3;4 5 6', '1 2;3 4')), 'ma trận: lỗi');
});
thu('đạo hàm tại một điểm, tích phân xác định, tổng Σ (sách THPT fx-880BTG PLUS)', () => {
  const v = (o) => MayTinh.ketQua(o).dong.map((x) => x.l).join(' | ');
  const P = (o) => MayTinh.buoc(o).map((b) => b.k.map((k) => k.l).join(' ')).join(' | ');
  dung(/f'\(1\) = -3/.test(v({ loai: 'daoham', bt: 'x^3-3x^2+4', xa: '1' })) && /y = -3x \+ 5/.test(v({ loai: 'daoham', bt: 'x^3-3x^2+4', xa: '1' })), 'tiếp tuyến y = −3x + 5: ' + v({ loai: 'daoham', bt: 'x^3-3x^2+4', xa: '1' }));
  dung(/22\.709/.test(v({ loai: 'daoham', bt: '4*exp(1.4*x)', xa: '1' })), 'B′(1) ≈ 22,709 (nghìn con/năm)');
  dung(/14\/3/.test(v({ loai: 'tichphan', bt: 'x^2+1', xa: '0', xb: '2' })) && /-12\.0703463/.test(v({ loai: 'tichphan', bt: 'exp(x)*cos(x)', xa: '0', xb: '3.14159265358979' })), 'tích phân');
  dung(/19682/.test(v({ loai: 'tong', bt: '2*3^(x-1)', xa: '1', xb: '9' })), 'tổng cấp số nhân');
  dung(P({ loai: 'daoham', bt: 'x^2', xa: '1' }).startsWith('SHIFT CATALOG 1') && P({ loai: 'tichphan', bt: 'x', xa: '0', xb: '1' }).startsWith('SHIFT CATALOG 2') && P({ loai: 'tong', bt: 'x', xa: '1', xb: '3' }).startsWith('SHIFT CATALOG 3'), 'phím gọi đạo hàm, tích phân, Σ');
});
thu('số liệu ghép nhóm, xác suất nhân và toàn phần, dãy số trên bảng tính', () => {
  const v = (o) => MayTinh.ketQua(o).dong.map((x) => x.l).join(' | ');
  const g = v({ loai: 'ghepnhom', gb: '0 240 40', gf: '11 10 6 8 4 1' });
  dung(/x̄ = 87 /.test(g) && /σ² = 3311/.test(g) && /Q₁ = 36\.363636/.test(g) && /Q₃ = 135 /.test(g) && /M₀ = 36\.66666/.test(g), 'ghép nhóm: ' + g);
  dung(/Dữ liệu chưa khớp/.test(v({ loai: 'ghepnhom', gb: '0 240 40', gf: '1 2 3' })), 'ghép nhóm: sai số tần số');
  dung(/= 0\.68/.test(v({ loai: 'xsdl', p: '0.8 0.85' })) && /= 0\.36/.test(v({ loai: 'xstp', p: '0.6 0.2 0.6' })), 'xác suất');
  dung(/= 231000/.test(v({ loai: 'bangtinh', ts: 'csc', p: '10000 1000 14' })) && /= 88$/.test(v({ loai: 'bangtinh', ts: 'fib', p: '9' })) && /= 19682$/.test(v({ loai: 'bangtinh', ts: 'csn', p: '2 3 9' })), 'dãy số: tổng');
});
thu('giới hạn, lượng giác, số phức, cơ số n, giải tam giác', () => {
  const v = (o) => MayTinh.ketQua(o).dong.map((x) => x.l).join(' | ');
  dung(/giới hạn = 1$/.test(v({ loai: 'gioihan', bt: '(sqrt(x+9)*6-18)/x', xa: '0' })), 'giới hạn tại 0: ' + v({ loai: 'gioihan', bt: '(sqrt(x+9)*6-18)/x', xa: '0' }));
  dung(/giới hạn = -2$/.test(v({ loai: 'gioihan', bt: '(2^x+2*3^(x-1))/(3*2^x-3^(x-1)+2)', xa: '' })) && /không tồn tại/.test(v({ loai: 'gioihan', bt: 'abs(x)/x', xa: '0' })), 'giới hạn dãy số, hai phía khác nhau');
  dung(/= 0\.66326/.test(v({ loai: 'luonggiac', ham: 'sin', gt: '41 32 57', dv: 'dms' })) && /30°0′0″/.test(v({ loai: 'luonggiac', ham: 'asin', gt: '0.5', dv: 'deg' })) && /-1\.7320508/.test(v({ loai: 'luonggiac', ham: 'tan', gt: '-7pi/3', dv: 'rad' })), 'lượng giác');
  dung(/-4 − 2i/.test(v({ loai: 'sophuc', z: '(1+i)^4+(1-i)^2' })) && /2∠45°/.test(v({ loai: 'sophuc', z: '2@45' })) && /1\.414213562 \+ 1\.414213562i/.test(v({ loai: 'sophuc', z: '2@45' })), 'số phức');
  dung(/Thập phân: 4 \|/.test(v({ loai: 'coso', cs: '2', bt: '11+1' })) && /Thập lục phân: 20/.test(v({ loai: 'coso', cs: '16', bt: '1F+1' })) && /Nhị phân: 1000 /.test(v({ loai: 'coso', cs: '2', bt: '1010 and 1100' })) && /22B/.test(v({ loai: 'coso', cs: '10', bt: '15*37' })), 'Base-N');
  dung(/Cạnh còn lại = 5\.7357/.test(v({ loai: 'tamgiac', tgm: 'ccg', p: '5 5 70' })) && /Không tạo được tam giác/.test(v({ loai: 'tamgiac', tgm: 'ccc', p: '3 4 7' })) && /S = 6$/.test(v({ loai: 'tamgiac', tgm: 'heron', p: '3 4 5' })), 'tam giác');
});
thu('sách THCS: tam giác đều, cung tròn, hình quạt, khoảng cách, xúc xắc và đồng xu', () => {
  const v = (o) => MayTinh.ketQua(o).dong.map((x) => x.l).join(' | ');
  dung(/h = a√3\/2 = 4\.3301270/.test(v({ loai: 'tgdeu', p: '5' })) && /S = a²√3\/4 = 10\.825317/.test(v({ loai: 'tgdeu', p: '5' })), 'tam giác đều cạnh 5');
  dung(/\(5\/3\)π ≈ 5\.2359877/.test(v({ loai: 'cungtron', p: '5 60' })) && /12π ≈ 37\.699111/.test(v({ loai: 'cungtron', p: '6 120' })), 'cung tròn, hình quạt');
  dung(/AB = 5$/.test(v({ loai: 'khoangcach', p: '1 2 4 6' })) && /AB = √2/.test(v({ loai: 'khoangcach', p: '0 0 1 1' })), 'khoảng cách');
  const x = v({ loai: 'xucxac', mo: 'xucxac', p: '1 150' });
  const tong = (x.match(/: (\d+) lần/g) || []).reduce((a, t) => a + Number(/\d+/.exec(t)[0]), 0);
  dung(tong === 150 && /Math ERROR/.test(v({ loai: 'xucxac', mo: 'xucxac', p: '1 300' })), 'xúc xắc: đủ 150 lần, quá 250 báo lỗi');
  dung(MayTinh.buoc({ loai: 'xucxac', mo: 'dongxu', p: '2 20' })[0].k.map((k) => k.l).join(' ') === 'HOME × 2' && MayTinh.buoc({ loai: 'tgdeu', p: '5' })[0].k.map((k) => k.l).join(' ') === 'HOME ÷ 3 5 1', 'phím vào ứng dụng');
});
thu('hình hướng dẫn bấm máy: mọi mẫu dựng được, có phím, màn hình, SVG hợp lệ', () => {
  Object.keys(MayTinh.KINDS).forEach((k) => {
    const d = MayTinh.KINDS[k][1], o = Object.assign({ kind: k }, d), r = MayTinh.render(o, d.w, d.h);
    dung(!r.errors.length && r.svg.includes('<rect') && r.svg.includes('EXE') && o.h > 100, k + ': ' + r.errors.join('; '));
    dung(new DOMParser().parseFromString('<svg xmlns="http://www.w3.org/2000/svg">' + r.svg + '</svg>', 'image/svg+xml').querySelector('parsererror') === null, k + ' SVG không hợp lệ');
  });
  const r = MayTinh.render({ ve: 'bam', loai: 'pt2', he: '1 -5 6', fs: 13 }, 520, 300);
  dung(/x1 = 3/.test(r.svg) && /x2 = 2/.test(r.svg), 'màn hình ghi hai nghiệm');
});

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
  dung(MayTinh.phim('C(10,3)').some((k) => k.l === 'CATALOG' && /Combination/.test(k.ghi)), 'nCr qua CATALOG ▸ Probability');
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

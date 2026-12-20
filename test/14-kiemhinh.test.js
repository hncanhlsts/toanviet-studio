// đo lại hình với đề: đường tròn đường kính PQ, dây AB ⊥ PQ tại trung điểm OQ, M trên cung nhỏ AP, C trên dây MB
nhom('Kiểm hình với đề (kiem, cảnh báo ký hiệu)');
{
  const de = (a, b, c) => ['r = 3', 'O = (0, 0)', 'duongtron O r', 'P = tron(O, r, 180)', 'Q = tron(O, r, 0)', 'D = trungdiem(O, Q)', 'H1 = tinhtien(D, P, Q)', 'H2 = quay(H1, D, 90)',
    'A = giaotron(D, H2, O, r, ' + a + ')', 'B = giaotron(D, H2, O, r, ' + b + ')', 'M = tron(O, r, 130)', c, 'doan PQ AB MB', 'bang AM CM = 2',
    'kiem C tren MB', 'kiem M cung AP O', 'kiem AB vuonggoc PQ', 'kiem D tren OQ', 'an H1 H2'].join('\n');
  thu('bản đúng không báo; bản đảo A, B báo C và M sai chỗ', () => {
    bang(Plane.loi(de(2, 1, 'C = giaotron(M, B, M, A, 2)')).join(), '');
    const e = Plane.loi(de(1, 2, 'C = quay(A, M, 60)'));
    bang(e.length, 2);
    dung(e.every((x) => x.indexOf('Hình sai với đề') === 0), e.join(' | '));
  });
  thu('ký hiệu bằng nhau lệch chỉ cảnh báo trên hình, không chặn kịch bản', () => {
    const sc = 'A = (0, 0)\nB = (4, 0)\nC = (1, 3)\ndagiac ABC\nbang AB AC';
    bang(Plane.loi(sc).join(), '');
    dung(Plane.render({ type: 'plane', kind: 'tamgiac', script: sc }, 300, 260).errors.length === 1, 'thiếu cảnh báo');
  });
}

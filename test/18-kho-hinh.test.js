// nhớ cách vẽ đã đạt (src/kho-hinh.js)
nhom('Kho cách vẽ: nhớ hình đã đạt');
{
  const de = 'Cho tam giác ABC vuông tại A. Lấy điểm D đối diện với A so với tâm là M, M là trung điểm BC (đề thử kho).';
  const kb = 'B = (0, 0)\nC = (6, 0)\nA = (1.5, 2.598)\ndagiac ABC\nM = trungdiem(B, C)\nD = doixung(A, M)\ndoan AD\nkiem AM = MD  # ý 2';
  thu('đúng đề: bỏ qua khoảng trắng, $, "Câu n."; khác số hay tên điểm là đề khác', () => {
    const k = KhoHinh.khoa;
    bang([
      k('Câu 3. Cho tam giác $ABC$ có $AB = 4$.') === k('Cho tam giác ABC  có AB=4'),
      k('Cho tam giác ABC có AB = 4') === k('Cho tam giác ABC có AB = 5'),
      k('Cho tam giác ABC có AB = 4') === k('Cho tam giác ABD có AB = 4'),
    ], [true, false, false]);
  });
  thu('lưu, lấy lại, thay bản cũ, quên', () => {
    KhoHinh.quen(de);
    const truoc = KhoHinh.lay(de);
    KhoHinh.luu(de, { script: 'A = (0, 0)' });
    KhoHinh.luu('Câu 9. ' + de, { script: kb });
    const sau = KhoHinh.lay(de);
    KhoHinh.quen(de);
    bang([truoc, sau.script === kb, KhoHinh.lay(de)], [null, true, null]);
  });
  thu('Bài giải AI: gặp lại đề đã lưu thì dùng hình đã lưu, không đọc lại đề', () => {
    KhoHinh.luu(de, { script: kb });
    const r = BaiGiai.figures('#C Câu 1.\n' + de + '\n#G\nTa có $AD = BC$.');
    KhoHinh.quen(de);
    bang([/"script":"[^"]*D = doixung\(A, M\)/.test(r.markup), r.loi.map((x) => [x.daLuu, x.du])], [true, [[true, true]]]);
  });
  thu('hình đã lưu mà đo lại không đạt thì không dùng', () => {
    KhoHinh.luu(de, { script: kb.replace('trungdiem(B, C)', 'chia(B, C, 0.4)') });
    const r = BaiGiai.figures('#C Câu 1.\n' + de + '\n#G\nTa có $AD = BC$.');
    KhoHinh.quen(de);
    bang(r.loi.some((x) => x.daLuu), false);
  });
}

nhom('Kho cách vẽ: lưu khi tạo tài liệu');
{
  thu('chỉ lưu hình AI đã đạt bộ đo', () => {
    const de = 'Cho tam giác ABC vuông tại A. Gọi M là trung điểm của BC.';
    const kb = 'B = (0, 0)\nC = (6, 0)\nA = (1.5, 2.598)\ndagiac ABC\nM = trungdiem(B, C)\ndoan AM';
    const mk = (k) => '#C Câu 1.\n' + de + '\n#FIG tv1 ' + JSON.stringify({ type: 'plane', script: k }) + '\n[FIG tv1|Hình 1]';
    KhoHinh.quen(de);
    const sai = BaiGiai.nhoCach(mk(kb.replace('trungdiem(B, C)', 'chia(B, C, 0.4)'))), dung = BaiGiai.nhoCach(mk(kb)), co = !!KhoHinh.lay(de);
    KhoHinh.quen(de);
    bang([sai, dung, co], [0, 1, true]);
  });
}

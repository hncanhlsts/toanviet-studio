// Toán 8, 9: số đo cạnh, đường tròn đường kính cắt cạnh, phân giác, chữ chép từ PDF bị méo
nhom('Đọc đề lớp 8, 9 → hình đúng tỉ lệ');
{
  const doc = (de) => DeY.doc(DeHinh.norm(de));
  const dai = (r, a, b) => { const P = Plane.points(r.script); return Math.hypot(P[a][0] - P[b][0], P[a][1] - P[b][1]); };
  thu('tam giác cho số đo cạnh: vẽ đúng tỉ lệ (kể cả "12cm = AB" chép từ PDF)', () => {
    const a = doc('Cho tam giác ABC vuông tại A có AB = 6 cm, AC = 8 cm, đường cao AH.');
    const b = doc('2: Cho tam giác ABC vuông tại A, biết 12cm = AB , 16cm = AC , phân giác AD, đường cao AH.');
    const c = doc('Cho tam giác ABC biết AB = 3cm, AC = 4cm, BC = 5cm.');
    bang([a.dat, b.dat, c.dat, Math.round(dai(a, 'A', 'B') / dai(a, 'A', 'C') * 100), Math.round(dai(b, 'A', 'B') / dai(b, 'B', 'C') * 100), Math.round(dai(c, 'A', 'B') / dai(c, 'B', 'C') * 100)], [true, true, true, 75, 60, 60]);
  });
  thu('đường tròn đường kính cắt hai cạnh, các cách viết', () => {
    bang([
      'Cho tam giác ABC nhọn. Đường tròn tâm O đường kính BC cắt AB ở M và cắt AC ở N. Gọi H là giao điểm của BN và CM.',
      'Cho tam giác ABC vuông tại A, đường cao AH. Vẽ đường tròn tâm O đường kính AH cắt AB và AC lần lượt tại I và K.',
      '(đề thi học sinh giỏi huyện Nghĩa Đàn, 2017-2018) Cho tam giác ABC nhọn. Đường tròn ( ) O đường kính BC cắt các cạnh AB, AC lần lượt tại E và F.',
    ].map((de) => doc(de).dat), [true, true, true]);
  });
}

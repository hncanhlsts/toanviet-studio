// NGÂN HÀNG MÔ TẢ HÌNH HỌC — các cách viết điều kiện hình học trong đề Toán tiếng Việt, như người và các AI (ChatGPT, Gemini,
// Copilot…) hay viết khi sinh đề. Mỗi mục gồm: nhiều cách diễn đạt (cau), điều kiện hình học phải đúng trên hình sau khi vẽ
// (kiem), và cách ToanViet dựng (ve). Dùng cho:
//   • kiểm thử tự động (test/kiem-ngan-hang.js): đưa từng cách viết vào đề mẫu, vẽ, rồi đo lại toạ độ;
//   • tài liệu "Cách vẽ trên ToanViet" (build/tao-ngan-hang.js → tai-lieu/ngan-hang-mo-ta-hinh.md);
//   • lời nhắc cho AI (nên viết đề theo các mẫu này thì hình vẽ đúng ngay).
// Quy ước viết mẫu: mọi tên điểm, đoạn, mặt phẳng, hệ thức đặt trong «…» (để đổi tên điểm và dựng dạng LaTeX $…$ tự động).
// Điểm mới dùng các chữ M N P I E H K G O F Q (đổi tên khi thử); điểm của hình gốc (S, A, B, C, D, A', B', C') giữ nguyên.
// Điều kiện kiểm (kiem), mỗi dòng một quan hệ, tên điểm viết liền không có dấu phẩy:
//   mid P A B · ratio P A B t · on P A B · in P A B · inter P A B C D · centroid G A B C · perp A B C D · par A B C D
//   perpPl S A plane:ABCD · foot H A B C · bis D A B C · eqlen A B C D · circ O A B C · ortho H A B C · ang A B C độ
//   coplanar P A B C · above S ABCD · lr A B C D k · onPl P ABC
(function (root) {
  const CTX = {
    // hình gốc dựng sẵn cho mọi mẫu: de = câu mở đầu, loai = kg (không gian) | ph (phẳng)
    chop4: { loai: 'kg', de: 'Cho hình chóp «S.ABCD» có đáy «ABCD» là hình bình hành.' },
    chop3: { loai: 'kg', de: 'Cho hình chóp «S.ABC» có đáy «ABC» là tam giác.' },
    tudien: { loai: 'kg', de: 'Cho tứ diện «ABCD».' },
    langtru: { loai: 'kg', de: 'Cho hình lăng trụ «ABC.A\'B\'C\'».' },
    tamgiac: { loai: 'ph', de: 'Cho tam giác «ABC».' },
    hbh: { loai: 'ph', de: 'Cho hình bình hành «ABCD».' },
    tron: { loai: 'ph', de: 'Cho tam giác «ABC» nhọn nội tiếp đường tròn «(O)».' },
    trong: { loai: 'ph', de: '' }, // câu mẫu tự mở đầu đề
    trong_kg: { loai: 'kg', de: '' },
  };

  // nhom: nhóm trình bày · ctx: hình gốc · nen: câu dựng sẵn điểm cần dùng · cau: các cách viết · kiem: điều kiện đúng · ve: lệnh ToanViet
  const BANK = [
    // ================= HÌNH KHÔNG GIAN =================
    { id: 'kg-trung-diem', nhom: 'Trung điểm', ctx: 'chop4', kiem: ['mid M S A'], ve: 'M = trungdiem(S, A)', cau: [
      'Gọi «M» là trung điểm của «SA».', 'Gọi «M» là trung điểm cạnh «SA».', 'Gọi «M» là trung điểm «SA».', '«M» là trung điểm của đoạn thẳng «SA».',
      'Lấy điểm «M» là trung điểm của «SA».', 'Cho «M» là trung điểm của cạnh «SA».', 'Điểm «M» là trung điểm của cạnh «SA».',
      'Gọi «M» là trung điểm của cạnh «SA» của hình chóp.', 'Xét điểm «M» là trung điểm của «SA».',
      'Gọi «M» là điểm chính giữa của cạnh «SA».'] },
    { id: 'kg-hai-trung-diem', nhom: 'Trung điểm', ctx: 'chop4', kiem: ['mid M S A', 'mid N S B'], ve: 'M = trungdiem(S, A) ; N = trungdiem(S, B)', cau: [
      'Gọi «M, N» lần lượt là trung điểm của «SA, SB».', 'Gọi «M» và «N» lần lượt là trung điểm của các cạnh «SA» và «SB».',
      '«M, N» theo thứ tự là trung điểm của «SA» và «SB».', 'Gọi «M», «N» lần lượt là trung điểm của «SA», «SB».',
      'Gọi «M» là trung điểm của «SA», «N» là trung điểm của «SB».', 'Gọi «M» là trung điểm «SA» và «N» là trung điểm «SB».',
      'Cho «M, N» lần lượt là trung điểm các cạnh «SA, SB».'] },
    { id: 'kg-ba-trung-diem', nhom: 'Trung điểm', ctx: 'chop4', kiem: ['mid M S A', 'mid N S B', 'mid P S C'], ve: 'M, N, P = trungdiem(S, ·)', cau: [
      'Gọi «M, N, P» lần lượt là trung điểm của «SA, SB, SC».', 'Gọi «M», «N», «P» lần lượt là trung điểm các cạnh «SA», «SB», «SC».'] },
    { id: 'kg-diem-chia-ti-so', nhom: 'Điểm chia đoạn theo tỉ số', ctx: 'chop4', kiem: ['ratio M S C 0.6667'], ve: 'M = chia(S, C, 0.667)', cau: [
      'Lấy điểm «M» thuộc cạnh «SC» sao cho «SM = 2MC».', 'Trên cạnh «SC» lấy điểm «M» sao cho «SM = 2MC».',
      'Gọi «M» là điểm trên cạnh «SC» sao cho «SM = 2MC».', 'Gọi «M» là điểm thuộc đoạn «SC» sao cho «SM = 2MC».',
      'Điểm «M» nằm trên cạnh «SC» thoả mãn «SM = 2MC».', 'Điểm «M» thuộc cạnh «SC» sao cho «MC = SM/2».',
      'Lấy «M» trên «SC» sao cho «SM = (2/3)SC».', 'Gọi «M» là điểm thuộc cạnh «SC» sao cho «SM = 2/3 SC».',
      'Gọi «M» là điểm trên cạnh «SC» sao cho «SM/SC = 2/3».', 'Gọi «M» là điểm trên cạnh «SC» sao cho «SM : MC = 2 : 1».',
      'Gọi «M» là điểm trên cạnh «SC» sao cho «MC = 1/3 SC».', 'Lấy điểm «M» trên cạnh «SC» sao cho «→SM = 2→MC».',
      'Trên đoạn thẳng «SC» lấy điểm «M» sao cho «SM = 2MC».', 'Cho «M» thuộc cạnh «SC» thoả «SM = 2MC».',
      'Gọi «M» là điểm nằm trên cạnh «SC» và «SM = 2MC».'] },
    { id: 'kg-diem-chia-ti-so-2', nhom: 'Điểm chia đoạn theo tỉ số', ctx: 'chop4', kiem: ['ratio M A S 0.6667'], ve: 'M = chia(A, S, 0.667)', cau: [
      'Gọi «M» là điểm trên cạnh «SA» sao cho «MA = 2MS».', 'Lấy điểm «M» thuộc cạnh «SA» sao cho «MA = 2MS».',
      'Trên cạnh «SA» lấy điểm «M» sao cho «AM = 2MS».'] },
    { id: 'kg-diem-chia-day', nhom: 'Điểm chia đoạn theo tỉ số', ctx: 'chop4', kiem: ['ratio N A D 0.6667'], ve: 'N = chia(A, D, 0.667)', cau: [
      'Gọi «N» là điểm trên cạnh «AD» sao cho «AN = 2ND».', 'Lấy «N» thuộc đoạn «AD» sao cho «AN = 2ND».', 'Trên cạnh «AD» lấy điểm «N» sao cho «AN = 2ND».'] },
    { id: 'kg-ba-diem-chia', nhom: 'Điểm chia đoạn theo tỉ số', ctx: 'chop3', kiem: ['ratio M S A 0.6667', 'ratio N S B 0.6667', 'ratio P S C 0.6667'], ve: 'M, N, P = chia(S, ·, 0.667)', cau: [
      'Trên các cạnh «SA, SB, SC» lần lượt lấy các điểm «M, N, P» sao cho «SM = 2MA, SN = 2NB, SP = 2PC».',
      'Trên các cạnh «SA», «SB», «SC» lần lượt lấy các điểm «M», «N», «P» sao cho «SM = 2MA», «SN = 2NB», «SP = 2PC».',
      'Lấy các điểm «M, N, P» lần lượt thuộc các cạnh «SA, SB, SC» sao cho «SM = 2MA, SN = 2NB, SP = 2PC».'] },
    { id: 'kg-diem-tuy-y', nhom: 'Điểm thuộc cạnh (vị trí tuỳ ý)', ctx: 'chop4', kiem: ['in M S C'], ve: 'M = chia(S, C, 0.4)', cau: [
      'Gọi «M» là điểm thuộc cạnh «SC» («M ≠ S, C»).', 'Lấy điểm «M» bất kì trên cạnh «SC».', 'Gọi «M» là một điểm di động trên cạnh «SC».',
      'Gọi «M» là điểm tuỳ ý trên cạnh «SC».', 'Trên cạnh «SC» lấy điểm «M» (khác «S» và «C»).', 'Cho «M» là điểm thuộc đoạn «SC».',
      'Điểm «M» thuộc cạnh «SC».'] },
    { id: 'kg-giao-diem-cheo', nhom: 'Giao điểm hai đường thẳng', ctx: 'chop4', kiem: ['inter O A C B D'], ve: 'O = giao(A, C, B, D)', cau: [
      'Gọi «O» là giao điểm của «AC» và «BD».', 'Gọi «O» là giao điểm hai đường chéo «AC» và «BD».', 'Gọi «O» là tâm của đáy «ABCD».',
      '«O» là giao điểm của «AC» với «BD».', 'Gọi «O = AC ∩ BD».', 'Gọi «O» là tâm của hình bình hành «ABCD».', 'Gọi «O» là giao điểm của hai đường thẳng «AC» và «BD».',
      'Gọi «O» là giao của «AC» và «BD».', 'Đường chéo «AC» cắt «BD» tại «O».', 'Hai đường chéo «AC» và «BD» cắt nhau tại «O».'] },
    { id: 'kg-giao-diem-SO', nhom: 'Giao điểm hai đường thẳng', ctx: 'chop4', nen: ['Gọi «M» là trung điểm của «SC».', 'Gọi «O» là giao điểm của «AC» và «BD».'], kiem: ['inter I A M S O'], ve: 'I = giao(A, M, S, O)', cau: [
      'Gọi «I» là giao điểm của «AM» và «SO».', 'Gọi «I = AM ∩ SO».', '«AM» cắt «SO» tại «I».', 'Đường thẳng «AM» cắt đường thẳng «SO» tại «I».'] },
    { id: 'kg-giao-mat-phang', nhom: 'Giao điểm đường thẳng và mặt phẳng', ctx: 'chop4', nen: ['Gọi «M» là trung điểm của «SC».'], kiem: ['interPl I A M SBD'], ve: 'I = giao(A, M, Q1)', cau: [
      'Gọi «I» là giao điểm của «AM» và mặt phẳng «(SBD)».', 'Gọi «I» là giao điểm của đường thẳng «AM» với «(SBD)».', 'Gọi «I = AM ∩ (SBD)».',
      '«AM» cắt mặt phẳng «(SBD)» tại «I».', 'Đường thẳng «AM» cắt mặt phẳng «(SBD)» tại điểm «I».'] },
    { id: 'kg-trong-tam', nhom: 'Trọng tâm', ctx: 'chop4', kiem: ['centroid G S A B'], ve: 'G = trongtam(S, A, B)', cau: [
      'Gọi «G» là trọng tâm tam giác «SAB».', 'Gọi «G» là trọng tâm của tam giác «SAB».', '«G» là trọng tâm «ΔSAB».', 'Cho «G» là trọng tâm của «ΔSAB».',
      'Gọi «G» là trọng tâm của mặt bên «SAB».', 'Điểm «G» là trọng tâm tam giác «SAB».'] },
    { id: 'kg-chan-duong-cao', nhom: 'Hình chiếu, đường vuông góc', ctx: 'chop4', kiem: ['foot H A S B'], ve: 'H = chan(A, S, B)', cau: [
      'Kẻ «AH» vuông góc với «SB» tại «H».', 'Kẻ «AH ⊥ SB» («H ∈ SB»).', 'Gọi «H» là hình chiếu vuông góc của «A» lên «SB».',
      'Từ «A» kẻ «AH» vuông góc với «SB» («H» thuộc «SB»).', 'Gọi «H» là chân đường vuông góc hạ từ «A» xuống «SB».',
      'Kẻ «AH ⊥ SB» tại «H».', 'Gọi «H» là hình chiếu của «A» trên đường thẳng «SB».', 'Dựng «AH ⊥ SB» với «H ∈ SB».'] },
    { id: 'kg-sa-vuong-day', nhom: 'Cạnh bên vuông góc đáy', ctx: 'chop4', kiem: ['perpPl S A ABCD'], ve: 'chop S ABCD (SA ⊥ đáy)', cau: [
      'Cạnh bên «SA» vuông góc với mặt phẳng đáy.', '«SA ⊥ (ABCD)».', 'Biết «SA» vuông góc với đáy.', '«SA» vuông góc với mặt phẳng «(ABCD)» và «SA = a√3».',
      'Hình chiếu vuông góc của «S» trên mặt phẳng «(ABCD)» là «A».', 'Cho «SA ⊥ (ABCD)», «SA = 2a».', 'Cạnh «SA» vuông góc với mặt đáy «(ABCD)».',
      'Biết «SA ⊥ (ABCD)» và «SA = a».', 'Đường thẳng «SA» vuông góc với mặt phẳng «(ABCD)».'] },
    { id: 'kg-chop-deu', nhom: 'Chóp đều', ctx: 'trong_kg', kiem: ['above S ABCD'], ve: 'chop S ABCD (đỉnh trên tâm đáy)', cau: [
      'Cho hình chóp đều «S.ABCD» có đáy là hình vuông cạnh «a».', 'Cho hình chóp tứ giác đều «S.ABCD» có cạnh đáy bằng «2a».',
      'Cho khối chóp tứ giác đều «S.ABCD».', 'Hình chóp «S.ABCD» có đáy «ABCD» là hình vuông, các cạnh bên bằng nhau, tâm đáy là «O».'] },
    { id: 'kg-tu-dien-trung-diem', nhom: 'Trung điểm', ctx: 'tudien', kiem: ['mid M A B', 'mid N C D'], ve: 'M = trungdiem(A, B) ; N = trungdiem(C, D)', cau: [
      'Gọi «M, N» lần lượt là trung điểm của «AB, CD».', 'Gọi «M» là trung điểm «AB», «N» là trung điểm «CD».',
      'Gọi «M» và «N» lần lượt là trung điểm các cạnh «AB» và «CD».'] },
    { id: 'kg-tu-dien-trong-tam', nhom: 'Trọng tâm', ctx: 'tudien', kiem: ['centroid G B C D'], ve: 'G = trongtam(B, C, D)', cau: [
      'Gọi «G» là trọng tâm tam giác «BCD».', 'Gọi «G» là trọng tâm của tam giác «BCD».', '«G» là trọng tâm của mặt «BCD».'] },
    { id: 'kg-lang-tru-trung-diem', nhom: 'Trung điểm', ctx: 'langtru', kiem: ['mid M A\' B\''], ve: 'M = trungdiem(A\', B\')', cau: [
      'Gọi «M» là trung điểm của «A\'B\'».', 'Gọi «M» là trung điểm cạnh «A\'B\'».', 'Gọi «M» là trung điểm «A\'B\'».'] },
    { id: 'kg-lang-tru-giao', nhom: 'Giao điểm hai đường thẳng', ctx: 'langtru', kiem: ['inter I A B\' A\' B'], ve: 'I = giao(A, B\', A\', B)', cau: [
      'Gọi «I» là giao điểm của «AB\'» và «A\'B».', 'Gọi «I = AB\' ∩ A\'B».', 'Gọi «I» là tâm của mặt bên «ABB\'A\'».'] },
    { id: 'kg-doi-xung', nhom: 'Điểm đối xứng, tia đối', ctx: 'chop4', kiem: ['mid B A E'], ve: 'E = đối xứng của A qua B', cau: [
      'Gọi «E» là điểm đối xứng của «A» qua «B».', 'Lấy «E» đối xứng với «A» qua «B».', 'Trên tia đối của tia «BA» lấy điểm «E» sao cho «BE = BA».',
      'Gọi «E» là điểm sao cho «B» là trung điểm của «AE».'] },
    { id: 'kg-song-song-qua-diem', nhom: 'Đường thẳng qua một điểm song song', ctx: 'chop4', nen: ['Gọi «M» là trung điểm của «SA».'], kiem: ['par M N A B', 'on N S B'], ve: 'N: MN ∥ AB, N ∈ SB', cau: [
      'Qua «M» kẻ đường thẳng song song với «AB» cắt «SB» tại «N».', 'Qua «M» kẻ «MN ∥ AB» («N ∈ SB»).',
      'Từ «M» kẻ đường thẳng song song với «AB», cắt «SB» tại «N».', 'Trong mặt phẳng «(SAB)», qua «M» kẻ «MN» song song với «AB» («N» thuộc «SB»).'] },

    // ================= HÌNH PHẲNG =================
    { id: 'ph-trung-diem', nhom: 'Trung điểm', ctx: 'tamgiac', kiem: ['mid M B C'], ve: 'M = trungdiem(B, C)', cau: [
      'Gọi «M» là trung điểm của «BC».', 'Gọi «M» là trung điểm cạnh «BC».', 'Gọi «M» là trung điểm «BC».', 'Lấy «M» là trung điểm của đoạn thẳng «BC».',
      'Cho «M» là trung điểm của «BC».', 'Điểm «M» là trung điểm của cạnh «BC».', 'Gọi «M» là trung điểm của cạnh «BC» của tam giác.'] },
    { id: 'ph-hai-trung-diem', nhom: 'Trung điểm', ctx: 'tamgiac', kiem: ['mid M A B', 'mid N A C'], ve: 'M = trungdiem(A, B) ; N = trungdiem(A, C)', cau: [
      'Gọi «M, N» lần lượt là trung điểm của «AB, AC».', 'Gọi «M» và «N» lần lượt là trung điểm của các cạnh «AB» và «AC».',
      'Gọi «M» là trung điểm của «AB», «N» là trung điểm của «AC».', 'Cho «M, N» lần lượt là trung điểm các cạnh «AB, AC».'] },
    { id: 'ph-chan-duong-cao', nhom: 'Đường cao, hình chiếu', ctx: 'tamgiac', kiem: ['foot H A B C'], ve: 'H = chan(A, B, C)', cau: [
      'Kẻ đường cao «AH» («H ∈ BC»).', 'Gọi «AH» là đường cao của tam giác «ABC».', 'Từ «A» kẻ «AH ⊥ BC» tại «H».', 'Kẻ «AH» vuông góc với «BC» («H» thuộc «BC»).',
      'Vẽ đường cao «AH» của tam giác «ABC».', 'Gọi «H» là chân đường cao hạ từ «A».', 'Gọi «H» là hình chiếu vuông góc của «A» trên «BC».',
      'Kẻ «AH ⊥ BC» tại «H».', 'Đường cao «AH» của tam giác «ABC».', 'Kẻ đường cao «AH» của «ΔABC» («H» nằm trên «BC»).'] },
    { id: 'ph-trung-tuyen', nhom: 'Trung tuyến', ctx: 'tamgiac', kiem: ['mid M B C'], ve: 'M = trungdiem(B, C) ; doan AM', cau: [
      'Kẻ trung tuyến «AM».', 'Gọi «AM» là đường trung tuyến của tam giác «ABC».', 'Gọi «M» là trung điểm của «BC», nối «AM».', 'Vẽ trung tuyến «AM» của tam giác «ABC».',
      'Trung tuyến «AM» của tam giác «ABC» («M ∈ BC»).'] },
    { id: 'ph-phan-giac', nhom: 'Phân giác', ctx: 'tamgiac', kiem: ['bis M A B C'], ve: 'M = phân giác từ A cắt BC', cau: [
      'Kẻ tia phân giác «AM» của góc «BAC» («M ∈ BC»).', 'Gọi «AM» là đường phân giác trong của tam giác «ABC».', 'Tia phân giác của góc «A» cắt «BC» tại «M».',
      'Kẻ phân giác «AM» của «ΔABC» («M» thuộc «BC»).', 'Tia phân giác góc «BAC» cắt cạnh «BC» tại «M».', 'Gọi «M» là chân đường phân giác kẻ từ «A».'] },
    { id: 'ph-diem-chia', nhom: 'Điểm chia đoạn theo tỉ số', ctx: 'tamgiac', kiem: ['ratio D B C 0.6667'], ve: 'D = chia(B, C, 0.667)', cau: [
      'Lấy điểm «D» thuộc cạnh «BC» sao cho «BD = 2DC».', 'Trên cạnh «BC» lấy điểm «D» sao cho «BD = 2DC».', 'Gọi «D» là điểm trên cạnh «BC» sao cho «BD = 2DC».',
      'Gọi «D» là điểm thuộc đoạn «BC» sao cho «BD = 2/3 BC».', 'Điểm «D» nằm trên cạnh «BC» sao cho «DC = BD/2».', 'Lấy «D» trên «BC» sao cho «BD/BC = 2/3».',
      'Gọi «D» là điểm trên cạnh «BC» sao cho «BD : DC = 2 : 1».', 'Lấy điểm «D» trên cạnh «BC» sao cho «→BD = 2→DC».'] },
    { id: 'ph-diem-tuy-y', nhom: 'Điểm thuộc cạnh (vị trí tuỳ ý)', ctx: 'tamgiac', kiem: ['in D B C'], ve: 'D = chia(B, C, 0.4)', cau: [
      'Lấy điểm «D» bất kì trên cạnh «BC».', 'Gọi «D» là điểm thuộc cạnh «BC» («D ≠ B, C»).', 'Trên cạnh «BC» lấy điểm «D» («D» khác «B» và «C»).',
      'Gọi «D» là một điểm nằm giữa «B» và «C».', 'Điểm «D» nằm giữa hai điểm «B» và «C».', 'Cho «D» là điểm trên đoạn «BC».'] },
    { id: 'ph-song-song', nhom: 'Đường thẳng qua một điểm song song', ctx: 'tamgiac', nen: ['Gọi «M» là trung điểm của «AB».'], kiem: ['par M N B C', 'on N A C'], ve: 'N: MN ∥ BC, N ∈ AC', cau: [
      'Qua «M» kẻ đường thẳng song song với «BC» cắt «AC» tại «N».', 'Từ «M» kẻ «MN ∥ BC» («N ∈ AC»).', 'Qua «M» kẻ «MN» song song với «BC» («N» thuộc «AC»).',
      'Kẻ «MN» song song với «BC» với «N» thuộc cạnh «AC».', 'Qua «M» vẽ đường thẳng song song «BC», cắt cạnh «AC» tại «N».'] },
    { id: 'ph-giao-diem', nhom: 'Giao điểm hai đường thẳng', ctx: 'tamgiac', nen: ['Gọi «M» là trung điểm của «AB».', 'Gọi «N» là trung điểm của «AC».'], kiem: ['inter I B N C M'], ve: 'I = giao(B, N, C, M)', cau: [
      'Gọi «I» là giao điểm của «BN» và «CM».', 'Gọi «I = BN ∩ CM».', '«BN» cắt «CM» tại «I».', 'Hai đường thẳng «BN» và «CM» cắt nhau tại «I».', 'Gọi «I» là giao của «BN» và «CM».'] },
    { id: 'ph-trong-tam', nhom: 'Trọng tâm, trực tâm, tâm đường tròn', ctx: 'tamgiac', kiem: ['centroid G A B C'], ve: 'G = trongtam(A, B, C)', cau: [
      'Gọi «G» là trọng tâm tam giác «ABC».', 'Gọi «G» là trọng tâm của «ΔABC».', 'Cho «G» là trọng tâm tam giác «ABC».', '«G» là trọng tâm của tam giác «ABC».'] },
    { id: 'ph-truc-tam', nhom: 'Trọng tâm, trực tâm, tâm đường tròn', ctx: 'tamgiac', kiem: ['ortho H A B C'], ve: 'H = trực tâm', cau: [
      'Gọi «H» là trực tâm tam giác «ABC».', 'Gọi «H» là trực tâm của «ΔABC».', 'Cho «H» là trực tâm của tam giác «ABC».'] },
    { id: 'ph-tam-ngoai-tiep', nhom: 'Trọng tâm, trực tâm, tâm đường tròn', ctx: 'tamgiac', kiem: ['circ O A B C'], ve: 'O = tâm ngoại tiếp', cau: [
      'Gọi «O» là tâm đường tròn ngoại tiếp tam giác «ABC».', 'Gọi «O» là tâm đường tròn ngoại tiếp «ΔABC».', 'Gọi «(O)» là đường tròn ngoại tiếp tam giác «ABC».'] },
    { id: 'ph-noi-tiep', nhom: 'Trọng tâm, trực tâm, tâm đường tròn', ctx: 'trong', kiem: ['circ O A B C'], ve: 'đường tròn ngoại tiếp tam giác', cau: [
      'Cho tam giác «ABC» nội tiếp đường tròn «(O)».', 'Cho tam giác «ABC» nội tiếp đường tròn tâm «O».', 'Cho đường tròn «(O)» ngoại tiếp tam giác «ABC».', 'Tam giác «ABC» nội tiếp đường tròn «(O; R)».'] },
    { id: 'ph-hinh-chieu-hai', nhom: 'Đường cao, hình chiếu', ctx: 'tamgiac', nen: ['Gọi «M» là điểm bất kì trên cạnh «BC».'], kiem: ['foot H M A B', 'foot K M A C'], ve: 'H = chan(M, A, B) ; K = chan(M, A, C)', cau: [
      'Gọi «H, K» lần lượt là hình chiếu của «M» trên «AB, AC».', 'Kẻ «MH ⊥ AB» tại «H», «MK ⊥ AC» tại «K».', 'Gọi «H» và «K» lần lượt là hình chiếu vuông góc của «M» lên «AB» và «AC».'] },
    { id: 'ph-doi-xung', nhom: 'Điểm đối xứng, tia đối', ctx: 'tamgiac', nen: ['Gọi «M» là trung điểm của «BC».'], kiem: ['mid M A D'], ve: 'D = đối xứng của A qua M', cau: [
      'Gọi «D» là điểm đối xứng của «A» qua «M».', 'Lấy «D» đối xứng với «A» qua «M».', 'Trên tia đối của tia «MA» lấy điểm «D» sao cho «MD = MA».', 'Kéo dài «AM» một đoạn «MD = MA».'] },
    { id: 'ph-tia-doi', nhom: 'Điểm đối xứng, tia đối', ctx: 'tamgiac', kiem: ['mid B A D'], ve: 'D: B là trung điểm AD', cau: [
      'Trên tia đối của tia «BA» lấy điểm «D» sao cho «BD = BA».', 'Lấy «D» thuộc tia đối của tia «BA» sao cho «BD = BA».', 'Kéo dài «AB» về phía «B» một đoạn «BD = AB».'] },
    { id: 'ph-vuong', nhom: 'Dạng tam giác đặc biệt', ctx: 'trong', kiem: ['perp A B A C'], ve: 'tam giác vuông tại A', cau: [
      'Cho tam giác «ABC» vuông tại «A».', 'Cho «ΔABC» vuông tại «A».', 'Cho tam giác «ABC» có «\\widehat{A} = 90°».', 'Tam giác «ABC» vuông ở «A».',
      'Cho tam giác «ABC» có góc «A» bằng «90°».', 'Cho tam giác vuông «ABC» ( «\\widehat{A} = 90°» ).', 'Cho tam giác «ABC» có «AB ⊥ AC».',
      'Cho tam giác «ABC» vuông tại «A» có «AB = 3 cm», «AC = 4 cm».', 'Cho «ΔABC» có «\\widehat{BAC} = 90°».'] },
    { id: 'ph-can', nhom: 'Dạng tam giác đặc biệt', ctx: 'trong', kiem: ['eqlen A B A C'], ve: 'tam giác cân tại A', cau: [
      'Cho tam giác «ABC» cân tại «A».', 'Cho «ΔABC» cân ở «A».', 'Cho tam giác «ABC» có «AB = AC».', 'Cho tam giác cân «ABC» (cân tại «A»).', 'Cho tam giác «ABC» cân tại «A» có «AB = AC = 5 cm».'] },
    { id: 'ph-vuong-can', nhom: 'Dạng tam giác đặc biệt', ctx: 'trong', kiem: ['perp A B A C', 'eqlen A B A C'], ve: 'tam giác vuông cân tại A', cau: [
      'Cho tam giác «ABC» vuông cân tại «A».', 'Cho «ΔABC» vuông cân tại «A».', 'Cho tam giác «ABC» vuông tại «A» và «AB = AC».'] },
    { id: 'ph-deu', nhom: 'Dạng tam giác đặc biệt', ctx: 'trong', kiem: ['eqlen A B B C', 'eqlen B C C A'], ve: 'tam giác đều', cau: [
      'Cho tam giác đều «ABC» cạnh «a».', 'Cho «ΔABC» đều cạnh «a».', 'Cho tam giác «ABC» đều có cạnh bằng «6 cm».', 'Cho tam giác «ABC» có «AB = BC = CA = a».'] },
    { id: 'ph-goc-60', nhom: 'Dạng tam giác đặc biệt', ctx: 'trong', kiem: ['ang A B C 60'], ve: 'góc B = 60°', cau: [
      'Cho tam giác «ABC» có «\\widehat{B} = 60°».', 'Cho tam giác «ABC» có góc «B» bằng «60°».', 'Cho «ΔABC» có «\\widehat{ABC} = 60°».', 'Cho tam giác «ABC» có «\\widehat{ABC} = 60°» và «AB = 5 cm».'] },
    { id: 'ph-hbh', nhom: 'Tứ giác đặc biệt', ctx: 'trong', kiem: ['par A B D C', 'par A D B C'], ve: 'hình bình hành ABCD', cau: [
      'Cho hình bình hành «ABCD».', 'Cho hình bình hành «ABCD» có «AB = 6 cm», «AD = 4 cm».', 'Cho tứ giác «ABCD» là hình bình hành.', 'Cho hình bình hành «ABCD» tâm «O».',
      'Cho tứ giác «ABCD» có «AB ∥ CD» và «AD ∥ BC».'] },
    { id: 'ph-hcn', nhom: 'Tứ giác đặc biệt', ctx: 'trong', kiem: ['perp A B A D', 'par A B D C', 'par A D B C'], ve: 'hình chữ nhật ABCD', cau: [
      'Cho hình chữ nhật «ABCD» có «AB = 8 cm», «BC = 6 cm».', 'Cho hình chữ nhật «ABCD».', 'Cho tứ giác «ABCD» là hình chữ nhật.', 'Cho hình chữ nhật «ABCD» có «AB = 2a», «AD = a».'] },
    { id: 'ph-hv', nhom: 'Tứ giác đặc biệt', ctx: 'trong', kiem: ['perp A B A D', 'eqlen A B A D', 'par A B D C'], ve: 'hình vuông ABCD', cau: [
      'Cho hình vuông «ABCD» cạnh «a».', 'Cho hình vuông «ABCD» có cạnh bằng «4 cm».', 'Cho tứ giác «ABCD» là hình vuông cạnh «a».'] },
    { id: 'ph-thang', nhom: 'Tứ giác đặc biệt', ctx: 'trong', kiem: ['par A B D C'], ve: 'hình thang ABCD (AB ∥ CD)', cau: [
      'Cho hình thang «ABCD» («AB ∥ CD»).', 'Cho hình thang «ABCD» có hai đáy «AB» và «CD».', 'Cho hình thang «ABCD» có «AB // CD».', 'Cho hình thang «ABCD» với đáy lớn «AB», đáy nhỏ «CD».'] },
    { id: 'ph-thang-vuong', nhom: 'Tứ giác đặc biệt', ctx: 'trong', kiem: ['par A B D C', 'perp A B A D'], ve: 'hình thang vuông tại A, D', cau: [
      'Cho hình thang vuông «ABCD» vuông tại «A» và «D».', 'Cho hình thang «ABCD» («AB ∥ CD») vuông tại «A» và «D».', 'Cho hình thang «ABCD» vuông tại «A» và «D» có «AB = 2a», «CD = a».'] },
    { id: 'ph-duong-kinh', nhom: 'Đường tròn', ctx: 'trong', kiem: ['mid O A B'], ve: 'đường tròn đường kính AB', cau: [
      'Cho đường tròn «(O)» đường kính «AB».', 'Cho đường tròn tâm «O» đường kính «AB».', 'Cho nửa đường tròn tâm «O» đường kính «AB».', 'Cho đường tròn «(O; R)» có đường kính «AB».'] },
    { id: 'ph-diem-tren-tron', nhom: 'Đường tròn', ctx: 'trong', kiem: ['mid O A B', 'circ O A B C'], ve: 'C thuộc đường tròn', cau: [
      'Cho đường tròn «(O)» đường kính «AB». Gọi «C» là điểm thuộc đường tròn «(O)».', 'Cho đường tròn «(O)» đường kính «AB». Lấy điểm «C» trên đường tròn («C ≠ A, B»).',
      'Cho nửa đường tròn tâm «O» đường kính «AB». Lấy điểm «C» thuộc nửa đường tròn đó.'] },
    { id: 'ph-tiep-tuyen', nhom: 'Đường tròn', ctx: 'trong', kiem: ['perp O A A D', 'on D B C'], ve: 'tiếp tuyến tại A cắt BC tại D', cau: [
      'Cho tam giác «ABC» nội tiếp đường tròn «(O)». Tiếp tuyến tại «A» của «(O)» cắt «BC» tại «D».',
      'Cho tam giác «ABC» nội tiếp đường tròn «(O)». Tiếp tuyến của «(O)» tại «A» cắt đường thẳng «BC» tại «D».'] },
    { id: 'ph-goc-xoy', nhom: 'Góc, tia', ctx: 'trong', kiem: ['eqlen O A O B'], ve: 'OA = OB', cau: [
      'Cho góc «xOy» khác góc bẹt. Trên «Ox» lấy điểm «A», trên «Oy» lấy điểm «B» sao cho «OA = OB».',
      'Cho góc «xOy». Lấy «A» thuộc tia «Ox», «B» thuộc tia «Oy» sao cho «OA = OB».'] },

    // ===== Bổ sung từ bộ 50 bài Toán 7 (tam giác bằng nhau): dựng tam giác về một phía, hai đoạn chung trung điểm, đường đồng quy =====
    { id: 'ph-tam-giac-deu-ngoai', nhom: 'Dựng tam giác đều, vuông cân về một phía', ctx: 'tamgiac', kiem: ["eqlen A B A M","eqlen A B B M","opp M A B C"], ve: 'M = quay(B, A, 60) về phía ngoài', cau: [
      'Trên nửa mặt phẳng bờ «AB» không chứa «C», dựng tam giác đều «ABM».', 'Về phía ngoài tam giác «ABC», dựng tam giác đều «ABM».', 'Vẽ tam giác đều «ABM» (M và C nằm khác phía đối với đường thẳng «AB»).', 'Trên nửa mặt phẳng bờ «AB» không chứa điểm «C», vẽ tam giác «ABM» đều.', 'Dựng ra phía ngoài tam giác đều «ABM» có cạnh «AB».'] },
    { id: 'ph-hai-tam-giac-deu', nhom: 'Dựng tam giác đều, vuông cân về một phía', ctx: 'tamgiac', kiem: ["eqlen A B B M","eqlen A C C N","opp M A B C","opp N A C B"], ve: 'M, N = tam giác đều dựng ngoài AB, AC', cau: [
      'Trên các nửa mặt phẳng bờ «AB» không chứa «C» và bờ «AC» không chứa «B», lần lượt dựng các tam giác đều «ABM» và «ACN».', 'Về phía ngoài tam giác «ABC», dựng các tam giác đều «ABM» và «ACN».', 'Dựng ra phía ngoài hai tam giác đều «ABM» và «ACN».'] },
    { id: 'ph-hai-tam-giac-deu-tren-bc', nhom: 'Dựng tam giác đều, vuông cân về một phía', ctx: 'tamgiac', kiem: ["eqlen B M B E","eqlen B M M E","eqlen C M C N","eqlen C M M N","same E B C A","same N B C A"], ve: 'hai tam giác đều BME, CMN cùng phía với A', cau: [
      'Lấy điểm «M» trên cạnh «BC» («M ≠ B, C»). Trên nửa mặt phẳng bờ «BC» chứa «A», vẽ các tam giác đều «BME» và «CMN».', 'Lấy điểm «M» nằm trên cạnh «BC». Trên nửa mặt phẳng bờ «BC» chứa «A», dựng các tam giác đều «BME» và «CMN».'] },
    { id: 'ph-vuong-can-ngoai', nhom: 'Dựng tam giác đều, vuông cân về một phía', ctx: 'tamgiac', kiem: ["eqlen A B A M","perp A B A M","opp M A B C"], ve: 'M = quay(B, A, 90) về phía ngoài', cau: [
      'Trên nửa mặt phẳng bờ «AB» không chứa «C», vẽ tam giác «ABM» vuông cân tại «A».', 'Trên nửa mặt phẳng bờ «AB» không chứa «C», vẽ tam giác «ABM» vuông cân tại «A» («AM = AB», «\widehat{MAB} = 90°»).', 'Về phía ngoài tam giác «ABC», dựng tam giác «ABM» vuông cân tại «A».'] },
    { id: 'ph-hai-vuong-can', nhom: 'Dựng tam giác đều, vuông cân về một phía', ctx: 'tamgiac', kiem: ["eqlen A B A M","perp A B A M","eqlen A C A N","perp A C A N","opp M A B C","opp N A C B"], ve: 'M, N = tam giác vuông cân dựng ngoài AB, AC', cau: [
      'Trên nửa mặt phẳng bờ «AB» không chứa «C», vẽ tam giác «ABM» vuông cân tại «A»; trên nửa mặt phẳng bờ «AC» không chứa «B», vẽ tam giác «ACN» vuông cân tại «A».', 'Về phía ngoài tam giác «ABC», dựng các tam giác «ABM» và «ACN» vuông cân tại «A».'] },
    { id: 'ph-hai-doan-chung-trung-diem', nhom: 'Hai đoạn thẳng chung trung điểm', ctx: 'trong', kiem: ["mid O A B","mid O M N"], ve: 'O trung điểm cả AB và MN', cau: [
      'Cho hai đoạn thẳng «AB» và «MN» cắt nhau tại trung điểm «O» của mỗi đoạn.', 'Cho hai đoạn thẳng «AB» và «MN» có chung trung điểm «O».', 'Cho hai đoạn thẳng «AB» và «MN» cắt nhau tại «O». Biết «O» là trung điểm của «AB» và «MN».', 'Cho «O» là trung điểm của hai đoạn thẳng «AB» và «MN».'] },
    { id: 'ph-hai-duong-cao-cat-nhau', nhom: 'Đường cao, hình chiếu', ctx: 'tamgiac', kiem: ["foot M B A C","foot N C A B","ortho H A B C"], ve: 'hai đường cao BM, CN cắt nhau tại H', cau: [
      'Kẻ các đường cao «BM ⊥ AC» («M ∈ AC») và «CN ⊥ AB» («N ∈ AB») cắt nhau tại «H».', 'Các đường cao «BM» và «CN» của tam giác «ABC» cắt nhau tại «H».', 'Kẻ «BM ⊥ AC» («M ∈ AC») và «CN ⊥ AB» («N ∈ AB»). Hai đường cao này cắt nhau tại «H».'] },
    { id: 'ph-hai-phan-giac-cat-nhau', nhom: 'Phân giác', ctx: 'tamgiac', kiem: ["inc I A B C"], ve: 'I = giao hai tia phân giác (tâm nội tiếp)', cau: [
      'Tia phân giác của góc «B» và tia phân giác của góc «C» cắt nhau tại «I».', 'Các tia phân giác của góc «B» và góc «C» cắt nhau tại «I».', 'Gọi «I» là giao điểm của hai tia phân giác góc «B» và góc «C».', 'Gọi «I» là giao điểm các tia phân giác của góc «B» và góc «C».'] },
    { id: 'ph-hai-trung-truc-cat-nhau', nhom: 'Trọng tâm, trực tâm, tâm đường tròn', ctx: 'tamgiac', kiem: ["circ O A B C"], ve: 'O = giao hai đường trung trực', cau: [
      'Đường trung trực của «AB» và đường trung trực của «AC» cắt nhau tại «O».', 'Các đường trung trực của «AB» và «AC» cắt nhau tại «O».', 'Gọi «O» là giao điểm của đường trung trực cạnh «AB» và đường trung trực cạnh «AC».'] },
    { id: 'ph-hai-tam-giac-bang-nhau', nhom: 'Hai tam giác bằng nhau', ctx: 'trong', kiem: ["eqlen A B M N","eqlen B C N P","eqlen A C M P"], ve: 'tam giác MNP là bản sao của ABC', cau: [
      'Cho tam giác «ABC» và tam giác «MNP» có «AB = MN», «BC = NP», «AC = MP».', 'Cho hai tam giác «ABC» và «MNP» có «AB = MN», «BC = NP», «CA = PM».'] },
    { id: 'ph-tia-song-song-khac-phia', nhom: 'Đường thẳng qua một điểm song song', ctx: 'tamgiac', kiem: ['par A E B C', 'eqlen A E B C', 'opp E A B C'], ve: 'E trên tia Ax ∥ BC, khác phía C đối với AB', cau: [
      'Qua «A» vẽ tia «Ax» song song với «BC» và nằm khác phía với điểm «C» đối với đường thẳng «AB». Trên tia «Ax» lấy điểm «E» sao cho «AE = BC».',
      'Qua «A» kẻ tia «Ax» song song với «BC», nằm khác phía với «C» đối với «AB». Trên tia «Ax» lấy «E» sao cho «AE = BC».'] },

    // ===== Bổ sung từ rà soát sách Hình học 9 bồi dưỡng HSG: đường tròn nội tiếp, hai đường tròn, cát tuyến, đối xứng =====
    { id: 'ph-tron-noi-tiep-tiep-xuc', nhom: 'Đường tròn nội tiếp, ngoại tiếp', ctx: 'tamgiac', kiem: ["inc I A B C","foot M I B C","foot N I C A","foot P I A B"], ve: 'I = tâm nội tiếp; M, N, P = tiếp điểm trên BC, CA, AB', cau: [
      'Đường tròn «(I)» nội tiếp tam giác «ABC», tiếp xúc với các cạnh «BC, CA, AB» lần lượt tại «M, N, P».', 'Gọi «(I)» là đường tròn nội tiếp tam giác «ABC», tiếp xúc với «BC, CA, AB» theo thứ tự tại «M, N, P».', 'Đường tròn tâm «I» nội tiếp tam giác «ABC» tiếp xúc với «BC, CA, AB» tại «M, N, P».'] },
    { id: 'ph-hai-tron-tam-ban-kinh', nhom: 'Hai đường tròn', ctx: 'tamgiac', kiem: ["eqlen B A B M","eqlen C A C M"], ve: 'M đối xứng A qua BC', cau: [
      'Vẽ đường tròn tâm «B» bán kính «BA» và đường tròn tâm «C» bán kính «CA», chúng cắt nhau tại «M» khác «A».', 'Đường tròn tâm «B» bán kính «BA» và đường tròn tâm «C» bán kính «CA» cắt nhau tại «M» khác «A».'] },
    { id: 'ph-hai-tron-duong-kinh-chung', nhom: 'Hai đường tròn', ctx: 'tamgiac', kiem: ["foot M A B C"], ve: 'M = chân đường cao hạ từ A', cau: [
      'Vẽ đường tròn đường kính «AB» và đường tròn đường kính «AC», chúng cắt nhau tại điểm thứ hai «M».', 'Đường tròn đường kính «AB» và đường tròn đường kính «AC» cắt nhau tại «M» khác «A».'] },
    { id: 'ph-ba-cat-tuyen-doi-dien', nhom: 'Giao điểm hai đường thẳng', ctx: 'tamgiac', nen: ["Lấy điểm «P» nằm trong tam giác «ABC»."], kiem: ["inter I A P B C","inter E B P C A","inter F C P A B"], ve: 'I, E, F = giao các đường AP, BP, CP với cạnh đối diện', cau: [
      'Các đường thẳng «AP, BP, CP» cắt các cạnh đối diện lần lượt tại «I, E, F».', 'Các tia «AP, BP, CP» cắt «BC, CA, AB» lần lượt tại «I, E, F».', 'Các đường thẳng «AP», «BP», «CP» cắt các cạnh «BC, CA, AB» theo thứ tự tại «I, E, F».'] },
    { id: 'ph-doi-xung-qua-trung-diem', nhom: 'Điểm đối xứng', ctx: 'tamgiac', kiem: ["par A B C M","eqlen A B C M"], ve: 'M = A + C − B', cau: [
      'Gọi «M» là điểm đối xứng với «B» qua trung điểm của «AC».', 'Lấy điểm «M» đối xứng với «B» qua trung điểm «AC».', 'Gọi «M» là điểm đối xứng của «B» qua trung điểm cạnh «AC».'] },
    { id: 'ph-hbh-them-dinh', nhom: 'Dựng hình bình hành', ctx: 'tamgiac', kiem: ["par A B M N","par B M N A"], ve: 'hình bình hành ABMN', cau: [
      'Vẽ hình bình hành «ABMN».', 'Dựng hình bình hành «ABMN».'] },
    { id: 'ph-hbh-mot-dinh', nhom: 'Dựng hình bình hành', ctx: 'tamgiac', nen: ["Gọi «M» là trung điểm của «BC»."], kiem: ["par A B M N","par B M N A"], ve: 'N = A + M − B', cau: [
      'Vẽ hình bình hành «ABMN».', 'Dựng thêm hình bình hành «ABMN».'] },
    { id: 'ph-ba-chan-duong-cao', nhom: 'Đường cao, hình chiếu', ctx: 'tamgiac', kiem: ["foot M A B C","foot N B A C","foot P C A B"], ve: 'M, N, P = chân ba đường cao', cau: [
      'Gọi «M, N, P» tương ứng là các chân đường cao của tam giác «ABC» kẻ từ «A, B, C».', 'Gọi «M, N, P» lần lượt là chân các đường cao hạ từ «A, B, C».', 'Kẻ các đường cao «AM, BN, CP» của tam giác «ABC».'] },
    { id: 'ph-chan-phan-giac-trong', nhom: 'Phân giác', ctx: 'tamgiac', kiem: ["bis M A B C"], ve: 'M = chân phân giác trong góc A', cau: [
      'Gọi «M» là chân đường phân giác trong góc «A».', 'Gọi «M» là giao điểm của phân giác góc «A» với «BC».', 'Gọi «M» là giao điểm của đường phân giác trong của góc «A» với cạnh «BC».'] },
    { id: 'ph-giao-diem-tia-canh', nhom: 'Giao điểm hai đường thẳng', ctx: 'tamgiac', nen: ["Gọi «G» là trọng tâm tam giác «ABC»."], kiem: ["inter M A G B C"], ve: 'M = giao của tia AG và cạnh BC', cau: [
      'Gọi «M» là giao điểm của tia «AG» và cạnh «BC».', 'Gọi «M» là giao điểm của đường thẳng «AG» và đoạn thẳng «BC».'] },
    { id: 'ph-trung-diem-cung', nhom: 'Đường tròn', ctx: 'tron', kiem: ["eqlen M B M C","circ O B C M"], ve: 'M = điểm chính giữa cung BC', cau: [
      'Gọi «M» là điểm chính giữa của cung nhỏ «BC».', 'Gọi «M» là trung điểm cung nhỏ «BC».', 'Gọi «M» là điểm chính giữa cung nhỏ «BC».'] },
    { id: 'ph-tiep-tuyen-ve-tu', nhom: 'Đường tròn', ctx: 'tron', kiem: ["perp O B B M","perp O C C M"], ve: 'M = giao hai tiếp tuyến tại B, C', cau: [
      'Các tiếp tuyến vẽ từ «B» và «C» của đường tròn «(O)» cắt nhau tại «M».', 'Các tiếp tuyến tại «B» và «C» của đường tròn «(O)» cắt nhau tại «M».'] },
    { id: 'ph-giao-diem-thu-hai-tron', nhom: 'Đường tròn', ctx: 'tron', nen: ["Kẻ đường cao «AH» của tam giác «ABC»."], kiem: ["on M A H","circ O A B M"], ve: 'M = giao điểm thứ hai của AH với (O)', cau: [
      'Gọi «M» là giao điểm thứ hai của «AH» với «(O)» («M» khác «A»).', 'Gọi «M» là giao điểm thứ hai của đường thẳng «AH» với đường tròn «(O)».'] },
    { id: 'ph-tron-tam-tiep-xuc-duong-thang', nhom: 'Đường tròn', ctx: 'tamgiac', kiem: ["on N B C","perp M N B C"], ve: 'đường tròn tâm M tiếp xúc BC tại N', cau: [
      'Vẽ đường tròn tâm «M» tiếp xúc với «BC» tại «N».', 'Dựng đường tròn tâm «M» tiếp xúc với đường thẳng «BC» tại «N».'] },
    { id: 'ph-vuong-goc-lay-do-dai', nhom: 'Điểm cách một điểm cho trước', ctx: 'tamgiac', nen: ["Kẻ đường cao «AH» của tam giác «ABC»."], kiem: ["perp H M B C","eqlen H M B C"], ve: 'M trên đường vuông góc với BC tại H, HM = BC', cau: [
      'Trên đường thẳng qua «H» vuông góc với «BC», lấy điểm «M» sao cho «HM = BC».', 'Trên đường thẳng qua «H» và vuông góc với «BC» lấy điểm «M» sao cho «HM = BC».'] },
    { id: 'ph-tron-cat-hai-canh', nhom: 'Đường tròn', ctx: 'tamgiac', kiem: ["on M A B","on N A C","ang B M C 90","ang B N C 90"], ve: 'đường tròn đường kính BC cắt AB, AC', cau: [
      'Đường tròn đường kính «BC» cắt «AB, AC» lần lượt tại «M, N».', 'Đường tròn đường kính «BC» cắt các cạnh «AB» và «AC» lần lượt tại «M» và «N».'] },
    { id: 'ph-phan-giac-cat-tron', nhom: 'Đường tròn', ctx: 'tron', kiem: ["eqlen M B M C","circ O A B M"], ve: 'tia phân giác góc A cắt (O) tại M', cau: [
      'Tia phân giác của góc «BAC» cắt đường tròn «(O)» tại «M» («M» khác «A»).', 'Phân giác của góc «BAC» cắt «(O)» tại điểm thứ hai «M».'] },
    { id: 'ph-song-song-cat-tron', nhom: 'Đường tròn', ctx: 'tron', kiem: ["par A M B C","circ O A B M"], ve: 'qua A kẻ đường thẳng ∥ BC cắt (O) tại M', cau: [
      'Qua «A» kẻ đường thẳng song song với «BC» cắt đường tròn «(O)» tại «M» («M» khác «A»).', 'Qua «A» vẽ đường thẳng song song với «BC», cắt «(O)» tại điểm thứ hai «M».'] },

    // ===== Bổ sung theo từ điển ánh xạ: phân giác ngoài, điểm trên đường thẳng ngoài đoạn, trung trực cắt cạnh =====
    { id: 'ph-phan-giac-ngoai', nhom: 'Phân giác', ctx: 'tamgiac', nen: ['Gọi «I» là chân đường phân giác trong góc «A».'], kiem: ['perp A M A I', 'on M B C'], ve: 'M = giao(A, Z, B, C), AZ ⊥ phân giác trong', cau: [
      'Kẻ tia phân giác ngoài tại đỉnh «A» cắt đường thẳng «BC» tại «M».', 'Phân giác ngoài của góc «A» cắt «BC» tại «M».', 'Đường phân giác ngoài tại «A» của tam giác «ABC» cắt đường thẳng «BC» tại «M».'] },
    { id: 'ph-nam-giua-keo-dai', nhom: 'Điểm thuộc cạnh (vị trí tuỳ ý)', ctx: 'tamgiac', kiem: ['on E B C', 'in C B E'], ve: 'E = chia(B, C, 1.6) (E ở phần kéo dài về phía C)', cau: [
      'Ba điểm «B, C, E» thẳng hàng sao cho «C» nằm giữa «B» và «E».', 'Lấy điểm «E» sao cho «B, C, E» thẳng hàng và «C» nằm giữa «B» và «E».'] },
    { id: 'ph-trung-truc-cat-canh', nhom: 'Giao điểm hai đường thẳng', ctx: 'tamgiac', kiem: ['eqlen M B M C', 'on M A C'], ve: 'M = giao(trung trực BC, AC)', cau: [
      'Đường trung trực của đoạn thẳng «BC» cắt «AC» tại «M».', 'Đường trung trực của «BC» cắt cạnh «AC» tại «M».'] },

    // ===== Bổ sung theo bộ từ điển mở rộng (nhiều cách diễn đạt tương đương) =====
    { id: 'ph-chia-doi', nhom: 'Trung điểm', ctx: 'tamgiac', kiem: ['mid M B C'], ve: 'M = trungdiem(B, C)', cau: [
      'Lấy điểm «M» chia đôi đoạn thẳng «BC».', '«M» chia đôi «BC».', 'Điểm «M» chia đôi cạnh «BC».'] },
    { id: 'ph-doi-xung-qua-tam', nhom: 'Điểm đối xứng, tia đối', ctx: 'tamgiac', nen: ['Gọi «M» là trung điểm của «BC».'], kiem: ['mid M A D'], ve: 'D = doixung(A, M)', cau: [
      'Gọi «D» là điểm đối xứng của «A» qua tâm «M».', 'Lấy «D» là điểm đối xứng với «A» qua điểm «M».', '«D» và «A» đối xứng nhau qua điểm «M».'] },
    { id: 'ph-giao-ba-trung-truc', nhom: 'Trọng tâm, trực tâm, tâm đường tròn', ctx: 'tamgiac', kiem: ['circ M A B C'], ve: 'M = tamngoai(A, B, C)', cau: [
      'Gọi «M» là giao điểm ba đường trung trực của tam giác.', '«M» là giao điểm của ba đường trung trực của tam giác «ABC».'] },
    { id: 'ph-giao-ba-phan-giac', nhom: 'Trọng tâm, trực tâm, tâm đường tròn', ctx: 'tamgiac', kiem: ['inc M A B C'], ve: 'M = tamnoi(A, B, C)', cau: [
      'Gọi «M» là giao điểm ba đường phân giác của tam giác.', 'Gọi «M» là giao điểm của ba đường phân giác trong của tam giác «ABC».'] },
    { id: 'ph-giao-ba-duong-cao', nhom: 'Trọng tâm, trực tâm, tâm đường tròn', ctx: 'tamgiac', kiem: ['ortho M A B C'], ve: 'M = tructam(A, B, C)', cau: [
      'Gọi «M» là giao điểm ba đường cao của tam giác.', 'Gọi «M» là giao điểm của ba đường cao của tam giác «ABC».'] },
    { id: 'ph-giao-ba-trung-tuyen', nhom: 'Trọng tâm, trực tâm, tâm đường tròn', ctx: 'tamgiac', kiem: ['centroid M A B C'], ve: 'M = trongtam(A, B, C)', cau: [
      'Gọi «M» là giao điểm ba đường trung tuyến của tam giác.', 'Gọi «M» là giao điểm của ba đường trung tuyến của tam giác «ABC».'] },
    { id: 'ph-ve-duong-kinh-tron', nhom: 'Đường tròn', ctx: 'tron', kiem: ['mid O M N', 'circ O M N A'], ve: 'M tuỳ ý trên (O), N = doixung(M, O)', cau: [
      'Vẽ đường kính «MN» của đường tròn «(O)».', 'Kẻ đường kính «MN» của «(O)».'] },

    // ===== Bổ sung theo sổ tay từ điển lớp 6–12 (NotebookLM): tứ giác, nội tiếp, vectơ, Thalès, đồng dạng, đồng tâm =====
    { id: 'ph-thang-can', nhom: 'Tứ giác đặc biệt', ctx: 'trong', kiem: ['par A B C D', 'eqlen A D B C', 'eqlen A C B D'], ve: 'hình thang cân ABCD (AB ∥ CD), B đối xứng A qua trung trực CD', cau: [
      'Cho hình thang cân «ABCD» đáy «AB, CD» («AB ∥ CD»).', 'Cho hình thang cân «ABCD» có «AB ∥ CD».', 'Cho hình thang cân «ABCD» với hai đáy «AB» và «CD».'] },
    { id: 'ph-thoi', nhom: 'Tứ giác đặc biệt', ctx: 'trong', kiem: ['eqlen A B B C', 'eqlen B C C D', 'perp A C B D', 'mid O A C'], ve: 'hình thoi ABCD tâm O: A, C đối xứng qua O; B, D đối xứng qua O; AC ⊥ BD', cau: [
      'Cho hình thoi «ABCD» tâm «O».', 'Cho hình thoi «ABCD», hai đường chéo cắt nhau tại «O».'] },
    { id: 'ph-tu-giac-noi-tiep', nhom: 'Đường tròn nội tiếp, ngoại tiếp', ctx: 'trong', kiem: ['circ O A B C', 'circ O A B D'], ve: 'đường tròn (O) rồi 4 điểm A, B, C, D theo thứ tự trên đường tròn', cau: [
      'Cho tứ giác «ABCD» nội tiếp đường tròn «(O)».'] },
    { id: 'ph-ngoai-tiep-hcn', nhom: 'Đường tròn nội tiếp, ngoại tiếp', ctx: 'trong', kiem: ['mid O A C', 'circ O A B C', 'circ O A B D'], ve: 'O = giao hai đường chéo, đường tròn (O; OA)', cau: [
      'Cho hình chữ nhật «ABCD». Vẽ đường tròn tâm «O» ngoại tiếp hình chữ nhật «ABCD».', 'Cho hình chữ nhật «ABCD». Vẽ đường tròn ngoại tiếp hình chữ nhật «ABCD», tâm «O».'] },
    { id: 'ph-ngoai-tiep-hv', nhom: 'Đường tròn nội tiếp, ngoại tiếp', ctx: 'trong', kiem: ['mid O A C', 'circ O A B C', 'circ O A B D'], ve: 'O = giao hai đường chéo, đường tròn (O; OA)', cau: [
      'Cho hình vuông «ABCD» tâm «O». Vẽ đường tròn ngoại tiếp hình vuông.', 'Cho hình vuông «ABCD» có tâm «O». Vẽ đường tròn tâm «O» ngoại tiếp hình vuông «ABCD».'] },
    { id: 'ph-vecto-trung-diem', nhom: 'Trung điểm', ctx: 'tamgiac', kiem: ['mid M B C'], ve: 'M = trungdiem(B, C)', cau: [
      'Điểm «M» sao cho vectơ «MB» + vectơ «MC» = vectơ 0.', 'Điểm «M» thỏa mãn «MB» + «MC» = 0.'] },
    { id: 'ph-vecto-trong-tam', nhom: 'Trọng tâm, trực tâm, tâm đường tròn', ctx: 'tamgiac', kiem: ['centroid M A B C'], ve: 'M = trongtam(A, B, C)', cau: [
      'Điểm «M» sao cho vectơ «MA» + vectơ «MB» + vectơ «MC» = vectơ 0.', 'Điểm «M» thỏa mãn «MA» + «MB» + «MC» = 0.'] },
    { id: 'ph-thales-duong-thang-cat', nhom: 'Đường thẳng qua một điểm song song', ctx: 'tamgiac', kiem: ['on M A B', 'on N A C', 'par M N B C'], ve: 'M thuộc AB, qua M kẻ đường thẳng ∥ BC cắt AC tại N', cau: [
      'Đường thẳng «d» cắt «AB, AC» lần lượt tại «M, N» sao cho «MN ∥ BC».', 'Một đường thẳng cắt «AB, AC» lần lượt tại «M» và «N» sao cho «MN ∥ BC».'] },
    { id: 'ph-dong-dang-ti-so', nhom: 'Hai tam giác bằng nhau', ctx: 'tamgiac', kiem: ["par A' B' A B", "par A' C' A C"], ve: "A'B'C' đồng dạng ABC tỉ số k: B' = A' + k·AB, C' = A' + k·AC (đặt bên phải)", cau: [
      "Dựng tam giác «A'B'C'» đồng dạng với tam giác «ABC» theo tỉ số đồng dạng k = 2.", "Vẽ tam giác «A'B'C'» đồng dạng với tam giác «ABC» theo tỉ số k = 2."] },
    { id: 'ph-hai-tron-dong-tam', nhom: 'Hai đường tròn', ctx: 'trong', kiem: [], ve: 'hai đường tròn cùng tâm O, bán kính tỉ lệ theo số liệu', cau: [
      'Cho hai đường tròn đồng tâm «(O; 4)» và «(O; 2)».', 'Cho hai đường tròn «(O; 4)» và «(O; 2)» đồng tâm.'] },

    { id: 'kg-tam-day', nhom: 'Giao điểm hai đường thẳng', ctx: 'chop4', kiem: ['inter O A C B D'], ve: 'O = giao(A, C, B, D)', cau: [
      'Gọi «O» là tâm của hình bình hành «ABCD».', 'Gọi «O» là tâm đáy «ABCD».'] },
    { id: 'kg-chan-duong-cao-xuong-day', nhom: 'Hình chiếu, đường vuông góc', ctx: 'chop4', kiem: ['perpPl S H plane:ABCD'], ve: 'H = hình chiếu vuông góc của S lên đáy', cau: [
      'Gọi «H» là chân đường cao hạ từ «S» xuống đáy.', 'Kẻ đường cao «SH» của hình chóp xuống mặt đáy.', 'Gọi «H» là hình chiếu vuông góc của «S» trên mặt phẳng «(ABCD)».'] },
  ];

  // ---------- đổi tên điểm mới và dựng dạng chữ thường / LaTeX ----------
  const DOI_TEN = [
    { M: 'M', N: 'N', P: 'P', I: 'I', E: 'E', H: 'H', K: 'K', G: 'G', O: 'O', F: 'F', Q: 'Q' },
    { M: 'K', N: 'L', P: 'Q', I: 'F', E: 'T', H: 'E', K: 'N', G: 'J', O: 'O', F: 'U', Q: 'V' },
  ];
  // mọi tên điểm nằm trong «…»; chữ ngoài «…» (Gọi, Lấy, Trên…) không bị đổi
  const doiTen = (s, map) => s.replace(/«([^»]*)»/g, (m, x) => '«' + x.replace(/[A-Z]/g, (c) => map[c] || c) + '»');
  const toLatex = (x) => x
    .replace(/→([A-Z]'*(?:[A-Z]'*)?)/g, '\\overrightarrow{$1}').replace(/\\widehat/g, '\\widehat')
    .replace(/⊥/g, '\\perp ').replace(/∥|\/\//g, '\\parallel ').replace(/∈/g, '\\in ').replace(/≠/g, '\\neq ').replace(/∩/g, '\\cap ').replace(/Δ/g, '\\Delta ')
    .replace(/(\d)\s*°/g, '$1^\\circ').replace(/(\d+)\s*\/\s*(\d+)/g, '\\frac{$1}{$2}').replace(/√(\d+)/g, '\\sqrt{$1}').replace(/\s+/g, ' ').trim();
  // dạng chữ thường (chép từ khung chat, không có $…$) hoặc dạng LaTeX ($…$ như AI hay trả)
  function viet(mau, dang, map) {
    const s = doiTen(mau, map || DOI_TEN[0]);
    if (dang === 'latex') return s.replace(/«([^»]*)»/g, (m, x) => '$' + toLatex(x) + '$');
    return s.replace(/«([^»]*)»/g, (m, x) => x.replace(/\\widehat\{([^{}]*)\}/g, 'góc $1').replace(/→/g, 'vectơ '));
  }
  const tenKiem = (k, map) => k.split(/\s+/).map((t) => (/^[A-Z]'*$/.test(t) ? t.replace(/[A-Z]/g, (c) => (map || DOI_TEN[0])[c] || c) : t)).join(' ');

  const api = { BANK, CTX, DOI_TEN, viet, doiTen, tenKiem, toLatex };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.NganHangHinh = api;
})(typeof window !== 'undefined' ? window : globalThis);

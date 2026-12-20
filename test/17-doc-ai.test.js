// đợt 3: AI đọc ý chưa hiểu, ToanViet đo lại (DeY.lenhAI, DeY.kiemAI)
nhom('Đọc đề nhờ AI → đo lại trên hình');
{
  const de = 'Cho tam giác ABC vuông tại A. Gọi M là trung điểm của BC. Lấy điểm D đối diện với A so với tâm là M. Chứng minh AD = BC.';
  const dung = 'B = (0, 0)\nC = (6, 0)\nA = (1.5, 2.598)\ndagiac ABC\nM = trungdiem(B, C)\nD = doixung(A, M)\ndoan AD\nkiem AM = MD  # ý 3\nkiem M tren AD  # ý 3';
  const y = (r, chu) => r.y.find((x) => x.cau.includes(chu)).trangThai;
  thu('lệnh gửi AI: có đề, bảng ý đánh số, chỉ rõ ý chưa đọc được', () => {
    const l = DeY.lenhAI('LỜI NHẮC GỐC', DeHinh.norm(de));
    bang([l.startsWith('LỜI NHẮC GỐC'), /Ý 3 \[CHƯA ĐỌC ĐƯỢC\][^\n]*đối diện/.test(l), /Ý 1 \[đã đọc\]/.test(l), /# ý n/.test(l)], [true, true, true, true]);
  });
  thu('kịch bản AI đúng: đạt, ý chưa đọc ghi là AI đọc', () => {
    const r = DeY.kiemAI(DeHinh.norm(de), dung);
    bang([r.dat, r.loi, y(r, 'trung điểm'), y(r, 'đối diện'), y(r, 'AD = BC')], [true, [], 'may', 'ai', 'bo']);
  });
  thu('AI dựng sai điều máy đọc được: không đạt dù AI không viết kiem cho điều đó', () => {
    const r = DeY.kiemAI(DeHinh.norm(de), dung.replace('M = trungdiem(B, C)', 'M = chia(B, C, 0.4)'));
    bang([r.dat, r.loi.some((e) => /BM = MC/.test(e))], [false, true]);
  });
  thu('thiếu điểm, ý không có điều kiện, điều kiện hiển nhiên, hai điểm trùng: đều không đạt', () => {
    const t = DeHinh.norm(de);
    bang([
      DeY.kiemAI(t, dung.replace(/\nD = .*|\ndoan AD|\nkiem.*/g, '')).loi.some((e) => /điểm D/.test(e)),
      y(DeY.kiemAI(t, dung.replace(/\nkiem.*/g, '')), 'đối diện'),
      y(DeY.kiemAI(t, dung.replace(/\nkiem.*/g, '') + '\nkiem AD = DA  # ý 3'), 'đối diện'),
      DeY.kiemAI(t, dung.replace('D = doixung(A, M)', 'D = (1.5, 2.6)')).dat,
    ], [true, 'chua', 'chua', false]);
  });
  thu('lệnh gửi lại kèm lỗi của kịch bản trước', () => {
    bang(/còn sai[\s\S]*BM = MC/.test(DeY.lenhAI('G', DeHinh.norm(de), dung.replace('M = trungdiem(B, C)', 'M = chia(B, C, 0.4)'))), true);
  });
}

nhom('Bài giải AI: hình do AI dựng được đo theo đề');
{
  const cau = (kb) => '#C Câu 1.\nCho tam giác ABC vuông tại A. Gọi M là trung điểm của BC. Lấy điểm D đối diện với A so với tâm là M.\n#FIG tv1 ' + JSON.stringify({ type: 'plane', kind: 'tamgiac', script: kb, w: 340, h: 300 }) + '\n[FIG tv1|Hình 1]';
  const kb = 'B = (0, 0)\nC = (6, 0)\nA = (1.5, 2.598)\ndagiac ABC\nM = trungdiem(B, C)\nD = doixung(A, M)\ndoan AD\nkiem AM = MD  # ý 3';
  const l = (k) => BaiGiai.figures(cau(k)).loi;
  thu('hình đúng đề: không báo gì', () => bang(l(kb), []));
  thu('hình sai đề: báo ở khung chính kèm chỗ sai', () => {
    const x = l(kb.replace('M = trungdiem(B, C)', 'M = chia(B, C, 0.4)'))[0];
    bang([x.du, x.key, x.lech.some((e) => /BM = MC/.test(e))], [false, 'tv1', true]);
  });
  thu('còn ý chưa đo được: không tính là lỗi, liệt kê để xem lại', () => {
    const x = l(kb.replace(/\nkiem.*/, ''))[0];
    bang([x.du, x.chuaDo.length, x.lech], [true, 1, []]);
  });
}

nhom('Đề là ảnh: AI chép đề và dựng hình trong một lần');
{
  thu('lệnh gửi kèm ảnh: chép nguyên văn đề trong [ĐỀ], một khối toanviet, không giải', () => {
    const l = LoiNhacAI.nhoAnh();
    bang([l.startsWith(LoiNhacAI.text()), /\[ĐỀ\][\s\S]*\[\/ĐỀ\]/.test(l), /NGUYÊN VĂN/.test(l), /KHÔNG giải/.test(l)], [true, true, true, true]);
  });
  thu('tách đề khỏi câu trả lời: kể cả khi AI in đậm hoặc thoát ký tự Markdown', () => {
    const kb = '```toanviet\nA = (0, 0)\n```';
    const a = LoiNhacAI.tachDe('[ĐỀ]\nCho tam giác ABC.\nGọi M là trung điểm BC.\n[/ĐỀ]\n' + kb);
    const b = LoiNhacAI.tachDe('**\\[ĐỀ\\]** Cho tam giác ABC. **\\[/ĐỀ\\]**\n' + kb);
    bang([a.de, a.conLai.trim(), b.de, LoiNhacAI.tachDe(kb).de, LoiNhacAI.tachDe(kb).conLai], ['Cho tam giác ABC.\nGọi M là trung điểm BC.', kb, 'Cho tam giác ABC.', '', kb]);
  });
}

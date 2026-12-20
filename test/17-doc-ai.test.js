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
  thu('lời dặn cài một lần cho Gem: gửi ảnh hay chữ đều trả [ĐỀ] + một khối hình, không giải', () => {
    const l = LoiNhacAI.gem();
    bang([l.startsWith(LoiNhacAI.text()), /\[ĐỀ\][\s\S]*\[\/ĐỀ\]/.test(l), /ảnh/.test(l) && /chữ/.test(l), /NGUYÊN VĂN/.test(l), /KHÔNG giải/.test(l), l.length < 20000], [true, true, true, true, true, true]);
  });
  thu('tách đề khỏi câu trả lời: kể cả khi AI in đậm hoặc thoát ký tự Markdown', () => {
    const kb = '```toanviet\nA = (0, 0)\n```';
    const a = LoiNhacAI.tachDe('[ĐỀ]\nCho tam giác ABC.\nGọi M là trung điểm BC.\n[/ĐỀ]\n' + kb);
    const b = LoiNhacAI.tachDe('**\\[ĐỀ\\]** Cho tam giác ABC. **\\[/ĐỀ\\]**\n' + kb);
    bang([a.de, a.conLai.trim(), b.de, LoiNhacAI.tachDe(kb).de, LoiNhacAI.tachDe(kb).conLai], ['Cho tam giác ABC.\nGọi M là trung điểm BC.', kb, 'Cho tam giác ABC.', '', kb]);
  });
}

nhom('Kịch bản dán vào: thẻ [HÌNH TOANVIET] cũ bị sót');
{
  thu('mở bằng ```toanviet, đóng bằng [/HÌNH TOANVIET] (hoặc chỉ còn một thẻ): vẫn đọc đúng', () => {
    const kb = 'A = (0, 0)\nB = (4, 0)\ndoan AB';
    bang(['```toanviet\n' + kb + '\n[/HÌNH TOANVIET]', kb + '\n[/HÌNH TOANVIET]', '[HÌNH TOANVIET]\n' + kb].map((t) => BaiGiai.docKhoi(t)[0].script), [kb, kb, kb]);
  });
}

nhom('Câu trả lời thật của Gemini (chép bằng nút ở khối mã, không có rào ```)');
{
  const kb = 'r = 3\nO = (0, 0)\nB = (-3, 0)\nC = (3, 0)\nA = (-0.7, 3.8)\ndagiac ABC\nduongtron O r\nE = giaotronkhac(A, B, O, r, B)\nF = giaotronkhac(A, C, O, r, C)\nH = giao(C, E, B, F)\ndoan CE BF EF\nnetdut AH\ndiem O E F H\nkiem E tren AB\nkiem F tren AC\nkiem H tren CE\nkiem H tren BF';
  const de = 'Bài 20. Cho tam giác ABC. Đường tròn tâm O đường kính BC cắt AB, AC ở E và F. Gọi H là giao điểm của CE và BF.\na) Chứng minh AH ⊥ BC.';
  thu('đọc được cả khối có dòng kiem: chỉ mã, kèm nhãn "Đoạn mã", kèm phần [ĐỀ]', () => {
    const t = ['', 'Đoạn mã\n', 'Đoạn mã\n\n'].map((p) => p + kb).concat(LoiNhacAI.tachDe('[ĐỀ]\n' + de + '\n[/ĐỀ]\n\nĐoạn mã\n' + kb).conLai);
    bang(t.map((x) => { const sp = BaiGiai.docKhoi(x)[0]; return sp ? [sp.script === kb, BaiGiai.loiKhoi(sp).length] : null; }), [[true, 0], [true, 0], [true, 0], [true, 0]]);
  });
}

nhom('Đề của Gemini: đường tròn đường kính BC cắt hai cạnh');
{
  const de = 'Bài 20. Cho tam giác ABC. Đường tròn tâm O đường kính BC cắt AB, AC ở E và F. Gọi H là giao điểm của CE và BF.\na) Chứng minh AH ⊥ BC.\nb) Chứng minh ΔEHF và ΔBHC đồng dạng.';
  thu('máy đọc đủ mọi ý; đề viết "lần lượt tại" cũng được', () => {
    const t = DeHinh.norm(de), d = DeY.doc(t), e = DeY.doc(DeHinh.norm(de.replace('AB, AC ở E và F', 'các cạnh AB, AC lần lượt tại E và F')));
    bang([d.dat, e.dat, d.loi], [true, true, []]);
  });
  thu('kịch bản của Gemini đạt bộ đo', () => {
    const r = DeY.kiemAI(DeHinh.norm(de), 'r = 3\nO = (0, 0)\nB = (-3, 0)\nC = (3, 0)\nA = (-0.7, 3.8)\ndagiac ABC\nduongtron O r\nE = giaotronkhac(A, B, O, r, B)\nF = giaotronkhac(A, C, O, r, C)\nH = giao(C, E, B, F)\ndoan CE BF EF\nnetdut AH');
    bang([r.dat, r.loi], [true, []]);
  });
}

nhom('Kịch bản AI: thuộc đường tròn, điểm trên phần kéo dài');
{
  const kb = 'r = 3\nO = (0, 0)\nA = tron(O, r, 90)\nduongtron O r\nP = quay(O, A, 90)\nM = dat(A, P, 6)\nH = chan(A, M, O)\nI = (2.4, 3)\nK = chan(M, H, I)\n';
  thu('"kiem OA = r" hiểu được: đúng thì im, sai thì báo', () => {
    bang([Plane.loi(kb + 'kiem OA = r'), Plane.loi(kb + 'kiem OA = 2').length, Plane.loi(kb + 'kiem OM = r')[0].startsWith('Hình sai với đề')], [[], 1, true]);
  });
  thu('điểm ở phần kéo dài viết "tren": báo kèm cách viết đúng cho AI', () => {
    bang([/kiem K thang HI/.test(Plane.loi(kb + 'kiem K tren HI')[0]), Plane.loi(kb + 'kiem K thang HI')], [true, []]);
  });
  thu('lời dặn AI có đủ: thang, bằng bán kính, phải vẽ nét tới điểm trên phần kéo dài', () => {
    const l = LoiNhacAI.text();
    bang([/kiem \w thang [A-Z]{2}/.test(l), /kiem O\w = r/.test(l), /phần kéo dài[^\n]*thanghang/.test(l)], [true, true, true]);
  });
}

nhom('Bài 23: tiếp tuyến Ax, MA = 2R, hai đường thẳng kéo dài');
{
  const de = 'Bài 23. Cho đường tròn (O;R) và điểm A thuộc đường tròn. Từ A vẽ tia tiếp tuyến Ax với đường tròn. Trên tia Ax, lấy điểm M sao cho MA = 2R. Dựng dây AB vuông góc với MO tại H.\na) Chứng minh MA = MB.\nb) Chứng minh MB là tiếp tuyến của (O).\nc) Từ B vẽ BI ⊥ MA tại I. Qua M dựng đường thẳng vuông góc với đường thẳng HI tại K. Đường thẳng MK cắt đường thẳng AO tại T. Chứng minh tam giác MTO cân.';
  thu('"MA = 2R" giữ nguyên, không thành "góc M"', () => bang(/MA = 2R/.test(DeY.lenhAI('', DeHinh.norm(de))), true));
  thu('mọi ý đọc được; hình đúng từng điều kiện; K, T có nét nối tới', () => {
    const r = DeHinh.plane(de), P = Plane.points(r.script || ''), d = (a, b) => Math.hypot(P[a][0] - P[b][0], P[a][1] - P[b][1]);
    const k = 'kiem MA = 6\nkiem OA = r\nkiem OB = r\nkiem OA vuonggoc AM\nkiem AB vuonggoc MO\nkiem H thang MO\nkiem BI vuonggoc MA\nkiem I thang MA\nkiem MK vuonggoc HI\nkiem K thang HI\nkiem T thang MK\nkiem T thang AO';
    bang([!!r.y, Plane.loi(r.script + '\n' + k), /thanghang H I K|thanghang H K I|doan HK|doan .*\bHK\b/.test(r.script), /O A T|A O T|thanghang \w \w T/.test(r.script), d('M', 'B') > 1], [true, [], true, true, true]);
  });
}

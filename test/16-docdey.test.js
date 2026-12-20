// đọc đề từng ý (de-y.js): 5 đề giáo viên gửi 20/12/2026, điều kiện đo viết tay độc lập với bộ đọc
nhom('Đọc đề từng ý → hình đã kiểm');
{
  const DE = [
    ['Cho $\\triangle ABC$ vuông tại $A$, đường cao $AH$. Gọi $M, N$ lần lượt là hình chiếu của $H$ trên $AB, AC$.\na) Chứng minh $AM.AB = HB.HC = MN^2$.\nb) Chứng minh $\\triangle ABC \\backsim \\triangle ANM$.\nc) Chứng minh $BM.BA + AN.AC = HB.BC$.\nd) Chứng minh $AH^3 = AM.AN.BC$.',
      'AB vuonggoc AC|AH vuonggoc BC|H tren BC|HM vuonggoc AB|M tren AB|HN vuonggoc AC|N tren AC'],
    ['Cho đường tròn $(O;R)$ đường kính $AB$ và các đường thẳng $m, n, p$ lần lượt tiếp xúc với đường tròn tại $A, B, C$. Đường thẳng $p$ cắt $m, n$ lần lượt tại hai điểm $D, E$. Chứng minh rằng:\na) $AD + BE = DE$.\nb) $\\widehat{COD} = \\frac{1}{2}\\widehat{COA}$ và $\\widehat{COE} = \\frac{1}{2}\\widehat{COB}$.\nc) Tam giác $ODE$ vuông.\nd) $\\frac{OD \\cdot OE}{DE} = R$.',
      'OA = OB|OA = OC|C tren DE|OC vuonggoc DE|AD vuonggoc AB|BE vuonggoc AB|DA = DC|EB = EC'],
    ['Cho đường tròn tâm $(O; R)$ đường kính $PQ$. Gọi $D$ là trung điểm của đoạn $OQ$, từ $D$ kẻ dây $AB$ của đường tròn $(O)$ vuông góc với đường kính $PQ$. Lấy điểm $M$ bất kì trên cung nhỏ $AP$, dây $MQ$ cắt dây $AB$ tại $I$.\na) Chứng minh bốn điểm $D, I, M, P$ cùng nằm trên một đường tròn.\nb) Chứng minh: $QI.QM = QB^2$ và tính số đo góc $\\widehat{APB}$.\nc) Gọi $C$ là điểm nằm trên dây $MB$ sao cho $AM = CM$. Xác định vị trí của điểm $M$ trên cung nhỏ $AP$ để tổng $S = MP + MA$ có giá trị lớn nhất.',
      'OP = OQ|OD = DQ|D tren OQ|AB vuonggoc PQ|D tren AB|OA = OP|OB = OP|M cung AP O|I tren MQ|I tren AB|C tren MB|AM = CM'],
    ['Cho đường tròn $(O)$ đường kính $AB$. Lấy $M$ thuộc $(O)$ sao cho $MA < MB$. Vẽ dây $MN$ vuông góc với $AB$ tại $H$. Đường thẳng $AN$ cắt $BM$ tại $C$. Đường thẳng qua $C$ vuông góc với $AB$ tại $K$ và cắt $BN$ tại $D$.\na) Chứng minh $A, M, C, K$ cùng thuộc 1 đường tròn.\nb) Chứng minh $BK$ là tia phân giác của $\\widehat{MBN}$.\nc) Chứng minh $\\triangle KMC$ cân và $KM$ là tiếp tuyến của $(O)$.',
      'OA = OB|OM = OA|ON = OA|MN vuonggoc AB|H tren MN|H tren AB|CK vuonggoc AB|C thang AN|C thang BM|K thang AB|D thang CK|D thang BN'],
    ['Cho nửa đường tròn tâm O có đường kính $AB = 2R$. Trên cùng nửa mặt phẳng bờ AB, vẽ hai tiếp tuyến Ax, By. Từ điểm M thuộc (O), tiếp tuyến tại M cắt Ax, By lần lượt tại C và D.\na) Chứng minh: $AC + BD = CD$ và $AC.BD = R^2$.\nb) Chứng minh $\\triangle CDO$ vuông tại O.\nc) Chứng minh đường tròn đường kính CD tiếp xúc với AB.\nd) Chứng minh M, B, D, O cùng thuộc một đường tròn và tính bán kính đường tròn đó.',
      'OA = OB|OM = OA|M tren CD|OM vuonggoc CD|AC vuonggoc AB|BD vuonggoc AB|CA = CM|DB = DM'],
  ];
  thu('5 đề (Câu 20 – 24): mọi ý dựng được và đúng điều kiện', () => {
    const sai = [];
    DE.forEach(([de, dk], i) => {
      const r = DeHinh.plane(de), kb = r.script || '';
      if (!r.y) { sai.push('Câu ' + (20 + i) + ': không đọc được từng ý'); return; }
      const e = Plane.loi(kb + '\n' + dk.split('|').map((x) => 'kiem ' + x).join('\n'));
      if (e.length) sai.push('Câu ' + (20 + i) + ': ' + e.join(' | '));
    });
    bang(sai.join(' ; '), '');
  });
  thu('còn một ý chưa hiểu thì không dùng kết quả đọc từng ý', () => {
    const d = DeY.doc(DeHinh.norm('Cho đường tròn (O) đường kính AB. Lấy điểm Q sao cho Q đối xứng với B qua đường thẳng d.'));
    dung(!d.dat && d.y.some((x) => x.ketQua === 'chua'), JSON.stringify(d.y));
  });
}
{
  const doc = (de) => DeY.doc(DeHinh.norm(de));
  thu('lớp 7, 8, 9: tia đối, hình bình hành, tam giác nội tiếp, chữ toán nghiêng chép từ PDF', () => {
    const sai = [
      'Cho tam giác ABC, M là trung điểm của BC. Trên tia đối của tia MA lấy điểm D sao cho MD = MA. Chứng minh AB = CD.',
      'Cho tam giác ABC cân tại A, kẻ AH vuông góc với BC tại H.',
      'Cho hình bình hành ABCD. Gọi O là giao điểm của AC và BD.',
      'Cho tam giác ABC nhọn nội tiếp đường tròn (O), các đường cao AD, BE, CF cắt nhau tại H. Kẻ đường kính AK.',
      'Cho tam giác 𝐴𝐵𝐶 vuông tại 𝐴, đường cao 𝐴𝐻.',
    ].filter((de) => !doc(de).dat);
    bang(sai.join(' || '), '');
  });
}

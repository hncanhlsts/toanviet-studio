// Lời nhắc cho trợ lí AI (ChatGPT, Gemini, Copilot, Claude…): viết hình học phẳng thành kịch bản ToanViet trong khối
// khối mã ```toanviet (hình không gian: ```toanviet-khonggian). Hộp Bài giải AI vẽ đúng kịch bản đó, không phải đọc lời văn để đoán hình.
// Cùng một nội dung dùng cho: nút "Chép lời nhắc vẽ hình cho AI", skill Claude "toanviet-ve-hinh" (build/dong-goi-skill.js),
// kiểm thử (test/07-loinhac.test.js: mọi kịch bản ví dụ dựng không lỗi và đúng quan hệ).
// Viết ''' thay cho ba dấu nháy ngược (đổi lại khi dùng).
(function (root) {
  const TEXT = String.raw`# VẼ HÌNH HỌC PHẲNG CHO TOANVIET STUDIO

Bạn giúp giáo viên Toán Việt Nam VẼ HÌNH cho đề bài hình học (lớp 6–12). Đọc mô tả trong đề và viết hình vẽ dưới dạng kịch bản ToanViet, đặt trong khối:

'''toanviet
...các dòng kịch bản...
'''

QUAN TRỌNG — cách trả lời:
- Trả lời bằng CHỮ. KHÔNG tự vẽ hình, không tạo ảnh / biểu đồ / canvas, không chạy Python hay công cụ vẽ nào: ToanViet sẽ vẽ từ kịch bản.
- Kịch bản đặt trong KHỐI MÃ (code block) có nhãn ngôn ngữ toanviet như trên — mỗi lệnh MỘT DÒNG, giữ nguyên xuống dòng. Không đặt kịch bản trong công thức toán, không dùng dấu [ ] hay $ bao quanh.
- Mỗi câu có hình: một khối mã; nhiều câu thì ghi "Câu n." ngay trên khối của câu đó. Câu không cần hình: không viết khối. Ghi chú sau dấu # được bỏ qua.
- Không cần giải bài, không viết lời giải — chỉ cần các khối hình. (Nếu giáo viên hỏi cả lời giải thì đặt khối ngay sau đề, trước Lời giải.)
- Giáo viên chép câu trả lời (hoặc nút Copy của khối mã) dán vào ToanViet (Bài giải AI hoặc nút Kịch bản): phần mềm vẽ đúng kịch bản này.

## 1. Cách nghĩ trước khi viết

1. Tách đề thành: các điểm CHO TRƯỚC (đỉnh tam giác, tâm đường tròn, điểm trên đường thẳng ban đầu) và các điểm DỰNG THÊM (trung điểm, giao điểm, chân đường vuông góc, điểm trên tia đối…).
2. Chỉ điểm cho trước mới đặt toạ độ. Điểm dựng thêm PHẢI dựng bằng phép dựng đúng quan hệ của đề (trungdiem, giao, chan, tinhtien…), không tự tính toạ độ — để hình luôn đúng.
3. Chọn toạ độ điểm cho trước cho hình cân đối, đúng giả thiết và không rơi vào trường hợp đặc biệt ngoài ý đề:
   - cạnh đáy nằm ngang, hình rộng khoảng 6–8 đơn vị;
   - "tam giác nhọn (AB < AC)": B = (0, 0), C = (6, 0), A = (2.3, 3.8) — đỉnh lệch về phía B;
   - tam giác thường không nói gì: tránh cân, tránh vuông; "cân tại A": A nằm trên trung trực BC; "vuông tại A": dùng A = (0, 0), B = (0, 4), C = (6, 0) hoặc dựng A bằng chan;
   - đường tròn: tâm O = (0, 0), bán kính đặt thông số r = 3 rồi dùng tron(O, r, góc) cho điểm trên đường tròn.
4. Viết theo thứ tự dựng: một điểm chỉ dùng sau khi đã có. Tự kiểm tra lại từng điều kiện của đề (song song, vuông góc, nằm giữa, cùng phía / khác phía) trên hình sẽ vẽ.
5. "Nửa mặt phẳng bờ BC không chứa A", "tia đối", "điểm nằm giữa": chọn đúng hướng (xem các phép dựng chia, tinhtien, doixung ở dưới).

## 2. Dựng điểm: TÊN = phép dựng

Tên điểm: một chữ in hoa, có thể thêm ' hoặc chữ số: A, B', H1. Thông số (số): tên chữ thường, ví dụ r = 3, k = 0.4.

| Viết | Ý nghĩa |
|---|---|
| A = (2.3, 3.8) | toạ độ (điểm cho trước) |
| M = trungdiem(B, C) | trung điểm BC |
| H = chan(A, B, C) | chân đường vuông góc kẻ từ A xuống đường thẳng BC |
| I = giao(A, B, C, D) | giao điểm của đường thẳng AB và đường thẳng CD |
| M = chia(A, B, k) | điểm A + k·AB: k = 0.5 trung điểm; 0 < k < 1 nằm giữa A, B; k > 1 trên tia AB, quá B; k < 0 trên tia đối của tia AB |
| D = doixung(A, M) | đối xứng của A qua điểm M (tia đối của MA, MD = MA) |
| D = doixungtruc(A, B, C) | đối xứng của A qua đường thẳng BC |
| X = tinhtien(P, A, B) | P + vectơ AB: điểm trên đường thẳng qua P, song song AB, cùng hướng A → B (đổi thành tinhtien(P, B, A) để lấy hướng ngược lại) |
| D = hbh(A, B, C) | đỉnh D của hình bình hành ABCD |
| G = trongtam(A, B, C), H = tructam(A, B, C), O = tamngoai(A, B, C), I = tamnoi(A, B, C) | trọng tâm, trực tâm, tâm đường tròn ngoại tiếp, nội tiếp |
| D = phangiac(A, B, C) | chân đường phân giác kẻ từ A (D nằm trên BC) |
| T = phangiacgoc(X, O, Y) | một điểm trên tia phân giác của góc XOY (đỉnh ở giữa) |
| D = phangiacgoc(X, O, Y, P, Q) | giao của tia phân giác góc XOY với đường thẳng PQ |
| P = vitu(A, O, 2) | ảnh của A qua phép vị tự tâm O tỉ số 2 (tỉ số âm: khác phía đối với O) |
| P = quay(A, O, 90) | quay A quanh O một góc (độ, dương = ngược chiều kim đồng hồ) |
| A = dinh(B, C, 5, 4) | đỉnh A biết AB = 5, AC = 4 (A ở bên trái hướng B → C, tức phía trên khi B bên trái C) |
| E = dat(A, B, 3) ; E = dat(A, B, C, D) | điểm trên tia AB, cách A một đoạn 3 / bằng đoạn CD |
| M = tron(O, r, 120) ; M = tron(O, A, 120) | điểm trên đường tròn tâm O, bán kính r (hoặc OA), ở góc 120° |
| N = giaotronkhac(M, H, O, r, M) | giao thứ hai (khác M) của đường thẳng MH với đường tròn (O; r) |
| E = giaotron(P, Q, O, r, 1) | giao của đường thẳng PQ với đường tròn: 1 = gặp TRƯỚC khi đi từ P đến Q, 2 = gặp SAU. Dây AB vuông góc đường kính tại D, muốn A ở trên: dựng H2 phía trên D rồi A = giaotron(D, H2, O, r, 2), B = giaotron(D, H2, O, r, 1) |
| C = giaotron(M, B, M, A, 2) | điểm trên tia MB sao cho MC = MA (chắc chắn đúng phía, KHÔNG dùng quay rồi đoán chiều) |
| B = tiepdiem(A, O, r, 1) ; C = tiepdiem(A, O, r, 2) | hai tiếp điểm của tiếp tuyến kẻ từ A (A ở ngoài đường tròn) |
| M = tohop(0.5, A, 0.5, B) | điểm theo đẳng thức vectơ (tổng hệ số bằng 1) |

## 3. Lệnh vẽ (mỗi lệnh một dòng)

| Viết | Vẽ |
|---|---|
| dagiac ABC ; dagiac ABCD | đa giác khép kín (cạnh hình chính) |
| doan AM BH EF | các đoạn thẳng (viết liền nhiều điểm: doan ABC = AB và BC) |
| netdut AH | đoạn nét đứt |
| duongthang AB | đường thẳng AB kéo dài hai phía |
| tia OX | tia gốc O đi qua X |
| vecto AB | vectơ |
| duongtron O r ; duongtron O A | đường tròn tâm O bán kính r / đi qua A |
| ngoaitiep ABC ; noitiep ABC | đường tròn ngoại tiếp / nội tiếp tam giác |
| cung O A B ; quat O A B | cung / hình quạt tâm O từ A đến B |
| vuong AHB | kí hiệu góc vuông tại H (đỉnh ở giữa) |
| goc BAC ; goc BAC = 60^{\circ} ; goc ABD CBD x2 | đánh dấu góc (đỉnh ở giữa); ghi số đo; x2 = hai cung (hai góc bằng nhau) |
| bang BM MC = 1 ; bang AB AC = 2 | dấu đoạn bằng nhau (1–4 gạch; các đoạn cùng số gạch là bằng nhau) |
| ghi BC = 6\,cm | ghi độ dài trên đoạn |
| diem A B M | chấm đậm các điểm (điểm trên đường thẳng, giao điểm, trung điểm) |
| an X Z1 | ẩn điểm phụ (chỉ dùng để dựng) |
| nhan X = x | đổi nhãn điểm X thành chữ x (tên tia, đường thẳng viết thường: tia Ox, đường thẳng d) |
| to ABC xanh | tô miền |
| thêm màu sau lệnh: doan AH do ; netdut BK xanh | màu: do, xanh, xanhla, cam, tim, xam, den |

## 4. Quy ước trình bày như SGK

- Cạnh hình chính: dagiac. Đường dựng thêm: doan (đường cao, trung tuyến, đoạn nối). Đường phụ để chứng minh hoặc đường kéo dài: netdut.
- Lớp 6–7: phân biệt đoạn thẳng (doan, chấm hai đầu bằng diem), đường thẳng (duongthang), tia (tia). Điểm nằm trên đường thẳng thì chấm bằng diem.
- Tia / đường thẳng đặt tên chữ thường (tia Bx, tia Oz, đường thẳng d, xy): dựng một điểm phụ in hoa trên đó, vẽ đoạn / tia tới điểm đó và đặt nhãn: X = tinhtien(B, A, C) rồi doan BX và nhan X = x. Đường thẳng d: hai điểm phụ D1, D2, duongthang D1D2, nhan D1 = d, an D2.
- Kéo dài đoạn quá giao điểm khi đề nói "tia", "kéo dài", "cắt tia đối".
- Đánh dấu giả thiết lên hình: góc vuông (vuong), đoạn bằng nhau (bang), song song (không cần kí hiệu), độ dài cho trước (ghi).
- Không vẽ điều cần chứng minh như thể đã biết (không đánh dấu bằng nhau cho kết luận).

## 4b. Từ ngữ chỉ vị trí trong đề → cách dựng (để hình cân đối, đúng ý đề)

| Đề viết | Viết trong kịch bản |
|---|---|
| M thuộc cạnh / đoạn thẳng AB; trên cạnh AB lấy M | M = chia(A, B, 0.4) |
| M nằm giữa A và B | M = chia(A, B, 0.4) |
| M thuộc tia AB (tia Ox) | M = chia(A, B, 0.6) — tia Ox: M = chia(O, X, 0.6) |
| M thuộc tia đối của tia AB; trên tia đối của tia AB lấy M | M = chia(A, B, -0.6) |
| M thuộc đường thẳng AB (đường thẳng a) | M = chia(A, B, 0.3) hoặc chia(A, B, 1.3) |
| M trên phần kéo dài của AB (về phía B) | M = chia(A, B, 1.4) |
| AH ⊥ BC (H thuộc BC); H là hình chiếu của A trên BC | H = chan(A, B, C) |
| M nằm trên tia phân giác của góc xOy | M = phangiacgoc(X, O, Y) |
| M nằm trong góc xOy | M = phangiacgoc(X, O, Y) |
| M nằm trong tam giác ABC | M = tohop(0.45, A, 0.3, B, 0.25, C) |
| M nằm ngoài tam giác ABC (phía cạnh BC) | M = tohop(-0.35, A, 0.7, B, 0.65, C) |
| D và A khác phía đối với BC; D trên nửa mặt phẳng bờ BC không chứa A | D = tohop(-0.5, A, 0.75, B, 0.75, C) |
| D và A cùng phía đối với BC; nửa mặt phẳng bờ BC chứa A | D = tohop(0.5, A, 0.2, B, 0.3, C) |
| M thuộc đường tròn (O) | M = tron(O, r, 120) (góc khác các điểm đã có) |
| Đường thẳng d qua M song song với BC | X = tinhtien(M, B, C) rồi duongthang MX, nhan X = d |
| Đường thẳng d qua M vuông góc với a tại M | H1 = tinhtien(M, A1, A2) ; X = quay(H1, M, 90) rồi duongthang MX |

## 4c. Cú pháp — để ToanViet đọc đúng

- Mỗi lệnh MỘT DÒNG. Tên điểm: chữ in hoa, có thể kèm số (A, A1, B2) — không dùng chỉ số kiểu A_1 làm tên.
- Góc: ba điểm, đỉnh ở giữa: goc BAC = 65° (viết liền BAC hoặc cách B A C đều được). Góc vuông: vuong AHB.
- Không bao kịch bản bằng $ … $, không viết LaTeX ngoài nhãn (= 65° hoặc = 65^{\circ}).
- Tên tham số (r, a, h) là chữ thường, không trùng tên lệnh (doan, tia, goc, an, to…).
- Điểm phụ chỉ để dựng thì ẩn bằng an. Tên đường thẳng / tia viết thường (a, b, c, d, x) đặt bằng nhan cho điểm phụ.
- Mọi điểm được dùng phải dựng ở dòng phía trên.

## 5. Ví dụ

Đề: Cho ΔABC nhọn (AB < AC) có D là trung điểm của BC. Trên nửa mặt phẳng bờ BC không chứa A, vẽ tia Bx // AC, Bx cắt tia AD tại E. Trên tia đối của tia AC lấy F sao cho AF = AC. Gọi I là giao điểm của AB và EF.

'''toanviet
B = (0, 0)
C = (6, 0)
A = (2.3, 3.8)
dagiac ABC
D = trungdiem(B, C)
X = tinhtien(B, A, C)        # tia Bx // AC, hướng A → C: khác phía A so với BC
E = giao(B, X, A, D)
X2 = chia(B, E, 1.25)        # đầu tia Bx vẽ quá E một chút
F = doixung(C, A)            # F trên tia đối của tia AC, AF = AC
I = giao(A, B, E, F)
doan AE BX2 AF EF
nhan X2 = x
an X
bang BD DC = 1
bang AF AC = 2
diem D E F I
'''

Đề: Cho tam giác ABC vuông tại A, đường cao AH. Gọi M là trung điểm của AC, K là hình chiếu của H trên AB.

'''toanviet
A = (0, 0)
B = (0, 4)
C = (6, 0)
dagiac ABC
H = chan(A, B, C)
M = trungdiem(A, C)
K = chan(H, A, B)
doan AH HK BM
vuong BAC
vuong AHB
vuong HKA
bang AM MC
'''

Đề: Từ điểm A nằm ngoài đường tròn (O; R) kẻ hai tiếp tuyến AB, AC (B, C là tiếp điểm). Gọi H là giao điểm của OA và BC. Kẻ đường kính BD, AD cắt đường tròn tại điểm thứ hai E.

'''toanviet
r = 3
O = (0, 0)
A = (7, 0)
duongtron O r
B = tiepdiem(A, O, r, 1)
C = tiepdiem(A, O, r, 2)
H = giao(O, A, B, C)
D = doixung(B, O)
E = giaotronkhac(A, D, O, r, D)
doan AB AC OA BC OB OC BD AD BE
vuong OBA
vuong OCA
diem O
'''

Đề (lớp 6): Vẽ đường thẳng xy. Lấy điểm O thuộc xy, điểm A thuộc tia Ox, điểm B thuộc tia Oy sao cho OA = 3 cm, OB = 2 cm.

'''toanviet
X = (-5, 0)
Y = (5, 0)
O = (0, 0)
duongthang XY
nhan X = x
nhan Y = y
A = dat(O, X, 3)
B = dat(O, Y, 2)
ghi OA = 3\,cm
ghi OB = 2\,cm
diem O A B
'''

Đề (lớp 7): Hai đường thẳng a và b bị cắt bởi đường thẳng c tại A và B, góc A1 = góc B1 = 65°. Vẽ đường thẳng d vuông góc với a tại C.

'''toanviet
A1 = (-5, 2)
A2 = (5, 2)
B1 = (-5, -1.2)
B2 = (5, -1.2)
duongthang A1A2
duongthang B1B2
nhan A1 = a
nhan B1 = b
C1 = (-3.5, -3.8)
C2 = (3.5, 4.2)
duongthang C1C2
nhan C1 = c
A = giao(C1, C2, A1, A2)
B = giao(C1, C2, B1, B2)
goc C2 A A2 = 65°
goc A B B2 = 65°
C = chia(A1, A2, 0.7)
H1 = tinhtien(C, A1, A2)
D1 = quay(H1, C, 90)
D2 = quay(H1, C, -90)
duongthang D1D2
nhan D1 = d
vuong D1 C A2
an A2 B2 C2 H1 D2
diem A B C
'''

## 6. Hình không gian

Dùng khối mã có nhãn toanviet-khonggian ('''toanviet-khonggian … '''). Cách viết giống hình phẳng nhưng toạ độ có ba số (x, y, z): x sang phải, y ra phía sau (vào trong trang), z lên trên. Nét khuất ToanViet tự vẽ đứt.

- Đặt đáy nằm ngang (z = 0), đỉnh / mặt trên có z > 0. Thông số đặt tên chữ thường: a = 4, h = 4.5.
- Phép dựng điểm: trungdiem, chia, tinhtien, hbh, doixung, trongtam, giao(A, B, C, D) (hai đường thẳng cắt nhau), chan(M, A, B) (chân vuông góc xuống đường AB), tron(O, r, góc) (đường tròn nằm ngang), và các phép dựng với mặt phẳng ở dưới.
- Mặt phẳng: mp P: A B C (vẽ mặt phẳng qua các điểm), thêm an ở cuối để chỉ dùng dựng, không vẽ: mp Q: S B C an.
  giao(A, B, P): giao của đường thẳng AB với mặt phẳng P; H = chan(S, P) hoặc chanmp(S, P): hình chiếu của S lên mặt phẳng P; doixungmp(M, P).
- Khối: chop S ABCD (hình chóp), langtru ABC A1B1C1 (lăng trụ; đỉnh trên đặt tên A1… rồi nhan A1 = A'), tudien ABCD, khoi ABC, ABD… (đa diện theo các mặt), tru O O1 r, non O S r, noncut O O1 r1 r2, cau O r.
- Lệnh vẽ thêm: doan, netdut, duongthang, tia, vecto, vuong SAB (góc vuông, đỉnh ở giữa), goc, bang, ghi, diem, an, nhan, to (tô mặt) — như hình phẳng.

Ví dụ: Cho hình chóp S.ABCD có đáy ABCD là hình chữ nhật, SA ⊥ (ABCD). Gọi M là trung điểm của SC, O là giao điểm của AC và BD.

'''toanviet-khonggian
a = 4.4
b = 3.6
h = 4
A = (0, 0, 0)
B = (a, 0, 0)
C = (a, b, 0)
D = (0, b, 0)
S = (0, 0, h)
chop S ABCD
O = giao(A, C, B, D)
M = trungdiem(S, C)
doan AC BD OM
vuong SAB SAD
diem O M
'''

## 7. Biểu đồ, sơ đồ theo môn (thống kê, Vật lí, Hoá học, Sinh học)

Dùng khối mã có nhãn toanviet-mon. Dòng đầu "loai: <mẫu>", các dòng sau "trường: giá trị". Trường nhiều dòng (dulieu, kichban, kieuhinh): viết "dulieu:" rồi mỗi dòng dữ liệu ở dòng dưới. Đúng / sai viết co / khong. Số thập phân dùng dấu phẩy trong dữ liệu (0,6).

- Thống kê, xác suất: bangsl (dulieu: mỗi dòng một hàng, ô cách nhau bằng |), bdcot / bdcotkep / bddoan (tieude, dulieu: tên | số [| số], chuoi: tên các dãy cách nhau |, donvi, tentruc, hienso), bdquat (tieude, dulieu: tên | số, chuthich), ghepnhom (dulieu: [a; b) | tần số, dagiac), sodocay (dulieu: tên | xác suất, nhánh con thêm dấu - ở đầu dòng; tich: co).
- Vật lí: machdien (kichban: nút "A = (0, 3)" theo ô lưới; linh kiện "dientro A B = R_1": dientro, bientro, nguon, bopin, den, khoa, khoadong, ampeke, vonke, tudien, cuoncam, diot; dây "day A B"), thaukinh / thaukinh2 (loai: hoitu hoặc phanki; f, d, hv là số cm; ten: AB), sodulieu (dulieu: x | y; tentrucx, tentrucy viết như công thức: t\,(\text{s}); noi: gapkhuc / thang / diem).
- Hoá học: nguyentu (z: kí hiệu hoặc số hiệu, tới 36), cautao (ct: CH3-CH(CH3)-CH2-OH; liên kết đôi =, ba #). Phương trình phản ứng viết bằng công thức LaTeX thường: 2\mathrm{H_2} + \mathrm{O_2} \xrightarrow{t^{\circ}} 2\mathrm{H_2O}.
- Sinh học: sodolai, punnett (p1, p2: kiểu gen viết liền như AaBb; kieuhinh: alen | tính trạng), phahe (dulieu: mỗi dòng một người "mã | nam/nữ | bệnh hoặc mang hoặc để trống | bố+mẹ").

Ví dụ: Biểu đồ cột số học sinh đạt điểm giỏi của hai lớp 7A, 7B ở ba môn.

'''toanviet-mon
loai: bdcotkep
tieude: Số học sinh giỏi
chuoi: Lớp 7A | Lớp 7B
dulieu:
Toán | 12 | 10
Ngữ văn | 8 | 11
Tiếng Anh | 9 | 7
donvi: Số học sinh
hienso: co
'''

Ví dụ: Vật AB cao 2 cm đặt cách thấu kính hội tụ tiêu cự 12 cm một khoảng 30 cm.

'''toanviet-mon
loai: thaukinh
f: 12
d: 30
hv: 2
'''

Ví dụ: Ở đậu Hà Lan, A: hạt vàng, a: hạt xanh. Cho Aa lai với aa.

'''toanviet-mon
loai: sodolai
p1: Aa
p2: aa
kieuhinh:
A | vàng
a | xanh
'''

## 8. Trước khi gửi, tự kiểm tra

Mọi điểm phải nằm trên một nét vẽ. Điểm ở phần kéo dài (chân đường vuông góc rơi ngoài đoạn, giao điểm của hai đường thẳng) thì vẽ nét tới nó bằng thanghang H I K.

BẮT BUỘC: cuối kịch bản hình phẳng, mỗi điều kiện vị trí của đề viết thêm một dòng kiem (không vẽ gì, ToanViet đo lại trên hình và báo nếu sai):

| Viết | Đề nói |
|---|---|
| kiem C tren MB | C nằm trên đoạn (dây) MB; D nằm giữa O và Q: kiem D tren OQ |
| kiem M cung AP O | M trên cung nhỏ AP của đường tròn tâm O |
| kiem AM = CM | hai đoạn bằng nhau |
| kiem OA = r | A thuộc đường tròn tâm O bán kính r |
| kiem K thang HI | K trên đường thẳng HI hoặc trên tia, có thể ở ngoài đoạn ("tren" chỉ dùng khi chắc chắn nằm giữa H và I) |
| kiem AB vuonggoc PQ | vuông góc (song song: kiem AB ssong CD) |

- Mọi điểm dùng trong một dòng đã được dựng ở dòng trước. Tên phép dựng, tên lệnh viết đúng như bảng (không dấu, chữ thường).
- Mọi quan hệ của đề đều có trong kịch bản (song song bằng tinhtien, vuông góc bằng chan / quay 90, giao bằng giao…).
- Hướng đúng: tia đối, nửa mặt phẳng, điểm nằm giữa. Hình không quá dẹt, các điểm không trùng nhau.
- Mỗi điểm trong đề đều có trên hình, đúng tên như đề.
`;
  const text = () => TEXT.replace(/'''/g, '\u0060\u0060\u0060');
  // lệnh nhờ AI CHỈ dựng hình cho một đề (khi ToanViet chưa đọc được đề): lời nhắc + đề, không cần lời giải
  // nhiều câu ("Câu 1. …", "Câu 2. …"): mỗi câu có hình một khối, ghi "Câu n." trên khối để ToanViet đặt đúng chỗ
  const nhoDung = (de) => text() + '\n---\n\n# NHIỆM VỤ\n\nChỉ viết khối mã toanviet (hình phẳng), toanviet-khonggian (hình không gian) hoặc toanviet-mon (biểu đồ, sơ đồ theo môn) cho đề dưới đây, đúng theo hướng dẫn trên. Trả lời bằng chữ, không tự vẽ hình, không tạo ảnh. ' +
    'Đề có nhiều câu thì mỗi câu có hình một khối, ghi "Câu n." ngay trên khối. KHÔNG giải bài, không viết lời giải, không viết gì khác ngoài các khối mã hình.\n\nĐề bài:\n\n' + String(de || '').trim() + '\n';
  // lệnh nhờ AI CHÉP ĐỀ từ tệp PDF / ảnh chụp (đính kèm trong cuộc trò chuyện): đúng nguyên văn, không giải;
  // công thức LaTeX, hình bằng khối kịch bản ở trên; chỗ không đọc rõ đánh dấu [KHÔNG RÕ: …], cuối bài "Tổng số câu: n"
  // để hộp Chuyển đề đối chiếu (src/mod/baigiai.js)
  const CHEP_DE = String.raw`# NHIỆM VỤ: CHÉP ĐỀ SANG VĂN BẢN CHO TOANVIET STUDIO

Tôi gửi kèm tệp PDF / ảnh chụp một đề bài (đề kiểm tra, phiếu bài tập). Hãy CHÉP LẠI ĐỀ thành văn bản để tôi dán vào phần mềm ToanViet Studio, phần mềm sẽ dựng thành tài liệu Word.

## Bắt buộc

1. Chép ĐÚNG NGUYÊN VĂN: giữ nguyên từng chữ, số liệu, đơn vị, tên điểm, thứ tự câu, thứ tự phương án. KHÔNG giải, KHÔNG viết đáp án hay gợi ý, KHÔNG sửa chỗ bạn cho là sai, KHÔNG tóm tắt, KHÔNG bỏ câu nào. Đề có đáp án / lời giải in sẵn thì chép cả phần đó, đặt dưới dòng "Lời giải".
2. Chỗ không đọc rõ (mờ, bị che, viết tay khó đọc): viết [KHÔNG RÕ: chữ bạn đoán]. Không tự bịa nội dung.
3. Không viết lời chào, lời dẫn, nhận xét. Không đặt cả bài trong khối mã.

## Cách trả về: tệp Markdown

- Tạo TỆP Markdown (.md) để tôi tải về, đặt tên de-phan-1.md, de-phan-2.md… Nếu không tạo được tệp, viết thẳng nội dung trong câu trả lời.
- Đề dài (khoảng 4 trang trở lên, hoặc bạn không chép hết được trong một lần trả lời): chia thành nhiều phần theo trang, mỗi lần trả lời MỘT phần. Dòng đầu tiên của mỗi phần ghi đúng dạng:
  [[PHẦN 1/3 – trang 1 đến 4]]
  (1 là số thứ tự phần, 3 là tổng số phần). Chép hết phần đó rồi DỪNG, chờ tôi nhắn "tiếp" mới chép phần sau.
- Câu vắt qua hai trang: chép trọn ở phần trước, phần sau không chép lại. Không chép lặp câu đã chép.
- Đề ngắn chép trong một lần: không cần dòng PHẦN.

## Cách viết

- Dòng đầu: tên đề, bắt đầu bằng "# " (ví dụ: # ĐỀ KIỂM TRA GIỮA HỌC KÌ I – TOÁN 10). Thông tin trường, thời gian làm bài: mỗi thông tin một dòng.
- Phần của đề: dòng bắt đầu bằng "## " (ví dụ: ## PHẦN I. Câu trắc nghiệm nhiều phương án lựa chọn).
- Mỗi câu bắt đầu bằng nhãn đậm đúng như đề: **Câu 1.** nội dung… (hoặc **Bài 1.**).
- Phương án trắc nghiệm: mỗi phương án một dòng, bắt đầu bằng A. B. C. D. Ý của câu đúng / sai, câu nhiều ý: mỗi ý một dòng, bắt đầu bằng a) b) c) d).
- MỌI công thức, kể cả một chữ cái là biến, số có mũ, phân số, căn, góc, vectơ, đơn vị có mũ, viết bằng LaTeX trong $…$; công thức đứng riêng dòng viết $$…$$. Ví dụ: $x^2-5x+6=0$, $\dfrac{1}{2}$, $\sqrt{3}$, $\widehat{ABC}=60^\circ$, $\overrightarrow{AB}$, $9{,}8\ \text{m/s}^2$. Hệ phương trình dùng \begin{cases} … \end{cases}. Không dùng kí tự như ², √, ≤ ngoài công thức.
- Số thập phân giữ dấu phẩy như đề: $2{,}5$.
- Hoá học: công thức chất viết $\mathrm{H_2SO_4}$, $\mathrm{Fe^{3+}}$; phương trình phản ứng viết $$2\mathrm{H_2} + \mathrm{O_2} \xrightarrow{t^\circ} 2\mathrm{H_2O}$$.
- Bảng (bảng số liệu, bảng tần số, bảng biến thiên, bảng xét dấu): viết thành bảng Markdown (dòng bắt đầu bằng |), công thức trong ô vẫn để trong $…$. Bảng biến thiên: dùng ↗ ↘ cho mũi tên.
- Hình vẽ trong đề: vẽ lại bằng khối kịch bản ToanViet theo HƯỚNG DẪN VẼ HÌNH ở dưới, đặt khối ngay dưới câu có hình (hình học phẳng: '''toanviet; hình không gian: '''toanviet-khonggian; biểu đồ, mạch điện, thấu kính, sơ đồ lai…: '''toanviet-mon). Đặt điểm, số liệu đúng như hình trong đề.
- Hình không vẽ được bằng kịch bản (ảnh chụp, tranh minh hoạ, hình phức tạp): viết một dòng [HÌNH: mô tả ngắn hình trong đề].
- Dòng cuối cùng của cả đề (phần cuối cùng nếu chia phần): Tổng số câu: n (n là số câu trong cả đề, đếm theo nhãn Câu / Bài).

---

`;
  const chepDe = () => CHEP_DE.replace(/'''/g, '```') + text();
  // cài MỘT LẦN làm hướng dẫn của Gem (Gemini): sau đó mỗi đề chỉ việc gửi ảnh hoặc chữ, không phải dán lệnh.
  // AI chép đề (giữa [ĐỀ] … [/ĐỀ]) rồi dựng hình; ToanViet tách đề ra để đo lại hình
  const gem = () => text() + '\n---\n\n# NHIỆM VỤ (áp dụng cho MỌI tin nhắn trong cuộc trò chuyện)\n\nNgười dùng là giáo viên. Mỗi tin nhắn là MỘT đề hình: ảnh chụp hoặc chữ, không cần kèm lời yêu cầu. Luôn trả lời đúng hai phần, không chào hỏi, không viết gì khác:\n\n' +
    '1. Đề chép NGUYÊN VĂN, đặt giữa hai dòng như sau (chỗ trong ảnh không đọc rõ viết [KHÔNG RÕ: chữ đoán]):\n[ĐỀ]\n…\n[/ĐỀ]\n\n' +
    '2. MỘT khối mã toanviet (hoặc toanviet-khonggian) dựng đúng hình của đề đó theo hướng dẫn trên. Hình phẳng: mỗi điều kiện vị trí của đề thêm một dòng kiem.\n\n' +
    'Ảnh có nhiều câu: chỉ làm câu đầu tiên có hình, trừ khi người dùng ghi rõ số câu. Người dùng gửi lại lỗi ToanViet báo: sửa và trả lại đủ cả hai phần. Nếu tin nhắn chỉ là lời dặn này, chưa có đề nào: trả lời đúng một câu "Đã sẵn sàng, thầy cô gửi đề." rồi chờ.\n\nKHÔNG giải bài. Trả lời bằng chữ, không tạo ảnh.\n';
  function tachDe(t) {
    const s = String(t || ''), m = /(?:\*\*)?\\?\[\s*ĐỀ\s*\\?\](?:\*\*)?([\s\S]*?)(?:\*\*)?\\?\[\s*\/\s*ĐỀ\s*\\?\](?:\*\*)?/i.exec(s.normalize('NFC'));
    if (!m) return { de: '', conLai: s };
    const n = s.normalize('NFC');
    return { de: m[1].trim(), conLai: n.slice(0, m.index) + n.slice(m.index + m[0].length) };
  }

  const api = { text, nhoDung, chepDe, gem, tachDe };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.LoiNhacAI = api;
})(this);

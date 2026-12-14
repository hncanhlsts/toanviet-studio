# Từ điển ánh xạ đề hình học → hình vẽ ToanViet

Tệp này sinh tự động từ `src/ngan-hang-hinh.js` (`node build/tao-ngan-hang.js`). Mỗi dòng là một **ý hình học**: *câu chữ trong đề* → *ràng buộc hình học* → *quy tắc xác định vị trí* (cách ToanViet dựng). Mọi cách viết trong cột đầu đã được `test/kiem-ngan-hang.js` kiểm: đưa vào đề mẫu, vẽ, đo lại toạ độ xem ràng buộc có đúng không (hiện mọi dòng đạt).

**Nguyên tắc:** hình chỉ được vẽ từ **phần đề bài**. Lời giải chỉ được thêm những điểm nó tự dựng (“Gọi E = AB ∩ CD”, “Kẻ AH ⊥ BC”, “Qua M kẻ …”). Điểm đề không đủ dữ kiện để xác định được đặt tạm vào “chỗ trống” hợp lý và được báo trong khung Thuộc tính.

## 1. Quy trình 4 bước đọc đề và lập thứ tự dựng

1. **Tách đề thành mệnh đề đơn** theo dấu chấm và các cụm “Cho…”, “Lấy…”, “Kẻ…”, “Gọi…”, “Qua … kẻ …”. (ToanViet: `DeHinh` tách câu, chuẩn hoá cách nói đồng nghĩa trước — ví dụ “đối xứng với B qua trung điểm AC”, “các đường cao BM, CN cắt nhau tại H”.)
2. **Tra từ điển** (các mục 2–6 bên dưới): mỗi mệnh đề cho ra một đối tượng mới và danh sách đối tượng đầu vào mà nó phụ thuộc.
3. **Sắp xếp cây phụ thuộc:** đối tượng gốc (tự do: tam giác, đường tròn, điểm cho trước) dựng trước; đối tượng phụ thuộc chỉ dựng sau khi mọi đầu vào đã có toạ độ. Điểm phải thoả hai điều kiện thì quy về giao hai quỹ tích (đường–đường, đường–tròn, tròn–tròn).
4. **Dựng và kiểm ngoại lệ:** chạy từng bước theo thứ tự; gặp suy biến (hai đường song song không cắt nhau, tiếp tuyến không tồn tại, hai đường tròn không cắt…) thì báo thiếu/đặt tạm thay vì vẽ sai. Sau cùng, nếu có lời giải, `DoiChieuHinh` đo lại các khẳng định của lời giải trên toạ độ thật để phát hiện hình lệch.

Mọi quy tắc đều quy về ba phép dựng cơ bản: đường thẳng qua hai điểm; đường tròn biết tâm và bán kính; giao điểm của hai đường.

Ví dụ: đề “Cho đường tròn (O; R). Từ điểm M nằm ngoài (O) vẽ hai tiếp tuyến MA, MB. Đường thẳng qua O vuông góc với AB cắt AB tại H.” → (1) đường tròn (O; R) là gốc; (2) M nằm ngoài, OM > R; (3) I = trung điểm OM, đường tròn (I; IO) cắt (O) tại A, B (tiếp điểm); (4) H = chân đường vuông góc hạ từ O xuống AB.

## 2. Điểm, đoạn thẳng, đường thẳng: trung điểm, chia tỉ số, giao điểm, đối xứng, song song, hình chiếu

#### Trung điểm

*(bối cảnh: Cho tam giác ABC.)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Gọi M là trung điểm của BC.<br>Gọi M là trung điểm cạnh BC.<br>Gọi M là trung điểm BC.<br>Lấy M là trung điểm của đoạn thẳng BC.<br>Cho M là trung điểm của BC.<br>Điểm M là trung điểm của cạnh BC.<br>Gọi M là trung điểm của cạnh BC của tam giác. | M là trung điểm của BC (M ∈ BC, MB = MC = ½·BC) | M = trung điểm của đoạn BC — lệnh: M = trungdiem(B, C) |

*(bối cảnh: Cho tam giác ABC.)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Gọi M, N lần lượt là trung điểm của AB, AC.<br>Gọi M và N lần lượt là trung điểm của các cạnh AB và AC.<br>Gọi M là trung điểm của AB, N là trung điểm của AC.<br>Cho M, N lần lượt là trung điểm các cạnh AB, AC. | M là trung điểm của AB (M ∈ AB, MA = MB = ½·AB); N là trung điểm của AC (N ∈ AC, NA = NC = ½·AC) | M = trung điểm của đoạn AB; N = trung điểm của đoạn AC — lệnh: M = trungdiem(A, B) ; N = trungdiem(A, C) |

*(bối cảnh: Cho tam giác ABC.)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Lấy điểm M chia đôi đoạn thẳng BC.<br>M chia đôi BC.<br>Điểm M chia đôi cạnh BC. | M là trung điểm của BC (M ∈ BC, MB = MC = ½·BC) | M = trung điểm của đoạn BC — lệnh: M = trungdiem(B, C) |

*(bối cảnh: Cho tam giác ABC.)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Điểm M sao cho vectơ MB + vectơ MC = vectơ 0.<br>Điểm M thỏa mãn MB + MC = 0. | M là trung điểm của BC (M ∈ BC, MB = MC = ½·BC) | M = trung điểm của đoạn BC — lệnh: M = trungdiem(B, C) |

#### Đường cao, hình chiếu

*(bối cảnh: Cho tam giác ABC.)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Kẻ đường cao AH (H ∈ BC).<br>Gọi AH là đường cao của tam giác ABC.<br>Từ A kẻ AH ⊥ BC tại H.<br>Kẻ AH vuông góc với BC (H thuộc BC).<br>Vẽ đường cao AH của tam giác ABC.<br>Gọi H là chân đường cao hạ từ A.<br>Gọi H là hình chiếu vuông góc của A trên BC.<br>Kẻ AH ⊥ BC tại H.<br>Đường cao AH của tam giác ABC.<br>Kẻ đường cao AH của ΔABC (H nằm trên BC). | H ∈ BC và AH ⊥ BC (H là hình chiếu của A) | H = chân đường vuông góc hạ từ A xuống đường BC — lệnh: H = chan(A, B, C) |

*(bối cảnh: Cho tam giác ABC.; cần có sẵn: Gọi M là điểm bất kì trên cạnh BC.)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Gọi H, K lần lượt là hình chiếu của M trên AB, AC.<br>Kẻ MH ⊥ AB tại H, MK ⊥ AC tại K.<br>Gọi H và K lần lượt là hình chiếu vuông góc của M lên AB và AC. | H ∈ AB và MH ⊥ AB (H là hình chiếu của M); K ∈ AC và MK ⊥ AC (K là hình chiếu của M) | H = chân đường vuông góc hạ từ M xuống đường AB; K = chân đường vuông góc hạ từ M xuống đường AC — lệnh: H = chan(M, A, B) ; K = chan(M, A, C) |

*(bối cảnh: Cho tam giác ABC.)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Kẻ các đường cao BM ⊥ AC (M ∈ AC) và CN ⊥ AB (N ∈ AB) cắt nhau tại H.<br>Các đường cao BM và CN của tam giác ABC cắt nhau tại H.<br>Kẻ BM ⊥ AC (M ∈ AC) và CN ⊥ AB (N ∈ AB). Hai đường cao này cắt nhau tại H. | M ∈ AC và BM ⊥ AC (M là hình chiếu của B); N ∈ AB và CN ⊥ AB (N là hình chiếu của C); H là trực tâm tam giác ABC | hai đường cao BM, CN cắt nhau tại H |

*(bối cảnh: Cho tam giác ABC.)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Gọi M, N, P tương ứng là các chân đường cao của tam giác ABC kẻ từ A, B, C.<br>Gọi M, N, P lần lượt là chân các đường cao hạ từ A, B, C.<br>Kẻ các đường cao AM, BN, CP của tam giác ABC. | M ∈ BC và AM ⊥ BC (M là hình chiếu của A); N ∈ AC và BN ⊥ AC (N là hình chiếu của B); P ∈ AB và CP ⊥ AB (P là hình chiếu của C) | M, N, P = chân ba đường cao |

#### Điểm chia đoạn theo tỉ số

*(bối cảnh: Cho tam giác ABC.)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Lấy điểm D thuộc cạnh BC sao cho BD = 2DC.<br>Trên cạnh BC lấy điểm D sao cho BD = 2DC.<br>Gọi D là điểm trên cạnh BC sao cho BD = 2DC.<br>Gọi D là điểm thuộc đoạn BC sao cho BD = 2/3 BC.<br>Điểm D nằm trên cạnh BC sao cho DC = BD/2.<br>Lấy D trên BC sao cho BD/BC = 2/3.<br>Gọi D là điểm trên cạnh BC sao cho BD : DC = 2 : 1.<br>Lấy điểm D trên cạnh BC sao cho vectơ BD = 2vectơ DC. | D ∈ BC, BD = 0.67·BC | D = điểm chia đoạn BC theo tỉ số 0.667 tính từ B — lệnh: D = chia(B, C, 0.667) |

#### Điểm thuộc cạnh (vị trí tuỳ ý)

*(bối cảnh: Cho tam giác ABC.)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Lấy điểm D bất kì trên cạnh BC.<br>Gọi D là điểm thuộc cạnh BC (D ≠ B, C).<br>Trên cạnh BC lấy điểm D (D khác B và C).<br>Gọi D là một điểm nằm giữa B và C.<br>Điểm D nằm giữa hai điểm B và C.<br>Cho D là điểm trên đoạn BC. | D nằm giữa B và C (thẳng hàng, thuộc đoạn BC) | D = điểm chia đoạn BC theo tỉ số 0.4 tính từ B — lệnh: D = chia(B, C, 0.4) |

*(bối cảnh: Cho tam giác ABC.)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Ba điểm B, C, E thẳng hàng sao cho C nằm giữa B và E.<br>Lấy điểm E sao cho B, C, E thẳng hàng và C nằm giữa B và E. | E nằm trên đường thẳng BC; C nằm giữa B và E (thẳng hàng, thuộc đoạn BE) | E = chia(B, C, 1.6) (E ở phần kéo dài về phía C) |

#### Đường thẳng qua một điểm song song

*(bối cảnh: Cho tam giác ABC.; cần có sẵn: Gọi M là trung điểm của AB.)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Qua M kẻ đường thẳng song song với BC cắt AC tại N.<br>Từ M kẻ MN ∥ BC (N ∈ AC).<br>Qua M kẻ MN song song với BC (N thuộc AC).<br>Kẻ MN song song với BC với N thuộc cạnh AC.<br>Qua M vẽ đường thẳng song song BC, cắt cạnh AC tại N. | MN ∥ BC; N nằm trên đường thẳng AC | N: MN ∥ BC, N ∈ AC |

*(bối cảnh: Cho tam giác ABC.)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Qua A vẽ tia Ax song song với BC và nằm khác phía với điểm C đối với đường thẳng AB. Trên tia Ax lấy điểm E sao cho AE = BC.<br>Qua A kẻ tia Ax song song với BC, nằm khác phía với C đối với AB. Trên tia Ax lấy E sao cho AE = BC. | AE ∥ BC; AE = BC; E và C nằm khác phía đối với đường thẳng AB | E trên tia Ax ∥ BC, khác phía C đối với AB |

*(bối cảnh: Cho tam giác ABC.)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Đường thẳng d cắt AB, AC lần lượt tại M, N sao cho MN ∥ BC.<br>Một đường thẳng cắt AB, AC lần lượt tại M và N sao cho MN ∥ BC. | M nằm trên đường thẳng AB; N nằm trên đường thẳng AC; MN ∥ BC | M thuộc AB, qua M kẻ đường thẳng ∥ BC cắt AC tại N |

#### Giao điểm hai đường thẳng

*(bối cảnh: Cho tam giác ABC.; cần có sẵn: Gọi M là trung điểm của AB. Gọi N là trung điểm của AC.)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Gọi I là giao điểm của BN và CM.<br>Gọi I = BN ∩ CM.<br>BN cắt CM tại I.<br>Hai đường thẳng BN và CM cắt nhau tại I.<br>Gọi I là giao của BN và CM. | I ∈ BN và I ∈ CM (giao điểm duy nhất) | I = giao điểm của đường BN và đường CM — lệnh: I = giao(B, N, C, M) |

*(bối cảnh: Cho tam giác ABC.; cần có sẵn: Lấy điểm P nằm trong tam giác ABC.)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Các đường thẳng AP, BP, CP cắt các cạnh đối diện lần lượt tại I, E, F.<br>Các tia AP, BP, CP cắt BC, CA, AB lần lượt tại I, E, F.<br>Các đường thẳng AP, BP, CP cắt các cạnh BC, CA, AB theo thứ tự tại I, E, F. | I ∈ AP và I ∈ BC (giao điểm duy nhất); E ∈ BP và E ∈ CA (giao điểm duy nhất); F ∈ CP và F ∈ AB (giao điểm duy nhất) | I, E, F = giao các đường AP, BP, CP với cạnh đối diện |

*(bối cảnh: Cho tam giác ABC.; cần có sẵn: Gọi G là trọng tâm tam giác ABC.)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Gọi M là giao điểm của tia AG và cạnh BC.<br>Gọi M là giao điểm của đường thẳng AG và đoạn thẳng BC. | M ∈ AG và M ∈ BC (giao điểm duy nhất) | M = giao của tia AG và cạnh BC |

*(bối cảnh: Cho tam giác ABC.)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Đường trung trực của đoạn thẳng BC cắt AC tại M.<br>Đường trung trực của BC cắt cạnh AC tại M. | MB = MC; M nằm trên đường thẳng AC | M = giao điểm của đường trung trực BCAC và đường undefinedundefined — lệnh: M = giao(trung trực BC, AC) |

#### Điểm đối xứng, tia đối

*(bối cảnh: Cho tam giác ABC.; cần có sẵn: Gọi M là trung điểm của BC.)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Gọi D là điểm đối xứng của A qua M.<br>Lấy D đối xứng với A qua M.<br>Trên tia đối của tia MA lấy điểm D sao cho MD = MA.<br>Kéo dài AM một đoạn MD = MA. | M là trung điểm của AD (M ∈ AD, MA = MD = ½·AD) | D = đối xứng của A qua M |

*(bối cảnh: Cho tam giác ABC.)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Trên tia đối của tia BA lấy điểm D sao cho BD = BA.<br>Lấy D thuộc tia đối của tia BA sao cho BD = BA.<br>Kéo dài AB về phía B một đoạn BD = AB. | B là trung điểm của AD (B ∈ AD, BA = BD = ½·AD) | D: B là trung điểm AD |

*(bối cảnh: Cho tam giác ABC.; cần có sẵn: Gọi M là trung điểm của BC.)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Gọi D là điểm đối xứng của A qua tâm M.<br>Lấy D là điểm đối xứng với A qua điểm M.<br>D và A đối xứng nhau qua điểm M. | M là trung điểm của AD (M ∈ AD, MA = MD = ½·AD) | D = điểm đối xứng của A qua M — lệnh: D = doixung(A, M) |

#### Hai đoạn thẳng chung trung điểm

*(câu mở đầu tự đề cập hình)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Cho hai đoạn thẳng AB và MN cắt nhau tại trung điểm O của mỗi đoạn.<br>Cho hai đoạn thẳng AB và MN có chung trung điểm O.<br>Cho hai đoạn thẳng AB và MN cắt nhau tại O. Biết O là trung điểm của AB và MN.<br>Cho O là trung điểm của hai đoạn thẳng AB và MN. | O là trung điểm của AB (O ∈ AB, OA = OB = ½·AB); O là trung điểm của MN (O ∈ MN, OM = ON = ½·MN) | O trung điểm cả AB và MN |

#### Điểm đối xứng

*(bối cảnh: Cho tam giác ABC.)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Gọi M là điểm đối xứng với B qua trung điểm của AC.<br>Lấy điểm M đối xứng với B qua trung điểm AC.<br>Gọi M là điểm đối xứng của B qua trung điểm cạnh AC. | AB ∥ CM; AB = CM | M = A + C − B |

#### Điểm cách một điểm cho trước

*(bối cảnh: Cho tam giác ABC.; cần có sẵn: Kẻ đường cao AH của tam giác ABC.)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Trên đường thẳng qua H vuông góc với BC, lấy điểm M sao cho HM = BC.<br>Trên đường thẳng qua H và vuông góc với BC lấy điểm M sao cho HM = BC. | HM ⊥ BC; HM = BC | M trên đường vuông góc với BC tại H, HM = BC |

## 3. Góc, tia phân giác, đường đặc biệt trong tam giác

#### Trung tuyến

*(bối cảnh: Cho tam giác ABC.)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Kẻ trung tuyến AM.<br>Gọi AM là đường trung tuyến của tam giác ABC.<br>Gọi M là trung điểm của BC, nối AM.<br>Vẽ trung tuyến AM của tam giác ABC.<br>Trung tuyến AM của tam giác ABC (M ∈ BC). | M là trung điểm của BC (M ∈ BC, MB = MC = ½·BC) | M = trungdiem(B, C) ; doan AM |

#### Phân giác

*(bối cảnh: Cho tam giác ABC.)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Kẻ tia phân giác AM của góc BAC (M ∈ BC).<br>Gọi AM là đường phân giác trong của tam giác ABC.<br>Tia phân giác của góc A cắt BC tại M.<br>Kẻ phân giác AM của ΔABC (M thuộc BC).<br>Tia phân giác góc BAC cắt cạnh BC tại M.<br>Gọi M là chân đường phân giác kẻ từ A. | AM là phân giác góc BAC (∠BAM = ∠MAC), M ∈ BC | M = phân giác từ A cắt BC |

*(bối cảnh: Cho tam giác ABC.)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Tia phân giác của góc B và tia phân giác của góc C cắt nhau tại I.<br>Các tia phân giác của góc B và góc C cắt nhau tại I.<br>Gọi I là giao điểm của hai tia phân giác góc B và góc C.<br>Gọi I là giao điểm các tia phân giác của góc B và góc C. | I cách đều ba cạnh tam giác ABC (tâm đường tròn nội tiếp) | I = giao hai tia phân giác (tâm nội tiếp) |

*(bối cảnh: Cho tam giác ABC.)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Gọi M là chân đường phân giác trong góc A.<br>Gọi M là giao điểm của phân giác góc A với BC.<br>Gọi M là giao điểm của đường phân giác trong của góc A với cạnh BC. | AM là phân giác góc BAC (∠BAM = ∠MAC), M ∈ BC | M = chân phân giác trong góc A |

*(bối cảnh: Cho tam giác ABC.; cần có sẵn: Gọi I là chân đường phân giác trong góc A.)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Kẻ tia phân giác ngoài tại đỉnh A cắt đường thẳng BC tại M.<br>Phân giác ngoài của góc A cắt BC tại M.<br>Đường phân giác ngoài tại A của tam giác ABC cắt đường thẳng BC tại M. | AM ⊥ AI; M nằm trên đường thẳng BC | M = giao(A, Z, B, C), AZ ⊥ phân giác trong |

#### Trọng tâm, trực tâm, tâm đường tròn

*(bối cảnh: Cho tam giác ABC.)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Gọi G là trọng tâm tam giác ABC.<br>Gọi G là trọng tâm của ΔABC.<br>Cho G là trọng tâm tam giác ABC.<br>G là trọng tâm của tam giác ABC. | G là trọng tâm tam giác ABC (giao ba trung tuyến) | G = trọng tâm tam giác ABC — lệnh: G = trongtam(A, B, C) |

*(bối cảnh: Cho tam giác ABC.)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Gọi H là trực tâm tam giác ABC.<br>Gọi H là trực tâm của ΔABC.<br>Cho H là trực tâm của tam giác ABC. | H là trực tâm tam giác ABC | H = trực tâm |

*(bối cảnh: Cho tam giác ABC.)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Gọi O là tâm đường tròn ngoại tiếp tam giác ABC.<br>Gọi O là tâm đường tròn ngoại tiếp ΔABC.<br>Gọi (O) là đường tròn ngoại tiếp tam giác ABC. | OA = OB = OC (A, B, C cùng nằm trên đường tròn tâm O) | O = tâm ngoại tiếp |

*(câu mở đầu tự đề cập hình)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Cho tam giác ABC nội tiếp đường tròn (O).<br>Cho tam giác ABC nội tiếp đường tròn tâm O.<br>Cho đường tròn (O) ngoại tiếp tam giác ABC.<br>Tam giác ABC nội tiếp đường tròn (O; R). | OA = OB = OC (A, B, C cùng nằm trên đường tròn tâm O) | đường tròn ngoại tiếp tam giác |

*(bối cảnh: Cho tam giác ABC.)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Đường trung trực của AB và đường trung trực của AC cắt nhau tại O.<br>Các đường trung trực của AB và AC cắt nhau tại O.<br>Gọi O là giao điểm của đường trung trực cạnh AB và đường trung trực cạnh AC. | OA = OB = OC (A, B, C cùng nằm trên đường tròn tâm O) | O = giao hai đường trung trực |

*(bối cảnh: Cho tam giác ABC.)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Gọi M là giao điểm ba đường trung trực của tam giác.<br>M là giao điểm của ba đường trung trực của tam giác ABC. | MA = MB = MC (A, B, C cùng nằm trên đường tròn tâm M) | M = tâm đường tròn ngoại tiếp tam giác ABC — lệnh: M = tamngoai(A, B, C) |

*(bối cảnh: Cho tam giác ABC.)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Gọi M là giao điểm ba đường phân giác của tam giác.<br>Gọi M là giao điểm của ba đường phân giác trong của tam giác ABC. | M cách đều ba cạnh tam giác ABC (tâm đường tròn nội tiếp) | M = tâm đường tròn nội tiếp tam giác ABC — lệnh: M = tamnoi(A, B, C) |

*(bối cảnh: Cho tam giác ABC.)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Gọi M là giao điểm ba đường cao của tam giác.<br>Gọi M là giao điểm của ba đường cao của tam giác ABC. | M là trực tâm tam giác ABC | M = trực tâm tam giác ABC — lệnh: M = tructam(A, B, C) |

*(bối cảnh: Cho tam giác ABC.)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Gọi M là giao điểm ba đường trung tuyến của tam giác.<br>Gọi M là giao điểm của ba đường trung tuyến của tam giác ABC. | M là trọng tâm tam giác ABC (giao ba trung tuyến) | M = trọng tâm tam giác ABC — lệnh: M = trongtam(A, B, C) |

*(bối cảnh: Cho tam giác ABC.)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Điểm M sao cho vectơ MA + vectơ MB + vectơ MC = vectơ 0.<br>Điểm M thỏa mãn MA + MB + MC = 0. | M là trọng tâm tam giác ABC (giao ba trung tuyến) | M = trọng tâm tam giác ABC — lệnh: M = trongtam(A, B, C) |

#### Góc, tia

*(câu mở đầu tự đề cập hình)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Cho góc xOy khác góc bẹt. Trên Ox lấy điểm A, trên Oy lấy điểm B sao cho OA = OB.<br>Cho góc xOy. Lấy A thuộc tia Ox, B thuộc tia Oy sao cho OA = OB. | OA = OB | OA = OB |

## 4. Tam giác, tứ giác đặc biệt và hình dựng thêm

#### Dạng tam giác đặc biệt

*(câu mở đầu tự đề cập hình)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Cho tam giác ABC vuông tại A.<br>Cho ΔABC vuông tại A.<br>Cho tam giác ABC có góc A = 90°.<br>Tam giác ABC vuông ở A.<br>Cho tam giác ABC có góc A bằng 90°.<br>Cho tam giác vuông ABC ( góc A = 90° ).<br>Cho tam giác ABC có AB ⊥ AC.<br>Cho tam giác ABC vuông tại A có AB = 3 cm, AC = 4 cm.<br>Cho ΔABC có góc BAC = 90°. | AB ⊥ AC | tam giác vuông tại A |

*(câu mở đầu tự đề cập hình)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Cho tam giác ABC cân tại A.<br>Cho ΔABC cân ở A.<br>Cho tam giác ABC có AB = AC.<br>Cho tam giác cân ABC (cân tại A).<br>Cho tam giác ABC cân tại A có AB = AC = 5 cm. | AB = AC | tam giác cân tại A |

*(câu mở đầu tự đề cập hình)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Cho tam giác ABC vuông cân tại A.<br>Cho ΔABC vuông cân tại A.<br>Cho tam giác ABC vuông tại A và AB = AC. | AB ⊥ AC; AB = AC | tam giác vuông cân tại A |

*(câu mở đầu tự đề cập hình)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Cho tam giác đều ABC cạnh a.<br>Cho ΔABC đều cạnh a.<br>Cho tam giác ABC đều có cạnh bằng 6 cm.<br>Cho tam giác ABC có AB = BC = CA = a. | AB = BC; BC = CA | tam giác đều |

*(câu mở đầu tự đề cập hình)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Cho tam giác ABC có góc B = 60°.<br>Cho tam giác ABC có góc B bằng 60°.<br>Cho ΔABC có góc ABC = 60°.<br>Cho tam giác ABC có góc ABC = 60° và AB = 5 cm. | ∠ABC = 60° | góc B = 60° |

#### Tứ giác đặc biệt

*(câu mở đầu tự đề cập hình)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Cho hình bình hành ABCD.<br>Cho hình bình hành ABCD có AB = 6 cm, AD = 4 cm.<br>Cho tứ giác ABCD là hình bình hành.<br>Cho hình bình hành ABCD tâm O.<br>Cho tứ giác ABCD có AB ∥ CD và AD ∥ BC. | AB ∥ DC; AD ∥ BC | hình bình hành ABCD |

*(câu mở đầu tự đề cập hình)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Cho hình chữ nhật ABCD có AB = 8 cm, BC = 6 cm.<br>Cho hình chữ nhật ABCD.<br>Cho tứ giác ABCD là hình chữ nhật.<br>Cho hình chữ nhật ABCD có AB = 2a, AD = a. | AB ⊥ AD; AB ∥ DC; AD ∥ BC | hình chữ nhật ABCD |

*(câu mở đầu tự đề cập hình)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Cho hình vuông ABCD cạnh a.<br>Cho hình vuông ABCD có cạnh bằng 4 cm.<br>Cho tứ giác ABCD là hình vuông cạnh a. | AB ⊥ AD; AB = AD; AB ∥ DC | hình vuông ABCD |

*(câu mở đầu tự đề cập hình)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Cho hình thang ABCD (AB ∥ CD).<br>Cho hình thang ABCD có hai đáy AB và CD.<br>Cho hình thang ABCD có AB // CD.<br>Cho hình thang ABCD với đáy lớn AB, đáy nhỏ CD. | AB ∥ DC | hình thang ABCD (AB ∥ CD) |

*(câu mở đầu tự đề cập hình)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Cho hình thang vuông ABCD vuông tại A và D.<br>Cho hình thang ABCD (AB ∥ CD) vuông tại A và D.<br>Cho hình thang ABCD vuông tại A và D có AB = 2a, CD = a. | AB ∥ DC; AB ⊥ AD | hình thang vuông tại A, D |

*(câu mở đầu tự đề cập hình)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Cho hình thang cân ABCD đáy AB, CD (AB ∥ CD).<br>Cho hình thang cân ABCD có AB ∥ CD.<br>Cho hình thang cân ABCD với hai đáy AB và CD. | AB ∥ CD; AD = BC; AC = BD | hình thang cân ABCD (AB ∥ CD), B đối xứng A qua trung trực CD |

*(câu mở đầu tự đề cập hình)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Cho hình thoi ABCD tâm O.<br>Cho hình thoi ABCD, hai đường chéo cắt nhau tại O. | AB = BC; BC = CD; AC ⊥ BD; O là trung điểm của AC (O ∈ AC, OA = OC = ½·AC) | hình thoi ABCD tâm O: A, C đối xứng qua O; B, D đối xứng qua O; AC ⊥ BD |

#### Dựng tam giác đều, vuông cân về một phía

*(bối cảnh: Cho tam giác ABC.)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Trên nửa mặt phẳng bờ AB không chứa C, dựng tam giác đều ABM.<br>Về phía ngoài tam giác ABC, dựng tam giác đều ABM.<br>Vẽ tam giác đều ABM (M và C nằm khác phía đối với đường thẳng AB).<br>Trên nửa mặt phẳng bờ AB không chứa điểm C, vẽ tam giác ABM đều.<br>Dựng ra phía ngoài tam giác đều ABM có cạnh AB. | AB = AM; AB = BM; M và C nằm khác phía đối với đường thẳng AB | M = quay(B, A, 60) về phía ngoài |

*(bối cảnh: Cho tam giác ABC.)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Trên các nửa mặt phẳng bờ AB không chứa C và bờ AC không chứa B, lần lượt dựng các tam giác đều ABM và ACN.<br>Về phía ngoài tam giác ABC, dựng các tam giác đều ABM và ACN.<br>Dựng ra phía ngoài hai tam giác đều ABM và ACN. | AB = BM; AC = CN; M và C nằm khác phía đối với đường thẳng AB; N và B nằm khác phía đối với đường thẳng AC | M, N = tam giác đều dựng ngoài AB, AC |

*(bối cảnh: Cho tam giác ABC.)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Lấy điểm M trên cạnh BC (M ≠ B, C). Trên nửa mặt phẳng bờ BC chứa A, vẽ các tam giác đều BME và CMN.<br>Lấy điểm M nằm trên cạnh BC. Trên nửa mặt phẳng bờ BC chứa A, dựng các tam giác đều BME và CMN. | BM = BE; BM = ME; CM = CN; CM = MN; E và A nằm cùng phía đối với đường thẳng BC; N và A nằm cùng phía đối với đường thẳng BC | hai tam giác đều BME, CMN cùng phía với A |

*(bối cảnh: Cho tam giác ABC.)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Trên nửa mặt phẳng bờ AB không chứa C, vẽ tam giác ABM vuông cân tại A.<br>Trên nửa mặt phẳng bờ AB không chứa C, vẽ tam giác ABM vuông cân tại A (AM = AB, widehat{MAB} = 90°).<br>Về phía ngoài tam giác ABC, dựng tam giác ABM vuông cân tại A. | AB = AM; AB ⊥ AM; M và C nằm khác phía đối với đường thẳng AB | M = quay(B, A, 90) về phía ngoài |

*(bối cảnh: Cho tam giác ABC.)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Trên nửa mặt phẳng bờ AB không chứa C, vẽ tam giác ABM vuông cân tại A; trên nửa mặt phẳng bờ AC không chứa B, vẽ tam giác ACN vuông cân tại A.<br>Về phía ngoài tam giác ABC, dựng các tam giác ABM và ACN vuông cân tại A. | AB = AM; AB ⊥ AM; AC = AN; AC ⊥ AN; M và C nằm khác phía đối với đường thẳng AB; N và B nằm khác phía đối với đường thẳng AC | M, N = tam giác vuông cân dựng ngoài AB, AC |

#### Hai tam giác bằng nhau

*(câu mở đầu tự đề cập hình)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Cho tam giác ABC và tam giác MNP có AB = MN, BC = NP, AC = MP.<br>Cho hai tam giác ABC và MNP có AB = MN, BC = NP, CA = PM. | AB = MN; BC = NP; AC = MP | tam giác MNP là bản sao của ABC |

*(bối cảnh: Cho tam giác ABC.)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Dựng tam giác A'B'C' đồng dạng với tam giác ABC theo tỉ số đồng dạng k = 2.<br>Vẽ tam giác A'B'C' đồng dạng với tam giác ABC theo tỉ số k = 2. | A'B' ∥ AB; A'C' ∥ AC | A'B'C' đồng dạng ABC tỉ số k: B' = A' + k·AB, C' = A' + k·AC (đặt bên phải) |

#### Dựng hình bình hành

*(bối cảnh: Cho tam giác ABC.)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Vẽ hình bình hành ABMN.<br>Dựng hình bình hành ABMN. | AB ∥ MN; BM ∥ NA | hình bình hành ABMN |

*(bối cảnh: Cho tam giác ABC.; cần có sẵn: Gọi M là trung điểm của BC.)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Vẽ hình bình hành ABMN.<br>Dựng thêm hình bình hành ABMN. | AB ∥ MN; BM ∥ NA | N = A + M − B |

## 5. Đường tròn, tiếp tuyến, vị trí tương đối

#### Đường tròn

*(câu mở đầu tự đề cập hình)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Cho đường tròn (O) đường kính AB.<br>Cho đường tròn tâm O đường kính AB.<br>Cho nửa đường tròn tâm O đường kính AB.<br>Cho đường tròn (O; R) có đường kính AB. | O là trung điểm của AB (O ∈ AB, OA = OB = ½·AB) | đường tròn đường kính AB |

*(câu mở đầu tự đề cập hình)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Cho đường tròn (O) đường kính AB. Gọi C là điểm thuộc đường tròn (O).<br>Cho đường tròn (O) đường kính AB. Lấy điểm C trên đường tròn (C ≠ A, B).<br>Cho nửa đường tròn tâm O đường kính AB. Lấy điểm C thuộc nửa đường tròn đó. | O là trung điểm của AB (O ∈ AB, OA = OB = ½·AB); OA = OB = OC (A, B, C cùng nằm trên đường tròn tâm O) | C thuộc đường tròn |

*(câu mở đầu tự đề cập hình)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Cho tam giác ABC nội tiếp đường tròn (O). Tiếp tuyến tại A của (O) cắt BC tại D.<br>Cho tam giác ABC nội tiếp đường tròn (O). Tiếp tuyến của (O) tại A cắt đường thẳng BC tại D. | OA ⊥ AD; D nằm trên đường thẳng BC | tiếp tuyến tại A cắt BC tại D |

*(bối cảnh: Cho tam giác ABC nhọn nội tiếp đường tròn (O).)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Gọi M là điểm chính giữa của cung nhỏ BC.<br>Gọi M là trung điểm cung nhỏ BC.<br>Gọi M là điểm chính giữa cung nhỏ BC. | MB = MC; OB = OC = OM (B, C, M cùng nằm trên đường tròn tâm O) | M = điểm chính giữa cung BC |

*(bối cảnh: Cho tam giác ABC nhọn nội tiếp đường tròn (O).)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Các tiếp tuyến vẽ từ B và C của đường tròn (O) cắt nhau tại M.<br>Các tiếp tuyến tại B và C của đường tròn (O) cắt nhau tại M. | OB ⊥ BM; OC ⊥ CM | M = giao hai tiếp tuyến tại B, C |

*(bối cảnh: Cho tam giác ABC nhọn nội tiếp đường tròn (O).; cần có sẵn: Kẻ đường cao AH của tam giác ABC.)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Gọi M là giao điểm thứ hai của AH với (O) (M khác A).<br>Gọi M là giao điểm thứ hai của đường thẳng AH với đường tròn (O). | M nằm trên đường thẳng AH; OA = OB = OM (A, B, M cùng nằm trên đường tròn tâm O) | M = giao điểm thứ hai của AH với (O) |

*(bối cảnh: Cho tam giác ABC.)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Vẽ đường tròn tâm M tiếp xúc với BC tại N.<br>Dựng đường tròn tâm M tiếp xúc với đường thẳng BC tại N. | N nằm trên đường thẳng BC; MN ⊥ BC | đường tròn tâm M tiếp xúc BC tại N |

*(bối cảnh: Cho tam giác ABC.)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Đường tròn đường kính BC cắt AB, AC lần lượt tại M, N.<br>Đường tròn đường kính BC cắt các cạnh AB và AC lần lượt tại M và N. | M nằm trên đường thẳng AB; N nằm trên đường thẳng AC; ∠BMC = 90°; ∠BNC = 90° | đường tròn đường kính BC cắt AB, AC |

*(bối cảnh: Cho tam giác ABC nhọn nội tiếp đường tròn (O).)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Tia phân giác của góc BAC cắt đường tròn (O) tại M (M khác A).<br>Phân giác của góc BAC cắt (O) tại điểm thứ hai M. | MB = MC; OA = OB = OM (A, B, M cùng nằm trên đường tròn tâm O) | tia phân giác góc A cắt (O) tại M |

*(bối cảnh: Cho tam giác ABC nhọn nội tiếp đường tròn (O).)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Qua A kẻ đường thẳng song song với BC cắt đường tròn (O) tại M (M khác A).<br>Qua A vẽ đường thẳng song song với BC, cắt (O) tại điểm thứ hai M. | AM ∥ BC; OA = OB = OM (A, B, M cùng nằm trên đường tròn tâm O) | qua A kẻ đường thẳng ∥ BC cắt (O) tại M |

*(bối cảnh: Cho tam giác ABC nhọn nội tiếp đường tròn (O).)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Vẽ đường kính MN của đường tròn (O).<br>Kẻ đường kính MN của (O). | O là trung điểm của MN (O ∈ MN, OM = ON = ½·MN); OM = ON = OA (M, N, A cùng nằm trên đường tròn tâm O) | M tuỳ ý trên (O), N = doixung(M, O) |

#### Đường tròn nội tiếp, ngoại tiếp

*(bối cảnh: Cho tam giác ABC.)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Đường tròn (I) nội tiếp tam giác ABC, tiếp xúc với các cạnh BC, CA, AB lần lượt tại M, N, P.<br>Gọi (I) là đường tròn nội tiếp tam giác ABC, tiếp xúc với BC, CA, AB theo thứ tự tại M, N, P.<br>Đường tròn tâm I nội tiếp tam giác ABC tiếp xúc với BC, CA, AB tại M, N, P. | I cách đều ba cạnh tam giác ABC (tâm đường tròn nội tiếp); M ∈ BC và IM ⊥ BC (M là hình chiếu của I); N ∈ CA và IN ⊥ CA (N là hình chiếu của I); P ∈ AB và IP ⊥ AB (P là hình chiếu của I) | I = tâm nội tiếp; M, N, P = tiếp điểm trên BC, CA, AB |

*(câu mở đầu tự đề cập hình)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Cho tứ giác ABCD nội tiếp đường tròn (O). | OA = OB = OC (A, B, C cùng nằm trên đường tròn tâm O); OA = OB = OD (A, B, D cùng nằm trên đường tròn tâm O) | đường tròn (O) rồi 4 điểm A, B, C, D theo thứ tự trên đường tròn |

*(câu mở đầu tự đề cập hình)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Cho hình chữ nhật ABCD. Vẽ đường tròn tâm O ngoại tiếp hình chữ nhật ABCD.<br>Cho hình chữ nhật ABCD. Vẽ đường tròn ngoại tiếp hình chữ nhật ABCD, tâm O. | O là trung điểm của AC (O ∈ AC, OA = OC = ½·AC); OA = OB = OC (A, B, C cùng nằm trên đường tròn tâm O); OA = OB = OD (A, B, D cùng nằm trên đường tròn tâm O) | O = giao hai đường chéo, đường tròn (O; OA) |

*(câu mở đầu tự đề cập hình)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Cho hình vuông ABCD tâm O. Vẽ đường tròn ngoại tiếp hình vuông.<br>Cho hình vuông ABCD có tâm O. Vẽ đường tròn tâm O ngoại tiếp hình vuông ABCD. | O là trung điểm của AC (O ∈ AC, OA = OC = ½·AC); OA = OB = OC (A, B, C cùng nằm trên đường tròn tâm O); OA = OB = OD (A, B, D cùng nằm trên đường tròn tâm O) | O = giao hai đường chéo, đường tròn (O; OA) |

#### Hai đường tròn

*(bối cảnh: Cho tam giác ABC.)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Vẽ đường tròn tâm B bán kính BA và đường tròn tâm C bán kính CA, chúng cắt nhau tại M khác A.<br>Đường tròn tâm B bán kính BA và đường tròn tâm C bán kính CA cắt nhau tại M khác A. | BA = BM; CA = CM | M đối xứng A qua BC |

*(bối cảnh: Cho tam giác ABC.)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Vẽ đường tròn đường kính AB và đường tròn đường kính AC, chúng cắt nhau tại điểm thứ hai M.<br>Đường tròn đường kính AB và đường tròn đường kính AC cắt nhau tại M khác A. | M ∈ BC và AM ⊥ BC (M là hình chiếu của A) | M = chân đường cao hạ từ A |

*(câu mở đầu tự đề cập hình)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Cho hai đường tròn đồng tâm (O; 4) và (O; 2).<br>Cho hai đường tròn (O; 4) và (O; 2) đồng tâm. |  | hai đường tròn cùng tâm O, bán kính tỉ lệ theo số liệu |

## 6. Hình không gian

#### Trung điểm

*(bối cảnh: Cho hình chóp S.ABCD có đáy ABCD là hình bình hành.)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Gọi M là trung điểm của SA.<br>Gọi M là trung điểm cạnh SA.<br>Gọi M là trung điểm SA.<br>M là trung điểm của đoạn thẳng SA.<br>Lấy điểm M là trung điểm của SA.<br>Cho M là trung điểm của cạnh SA.<br>Điểm M là trung điểm của cạnh SA.<br>Gọi M là trung điểm của cạnh SA của hình chóp.<br>Xét điểm M là trung điểm của SA.<br>Gọi M là điểm chính giữa của cạnh SA. | M là trung điểm của SA (M ∈ SA, MS = MA = ½·SA) | M = trung điểm của đoạn SA — lệnh: M = trungdiem(S, A) |

*(bối cảnh: Cho hình chóp S.ABCD có đáy ABCD là hình bình hành.)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Gọi M, N lần lượt là trung điểm của SA, SB.<br>Gọi M và N lần lượt là trung điểm của các cạnh SA và SB.<br>M, N theo thứ tự là trung điểm của SA và SB.<br>Gọi M, N lần lượt là trung điểm của SA, SB.<br>Gọi M là trung điểm của SA, N là trung điểm của SB.<br>Gọi M là trung điểm SA và N là trung điểm SB.<br>Cho M, N lần lượt là trung điểm các cạnh SA, SB. | M là trung điểm của SA (M ∈ SA, MS = MA = ½·SA); N là trung điểm của SB (N ∈ SB, NS = NB = ½·SB) | M = trung điểm của đoạn SA; N = trung điểm của đoạn SB — lệnh: M = trungdiem(S, A) ; N = trungdiem(S, B) |

*(bối cảnh: Cho hình chóp S.ABCD có đáy ABCD là hình bình hành.)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Gọi M, N, P lần lượt là trung điểm của SA, SB, SC.<br>Gọi M, N, P lần lượt là trung điểm các cạnh SA, SB, SC. | M là trung điểm của SA (M ∈ SA, MS = MA = ½·SA); N là trung điểm của SB (N ∈ SB, NS = NB = ½·SB); P là trung điểm của SC (P ∈ SC, PS = PC = ½·SC) | M, N, P = trung điểm của đoạn S· — lệnh: M, N, P = trungdiem(S, ·) |

*(bối cảnh: Cho tứ diện ABCD.)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Gọi M, N lần lượt là trung điểm của AB, CD.<br>Gọi M là trung điểm AB, N là trung điểm CD.<br>Gọi M và N lần lượt là trung điểm các cạnh AB và CD. | M là trung điểm của AB (M ∈ AB, MA = MB = ½·AB); N là trung điểm của CD (N ∈ CD, NC = ND = ½·CD) | M = trung điểm của đoạn AB; N = trung điểm của đoạn CD — lệnh: M = trungdiem(A, B) ; N = trungdiem(C, D) |

*(bối cảnh: Cho hình lăng trụ ABC.A'B'C'.)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Gọi M là trung điểm của A'B'.<br>Gọi M là trung điểm cạnh A'B'.<br>Gọi M là trung điểm A'B'. | M là trung điểm của A'B' (M ∈ A'B', MA' = MB' = ½·A'B') | M = trung điểm của đoạn A'B' — lệnh: M = trungdiem(A', B') |

#### Điểm chia đoạn theo tỉ số

*(bối cảnh: Cho hình chóp S.ABCD có đáy ABCD là hình bình hành.)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Lấy điểm M thuộc cạnh SC sao cho SM = 2MC.<br>Trên cạnh SC lấy điểm M sao cho SM = 2MC.<br>Gọi M là điểm trên cạnh SC sao cho SM = 2MC.<br>Gọi M là điểm thuộc đoạn SC sao cho SM = 2MC.<br>Điểm M nằm trên cạnh SC thoả mãn SM = 2MC.<br>Điểm M thuộc cạnh SC sao cho MC = SM/2.<br>Lấy M trên SC sao cho SM = (2/3)SC.<br>Gọi M là điểm thuộc cạnh SC sao cho SM = 2/3 SC.<br>Gọi M là điểm trên cạnh SC sao cho SM/SC = 2/3.<br>Gọi M là điểm trên cạnh SC sao cho SM : MC = 2 : 1.<br>Gọi M là điểm trên cạnh SC sao cho MC = 1/3 SC.<br>Lấy điểm M trên cạnh SC sao cho vectơ SM = 2vectơ MC.<br>Trên đoạn thẳng SC lấy điểm M sao cho SM = 2MC.<br>Cho M thuộc cạnh SC thoả SM = 2MC.<br>Gọi M là điểm nằm trên cạnh SC và SM = 2MC. | M ∈ SC, SM = 0.67·SC | M = điểm chia đoạn SC theo tỉ số 0.667 tính từ S — lệnh: M = chia(S, C, 0.667) |

*(bối cảnh: Cho hình chóp S.ABCD có đáy ABCD là hình bình hành.)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Gọi M là điểm trên cạnh SA sao cho MA = 2MS.<br>Lấy điểm M thuộc cạnh SA sao cho MA = 2MS.<br>Trên cạnh SA lấy điểm M sao cho AM = 2MS. | M ∈ AS, AM = 0.67·AS | M = điểm chia đoạn AS theo tỉ số 0.667 tính từ A — lệnh: M = chia(A, S, 0.667) |

*(bối cảnh: Cho hình chóp S.ABCD có đáy ABCD là hình bình hành.)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Gọi N là điểm trên cạnh AD sao cho AN = 2ND.<br>Lấy N thuộc đoạn AD sao cho AN = 2ND.<br>Trên cạnh AD lấy điểm N sao cho AN = 2ND. | N ∈ AD, AN = 0.67·AD | N = điểm chia đoạn AD theo tỉ số 0.667 tính từ A — lệnh: N = chia(A, D, 0.667) |

*(bối cảnh: Cho hình chóp S.ABC có đáy ABC là tam giác.)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Trên các cạnh SA, SB, SC lần lượt lấy các điểm M, N, P sao cho SM = 2MA, SN = 2NB, SP = 2PC.<br>Trên các cạnh SA, SB, SC lần lượt lấy các điểm M, N, P sao cho SM = 2MA, SN = 2NB, SP = 2PC.<br>Lấy các điểm M, N, P lần lượt thuộc các cạnh SA, SB, SC sao cho SM = 2MA, SN = 2NB, SP = 2PC. | M ∈ SA, SM = 0.67·SA; N ∈ SB, SN = 0.67·SB; P ∈ SC, SP = 0.67·SC | M, N, P = điểm chia đoạn S· theo tỉ số 0.667 tính từ S — lệnh: M, N, P = chia(S, ·, 0.667) |

#### Điểm thuộc cạnh (vị trí tuỳ ý)

*(bối cảnh: Cho hình chóp S.ABCD có đáy ABCD là hình bình hành.)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Gọi M là điểm thuộc cạnh SC (M ≠ S, C).<br>Lấy điểm M bất kì trên cạnh SC.<br>Gọi M là một điểm di động trên cạnh SC.<br>Gọi M là điểm tuỳ ý trên cạnh SC.<br>Trên cạnh SC lấy điểm M (khác S và C).<br>Cho M là điểm thuộc đoạn SC.<br>Điểm M thuộc cạnh SC. | M nằm giữa S và C (thẳng hàng, thuộc đoạn SC) | M = điểm chia đoạn SC theo tỉ số 0.4 tính từ S — lệnh: M = chia(S, C, 0.4) |

#### Giao điểm hai đường thẳng

*(bối cảnh: Cho hình chóp S.ABCD có đáy ABCD là hình bình hành.)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Gọi O là giao điểm của AC và BD.<br>Gọi O là giao điểm hai đường chéo AC và BD.<br>Gọi O là tâm của đáy ABCD.<br>O là giao điểm của AC với BD.<br>Gọi O = AC ∩ BD.<br>Gọi O là tâm của hình bình hành ABCD.<br>Gọi O là giao điểm của hai đường thẳng AC và BD.<br>Gọi O là giao của AC và BD.<br>Đường chéo AC cắt BD tại O.<br>Hai đường chéo AC và BD cắt nhau tại O. | O ∈ AC và O ∈ BD (giao điểm duy nhất) | O = giao điểm của đường AC và đường BD — lệnh: O = giao(A, C, B, D) |

*(bối cảnh: Cho hình chóp S.ABCD có đáy ABCD là hình bình hành.; cần có sẵn: Gọi M là trung điểm của SC. Gọi O là giao điểm của AC và BD.)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Gọi I là giao điểm của AM và SO.<br>Gọi I = AM ∩ SO.<br>AM cắt SO tại I.<br>Đường thẳng AM cắt đường thẳng SO tại I. | I ∈ AM và I ∈ SO (giao điểm duy nhất) | I = giao điểm của đường AM và đường SO — lệnh: I = giao(A, M, S, O) |

*(bối cảnh: Cho hình lăng trụ ABC.A'B'C'.)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Gọi I là giao điểm của AB' và A'B.<br>Gọi I = AB' ∩ A'B.<br>Gọi I là tâm của mặt bên ABB'A'. | I ∈ AB' và I ∈ A'B (giao điểm duy nhất) | I = giao điểm của đường AB' và đường A'B — lệnh: I = giao(A, B', A', B) |

*(bối cảnh: Cho hình chóp S.ABCD có đáy ABCD là hình bình hành.)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Gọi O là tâm của hình bình hành ABCD.<br>Gọi O là tâm đáy ABCD. | O ∈ AC và O ∈ BD (giao điểm duy nhất) | O = giao điểm của đường AC và đường BD — lệnh: O = giao(A, C, B, D) |

#### Giao điểm đường thẳng và mặt phẳng

*(bối cảnh: Cho hình chóp S.ABCD có đáy ABCD là hình bình hành.; cần có sẵn: Gọi M là trung điểm của SC.)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Gọi I là giao điểm của AM và mặt phẳng (SBD).<br>Gọi I là giao điểm của đường thẳng AM với (SBD).<br>Gọi I = AM ∩ (SBD).<br>AM cắt mặt phẳng (SBD) tại I.<br>Đường thẳng AM cắt mặt phẳng (SBD) tại điểm I. | I là giao điểm của đường thẳng và mặt phẳng | I = giao điểm của đường AM và đường Q1undefined — lệnh: I = giao(A, M, Q1) |

#### Trọng tâm

*(bối cảnh: Cho hình chóp S.ABCD có đáy ABCD là hình bình hành.)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Gọi G là trọng tâm tam giác SAB.<br>Gọi G là trọng tâm của tam giác SAB.<br>G là trọng tâm ΔSAB.<br>Cho G là trọng tâm của ΔSAB.<br>Gọi G là trọng tâm của mặt bên SAB.<br>Điểm G là trọng tâm tam giác SAB. | G là trọng tâm tam giác SAB (giao ba trung tuyến) | G = trọng tâm tam giác SAB — lệnh: G = trongtam(S, A, B) |

*(bối cảnh: Cho tứ diện ABCD.)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Gọi G là trọng tâm tam giác BCD.<br>Gọi G là trọng tâm của tam giác BCD.<br>G là trọng tâm của mặt BCD. | G là trọng tâm tam giác BCD (giao ba trung tuyến) | G = trọng tâm tam giác BCD — lệnh: G = trongtam(B, C, D) |

#### Hình chiếu, đường vuông góc

*(bối cảnh: Cho hình chóp S.ABCD có đáy ABCD là hình bình hành.)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Kẻ AH vuông góc với SB tại H.<br>Kẻ AH ⊥ SB (H ∈ SB).<br>Gọi H là hình chiếu vuông góc của A lên SB.<br>Từ A kẻ AH vuông góc với SB (H thuộc SB).<br>Gọi H là chân đường vuông góc hạ từ A xuống SB.<br>Kẻ AH ⊥ SB tại H.<br>Gọi H là hình chiếu của A trên đường thẳng SB.<br>Dựng AH ⊥ SB với H ∈ SB. | H ∈ SB và AH ⊥ SB (H là hình chiếu của A) | H = chân đường vuông góc hạ từ A xuống đường SB — lệnh: H = chan(A, S, B) |

*(bối cảnh: Cho hình chóp S.ABCD có đáy ABCD là hình bình hành.)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Gọi H là chân đường cao hạ từ S xuống đáy.<br>Kẻ đường cao SH của hình chóp xuống mặt đáy.<br>Gọi H là hình chiếu vuông góc của S trên mặt phẳng (ABCD). | SH ⊥ mặt phẳng đáy | H = hình chiếu vuông góc của S lên đáy |

#### Cạnh bên vuông góc đáy

*(bối cảnh: Cho hình chóp S.ABCD có đáy ABCD là hình bình hành.)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Cạnh bên SA vuông góc với mặt phẳng đáy.<br>SA ⊥ (ABCD).<br>Biết SA vuông góc với đáy.<br>SA vuông góc với mặt phẳng (ABCD) và SA = a√3.<br>Hình chiếu vuông góc của S trên mặt phẳng (ABCD) là A.<br>Cho SA ⊥ (ABCD), SA = 2a.<br>Cạnh SA vuông góc với mặt đáy (ABCD).<br>Biết SA ⊥ (ABCD) và SA = a.<br>Đường thẳng SA vuông góc với mặt phẳng (ABCD). | SA ⊥ mặt phẳng đáy | chop S ABCD (SA ⊥ đáy) |

#### Chóp đều

*(câu mở đầu tự đề cập hình)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Cho hình chóp đều S.ABCD có đáy là hình vuông cạnh a.<br>Cho hình chóp tứ giác đều S.ABCD có cạnh đáy bằng 2a.<br>Cho khối chóp tứ giác đều S.ABCD.<br>Hình chóp S.ABCD có đáy ABCD là hình vuông, các cạnh bên bằng nhau, tâm đáy là O. | S nằm phía trên mặt phẳng đáy | chop S ABCD (đỉnh trên tâm đáy) |

#### Điểm đối xứng, tia đối

*(bối cảnh: Cho hình chóp S.ABCD có đáy ABCD là hình bình hành.)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Gọi E là điểm đối xứng của A qua B.<br>Lấy E đối xứng với A qua B.<br>Trên tia đối của tia BA lấy điểm E sao cho BE = BA.<br>Gọi E là điểm sao cho B là trung điểm của AE. | B là trung điểm của AE (B ∈ AE, BA = BE = ½·AE) | E = đối xứng của A qua B |

#### Đường thẳng qua một điểm song song

*(bối cảnh: Cho hình chóp S.ABCD có đáy ABCD là hình bình hành.; cần có sẵn: Gọi M là trung điểm của SA.)*

| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |
|---|---|---|
| Qua M kẻ đường thẳng song song với AB cắt SB tại N.<br>Qua M kẻ MN ∥ AB (N ∈ SB).<br>Từ M kẻ đường thẳng song song với AB, cắt SB tại N.<br>Trong mặt phẳng (SAB), qua M kẻ MN song song với AB (N thuộc SB). | MN ∥ AB; N nằm trên đường thẳng SB | N: MN ∥ AB, N ∈ SB |

## 7. Điều kiện kéo theo và những ý chưa vẽ được

Mỗi khái niệm trong đề không chỉ tạo đối tượng mới mà còn kéo theo ràng buộc (vuông góc, bằng nhau, thẳng hàng, đồng quy): cột “Ràng buộc” chính là các điều kiện này, và bộ kiểm thử đo lại chúng trên hình thật.

Những cách ra đề dưới đây chưa được vẽ trọn vẹn (điểm liên quan được đặt tạm và báo trong khung Thuộc tính); nên diễn đạt theo các mẫu ở trên:

- Đường thẳng **d tự do** không đi qua hai điểm nào đã có (“Cho đường thẳng d và điểm A không thuộc d…”).
- “Dựng góc uAv bằng góc xOy” (sao chép góc); các đề **dựng bằng thước và compa theo từng bước** (chỉ vẽ kết quả, không vẽ các cung phụ).
- Điểm thoả hai điều kiện quỹ tích phức hợp (“M cách đều hai cạnh AB, AC và cách đều A, B”; “M thuộc d sao cho M cách đều B, C” khi d chỉ được mô tả bằng chữ).
- Hai điểm đầu bài rời rạc (“Cho hai điểm A, B. M nằm giữa A và B”) không kèm hình (tam giác, đường tròn…); tô miền hình vành khuyên, hình quạt tròn (hiện chỉ vẽ hai bán kính, không tô).
- Hình thang đường cao AH, hai đường thẳng xx′ và yy′ chỉ được mô tả bằng chữ, “AB = k·AC” khi A, B, C không thẳng hàng; các đề **hệ trục Oxy / Oxyz** vẽ theo tọa độ điểm (xem phần tọa độ của ToanViet), chưa có bảng riêng ở đây.
- Điểm “nằm trong/ngoài (O)”, dây, góc ở tâm, đường thẳng cắt hay tiếp xúc (O) khi chưa biết các điểm khác: điểm được đặt tạm ở vị trí hợp lý trên hình.

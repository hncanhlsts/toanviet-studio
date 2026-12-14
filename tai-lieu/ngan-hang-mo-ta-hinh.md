# Ngân hàng mô tả hình học — cách viết đề và cách ToanViet vẽ

Tệp này sinh tự động từ `src/ngan-hang-hinh.js` (`node build/tao-ngan-hang.js`). Mọi cách viết dưới đây đã được kiểm bằng `test/kiem-ngan-hang.js`: đưa vào đề mẫu, vẽ, rồi đo lại toạ độ (trung điểm, tỉ số, giao điểm, song song, vuông góc…) — không chỉ so chữ.

**Nguyên tắc:** hình chỉ được vẽ từ **phần đề bài**. Lời giải chỉ được thêm những điểm nó tự dựng (“Gọi E = AB ∩ CD”, “Kẻ AH ⊥ BC”, “Qua M kẻ …”). Sau khi vẽ, các điều lời giải khẳng định (trung điểm, ∥, ⊥, giao điểm, trọng tâm) được đo lại trên hình; điều nào không thoả sẽ được báo “lệch”.

## Hình không gian

### Trung điểm

**Bối cảnh: Cho hình chóp S.ABCD có đáy ABCD là hình bình hành.**  
Cách vẽ trên ToanViet: `M = trungdiem(S, A)`  
Điều kiện đã kiểm: `mid M S A`

- Gọi M là trung điểm của SA.
- Gọi M là trung điểm cạnh SA.
- Gọi M là trung điểm SA.
- M là trung điểm của đoạn thẳng SA.
- Lấy điểm M là trung điểm của SA.
- Cho M là trung điểm của cạnh SA.
- Điểm M là trung điểm của cạnh SA.
- Gọi M là trung điểm của cạnh SA của hình chóp.
- Xét điểm M là trung điểm của SA.
- Gọi M là điểm chính giữa của cạnh SA.

**Bối cảnh: Cho hình chóp S.ABCD có đáy ABCD là hình bình hành.**  
Cách vẽ trên ToanViet: `M = trungdiem(S, A) ; N = trungdiem(S, B)`  
Điều kiện đã kiểm: `mid M S A`, `mid N S B`

- Gọi M, N lần lượt là trung điểm của SA, SB.
- Gọi M và N lần lượt là trung điểm của các cạnh SA và SB.
- M, N theo thứ tự là trung điểm của SA và SB.
- Gọi M, N lần lượt là trung điểm của SA, SB.
- Gọi M là trung điểm của SA, N là trung điểm của SB.
- Gọi M là trung điểm SA và N là trung điểm SB.
- Cho M, N lần lượt là trung điểm các cạnh SA, SB.

**Bối cảnh: Cho hình chóp S.ABCD có đáy ABCD là hình bình hành.**  
Cách vẽ trên ToanViet: `M, N, P = trungdiem(S, ·)`  
Điều kiện đã kiểm: `mid M S A`, `mid N S B`, `mid P S C`

- Gọi M, N, P lần lượt là trung điểm của SA, SB, SC.
- Gọi M, N, P lần lượt là trung điểm các cạnh SA, SB, SC.

**Bối cảnh: Cho tứ diện ABCD.**  
Cách vẽ trên ToanViet: `M = trungdiem(A, B) ; N = trungdiem(C, D)`  
Điều kiện đã kiểm: `mid M A B`, `mid N C D`

- Gọi M, N lần lượt là trung điểm của AB, CD.
- Gọi M là trung điểm AB, N là trung điểm CD.
- Gọi M và N lần lượt là trung điểm các cạnh AB và CD.

**Bối cảnh: Cho hình lăng trụ ABC.A'B'C'.**  
Cách vẽ trên ToanViet: `M = trungdiem(A', B')`  
Điều kiện đã kiểm: `mid M A' B'`

- Gọi M là trung điểm của A'B'.
- Gọi M là trung điểm cạnh A'B'.
- Gọi M là trung điểm A'B'.

### Điểm chia đoạn theo tỉ số

**Bối cảnh: Cho hình chóp S.ABCD có đáy ABCD là hình bình hành.**  
Cách vẽ trên ToanViet: `M = chia(S, C, 0.667)`  
Điều kiện đã kiểm: `ratio M S C 0.6667`

- Lấy điểm M thuộc cạnh SC sao cho SM = 2MC.
- Trên cạnh SC lấy điểm M sao cho SM = 2MC.
- Gọi M là điểm trên cạnh SC sao cho SM = 2MC.
- Gọi M là điểm thuộc đoạn SC sao cho SM = 2MC.
- Điểm M nằm trên cạnh SC thoả mãn SM = 2MC.
- Điểm M thuộc cạnh SC sao cho MC = SM/2.
- Lấy M trên SC sao cho SM = (2/3)SC.
- Gọi M là điểm thuộc cạnh SC sao cho SM = 2/3 SC.
- Gọi M là điểm trên cạnh SC sao cho SM/SC = 2/3.
- Gọi M là điểm trên cạnh SC sao cho SM : MC = 2 : 1.
- Gọi M là điểm trên cạnh SC sao cho MC = 1/3 SC.
- Lấy điểm M trên cạnh SC sao cho vectơ SM = 2vectơ MC.
- Trên đoạn thẳng SC lấy điểm M sao cho SM = 2MC.
- Cho M thuộc cạnh SC thoả SM = 2MC.
- Gọi M là điểm nằm trên cạnh SC và SM = 2MC.

**Bối cảnh: Cho hình chóp S.ABCD có đáy ABCD là hình bình hành.**  
Cách vẽ trên ToanViet: `M = chia(A, S, 0.667)`  
Điều kiện đã kiểm: `ratio M A S 0.6667`

- Gọi M là điểm trên cạnh SA sao cho MA = 2MS.
- Lấy điểm M thuộc cạnh SA sao cho MA = 2MS.
- Trên cạnh SA lấy điểm M sao cho AM = 2MS.

**Bối cảnh: Cho hình chóp S.ABCD có đáy ABCD là hình bình hành.**  
Cách vẽ trên ToanViet: `N = chia(A, D, 0.667)`  
Điều kiện đã kiểm: `ratio N A D 0.6667`

- Gọi N là điểm trên cạnh AD sao cho AN = 2ND.
- Lấy N thuộc đoạn AD sao cho AN = 2ND.
- Trên cạnh AD lấy điểm N sao cho AN = 2ND.

**Bối cảnh: Cho hình chóp S.ABC có đáy ABC là tam giác.**  
Cách vẽ trên ToanViet: `M, N, P = chia(S, ·, 0.667)`  
Điều kiện đã kiểm: `ratio M S A 0.6667`, `ratio N S B 0.6667`, `ratio P S C 0.6667`

- Trên các cạnh SA, SB, SC lần lượt lấy các điểm M, N, P sao cho SM = 2MA, SN = 2NB, SP = 2PC.
- Trên các cạnh SA, SB, SC lần lượt lấy các điểm M, N, P sao cho SM = 2MA, SN = 2NB, SP = 2PC.
- Lấy các điểm M, N, P lần lượt thuộc các cạnh SA, SB, SC sao cho SM = 2MA, SN = 2NB, SP = 2PC.

### Điểm thuộc cạnh (vị trí tuỳ ý)

**Bối cảnh: Cho hình chóp S.ABCD có đáy ABCD là hình bình hành.**  
Cách vẽ trên ToanViet: `M = chia(S, C, 0.4)`  
Điều kiện đã kiểm: `in M S C`

- Gọi M là điểm thuộc cạnh SC (M ≠ S, C).
- Lấy điểm M bất kì trên cạnh SC.
- Gọi M là một điểm di động trên cạnh SC.
- Gọi M là điểm tuỳ ý trên cạnh SC.
- Trên cạnh SC lấy điểm M (khác S và C).
- Cho M là điểm thuộc đoạn SC.
- Điểm M thuộc cạnh SC.

### Giao điểm hai đường thẳng

**Bối cảnh: Cho hình chóp S.ABCD có đáy ABCD là hình bình hành.**  
Cách vẽ trên ToanViet: `O = giao(A, C, B, D)`  
Điều kiện đã kiểm: `inter O A C B D`

- Gọi O là giao điểm của AC và BD.
- Gọi O là giao điểm hai đường chéo AC và BD.
- Gọi O là tâm của đáy ABCD.
- O là giao điểm của AC với BD.
- Gọi O = AC ∩ BD.
- Gọi O là tâm của hình bình hành ABCD.
- Gọi O là giao điểm của hai đường thẳng AC và BD.
- Gọi O là giao của AC và BD.
- Đường chéo AC cắt BD tại O.
- Hai đường chéo AC và BD cắt nhau tại O.

**Bối cảnh: Cho hình chóp S.ABCD có đáy ABCD là hình bình hành.**  
Cách vẽ trên ToanViet: `I = giao(A, M, S, O)`  
Điều kiện đã kiểm: `inter I A M S O`

- Gọi I là giao điểm của AM và SO.
- Gọi I = AM ∩ SO.
- AM cắt SO tại I.
- Đường thẳng AM cắt đường thẳng SO tại I.

**Bối cảnh: Cho hình lăng trụ ABC.A'B'C'.**  
Cách vẽ trên ToanViet: `I = giao(A, B', A', B)`  
Điều kiện đã kiểm: `inter I A B' A' B`

- Gọi I là giao điểm của AB' và A'B.
- Gọi I = AB' ∩ A'B.
- Gọi I là tâm của mặt bên ABB'A'.

### Giao điểm đường thẳng và mặt phẳng

**Bối cảnh: Cho hình chóp S.ABCD có đáy ABCD là hình bình hành.**  
Cách vẽ trên ToanViet: `I = giao(A, M, Q1)`  
Điều kiện đã kiểm: `interPl I A M SBD`

- Gọi I là giao điểm của AM và mặt phẳng (SBD).
- Gọi I là giao điểm của đường thẳng AM với (SBD).
- Gọi I = AM ∩ (SBD).
- AM cắt mặt phẳng (SBD) tại I.
- Đường thẳng AM cắt mặt phẳng (SBD) tại điểm I.

### Trọng tâm

**Bối cảnh: Cho hình chóp S.ABCD có đáy ABCD là hình bình hành.**  
Cách vẽ trên ToanViet: `G = trongtam(S, A, B)`  
Điều kiện đã kiểm: `centroid G S A B`

- Gọi G là trọng tâm tam giác SAB.
- Gọi G là trọng tâm của tam giác SAB.
- G là trọng tâm ΔSAB.
- Cho G là trọng tâm của ΔSAB.
- Gọi G là trọng tâm của mặt bên SAB.
- Điểm G là trọng tâm tam giác SAB.

**Bối cảnh: Cho tứ diện ABCD.**  
Cách vẽ trên ToanViet: `G = trongtam(B, C, D)`  
Điều kiện đã kiểm: `centroid G B C D`

- Gọi G là trọng tâm tam giác BCD.
- Gọi G là trọng tâm của tam giác BCD.
- G là trọng tâm của mặt BCD.

### Hình chiếu, đường vuông góc

**Bối cảnh: Cho hình chóp S.ABCD có đáy ABCD là hình bình hành.**  
Cách vẽ trên ToanViet: `H = chan(A, S, B)`  
Điều kiện đã kiểm: `foot H A S B`

- Kẻ AH vuông góc với SB tại H.
- Kẻ AH ⊥ SB (H ∈ SB).
- Gọi H là hình chiếu vuông góc của A lên SB.
- Từ A kẻ AH vuông góc với SB (H thuộc SB).
- Gọi H là chân đường vuông góc hạ từ A xuống SB.
- Kẻ AH ⊥ SB tại H.
- Gọi H là hình chiếu của A trên đường thẳng SB.
- Dựng AH ⊥ SB với H ∈ SB.

### Cạnh bên vuông góc đáy

**Bối cảnh: Cho hình chóp S.ABCD có đáy ABCD là hình bình hành.**  
Cách vẽ trên ToanViet: `chop S ABCD (SA ⊥ đáy)`  
Điều kiện đã kiểm: `perpPl S A ABCD`

- Cạnh bên SA vuông góc với mặt phẳng đáy.
- SA ⊥ (ABCD).
- Biết SA vuông góc với đáy.
- SA vuông góc với mặt phẳng (ABCD) và SA = a√3.
- Hình chiếu vuông góc của S trên mặt phẳng (ABCD) là A.
- Cho SA ⊥ (ABCD), SA = 2a.
- Cạnh SA vuông góc với mặt đáy (ABCD).
- Biết SA ⊥ (ABCD) và SA = a.
- Đường thẳng SA vuông góc với mặt phẳng (ABCD).

### Chóp đều

**Câu mở đầu tự đề cập hình**  
Cách vẽ trên ToanViet: `chop S ABCD (đỉnh trên tâm đáy)`  
Điều kiện đã kiểm: `above S ABCD`

- Cho hình chóp đều S.ABCD có đáy là hình vuông cạnh a.
- Cho hình chóp tứ giác đều S.ABCD có cạnh đáy bằng 2a.
- Cho khối chóp tứ giác đều S.ABCD.
- Hình chóp S.ABCD có đáy ABCD là hình vuông, các cạnh bên bằng nhau, tâm đáy là O.

### Điểm đối xứng, tia đối

**Bối cảnh: Cho hình chóp S.ABCD có đáy ABCD là hình bình hành.**  
Cách vẽ trên ToanViet: `E = đối xứng của A qua B`  
Điều kiện đã kiểm: `mid B A E`

- Gọi E là điểm đối xứng của A qua B.
- Lấy E đối xứng với A qua B.
- Trên tia đối của tia BA lấy điểm E sao cho BE = BA.
- Gọi E là điểm sao cho B là trung điểm của AE.

### Đường thẳng qua một điểm song song

**Bối cảnh: Cho hình chóp S.ABCD có đáy ABCD là hình bình hành.**  
Cách vẽ trên ToanViet: `N: MN ∥ AB, N ∈ SB`  
Điều kiện đã kiểm: `par M N A B`, `on N S B`

- Qua M kẻ đường thẳng song song với AB cắt SB tại N.
- Qua M kẻ MN ∥ AB (N ∈ SB).
- Từ M kẻ đường thẳng song song với AB, cắt SB tại N.
- Trong mặt phẳng (SAB), qua M kẻ MN song song với AB (N thuộc SB).

## Hình phẳng

### Trung điểm

**Bối cảnh: Cho tam giác ABC.**  
Cách vẽ trên ToanViet: `M = trungdiem(B, C)`  
Điều kiện đã kiểm: `mid M B C`

- Gọi M là trung điểm của BC.
- Gọi M là trung điểm cạnh BC.
- Gọi M là trung điểm BC.
- Lấy M là trung điểm của đoạn thẳng BC.
- Cho M là trung điểm của BC.
- Điểm M là trung điểm của cạnh BC.
- Gọi M là trung điểm của cạnh BC của tam giác.

**Bối cảnh: Cho tam giác ABC.**  
Cách vẽ trên ToanViet: `M = trungdiem(A, B) ; N = trungdiem(A, C)`  
Điều kiện đã kiểm: `mid M A B`, `mid N A C`

- Gọi M, N lần lượt là trung điểm của AB, AC.
- Gọi M và N lần lượt là trung điểm của các cạnh AB và AC.
- Gọi M là trung điểm của AB, N là trung điểm của AC.
- Cho M, N lần lượt là trung điểm các cạnh AB, AC.

### Đường cao, hình chiếu

**Bối cảnh: Cho tam giác ABC.**  
Cách vẽ trên ToanViet: `H = chan(A, B, C)`  
Điều kiện đã kiểm: `foot H A B C`

- Kẻ đường cao AH (H ∈ BC).
- Gọi AH là đường cao của tam giác ABC.
- Từ A kẻ AH ⊥ BC tại H.
- Kẻ AH vuông góc với BC (H thuộc BC).
- Vẽ đường cao AH của tam giác ABC.
- Gọi H là chân đường cao hạ từ A.
- Gọi H là hình chiếu vuông góc của A trên BC.
- Kẻ AH ⊥ BC tại H.
- Đường cao AH của tam giác ABC.
- Kẻ đường cao AH của ΔABC (H nằm trên BC).

**Bối cảnh: Cho tam giác ABC.**  
Cách vẽ trên ToanViet: `H = chan(M, A, B) ; K = chan(M, A, C)`  
Điều kiện đã kiểm: `foot H M A B`, `foot K M A C`

- Gọi H, K lần lượt là hình chiếu của M trên AB, AC.
- Kẻ MH ⊥ AB tại H, MK ⊥ AC tại K.
- Gọi H và K lần lượt là hình chiếu vuông góc của M lên AB và AC.

**Bối cảnh: Cho tam giác ABC.**  
Cách vẽ trên ToanViet: `hai đường cao BM, CN cắt nhau tại H`  
Điều kiện đã kiểm: `foot M B A C`, `foot N C A B`, `ortho H A B C`

- Kẻ các đường cao BM ⊥ AC (M ∈ AC) và CN ⊥ AB (N ∈ AB) cắt nhau tại H.
- Các đường cao BM và CN của tam giác ABC cắt nhau tại H.
- Kẻ BM ⊥ AC (M ∈ AC) và CN ⊥ AB (N ∈ AB). Hai đường cao này cắt nhau tại H.

### Trung tuyến

**Bối cảnh: Cho tam giác ABC.**  
Cách vẽ trên ToanViet: `M = trungdiem(B, C) ; doan AM`  
Điều kiện đã kiểm: `mid M B C`

- Kẻ trung tuyến AM.
- Gọi AM là đường trung tuyến của tam giác ABC.
- Gọi M là trung điểm của BC, nối AM.
- Vẽ trung tuyến AM của tam giác ABC.
- Trung tuyến AM của tam giác ABC (M ∈ BC).

### Phân giác

**Bối cảnh: Cho tam giác ABC.**  
Cách vẽ trên ToanViet: `M = phân giác từ A cắt BC`  
Điều kiện đã kiểm: `bis M A B C`

- Kẻ tia phân giác AM của góc BAC (M ∈ BC).
- Gọi AM là đường phân giác trong của tam giác ABC.
- Tia phân giác của góc A cắt BC tại M.
- Kẻ phân giác AM của ΔABC (M thuộc BC).
- Tia phân giác góc BAC cắt cạnh BC tại M.
- Gọi M là chân đường phân giác kẻ từ A.

**Bối cảnh: Cho tam giác ABC.**  
Cách vẽ trên ToanViet: `I = giao hai tia phân giác (tâm nội tiếp)`  
Điều kiện đã kiểm: `inc I A B C`

- Tia phân giác của góc B và tia phân giác của góc C cắt nhau tại I.
- Các tia phân giác của góc B và góc C cắt nhau tại I.
- Gọi I là giao điểm của hai tia phân giác góc B và góc C.
- Gọi I là giao điểm các tia phân giác của góc B và góc C.

### Điểm chia đoạn theo tỉ số

**Bối cảnh: Cho tam giác ABC.**  
Cách vẽ trên ToanViet: `D = chia(B, C, 0.667)`  
Điều kiện đã kiểm: `ratio D B C 0.6667`

- Lấy điểm D thuộc cạnh BC sao cho BD = 2DC.
- Trên cạnh BC lấy điểm D sao cho BD = 2DC.
- Gọi D là điểm trên cạnh BC sao cho BD = 2DC.
- Gọi D là điểm thuộc đoạn BC sao cho BD = 2/3 BC.
- Điểm D nằm trên cạnh BC sao cho DC = BD/2.
- Lấy D trên BC sao cho BD/BC = 2/3.
- Gọi D là điểm trên cạnh BC sao cho BD : DC = 2 : 1.
- Lấy điểm D trên cạnh BC sao cho vectơ BD = 2vectơ DC.

### Điểm thuộc cạnh (vị trí tuỳ ý)

**Bối cảnh: Cho tam giác ABC.**  
Cách vẽ trên ToanViet: `D = chia(B, C, 0.4)`  
Điều kiện đã kiểm: `in D B C`

- Lấy điểm D bất kì trên cạnh BC.
- Gọi D là điểm thuộc cạnh BC (D ≠ B, C).
- Trên cạnh BC lấy điểm D (D khác B và C).
- Gọi D là một điểm nằm giữa B và C.
- Điểm D nằm giữa hai điểm B và C.
- Cho D là điểm trên đoạn BC.

### Đường thẳng qua một điểm song song

**Bối cảnh: Cho tam giác ABC.**  
Cách vẽ trên ToanViet: `N: MN ∥ BC, N ∈ AC`  
Điều kiện đã kiểm: `par M N B C`, `on N A C`

- Qua M kẻ đường thẳng song song với BC cắt AC tại N.
- Từ M kẻ MN ∥ BC (N ∈ AC).
- Qua M kẻ MN song song với BC (N thuộc AC).
- Kẻ MN song song với BC với N thuộc cạnh AC.
- Qua M vẽ đường thẳng song song BC, cắt cạnh AC tại N.

**Bối cảnh: Cho tam giác ABC.**  
Cách vẽ trên ToanViet: `E trên tia Ax ∥ BC, khác phía C đối với AB`  
Điều kiện đã kiểm: `par A E B C`, `eqlen A E B C`, `opp E A B C`

- Qua A vẽ tia Ax song song với BC và nằm khác phía với điểm C đối với đường thẳng AB. Trên tia Ax lấy điểm E sao cho AE = BC.
- Qua A kẻ tia Ax song song với BC, nằm khác phía với C đối với AB. Trên tia Ax lấy E sao cho AE = BC.

### Giao điểm hai đường thẳng

**Bối cảnh: Cho tam giác ABC.**  
Cách vẽ trên ToanViet: `I = giao(B, N, C, M)`  
Điều kiện đã kiểm: `inter I B N C M`

- Gọi I là giao điểm của BN và CM.
- Gọi I = BN ∩ CM.
- BN cắt CM tại I.
- Hai đường thẳng BN và CM cắt nhau tại I.
- Gọi I là giao của BN và CM.

### Trọng tâm, trực tâm, tâm đường tròn

**Bối cảnh: Cho tam giác ABC.**  
Cách vẽ trên ToanViet: `G = trongtam(A, B, C)`  
Điều kiện đã kiểm: `centroid G A B C`

- Gọi G là trọng tâm tam giác ABC.
- Gọi G là trọng tâm của ΔABC.
- Cho G là trọng tâm tam giác ABC.
- G là trọng tâm của tam giác ABC.

**Bối cảnh: Cho tam giác ABC.**  
Cách vẽ trên ToanViet: `H = trực tâm`  
Điều kiện đã kiểm: `ortho H A B C`

- Gọi H là trực tâm tam giác ABC.
- Gọi H là trực tâm của ΔABC.
- Cho H là trực tâm của tam giác ABC.

**Bối cảnh: Cho tam giác ABC.**  
Cách vẽ trên ToanViet: `O = tâm ngoại tiếp`  
Điều kiện đã kiểm: `circ O A B C`

- Gọi O là tâm đường tròn ngoại tiếp tam giác ABC.
- Gọi O là tâm đường tròn ngoại tiếp ΔABC.
- Gọi (O) là đường tròn ngoại tiếp tam giác ABC.

**Câu mở đầu tự đề cập hình**  
Cách vẽ trên ToanViet: `đường tròn ngoại tiếp tam giác`  
Điều kiện đã kiểm: `circ O A B C`

- Cho tam giác ABC nội tiếp đường tròn (O).
- Cho tam giác ABC nội tiếp đường tròn tâm O.
- Cho đường tròn (O) ngoại tiếp tam giác ABC.
- Tam giác ABC nội tiếp đường tròn (O; R).

**Bối cảnh: Cho tam giác ABC.**  
Cách vẽ trên ToanViet: `O = giao hai đường trung trực`  
Điều kiện đã kiểm: `circ O A B C`

- Đường trung trực của AB và đường trung trực của AC cắt nhau tại O.
- Các đường trung trực của AB và AC cắt nhau tại O.
- Gọi O là giao điểm của đường trung trực cạnh AB và đường trung trực cạnh AC.

### Điểm đối xứng, tia đối

**Bối cảnh: Cho tam giác ABC.**  
Cách vẽ trên ToanViet: `D = đối xứng của A qua M`  
Điều kiện đã kiểm: `mid M A D`

- Gọi D là điểm đối xứng của A qua M.
- Lấy D đối xứng với A qua M.
- Trên tia đối của tia MA lấy điểm D sao cho MD = MA.
- Kéo dài AM một đoạn MD = MA.

**Bối cảnh: Cho tam giác ABC.**  
Cách vẽ trên ToanViet: `D: B là trung điểm AD`  
Điều kiện đã kiểm: `mid B A D`

- Trên tia đối của tia BA lấy điểm D sao cho BD = BA.
- Lấy D thuộc tia đối của tia BA sao cho BD = BA.
- Kéo dài AB về phía B một đoạn BD = AB.

### Dạng tam giác đặc biệt

**Câu mở đầu tự đề cập hình**  
Cách vẽ trên ToanViet: `tam giác vuông tại A`  
Điều kiện đã kiểm: `perp A B A C`

- Cho tam giác ABC vuông tại A.
- Cho ΔABC vuông tại A.
- Cho tam giác ABC có góc A = 90°.
- Tam giác ABC vuông ở A.
- Cho tam giác ABC có góc A bằng 90°.
- Cho tam giác vuông ABC ( góc A = 90° ).
- Cho tam giác ABC có AB ⊥ AC.
- Cho tam giác ABC vuông tại A có AB = 3 cm, AC = 4 cm.
- Cho ΔABC có góc BAC = 90°.

**Câu mở đầu tự đề cập hình**  
Cách vẽ trên ToanViet: `tam giác cân tại A`  
Điều kiện đã kiểm: `eqlen A B A C`

- Cho tam giác ABC cân tại A.
- Cho ΔABC cân ở A.
- Cho tam giác ABC có AB = AC.
- Cho tam giác cân ABC (cân tại A).
- Cho tam giác ABC cân tại A có AB = AC = 5 cm.

**Câu mở đầu tự đề cập hình**  
Cách vẽ trên ToanViet: `tam giác vuông cân tại A`  
Điều kiện đã kiểm: `perp A B A C`, `eqlen A B A C`

- Cho tam giác ABC vuông cân tại A.
- Cho ΔABC vuông cân tại A.
- Cho tam giác ABC vuông tại A và AB = AC.

**Câu mở đầu tự đề cập hình**  
Cách vẽ trên ToanViet: `tam giác đều`  
Điều kiện đã kiểm: `eqlen A B B C`, `eqlen B C C A`

- Cho tam giác đều ABC cạnh a.
- Cho ΔABC đều cạnh a.
- Cho tam giác ABC đều có cạnh bằng 6 cm.
- Cho tam giác ABC có AB = BC = CA = a.

**Câu mở đầu tự đề cập hình**  
Cách vẽ trên ToanViet: `góc B = 60°`  
Điều kiện đã kiểm: `ang A B C 60`

- Cho tam giác ABC có góc B = 60°.
- Cho tam giác ABC có góc B bằng 60°.
- Cho ΔABC có góc ABC = 60°.
- Cho tam giác ABC có góc ABC = 60° và AB = 5 cm.

### Tứ giác đặc biệt

**Câu mở đầu tự đề cập hình**  
Cách vẽ trên ToanViet: `hình bình hành ABCD`  
Điều kiện đã kiểm: `par A B D C`, `par A D B C`

- Cho hình bình hành ABCD.
- Cho hình bình hành ABCD có AB = 6 cm, AD = 4 cm.
- Cho tứ giác ABCD là hình bình hành.
- Cho hình bình hành ABCD tâm O.
- Cho tứ giác ABCD có AB ∥ CD và AD ∥ BC.

**Câu mở đầu tự đề cập hình**  
Cách vẽ trên ToanViet: `hình chữ nhật ABCD`  
Điều kiện đã kiểm: `perp A B A D`, `par A B D C`, `par A D B C`

- Cho hình chữ nhật ABCD có AB = 8 cm, BC = 6 cm.
- Cho hình chữ nhật ABCD.
- Cho tứ giác ABCD là hình chữ nhật.
- Cho hình chữ nhật ABCD có AB = 2a, AD = a.

**Câu mở đầu tự đề cập hình**  
Cách vẽ trên ToanViet: `hình vuông ABCD`  
Điều kiện đã kiểm: `perp A B A D`, `eqlen A B A D`, `par A B D C`

- Cho hình vuông ABCD cạnh a.
- Cho hình vuông ABCD có cạnh bằng 4 cm.
- Cho tứ giác ABCD là hình vuông cạnh a.

**Câu mở đầu tự đề cập hình**  
Cách vẽ trên ToanViet: `hình thang ABCD (AB ∥ CD)`  
Điều kiện đã kiểm: `par A B D C`

- Cho hình thang ABCD (AB ∥ CD).
- Cho hình thang ABCD có hai đáy AB và CD.
- Cho hình thang ABCD có AB // CD.
- Cho hình thang ABCD với đáy lớn AB, đáy nhỏ CD.

**Câu mở đầu tự đề cập hình**  
Cách vẽ trên ToanViet: `hình thang vuông tại A, D`  
Điều kiện đã kiểm: `par A B D C`, `perp A B A D`

- Cho hình thang vuông ABCD vuông tại A và D.
- Cho hình thang ABCD (AB ∥ CD) vuông tại A và D.
- Cho hình thang ABCD vuông tại A và D có AB = 2a, CD = a.

### Đường tròn

**Câu mở đầu tự đề cập hình**  
Cách vẽ trên ToanViet: `đường tròn đường kính AB`  
Điều kiện đã kiểm: `mid O A B`

- Cho đường tròn (O) đường kính AB.
- Cho đường tròn tâm O đường kính AB.
- Cho nửa đường tròn tâm O đường kính AB.
- Cho đường tròn (O; R) có đường kính AB.

**Câu mở đầu tự đề cập hình**  
Cách vẽ trên ToanViet: `C thuộc đường tròn`  
Điều kiện đã kiểm: `mid O A B`, `circ O A B C`

- Cho đường tròn (O) đường kính AB. Gọi C là điểm thuộc đường tròn (O).
- Cho đường tròn (O) đường kính AB. Lấy điểm C trên đường tròn (C ≠ A, B).
- Cho nửa đường tròn tâm O đường kính AB. Lấy điểm C thuộc nửa đường tròn đó.

**Câu mở đầu tự đề cập hình**  
Cách vẽ trên ToanViet: `tiếp tuyến tại A cắt BC tại D`  
Điều kiện đã kiểm: `perp O A A D`, `on D B C`

- Cho tam giác ABC nội tiếp đường tròn (O). Tiếp tuyến tại A của (O) cắt BC tại D.
- Cho tam giác ABC nội tiếp đường tròn (O). Tiếp tuyến của (O) tại A cắt đường thẳng BC tại D.

### Góc, tia

**Câu mở đầu tự đề cập hình**  
Cách vẽ trên ToanViet: `OA = OB`  
Điều kiện đã kiểm: `eqlen O A O B`

- Cho góc xOy khác góc bẹt. Trên Ox lấy điểm A, trên Oy lấy điểm B sao cho OA = OB.
- Cho góc xOy. Lấy A thuộc tia Ox, B thuộc tia Oy sao cho OA = OB.

### Dựng tam giác đều, vuông cân về một phía

**Bối cảnh: Cho tam giác ABC.**  
Cách vẽ trên ToanViet: `M = quay(B, A, 60) về phía ngoài`  
Điều kiện đã kiểm: `eqlen A B A M`, `eqlen A B B M`, `opp M A B C`

- Trên nửa mặt phẳng bờ AB không chứa C, dựng tam giác đều ABM.
- Về phía ngoài tam giác ABC, dựng tam giác đều ABM.
- Vẽ tam giác đều ABM (M và C nằm khác phía đối với đường thẳng AB).
- Trên nửa mặt phẳng bờ AB không chứa điểm C, vẽ tam giác ABM đều.
- Dựng ra phía ngoài tam giác đều ABM có cạnh AB.

**Bối cảnh: Cho tam giác ABC.**  
Cách vẽ trên ToanViet: `M, N = tam giác đều dựng ngoài AB, AC`  
Điều kiện đã kiểm: `eqlen A B B M`, `eqlen A C C N`, `opp M A B C`, `opp N A C B`

- Trên các nửa mặt phẳng bờ AB không chứa C và bờ AC không chứa B, lần lượt dựng các tam giác đều ABM và ACN.
- Về phía ngoài tam giác ABC, dựng các tam giác đều ABM và ACN.
- Dựng ra phía ngoài hai tam giác đều ABM và ACN.

**Bối cảnh: Cho tam giác ABC.**  
Cách vẽ trên ToanViet: `hai tam giác đều BME, CMN cùng phía với A`  
Điều kiện đã kiểm: `eqlen B M B E`, `eqlen B M M E`, `eqlen C M C N`, `eqlen C M M N`, `same E B C A`, `same N B C A`

- Lấy điểm M trên cạnh BC (M ≠ B, C). Trên nửa mặt phẳng bờ BC chứa A, vẽ các tam giác đều BME và CMN.
- Lấy điểm M nằm trên cạnh BC. Trên nửa mặt phẳng bờ BC chứa A, dựng các tam giác đều BME và CMN.

**Bối cảnh: Cho tam giác ABC.**  
Cách vẽ trên ToanViet: `M = quay(B, A, 90) về phía ngoài`  
Điều kiện đã kiểm: `eqlen A B A M`, `perp A B A M`, `opp M A B C`

- Trên nửa mặt phẳng bờ AB không chứa C, vẽ tam giác ABM vuông cân tại A.
- Trên nửa mặt phẳng bờ AB không chứa C, vẽ tam giác ABM vuông cân tại A (AM = AB, widehat{MAB} = 90°).
- Về phía ngoài tam giác ABC, dựng tam giác ABM vuông cân tại A.

**Bối cảnh: Cho tam giác ABC.**  
Cách vẽ trên ToanViet: `M, N = tam giác vuông cân dựng ngoài AB, AC`  
Điều kiện đã kiểm: `eqlen A B A M`, `perp A B A M`, `eqlen A C A N`, `perp A C A N`, `opp M A B C`, `opp N A C B`

- Trên nửa mặt phẳng bờ AB không chứa C, vẽ tam giác ABM vuông cân tại A; trên nửa mặt phẳng bờ AC không chứa B, vẽ tam giác ACN vuông cân tại A.
- Về phía ngoài tam giác ABC, dựng các tam giác ABM và ACN vuông cân tại A.

### Hai đoạn thẳng chung trung điểm

**Câu mở đầu tự đề cập hình**  
Cách vẽ trên ToanViet: `O trung điểm cả AB và MN`  
Điều kiện đã kiểm: `mid O A B`, `mid O M N`

- Cho hai đoạn thẳng AB và MN cắt nhau tại trung điểm O của mỗi đoạn.
- Cho hai đoạn thẳng AB và MN có chung trung điểm O.
- Cho hai đoạn thẳng AB và MN cắt nhau tại O. Biết O là trung điểm của AB và MN.
- Cho O là trung điểm của hai đoạn thẳng AB và MN.

### Hai tam giác bằng nhau

**Câu mở đầu tự đề cập hình**  
Cách vẽ trên ToanViet: `tam giác MNP là bản sao của ABC`  
Điều kiện đã kiểm: `eqlen A B M N`, `eqlen B C N P`, `eqlen A C M P`

- Cho tam giác ABC và tam giác MNP có AB = MN, BC = NP, AC = MP.
- Cho hai tam giác ABC và MNP có AB = MN, BC = NP, CA = PM.

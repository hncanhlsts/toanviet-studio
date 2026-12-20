# Đọc đề từng ý, kiểm rồi mới xuất hình (hình phẳng)

## 1. Mục đích

Giáo viên dán đề, ToanViet tách đề thành từng ý, nói rõ **mỗi ý có vẽ được không**, dựng từng bước, đo lại trên hình, và chỉ xuất
hình khi đạt. Không đoán âm thầm.

Hiện trạng (Câu 22, đường tròn đường kính PQ): bộ đọc `src/dedehinh.js` đặt A, B, M ở góc tuỳ ý, đặt C vào chỗ trống, và trả về
danh sách "chưa hiểu" rỗng. Hình sai mà không có cảnh báo.

**Mục tiêu**
- Mọi câu của đề đều xuất hiện trong bảng ý, không câu nào bị bỏ lặng lẽ.
- Mọi điều kiện đọc được đều được đo trên hình. Không đạt thì không xuất hình chính thức.
- Đề khó vẫn làm được nhờ AI, qua cùng bước đo.

**Không làm trong đợt này:** hình không gian; chứng minh hay giải toán; mô hình AI chạy trong máy; gọi API AI (vẫn chép – dán).

**Coi là thất bại nếu:** có hình được báo đạt nhưng vi phạm một điều kiện ghi rõ trong đề.

## 2. Các cách đã cân nhắc

| Cách | Được | Mất |
|---|---|---|
| A. Chỉ bộ đọc trong máy | Không cần mạng, nhanh | Cách viết lạ thì chịu |
| B. AI đọc, ToanViet dựng và kiểm | Hiểu nhiều kiểu đề | Lần nào cũng chép – dán |
| **C. Kết hợp (đã chọn 20/12/2026)** | Đề quen nhanh, đề khó vẫn làm được | Nhiều việc nhất |

## 3. Bảng ý

Một **ý** là một mệnh đề của đề ("vẽ dây AB đi qua D", "vuông góc với PQ" là hai ý). Mỗi ý gồm:

| Trường | Nội dung |
|---|---|
| `cau` | chữ trong đề, nguyên văn |
| `loai` | `cho` (đề cho), `chung_minh`, `hoi` (tính, tìm) |
| `ketQua` | `ve` (vẽ được), `khong_ve` (không cần vẽ), `chua` (chưa vẽ được) |
| `lyDo` | khi `chua`: chưa hiểu câu chữ / thiếu dữ kiện / mâu thuẫn / chưa hỗ trợ phép dựng |
| `dieuKien` | danh sách điều kiện đo được |
| `nguon` | `may` hoặc `ai` |

Quy tắc:
- **Phủ kín:** sau khi khớp mẫu, phần chữ còn lại của một mệnh đề mà còn tên điểm hoặc từ hình học (vuông góc, song song, tiếp tuyến,
  trên, thuộc, cắt, bằng…) thì ý đó là `chua`, không được tính là đã hiểu.
- Điểm có tên trong đề mà không điều kiện nào xác định và cũng không phải điểm tự do → thêm một dòng `chua`.
- Ý trong phần "chứng minh" không được dùng để dựng hình (tránh vẽ sẵn điều phải chứng minh). Phần "cho thêm" trong câu a), b), c)
  ("c) Trên dây MB lấy C sao cho AM = CM") là ý `cho`.

Điều kiện dùng chung một cách viết với lệnh `kiem` của `src/plane.js`. Đã có: hai đoạn bằng nhau, vuông góc, song song, trên đoạn,
trên cung nhỏ. Cần thêm: thuộc đường tròn, đường kính, tâm, tiếp tuyến, thẳng hàng, trên đường thẳng / tia / tia đối, trung điểm,
tỉ số, phân giác, số đo góc, độ dài, hai điểm khác nhau, cùng phía / khác phía.

## 4. Quy trình

```
đề ─► 1 tách ý ─► 2 dựng từng bước ─► 3 đo ─► đạt hết? ─► xuất hình
                        ▲                        │ chưa
                        └── đổi vị trí tự do ◄───┤
                                                 └─► nhờ AI ─► lại bước 3
```

**Bước đo được tách khỏi bước dựng:** điều kiện lấy từ bảng ý, không lấy từ kịch bản dựng. Kịch bản từ đâu (bộ dựng mới, bộ đọc cũ,
AI, giáo viên sửa tay) cũng qua cùng bộ đo.

Ngoài điều kiện của đề, đo thêm hình có dễ nhìn không: hai điểm khác tên không trùng hay quá sát (dưới 4% bề rộng hình), tam giác
không dẹt (góc dưới 10°). Không đạt thì thử vị trí tự do khác, tối đa 20 lần.

**Dựng:** mỗi điểm được xác định bằng tối đa hai quỹ tích (đường thẳng, đường tròn, trung trực, phân giác) cộng điều kiện chọn nghiệm
(trên đoạn, trên cung, khác điểm nào). Máy tính toạ độ rồi viết ra lệnh kịch bản tương ứng (`trungdiem`, `chan`, `giao`, `giaotron`…)
để giáo viên còn sửa và kéo điểm được. Điểm tự do (đỉnh tam giác, điểm di động) lấy vị trí mặc định và ghi là "vị trí minh hoạ".

## 5. Màn hình

Trong hộp "Chèn hình theo kịch bản" (nút Kịch bản cạnh Hình phẳng), nút đọc đề mở bảng:

```
✔ Đường tròn (O) đường kính PQ                 đề cho
✔ D là trung điểm OQ                           đề cho
✔ Dây AB đi qua D, vuông góc PQ                đề cho
✔ M trên cung nhỏ AP (vị trí minh hoạ)         đề cho
–  D, I, M, P cùng thuộc một đường tròn        phải chứng minh, không vẽ
?  "…"                                          chưa hiểu
[◀ Bước 3/6 ▶]   [ Nhờ AI đọc ý chưa hiểu ]   [ Chèn hình ]   [ Chèn bản nháp ]
```

- Bấm một ý thì phần hình tương ứng được tô sáng.
- **Chèn hình** chỉ bấm được khi không còn ý `chua` và mọi điều kiện đạt.
- **Chèn bản nháp** luôn bấm được khi có hình, kèm danh sách ý chưa đạt ngay dưới nút.
- Giáo viên được đánh dấu "bỏ qua ý này" (ý khi đó hiện là bỏ qua, không tính là đạt) hoặc sửa câu chữ rồi đọc lại.
- Xem từng bước dùng cơ chế bước sẵn có của hình phẳng.

Luồng "Bài giải AI → Word" dùng cùng bộ kiểm: hình không đạt thì không chèn lặng lẽ mà liệt kê trong khung báo, kèm câu nào, ý nào.

## 6. Nhờ AI

Lệnh chép cho AI gồm đề, bảng ý ToanViet đã đọc, và các ý chưa hiểu. AI trả về một khối `toanviet` gồm kịch bản và, cho mỗi ý chưa
hiểu, các dòng `kiem`. ToanViet đo bằng điều kiện **của mình cộng điều kiện của AI**; điều kiện AI thêm ghi `nguon: ai` và hiện nhãn
"AI đọc, thầy cô xem lại", vì AI có thể đọc sai. AI không được xoá hay thay điều kiện ToanViet đã đọc; nếu AI cho là ToanViet đọc
sai thì giáo viên quyết định.

## 7. Các phần mã

| Phần | Việc | Dùng gì |
|---|---|---|
| `src/y-de.js` (mới) | đề → bảng ý | hàm chuẩn hoá chữ của `dedehinh.js` |
| `src/dung-tu-y.js` (mới) | bảng ý → kịch bản từng bước | `plane.js` |
| `src/plane.js` | thêm các loại `kiem` còn thiếu | |
| `src/mod/baigiai.js`, `src/baigiai-chuyen.js` | màn hình bảng ý, cổng kiểm | |
| `src/loi-nhac-ai.js` | lệnh nhờ AI theo ý; đóng gói lại skill | |

`dedehinh.js` giữ nguyên: kịch bản của nó là phương án dự phòng, chỉ được nhận khi qua bộ kiểm.

## 8. Thứ tự làm (mỗi đợt dùng được ngay)

1. **Bảng ý và cổng kiểm**, kịch bản lấy từ bộ đọc cũ. Kết quả: hết hình sai mà không báo, với những ý đã đọc được.
2. **Bộ dựng từng bước** cho tam giác, tứ giác, đường tròn. Kết quả: nhiều đề đạt hơn.
3. **Nhờ AI cho ý chưa hiểu.**

## 9. Kiểm thử

- Bộ đề chuẩn: Câu 22, 43 đề trong `test/de-hinh-phang.js`, và đề giáo viên gửi thêm.
- Mỗi đề trong bộ chuẩn có danh sách điều kiện **viết tay**, độc lập với bộ đọc.
- Số đo mỗi lần chạy: số đề đạt, số đề báo chưa, **số đề báo đạt nhưng sai điều kiện viết tay (phải bằng 0)**.
- Đợt 1 ghi số đo của bộ đọc cũ làm mốc; đợt 2 không được thấp hơn mốc.

## 10. Giới hạn đã biết

- Bộ kiểm chỉ đo điều đã đọc được. Nếu đọc sai nghĩa một câu rồi dựng đúng theo nghĩa sai, hình vẫn "đạt". Vì vậy bảng ý hiển thị
  cách hiểu bằng lời để giáo viên đối chiếu.
- Đề dùng cách viết ngoài các mẫu sẽ thành `chua`. Lúc đầu có thể thấy nhiều ý `chua` hơn cảm giác hiện nay, vì trước đây chúng bị
  đoán âm thầm.

## Phần người làm tự quyết

Cách viết mẫu nhận dạng, cấu trúc bên trong của điều kiện, ngưỡng đo (điểm khởi đầu: lệch độ dài 2%, góc 1,5°), bố cục chi tiết của bảng.

## Trạng thái (20/12/2026)

- **Đợt 3 đã làm:** `DeY.lenhAI` (lời nhắc kèm bảng ý, ý chưa đọc, lỗi lần trước), `DeY.kiemAI` (đo kịch bản theo điều kiện máy đọc
  và dòng `kiem … # ý n` của AI), bảng ý trong hộp "Chèn hình theo kịch bản", nút đổi thành "Chèn bản nháp" khi chưa đạt.
  Phần mã nằm trong `src/de-y.js`, không tách tệp như mục 7.
- **Chưa làm:** tô sáng hình theo ý, "bỏ qua ý này", xem từng bước; với "Bài giải AI → Word" mới đo và báo (không chặn), câu có nhiều hình thì chưa đo;
  hình không gian.
- **Giới hạn:** ý do AI đọc chỉ được đo bằng dòng `kiem` do chính AI viết, nên bảng ghi "thầy cô xem lại".

## Kho cách vẽ (20/12/2026, giáo viên đồng ý)

- Lưu (`src/kho-hinh.js`, localStorage trong thư mục dữ liệu, tối đa 500 đề) khi bấm "Chèn hình" hoặc "Tạo tài liệu Word" và hình đạt bộ đo.
- Chỉ dùng lại khi đúng đề (bỏ qua khoảng trắng, `$`, "Câu n."), đo lại đạt mới dùng. Có "Quên" và "Chép kho cách vẽ". Hình không gian chưa lưu.

## Bài giải AI rút gọn (20/12/2026)

Thay khung và ô dán riêng từng câu bằng một dòng "n hình cần AI" với một nút chép lệnh; dán câu trả lời vào ô nội dung. Ý không đo được
không còn được nêu ở luồng này.

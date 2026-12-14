# Bàn giao: rà soát SGK, SBT, sách tham khảo để bổ sung ngân hàng mô tả hình

Ngày ghi: 14/12/2026. Người giao: phiên Claude Code trên máy của thầy Hoàng Ngọc Cảnh.

## Yêu cầu của thầy
"Rà soát SGK, SBT, sách tham khảo để nhận dạng cấu trúc ra đề hình học. Tìm từ ngữ mô tả cho các cách ra để đưa vào ngân hàng vẽ hình phù hợp." Làm trước khi đóng gói số dựng 9.

## Trạng thái mã nguồn (đã commit, nhánh main)
- Commit mới nhất: `632d357` (bộ 50 bài Toán 7: vẽ đủ 49/50, bài 8 là đề sai).
- Số dựng 8 (2.12.0, buildNumber 8) đã đóng gói và mở trình cài; chưa kiểm trong giao diện thật hai nút nhật ký ở tab Bài giải AI.
- Chưa đẩy GitHub, chưa gắn mốc. Chỉ đẩy khi thầy yêu cầu.
- `npm test` đạt toàn bộ (209 unit, 344/344, 1136/1136, 55 bài, 16/16, 49/50+1 đề sai, 155 giao diện, 30 Bài giải AI).

## Cách làm đã dùng (lặp lại cho nguồn mới)
1. Lấy đề + lời giải từng bài, đưa qua `BaiGiai.figures('#C Bài n.\n<đề>\n#G\n<lời giải>')` (xem `test/kiem-bo-de.js`, `test/kiem-chuyen-de.js`, `test/kiem-de-loi-giai.js`).
2. Ghi lại bài nào "chưa hiểu / tạm / thiếu / lệch lời giải". Lệch là khi lời giải khẳng định điều hình không thoả (tính trên toạ độ thật).
3. Sửa bộ đọc đề `src/dedehinh.js` (hàm `norm`/`dongNghia*` để đổi cách nói về dạng chuẩn; quy tắc dựng trong phần plane/space).
4. Thêm cách viết mới vào `src/ngan-hang-hinh.js` (mỗi ý: id, nhom, ctx, kiem, ve, cau; tên điểm trong «…»). Kiểm bằng `node test/kiem-ngan-hang.js --chi-tiet`. Phép đo có sẵn: mid, ratio, on, in, inter, centroid, perp, par, foot, eqlen, circ, ortho, ang, bis, opp, same, inc.
5. Dựng lại tài liệu và gói skill: `node build/tao-ngan-hang.js`, `node build/dong-goi-skill.js`, rồi `npm test` (chạy nền, hơn 2 phút), commit cục bộ có dòng `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`.

## Nguồn trong Google Drive của thầy (G:\My Drive\02 - Toan)
Đọc được bằng `pdftotext` (có chữ):
- `Toán 7/Chuyen de hinh hoc lop 7.pdf` (chữ tốt, nhiều "Cho tam giác …").
- `cac-dang-bai-tap-boi-duong-hoc-sinh-gioi-mon-toan-7.pdf` (chữ ổn, 73 câu mở đầu "Cho …").
- `phan-loai-va-giai-chi-tiet-cac-dang-bai-tap-toan-7-knttvcs-tap-1.pdf`, `…tap-2.pdf`.
- `650369921-Cac-Chuyen-de-Boi-Duong-Hoc-Sinh-Gioi-Hinh-Hoc-9-2.pdf`, `680682639-Cac-Chuyen-de-Hinh-Hoc-Boi-Duong-Hoc-Sinh-Gioi-Thcs.pdf`.
- Lưu ý: nhiều PDF dùng bảng mã cũ (VNI/TCVN) nên chữ tiếng Việt vỡ khi trích (ví dụ `TUYỂN TẬP ĐỀ TK TS 10 TPHCM`, `Bồi dưỡng Toán 7`). Cần thử `pdftotext -layout`, đổi bảng mã, hoặc dùng bản Word/.md thay thế.

Là ảnh quét (không có chữ, cần OCR hoặc đọc từng trang bằng công cụ đọc ảnh):
- `SGK THỐNG NHẤT 2026-TOÁN-THCS-x/SGK Toán 6…9 (tập một, tập hai).pdf`.
- `sach-bai-tap-toan-11-tap-1/2-ket-noi-tri-thuc-voi-cuoc-song.pdf`.
- `779136468-Tuyển-Chọn-Cach-Đề-Bồi-Dưỡng-HSG-Toan-8-Hinh-Học-1.pdf`.
Máy này chưa cài `tesseract`.

Nguồn Word chưa mở: `10-11-12-WORD SBT KNTT-CẢ NĂM-x.zip` (214 tệp), các tệp `.md` trong `Sinh de AI` (đã dùng: Toán 11 quan hệ song song, Toán 7 chương 4 tổng hợp; chưa dùng: `Bai_tap_thuc_te_Toan7_Chuong3/4`, `De_Kiem_Tra_Cuoi_HK1_Toan7_De1-4`).

## Đã làm trong đợt rà soát đầu (14/12/2026)
- Dùng PyMuPDF (`import pymupdf`) thay cho `pdftotext`: đọc đúng chữ Việt ở hai sách hình học HSG 9 (`650369921-…Hinh-Hoc-9-2.pdf`, `680682639-…Hinh-Hoc-Boi-Duong-Hoc-Sinh-Gioi-Thcs.pdf`). Các sách Hình học 7 và HSG 7 vẫn vỡ chữ với cả hai công cụ.
- Lọc được 1111 đề mở đầu "Cho …" (tam giác, đường tròn, tứ giác); lúc đầu vẽ đủ 221 đề (20%). Phần lớn đề chưa vẽ đủ là đề HSG nhiều tầng, kèm nhiễu do trích PDF (đầu trang, ký hiệu hình, công thức rời). Chỉ số này không phải tỉ lệ thành công trên đề thường.
- Đã thêm quy tắc đọc đề và 18 ý vào ngân hàng cho: đường tròn nội tiếp tiếp xúc ba cạnh, hai đường tròn tâm–bán kính cắt nhau, ba cát tuyến qua một điểm trong tam giác, đối xứng qua trung điểm, dựng hình bình hành thêm đỉnh, ba chân đường cao, chân phân giác, giao điểm tia–cạnh, trung điểm cung, hai tiếp tuyến vẽ từ B và C, giao điểm thứ hai với đường tròn, hai đường tròn đường kính chung đầu mút, đường tròn tâm tiếp xúc đường thẳng, lấy điểm trên đường vuông góc sao cho dài bằng đoạn cho trước, đường tròn cắt hai cạnh, phân giác / đường song song cắt đường tròn.
- Còn tồn tại (chưa làm): đường tròn đi qua hai điểm và tiếp xúc với đường tròn khác; tiếp tuyến chung ngoài; "phân giác ngoài của góc … cắt cạnh …"; "hai đường tròn (I), (K) tiếp xúc nhau và cùng tiếp xúc …"; "một đường thẳng qua F song song BC cắt AB, EB, EC, AC theo thứ tự tại M, P, Q, N" (nhiều giao điểm một đường); các câu hỏi cực trị / quỹ tích (chỉ cần vẽ hình gốc).

## Việc còn lại
1. Chọn nguồn đọc được chữ, lọc các câu mô tả hình (mở đầu "Cho …", "Gọi …", "Vẽ/Kẻ/Dựng …", "Trên tia … lấy …", "Qua … kẻ …").
2. Đưa từng đề qua `DH.plane` / `DH.space`, gom các câu "chưa hiểu" theo cấu trúc, xếp theo tần suất.
3. Với mỗi cấu trúc phổ biến: sửa bộ đọc đề, thêm ý vào ngân hàng (chỉ ghi dạng câu chung, không chép nguyên văn sách), thêm phép đo nếu cần.
4. Với SGK/SBT quét ảnh: đọc mẫu vài trang hình học (SGK Toán 7 tập 1 chương Tam giác bằng nhau; SGK Toán 8 tập 2; SGK Toán 9 đường tròn) rồi tự ghi lại các cấu trúc đề.
5. Chạy `npm test`, commit cục bộ, báo thầy; chỉ đóng gói số dựng 9 khi thầy yêu cầu.

## Ràng buộc từ thầy
Luôn trả lời bằng tiếng Việt. Không đưa tên, email thầy vào yêu cầu gửi ra dịch vụ ngoài. Không đẩy GitHub hoặc gắn mốc khi chưa được yêu cầu. Bản sửa lỗi giữ số phiên bản và tăng `build.buildNumber`; chỉ tăng số phiên bản khi thêm tính năng.

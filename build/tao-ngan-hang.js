// Sinh tai-lieu/ngan-hang-mo-ta-hinh.md từ src/ngan-hang-hinh.js: mỗi ý hình học có những cách viết nào (đã kiểm: vẽ ra đúng),
// ToanViet dựng bằng lệnh gì. Chạy: node build/tao-ngan-hang.js            (ghi tệp)
//                                  node build/tao-ngan-hang.js --kiem-tra  (báo nếu tệp cũ hơn ngân hàng)
const fs = require('fs'), path = require('path');
const NH = require('../src/ngan-hang-hinh.js');
const out = path.join(__dirname, '..', 'tai-lieu', 'ngan-hang-mo-ta-hinh.md');
const nhomKg = {}, nhomPh = {};
NH.BANK.forEach((e) => { const kg = NH.CTX[e.ctx].loai === 'kg'; const g = (kg ? nhomKg : nhomPh); (g[e.nhom] = g[e.nhom] || []).push(e); });
const md = [];
md.push('# Ngân hàng mô tả hình học — cách viết đề và cách ToanViet vẽ', '');
md.push('Tệp này sinh tự động từ `src/ngan-hang-hinh.js` (`node build/tao-ngan-hang.js`). Mọi cách viết dưới đây đã được kiểm bằng `test/kiem-ngan-hang.js`: đưa vào đề mẫu, vẽ, rồi đo lại toạ độ (trung điểm, tỉ số, giao điểm, song song, vuông góc…) — không chỉ so chữ.', '');
md.push('**Nguyên tắc:** hình chỉ được vẽ từ **phần đề bài**. Lời giải chỉ được thêm những điểm nó tự dựng (“Gọi E = AB ∩ CD”, “Kẻ AH ⊥ BC”, “Qua M kẻ …”). Sau khi vẽ, các điều lời giải khẳng định (trung điểm, ∥, ⊥, giao điểm, trọng tâm) được đo lại trên hình; điều nào không thoả sẽ được báo “lệch”.', '');
const mau = (e, c) => NH.viet(c, 'chu', NH.DOI_TEN[0]);
const phan = (tieude, g) => {
  md.push('## ' + tieude, '');
  Object.keys(g).forEach((nhom) => {
    md.push('### ' + nhom, '');
    g[nhom].forEach((e) => {
      const cx = NH.CTX[e.ctx];
      md.push('**' + (cx.de ? 'Bối cảnh: ' + NH.viet(cx.de, 'chu', NH.DOI_TEN[0]) : 'Câu mở đầu tự đề cập hình') + '**  ', 'Cách vẽ trên ToanViet: `' + e.ve + '`  ', 'Điều kiện đã kiểm: ' + e.kiem.map((k) => '`' + k + '`').join(', '), '');
      e.cau.forEach((c) => md.push('- ' + mau(e, c)));
      md.push('');
    });
  });
};
phan('Hình không gian', nhomKg);
phan('Hình phẳng', nhomPh);
const text = md.join('\n');
if (process.argv.includes('--kiem-tra')) {
  const cu = fs.existsSync(out) ? fs.readFileSync(out, 'utf8') : '';
  if (cu !== text) { console.error('tai-lieu/ngan-hang-mo-ta-hinh.md cũ hơn ngân hàng — chạy: node build/tao-ngan-hang.js'); process.exit(1); }
  console.log('✔ tài liệu ngân hàng mô tả khớp mã nguồn'); process.exit(0);
}
fs.writeFileSync(out, text);
console.log('Đã ghi ' + out + ' (' + NH.BANK.length + ' ý, ' + NH.BANK.reduce((s, e) => s + e.cau.length, 0) + ' cách viết)');

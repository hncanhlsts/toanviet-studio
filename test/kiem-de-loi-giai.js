// Kiểm hình vẽ ↔ lời giải trên tệp đề + bài giải thật (test/du-lieu/*.md, tách bằng build/tach-de-loigiai.js):
// mỗi bài được đưa qua BaiGiai.figures() như khi dùng thật (hình chỉ vẽ từ đề + điểm lời giải tự dựng), rồi báo
//  • câu của đề chưa hiểu · điểm lời giải nhắc tới mà hình không có · điều lời giải khẳng định mà hình không thoả.
global.window = global;
const R = __dirname + '/../src/';
require(R + 'mathexpr.js'); require(R + 'plane.js'); require(R + 'space.js'); require(R + 'dedehinh.js'); require(R + 'doi-chieu-hinh.js');
const BG = require(R + 'baigiai-chuyen.js'); const { tach } = require(__dirname + '/../build/tach-de-loigiai.js');
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, 'du-lieu');
const PN = "[A-Z](?:'{1,2})?";
// Lời giải của chính tệp đề viết sai (hình đúng theo đề, lời giải khẳng định điều không đúng): ghi nhận để không báo lỗi hình
const LOI_GIAI_SAI = { 'quan-he-song-song.md Dạng 1: 10': 'M, N là trung điểm AB, AC nên MN ∥ BC (lời giải viết MN ∥ AB)' };
let tong = 0, chua = 0, lech = 0, sai = 0; const rows = [];
fs.readdirSync(dir).filter((f) => f.endsWith('.md')).forEach((f) => {
  tach(fs.readFileSync(path.join(dir, f), 'utf8')).forEach((b) => {
    const md = '#C ' + b.dang.slice(0, 6) + ' ' + (b.so || 'mẫu') + '.\n' + b.de + '\n#G\n' + b.loigiai;
    const r = BG.figures(md); tong++;
    (r.loi || []).forEach((x) => {
      if (x.chuaHieu.length) { chua++; rows.push(f + ' ' + b.dang.slice(0, 7) + ' ' + b.so + ' chưa hiểu: ' + x.chuaHieu[0].slice(0, 100)); }
      if ((x.lech || []).length) { const kk = f + ' ' + b.dang.slice(0, 6) + ': ' + b.so; if (LOI_GIAI_SAI[kk]) { sai++; rows.push(kk + ' — lời giải sai, hình đúng đề (' + LOI_GIAI_SAI[kk] + ')'); } else { lech++; rows.push(f + ' ' + b.dang.slice(0, 7) + ' ' + b.so + ' lệch: ' + x.lech.join('; ')); } }
    });
    if (!(r.loi || []).length) rows.push(f + ' ' + b.dang.slice(0, 7) + ' ' + b.so + ' (không vẽ được hình)');
  });
});
rows.forEach((x) => console.log(' -', x));
console.log('Tổng ' + tong + ' bài | đề chưa hiểu: ' + chua + ' | hình lệch lời giải: ' + lech + ' | lời giải sai đã ghi nhận: ' + sai);
process.exitCode = chua || lech ? 1 : 0;

// Chạy lại nhật ký lỗi vẽ hình với bộ đọc đề hiện tại (mỗi lần cập nhật tính năng vẽ hình):
//   node build/nhat-ky-hinh.js [tệp.jsonl] [--ai tệp-lệnh.txt]
// In: câu nào đã vẽ được (xoá khỏi nhật ký nếu thêm --don), câu nào còn lỗi; --ai ghi lệnh nhờ AI chỉnh lại phần đề cho các câu còn lỗi.
global.window = global;
const fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..', 'src') + path.sep;
['mathexpr', 'plane', 'space', 'dedehinh', 'doi-chieu-hinh'].forEach((m) => require(R + m + '.js'));
const BG = require(R + 'baigiai-chuyen.js'), NK = require(R + 'nhat-ky-hinh.js'), NH = require(R + 'ngan-hang-hinh.js');
const arg = process.argv.slice(2), tep = arg.find((a) => /\.jsonl$/.test(a)) || path.join(process.env.APPDATA || '', 'ToanViet Studio', 'nhat-ky-ve-hinh.jsonl');
if (!fs.existsSync(tep)) { console.log('Chưa có nhật ký: ' + tep); process.exit(0); }
const ds = NK.gop(NK.docDong(fs.readFileSync(tep, 'utf8')));
const con = [], xong = [];
ds.forEach((r) => {
  const out = BG.figures('#C Câu 1.\n' + r.de + '\n#G\n' + (r.gi || ''));
  const L = (out.loi || []).filter((x) => !x.du || (x.lech || []).length);
  if (L.length) con.push(NK.banGhi(L, r.ver)[0] || r); else xong.push(r);
});
console.log('Nhật ký ' + ds.length + ' lỗi: đã vẽ được ' + xong.length + ', còn lỗi ' + con.length);
con.forEach((r, i) => console.log(' ' + (i + 1) + '. ' + r.de.slice(0, 90).replace(/\s+/g, ' ') + ' → ' + [].concat(r.chuaHieu.map((c) => 'chưa hiểu “' + c.slice(0, 50) + '”'), r.thieu.length ? ['thiếu ' + r.thieu.join(',')] : [], r.tam.length ? ['tạm ' + r.tam.join(',')] : [], r.lech.map((l) => 'lệch ' + l)).join(' · ')));
const ai = arg[arg.indexOf('--ai') + 1];
if (arg.includes('--ai') && ai) { fs.writeFileSync(ai, NK.lenhAI(con, NH), 'utf8'); console.log('Đã ghi lệnh nhờ AI: ' + ai); }
if (arg.includes('--don')) { fs.writeFileSync(tep, con.map((r) => JSON.stringify(r)).join('\n') + (con.length ? '\n' : ''), 'utf8'); console.log('Đã dọn nhật ký: giữ ' + con.length + ' lỗi còn lại'); }

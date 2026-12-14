// Kiểm hình vẽ ↔ lời giải trên chuyên đề dạng "**Câu n:** đề … **Đáp án:** … **Lời giải:** …" (test/du-lieu/chuyen-de-*.md):
// mọi câu phải vẽ được hình đủ ý đề và không lệch lời giải.
global.window = global;
const R = __dirname + '/../src/';
['mathexpr', 'plane', 'space', 'dedehinh', 'doi-chieu-hinh'].forEach((m) => require(R + m + '.js'));
const BG = require(R + 'baigiai-chuyen.js');
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, 'du-lieu'); let tong = 0, hong = 0;
fs.readdirSync(dir).filter((f) => /^chuyen-de-.*\.md$/.test(f)).forEach((f) => {
  const txt = fs.readFileSync(path.join(dir, f), 'utf8');
  txt.split(/\n(?=\*\*(?:Câu|Ví dụ)\s*\d+)/).filter((x) => /^\*\*(?:Câu|Ví dụ)/.test(x)).forEach((b) => {
    const nh = /^\*\*((?:Câu|Ví dụ)\s*\d+)/.exec(b)[1];
    const de = b.replace(/^\*\*[^*]*\*\*\s*(?:\[[^\]]*\]\s*)?/, '').split(/\n\*\*Đáp án|\n\*Lời giải|\n\*\*Lời giải/)[0].trim();
    const gi = (/(?:\*\*Lời giải:\*\*|\*Lời giải:\*)\s*([\s\S]*)$/.exec(b) || [, ''])[1].trim();
    const L = BG.figures('#C ' + nh + '.\n' + de + '\n#G\n' + gi).loi || []; tong++;
    if (!L.length) { hong++; console.log(' -', f, nh, '(không vẽ được hình)'); return; }
    L.forEach((x) => { if (!x.du || (x.lech || []).length) { hong++; console.log(' -', f, nh, [].concat(x.chuaHieu, (x.thieu || []).map((t) => 'thiếu ' + (t.ten || t)), (x.tam || []).map((t) => 'tạm ' + (t.ten || t)), (x.lech || []).map((l) => 'lệch ' + l)).join('; ')); } });
  });
});
console.log('Chuyên đề: ' + tong + ' câu, ' + hong + ' câu còn lỗi hình');
process.exitCode = hong ? 1 : 0;

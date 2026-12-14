// Tách tệp "Phương pháp giải … .md" thành từng bài: { dang, loai: 'mẫu' | 'tự luyện', so, de, loigiai }.
// Dùng:  node build/tach-de-loigiai.js <tệp.md>        (in thống kê)  hoặc require('./tach-de-loigiai.js').tach(text)
function tach(text) {
  const out = [];
  const dang = text.split(/\n(?=## Dạng \d+)/).slice(1);
  dang.forEach((d) => {
    const ten = (d.match(/^## (Dạng \d+[^\n]*)/) || [, ''])[1].trim();
    const mau = d.match(/\*\*Bài mẫu:\*\*\s*([\s\S]*?)\n\s*\n\*\*Lời giải mẫu:\*\*\s*([\s\S]*?)(?=\n###\s*4\.)/);
    if (mau) out.push({ dang: ten, loai: 'mẫu', so: 0, de: mau[1].trim(), loigiai: mau[2].trim() });
    const tl = d.match(/###\s*4\.[^\n]*\n([\s\S]*?)(?=\n###\s*5\.)/);
    const ll = d.match(/###\s*5\.[^\n]*\n([\s\S]*)$/);
    const de = {};
    if (tl) tl[1].split('\n').forEach((l) => { const m = /^\s*(\d+)\.\s+(.*)$/.exec(l); if (m) de[m[1]] = m[2].trim(); });
    const gi = {};
    if (ll) ll[1].split(/\n(?=\*\*Bài \d+:?\*\*)/).forEach((b) => { const m = /^\*\*Bài (\d+):?\*\*\s*([\s\S]*)$/.exec(b); if (m) gi[m[1]] = m[2].trim(); });
    Object.keys(de).forEach((k) => out.push({ dang: ten, loai: 'tự luyện', so: +k, de: de[k], loigiai: gi[k] || '' }));
  });
  return out;
}
module.exports = { tach };
if (require.main === module) {
  const fs = require('fs');
  const r = tach(fs.readFileSync(process.argv[2], 'utf8'));
  console.log(r.length + ' bài; có lời giải: ' + r.filter((x) => x.loigiai).length);
  const by = {}; r.forEach((x) => { by[x.dang] = (by[x.dang] || 0) + 1; });
  Object.keys(by).forEach((k) => console.log('  ' + k.slice(0, 80) + ': ' + by[k]));
}

// Kiểm hình vẽ ↔ lời giải trên bộ 50 bài Toán 7 (Chương IV, tam giác bằng nhau): "Bài n:" đề ở PHẦN A, "#### Bài n" lời giải ở PHẦN B.
global.window = global; const R = __dirname + '/../src/';
['mathexpr','plane','space','dedehinh','doi-chieu-hinh'].forEach(m=>require(R+m+'.js'));
const BG = require(R+'baigiai-chuyen.js');
const txt = require('fs').readFileSync(__dirname + '/du-lieu-bai/tam-giac-bang-nhau-toan7.md','utf8');
const [A, B] = txt.split('## PHẦN B');
const de = {}, gi = {};
A.split(/\n(?=\*\*Bài \d+:\*\*)/).forEach(b => { const m = /^\*\*Bài (\d+):\*\*\s*([\s\S]*)$/.exec(b); if (m) de[m[1]] = m[2].replace(/\n(?:---|###)[\s\S]*$/, '').trim(); });
B.split(/\n(?=#### Bài \d+)/).forEach(b => { const m = /^#### Bài (\d+)\s*([\s\S]*)$/.exec(b); if (m) gi[m[1]] = m[2].replace(/\n---[\s\S]*$/, '').replace(/\n###[\s\S]*$/, '').trim(); });
// đề viết sai (hình vẽ đúng theo chữ của đề, lời giải dùng điều khác): ghi nhận để không tính là lỗi vẽ
const DE_SAI = { 8: 'đề ghi "cùng phía với C đối với AB" nhưng lời giải dùng góc so le trong, phải là "khác phía"' };
let sai = 0, ok = 0, tam = 0, lech = 0, chua = 0, none = 0; const rows = [];
for (let i = 1; i <= 50; i++) {
  const r = BG.figures('#C Bài ' + i + '.\n' + de[i] + '\n#G\n' + (gi[i] || '')); const L = r.loi || [];
  if (!L.length) { none++; rows.push('Bài ' + i + ': KHÔNG vẽ được'); continue; }
  const x = L[0]; const p = [];
  if (x.chuaHieu && x.chuaHieu.length) p.push('chưa hiểu: ' + x.chuaHieu.map(s => s.slice(0, 70)).join(' | '));
  if (x.thieu && x.thieu.length) p.push('thiếu ' + x.thieu.map(t => t.ten || t).join(','));
  if (x.tam && x.tam.length) p.push('tạm ' + x.tam.map(t => t.ten || t).join(','));
  if (x.lech && x.lech.length) p.push('LỆCH ' + x.lech.join('; '));
  if (!p.length) ok++; else if (DE_SAI[i] && !(x.chuaHieu && x.chuaHieu.length) && !(x.tam && x.tam.length)) { sai++; rows.push('Bài ' + i + ': đề sai, hình đúng theo đề — ' + DE_SAI[i]); } else { if (x.lech && x.lech.length) lech++; else if (x.chuaHieu && x.chuaHieu.length) chua++; else tam++; rows.push('Bài ' + i + ': ' + p.join(' ; ')); }
}
console.log(rows.join('\n')); console.log('ĐỦ ' + ok + ' | đề sai đã ghi nhận ' + sai + ' | tạm/thiếu ' + tam + ' | chưa hiểu ' + chua + ' | lệch ' + lech + ' | không vẽ ' + none);
process.exitCode = ok + sai === 50 ? 0 : 1;

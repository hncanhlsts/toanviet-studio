// Sinh tai-lieu/ngan-hang-mo-ta-hinh.md từ src/ngan-hang-hinh.js theo kiểu TỪ ĐIỂN ÁNH XẠ:
//   câu chữ trong đề  →  ràng buộc hình học  →  quy tắc xác định vị trí (cách ToanViet dựng).
// Mọi cách viết đã được test/kiem-ngan-hang.js kiểm (đưa vào đề mẫu, vẽ, đo lại toạ độ).
// Chạy: node build/tao-ngan-hang.js            (ghi tệp)
//       node build/tao-ngan-hang.js --kiem-tra  (báo nếu tệp cũ hơn ngân hàng)
const fs = require('fs'), path = require('path');
const NH = require('../src/ngan-hang-hinh.js');
const out = path.join(__dirname, '..', 'tai-lieu', 'ngan-hang-mo-ta-hinh.md');

// Mục trình bày: nhóm của ngân hàng → mục của từ điển
const MUC = [
  ['2. Điểm, đoạn thẳng, đường thẳng: trung điểm, chia tỉ số, giao điểm, đối xứng, song song, hình chiếu', 'ph', ['Trung điểm', 'Điểm chia đoạn theo tỉ số', 'Điểm thuộc cạnh (vị trí tuỳ ý)', 'Giao điểm hai đường thẳng', 'Điểm đối xứng, tia đối', 'Điểm đối xứng', 'Điểm cách một điểm cho trước', 'Đường thẳng qua một điểm song song', 'Đường cao, hình chiếu', 'Hai đoạn thẳng chung trung điểm']],
  ['3. Góc, tia phân giác, đường đặc biệt trong tam giác', 'ph', ['Góc, tia', 'Phân giác', 'Trung tuyến', 'Trọng tâm, trực tâm, tâm đường tròn']],
  ['4. Tam giác, tứ giác đặc biệt và hình dựng thêm', 'ph', ['Dạng tam giác đặc biệt', 'Tứ giác đặc biệt', 'Dựng tam giác đều, vuông cân về một phía', 'Dựng hình bình hành', 'Hai tam giác bằng nhau']],
  ['5. Đường tròn, tiếp tuyến, vị trí tương đối', 'ph', ['Đường tròn', 'Đường tròn nội tiếp, ngoại tiếp', 'Hai đường tròn']],
  ['6. Hình không gian', 'kg', null],
];

// Ràng buộc: dịch điều kiện kiểm (kiem) sang lời toán học
const ten = (s) => s.replace(/^([A-Z])(\d)$/, '$1$2');
const T = {
  mid: (a) => `${a[0]} là trung điểm của ${a[1]}${a[2]} (${a[0]} ∈ ${a[1]}${a[2]}, ${a[0]}${a[1]} = ${a[0]}${a[2]} = ½·${a[1]}${a[2]})`,
  ratio: (a) => `${a[0]} ∈ ${a[1]}${a[2]}, ${a[1]}${a[0]} = ${(+a[3]).toFixed(2).replace(/\.?0+$/, '')}·${a[1]}${a[2]}`,
  on: (a) => `${a[0]} nằm trên đường thẳng ${a[1]}${a[2]}`,
  in: (a) => `${a[0]} nằm giữa ${a[1]} và ${a[2]} (thẳng hàng, thuộc đoạn ${a[1]}${a[2]})`,
  inter: (a) => `${a[0]} ∈ ${a[1]}${a[2]} và ${a[0]} ∈ ${a[3]}${a[4]} (giao điểm duy nhất)`,
  interPl: (a) => `${a[0]} là giao điểm của đường thẳng và mặt phẳng`,
  centroid: (a) => `${a[0]} là trọng tâm tam giác ${a[1]}${a[2]}${a[3]} (giao ba trung tuyến)`,
  perp: (a) => `${a[0]}${a[1]} ⊥ ${a[2]}${a[3]}`,
  par: (a) => `${a[0]}${a[1]} ∥ ${a[2]}${a[3]}`,
  foot: (a) => `${a[0]} ∈ ${a[2]}${a[3]} và ${a[1]}${a[0]} ⊥ ${a[2]}${a[3]} (${a[0]} là hình chiếu của ${a[1]})`,
  eqlen: (a) => `${a[0]}${a[1]} = ${a[2]}${a[3]}`,
  circ: (a) => `${a[0]}${a[1]} = ${a[0]}${a[2]} = ${a[0]}${a[3]} (${a[1]}, ${a[2]}, ${a[3]} cùng nằm trên đường tròn tâm ${a[0]})`,
  ortho: (a) => `${a[0]} là trực tâm tam giác ${a[1]}${a[2]}${a[3]}`,
  ang: (a) => `∠${a[0]}${a[1]}${a[2]} = ${a[3]}°`,
  bis: (a) => `${a[1]}${a[0]} là phân giác góc ${a[2]}${a[1]}${a[3]} (∠${a[2]}${a[1]}${a[0]} = ∠${a[0]}${a[1]}${a[3]}), ${a[0]} ∈ ${a[2]}${a[3]}`,
  opp: (a) => `${a[0]} và ${a[3]} nằm khác phía đối với đường thẳng ${a[1]}${a[2]}`,
  same: (a) => `${a[0]} và ${a[3]} nằm cùng phía đối với đường thẳng ${a[1]}${a[2]}`,
  inc: (a) => `${a[0]} cách đều ba cạnh tam giác ${a[1]}${a[2]}${a[3]} (tâm đường tròn nội tiếp)`,
  perpPl: (a) => `${a[0]}${a[1]} ⊥ mặt phẳng đáy`,
  above: (a) => `${a[0]} nằm phía trên mặt phẳng đáy`,
  coplanar: (a) => `${a.join(', ')} đồng phẳng`,
  onPl: (a) => `${a[0]} thuộc mặt phẳng ${a[1]}`,
  lr: (a) => `${a[0]}${a[1]} ∥ ${a[2]}${a[3]}, tỉ số ${a[4]}`,
};
const rangBuoc = (e) => e.kiem.map((k) => { const t = k.split(' '); return (T[t[0]] ? T[t[0]](t.slice(1)) : k); }).join('; ');
const mau = (c) => NH.viet(c, 'chu', NH.DOI_TEN[0]);

// Quy tắc xác định vị trí: dịch lệnh dựng của ToanViet sang lời, kèm lệnh gốc
const LENH = {
  trungdiem: (a) => 'trung điểm của đoạn ' + a.join(''), chia: (a) => 'điểm chia đoạn ' + a[0] + a[1] + ' theo tỉ số ' + a[2] + ' tính từ ' + a[0],
  giao: (a) => 'giao điểm của đường ' + a[0] + a[1] + ' và đường ' + a[2] + a[3], chan: (a) => 'chân đường vuông góc hạ từ ' + a[0] + ' xuống đường ' + a[1] + a[2],
  doixung: (a) => 'điểm đối xứng của ' + a[0] + ' qua ' + a[1], trongtam: (a) => 'trọng tâm tam giác ' + a.join(''), tructam: (a) => 'trực tâm tam giác ' + a.join(''),
  tamngoai: (a) => 'tâm đường tròn ngoại tiếp tam giác ' + a.join(''), tamnoi: (a) => 'tâm đường tròn nội tiếp tam giác ' + a.join(''),
  quay: (a) => 'ảnh của ' + a[0] + ' khi quay quanh ' + a[1] + ' góc ' + a[2] + '°', tinhtien: (a) => 'ảnh của ' + a[0] + ' qua phép tịnh tiến theo vectơ ' + a[1] + a[2],
  phangiacgoc: (a) => 'điểm trên tia phân giác góc ' + a[0] + a[1] + a[2], giaotronkhac: (a) => 'giao điểm thứ hai của đường ' + a[0] + a[1] + ' với đường tròn tâm ' + a[2],
};
const quyTac = (ve) => { const m = ve.split(' ; ').map((p) => { const q = /^([A-Z][A-Z0-9']*(?:, [A-Z][A-Z0-9']*)*|[A-Z]) = (\w+)\(([^)]*)\)$/.exec(p); if (q && LENH[q[2]]) return q[1] + ' = ' + LENH[q[2]](q[3].split(',').map((x) => x.trim())); return null; }); return m.every(Boolean) ? m.join('; ') + ' — lệnh: ' + ve : ve; };
const esc = (s) => String(s).replace(/\|/g, '\\|');

const md = [];
md.push('# Từ điển ánh xạ đề hình học → hình vẽ ToanViet', '');
md.push('Tệp này sinh tự động từ `src/ngan-hang-hinh.js` (`node build/tao-ngan-hang.js`). Mỗi dòng là một **ý hình học**: *câu chữ trong đề* → *ràng buộc hình học* → *quy tắc xác định vị trí* (cách ToanViet dựng). Mọi cách viết trong cột đầu đã được `test/kiem-ngan-hang.js` kiểm: đưa vào đề mẫu, vẽ, đo lại toạ độ xem ràng buộc có đúng không (hiện mọi dòng đạt).', '');
md.push('**Nguyên tắc:** hình chỉ được vẽ từ **phần đề bài**. Lời giải chỉ được thêm những điểm nó tự dựng (“Gọi E = AB ∩ CD”, “Kẻ AH ⊥ BC”, “Qua M kẻ …”). Điểm đề không đủ dữ kiện để xác định được đặt tạm vào “chỗ trống” hợp lý và được báo trong khung Thuộc tính.', '');
md.push('## 1. Quy trình 4 bước đọc đề và lập thứ tự dựng', '');
md.push('1. **Tách đề thành mệnh đề đơn** theo dấu chấm và các cụm “Cho…”, “Lấy…”, “Kẻ…”, “Gọi…”, “Qua … kẻ …”. (ToanViet: `DeHinh` tách câu, chuẩn hoá cách nói đồng nghĩa trước — ví dụ “đối xứng với B qua trung điểm AC”, “các đường cao BM, CN cắt nhau tại H”.)');
md.push('2. **Tra từ điển** (các mục 2–6 bên dưới): mỗi mệnh đề cho ra một đối tượng mới và danh sách đối tượng đầu vào mà nó phụ thuộc.');
md.push('3. **Sắp xếp cây phụ thuộc:** đối tượng gốc (tự do: tam giác, đường tròn, điểm cho trước) dựng trước; đối tượng phụ thuộc chỉ dựng sau khi mọi đầu vào đã có toạ độ. Điểm phải thoả hai điều kiện thì quy về giao hai quỹ tích (đường–đường, đường–tròn, tròn–tròn).');
md.push('4. **Dựng và kiểm ngoại lệ:** chạy từng bước theo thứ tự; gặp suy biến (hai đường song song không cắt nhau, tiếp tuyến không tồn tại, hai đường tròn không cắt…) thì báo thiếu/đặt tạm thay vì vẽ sai. Sau cùng, nếu có lời giải, `DoiChieuHinh` đo lại các khẳng định của lời giải trên toạ độ thật để phát hiện hình lệch.', '');
md.push('Mọi quy tắc đều quy về ba phép dựng cơ bản: đường thẳng qua hai điểm; đường tròn biết tâm và bán kính; giao điểm của hai đường.', '');
md.push('Ví dụ: đề “Cho đường tròn (O; R). Từ điểm M nằm ngoài (O) vẽ hai tiếp tuyến MA, MB. Đường thẳng qua O vuông góc với AB cắt AB tại H.” → (1) đường tròn (O; R) là gốc; (2) M nằm ngoài, OM > R; (3) I = trung điểm OM, đường tròn (I; IO) cắt (O) tại A, B (tiếp điểm); (4) H = chân đường vuông góc hạ từ O xuống AB.', '');

const dong = (e) => {
  const cx = NH.CTX[e.ctx];
  const goc = cx.de ? 'Bối cảnh: ' + mau(cx.de) : 'Câu mở đầu tự đề cập hình';
  const nen = (e.nen || []).length ? ' Cần có sẵn: ' + e.nen.map(mau).join(' ') : '';
  const cau = e.cau.map((c) => esc(mau(c))).join('<br>');
  return '| ' + cau + ' | ' + esc(rangBuoc(e)) + ' | ' + esc(quyTac(e.ve)) + ' |';
};
const bang = (nhoms, loai) => {
  nhoms.forEach(({ nhom, list }) => {
    md.push('#### ' + nhom, '');
    list.forEach((e) => {
      const cx = NH.CTX[e.ctx];
      const ghi = [cx.de ? 'bối cảnh: ' + mau(cx.de) : 'câu mở đầu tự đề cập hình'].concat((e.nen || []).length ? ['cần có sẵn: ' + e.nen.map(mau).join(' ')] : []).join('; ');
      md.push('*(' + ghi + ')*', '', '| Câu chữ trong đề (các cách viết đã kiểm) | Ràng buộc hình học | Quy tắc xác định vị trí (cách vẽ trên ToanViet) |', '|---|---|---|', dong(e), '');
    });
  });
};
MUC.forEach(([tieu, loai, ds]) => {
  md.push('## ' + tieu, '');
  const g = {}; const thuTu = [];
  NH.BANK.forEach((e) => { const kg = NH.CTX[e.ctx].loai === 'kg'; if ((loai === 'kg') !== kg) return; if (loai === 'ph' && !ds.includes(e.nhom)) return; if (!g[e.nhom]) { g[e.nhom] = []; thuTu.push(e.nhom); } g[e.nhom].push(e); });
  bang(thuTu.map((n) => ({ nhom: n, list: g[n] })), loai);
});
const chua = NH.BANK.filter((e) => NH.CTX[e.ctx].loai === 'ph' && !MUC.some((m) => m[1] === 'ph' && m[2].includes(e.nhom)));
if (chua.length) throw new Error('Nhóm chưa xếp vào mục nào: ' + [...new Set(chua.map((e) => e.nhom))].join(', '));
md.push('## 7. Điều kiện kéo theo và những ý chưa vẽ được', '');
md.push('Mỗi khái niệm trong đề không chỉ tạo đối tượng mới mà còn kéo theo ràng buộc (vuông góc, bằng nhau, thẳng hàng, đồng quy): cột “Ràng buộc” chính là các điều kiện này, và bộ kiểm thử đo lại chúng trên hình thật.', '');
md.push('Những cách ra đề dưới đây chưa được vẽ trọn vẹn (điểm liên quan được đặt tạm và báo trong khung Thuộc tính); nên diễn đạt theo các mẫu ở trên:', '');
md.push('- Đường thẳng **d tự do** không đi qua hai điểm nào đã có (“Cho đường thẳng d và điểm A không thuộc d…”).');
md.push('- “Dựng góc uAv bằng góc xOy” (sao chép góc); các đề **dựng bằng thước và compa theo từng bước** (chỉ vẽ kết quả, không vẽ các cung phụ).');
md.push('- Điểm thoả hai điều kiện quỹ tích phức hợp (“M cách đều hai cạnh AB, AC và cách đều A, B”; “M thuộc d sao cho M cách đều B, C” khi d chỉ được mô tả bằng chữ).');
md.push('- Hai điểm đầu bài rời rạc (“Cho hai điểm A, B. M nằm giữa A và B”) không kèm hình (tam giác, đường tròn…); tô miền hình vành khuyên, hình quạt tròn (hiện chỉ vẽ hai bán kính, không tô).');
md.push('- Hình thang đường cao AH, hai đường thẳng xx′ và yy′ chỉ được mô tả bằng chữ, “AB = k·AC” khi A, B, C không thẳng hàng; các đề **hệ trục Oxy / Oxyz** vẽ theo tọa độ điểm (xem phần tọa độ của ToanViet), chưa có bảng riêng ở đây.');
md.push('- Điểm “nằm trong/ngoài (O)”, dây, góc ở tâm, đường thẳng cắt hay tiếp xúc (O) khi chưa biết các điểm khác: điểm được đặt tạm ở vị trí hợp lý trên hình.', '');
const text = md.join('\n');
if (process.argv.includes('--kiem-tra')) {
  const cu = fs.existsSync(out) ? fs.readFileSync(out, 'utf8') : '';
  if (cu !== text) { console.error('tai-lieu/ngan-hang-mo-ta-hinh.md cũ hơn ngân hàng — chạy: node build/tao-ngan-hang.js'); process.exit(1); }
  console.log('✔ tài liệu ngân hàng mô tả khớp mã nguồn'); process.exit(0);
}
fs.writeFileSync(out, text);
console.log('Đã ghi ' + out + ' (' + NH.BANK.length + ' ý, ' + NH.BANK.reduce((s, e) => s + e.cau.length, 0) + ' cách viết)');

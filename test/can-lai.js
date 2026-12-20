// Căn lại công thức: tệp bị đổi độ hạ dòng thành "chỉ số dưới" (kiểu Google Docs) được trả về w:position
const assert = require('assert');
const { buildDocx, zip } = require('../docx-writer');
const { scan, scanFlat, apply, unzip, lech } = require('../docx-canlai');

const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64');
const alt = 'TVS1:' + Buffer.from(JSON.stringify({ type: 'formula', latex: 'u_n', size: 16 })).toString('base64');
const made = buildDocx('Gọi $u_n$ là số hạng, $u_n$.', { u_n: { png, w: 14, h: 12, depthPt: 4, alt } }, {}).buf;
const gdocs = zip(unzip(made).map((f) => (f.name !== 'word/document.xml' ? f : { name: f.name, data: f.data.toString('utf8').replace(/<w:position w:val="-8"\/>/g, '<w:sz w:val="36"/><w:vertAlign w:val="subscript"/>') })));
assert.ok(lech(gdocs));
assert.ok(!lech(made));
const s = scan(gdocs);
assert.strictEqual(s.jobs.length, 2);
assert.strictEqual(s.list.length, 1);
const xml = unzip(apply(s, new Map(s.jobs.map((j) => [j.i, 4])))).find((f) => f.name === 'word/document.xml').data.toString('utf8');
assert.strictEqual((xml.match(/<w:position w:val="-8"\/>/g) || []).length, 2);
assert.ok(!xml.includes('vertAlign'));
assert.strictEqual(xml, unzip(made).find((f) => f.name === 'word/document.xml').data.toString('utf8'));
// tài liệu đang mở (flat OPC): ảnh chỉ có trong XML (hộp chữ) được bỏ qua, chỉ số lấy theo InlineShapes
const part = (n, t, d) => '<pkg:part pkg:name="/' + n + '" pkg:contentType="x"><pkg:' + t + '>' + d + '</pkg:' + t + '></pkg:part>';
const files = unzip(made), get = (n) => files.find((f) => f.name === n).data;
const flat = '<pkg:package>' + part('word/document.xml', 'xmlData', get('word/document.xml').toString('utf8')) +
  part('word/_rels/document.xml.rels', 'xmlData', get('word/_rels/document.xml.rels').toString('utf8')) +
  files.filter((f) => /media/.test(f.name)).map((f) => part(f.name, 'binaryData', f.data.toString('base64'))).join('') + '</pkg:package>';
const lv = scanFlat(flat, [{ i: 3, data: alt.slice(5) }, { i: 7, data: alt.slice(5) }, { i: 9, data: 'khong-co' }]);
assert.deepStrictEqual(lv.jobs.map((j) => j.i), [3, 7]);
assert.strictEqual(lv.list.length, 1);
console.log('Căn lại công thức trong Word: đạt');

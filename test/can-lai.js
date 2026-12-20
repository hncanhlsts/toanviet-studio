// Căn lại công thức: tệp bị đổi độ hạ dòng thành "chỉ số dưới" (kiểu Google Docs) được trả về w:position
const assert = require('assert');
const { buildDocx, zip } = require('../docx-writer');
const { scan, apply, unzip } = require('../docx-canlai');

const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64');
const alt = 'TVS1:' + Buffer.from(JSON.stringify({ type: 'formula', latex: 'u_n', size: 16 })).toString('base64');
const made = buildDocx('Gọi $u_n$ là số hạng, $u_n$.', { u_n: { png, w: 14, h: 12, depthPt: 4, alt } }, {}).buf;
const gdocs = zip(unzip(made).map((f) => (f.name !== 'word/document.xml' ? f : { name: f.name, data: f.data.toString('utf8').replace(/<w:position w:val="-8"\/>/g, '<w:sz w:val="36"/><w:vertAlign w:val="subscript"/>') })));
const s = scan(gdocs);
assert.strictEqual(s.jobs.length, 2);
assert.strictEqual(s.list.length, 1);
const xml = unzip(apply(s, new Map(s.jobs.map((j) => [j.i, 4])))).find((f) => f.name === 'word/document.xml').data.toString('utf8');
assert.strictEqual((xml.match(/<w:position w:val="-8"\/>/g) || []).length, 2);
assert.ok(!xml.includes('vertAlign'));
assert.strictEqual(xml, unzip(made).find((f) => f.name === 'word/document.xml').data.toString('utf8'));
console.log('Căn lại công thức trong Word: đạt');

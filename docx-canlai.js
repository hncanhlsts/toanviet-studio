// Căn lại công thức ToanViet trong tệp .docx. Google Docs (và vài trình soạn khác) khi lưu làm mất độ hạ dòng
// (w:position) của ảnh công thức nên công thức nhảy lên khỏi đường chân chữ; dữ liệu "TVS1:…" trong văn bản thay thế
// thì còn, nên dựng lại được công thức để đo đúng độ hạ và ghi trả vào tệp. Ảnh, chữ, hình vẽ giữ nguyên.
const zlib = require('zlib');
const { zip } = require('./docx-writer');

function unzip(buf) {
  let end = buf.length - 22;
  while (end >= 0 && buf.readUInt32LE(end) !== 0x06054b50) end--;
  if (end < 0) throw new Error('Không phải tệp .docx');
  const files = [];
  let p = buf.readUInt32LE(end + 16);
  for (let n = buf.readUInt16LE(end + 10); n > 0; n--) {
    const method = buf.readUInt16LE(p + 10), size = buf.readUInt32LE(p + 20), nl = buf.readUInt16LE(p + 28);
    const lh = buf.readUInt32LE(p + 42), name = buf.toString('utf8', p + 46, p + 46 + nl);
    const at = lh + 30 + buf.readUInt16LE(lh + 26) + buf.readUInt16LE(lh + 28), raw = buf.subarray(at, at + size);
    files.push({ name, data: method === 8 ? zlib.inflateRawSync(raw) : Buffer.from(raw) });
    p += 46 + nl + buf.readUInt16LE(p + 30) + buf.readUInt16LE(p + 32);
  }
  return files;
}

// một đoạn chữ (w:r) chỉ chứa một ảnh
const RUN = /(<w:r\b[^>]*>)(<w:rPr\/>|<w:rPr>(?:(?!<\/w:rPr>).)*<\/w:rPr>)?(<w:drawing>(?:(?!<\/w:drawing>).)*<\/w:drawing><\/w:r>)/gs;

function objOf(drawing) {
  const m = drawing.match(/descr="TVS1:([A-Za-z0-9+/=]+)"/);
  if (!m) return null;
  try { return JSON.parse(Buffer.from(m[1], 'base64').toString('utf8')); } catch (e) { return null; }
}

function relsOf(files) {
  const rels = {};
  for (const r of String((files.find((f) => f.name === 'word/_rels/document.xml.rels') || { data: '' }).data).match(/<Relationship\b[^>]*>/g) || []) {
    const id = r.match(/\bId="([^"]+)"/), to = r.match(/\bTarget="([^"]+)"/);
    if (id && to) rels[id[1]] = to[1].startsWith('/') ? to[1].slice(1) : 'word/' + to[1];
  }
  return rels;
}

// một ảnh công thức ToanViet → { o, key, png, w, h } (w, h: point); không phải công thức hoặc ảnh bị cắt xén: null
function picture(drawing, files, rels) {
  const o = objOf(drawing), ext = drawing.match(/<wp:extent cx="(\d+)" cy="(\d+)"/), em = drawing.match(/r:embed="([^"]+)"/);
  if (!o || o.type !== 'formula' || !ext || !em || /<a:srcRect [^>]*="-?[1-9]/.test(drawing)) return null;
  const img = files.find((f) => f.name === rels[em[1]]);
  return img ? { o, key: JSON.stringify([o.latex, o.size, !!o.bold]), png: img.data, w: ext[1] / 12700, h: ext[2] / 12700 } : null;
}

function result(found) {
  const list = new Map();
  const jobs = found.map(({ i, p }) => { if (!list.has(p.key)) list.set(p.key, p.o); return { i, key: p.key, png: p.png, w: p.w, h: p.h }; });
  return { jobs, list: [...list].map(([key, o]) => ({ key, o })) };
}

/** Tệp .docx → { files, xml, jobs: [{ i, key, png, w, h }], list: [{ key, o }] công thức khác nhau } */
function scan(buf) {
  const files = unzip(buf), doc = files.find((f) => f.name === 'word/document.xml');
  if (!doc) throw new Error('Không phải tệp Word (.docx)');
  const xml = doc.data.toString('utf8'), rels = relsOf(files), found = [];
  let i = -1;
  for (const m of xml.matchAll(RUN)) { i++; const p = picture(m[3], files, rels); if (p) found.push({ i, p }); }
  return Object.assign({ files, xml }, result(found));
}

/**
 * Tài liệu đang mở trong Word: flat = Content.WordOpenXML, shapes = [{ i, data }] (chỉ số InlineShapes và dữ liệu TVS1).
 * Ảnh trong XML và trong InlineShapes cùng thứ tự; ảnh nằm trong hộp chữ chỉ có ở XML nên được bỏ qua.
 */
function scanFlat(flat, shapes) {
  const files = [];
  for (const m of String(flat).matchAll(/<pkg:part pkg:name="\/([^"]+)"[^>]*>\s*<pkg:(xmlData|binaryData)[^>]*>([\s\S]*?)<\/pkg:\2>/g)) {
    files.push({ name: m[1], data: m[2] === 'binaryData' ? Buffer.from(m[3], 'base64') : Buffer.from(m[3], 'utf8') });
  }
  const doc = files.find((f) => f.name === 'word/document.xml');
  if (!doc) throw new Error('Không đọc được nội dung tài liệu');
  const rels = relsOf(files), found = [];
  const inl = (doc.data.toString('utf8').match(/<wp:inline\b(?:(?!<\/wp:inline>).)*<\/wp:inline>/gs) || []).filter((d) => d.includes('descr="TVS1:'));
  let k = 0;
  for (const s of shapes) {
    let j = k;
    while (j < inl.length && !inl[j].includes('descr="TVS1:' + s.data + '"')) j++;
    if (j >= inl.length) continue;
    k = j + 1;
    const p = picture(inl[j], files, rels);
    if (p) found.push({ i: s.i, p });
  }
  return result(found);
}

/** Tệp .docx có công thức ToanViet bị đổi thành "chỉ số dưới" (dấu hiệu đã qua Google Docs) không */
function lech(buf) {
  const doc = unzip(buf).find((f) => f.name === 'word/document.xml');
  if (!doc) return false;
  for (const m of doc.data.toString('utf8').matchAll(RUN)) {
    const o = m[2] && m[2].includes('w:val="subscript"') ? objOf(m[3]) : null;
    if (o && o.type === 'formula') return true;
  }
  return false;
}

// thứ tự phần tử trong w:rPr: w:position đứng trước các phần tử này
const AFTER = /<w:(sz|szCs|highlight|u|effect|bdr|shd|fitText|vertAlign|rtl|cs|em|lang)\b/;

/** depths: Map(chỉ số đoạn ảnh → độ hạ, point) → Buffer .docx mới */
function apply(s, depths) {
  let i = -1;
  const xml = s.xml.replace(RUN, (all, open, rPr, rest) => {
    i++;
    const isF = depths.has(i);
    if (!isF && !objOf(rest)) return all; // ảnh không phải của ToanViet: không đụng
    let inner = !rPr || rPr === '<w:rPr/>' ? '' : rPr.slice(7, -8);
    inner = inner.replace(/<w:vertAlign\b[^>]*\/>/g, '');
    if (isF) {
      inner = inner.replace(/<w:(position|sz|szCs)\b[^>]*\/>/g, '');
      const v = -Math.round(depths.get(i) * 2), at = inner.search(AFTER);
      if (v) inner = at < 0 ? inner + '<w:position w:val="' + v + '"/>' : inner.slice(0, at) + '<w:position w:val="' + v + '"/>' + inner.slice(at);
    }
    return open + (inner ? '<w:rPr>' + inner + '</w:rPr>' : '') + rest;
  });
  return zip(s.files.map((f) => (f.name === 'word/document.xml' ? { name: f.name, data: xml } : f)));
}

module.exports = { scan, scanFlat, apply, unzip, lech };

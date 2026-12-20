// Ảnh trong tệp Markdown: ![chú thích](đường dẫn) hoặc <img src="…">. Đường dẫn có thể là tệp nằm cạnh tệp .md, đường dẫn đầy đủ,
// liên kết web (kể cả liên kết chia sẻ Google Drive) hoặc data:. Mô-đun thuần Node để kiểm thử được.
const fs = require('fs');
const path = require('path');

const KIEU = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.webp': 'image/webp', '.bmp': 'image/bmp', '.svg': 'image/svg+xml' };
const TOI_DA = 20 * 1024 * 1024;

const giaiMa = (s) => { try { return decodeURIComponent(s); } catch (e) { return s; } };
// đường dẫn ghi trong nội dung: không chứa khoảng trắng, ngoặc, dấu | (để tách được trong dòng và trong bảng)
const maHoa = (s) => String(s).replace(/[\s()<>|$*]/g, (c) => '%' + c.charCodeAt(0).toString(16).toUpperCase().padStart(2, '0'));

// đổi mọi cách viết ảnh về ![chú thích](đường dẫn); đường dẫn tương đối tính từ thư mục của tệp .md
function ganDuongDan(text, thuMuc) {
  const goc = (src) => {
    const s = String(src || '').trim().replace(/^<(.*)>$/, '$1').replace(/&amp;/g, '&');
    if (/^(https?:|data:)/i.test(s)) return maHoa(s);
    const tep = giaiMa(s.replace(/^file:\/{2,3}/i, ''));
    const day = path.isAbsolute(tep) || !thuMuc ? tep : path.resolve(thuMuc, tep);
    return maHoa(day.replace(/\\/g, '/').replace(/%/g, '%25'));
  };
  const anh = (alt, src) => '![' + String(alt || '').replace(/[\[\]|\n]/g, ' ').trim() + '](' + goc(src) + ')';
  const dinhNghia = {};
  String(text).replace(/^[ \t]{0,3}\[([^\]\n]+)\]:[ \t]*(<[^>\n]*>|\S+)/gm, (m, id, u) => { dinhNghia[id.toLowerCase()] = u; return m; });
  // bỏ qua khối mã ``` … ```
  return String(text).split(/(^```[\s\S]*?^```[ \t]*$)/m).map((phan, i) => (i % 2 ? phan : phan
    .replace(/!\[([^\]\n]*)\]\(\s*(<[^>\n]*>|(?:[^()\n"']|\([^()\n]*\))+?)(?:\s+(?:"[^"\n]*"|'[^'\n]*'))?\s*\)/g, (m, alt, src) => anh(alt, src))
    .replace(/!\[([^\]\n]*)\]\[([^\]\n]*)\]/g, (m, alt, id) => { const u = dinhNghia[(id || alt).toLowerCase()]; return u ? anh(alt, u) : m; })
    .replace(/<img\b[^>]*>/gi, (m) => {
      const src = /\bsrc\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i.exec(m), alt = /\balt\s*=\s*(?:"([^"]*)"|'([^']*)')/i.exec(m);
      return src ? anh(alt ? alt[1] || alt[2] : '', src[1] || src[2] || src[3]) : m;
    }))).join('');
}

// liên kết "chia sẻ" của Google Drive là trang xem, đổi sang liên kết lấy tệp ảnh
function lienKetAnh(u) {
  const m = /^https:\/\/drive\.google\.com\/(?:file\/d\/([\w-]+)|(?:open|uc)\?(?:[^#]*&)?id=([\w-]+))/i.exec(u);
  return m ? 'https://drive.google.com/uc?export=download&id=' + (m[1] || m[2]) : u;
}

// → { ok: true, mime, data: base64 } | { ok: false, error }
async function docAnh(src, tai) {
  const loi = (error) => ({ ok: false, error });
  try {
    if (/^data:/i.test(src)) {
      const m = /^data:(image\/[\w+.-]+)(;base64)?,([\s\S]*)$/i.exec(giaiMa(src));
      return m ? { ok: true, mime: m[1], data: m[2] ? m[3] : Buffer.from(m[3], 'utf8').toString('base64') } : loi('dữ liệu ảnh không đọc được');
    }
    if (/^https?:/i.test(src)) {
      const r = await (tai || fetch)(lienKetAnh(src.replace(/%(20|28|29|7C|24|2A|3C|3E)/gi, (m) => (/(28|29|2A)$/i.test(m) ? giaiMa(m) : m))), { signal: AbortSignal.timeout(20000) });
      if (!r.ok) return loi('máy chủ trả lỗi ' + r.status);
      const mime = String(r.headers.get('content-type') || '').split(';')[0].trim();
      if (!/^image\//i.test(mime)) return loi('liên kết không phải tệp ảnh (hoặc chưa chia sẻ công khai)');
      const b = Buffer.from(await r.arrayBuffer());
      return b.length > TOI_DA ? loi('ảnh quá lớn (trên 20 MB)') : { ok: true, mime, data: b.toString('base64') };
    }
    const tep = giaiMa(src);
    if (/^[\\/]{2}/.test(tep)) return loi('không đọc ảnh ở đường dẫn mạng');
    const mime = KIEU[path.extname(tep).toLowerCase()];
    if (!mime) return loi('không phải tệp ảnh');
    if (!path.isAbsolute(tep)) return loi('không biết thư mục chứa ảnh (hãy mở bằng nút "Mở tệp Markdown")');
    if (!fs.existsSync(tep)) return loi('không tìm thấy tệp ảnh');
    if (fs.statSync(tep).size > TOI_DA) return loi('ảnh quá lớn (trên 20 MB)');
    return { ok: true, mime, data: fs.readFileSync(tep).toString('base64') };
  } catch (e) { return loi(e.name === 'TimeoutError' ? 'quá thời gian chờ tải ảnh' : 'không lấy được ảnh'); }
}

module.exports = { ganDuongDan, docAnh, lienKetAnh };

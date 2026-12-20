// Bộ kiểm thử tự động:  npm test        (cập nhật ảnh chuẩn của hình mẫu: npm test -- --cap-nhat)
// Chạy các tệp test/*.test.js trong một cửa sổ ẩn có đủ các mô-đun của phần mềm.
const { app, BrowserWindow } = require('electron');
const fs = require('fs');
const path = require('path');
const update = process.argv.includes('--cap-nhat');
app.whenReady().then(async () => {
  // kiểm tra cú pháp các tệp của tiến trình chính trước (lỗi ở đây làm phần mềm không mở được)
  for (const f of ['main.js', 'preload.js']) {
    try { new (require('vm').Script)(fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), { filename: f }); console.log('✔ cú pháp ' + f); }
    catch (e) { console.log('✘ cú pháp ' + f + ': ' + e.message); app.exit(1); return; }
  }
  const win = new BrowserWindow({ show: false, webPreferences: { nodeIntegration: false, contextIsolation: false } });
  let failed = 0;
  win.webContents.on('console-message', (e) => {
    const m = e.message;
    if (/^(✔|✘|•|==)/.test(m)) console.log(m);
    if (/^✘/.test(m)) failed++;
  });
  await win.loadFile(path.join(__dirname, 'harness.html'));
  const tests = fs.readdirSync(__dirname).filter((f) => f.endsWith('.test.js')).sort();
  const snapFile = path.join(__dirname, 'anh-chuan.json');
  const snaps = fs.existsSync(snapFile) ? JSON.parse(fs.readFileSync(snapFile, 'utf8')) : {};
  await win.webContents.executeJavaScript('window.__SNAPS = ' + JSON.stringify(snaps) + '; window.__UPDATE = ' + update + ';');
  for (const t of tests) await win.webContents.executeJavaScript('{' + fs.readFileSync(path.join(__dirname, t), 'utf8') + '\n};0');
  const res = await win.webContents.executeJavaScript('window.__summary()');
  if (update) { fs.writeFileSync(snapFile, JSON.stringify(res.snaps, null, 1)); console.log('Đã cập nhật ' + Object.keys(res.snaps).length + ' ảnh chuẩn'); }
  // ảnh trong tệp Markdown (md-anh.js, chạy ở tiến trình chính) và ghép ảnh vào tệp Word
  {
    const { ganDuongDan, docAnh, lienKetAnh } = require('../md-anh.js'), { buildDocx } = require('../docx-writer.js');
    const thuMuc = path.resolve(__dirname), goc = thuMuc.replace(/\\/g, '/').replace(/ /g, '%20');
    const md = ganDuongDan('![a](h 1.png) <img src="b.png" alt="B"> ![c][x]\n\n```\n![giữ](y.png)\n```\n[x]: https://e.vn/c.png', thuMuc);
    const png = Buffer.from('iVBORw0KGgo=', 'base64'), w = buildDocx('![a](x.png)\n![b](y.png)', {}, { anh: { 'x.png': { png, ext: 'png', w: 2000, h: 1000 } } });
    const dat = md.includes('![a](' + goc + '/h%201.png) ![B](' + goc + '/b.png) ![c](https://e.vn/c.png)') && md.includes('![giữ](y.png)')
      && lienKetAnh('https://drive.google.com/file/d/AbC_1/view?usp=sharing') === 'https://drive.google.com/uc?export=download&id=AbC_1'
      && !(await docAnh('//may/o/a.png')).ok && !(await docAnh(goc + '/run.js')).ok && !(await docAnh(goc + '/khong-co.png')).ok
      && w.anh === 1 && w.count === 0 && w.missing.join() === 'y.png';
    console.log((dat ? '✔' : '✘') + ' ảnh Markdown: đường dẫn, Google Drive, tệp không hợp lệ, ghép vào Word' + (dat ? '' : ' ' + JSON.stringify([md, w.anh, w.count, w.missing])));
    if (!dat) res.fail++; else res.pass++;
  }
  console.log(`\nKết quả: ${res.pass} đạt, ${res.fail} lỗi`);
  app.exit(res.fail ? 1 : 0);
});

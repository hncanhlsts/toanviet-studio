// Môn Tin học: mã nguồn, sơ đồ khối thuật toán, khối lệnh Scratch (src/tinhoc.js)
nhom('Môn Tin học: mã nguồn, sơ đồ khối, khối lệnh Scratch (tinhoc.js)');

thu('mọi mẫu Tin học dựng được, không lỗi', () => {
  Object.keys(TinHoc.KINDS).forEach((k) => {
    const d = TinHoc.KINDS[k][1];
    const r = TinHoc.render(Object.assign({ kind: k }, d), d.w, d.h);
    dung(!r.errors.length, k + ' có lỗi: ' + r.errors.join('; '));
    dung(r.svg.length > 50, k + ' chuỗi SVG quá ngắn');
    // Kiểm tra tính hợp lệ XML của chuỗi SVG sinh ra
    const doc = new DOMParser().parseFromString('<svg xmlns="http://www.w3.org/2000/svg">' + r.svg + '</svg>', 'image/svg+xml');
    const pe = doc.querySelector('parsererror');
    if (pe) throw new Error(k + ' tạo ra SVG lỗi cú pháp XML: ' + pe.textContent.replace(/\s+/g, ' ').slice(0, 160));
  });
});

thu('mã nguồn: Python, C++, Pascal, SQL, mã giả tô màu đúng từ khoá', () => {
  const pyToks = TinHoc.codeTokens('for i in range(1, 10): print(i)', 'python', {});
  dung(pyToks.some(([t, k]) => t === 'for' && k === 'kw'), 'Python for keyword');
  dung(pyToks.some(([t, k]) => t === 'print' && k === 'ty'), 'Python print built-in');

  const cppToks = TinHoc.codeTokens('#include <iostream>', 'cpp', {});
  dung(cppToks.some(([t, k]) => t.startsWith('#include') && k === 'pre'), 'C++ #include');
  const cppToks2 = TinHoc.codeTokens('int main() { return 0; }', 'cpp', {});
  dung(cppToks2.some(([t, k]) => t === 'int' && k === 'ty'), 'C++ int type');

  const pasToks = TinHoc.codeTokens('program TinhTong; begin end.', 'pascal', {});
  dung(pasToks.some(([t, k]) => t.toLowerCase() === 'program' && k === 'kw'), 'Pascal program');

  const sqlToks = TinHoc.codeTokens('SELECT * FROM HocSinh WHERE Diem >= 8;', 'sql', {});
  dung(sqlToks.some(([t, k]) => t.toUpperCase() === 'SELECT' && k === 'kw'), 'SQL SELECT');

  const psToks = TinHoc.codeTokens('Bước 1: Nhập n\nBước 2: Nếu n > 0 thì in n', 'pseudo', {});
  dung(psToks.some(([t, k]) => t.toLowerCase() === 'nhập' && k === 'kw'), 'Mã giả Nhập');
  dung(psToks.some(([t, k]) => t.toLowerCase() === 'nếu' && k === 'kw'), 'Mã giả Nếu');
});

thu('sơ đồ khối: tự sinh từ Python (tuần tự, rẽ nhánh if-else, vòng lặp while/for)', () => {
  // Tuần tự
  const f1 = TinHoc.flowFromPython('a = int(input())\nb = int(input())\ns = a + b\nprint(s)');
  dung(f1.nodes.some((n) => n.k === 'start'), 'có start');
  dung(f1.nodes.some((n) => n.k === 'end'), 'có end');
  dung(f1.nodes.filter((n) => n.k === 'io').length >= 3, 'có đủ các khối nhập và xuất');
  dung(f1.nodes.some((n) => n.k === 'proc'), 'có khối xử lý phép gán');

  // Rẽ nhánh if - else
  const f2 = TinHoc.flowFromPython('x = int(input())\nif x > 0:\n    print("Dương")\nelse:\n    print("Âm")');
  dung(f2.nodes.some((n) => n.k === 'cond'), 'có khối điều kiện hình thoi');
  dung(f2.edges.some((e) => e.t === 'Đúng') && f2.edges.some((e) => e.t === 'Sai'), 'có hai nhánh Đúng và Sai');

  // Vòng lặp while
  const f3 = TinHoc.flowFromPython('s = 0\ni = 1\nwhile i <= n:\n    s = s + i\n    i = i + 1\nprint(s)');
  dung(f3.nodes.some((n) => n.k === 'cond'), 'while có khối điều kiện');
  dung(f3.edges.some((e) => e.side === 'l'), 'có đường rẽ nhánh lặp vòng lên');
});

thu('khối Scratch: nhận diện song ngữ (tiếng Anh & tiếng Việt) và render không lỗi', () => {
  const enScript = 'when flag clicked\nrepeat (10)\n  move (10) steps\nend\nsay [Xin chào!]';
  const rEn = TinHoc.render({ ve: 'scratch', lang: 'en', src: enScript }, 360, 240);
  dung(!rEn.errors.length, 'Scratch tiếng Anh: ' + rEn.errors.join('; '));

  const viScript = 'khi bấm vào cờ xanh\nlặp lại (10)\n  di chuyển (10) bước\nkết thúc\nnói [Xin chào!]';
  const rVi = TinHoc.render({ ve: 'scratch', lang: 'vi', src: viScript }, 360, 240);
  dung(!rVi.errors.length, 'Scratch tiếng Việt: ' + rVi.errors.join('; '));

  // Tự động dịch mã tiếng Anh sang tiếng Việt khi chọn lang = 'vi'
  const rAutoTranslate = TinHoc.render({ ve: 'scratch', lang: 'vi', src: enScript }, 360, 240);
  dung(!rAutoTranslate.errors.length, 'Dịch sang tiếng Việt không lỗi: ' + rAutoTranslate.errors.join('; '));
  dung(rAutoTranslate.svg.includes('bước') || rAutoTranslate.svg.includes('lặp') || rAutoTranslate.svg.includes('cờ xanh'), 'Khối dịch sang tiếng Việt thành công');

  // Kiểm tra SVG hợp lệ và dùng chuẩn scratchblocks scratch.mit.edu
  dung(/sb3-|scratchblocks/.test(rVi.svg), 'Scratch dùng chuẩn scratchblocks scratch.mit.edu');
  const doc = new DOMParser().parseFromString('<svg xmlns="http://www.w3.org/2000/svg">' + rVi.svg + '</svg>', 'image/svg+xml');
  dung(!doc.querySelector('parsererror'), 'Scratch SVG không có lỗi XML');
});

thu('ký hiệu SGK Tin học: đầy đủ các nhóm thiết bị mạng, cổng logic, cấu trúc dữ liệu', () => {
  const tinGroups = SGK.GROUPS.filter((g) => g[0].startsWith('Tin học'));
  dung(tinGroups.length >= 3, 'có đủ ít nhất 3 nhóm ký hiệu Tin học');
  const allKinds = [];
  tinGroups.forEach((g) => {
    Object.keys(g[1]).forEach((k) => {
      allKinds.push(k);
      const s = SGK.sizeOf(k);
      const r = SGK.render({ id: 't', kind: k, color: '#1a5fb4', stroke: 2, label: 'Ký hiệu' }, s.w, s.h);
      dung(!r.errors.length, k + ' có lỗi: ' + r.errors.join('; '));
      dung(r.svg && r.svg.length > 20, k + ' svg rỗng');
      const doc = new DOMParser().parseFromString('<svg xmlns="http://www.w3.org/2000/svg">' + r.svg + '</svg>', 'image/svg+xml');
      dung(!doc.querySelector('parsererror'), k + ' SVG bị lỗi cú pháp XML');
    });
  });
  dung(allKinds.includes('pc') && allKinds.includes('router') && allKinds.includes('gate_and') && allKinds.includes('linked_node'), 'đầy đủ các ký hiệu tiêu biểu');
});

nhom('Tin học bổ sung: hệ đếm, logic, bảng tính, thuật toán, CSDL, mạng (tinhoc2.js)');
thu('hệ đếm: chia liên tiếp, khai triển, nhóm bit, cộng trừ nhị phân', () => {
  bang(TinHoc.heDem({ kieu: 'chia', n: '25', b: 2 }).kq, '11001');
  bang(TinHoc.heDem({ kieu: 'chia', n: '255', b: 16 }).kq, 'FF');
  bang(TinHoc.heDem({ kieu: 'khai', n: '1011', b: 2 }).kq, '11');
  bang(TinHoc.heDem({ kieu: 'khai', n: '1F', b: 16 }).kq, '31');
  bang(TinHoc.heDem({ kieu: 'nhom', n: '11010110', b: 16 }).kq, 'D6');
  bang(TinHoc.heDem({ kieu: 'nhom', n: '11010110', b: 8 }).kq, '326');
  bang(TinHoc.heDem({ kieu: 'cong', a2: '1011', b2: '0110' }).kq, '10001');
  bang(TinHoc.heDem({ kieu: 'tru', a2: '1100', b2: '0101' }).kq, '111');
  const r = TinHoc.render({ ve: 'hedem', kieu: 'khai', n: '102', b: 2 }, 300, 100);
  dung(r.errors.length && /không phải số hệ 2/.test(r.errors[0]), 'báo lỗi chữ số sai: ' + r.errors.join(';'));
});
thu('bảng chân trị và mạch logic', () => {
  const t = TinHoc.truthRows('(A ∧ B) ∨ ¬C', false);
  bang(t.rows.length, 9);
  bang(t.rows[0].join('|'), 'A|B|C|(A ∧ B) ∨ ¬C');
  bang(t.rows.slice(1).map((r) => r[3]).join(''), '10101011');
  bang(TinHoc.truthRows('A and not B', true).rows[0].length, 4);
  bang(TinHoc.truthRows("A·B + A'", false).rows.slice(1).map((r) => r[2]).join(''), '1101');
  bang(TinHoc.truthRows('A -> B', false).rows.slice(1).map((r) => r[2]).join(''), '1101');
  const g = TinHoc.render({ ve: 'logic', expr: 'A xor B', vals: 'A=1, B=0' }, 400, 200);
  dung(!g.errors.length && /XOR/.test(g.svg) && /#e53935/.test(g.svg), 'mạch XOR có dây có điện');
  const n = TinHoc.nut({ ve: 'logic', expr: 'A ∧ B', vals: 'A=1' });
  bang(n.map((x) => x[0]).join(','), 'A = 1,B = 0');
  const o = { ve: 'logic', expr: 'A ∧ B', vals: 'A=1' };
  TinHoc.nut(o)[1][2]();
  bang(o.vals, 'A=1, B=1');
});
thu('bảng tính: công thức, hàm, dấu ; kiểu Excel tiếng Việt, lỗi', () => {
  const sh = TinHoc.sheetParse('8 | 9 | =ROUND((A1+B1*2)/3;1) | =IF(C1>=8;"Giỏi";"Khá")\n6,5 | 7 | =SUM(A1:B2) | =COUNTIF(A1:B2;">7")\n=A1/0 | =C9+ | =AVERAGE(A1:A2) | =VLOOKUP(6,5;A1:B2;2;0)');
  const v = (a) => TinHoc.shFmt(TinHoc.shValue(sh, a));
  bang(v('C1'), '8,7');
  bang(v('D1'), 'Giỏi');
  bang(v('C2'), '30,5');
  bang(v('D2'), '2');
  bang(v('A3'), '#DIV/0!');
  bang(v('B3'), '#VALUE!');
  bang(v('C3'), '7,25');
  bang(v('D3'), '7');
  const r = TinHoc.render({ ve: 'bangtinh', data: 'a | =1+2', chon: 'B1', showF: true }, 300, 100);
  dung(!r.errors.length && /=1\+2/.test(r.svg), 'hiện công thức');
});
thu('thuật toán từng bước: sắp xếp, tìm kiếm, cấu trúc dữ liệu, đồ thị', () => {
  ['bubble', 'selection', 'insertion', 'quick'].forEach((k) => {
    const S = TinHoc.algoSteps({ kieu: k, data: '29 10 14 37 13 5 22' });
    bang(S[S.length - 1].arr.join(' '), '5 10 13 14 22 29 37', k);
  });
  const b = TinHoc.algoSteps({ kieu: 'binary', data: '29 10 14 37 13 5 22', target: '13' });
  dung(/Tìm thấy 13 ở vị trí 2/.test(b[b.length - 1].msg), b[b.length - 1].msg);
  const st = TinHoc.algoSteps({ kieu: 'stack', ops: 'push 5\npush 8\npop' });
  bang(st[st.length - 1].list.join(','), '5');
  const q = TinHoc.algoSteps({ kieu: 'queue', ops: 'enqueue 5\nenqueue 8\ndequeue' });
  bang(q[q.length - 1].list.join(','), '8');
  const bfs = TinHoc.algoSteps({ kieu: 'bfs', edges: 'A B 4\nA C 2\nB C 1\nB D 5\nC D 8\nC E 10\nD E 2\nD F 6\nE F 3', start: 'A' });
  dung(/A → B → C → D → E → F/.test(bfs[bfs.length - 1].msg), bfs[bfs.length - 1].msg);
  const dj = TinHoc.algoSteps({ kieu: 'dijkstra', edges: 'A B 4\nA C 2\nB C 1\nB D 5\nC D 8\nC E 10\nD E 2\nD F 6\nE F 3', start: 'A' });
  dung(/B = 3, C = 2, D = 8, E = 10, F = 13/.test(dj[dj.length - 1].msg), dj[dj.length - 1].msg);
  const o = Object.assign({}, TinHoc.KINDS.ttNoiBot[1]);
  TinHoc.nut(o)[3][2]();
  bang(o.st, TinHoc.algoSteps(o).length - 1);
  TinHoc.nut(o)[0][2]();
  bang(o.st, 0);
});
thu('sơ đồ quan hệ: đọc CREATE TABLE, khoá chính, khoá ngoài', () => {
  const t = TinHoc.parseSchema(TinHoc.KINDS.quanHe[1].schema);
  bang(t.map((x) => x.t).join(','), 'Lop,HocSinh,MonHoc,Diem');
  dung(t[1].cols.find((c) => c.n === 'MaHS').pk, 'MaHS là khoá chính');
  bang(t[1].fk[0].to, 'Lop');
  bang(t[3].cols.filter((c) => c.pk).length, 2);
  const t2 = TinHoc.parseSchema('CREATE TABLE A (x INT, y VARCHAR(20), FOREIGN KEY (y) REFERENCES B(z));');
  bang(t2[0].fk[0].from + '>' + t2[0].fk[0].to + '.' + t2[0].fk[0].col, 'y>B.z');
});

nhom('Tin học: trí tuệ nhân tạo, khoa học dữ liệu, robot (tinhoc-ai.js, tinhoc-dl.js)');
thu('nơ-ron nhân tạo: tổng có trọng số, hàm kích hoạt, mô phỏng cổng AND', () => {
  const r = TinHoc.tinhNoron({ xv: '1; 0; 1', ts: '0,6; −0,4; 0,3', b: '−0,5', ham: 'buoc' });
  dung(Math.abs(r.z - 0.4) < 1e-9 && r.y === 1, JSON.stringify(r));
  bang(TinHoc.tinhNoron({ xv: '1 1', ts: '1 1', b: '-1,5' }).y, 1);
  bang(TinHoc.tinhNoron({ xv: '1 0', ts: '1 1', b: '-1,5' }).y, 0);
  dung(Math.abs(TinHoc.tinhNoron({ xv: '0', ts: '1', b: '0', ham: 'sigmoid' }).y - 0.5) < 1e-9, 'sigmoid(0) = 0,5');
  bang(TinHoc.tinhNoron({ xv: '2', ts: '-1', b: '0', ham: 'relu' }).y, 0);
});
thu('k-NN, k-means, hồi quy tuyến tính', () => {
  const k = TinHoc.tinhKNN(TinHoc.KINDS.aiKNN[1]);
  bang(k.kq, 'A');
  bang(k.dem.A + '-' + k.dem.B, '2-1');
  bang(TinHoc.tinhKNN(Object.assign({}, TinHoc.KINDS.aiKNN[1], { moi: '6 6' })).kq, 'B');
  const S = TinHoc.kmeansBuoc(TinHoc.KINDS.aiKMeans[1]);
  dung(/phân cụm xong/.test(S[S.length - 1].msg), S[S.length - 1].msg);
  bang(S[S.length - 1].C.length, 2);
  const h = TinHoc.tinhHoiQuy({ diem: '1 2\n2 4\n3 6' });
  dung(Math.abs(h.a - 2) < 1e-9 && Math.abs(h.b) < 1e-9 && Math.abs(h.r2 - 1) < 1e-9, JSON.stringify(h));
});
thu('cây quyết định, ma trận nhầm lẫn, hội thoại AI', () => {
  const c = TinHoc.docCay(TinHoc.KINDS.aiCay[1].cay);
  bang(c.text, 'Trời có mưa?');
  bang(c.con.length, 2);
  bang(c.con[1].nhan + '|' + c.con[1].con.map((x) => x.nhan + ':' + x.text).join(','), 'Không|Có:Đi bơi,Không:Đi dạo công viên');
  const m = TinHoc.tinhNhamLan({ tp: 45, fn: 5, fp: 10, tn: 140 });
  dung(Math.abs(m.acc - 0.925) < 1e-9 && Math.abs(m.rec - 0.9) < 1e-9 && Math.abs(m.pre - 45 / 55) < 1e-9, JSON.stringify(m));
  const t = TinHoc.docHoiThoai(TinHoc.KINDS.aiHoiThoai[1].noidung);
  bang(t.map((x) => (x.ai ? 'AI' : 'ND')).join(','), 'ND,AI,ND,AI');
});
thu('khoa học dữ liệu: thống kê mô tả, giá trị thiếu, ngoại lai, groupby, tương quan', () => {
  const B = TinHoc.docBang(TinHoc.KINDS.dlMoTa[1].data);
  bang(B.cot.length, 6);
  dung(B.kieuSo[2] && !B.kieuSo[1], 'nhận đúng cột số');
  bang(TinHoc.moTa(B.soCot(B.tim('Cân nặng (kg)'))).thieu, 1);
  const g = TinHoc.moTa(B.soCot(B.tim('Giờ dùng mạng/ngày')));
  dung(Math.abs(g.tb - 3.85) < 1e-9 && g.q1 === 2 && g.q3 === 4.5 && g.ngoai.join() === '12', JSON.stringify(g));
  const n = TinHoc.nhomDL(TinHoc.KINDS.dlNhom[1]);
  bang(n.kq.map(([k, v]) => k + '=' + v.toFixed(1)).join(','), '10A1=7.8,10A2=7.3');
  dung(Math.abs(TinHoc.tuongQuan([1, 2, 3], [2, 4, 6]) - 1) < 1e-9, 'r = 1');
  const r = TinHoc.render(Object.assign({}, TinHoc.KINDS.dlCot[1], { coty: 'Không có cột này' }), 400, 300);
  dung(r.errors.length > 0, 'báo lỗi khi tên cột sai');
});
thu('robot: đi tới đích, dừng trước vật cản, vòng lặp', () => {
  const G = TinHoc.robotBuoc(TinHoc.KINDS.robotSan[1]), s = G.S[G.S.length - 1];
  dung(s.toi && s.x === 8 && s.y === 6 && s.path.length === 13, s.msg);
  const V = TinHoc.robotBuoc({ luoi: '5 5', batdau: '1 1 đông', vatcan: '3 1', lenh: 'tiến 4' }), v = V.S[V.S.length - 1];
  dung(v.loi && v.x === 2 && /vật cản/.test(v.msg), v.msg);
  const L = TinHoc.robotBuoc(TinHoc.KINDS.robotLap[1]), l = L.S[L.S.length - 1];
  dung(l.x === 2 && l.y === 2 && l.d === 0 && l.path.length === 13, JSON.stringify([l.x, l.y, l.d, l.path.length]));
  const o = Object.assign({}, TinHoc.KINDS.robotSan[1]);
  TinHoc.nut(o)[3][2]();
  bang(o.st, G.S.length - 1);
});

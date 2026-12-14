// NHẬT KÝ LỖI VẼ HÌNH — mọi lần Bài giải AI vẽ hình chưa đủ ý đề (câu chưa hiểu, điểm chưa dựng / đặt tạm, hình lệch lời giải)
// được ghi thành một dòng JSON vào <thư mục dữ liệu>/nhat-ky-ve-hinh.jsonl. Mỗi lần cập nhật tính năng vẽ hình:
//   node build/nhat-ky-hinh.js            → chạy lại toàn bộ nhật ký với bộ đọc đề mới: câu nào đã vẽ được, câu nào còn lỗi;
//   và sinh lệnh nhờ AI chỉnh lại phần đề (theo các mẫu viết chuẩn trong ngân hàng) cho những câu còn lỗi.
(function (root) {
  'use strict';
  // Từ kết quả BaiGiai.figures().loi → các bản ghi cần ghi (chỉ hình có vấn đề)
  function banGhi(loi, ver) {
    const t = new Date().toISOString();
    return (loi || []).filter((L) => !L.du || (L.lech || []).length).map((L) => ({
      t, ver: ver || '', loai: L.loai, de: String(L.de || '').slice(0, 1500), gi: String(L.gi || '').slice(0, 2500),
      chuaHieu: (L.chuaHieu || []).slice(0, 8), thieu: (L.thieu || []).map((x) => x.ten || x).slice(0, 12),
      tam: (L.tam || []).map((x) => x.ten || x).slice(0, 12), lech: (L.lech || []).slice(0, 8), loiKB: L.loiKB || '',
    })).filter((r) => r.de);
  }
  // khoá bỏ trùng: cùng đề + cùng lỗi
  const khoa = (r) => { let h = 5381; const s = r.loai + '|' + r.de + '|' + r.chuaHieu.join(';') + '|' + r.thieu.join(',') + '|' + r.lech.join(';'); for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); };
  const docDong = (text) => String(text || '').split(/\r?\n/).filter(Boolean).map((l) => { try { return JSON.parse(l); } catch (e) { return null; } }).filter(Boolean);
  const gop = (rs) => { const m = new Map(); rs.forEach((r) => { const k = khoa(r); if (!m.has(k)) m.set(k, r); }); return [...m.values()]; };

  // Lệnh nhờ AI chỉnh lại phần ĐỀ để ToanViet vẽ được: kèm các mẫu viết chuẩn (ngân hàng mô tả) và từng đề lỗi, nêu rõ câu nào chưa vẽ được
  function lenhAI(rs, NH) {
    const mau = [];
    if (NH && NH.BANK) {
      const seen = new Set();
      NH.BANK.forEach((e) => { if (seen.has(e.nhom)) return; seen.add(e.nhom); NH.BANK.filter((x) => x.nhom === e.nhom).slice(0, 2).forEach((x) => mau.push('- ' + NH.viet(x.cau[0], 'chu', NH.DOI_TEN[0]))); });
    }
    const ds = rs.map((r, i) => {
      const loi = [];
      if (r.chuaHieu.length) loi.push('ToanViet chưa hiểu: ' + r.chuaHieu.map((c) => '“' + c + '”').join('; '));
      if (r.thieu.length) loi.push('chưa dựng được điểm ' + r.thieu.join(', '));
      if (r.tam.length) loi.push('phải đặt tạm vị trí điểm ' + r.tam.join(', ') + ' (đề chưa cho đủ)');
      if (r.lech.length) loi.push('lời giải nói “' + r.lech.join('”, “') + '” nhưng hình chưa đúng');
      if (r.loiKB) loi.push('kịch bản hình lỗi: ' + r.loiKB);
      return (i + 1) + '. Đề: ' + r.de.replace(/\s*\n\s*/g, ' ') + '\n   Lỗi vẽ hình: ' + loi.join(' · ');
    }).join('\n\n');
    return [
      'Bạn giúp tôi viết lại PHẦN ĐỀ BÀI của các câu Toán dưới đây để phần mềm ToanViet Studio tự vẽ đúng hình. Hình chỉ được vẽ từ phần đề, nên mọi điểm, vị trí, tỉ số mà lời giải dùng phải có trong đề.',
      '',
      'Quy tắc:',
      '- Giữ nguyên bài toán, số liệu, câu hỏi; chỉ thay cách diễn đạt các điều kiện hình học cho rõ và chuẩn (mỗi câu một ý, đặt tên điểm rõ ràng, công thức trong $…$).',
      '- Nếu lời giải dùng điểm hay đường mà đề chưa nêu (ví dụ tâm O, giao điểm E, điểm chia theo tỉ số), hãy bổ sung câu dựng điểm đó vào đề theo đúng mẫu bên dưới.',
      '- Tỉ số viết dạng SM = 2MC (hoặc SM = \\frac{2}{3}SC); vị trí tuỳ ý viết “M là điểm thuộc cạnh SC (M ≠ S, C)”.',
      '- Không giải bài, không đổi ký hiệu điểm của đề gốc.',
      '',
      'Các mẫu viết ToanViet đọc được (đúng mẫu thì hình vẽ đúng ngay):',
      mau.join('\n'),
      '',
      'Với mỗi đề, trả về đúng định dạng: “Câu n.” rồi phần đề đã viết lại (một đoạn văn), không giải thích thêm.',
      '',
      'CÁC ĐỀ CẦN VIẾT LẠI:',
      '',
      ds,
    ].join('\n');
  }
  const api = { banGhi, khoa, docDong, gop, lenhAI };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.NhatKyHinh = api;
})(typeof window !== 'undefined' ? window : globalThis);

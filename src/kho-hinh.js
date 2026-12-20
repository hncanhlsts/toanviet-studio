// kho-hinh.js — nhớ cách vẽ đã đạt bộ đo: gặp đúng đề đó thì lấy ra dùng, không phải nhờ AI vẽ lại.
// Đúng đề: bỏ qua khoảng trắng, cách gõ công thức, "Câu n."; khác một số hay một tên điểm là đề khác.
(function (root) {
  const KHOA_LUU = 'tvs-kho-hinh', TOI_DA = 500;
  let tam = '{}'; // nơi không có localStorage (chạy bằng node)
  const kho = () => { try { return JSON.parse((root.localStorage ? root.localStorage.getItem(KHOA_LUU) : tam) || '{}'); } catch (e) { return {}; } };
  const ghi = (k) => { const s = JSON.stringify(k); try { if (root.localStorage) root.localStorage.setItem(KHOA_LUU, s); else tam = s; return true; } catch (e) { return false; } };

  function khoa(de) {
    let s = String(de || '').normalize('NFC').replace(/\*\*/g, '');
    const DH = root.DeHinh || (typeof globalThis !== 'undefined' && globalThis.DeHinh);
    if (DH && DH.norm) s = DH.norm(s);
    return s.replace(/\$/g, '').replace(/\(\s*Hình\s*\d+\s*\)/gi, '').replace(/^\s*(?:#C\s*)?(?:(?:Câu|Bài|Ví dụ)\s*\d+[a-z]?\s*[.:)]?)?/i, '')
      .replace(/\s+/g, ' ').replace(/ ?([^0-9A-Za-zÀ-ỹ ]) ?/g, '$1').replace(/[.;\s]+$/, '').trim();
  }
  // → { script, kind, w, h } hoặc null
  const lay = (de) => { const k = khoa(de); return (k && kho()[k]) || null; };
  function luu(de, hinh) {
    const k = khoa(de);
    if (!k || !hinh || !hinh.script) return false;
    const x = kho();
    delete x[k]; // ghi lại ở cuối: đầy kho thì bỏ đề lâu nhất
    x[k] = { de: String(de).trim(), script: hinh.script, kind: hinh.kind || 'tamgiac', w: hinh.w || 340, h: hinh.h || 300 };
    Object.keys(x).slice(0, -TOI_DA).forEach((c) => delete x[c]);
    return ghi(x);
  }
  function quen(de) { const x = kho(), k = khoa(de); if (!x[k]) return false; delete x[k]; return ghi(x); }
  const tatCa = () => Object.values(kho());

  const api = { khoa, lay, luu, quen, tatCa };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.KhoHinh = api;
})(typeof window !== 'undefined' ? window : globalThis);

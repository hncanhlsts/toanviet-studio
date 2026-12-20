// Bảng Giả thiết – Kết luận (hình học lớp 7) và tách GT, KL từ đề bài
(function (root) {
  'use strict';
  const HOI = /(chứng minh(?:\s+rằng)?|chứng tỏ(?:\s+rằng)?|c\/m|tính(?!\s+chất)|tìm|so sánh|hỏi)(?![\p{L}])/iu;

  // đổi phần kí hiệu trong câu sang công thức $…$: tam giác ABC, góc ABC, AB = AC, AM ⊥ BC, CM = 2MD, 60°
  const HINH = '(?:(?<!hai\\s|các\\s)tam giác\\s+[A-Z]{3}|[Gg]óc\\s+(?:[a-zA-Z][A-Z][a-z]|[A-Z]{3}|[A-Z](?![A-Za-z]))|\\d+(?:,\\d+)?\\s*(?:°|cm(?![\\p{L}]))|\\d*(?:[A-Z]\'?){1,4}|\\d+(?:,\\d+)?)';
  const NOI = '(?:\\s*(?:=|⊥|∥|//|<|>|\\+|-|−|≠)\\s*|\\s+(?:vuông góc với|song song với)\\s+)';
  const CHUOI = new RegExp('(?<![\\p{L}\\\\$_])' + HINH + '(?:' + NOI + HINH + ')*(?![\\p{L}])', 'gu');
  function kyHieu(cau) {
    return String(cau).split(/(\$[^$]*\$)/).map((p, i) => (i % 2 ? p : p.replace(CHUOI, (m) => {
      if (!/[A-Z°]/.test(m)) return m;
      const t = m.replace(/tam giác\s+/g, '\\triangle ').replace(/[Gg]óc\s+([A-Za-z]+)/g, '\\widehat{$1}')
        .replace(/\s*vuông góc với\s*|\s*⊥\s*/g, ' \\perp ').replace(/\s*song song với\s*|\s*(?:\/\/|∥)\s*/g, ' \\parallel ')
        .replace(/°/g, '^\\circ').replace(/(\d)\s*cm/g, '$1\\,\\text{cm}').replace(/≠/g, '\\ne ').replace(/−/g, '-').replace(/(\d),(\d)/g, '$1{,}$2');
      return '$' + t + '$';
    }))).join('');
  }
  const hoa = (s) => (s.startsWith('$') ? s : s.charAt(0).toUpperCase() + s.slice(1));
  const gon = (s) => s.trim().replace(/^[,;:.\s]+|[,;:.\s]+$/g, '');

  /** Đề bài → { gt: [dòng], kl: [dòng] } — phần trước "Chứng minh / Tính / Tìm…" là giả thiết */
  function tachDe(de) {
    const s = String(de || '').replace(/\s+/g, ' ').replace(/^\s*(?:bài|câu)\s*\d+[.:)]?\s*/i, '').trim();
    const m = s.match(HOI);
    const truoc = (m ? s.slice(0, m.index) : s).replace(/(?:^|\s)a\)\s*$/, ''), sau = m ? s.slice(m.index) : '';
    const gt = truoc.split(/(?<=\.)\s+|;\s*|,\s+(?=(?:trên|gọi|lấy|kẻ|vẽ|biết|tia|đường|qua|từ)\s)/iu)
      .map(gon).filter(Boolean).map((c) => hoa(kyHieu(c.replace(/^cho\s+/i, ''))));
    let chu = 97;
    const y = sau.split(/(?:(?<=[.;?])|(?<=^))\s*(?=[a-e]\)\s)|\s+(?=[b-e]\)\s)|[;?]\s*|\.\s+/).map((c) => gon(c.replace(/^\s*[a-e]\)\s*/, ''))).filter(Boolean);
    const kl = y.map((c) => { const t = hoa(kyHieu(c.replace(/^(?:chứng minh(?:\s+rằng)?|chứng tỏ(?:\s+rằng)?|c\/m)\s*:?\s*/i, ''))); return y.length > 1 ? String.fromCharCode(chu++) + ') ' + t : t; });
    return { gt, kl };
  }

  const dongs = (s) => String(s || '').split('\n').map((x) => x.trim()).filter(Boolean);
  // bề rộng ước lượng của một dòng chữ có công thức (đơn vị em)
  const rong = (s) => s.replace(/\$([^$]*)\$/g, (_, t) => t.replace(/\\(?:triangle|perp|parallel|circ|ne|le|ge)/g, 'mm').replace(/\\(?:widehat|text|overline)|\\,|[{}^_\\]/g, '')).length * 0.54;

  function render(o) {
    const size = +o.size || 18, color = o.color || '#111111', gt = dongs(o.gt), kl = dongs(o.kl);
    if (!gt.length) gt.push('…'); if (!kl.length) kl.push('…');
    const cao = size * 1.75, cot = size * 2.7, w = Math.ceil(cot + size * 1.4 + Math.max(...gt.concat(kl).map(rong)) * size);
    const h = Math.ceil(cao * (gt.length + kl.length) + size), giua = size * 0.3 + cao * gt.length + size * 0.2;
    const labels = [], y = (i) => size * 0.3 + cao * (i + 0.5);
    gt.forEach((t, i) => labels.push({ x: cot + size * 0.6, y: y(i), rich: t, size, ax: 'l', color }));
    kl.forEach((t, i) => labels.push({ x: cot + size * 0.6, y: y(gt.length + i) + size * 0.4, rich: t, size, ax: 'l', color }));
    labels.push({ x: cot * 0.5, y: y((gt.length - 1) / 2), rich: 'GT', size, color }, { x: cot * 0.5, y: y(gt.length + (kl.length - 1) / 2) + size * 0.4, rich: 'KL', size, color });
    const net = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="1.4"/>`;
    return { svg: net(cot, size * 0.2, cot, h - size * 0.2) + net(size * 0.2, giua, w - size * 0.2, giua), labels, w, h, errors: [] };
  }

  const api = { render, tachDe, kyHieu };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.GTKL = api;
})(typeof window !== 'undefined' ? window : globalThis);

// Đồ thị: công thức nằm cạnh đường cong (không đè lên nét), nhập hàm bằng bàn phím công thức
nhom('Nhãn hàm số trên đồ thị');
{
  const o = (funcs) => ({ funcs, xmin: -4, xmax: 4, ymin: -4, ymax: 4, xstep: 1, ystep: 1, grid: true, ticks: true, legend: true });
  const ve = (funcs, docNet) => Graph.renderGraph(Object.assign(o(funcs), { kieuNhan: docNet ? 'duong' : 'ngang' }), 360, 340);
  const nhan = (r) => r.labels.filter((l) => /^y=/.test(l.tex || ''));
  const diem = (r) => (r.svg.match(/<path d="[^"]*" fill="none"[^>]*stroke-linejoin[^>]*>/g) || []).flatMap((p) => p.match(/d="([^"]*)"/)[1].split(/[ML]/).filter(Boolean).map((s) => s.split(',').map(Number)));
  const tamNhan = (l) => (l.xoay !== undefined ? l.x : l.x + l.w / 2);
  const trong = (l, x, y) => { const a = (l.xoay || 0) * Math.PI / 180, dx = x - tamNhan(l), dy = y - l.y; return Math.abs(dx * Math.cos(a) + dy * Math.sin(a)) < l.w / 2 && Math.abs(dy * Math.cos(a) - dx * Math.sin(a)) < l.h / 2; };
  const de = (r) => nhan(r).map((l) => diem(r).some(([x, y]) => trong(l, x, y)));
  thu('nhãn không đè lên đường cong nào, và ở gần đường của nó', () => {
    for (const f of ['x^3 - 3x', 'x^2', '-x^2 + 2x + 1', 'x', '(x+1)/(x-1)', 'x^2\n2x - 1']) {
      const r = ve(f);
      bang([f, nhan(r).length, de(r).some(Boolean)], [f, f.split('\n').length, false]);
    }
    const r = ve('x^3 - 3x'), l = nhan(r)[0], gan = Math.min(...diem(r).filter((p) => p[1] > 0 && p[1] < 340).map(([x, y]) => Math.hypot(x - tamNhan(l), y - l.y)));
    bang(gan < 60, true);
  });
  thu('mặc định nằm ngang; chọn "theo đường cong" thì viết nghiêng dọc theo đường cong, đọc từ dưới lên', () => {
    for (const f of ['x^3', 'x^3 - 3x', 'x']) bang([f, nhan(ve(f))[0].xoay], [f, undefined]);
    for (const f of ['x^3 - 3x', 'x^2\n2x - 1', '(x+1)/(x-1)']) bang([f, de(ve(f, true)).some(Boolean)], [f, false]);
    for (const f of ['x^3', 'x^3 - 3x', 'x', '-x']) {
      const l = nhan(ve(f, true))[0];
      bang([f, l.xoay !== undefined, Math.abs(l.xoay) > 30, l.xoay >= -100 && l.xoay < 80], [f, true, true, true]);
    }
  });
}
nhom('Công thức nhập trực quan → biểu thức hàm số');
{
  const gt = (tex, x) => Math.round(MathExpr.compile(MathExpr.fromTex(tex))(x) * 1e6) / 1e6;
  thu('phân số, căn, mũ, trị tuyệt đối, lượng giác, log', () => bang([
    gt('y=x^{3}-3x', 2), gt('\\dfrac{x+1}{x-1}', 3), gt('f\\left(x\\right)=\\sqrt{x^2+5}', 2), gt('\\sqrt[3]{x}', 8), gt('\\left|x-4\\right|', 1), gt('2^{x-1}', 4), gt('\\sin\\left(\\dfrac{\\pi x}{2}\\right)', 1), gt('\\ln\\left(\\mathrm{e}^{x}\\right)', 2), gt('\\log_{2}x', 8), gt('2\\cdot x+\\dfrac12', 1), gt('0{,}5x', 4), gt('x^2+\\sqrt x', 4),
  ], [2, 2, 3, 2, 3, 8, 1, 2, 3, 2.5, 2, 18]));
  thu('công thức không phải hàm một biến: báo lỗi', () => { let n = 0; for (const t of ['\\int x', 'x_{1}+1', '']) { try { MathExpr.compile(MathExpr.fromTex(t)); } catch (e) { n++; } } bang(n, 3); });
}

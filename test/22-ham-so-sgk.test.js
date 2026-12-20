// Những dạng đồ thị có trong SGK: từng khoảng, trên một đoạn, qua điểm, log cơ số bất kì, tiếp tuyến, số ghi ở chân đường gióng
nhom('Đồ thị: các dạng trong sách');
{
  const ve = (funcs, them) => Graph.renderGraph(Object.assign({ id: 'sgk', funcs, xmin: -5, xmax: 5, ymin: -5, ymax: 5, xstep: 1, ystep: 1, grid: true, ticks: true, legend: true }, them), 360, 340);
  const chu = (r) => r.labels.map((l) => l.tex).filter(Boolean);
  const mut = (r) => (r.svg.match(/<circle class="mut"[^>]*>/g) || []).map((c) => (/fill="#fff"/.test(c) ? 'rỗng' : 'đặc')).sort();
  const f = (s) => MathExpr.compile(s);
  thu('lôgarit cơ số bất kì: tính, viết công thức, đạo hàm, nhập từ bàn phím công thức', () => {
    bang([f('log_3 x')(9), f('log_{1/2}(x)')(8), f('2log_5(x)+1')(25), isNaN(f('log_3 x')(-1))], [2, -3, 5, true]);
    bang(MathExpr.toTex(MathExpr.parse('log_{1/2} x')), '\\log_{\\frac{1}{2}} x');
    bang(Math.round(f(MathExpr.diff(MathExpr.parse('log_3 x'), 'x'))(1) * 1e6), Math.round(1e6 / Math.log(3)));
    bang([f(MathExpr.fromTex('\\log_{3}x'))(27), f(MathExpr.fromTex('\\log_{\\frac{1}{2}}\\left(x\\right)'))(4), ve('log_1 x').errors.length], [3, -2, 1]);
  });
  thu('hàm cho theo từng khoảng: liền nét thì không chấm, nhảy bậc thì chấm đặc và rỗng', () => {
    const lien = ve('-x nếu x < -1; 1 nếu -1 <= x <= 1; x nếu x > 1'), nhay = ve('x+2 nếu x < 0; x-1 nếu x >= 0');
    bang([lien.errors, mut(lien), mut(nhay), chu(nhay).includes('y=f(x)')], [[], [], ['rỗng', 'đặc'], true]);
  });
  thu('hàm trên một đoạn, nửa khoảng: chỉ vẽ trong đó; đầu hở là chấm rỗng', () => {
    const r = ve('x^2-2x với x ∈ [0; 3)'), d = /<path d="(M[^"]*)" fill="none" stroke="#1f5fbf"/.exec(r.svg)[1];
    const xs = d.slice(1).split(/[ML]/).map((p) => +p.split(',')[0]);
    bang([r.errors, mut(r), Math.min(...xs), Math.max(...xs)], [[], ['rỗng'], 180, 278.4]);
    bang([ve('x nếu x lớn').errors.length, ve('x nếu 3 < x < 1').errors.length], [1, 1]);
  });
  thu('đồ thị không có công thức: qua các điểm, cực trị đúng tại điểm đã cho', () => {
    const r = ve("f'(x) qua (-3; -2) (-1; 2) (1; -1) (3; 3)"), d = /<path d="(M[^"]*)" fill="none" stroke="#1f5fbf"/.exec(r.svg)[1];
    const ys = d.slice(1).split(/[ML]/).map((p) => p.split(',').map(Number)).filter((p) => p[0] < 180).map((p) => p[1]);
    bang([r.errors, chu(r).includes("y=f'(x)"), mut(r), Math.abs(Math.min(...ys) - (324 - 7 * 30.8)) < 0.05], [[], true, [], true]);
    bang([ve('qua (1; 2)').errors.length, ve('y = qua (1; 2) (1; 3)').errors.length], [1, 1]);
  });
  thu('đường gấp khúc: đi thẳng từng đoạn, đúng tại các đỉnh', () => {
    const r = ve('gấp khúc (0; 0) (2; 3) (3; 3) (4; 0)'), d = /<path d="(M[^"]*)" fill="none" stroke="#1f5fbf"/.exec(r.svg)[1];
    bang([r.errors, d.split('L').length, mut(r), ve('gấp khúc (1; 2)').errors.length], [[], 4, [], 1]);
  });
  thu('tiếp tuyến của hàm thứ nhất; chỗ gãy thì báo lỗi', () => {
    const r = ve('x^2\ntiếp tuyến x = 1');
    bang([r.errors, chu(r).includes('y=2x-1'), ve('abs(x)\ntiếp tuyến tại x = 0').errors.length, ve('tiếp tuyến x = 1').errors.length], [[], true, 1, 1]);
  });
  thu('giá trị lẻ ghi ngay ở chân đường gióng, không trùng vạch chia', () => {
    const r = ve('x^2', { points: 'A(1/2; 9/2)\nB(1/2; 2)' });
    bang([chu(r).filter((t) => t === '\\frac{1}{2}').length, chu(r).includes('\\frac{9}{2}'), chu(r).includes('2')], [1, true, false]);
    bang(chu(ve('x^2', { points: 'A(1/2; 9/2)', proj: false })).includes('\\frac{9}{2}'), false);
  });
  thu('đặt tên trục', () => {
    const r = ve('x', { xlabel: 't (giờ)', ylabel: 'm' });
    bang([r.labels.some((l) => l.text === 't (giờ)'), chu(r).includes('m')], [true, true]);
  });
}

nhom('Đồ thị: chữ ở chân đường gióng');
{
  const chu = (points) => { const r = Graph.renderGraph({ id: 'c', funcs: 'x^2-2x', xmin: -3, xmax: 4, ymin: -3, ymax: 5, xstep: 1, ystep: 1, ticks: true, proj: true, points }, 360, 340); return [r.errors.length, r.labels.map((l) => l.tex).filter(Boolean)]; };
  thu('ghi chữ thay số trên hai trục; bỏ trống một bên thì trục ấy ghi như thường', () => {
    const [e, t] = chu('I(1; -1) [-b/(2a); -Δ/(4a)]'), [e2, t2] = chu('M(5/2; 5/4) [x_0; ]');
    bang([e, t.some((s) => /frac\{-b\}|-\\frac\{b\}/.test(s)), t.some((s) => /Delta/.test(s))], [0, true, true]);
    bang([e2, t2.includes('x_0'), t2.includes('\\frac{5}{4}'), t2.includes('\\frac{5}{2}'), chu('M(1; 2) [a]')[0]], [0, true, true, false, 1]);
    bang(chu('M(2; 0) [; f(x_0)]')[1].includes('f(x_0)'), true);
  });
}

nhom('Đồ thị: mũi tên chu kì; khối cắt để tính thể tích');
{
  thu('mũi tên đoạn có chữ, dòng sai thì báo', () => {
    const ve = (doan) => Graph.renderGraph({ id: 'd', funcs: 'sin x', doan, xmin: -7, xmax: 7, ymin: -2, ymax: 2, piTicks: true }, 420, 260);
    const r = ve('0; 2pi; -1.5; T = 2π');
    bang([r.errors, (r.svg.match(/class="doan"/g) || []).length, r.labels.some((l) => l.tex === 'T = 2\\pi '), ve('0; 0; 1').errors.length, ve('a; 1').errors.length], [[], 1, true, 1, 1]);
  });
  thu('khối chóp, chóp cụt, lăng trụ, vật thể bất kì: vẽ được, có S(x); nhập sai thì báo', () => {
    const d = HinhSGK.KINDS.matcat.md;
    const loi = (them) => { try { HinhSGK.render(Object.assign({ kind: 'matcat' }, d, them)); return ''; } catch (e) { return e.message; } };
    ['chop', 'chopcut', 'langtru', 'vatthe'].forEach((loai) => {
      const r = HinhSGK.render(Object.assign({ kind: 'matcat' }, d, { loai }));
      dung(r.svg.length > 200 && !/NaN|undefined/.test(r.svg) && r.labels.some((l) => l.tex === 'S(x)'), loai);
    });
    bang([!!loi({ cat: '9' }), !!loi({ cao: '0' }), !!loi({ cat: 'a' })], [true, true, true]);
  });
}

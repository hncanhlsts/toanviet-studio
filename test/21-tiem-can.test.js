// Đường tiệm cận đứng, ngang, xiên: nét, tên đường, tên đồ thị, đoạn MH
nhom('Đồ thị: tiệm cận');
{
  const ve = (them) => Graph.renderGraph(Object.assign({ funcs: '(x^2+1)/x', xmin: -5, xmax: 5, ymin: -6, ymax: 6, xstep: 1, ystep: 1, grid: true, ticks: true, legend: false }, them), 360, 340);
  const chu = (r) => r.labels.map((l) => l.tex).filter(Boolean);
  const net = (r) => r.svg.match(/<line class="tc"[^>]*>/g) || [];
  thu('vẽ đủ ba loại và ghi tên đường; nét đứt mặc định, chọn được nét liền', () => {
    const r = ve({ guides: 'x = 0, y = x, y = 2' }), l = ve({ guides: 'x = 0', kieuTC: 'lien' });
    bang([net(r).length, r.errors, ['x=0', 'y=x', 'y=2'].every((t) => chu(r).includes(t)), /dasharray/.test(net(r)[0]), /dasharray/.test(net(l)[0])], [3, [], true, true, false]);
    bang(['x=0', 'y=x'].some((t) => chu(ve({ guides: 'x = 0, y = x', tenTC: false })).includes(t)), false);
  });
  thu('đường không phải tiệm cận (không thẳng, viết sai) thì báo lỗi', () => bang([ve({ guides: 'y = x^2' }).errors.length, ve({ guides: 'z = 1' }).errors.length, ve({ guides: 'x = a' }).errors.length], [1, 1, 1]));
  thu('tên đồ thị (C) và đoạn MH vuông góc với tiệm cận đầu tiên', () => {
    const r = ve({ guides: 'y = x', ten: '(C)', mhx: '2' }), P = {};
    r.labels.forEach((l) => { if (l.tex === 'M' || l.tex === 'H') P[l.tex] = l; });
    const m = /<line class="mh" x1="([\d.-]+)" y1="([\d.-]+)" x2="([\d.-]+)" y2="([\d.-]+)"/.exec(r.svg), t = /<line class="tc" x1="([\d.-]+)" y1="([\d.-]+)" x2="([\d.-]+)" y2="([\d.-]+)"/.exec(r.svg);
    const v = (a) => [a[3] - a[1], a[4] - a[2]], u = v(m), d = v(t);
    // khung 360×340 với x∈[-5;5], y∈[-6;6]: tỉ lệ hai trục khác nhau nên đo vuông góc theo toạ độ của đề
    const kx = (360 - 2 * 16) / 10, ky = (340 - 2 * 16) / 12; // lề khung 16
    bang([chu(r).includes('(C)'), !!P.M, !!P.H, Math.abs(u[0] * d[0] / (kx * kx) + u[1] * d[1] / (ky * ky)) < 0.01], [true, true, true, true]);
  });
}

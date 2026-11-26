// HomeLedger charts: small dependency-free SVG charts (donut + grouped bars).

export function donutChart(slices, size = 220) {
  // slices: [{label, value, color}] — values >= 0; returns an SVG string.
  const total = slices.reduce((s, x) => s + Math.max(0, x.value), 0);
  const cx = size / 2, cy = size / 2, r = size / 2 - 14, thick = 34;
  if (total <= 0) {
    return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="No spending yet">
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#e7ede8" stroke-width="${thick}"/>
      <text x="${cx}" y="${cy}" text-anchor="middle" font-size="15" fill="#5f6f66">No spending yet</text></svg>`;
  }
  let angle = -Math.PI / 2;
  const parts = slices.filter((x) => x.value > 0).map((x) => {
    const frac = x.value / total;
    const a0 = angle, a1 = angle + frac * Math.PI * 2;
    angle = a1;
    const large = frac > 0.5 ? 1 : 0;
    const x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0);
    const x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
    const d = frac >= 0.999
      ? `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${x.color}" stroke-width="${thick}"/>`
      : `<path d="M ${x0.toFixed(1)} ${y0.toFixed(1)} A ${r} ${r} 0 ${large} 1 ${x1.toFixed(1)} ${y1.toFixed(1)}" fill="none" stroke="${x.color}" stroke-width="${thick}"/>`;
    return d;
  });
  return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="Spending by category chart">
    ${parts.join('')}
    <text x="${cx}" y="${cy - 4}" text-anchor="middle" font-size="13" fill="#5f6f66">Spent in month</text>
    <text x="${cx}" y="${cy + 18}" text-anchor="middle" font-size="19" font-weight="800" fill="#22302a">$${Math.round(total).toLocaleString('en-US')}</text>
  </svg>`;
}

export function barsChart(series, opts = {}) {
  // series: [{label, income, spent}] — grouped vertical bars.
  const w = opts.width || 640, h = opts.height || 260, padL = 46, padB = 30, padT = 14;
  const max = Math.max(100, ...series.map((s) => Math.max(s.income, s.spent)));
  const innerW = w - padL - 12, innerH = h - padT - padB;
  const slot = innerW / series.length;
  const bw = Math.min(26, slot / 3);
  const y = (v) => padT + innerH - (v / max) * innerH;
  const grid = [0.25, 0.5, 0.75, 1].map((f) => {
    const gy = padT + innerH * (1 - f);
    return `<line x1="${padL}" y1="${gy}" x2="${w - 12}" y2="${gy}" stroke="#e7ede8" stroke-width="1"/>
      <text x="${padL - 6}" y="${gy + 4}" text-anchor="end" font-size="11" fill="#5f6f66">$${Math.round(max * f / 100) * 100}</text>`;
  }).join('');
  const bars = series.map((s, i) => {
    const x0 = padL + i * slot + slot / 2;
    return `<rect x="${(x0 - bw - 3).toFixed(1)}" y="${y(s.income).toFixed(1)}" width="${bw}" height="${(padT + innerH - y(s.income)).toFixed(1)}" rx="3" fill="#1d5c43">
        <title>${s.label}: income $${s.income.toLocaleString('en-US')}</title></rect>
      <rect x="${(x0 + 3).toFixed(1)}" y="${y(s.spent).toFixed(1)}" width="${bw}" height="${(padT + innerH - y(s.spent)).toFixed(1)}" rx="3" fill="#e8a13a">
        <title>${s.label}: spent $${s.spent.toLocaleString('en-US')}</title></rect>
      <text x="${x0.toFixed(1)}" y="${h - 10}" text-anchor="middle" font-size="12" fill="#22302a">${s.label}</text>`;
  }).join('');
  return `<svg viewBox="0 0 ${w} ${h}" width="100%" role="img" aria-label="Income versus spending by month">
    ${grid}
    <line x1="${padL}" y1="${padT + innerH}" x2="${w - 12}" y2="${padT + innerH}" stroke="#c9d4cc" stroke-width="1"/>
    ${bars}
  </svg>
  <div class="legend">
    <span style="--sw:#1d5c43">Income</span>
    <span style="--sw:#e8a13a">Spent</span>
  </div>`;
}

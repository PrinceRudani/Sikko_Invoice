export default function RevenueChart() {
  const data = [
    { label: "May 1", value: 20000 },
    { label: "May 8", value: 85000 },
    { label: "May 15", value: 95000 },
    { label: "May 22", value: 80000 },
    { label: "May 31", value: 145000 },
  ];
  const max = 150000;
  const w = 440, h = 200, px = 50, py = 20;
  const cw = w - px * 2, ch = h - py * 2;
  const points = data.map((d, i) => ({
    x: px + (i / (data.length - 1)) * cw,
    y: py + ch - (d.value / max) * ch,
  }));
  const line = points.map((p, i) => `${i === 0 ? "M" : "L"}${p.x},${p.y}`).join(" ");
  const area = `${line} L${points[points.length - 1].x},${h - py} L${points[0].x},${h - py} Z`;
  const yLabels = ["₹150K", "₹100K", "₹50K", "₹0"];

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 flex-1">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-bold text-gray-900">Revenue Overview</h3>
        <select className="text-xs border border-gray-200 rounded-lg px-3 py-1.5 text-gray-600 bg-white">
          <option>This Month</option>
        </select>
      </div>
      <svg viewBox={`0 0 ${w} ${h + 20}`} className="w-full">
        <defs>
          <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#4f46e5" stopOpacity="0.15" />
            <stop offset="100%" stopColor="#4f46e5" stopOpacity="0.01" />
          </linearGradient>
        </defs>
        {yLabels.map((l, i) => {
          const y = py + (i / (yLabels.length - 1)) * ch;
          return (
            <g key={l}>
              <line x1={px} y1={y} x2={w - px} y2={y} stroke="#f1f5f9" strokeWidth="1" />
              <text x={px - 8} y={y + 4} textAnchor="end" className="text-[10px] fill-gray-400">{l}</text>
            </g>
          );
        })}
        <path d={area} fill="url(#areaGrad)" />
        <path d={line} fill="none" stroke="#4f46e5" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        {points.map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r="3" fill="white" stroke="#4f46e5" strokeWidth="2" />
        ))}
        {data.map((d, i) => (
          <text key={i} x={points[i].x} y={h - py + 16} textAnchor="middle" className="text-[10px] fill-gray-400">{d.label}</text>
        ))}
      </svg>
    </div>
  );
}

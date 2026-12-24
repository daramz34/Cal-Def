import { useEffect, useState } from "react";

function chartSize() {
  return window.innerWidth < 600
    ? { W: 360, H: 230, left: 44 }
    : { W: 640, H: 260, left: 52 };
}

function useChartSize() {
  const [size, setSize] = useState(chartSize);
  useEffect(() => {
    const onResize = () => setSize(chartSize());
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);
  return size;
}

function parse(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function shortDate(iso) {
  return parse(iso).toLocaleDateString(undefined, { day: "numeric", month: "short" });
}

export default function WeightChart({ entries }) {
  const { W, H, left } = useChartSize();

  if (entries.length < 2) {
    return (
      <p className="muted">Log your weight on at least two different days to see your progress chart.</p>
    );
  }

  const PAD = { top: 20, right: 20, bottom: 36, left };
  const weights = entries.map((e) => e.weight_kg);
  const times = entries.map((e) => parse(e.date).getTime());
  const minW = Math.min(...weights);
  const maxW = Math.max(...weights);
  const pad = Math.max(0.5, (maxW - minW) * 0.2);
  const yMin = minW - pad;
  const yMax = maxW + pad;
  const tMin = times[0];
  const tMax = times[times.length - 1];

  const innerW = W - PAD.left - PAD.right;
  const innerH = H - PAD.top - PAD.bottom;
  const x = (t) => PAD.left + ((t - tMin) / (tMax - tMin)) * innerW;
  const y = (w) => PAD.top + (1 - (w - yMin) / (yMax - yMin)) * innerH;

  const points = entries.map((e, i) => `${x(times[i])},${y(e.weight_kg)}`).join(" ");
  const ticks = [yMin, (yMin + yMax) / 2, yMax];
  const first = entries[0];
  const last = entries[entries.length - 1];
  const summary = `Weight went from ${first.weight_kg} kg on ${shortDate(first.date)} to ${last.weight_kg} kg on ${shortDate(last.date)}`;

  return (
    <div className="chart-wrap">
      <svg className="chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={summary}>
        {ticks.map((t) => (
          <g key={t}>
            <line className="chart-grid" x1={PAD.left} x2={W - PAD.right} y1={y(t)} y2={y(t)} />
            <text className="chart-label" x={PAD.left - 8} y={y(t) + 4} textAnchor="end">
              {t.toFixed(1)}
            </text>
          </g>
        ))}
        <polyline className="chart-line" points={points} />
        {entries.map((e, i) => (
          <circle key={e.id} className="chart-dot" cx={x(times[i])} cy={y(e.weight_kg)} r="4">
            <title>{`${shortDate(e.date)}: ${e.weight_kg} kg`}</title>
          </circle>
        ))}
        <text className="chart-label" x={PAD.left} y={H - 10}>{shortDate(first.date)}</text>
        <text className="chart-label" x={W - PAD.right} y={H - 10} textAnchor="end">
          {shortDate(last.date)}
        </text>
      </svg>
    </div>
  );
}
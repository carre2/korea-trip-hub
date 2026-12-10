// Cherry-blossom guide: an animated "when does it bloom" timeline — the visual
// companion to BloomTable. Every date is a VERIFIED fact (bloom-kma-normals in
// data/facts.json); city labels reuse the already-translated copy in
// data/bloom-ui.json. No new translation keys, no invented numbers. Server-
// rendered (full SVG in HTML for no-JS/crawlers); the dots simply draw in when
// the chart scrolls into view (CSS in app/travel-style.css, gated by
// prefers-reduced-motion). Renders nothing if the fact is missing/unverified.
import copyAll from "../data/bloom-ui.json";
import { fact } from "../lib/facts";

const CITIES = ["seoul", "busan", "jeju", "daegu", "daejeon", "gangneung", "changwon"];
const DAY = 86400000;

function dayNum(md) {
  if (!md) return null;
  const [m, d] = md.split("-").map(Number);
  return Math.round(Date.UTC(2021, m - 1, d) / DAY);
}

export default function BloomChart({ locale }) {
  const t = copyAll[locale] || copyAll.en;
  const normals = fact("bloom-kma-normals");
  if (!normals) return null;
  const first = normals.value.first;

  const rows = CITIES
    .map((c) => ({ c, day: dayNum(first[c]) }))
    .filter((r) => r.day != null);
  if (rows.length < 2) return null;

  // Date axis: span of the city dates, padded a few days each side.
  const days = rows.map((r) => r.day);
  const pad = 4;
  const axisMin = Math.min(...days) - pad;
  const axisMax = Math.max(...days) + pad;
  const span = Math.max(1, axisMax - axisMin);

  // Geometry (viewBox units; the SVG scales to container width via CSS).
  const W = 680, GUT = 104, RPAD = 26, TOP = 30, ROW = 30;
  const plotW = W - GUT - RPAD;
  const H = TOP + rows.length * ROW + 14;
  const x = (day) => GUT + ((day - axisMin) / span) * plotW;
  const rowY = (i) => TOP + i * ROW + ROW / 2;

  const fmtMD = (day) =>
    new Intl.DateTimeFormat(locale, { month: "short", day: "numeric", timeZone: "UTC" })
      .format(new Date(day * DAY));

  // ~5 evenly spaced x-axis ticks.
  const ticks = [];
  const TICKN = 5;
  for (let k = 0; k <= TICKN; k++) {
    const day = Math.round(axisMin + (span * k) / TICKN);
    ticks.push({ day, x: x(day) });
  }

  return (
    <div className="bloom-chart" data-reveal>
      <p className="bc-caption">{t.hNormal}</p>
      <svg viewBox={`0 0 ${W} ${H}`} role="img"
        aria-label={`${t.title} — ${t.hNormal}: ${rows.map((r) => `${t.cities[r.c]} ${fmtMD(r.day)}`).join(", ")}`}>
        {/* x-axis ticks + gridlines */}
        {ticks.map((tk, i) => (
          <g key={`t${i}`}>
            <line className="bc-grid" x1={tk.x} y1={TOP - 6} x2={tk.x} y2={H - 10} />
            <text className="bc-axis" x={tk.x} y={TOP - 12} textAnchor="middle">{fmtMD(tk.day)}</text>
          </g>
        ))}
        {/* one row per city: label, baseline, dot, dot date */}
        {rows.map((r, i) => {
          const cy = rowY(i), cx = x(r.day);
          return (
            <g key={r.c}>
              <text className="bc-city" x={GUT - 12} y={cy + 4} textAnchor="end">{t.cities[r.c]}</text>
              <line className="bc-grid" x1={GUT} y1={cy} x2={W - RPAD} y2={cy} opacity="0.5" />
              <circle className="bc-dot" cx={cx} cy={cy} r="6.5" style={{ transitionDelay: `${i * 0.06}s` }} />
              <text className="bc-dot-label" x={cx} y={cy - 11} textAnchor="middle"
                style={{ transitionDelay: `${i * 0.06 + 0.12}s` }}>{fmtMD(r.day)}</text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

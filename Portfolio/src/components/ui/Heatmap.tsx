/** Contribution-style calendar heatmap (SVG, scales to its container). */
const LEVEL_FILL = ["rgba(255,255,255,0.07)", "rgba(77,141,255,0.30)", "rgba(77,141,255,0.55)", "rgba(110,120,255,0.80)", "#9b70ff"];

export default function Heatmap({
  calendar,
  weeks = 26,
  unit = "contributions",
  label,
}: {
  calendar: { date: string; count: number }[];
  weeks?: number;
  unit?: string;
  label: string;
}) {
  const byDate = new Map(calendar.map((d) => [d.date, d.count]));
  const today = new Date();
  const end = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate());
  const endDow = new Date(end).getUTCDay();
  const totalDays = (weeks - 1) * 7 + endDow + 1;
  const DAY = 86400000;
  const start = end - (totalDays - 1) * DAY;

  const cells: { x: number; y: number; date: string; count: number }[] = [];
  let max = 0;
  for (let i = 0; i < totalDays; i++) {
    const date = new Date(start + i * DAY).toISOString().slice(0, 10);
    const count = byDate.get(date) ?? 0;
    max = Math.max(max, count);
    cells.push({ x: Math.floor(i / 7), y: i % 7, date, count });
  }
  const level = (c: number) => (c === 0 ? 0 : Math.min(4, Math.ceil((c / Math.max(max, 1)) * 4)));

  const S = 12;
  return (
    <svg viewBox={`0 0 ${weeks * S} ${7 * S}`} role="img" aria-label={label} className="w-full">
      {cells.map((c) => (
        <rect key={c.date} x={c.x * S} y={c.y * S} width={S - 2.5} height={S - 2.5} rx={2} fill={LEVEL_FILL[level(c.count)]}>
          <title>{`${c.count} ${unit} on ${c.date}`}</title>
        </rect>
      ))}
    </svg>
  );
}

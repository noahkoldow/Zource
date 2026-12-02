import { fmt } from "@/lib/features";

export type BarItem = { id: string; label: string; value: number | null };

/** 2D-Balken als SVG. Bestwert in Violett, Rest Fast-Schwarz. Daten stehen zusätzlich als Text. */
export function BarChart({ title, unit, digits = 0, items, bestId }: {
  title: string; unit: string; digits?: number; items: BarItem[]; bestId: string | null;
}) {
  const max = Math.max(0, ...items.map((i) => i.value ?? 0));
  const rowH = 36, labelW = 150, valW = 90, w = 640, barW = w - labelW - valW;
  const h = items.length * rowH;
  return (
    <figure className="px-5 py-4 border-b border-ink">
      <figcaption className="text-xs mb-2">{title} <span className="num">({unit})</span></figcaption>
      <svg viewBox={`0 0 ${w} ${h}`} role="img" aria-label={`${title}: ${items.map((i) => `${i.label} ${fmt(i.value, digits)} ${unit}`).join(", ")}`} className="w-full h-auto">
        {items.map((it, i) => {
          const y = i * rowH;
          const bw = max > 0 && it.value != null ? Math.max(2, (it.value / max) * barW) : 0;
          return (
            <g key={it.id}>
              <text x={0} y={y + 23} fontSize="13" fill="#0e0e0c" fontFamily="var(--font-jetbrains-mono)">{it.label.length > 18 ? it.label.slice(0, 17) + "…" : it.label}</text>
              <rect x={labelW} y={y + 6} width={barW} height={rowH - 12} fill="none" stroke="#0e0e0c" strokeWidth="1" />
              {bw > 0 && <rect x={labelW} y={y + 6} width={bw} height={rowH - 12} fill={it.id === bestId ? "#5b2ee0" : "#0e0e0c"} />}
              <text x={w} y={y + 23} textAnchor="end" fontSize="13" fill="#0e0e0c" fontFamily="var(--font-jetbrains-mono)">{fmt(it.value, digits)}</text>
            </g>
          );
        })}
      </svg>
    </figure>
  );
}

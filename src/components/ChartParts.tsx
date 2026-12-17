// Small pieces shared by the charts so they look like the Figma charts

// Legend shown at the top-right of a chart card: "● Occupancy" / "● Male ● Female"
export function ChartLegend({ items }: { items: { label: string; color: string }[] }) {
  return (
    <ul className="flex items-center gap-3 text-xs text-gray-500">
      {items.map((i) => (
        <li key={i.label} className="flex items-center gap-1">
          <span className="h-2 w-2 rounded-full" style={{ background: i.color }} aria-hidden="true" />
          {i.label}
        </li>
      ))}
    </ul>
  );
}

// Red "LIVE" tag drawn at the top of the dashed live line
export function LiveTag({ viewBox }: { viewBox?: { x?: number; y?: number } }) {
  const x = viewBox?.x ?? 0;
  const y = viewBox?.y ?? 0;
  return (
    <g>
      <rect x={x - 7} y={y - 2} width={14} height={36} rx={2} fill="#b91c1c" />
      <text
        x={x}
        y={y + 16}
        fill="#fff"
        fontSize={8}
        fontWeight={600}
        textAnchor="middle"
        dominantBaseline="middle"
        transform={`rotate(-90 ${x} ${y + 16})`}
      >
        LIVE
      </text>
    </g>
  );
}

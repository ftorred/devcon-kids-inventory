import type { Kit } from "@/lib/types/database";

interface StatsCardsProps {
  kits: Kit[];
  activeLoans: number;
  overdue: number;
  chapters: number;
}

/** The four headline figures, set large inside the dashboard band. */
export function StatsCards({ kits, activeLoans, overdue, chapters }: StatsCardsProps) {
  const totalKits = kits.reduce((sum, k) => sum + k.quantity, 0);

  const figures = [
    { label: "Total kits", value: totalKits },
    { label: "Out on loan", value: activeLoans },
    { label: "Overdue", value: overdue, alert: overdue > 0 },
    { label: "Chapters", value: chapters },
  ];

  return (
    <dl className="m-0 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-white/[0.16] pt-5 xl:grid-cols-4">
      {figures.map((f) => (
        <div key={f.label} className="flex flex-col-reverse">
          <dt className="mt-1.5 text-sm" style={{ color: f.alert ? "var(--coral-on-ink)" : "rgba(255,255,255,0.72)" }}>
            {f.label}
          </dt>
          <dd
            className="m-0 font-display text-[clamp(30px,2.6vw,40px)] font-extrabold leading-none tabular-nums"
            style={f.alert ? { color: "var(--coral-on-ink-strong)" } : undefined}
          >
            {f.value.toLocaleString()}
          </dd>
        </div>
      ))}
    </dl>
  );
}

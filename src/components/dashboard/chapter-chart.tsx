import type { Kit, Chapter } from "@/lib/types/database";

interface ChapterChartProps {
  kits: Kit[];
  chapters: Chapter[];
}

/** Kits per chapter as plain bars, drawn on the dark band. */
export function ChapterChart({ kits, chapters }: ChapterChartProps) {
  const counts = chapters
    .map((ch) => ({
      name: ch.name,
      count: kits.filter((k) => k.chapter_id === ch.id).reduce((sum, k) => sum + k.quantity, 0),
    }))
    .sort((a, b) => b.count - a.count);

  const max = Math.max(...counts.map((c) => c.count), 1);

  return (
    <div className="flex min-w-0 flex-[1_1_340px] flex-col gap-2.5">
      <h2 className="mb-1.5 font-display text-[17px] font-bold">Kits by chapter</h2>
      <div className="grid grid-cols-[minmax(90px,130px)_minmax(0,1fr)_40px] items-center gap-x-3 gap-y-2 text-sm">
        {counts.map((c) => (
          <div key={c.name} className="contents">
            <span className="truncate">{c.name}</span>
            <span
              className="h-3.5 rounded-full bg-violet"
              style={{ width: `${Math.max((c.count / max) * 100, c.count > 0 ? 3 : 0)}%` }}
            />
            <span className="text-right font-bold tabular-nums">{c.count.toLocaleString()}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

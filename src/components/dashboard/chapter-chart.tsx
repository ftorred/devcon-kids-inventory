import type { Kit, Chapter } from "@/lib/types/database";

interface ChapterChartProps {
  kits: Kit[];
  chapters: Chapter[];
}

export function ChapterChart({ kits, chapters }: ChapterChartProps) {
  const chapterCounts = chapters
    .map((ch) => ({
      name: ch.name,
      count: kits
        .filter((k) => k.chapter_id === ch.id)
        .reduce((sum, k) => sum + k.quantity, 0),
    }))
    .sort((a, b) => b.count - a.count);

  const maxCount = Math.max(...chapterCounts.map((c) => c.count), 1);

  return (
    <div className="rounded-2xl border border-[#e2e8e6] bg-white p-5">
      <h3 className="text-sm font-bold text-[#1a2e28] mb-5" style={{ fontFamily: 'Montserrat, system-ui, sans-serif' }}>
        Kits by Chapter
      </h3>
      <div className="space-y-2.5">
        {chapterCounts.map((ch, i) => (
          <div key={ch.name} className="flex items-center gap-3">
            <span className="w-20 shrink-0 text-xs font-medium text-[#5a706a] text-right tabular-nums">
              {ch.name}
            </span>
            <div className="flex-1 h-7 rounded-lg bg-[#f3f6f5] overflow-hidden">
              <div
                className="h-full rounded-lg flex items-center px-2.5 text-[11px] font-bold text-white transition-all duration-500"
                style={{
                  width: `${Math.max((ch.count / maxCount) * 100, ch.count > 0 ? 6 : 0)}%`,
                  background: i === 0 ? '#1E3530' : '#36AD7C',
                  opacity: 1 - (i * 0.06),
                }}
              >
                {ch.count > 0 ? ch.count.toLocaleString() : ""}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

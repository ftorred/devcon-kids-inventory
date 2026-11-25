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
    <div className="rounded-xl border border-gray-200 bg-white p-5">
      <h3 className="mb-4 font-semibold text-gray-900">Kits per Chapter</h3>
      <div className="space-y-3">
        {chapterCounts.map((ch) => (
          <div key={ch.name} className="flex items-center gap-3">
            <span className="w-20 shrink-0 text-sm text-gray-600 truncate">
              {ch.name}
            </span>
            <div className="flex-1">
              <div className="h-6 rounded-full bg-gray-100">
                <div
                  className="flex h-6 items-center rounded-full bg-emerald-500 px-2 text-xs font-medium text-white transition-all"
                  style={{
                    width: `${Math.max((ch.count / maxCount) * 100, ch.count > 0 ? 8 : 0)}%`,
                  }}
                >
                  {ch.count > 0 ? ch.count : ""}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

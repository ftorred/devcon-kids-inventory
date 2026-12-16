import { format } from "date-fns";
import { getKitsWithChapter, getDashboardLoans, getAllChapters, getRecentAudit } from "@/lib/db/queries";
import { StatsCards } from "@/components/dashboard/stats-cards";
import { ChapterChart } from "@/components/dashboard/chapter-chart";
import { OverdueAlerts } from "@/components/dashboard/overdue-alerts";
import { RecentActivity } from "@/components/dashboard/recent-activity";
import { effectiveStatus, plural } from "@/components/ui";

export default async function DashboardPage() {
  const [kits, loans, chapters, audit] = await Promise.all([
    getKitsWithChapter(),
    getDashboardLoans(),
    getAllChapters(),
    getRecentAudit(),
  ]);

  const active = loans.filter((l) => l.status !== "returned");
  const overdue = active
    .filter((l) => effectiveStatus(l) === "overdue")
    .sort((a, b) => (a.expected_return ?? "").localeCompare(b.expected_return ?? ""));

  const overdueByChapter = new Map<string, number>();
  overdue.forEach((l) => {
    const name = l.to_chapter?.name ?? "Unknown";
    overdueByChapter.set(name, (overdueByChapter.get(name) ?? 0) + 1);
  });
  const [worstChapter, worstCount] = [...overdueByChapter.entries()].sort((a, b) => b[1] - a[1])[0] ?? [];

  const headline =
    overdue.length === 0
      ? "Every loaned kit is on schedule"
      : `${plural(overdue.length, "kit")} ${overdue.length === 1 ? "is" : "are"} overdue across ${plural(overdueByChapter.size, "chapter")}`;

  const lede = [
    worstChapter && worstCount && worstCount > 1
      ? `${worstChapter} is holding ${worstCount} of them past their return date.`
      : null,
    `${plural(active.length, "kit")} ${active.length === 1 ? "is" : "are"} out on loan right now.`,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <>
      <section className="band pb-12 pt-10">
        <div className="flex max-w-[1240px] flex-wrap items-end gap-10">
          <div className="flex min-w-0 flex-[1_1_360px] flex-col gap-7">
            <div className="flex flex-col gap-3">
              <span className="text-[15px] text-white/70">{format(new Date(), "EEEE, d MMMM")}</span>
              <h1 className="band-title" style={{ fontSize: "clamp(34px, 4.2vw, 50px)" }}>{headline}</h1>
              <p className="band-lede max-w-[520px]">{lede}</p>
            </div>
            <StatsCards kits={kits} activeLoans={active.length} overdue={overdue.length} chapters={chapters.length} />
          </div>
          <ChapterChart kits={kits} chapters={chapters} />
        </div>
      </section>

      <div className="page flex flex-wrap gap-6 pt-8">
        <OverdueAlerts loans={overdue} />
        <RecentActivity entries={audit} />
      </div>
    </>
  );
}

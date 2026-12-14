import { getKitsWithChapter, getDashboardLoans, getAllChapters, getRecentAudit } from "@/lib/db/queries";
import { StatsCards } from "@/components/dashboard/stats-cards";
import { ChapterChart } from "@/components/dashboard/chapter-chart";
import { OverdueAlerts } from "@/components/dashboard/overdue-alerts";
import { RecentActivity } from "@/components/dashboard/recent-activity";

export default async function DashboardPage() {
  const [typedKits, typedLoans, typedChapters, typedAudit] = await Promise.all([
    getKitsWithChapter(),
    getDashboardLoans(),
    getAllChapters(),
    getRecentAudit(),
  ]);

  const overdueLoans = typedLoans.filter(
    (l) =>
      l.status === "overdue" ||
      (l.status === "on_loan" &&
        l.expected_return &&
        new Date(l.expected_return) < new Date())
  );

  return (
    <div className="space-y-6 max-w-6xl">
      <div>
        <h1 className="text-2xl font-extrabold text-[#1a2e28]" style={{ fontFamily: 'Montserrat, system-ui, sans-serif' }}>Dashboard</h1>
        <p className="text-sm text-[#8a9e98] mt-0.5">Overview of all chapter inventory</p>
      </div>
      <StatsCards kits={typedKits} loans={typedLoans} />
      {overdueLoans.length > 0 && <OverdueAlerts loans={overdueLoans} />}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <ChapterChart kits={typedKits} chapters={typedChapters} />
        <RecentActivity entries={typedAudit} />
      </div>
    </div>
  );
}

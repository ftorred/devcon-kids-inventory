import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { StatsCards } from "@/components/dashboard/stats-cards";
import { ChapterChart } from "@/components/dashboard/chapter-chart";
import { OverdueAlerts } from "@/components/dashboard/overdue-alerts";
import { RecentActivity } from "@/components/dashboard/recent-activity";
import type { Kit, Loan, Chapter, AuditLogEntry } from "@/lib/types/database";

export default async function DashboardPage() {
  await connection();
  const supabase = await createClient();

  const [
    { data: kits },
    { data: loans },
    { data: chapters },
    { data: recentAudit },
  ] = await Promise.all([
    supabase.from("kits").select("*, chapter:chapters(name)"),
    supabase.from("loans").select("*, kit:kits(kit_name), to_chapter:chapters!loans_to_chapter_id_fkey(name)"),
    supabase.from("chapters").select("*").order("name"),
    supabase.from("audit_log").select("*").order("created_at", { ascending: false }).limit(10),
  ]);

  const typedKits = (kits ?? []) as unknown as Kit[];
  const typedLoans = (loans ?? []) as unknown as Loan[];
  const typedChapters = (chapters ?? []) as unknown as Chapter[];
  const typedAudit = (recentAudit ?? []) as unknown as AuditLogEntry[];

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
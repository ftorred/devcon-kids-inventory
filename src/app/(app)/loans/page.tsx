import { getDashboardLoans } from "@/lib/db/queries";
import { LoanTable, type LoanTab } from "@/components/loans/loan-table";

const tabs: LoanTab[] = ["active", "overdue", "returned"];

export default async function LoansPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const [loans, { tab }] = await Promise.all([getDashboardLoans(), searchParams]);
  const initialTab = tabs.includes(tab as LoanTab) ? (tab as LoanTab) : "active";

  return <LoanTable loans={loans} initialTab={initialTab} />;
}

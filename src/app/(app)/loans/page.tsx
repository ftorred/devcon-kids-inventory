import { getLoansWithDetails } from "@/lib/db/queries";
import { LoanTable } from "@/components/loans/loan-table";

export default async function LoansPage() {
  const loans = await getLoansWithDetails();

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-gray-900">Loans</h1>
      <LoanTable loans={loans} />
    </div>
  );
}

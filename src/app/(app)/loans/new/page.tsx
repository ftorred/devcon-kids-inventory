import { getKitsWithChapter, getAllChapters } from "@/lib/db/queries";
import { LoanForm } from "@/components/loans/loan-form";
import { createLoan } from "../actions";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default async function NewLoanPage() {
  const [kits, chapters] = await Promise.all([getKitsWithChapter(), getAllChapters()]);

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/loans" className="text-gray-400 hover:text-gray-600">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <h1 className="text-2xl font-bold text-gray-900">New Loan</h1>
      </div>
      <div className="rounded-xl border border-gray-200 bg-white p-6">
        <LoanForm kits={kits} chapters={chapters} action={createLoan} />
      </div>
    </div>
  );
}

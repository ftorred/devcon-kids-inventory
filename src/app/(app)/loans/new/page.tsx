import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { LoanForm } from "@/components/loans/loan-form";
import { createLoan } from "../actions";
import type { Kit, Chapter } from "@/lib/types/database";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default async function NewLoanPage() {
  await connection();
  const supabase = await createClient();

  const [{ data: kits }, { data: chapters }] = await Promise.all([
    supabase.from("kits").select("*").order("kit_name"),
    supabase.from("chapters").select("*").order("name"),
  ]);

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/loans" className="text-gray-400 hover:text-gray-600">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <h1 className="text-2xl font-bold text-gray-900">New Loan</h1>
      </div>
      <div className="rounded-xl border border-gray-200 bg-white p-6">
        <LoanForm
          kits={(kits ?? []) as unknown as Kit[]}
          chapters={(chapters ?? []) as unknown as Chapter[]}
          action={createLoan}
        />
      </div>
    </div>
  );
}
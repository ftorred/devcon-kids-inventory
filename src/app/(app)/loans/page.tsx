import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { LoanTable } from "@/components/loans/loan-table";
import type { Loan } from "@/lib/types/database";

export default async function LoansPage() {
  await connection();
  const supabase = await createClient();

  const { data: loans } = await supabase
    .from("loans")
    .select(
      "*, kit:kits(kit_name, kit_code), from_chapter:chapters!loans_from_chapter_id_fkey(name), to_chapter:chapters!loans_to_chapter_id_fkey(name)"
    )
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-gray-900">Loans</h1>
      <LoanTable loans={(loans ?? []) as unknown as Loan[]} />
    </div>
  );
}
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Package, ArrowLeftRight, Gift } from "lucide-react";
import type { Chapter, Kit, Loan } from "@/lib/types/database";
import { format } from "date-fns";

export default async function ChapterDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();
  const { id } = await params;
  const supabase = await createClient();

  const [{ data: chapter }, { data: kits }, { data: loansTo }, { data: loansFrom }] =
    await Promise.all([
      supabase.from("chapters").select("*").eq("id", id).single(),
      supabase.from("kits").select("*").eq("chapter_id", id).order("kit_name"),
      supabase
        .from("loans")
        .select("*, kit:kits(kit_name, kit_code), from_chapter:chapters!loans_from_chapter_id_fkey(name)")
        .eq("to_chapter_id", id)
        .order("created_at", { ascending: false }),
      supabase
        .from("loans")
        .select("*, kit:kits(kit_name, kit_code), to_chapter:chapters!loans_to_chapter_id_fkey(name)")
        .eq("from_chapter_id", id)
        .order("created_at", { ascending: false }),
    ]);

  if (!chapter) notFound();

  const ch = chapter as unknown as Chapter;
  const allKits = (kits ?? []) as unknown as Kit[];
  const incomingLoans = (loansTo ?? []) as unknown as Loan[];
  const outgoingLoans = (loansFrom ?? []) as unknown as Loan[];

  const permanentKits = allKits.filter((k) => k.ownership_type === "permanent");
  const donatedKits = allKits.filter((k) => k.ownership_type === "lgu_donated");

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-3">
        <Link href="/chapters" className="text-gray-400 hover:text-gray-600">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {ch.name}
            {ch.is_hq && (
              <span className="ml-2 rounded-full bg-emerald-100 px-2 py-0.5 text-sm font-medium text-emerald-700">
                HQ
              </span>
            )}
          </h1>
          {ch.region && <p className="text-sm text-gray-500">{ch.region}</p>}
        </div>
      </div>

      {/* Permanent Kits */}
      <Section
        icon={<Package className="h-5 w-5 text-blue-600" />}
        title="Permanent Kits"
        count={permanentKits.reduce((s, k) => s + k.quantity, 0)}
      >
        {permanentKits.length === 0 ? (
          <EmptyState text="No permanent kits" />
        ) : (
          <KitMiniTable kits={permanentKits} />
        )}
      </Section>

      {/* Active Loans (incoming) */}
      <Section
        icon={<ArrowLeftRight className="h-5 w-5 text-amber-600" />}
        title="Incoming Loans"
        count={incomingLoans.filter((l) => l.status !== "returned").length}
      >
        {incomingLoans.length === 0 ? (
          <EmptyState text="No loans" />
        ) : (
          <LoanMiniTable loans={incomingLoans} directionLabel="From" />
        )}
      </Section>

      {/* Outgoing Loans */}
      {outgoingLoans.length > 0 && (
        <Section
          icon={<ArrowLeftRight className="h-5 w-5 text-orange-600" />}
          title="Outgoing Loans"
          count={outgoingLoans.filter((l) => l.status !== "returned").length}
        >
          <LoanMiniTable loans={outgoingLoans} directionLabel="To" />
        </Section>
      )}

      {/* LGU Donated */}
      <Section
        icon={<Gift className="h-5 w-5 text-purple-600" />}
        title="LGU Donated Kits"
        count={donatedKits.reduce((s, k) => s + k.quantity, 0)}
      >
        {donatedKits.length === 0 ? (
          <EmptyState text="No donated kits" />
        ) : (
          <KitMiniTable kits={donatedKits} showDonor />
        )}
      </Section>
    </div>
  );
}

function Section({
  icon,
  title,
  count,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  count: number;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white">
      <div className="flex items-center gap-2 border-b border-gray-100 px-5 py-3">
        {icon}
        <h2 className="font-semibold text-gray-900">{title}</h2>
        <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-600">
          {count}
        </span>
      </div>
      <div className="p-5">{children}</div>
    </div>
  );
}

function EmptyState({ text }: { text: string }) {
  return <p className="text-sm text-gray-400">{text}</p>;
}

function KitMiniTable({ kits, showDonor }: { kits: Kit[]; showDonor?: boolean }) {
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-100">
        <thead>
          <tr>
            <th className="px-3 py-2 text-left text-xs font-medium uppercase text-gray-500">Code</th>
            <th className="px-3 py-2 text-left text-xs font-medium uppercase text-gray-500">Name</th>
            <th className="px-3 py-2 text-left text-xs font-medium uppercase text-gray-500">Category</th>
            <th className="px-3 py-2 text-left text-xs font-medium uppercase text-gray-500">Qty</th>
            <th className="px-3 py-2 text-left text-xs font-medium uppercase text-gray-500">Condition</th>
            {showDonor && (
              <th className="px-3 py-2 text-left text-xs font-medium uppercase text-gray-500">Donor</th>
            )}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-50">
          {kits.map((k) => (
            <tr key={k.id}>
              <td className="px-3 py-2 text-sm font-mono text-gray-500">{k.kit_code || "—"}</td>
              <td className="px-3 py-2 text-sm">
                <Link href={`/kits/${k.id}`} className="text-gray-900 hover:text-emerald-600">
                  {k.kit_name}
                </Link>
              </td>
              <td className="px-3 py-2 text-sm text-gray-600">{k.category || "—"}</td>
              <td className="px-3 py-2 text-sm font-medium">{k.quantity}</td>
              <td className="px-3 py-2 text-sm capitalize text-gray-600">{k.condition.replace("_", " ")}</td>
              {showDonor && (
                <td className="px-3 py-2 text-sm text-gray-600">{k.donor_name || "—"}</td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const statusColors: Record<string, string> = {
  on_loan: "bg-amber-100 text-amber-700",
  overdue: "bg-red-100 text-red-700",
  returned: "bg-gray-100 text-gray-500",
};

function LoanMiniTable({ loans, directionLabel }: { loans: Loan[]; directionLabel: string }) {
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-100">
        <thead>
          <tr>
            <th className="px-3 py-2 text-left text-xs font-medium uppercase text-gray-500">Kit</th>
            <th className="px-3 py-2 text-left text-xs font-medium uppercase text-gray-500">{directionLabel}</th>
            <th className="px-3 py-2 text-left text-xs font-medium uppercase text-gray-500">Date Sent</th>
            <th className="px-3 py-2 text-left text-xs font-medium uppercase text-gray-500">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-50">
          {loans.map((l) => (
            <tr key={l.id}>
              <td className="px-3 py-2 text-sm font-medium text-gray-900">{l.kit?.kit_name ?? "—"}</td>
              <td className="px-3 py-2 text-sm text-gray-600">
                {directionLabel === "From" ? l.from_chapter?.name : l.to_chapter?.name}
              </td>
              <td className="px-3 py-2 text-sm text-gray-600">
                {format(new Date(l.date_sent), "MMM d, yyyy")}
              </td>
              <td className="px-3 py-2 text-sm">
                <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium capitalize ${statusColors[l.status]}`}>
                  {l.status.replace("_", " ")}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Pencil, Trash2 } from "lucide-react";
import { deleteKit } from "../actions";
import type { Kit } from "@/lib/types/database";

const ownershipLabels: Record<string, string> = {
  permanent: "Permanent",
  hq_loaned: "HQ Loaned",
  lgu_donated: "LGU Donated",
};

const conditionColors: Record<string, string> = {
  good: "text-emerald-600 bg-emerald-50",
  fair: "text-amber-600 bg-amber-50",
  needs_repair: "text-orange-600 bg-orange-50",
  missing_lost: "text-red-600 bg-red-50",
  decommissioned: "text-gray-500 bg-gray-100",
};

export default async function KitDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();
  const { id } = await params;
  const supabase = await createClient();
  const { data: kit } = await supabase
    .from("kits")
    .select("*, chapter:chapters(name)")
    .eq("id", id)
    .single();

  if (!kit) notFound();

  const typedKit = kit as unknown as Kit;

  const deleteAction = async () => {
    "use server";
    await deleteKit(id);
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/kits" className="text-gray-400 hover:text-gray-600">
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <h1 className="text-2xl font-bold text-gray-900">{typedKit.kit_name}</h1>
        </div>
        <div className="flex gap-2">
          <Link
            href={`/kits/${id}/edit`}
            className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            <Pencil className="h-4 w-4" /> Edit
          </Link>
          <form action={deleteAction}>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg border border-red-300 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
              onClick={(e) => {
                if (!confirm("Delete this kit?")) e.preventDefault();
              }}
            >
              <Trash2 className="h-4 w-4" /> Delete
            </button>
          </form>
        </div>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white">
        <dl className="divide-y divide-gray-100">
          <Row label="Kit Code" value={typedKit.kit_code || "—"} />
          <Row label="Chapter" value={typedKit.chapter?.name || "—"} />
          <Row label="Ownership" value={ownershipLabels[typedKit.ownership_type]} />
          <Row label="Category" value={typedKit.category || "—"} />
          <Row label="Quantity" value={String(typedKit.quantity)} />
          <Row
            label="Condition"
            value={
              <span
                className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium capitalize ${conditionColors[typedKit.condition]}`}
              >
                {typedKit.condition.replace("_", " ")}
              </span>
            }
          />
          <Row label="Storage" value={typedKit.storage_location || "—"} />
          <Row label="Date Acquired" value={typedKit.date_acquired || "—"} />
          {typedKit.ownership_type === "lgu_donated" && (
            <>
              <Row label="Donor" value={typedKit.donor_name || "—"} />
              <Row label="Date Donated" value={typedKit.date_donated || "—"} />
            </>
          )}
          <Row label="Notes" value={typedKit.notes || "—"} />
        </dl>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex px-6 py-3">
      <dt className="w-36 shrink-0 text-sm font-medium text-gray-500">{label}</dt>
      <dd className="text-sm text-gray-900">{value}</dd>
    </div>
  );
}
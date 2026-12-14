import { getChapterById } from "@/lib/db/queries";
import { db } from "@/lib/db";
import { kits, loans, chapters as chaptersTable } from "@/lib/db/schema";
import { eq, desc } from "drizzle-orm";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Package, ArrowLeftRight, Gift } from "lucide-react";
import { format } from "date-fns";

export default async function ChapterDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const chapter = await getChapterById(id);
  if (!chapter) notFound();

  const [chapterKits, incomingLoans] = await Promise.all([
    db.select().from(kits).where(eq(kits.chapterId, id)).orderBy(kits.kitName),
    db.select().from(loans)
      .leftJoin(kits, eq(loans.kitId, kits.id))
      .leftJoin(chaptersTable, eq(loans.fromChapterId, chaptersTable.id))
      .where(eq(loans.toChapterId, id))
      .orderBy(desc(loans.createdAt)),
  ]);

  const permanentKits = chapterKits.filter((k) => k.ownershipType === "permanent");
  const donatedKits = chapterKits.filter((k) => k.ownershipType === "lgu_donated");

  const statusColors: Record<string, string> = {
    on_loan: "bg-amber-100 text-amber-700",
    overdue: "bg-red-100 text-red-700",
    returned: "bg-gray-100 text-gray-500",
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-3">
        <Link href="/chapters" className="text-gray-400 hover:text-gray-600"><ArrowLeft className="h-5 w-5" /></Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{chapter.name}{chapter.is_hq && <span className="ml-2 rounded-full bg-emerald-100 px-2 py-0.5 text-sm font-medium text-emerald-700">HQ</span>}</h1>
          {chapter.region && <p className="text-sm text-gray-500">{chapter.region}</p>}
        </div>
      </div>

      {/* Permanent Kits */}
      <div className="rounded-xl border border-gray-200 bg-white">
        <div className="flex items-center gap-2 border-b border-gray-100 px-5 py-3">
          <Package className="h-5 w-5 text-blue-600" />
          <h2 className="font-semibold text-gray-900">Permanent Kits</h2>
          <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-600">{permanentKits.reduce((s, k) => s + (k.quantity ?? 0), 0)}</span>
        </div>
        <div className="p-5">
          {permanentKits.length === 0 ? <p className="text-sm text-gray-400">No permanent kits</p> : (
            <table className="min-w-full divide-y divide-gray-100">
              <thead><tr>
                <th className="px-3 py-2 text-left text-xs font-medium uppercase text-gray-500">Code</th>
                <th className="px-3 py-2 text-left text-xs font-medium uppercase text-gray-500">Name</th>
                <th className="px-3 py-2 text-left text-xs font-medium uppercase text-gray-500">Qty</th>
                <th className="px-3 py-2 text-left text-xs font-medium uppercase text-gray-500">Condition</th>
              </tr></thead>
              <tbody className="divide-y divide-gray-50">
                {permanentKits.map((k) => (
                  <tr key={k.id}><td className="px-3 py-2 text-sm font-mono text-gray-500">{k.kitCode || "\u2014"}</td><td className="px-3 py-2 text-sm"><Link href={`/kits/${k.id}`} className="text-gray-900 hover:text-emerald-600">{k.kitName}</Link></td><td className="px-3 py-2 text-sm font-medium">{k.quantity}</td><td className="px-3 py-2 text-sm capitalize text-gray-600">{(k.condition ?? "good").replace("_", " ")}</td></tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Incoming Loans */}
      <div className="rounded-xl border border-gray-200 bg-white">
        <div className="flex items-center gap-2 border-b border-gray-100 px-5 py-3">
          <ArrowLeftRight className="h-5 w-5 text-amber-600" />
          <h2 className="font-semibold text-gray-900">Incoming Loans</h2>
          <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-600">{incomingLoans.filter((l) => l.loans.status !== "returned").length}</span>
        </div>
        <div className="p-5">
          {incomingLoans.length === 0 ? <p className="text-sm text-gray-400">No loans</p> : (
            <table className="min-w-full divide-y divide-gray-100">
              <thead><tr>
                <th className="px-3 py-2 text-left text-xs font-medium uppercase text-gray-500">Kit</th>
                <th className="px-3 py-2 text-left text-xs font-medium uppercase text-gray-500">From</th>
                <th className="px-3 py-2 text-left text-xs font-medium uppercase text-gray-500">Date Sent</th>
                <th className="px-3 py-2 text-left text-xs font-medium uppercase text-gray-500">Status</th>
              </tr></thead>
              <tbody className="divide-y divide-gray-50">
                {incomingLoans.map((l) => (
                  <tr key={l.loans.id}><td className="px-3 py-2 text-sm font-medium text-gray-900">{l.kits?.kitName ?? "\u2014"}</td><td className="px-3 py-2 text-sm text-gray-600">{l.chapters?.name}</td><td className="px-3 py-2 text-sm text-gray-600">{format(new Date(l.loans.dateSent), "MMM d, yyyy")}</td><td className="px-3 py-2 text-sm"><span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium capitalize ${statusColors[l.loans.status ?? "on_loan"]}`}>{(l.loans.status ?? "on_loan").replace("_", " ")}</span></td></tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* LGU Donated */}
      <div className="rounded-xl border border-gray-200 bg-white">
        <div className="flex items-center gap-2 border-b border-gray-100 px-5 py-3">
          <Gift className="h-5 w-5 text-purple-600" />
          <h2 className="font-semibold text-gray-900">LGU Donated Kits</h2>
          <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-600">{donatedKits.reduce((s, k) => s + (k.quantity ?? 0), 0)}</span>
        </div>
        <div className="p-5">
          {donatedKits.length === 0 ? <p className="text-sm text-gray-400">No donated kits</p> : (
            <table className="min-w-full divide-y divide-gray-100">
              <thead><tr>
                <th className="px-3 py-2 text-left text-xs font-medium uppercase text-gray-500">Name</th>
                <th className="px-3 py-2 text-left text-xs font-medium uppercase text-gray-500">Qty</th>
                <th className="px-3 py-2 text-left text-xs font-medium uppercase text-gray-500">Donor</th>
              </tr></thead>
              <tbody className="divide-y divide-gray-50">
                {donatedKits.map((k) => (
                  <tr key={k.id}><td className="px-3 py-2 text-sm"><Link href={`/kits/${k.id}`} className="text-gray-900 hover:text-emerald-600">{k.kitName}</Link></td><td className="px-3 py-2 text-sm font-medium">{k.quantity}</td><td className="px-3 py-2 text-sm text-gray-600">{k.donorName || "\u2014"}</td></tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}

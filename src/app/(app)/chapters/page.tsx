import Link from "next/link";
import { getAllChapters, getDashboardLoans } from "@/lib/db/queries";
import { db } from "@/lib/db";
import { kits } from "@/lib/db/schema";
import { PageBand, effectiveStatus, plural } from "@/components/ui";

export default async function ChaptersPage() {
  const [chapters, allKits, loans] = await Promise.all([
    getAllChapters(),
    db.select({ chapterId: kits.chapterId, quantity: kits.quantity }).from(kits),
    getDashboardLoans(),
  ]);

  const held = new Map<string, number>();
  allKits.forEach((k) => held.set(k.chapterId, (held.get(k.chapterId) ?? 0) + (k.quantity ?? 0)));

  const active = loans.filter((l) => l.status !== "returned");
  const rows = chapters
    .map((ch) => {
      const borrowed = active.filter((l) => l.to_chapter_id === ch.id);
      return {
        ...ch,
        kits: held.get(ch.id) ?? 0,
        lent: active.filter((l) => l.from_chapter_id === ch.id).length,
        borrowed: borrowed.length,
        overdue: borrowed.filter((l) => effectiveStatus(l) === "overdue").length,
      };
    })
    .sort((a, b) => Number(b.is_hq) - Number(a.is_hq) || b.kits - a.kits);

  const totalKits = rows.reduce((s, r) => s + r.kits, 0);
  const max = Math.max(...rows.map((r) => r.kits), 1);
  const top = [...rows].sort((a, b) => b.kits - a.kits)[0];
  const topLender = [...rows].sort((a, b) => b.lent - a.lent)[0];

  let lede: string | undefined;
  if (top && totalKits > 0) {
    const share = top.kits / totalKits;
    const shareText = share > 0.5 ? "more than half" : share > 0.33 ? "more than a third" : share > 0.25 ? "more than a quarter" : `${Math.round(share * 100)}%`;
    lede = `${top.name} holds ${shareText} of them${topLender && topLender.id === top.id && top.lent > 0 ? " and lends the most" : ""}.`;
  }

  return (
    <>
      <PageBand title={`${plural(rows.length, "chapter")} share ${plural(totalKits, "kit")}`} lede={lede} />
      <div className="page pt-6">
        <div className="table-wrap">
          <table className="data-table min-w-[820px]">
            <thead>
              <tr>
                <th scope="col" style={{ width: "22%" }}>Chapter</th>
                <th scope="col" style={{ width: "22%" }}>Coordinator</th>
                <th scope="col" style={{ width: "30%" }}>Kits held</th>
                <th scope="col" style={{ width: "11%", textAlign: "right" }}>Lent out</th>
                <th scope="col" style={{ width: "15%", textAlign: "right" }}>Borrowed</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((ch) => (
                <tr key={ch.id}>
                  <th scope="row" style={{ paddingTop: 12, paddingBottom: 12 }}>
                    <Link href={`/chapters/${ch.id}`} className="flex flex-col hover:text-violet-strong">
                      <span className="flex items-center gap-2">
                        <b>{ch.name}</b>
                        {ch.is_hq && <span className="chip bg-ink px-2 py-px text-white">HQ</span>}
                      </span>
                      {ch.region && <span className="text-[13px] text-text-muted">{ch.region}</span>}
                    </Link>
                  </th>
                  <td>{ch.coordinator_name ?? <span className="text-text-muted">Not set</span>}</td>
                  <td>
                    <div className="flex items-center gap-2.5">
                      <span className="h-3 rounded-full bg-violet" style={{ width: `${(ch.kits / max) * 80}%` }} />
                      <b className="tabular-nums">{ch.kits.toLocaleString()}</b>
                    </div>
                  </td>
                  <td style={{ textAlign: "right" }} className="font-bold">{ch.lent}</td>
                  <td style={{ textAlign: "right" }}>
                    {ch.overdue > 0 ? (
                      <span className="whitespace-nowrap font-bold text-coral-text">
                        {ch.overdue === ch.borrowed ? `${ch.overdue} overdue` : `${ch.borrowed} · ${ch.overdue} overdue`}
                      </span>
                    ) : (
                      ch.borrowed
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

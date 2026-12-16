import Link from "next/link";
import { notFound } from "next/navigation";
import { format } from "date-fns";
import { getChapterById, getDashboardLoans, getKitsWithChapter } from "@/lib/db/queries";
import type { KitCondition } from "@/lib/types/database";
import {
  ConditionLabel, OwnershipChip, PageBand, conditionLabels, daysLate, effectiveStatus, plural,
} from "@/components/ui";
import { MarkReturnedButton } from "@/components/loans/mark-returned-button";

const conditionColors: Record<KitCondition, string> = {
  good: "var(--violet)",
  fair: "var(--amber)",
  needs_repair: "var(--coral)",
  missing_lost: "var(--coral-text)",
  decommissioned: "var(--text-faint)",
};

export default async function ChapterDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [chapter, allKits, loans] = await Promise.all([
    getChapterById(id),
    getKitsWithChapter(),
    getDashboardLoans(),
  ]);
  if (!chapter) notFound();

  const kits = allKits.filter((k) => k.chapter_id === id);
  const held = kits.reduce((s, k) => s + k.quantity, 0);
  const active = loans.filter((l) => l.status !== "returned");
  const lent = active.filter((l) => l.from_chapter_id === id);
  const borrowed = active
    .filter((l) => l.to_chapter_id === id)
    .sort((a, b) => (a.expected_return ?? "9999").localeCompare(b.expected_return ?? "9999"));
  const borrowedOverdue = borrowed.filter((l) => effectiveStatus(l) === "overdue").length;

  const conditionCounts = (Object.keys(conditionLabels) as KitCondition[])
    .map((c) => ({ c, n: kits.filter((k) => k.condition === c).reduce((s, k) => s + k.quantity, 0) }))
    .filter((x) => x.n > 0);

  const figures = [
    { label: "Kits held", value: held },
    { label: "Lent out", value: lent.length },
    borrowedOverdue > 0
      ? { label: "Borrowed, overdue", value: borrowedOverdue, alert: true }
      : { label: "Borrowed", value: borrowed.length },
  ];

  return (
    <>
      <PageBand
        back={{ href: "/chapters", label: "All chapters" }}
        eyebrow={
          [chapter.is_hq ? "Headquarters" : null, chapter.region, chapter.coordinator_name && `coordinator ${chapter.coordinator_name}`]
            .filter(Boolean)
            .join(" · ") || undefined
        }
        title={chapter.name}
        actions={
          <dl className="m-0 flex flex-wrap gap-8">
            {figures.map((f) => (
              <div key={f.label} className="flex flex-col-reverse">
                <dt className="mt-1.5 text-sm" style={{ color: f.alert ? "var(--coral-on-ink)" : "rgba(255,255,255,0.72)" }}>{f.label}</dt>
                <dd className="m-0 font-display text-[40px] font-extrabold leading-none" style={f.alert ? { color: "var(--coral-on-ink-strong)" } : undefined}>
                  {f.value}
                </dd>
              </div>
            ))}
          </dl>
        }
      />

      <div className="page flex flex-col gap-6 pt-8">
        <div className="flex flex-wrap items-start gap-6">
          <section className="card flex min-w-0 flex-[1_1_400px] flex-col gap-3.5">
            <h2 className="card-title">{borrowed.length > 0 ? `${chapter.name} needs to return` : "Borrowed kits"}</h2>
            {borrowed.length === 0 ? (
              <p className="m-0 text-text-muted">{chapter.name} isn&apos;t holding any kits from other chapters.</p>
            ) : (
              <ul className="m-0 flex list-none flex-col p-0">
                {borrowed.map((loan) => {
                  const late = effectiveStatus(loan) === "overdue";
                  const days = daysLate(loan.expected_return);
                  return (
                    <li key={loan.id} className="flex flex-wrap items-center gap-4 border-t border-line py-3.5">
                      <div className={`flex w-16 shrink-0 flex-col items-center ${late ? "text-coral-text" : "text-text-muted"}`}>
                        {late ? (
                          <>
                            <span className="font-display text-[28px] font-extrabold leading-none">{days}</span>
                            <span className="text-[13px]">{days === 1 ? "day late" : "days late"}</span>
                          </>
                        ) : (
                          <span className="text-center text-[13px] font-bold">On time</span>
                        )}
                      </div>
                      <div className="flex min-w-0 flex-[1_1_200px] flex-col">
                        <Link href={`/kits/${loan.kit_id}`} className="font-bold text-text hover:text-violet-strong">
                          {loan.kit?.kit_name ?? "Unknown kit"}
                        </Link>
                        <span className="text-sm text-text-muted">
                          to {loan.from_chapter?.name || "?"}
                          {loan.expected_return && ` · due ${format(new Date(loan.expected_return), "d MMM")}`}
                        </span>
                      </div>
                      <MarkReturnedButton loanId={loan.id} />
                    </li>
                  );
                })}
              </ul>
            )}
            {borrowedOverdue > 0 && chapter.coordinator_email && (
              <a
                href={`mailto:${chapter.coordinator_email}?subject=${encodeURIComponent("Overdue DEVCON Kids kits")}`}
                className="btn btn-sm btn-outline self-start"
              >
                Remind {chapter.coordinator_name?.split(" ")[0] ?? "coordinator"} · {chapter.coordinator_email}
              </a>
            )}
          </section>

          <section className="card flex min-w-0 flex-[1_1_360px] flex-col gap-3.5">
            <h2 className="card-title">Condition of {chapter.name}&apos;s {plural(held, "kit")}</h2>
            {held === 0 ? (
              <p className="m-0 text-text-muted">No kits recorded here yet.</p>
            ) : (
              <>
                <div className="flex h-7 overflow-hidden rounded-lg" aria-hidden>
                  {conditionCounts.map(({ c, n }) => (
                    <span key={c} style={{ width: `${(n / held) * 100}%`, background: conditionColors[c] }} />
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-x-5 gap-y-2.5 text-[15px]">
                  {conditionCounts.map(({ c, n }) => (
                    <span
                      key={c}
                      className="flex items-center gap-2"
                      style={c === "needs_repair" || c === "missing_lost" ? { color: "var(--coral-text)" } : undefined}
                    >
                      <span className="dot h-2.5 w-2.5" style={{ background: conditionColors[c] }} />
                      <b>{n}</b> {conditionLabels[c].toLowerCase()}
                    </span>
                  ))}
                </div>
              </>
            )}
          </section>
        </div>

        <section className="flex flex-col gap-3">
          <h2 className="card-title">Kits at {chapter.name}</h2>
          <div className="table-wrap">
            <table className="data-table min-w-[720px]">
              <thead>
                <tr>
                  <th scope="col" style={{ width: "40%" }}>Kit</th>
                  <th scope="col" style={{ width: "20%" }}>Ownership</th>
                  <th scope="col" style={{ width: "10%", textAlign: "right" }}>Qty</th>
                  <th scope="col" style={{ width: "30%" }}>Condition</th>
                </tr>
              </thead>
              <tbody>
                {kits.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-10 text-center text-text-muted">No kits recorded here yet.</td>
                  </tr>
                ) : (
                  kits.map((k) => (
                    <tr key={k.id}>
                      <th scope="row">
                        <Link href={`/kits/${k.id}`} className="flex flex-col hover:text-violet-strong">
                          <b>{k.kit_name}</b>
                          <span className="text-[13px] text-text-muted">
                            {[k.kit_code, k.ownership_type === "lgu_donated" ? k.donor_name : null].filter(Boolean).join(" · ")}
                          </span>
                        </Link>
                      </th>
                      <td><OwnershipChip type={k.ownership_type} /></td>
                      <td style={{ textAlign: "right" }} className="font-bold">{k.quantity}</td>
                      <td><ConditionLabel condition={k.condition} /></td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </>
  );
}

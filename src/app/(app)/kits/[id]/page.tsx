import Link from "next/link";
import { notFound } from "next/navigation";
import { format } from "date-fns";
import { getKitById, getLoansForKit } from "@/lib/db/queries";
import { deleteKit } from "../actions";
import { ConditionLabel, OwnershipChip, PageBand, daysLate, effectiveStatus } from "@/components/ui";
import { MarkReturnedButton } from "@/components/loans/mark-returned-button";
import { DeleteKitButton } from "@/components/kits/delete-kit-button";

const d = (iso: string | null, pattern = "d MMM yyyy") => (iso ? format(new Date(iso), pattern) : null);

export default async function KitDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [kit, loans] = await Promise.all([getKitById(id), getLoansForKit(id)]);
  if (!kit) notFound();

  const deleteAction = async () => {
    "use server";
    await deleteKit(id);
  };

  const current = loans.find((l) => l.status !== "returned");
  const currentOverdue = current && effectiveStatus(current) === "overdue";

  const status = current ? (
    <span className="flex flex-wrap items-center gap-2.5">
      {currentOverdue ? (
        <span className="chip bg-coral text-sm text-white">
          {daysLate(current.expected_return)} days overdue
        </span>
      ) : (
        <span className="chip bg-violet text-sm text-ink-deep">On loan</span>
      )}
      <span className="text-white/85">
        On loan to {current.to_chapter?.name ?? "another chapter"} since {d(current.date_sent, "d MMM")}
        {current.expected_return && `, due back ${d(current.expected_return, "d MMM")}`}
      </span>
    </span>
  ) : (
    `At ${kit.chapter?.name ?? "its home chapter"}${kit.storage_location ? `, ${kit.storage_location}` : ""}`
  );

  return (
    <>
      <PageBand
        back={{ href: "/kits", label: "All kits" }}
        eyebrow={[kit.kit_code, kit.category].filter(Boolean).join(" · ") || undefined}
        title={kit.kit_name}
        lede={status}
        actions={
          <>
            <Link href={`/kits/${id}/edit`} className="btn btn-on-ink min-h-12">Edit kit</Link>
            {current && <MarkReturnedButton loanId={current.id} variant="primary" large />}
            <DeleteKitButton action={deleteAction} />
          </>
        }
      />

      <div className="page flex flex-wrap items-start gap-6 pt-8">
        <section className="card flex min-w-0 flex-[1_1_380px] flex-col gap-5">
          <div className="flex items-baseline gap-3">
            <span className="font-display text-[56px] font-extrabold leading-none text-ink">{kit.quantity}</span>
            <span className="text-text-muted">{kit.quantity === 1 ? "item" : "items"} in this kit</span>
          </div>
          <dl className="m-0 grid grid-cols-1 gap-x-6 gap-y-[18px] border-t border-line pt-5 sm:grid-cols-2">
            <Fact label="Home chapter">
              <Link href={`/chapters/${kit.chapter_id}`} className="text-violet-strong hover:text-ink">
                {kit.chapter?.name ?? "—"}
              </Link>
            </Fact>
            <Fact label="Ownership"><OwnershipChip type={kit.ownership_type} /></Fact>
            <Fact label="Condition"><ConditionLabel condition={kit.condition} /></Fact>
            <Fact label="Storage">{kit.storage_location || "Not recorded"}</Fact>
            <Fact label="Acquired">{d(kit.date_acquired) ?? "Not recorded"}</Fact>
            <Fact label="Donor">
              {kit.ownership_type === "lgu_donated"
                ? [kit.donor_name, d(kit.date_donated)].filter(Boolean).join(", ") || "Not recorded"
                : "Not donated"}
            </Fact>
          </dl>
          {kit.notes && (
            <div className="border-t border-line pt-4">
              <h2 className="mb-1.5 font-display text-[15px] font-bold">Notes</h2>
              <p className="m-0 whitespace-pre-line text-text-2">{kit.notes}</p>
            </div>
          )}
        </section>

        <section className="card flex min-w-0 flex-[1_1_360px] flex-col gap-4">
          <h2 className="card-title">Where it has been</h2>
          {loans.length === 0 ? (
            <p className="m-0 text-text-muted">This kit has never been loaned out.</p>
          ) : (
            <ol className="m-0 flex list-none flex-col gap-5 p-0">
              {loans.map((loan) => {
                const st = effectiveStatus(loan);
                const late = st === "overdue";
                const returnedLate =
                  loan.actual_return && loan.expected_return && loan.actual_return > loan.expected_return;
                return (
                  <li key={loan.id} className="grid grid-cols-[20px_minmax(0,1fr)] gap-3.5">
                    <span
                      className="mt-1.5 h-3.5 w-3.5 rounded-full"
                      style={{
                        background: late ? "var(--coral)" : st === "on_loan" ? "var(--violet)" : "var(--field-border)",
                        boxShadow: late ? "0 0 0 4px var(--coral-tint)" : undefined,
                      }}
                    />
                    <div>
                      <b>{loan.from_chapter?.name ?? "?"} → {loan.to_chapter?.name ?? "?"}</b>
                      {loan.purpose && <div className="text-[15px] text-text-2">{loan.purpose}</div>}
                      <div className={`text-sm ${late ? "font-bold text-coral-text" : "text-text-muted"}`}>
                        {late
                          ? `Sent ${d(loan.date_sent, "d MMM")} · due ${d(loan.expected_return, "d MMM")} · not back yet`
                          : st === "on_loan"
                            ? `Sent ${d(loan.date_sent, "d MMM")}${loan.expected_return ? ` · due ${d(loan.expected_return, "d MMM")}` : ""}`
                            : `${d(loan.date_sent, "d MMM")} – ${d(loan.actual_return, "d MMM") ?? "?"} · ${returnedLate ? "returned late" : "returned"}`}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
        </section>
      </div>
    </>
  );
}

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-sm text-text-muted">{label}</dt>
      <dd className="m-0 mt-1 font-bold">{children}</dd>
    </div>
  );
}

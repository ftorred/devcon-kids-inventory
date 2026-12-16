import Link from "next/link";
import { format } from "date-fns";
import type { Loan } from "@/lib/types/database";
import { daysLate } from "@/components/ui";
import { MarkReturnedButton } from "@/components/loans/mark-returned-button";

export function OverdueAlerts({ loans }: { loans: Loan[] }) {
  return (
    <section className="card flex min-w-0 flex-[1_1_420px] flex-col gap-4">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2 className="card-title">Overdue returns</h2>
        <Link href="/loans?tab=overdue" className="text-[15px] font-bold text-violet-strong hover:text-ink">
          All loans
        </Link>
      </div>

      {loans.length === 0 ? (
        <p className="m-0 border-t border-line pt-4 text-text-muted">
          Nothing is overdue. Every kit on loan is inside its return date.
        </p>
      ) : (
        <ul className="m-0 flex list-none flex-col p-0">
          {loans.slice(0, 6).map((loan) => {
            const late = daysLate(loan.expected_return);
            return (
              <li key={loan.id} className="flex flex-wrap items-center gap-4 border-t border-line py-3.5">
                <div className="flex w-16 shrink-0 flex-col items-center text-coral-text">
                  <span className="font-display text-[28px] font-extrabold leading-none">{late}</span>
                  <span className="text-[13px]">{late === 1 ? "day late" : "days late"}</span>
                </div>
                <div className="flex min-w-0 flex-[1_1_200px] flex-col">
                  <Link href={`/kits/${loan.kit_id}`} className="font-bold text-text hover:text-violet-strong">
                    {loan.kit?.kit_name ?? "Unknown kit"}
                  </Link>
                  <span className="text-sm text-text-muted">
                    {[
                      loan.kit?.kit_code,
                      `${loan.from_chapter?.name || "?"} → ${loan.to_chapter?.name ?? "?"}`,
                      loan.expected_return && `due ${format(new Date(loan.expected_return), "d MMM")}`,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </span>
                </div>
                <MarkReturnedButton loanId={loan.id} />
              </li>
            );
          })}
        </ul>
      )}
      {loans.length > 6 && (
        <p className="m-0 text-sm text-text-muted">
          {loans.length - 6} more overdue on the <Link href="/loans?tab=overdue" className="font-bold text-violet-strong">loans page</Link>.
        </p>
      )}
    </section>
  );
}

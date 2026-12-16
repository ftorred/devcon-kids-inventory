"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { differenceInDays, format } from "date-fns";
import type { Loan } from "@/lib/types/database";
import { PageBand, PlusIcon, daysLate, effectiveStatus, plural } from "@/components/ui";
import { MarkReturnedButton } from "./mark-returned-button";

export type LoanTab = "active" | "overdue" | "returned";

const fmt = (iso: string | null, pattern = "d MMM") => (iso ? format(new Date(iso), pattern) : "—");

function DueBack({ loan }: { loan: Loan }) {
  const st = effectiveStatus(loan);

  if (st === "returned") {
    const late = loan.actual_return && loan.expected_return && loan.actual_return > loan.expected_return;
    return (
      <span className="text-text-muted">
        Returned {fmt(loan.actual_return)}
        {late && " · late"}
      </span>
    );
  }

  if (!loan.expected_return) return <span className="text-text-muted">No return date</span>;

  if (st === "overdue") {
    const late = daysLate(loan.expected_return);
    return (
      <div className="flex flex-col gap-1.5">
        <span className="whitespace-nowrap font-bold text-coral-text">
          {fmt(loan.expected_return)} · {plural(late, "day")} late
        </span>
        <span className="h-1.5 rounded-full bg-coral" />
      </div>
    );
  }

  const total = Math.max(differenceInDays(new Date(loan.expected_return), new Date(loan.date_sent)), 1);
  const used = Math.min(Math.max(differenceInDays(new Date(), new Date(loan.date_sent)), 0), total);
  const left = Math.max(differenceInDays(new Date(loan.expected_return), new Date()), 0);
  return (
    <div className="flex flex-col gap-1.5">
      <span className="whitespace-nowrap">
        {fmt(loan.expected_return)} · <span className="text-text-muted">{left === 0 ? "due today" : `${plural(left, "day")} left`}</span>
      </span>
      <span className="h-1.5 rounded-full bg-muted">
        <span className="block h-full rounded-full bg-violet" style={{ width: `${(used / total) * 100}%` }} />
      </span>
    </div>
  );
}

export function LoanTable({ loans, initialTab = "active" }: { loans: Loan[]; initialTab?: LoanTab }) {
  const [tab, setTab] = useState<LoanTab>(initialTab);

  const groups = useMemo(() => {
    const active = loans.filter((l) => l.status !== "returned");
    const overdue = active
      .filter((l) => effectiveStatus(l) === "overdue")
      .sort((a, b) => (a.expected_return ?? "").localeCompare(b.expected_return ?? ""));
    const returned = loans.filter((l) => l.status === "returned");
    const sortedActive = [...active].sort((a, b) =>
      (a.expected_return ?? "9999").localeCompare(b.expected_return ?? "9999")
    );
    return { active: sortedActive, overdue, returned };
  }, [loans]);

  const dueThisWeek = groups.active.filter((l) => {
    if (effectiveStatus(l) !== "on_loan" || !l.expected_return) return false;
    return differenceInDays(new Date(l.expected_return), new Date()) <= 7;
  }).length;

  const rows = groups[tab];
  const n = groups.active.length;

  const tabs: { key: LoanTab; label: string; alert?: boolean }[] = [
    { key: "active", label: `Active · ${groups.active.length}` },
    { key: "overdue", label: `Overdue · ${groups.overdue.length}`, alert: groups.overdue.length > 0 },
    { key: "returned", label: `Returned · ${groups.returned.length}` },
  ];

  return (
    <>
      <PageBand
        title={n === 0 ? "No kits are out on loan" : `${plural(n, "kit")} ${n === 1 ? "is" : "are"} out on loan`}
        lede={
          <>
            {groups.overdue.length > 0 && (
              <span className="font-bold text-coral-on-ink">
                {groups.overdue.length === 1 ? "1 is" : `${groups.overdue.length} are`} past the return date.{" "}
              </span>
            )}
            {dueThisWeek > 0 ? `${dueThisWeek} more ${dueThisWeek === 1 ? "is" : "are"} due back this week.` : n > 0 && groups.overdue.length === 0 ? "None are late." : null}
          </>
        }
        actions={
          <Link href="/loans/new" className="btn btn-primary min-h-12 text-base">
            <PlusIcon /> New loan
          </Link>
        }
      >
        <div role="tablist" aria-label="Loan status" className="-mb-px flex flex-wrap gap-1">
          {tabs.map((t) => {
            const selected = tab === t.key;
            return (
              <button
                key={t.key}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setTab(t.key)}
                className="min-h-12 rounded-t-xl px-[18px] font-display text-[15px] font-bold"
                style={{
                  background: selected ? "var(--bg-app)" : "transparent",
                  color: selected ? "var(--text)" : t.alert ? "var(--coral-on-ink)" : "rgba(255,255,255,0.8)",
                }}
              >
                {t.label}
              </button>
            );
          })}
        </div>
      </PageBand>

      <div className="page pt-6">
        <div className="table-wrap">
          <table className="data-table min-w-[880px]">
            <thead>
              <tr>
                <th scope="col" style={{ width: "25%" }}>Kit</th>
                <th scope="col" style={{ width: "21%" }}>From → to</th>
                <th scope="col" style={{ width: "18%" }}>Purpose</th>
                <th scope="col" style={{ width: "22%" }}>Due back</th>
                <th scope="col" style={{ width: "14%" }}>{tab === "returned" ? "Sent" : "Action"}</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-text-muted">
                    {tab === "overdue" ? "Nothing is overdue." : tab === "returned" ? "No returned loans yet." : "No kits are out on loan."}
                  </td>
                </tr>
              ) : (
                rows.map((loan) => (
                  <tr key={loan.id}>
                    <th scope="row">
                      <Link href={`/kits/${loan.kit_id}`} className="flex flex-col hover:text-violet-strong">
                        <b className="text-[15px]">{loan.kit?.kit_name ?? "Unknown kit"}</b>
                        {loan.kit?.kit_code && <span className="text-[13px] text-text-muted">{loan.kit.kit_code}</span>}
                      </Link>
                    </th>
                    <td>
                      {loan.from_chapter?.name || "?"} → <b>{loan.to_chapter?.name ?? "?"}</b>
                    </td>
                    <td className="text-text-2">{loan.purpose || "—"}</td>
                    <td><DueBack loan={loan} /></td>
                    <td>
                      {loan.status === "returned" ? (
                        <span className="text-text-muted">{fmt(loan.date_sent, "d MMM yyyy")}</span>
                      ) : (
                        <MarkReturnedButton loanId={loan.id} />
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

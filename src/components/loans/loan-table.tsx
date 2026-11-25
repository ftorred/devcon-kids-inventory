"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import type { Loan, LoanStatus } from "@/lib/types/database";
import { markReturned } from "@/app/(app)/loans/actions";
import { differenceInDays, format } from "date-fns";
import { Plus, CheckCircle } from "lucide-react";

interface LoanTableProps {
  loans: Loan[];
}

const statusColors: Record<LoanStatus, string> = {
  on_loan: "bg-amber-100 text-amber-700",
  overdue: "bg-red-100 text-red-700",
  returned: "bg-gray-100 text-gray-500",
};

type FilterTab = "all" | LoanStatus;

export function LoanTable({ loans }: LoanTableProps) {
  const [tab, setTab] = useState<FilterTab>("all");

  const filtered = useMemo(() => {
    if (tab === "all") return loans;
    return loans.filter((l) => {
      if (tab === "overdue") {
        return (
          l.status === "overdue" ||
          (l.status === "on_loan" &&
            l.expected_return &&
            new Date(l.expected_return) < new Date())
        );
      }
      return l.status === tab;
    });
  }, [loans, tab]);

  const getEffectiveStatus = (loan: Loan): LoanStatus => {
    if (loan.status === "returned") return "returned";
    if (
      loan.status === "on_loan" &&
      loan.expected_return &&
      new Date(loan.expected_return) < new Date()
    )
      return "overdue";
    return loan.status;
  };

  const handleReturn = async (loanId: string) => {
    if (!confirm("Mark this loan as returned?")) return;
    await markReturned(loanId);
    window.location.reload();
  };

  const tabs: { key: FilterTab; label: string }[] = [
    { key: "all", label: `All (${loans.length})` },
    {
      key: "on_loan",
      label: `On Loan (${loans.filter((l) => l.status === "on_loan").length})`,
    },
    {
      key: "overdue",
      label: `Overdue (${loans.filter((l) => getEffectiveStatus(l) === "overdue").length})`,
    },
    {
      key: "returned",
      label: `Returned (${loans.filter((l) => l.status === "returned").length})`,
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex gap-1 rounded-lg bg-gray-100 p-1">
          {tabs.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                tab === t.key
                  ? "bg-white text-gray-900 shadow-sm"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <Link
          href="/loans/new"
          className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
        >
          <Plus className="h-4 w-4" /> New Loan
        </Link>
      </div>

      <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Kit</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">From → To</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Purpose</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Date Sent</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Expected Return</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Status</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-sm text-gray-400">
                  No loans found
                </td>
              </tr>
            ) : (
              filtered.map((loan) => {
                const effectiveStatus = getEffectiveStatus(loan);
                const daysInfo =
                  effectiveStatus === "overdue" && loan.expected_return
                    ? `${differenceInDays(new Date(), new Date(loan.expected_return))}d overdue`
                    : effectiveStatus === "on_loan" && loan.expected_return
                      ? `${differenceInDays(new Date(loan.expected_return), new Date())}d left`
                      : "";

                return (
                  <tr key={loan.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm font-medium text-gray-900">
                      {loan.kit?.kit_name ?? "Unknown"}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {loan.from_chapter?.name} → {loan.to_chapter?.name}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600 max-w-48 truncate">
                      {loan.purpose || "—"}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {format(new Date(loan.date_sent), "MMM d, yyyy")}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {loan.expected_return
                        ? format(new Date(loan.expected_return), "MMM d, yyyy")
                        : "—"}
                    </td>
                    <td className="px-4 py-3 text-sm">
                      <span
                        className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium capitalize ${statusColors[effectiveStatus]}`}
                      >
                        {effectiveStatus.replace("_", " ")}
                      </span>
                      {daysInfo && (
                        <span className="ml-1.5 text-xs text-gray-400">{daysInfo}</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-sm">
                      {effectiveStatus !== "returned" && (
                        <button
                          onClick={() => handleReturn(loan.id)}
                          className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 hover:text-emerald-800"
                        >
                          <CheckCircle className="h-3.5 w-3.5" /> Return
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

import type { Loan } from "@/lib/types/database";
import { AlertTriangle } from "lucide-react";
import { differenceInDays } from "date-fns";
import Link from "next/link";

interface OverdueAlertsProps {
  loans: Loan[];
}

export function OverdueAlerts({ loans }: OverdueAlertsProps) {
  return (
    <div className="rounded-xl border border-red-200 bg-red-50 p-4">
      <div className="flex items-center gap-2 mb-3">
        <AlertTriangle className="h-5 w-5 text-red-600" />
        <h3 className="font-semibold text-red-800">
          {loans.length} Overdue Loan{loans.length !== 1 ? "s" : ""}
        </h3>
      </div>
      <div className="space-y-2">
        {loans.map((loan) => {
          const daysOverdue = loan.expected_return
            ? differenceInDays(new Date(), new Date(loan.expected_return))
            : 0;
          return (
            <div
              key={loan.id}
              className="flex items-center justify-between rounded-lg bg-white/60 px-3 py-2"
            >
              <div>
                <span className="font-medium text-gray-900">
                  {loan.kit?.kit_name ?? "Unknown Kit"}
                </span>
                <span className="ml-2 text-sm text-gray-500">
                  → {loan.to_chapter?.name ?? "Unknown"}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm font-medium text-red-600">
                  {daysOverdue} day{daysOverdue !== 1 ? "s" : ""} overdue
                </span>
                <Link
                  href="/loans"
                  className="text-sm text-emerald-600 hover:underline"
                >
                  View
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

import type { Loan } from "@/lib/types/database";
import { AlertTriangle, ExternalLink } from "lucide-react";
import { differenceInDays } from "date-fns";
import Link from "next/link";

interface OverdueAlertsProps {
  loans: Loan[];
}

export function OverdueAlerts({ loans }: OverdueAlertsProps) {
  return (
    <div className="rounded-2xl border border-[#dc4a4a]/20 bg-gradient-to-r from-[#fef2f2] to-white p-5">
      <div className="flex items-center gap-2 mb-4">
        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#dc4a4a]/10">
          <AlertTriangle className="h-4 w-4 text-[#dc4a4a]" />
        </div>
        <h3 className="text-sm font-bold text-[#dc4a4a]" style={{ fontFamily: 'Montserrat, system-ui, sans-serif' }}>
          {loans.length} Overdue
        </h3>
        <Link href="/loans" className="ml-auto text-xs font-medium text-[#dc4a4a]/60 hover:text-[#dc4a4a] flex items-center gap-1">
          View all <ExternalLink className="h-3 w-3" />
        </Link>
      </div>
      <div className="space-y-2">
        {loans.slice(0, 5).map((loan) => {
          const daysOverdue = loan.expected_return
            ? differenceInDays(new Date(), new Date(loan.expected_return))
            : 0;
          return (
            <div
              key={loan.id}
              className="flex items-center justify-between rounded-xl bg-white/80 border border-[#dc4a4a]/10 px-4 py-2.5"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="h-2 w-2 rounded-full bg-[#dc4a4a] animate-pulse shrink-0" />
                <span className="text-sm font-medium text-[#1a2e28] truncate">
                  {loan.kit?.kit_name ?? "Unknown Kit"}
                </span>
                <span className="text-xs text-[#8a9e98] shrink-0">
                  → {loan.to_chapter?.name ?? "Unknown"}
                </span>
              </div>
              <span className="text-xs font-semibold text-[#dc4a4a] tabular-nums shrink-0 ml-3">
                {daysOverdue}d
              </span>
            </div>
          );
        })}
        {loans.length > 5 && (
          <p className="text-xs text-[#8a9e98] text-center pt-1">
            +{loans.length - 5} more overdue loans
          </p>
        )}
      </div>
    </div>
  );
}

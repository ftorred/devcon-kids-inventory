import type { AuditLogEntry } from "@/lib/types/database";
import { formatDistanceToNow } from "date-fns";
import { Clock } from "lucide-react";

interface RecentActivityProps {
  entries: AuditLogEntry[];
}

const actionLabels: Record<string, string> = {
  insert: "Created",
  update: "Updated",
  delete: "Deleted",
};

const tableLabels: Record<string, string> = {
  kits: "Kit",
  loans: "Loan",
  chapters: "Chapter",
};

export function RecentActivity({ entries }: RecentActivityProps) {
  return (
    <div className="rounded-2xl border border-[#e2e8e6] bg-white p-5">
      <h3 className="text-sm font-bold text-[#1a2e28] mb-5" style={{ fontFamily: 'Montserrat, system-ui, sans-serif' }}>
        Recent Activity
      </h3>
      {entries.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-8 text-center">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f3f6f5] mb-3">
            <Clock className="h-5 w-5 text-[#8a9e98]" />
          </div>
          <p className="text-sm text-[#8a9e98]">No recent activity</p>
          <p className="text-xs text-[#8a9e98]/60 mt-0.5">Changes will appear here</p>
        </div>
      ) : (
        <div className="space-y-3">
          {entries.map((entry) => (
            <div
              key={entry.id}
              className="flex items-center justify-between pb-3 border-b border-[#eef2f0] last:border-0 last:pb-0"
            >
              <div className="flex items-center gap-3">
                <div className="h-2 w-2 rounded-full bg-[#36AD7C]" />
                <div className="text-sm">
                  <span className="font-semibold text-[#1a2e28]">
                    {actionLabels[entry.action] ?? entry.action}
                  </span>{" "}
                  <span className="text-[#5a706a]">
                    {tableLabels[entry.table_name] ?? entry.table_name}
                  </span>
                </div>
              </div>
              <span className="text-[11px] text-[#8a9e98] tabular-nums">
                {formatDistanceToNow(new Date(entry.created_at), {
                  addSuffix: true,
                })}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

import type { AuditLogEntry } from "@/lib/types/database";
import { formatDistanceToNow } from "date-fns";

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
    <div className="rounded-xl border border-gray-200 bg-white p-5">
      <h3 className="mb-4 font-semibold text-gray-900">Recent Activity</h3>
      {entries.length === 0 ? (
        <p className="text-sm text-gray-400">No recent activity</p>
      ) : (
        <div className="space-y-3">
          {entries.map((entry) => (
            <div
              key={entry.id}
              className="flex items-center justify-between border-b border-gray-100 pb-2 last:border-0"
            >
              <div className="text-sm">
                <span className="font-medium text-gray-900">
                  {actionLabels[entry.action] ?? entry.action}
                </span>{" "}
                <span className="text-gray-500">
                  {tableLabels[entry.table_name] ?? entry.table_name}
                </span>
              </div>
              <span className="text-xs text-gray-400">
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

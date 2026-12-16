import { format, isToday } from "date-fns";
import type { AuditLogEntry } from "@/lib/types/database";

const actionLabels: Record<string, string> = {
  insert: "added",
  update: "updated",
  delete: "deleted",
};

const tableLabels: Record<string, string> = {
  kits: "Kit",
  loans: "Loan",
  chapters: "Chapter",
};

function subject(entry: AuditLogEntry): string | null {
  const c = entry.changes as Record<string, { old?: unknown; new?: unknown } | undefined> | null;
  const name = c?.kit_name?.new ?? c?.kit_name?.old ?? c?.name?.new ?? c?.name?.old;
  return typeof name === "string" ? name : null;
}

export function RecentActivity({ entries }: { entries: AuditLogEntry[] }) {
  return (
    <section className="card flex min-w-0 flex-[1_1_340px] flex-col gap-4">
      <h2 className="card-title">Recent activity</h2>
      {entries.length === 0 ? (
        <p className="m-0 border-t border-line pt-4 text-text-muted">
          No changes yet. New kits, loans and returns will show up here.
        </p>
      ) : (
        <ol className="m-0 flex list-none flex-col p-0">
          {entries.map((entry) => {
            const when = new Date(entry.created_at);
            const name = subject(entry);
            return (
              <li key={entry.id} className="grid grid-cols-[84px_minmax(0,1fr)] gap-3 border-t border-line py-3">
                <span className="text-sm text-text-muted tabular-nums">
                  {isToday(when) ? `Today ${format(when, "H:mm")}` : format(when, "d MMM")}
                </span>
                <span>
                  {tableLabels[entry.table_name] ?? entry.table_name}{" "}
                  {name && <b>{name}</b>} {actionLabels[entry.action] ?? entry.action}
                </span>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}

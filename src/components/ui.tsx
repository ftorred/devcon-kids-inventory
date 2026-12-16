import Link from "next/link";
import { differenceInDays } from "date-fns";
import type { KitCondition, KitOwnership, Loan, LoanStatus } from "@/lib/types/database";

export const ownershipLabels: Record<KitOwnership, string> = {
  permanent: "Permanent",
  hq_loaned: "HQ loaned",
  lgu_donated: "LGU donated",
};

const ownershipStyles: Record<KitOwnership, { background: string; color: string }> = {
  permanent: { background: "var(--violet-tint)", color: "var(--violet-text)" },
  hq_loaned: { background: "var(--amber-tint)", color: "var(--amber-text)" },
  lgu_donated: { background: "var(--blue-tint)", color: "var(--blue-text)" },
};

export const conditionLabels: Record<KitCondition, string> = {
  good: "Good",
  fair: "Fair",
  needs_repair: "Needs repair",
  missing_lost: "Missing",
  decommissioned: "Decommissioned",
};

const conditionDots: Record<KitCondition, string> = {
  good: "var(--violet)",
  fair: "var(--amber)",
  needs_repair: "var(--coral)",
  missing_lost: "var(--coral)",
  decommissioned: "var(--text-faint)",
};

export function OwnershipChip({ type }: { type: KitOwnership }) {
  return (
    <span className="chip" style={ownershipStyles[type]}>
      {ownershipLabels[type]}
    </span>
  );
}

export function ConditionLabel({ condition }: { condition: KitCondition }) {
  const bad = condition === "needs_repair" || condition === "missing_lost";
  return (
    <span className="inline-flex items-center gap-2" style={bad ? { color: "var(--coral-text)", fontWeight: 700 } : undefined}>
      <span className="dot" style={{ background: conditionDots[condition] }} />
      {conditionLabels[condition]}
    </span>
  );
}

/** Status as stored, but an on-loan record past its return date counts as overdue. */
export function effectiveStatus(loan: Pick<Loan, "status" | "expected_return">): LoanStatus {
  if (loan.status === "returned") return "returned";
  if (loan.status === "overdue") return "overdue";
  if (loan.expected_return && new Date(loan.expected_return) < new Date()) return "overdue";
  return loan.status;
}

export function daysLate(expectedReturn: string | null): number {
  return expectedReturn ? Math.max(differenceInDays(new Date(), new Date(expectedReturn)), 0) : 0;
}

export function plural(n: number, one: string, many = `${one}s`) {
  return `${n.toLocaleString()} ${n === 1 ? one : many}`;
}

/** Deep purple band at the top of each screen. The title should state the finding. */
export function PageBand({
  title,
  lede,
  eyebrow,
  back,
  actions,
  children,
  narrow,
}: {
  title: React.ReactNode;
  lede?: React.ReactNode;
  eyebrow?: React.ReactNode;
  back?: { href: string; label: string };
  actions?: React.ReactNode;
  children?: React.ReactNode;
  narrow?: boolean;
}) {
  return (
    <section className="band" style={children ? { paddingBottom: 0 } : undefined}>
      <div className="flex flex-col gap-5" style={{ maxWidth: narrow ? 760 : 1240 }}>
        {back && (
          <Link href={back.href} className="band-back -mb-3 -mt-2">
            <span aria-hidden>←</span> {back.label}
          </Link>
        )}
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div className="flex min-w-0 flex-col gap-2.5">
            {eyebrow && (
              <span className="font-display text-[15px] font-bold text-white/70">{eyebrow}</span>
            )}
            <h1 className="band-title">{title}</h1>
            {lede && <p className="band-lede">{lede}</p>}
          </div>
          {actions && <div className="flex flex-wrap gap-2.5">{actions}</div>}
        </div>
        {children}
      </div>
    </section>
  );
}

export function PlusIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden>
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

import type { Kit, Loan } from "@/lib/types/database";
import { Package, ArrowLeftRight, AlertTriangle, Building2 } from "lucide-react";

interface StatsCardsProps {
  kits: Kit[];
  loans: Loan[];
}

export function StatsCards({ kits, loans }: StatsCardsProps) {
  const totalKits = kits.reduce((sum, k) => sum + k.quantity, 0);
  const onLoan = loans.filter((l) => l.status === "on_loan").length;
  const overdue = loans.filter(
    (l) =>
      l.status === "overdue" ||
      (l.status === "on_loan" &&
        l.expected_return &&
        new Date(l.expected_return) < new Date())
  ).length;
  const uniqueChapters = new Set(kits.map((k) => k.chapter_id)).size;

  const cards = [
    {
      label: "Total Kits",
      value: totalKits,
      icon: Package,
      accent: "#36AD7C",
      bgAccent: "rgba(54, 173, 124, 0.08)",
    },
    {
      label: "On Loan",
      value: onLoan,
      icon: ArrowLeftRight,
      accent: "#e09b2d",
      bgAccent: "rgba(224, 155, 45, 0.08)",
    },
    {
      label: "Overdue",
      value: overdue,
      icon: AlertTriangle,
      accent: overdue > 0 ? "#dc4a4a" : "#8a9e98",
      bgAccent: overdue > 0 ? "rgba(220, 74, 74, 0.08)" : "rgba(138, 158, 152, 0.06)",
    },
    {
      label: "Chapters",
      value: uniqueChapters,
      icon: Building2,
      accent: "#1E3530",
      bgAccent: "rgba(30, 53, 48, 0.06)",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {cards.map((card) => (
        <div
          key={card.label}
          className="group rounded-2xl border border-[#e2e8e6] bg-white p-5 hover:shadow-sm transition-shadow"
        >
          <div className="flex items-center justify-between mb-3">
            <div
              className="flex h-9 w-9 items-center justify-center rounded-xl"
              style={{ background: card.bgAccent }}
            >
              <card.icon className="h-[18px] w-[18px]" style={{ color: card.accent }} />
            </div>
          </div>
          <div className="text-3xl font-bold tracking-tight" style={{ color: '#1a2e28', fontFamily: 'Montserrat, system-ui, sans-serif' }}>
            {card.value.toLocaleString()}
          </div>
          <div className="mt-0.5 text-xs font-medium" style={{ color: '#8a9e98' }}>
            {card.label}
          </div>
        </div>
      ))}
    </div>
  );
}

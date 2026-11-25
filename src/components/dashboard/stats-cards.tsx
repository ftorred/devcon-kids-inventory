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
      color: "text-blue-600 bg-blue-50",
    },
    {
      label: "On Loan",
      value: onLoan,
      icon: ArrowLeftRight,
      color: "text-amber-600 bg-amber-50",
    },
    {
      label: "Overdue",
      value: overdue,
      icon: AlertTriangle,
      color: overdue > 0 ? "text-red-600 bg-red-50" : "text-gray-400 bg-gray-50",
    },
    {
      label: "Active Chapters",
      value: uniqueChapters,
      icon: Building2,
      color: "text-emerald-600 bg-emerald-50",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {cards.map((card) => (
        <div
          key={card.label}
          className="rounded-xl border border-gray-200 bg-white p-5"
        >
          <div className="flex items-center gap-3">
            <div
              className={`flex h-10 w-10 items-center justify-center rounded-lg ${card.color}`}
            >
              <card.icon className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm text-gray-500">{card.label}</p>
              <p className="text-2xl font-bold text-gray-900">{card.value}</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

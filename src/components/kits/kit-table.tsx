"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import type { Kit, Chapter } from "@/lib/types/database";
import { Search, Plus, ChevronUp, ChevronDown } from "lucide-react";

interface KitTableProps {
  kits: Kit[];
  chapters: Chapter[];
}

type SortField = "kit_name" | "quantity" | "condition" | "date_acquired";
type SortDir = "asc" | "desc";

const ownershipLabels: Record<string, string> = {
  permanent: "Permanent",
  hq_loaned: "HQ Loaned",
  lgu_donated: "LGU Donated",
};

const ownershipStyles: Record<string, { bg: string; text: string }> = {
  permanent: { bg: "rgba(54,173,124,0.1)", text: "#2a8a63" },
  hq_loaned: { bg: "rgba(224,155,45,0.1)", text: "#b87a1e" },
  lgu_donated: { bg: "rgba(124,58,180,0.1)", text: "#7c3ab4" },
};

const conditionStyles: Record<string, string> = {
  good: "#36AD7C",
  fair: "#e09b2d",
  needs_repair: "#e07b2d",
  missing_lost: "#dc4a4a",
  decommissioned: "#8a9e98",
};

export function KitTable({ kits, chapters }: KitTableProps) {
  const [search, setSearch] = useState("");
  const [filterChapter, setFilterChapter] = useState("");
  const [filterOwnership, setFilterOwnership] = useState("");
  const [filterCondition, setFilterCondition] = useState("");
  const [sortField, setSortField] = useState<SortField>("kit_name");
  const [sortDir, setSortDir] = useState<SortDir>("asc");

  const filtered = useMemo(() => {
    let result = [...kits];

    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (k) =>
          k.kit_name.toLowerCase().includes(q) ||
          k.kit_code?.toLowerCase().includes(q) ||
          k.category?.toLowerCase().includes(q) ||
          k.notes?.toLowerCase().includes(q)
      );
    }

    if (filterChapter) result = result.filter((k) => k.chapter_id === filterChapter);
    if (filterOwnership) result = result.filter((k) => k.ownership_type === filterOwnership);
    if (filterCondition) result = result.filter((k) => k.condition === filterCondition);

    result.sort((a, b) => {
      let cmp = 0;
      if (sortField === "kit_name") cmp = a.kit_name.localeCompare(b.kit_name);
      else if (sortField === "quantity") cmp = a.quantity - b.quantity;
      else if (sortField === "condition") cmp = a.condition.localeCompare(b.condition);
      else if (sortField === "date_acquired")
        cmp = (a.date_acquired ?? "").localeCompare(b.date_acquired ?? "");
      return sortDir === "asc" ? cmp : -cmp;
    });

    return result;
  }, [kits, search, filterChapter, filterOwnership, filterCondition, sortField, sortDir]);

  const toggleSort = (field: SortField) => {
    if (sortField === field) setSortDir(sortDir === "asc" ? "desc" : "asc");
    else {
      setSortField(field);
      setSortDir("asc");
    }
  };

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) return null;
    return sortDir === "asc" ? (
      <ChevronUp className="inline h-3.5 w-3.5" />
    ) : (
      <ChevronDown className="inline h-3.5 w-3.5" />
    );
  };

  const selectClass = "rounded-lg border border-[#e2e8e6] bg-white px-3 py-2 text-xs font-medium text-[#5a706a] focus:border-[#36AD7C] focus:outline-none focus:ring-1 focus:ring-[#36AD7C]/30";

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8a9e98]" />
          <input
            type="text"
            placeholder="Search kits..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-[#e2e8e6] bg-white py-2.5 pl-10 pr-3 text-sm text-[#1a2e28] placeholder:text-[#8a9e98] focus:border-[#36AD7C] focus:outline-none focus:ring-2 focus:ring-[#36AD7C]/20"
          />
        </div>
        <Link
          href="/kits/new"
          className="inline-flex items-center gap-2 rounded-xl bg-[#36AD7C] px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#2a8a63] transition-colors"
        >
          <Plus className="h-4 w-4" /> Add Kit
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        <select value={filterChapter} onChange={(e) => setFilterChapter(e.target.value)} className={selectClass}>
          <option value="">All Chapters</option>
          {chapters.map((ch) => (
            <option key={ch.id} value={ch.id}>{ch.name}</option>
          ))}
        </select>
        <select value={filterOwnership} onChange={(e) => setFilterOwnership(e.target.value)} className={selectClass}>
          <option value="">All Types</option>
          <option value="permanent">Permanent</option>
          <option value="hq_loaned">HQ Loaned</option>
          <option value="lgu_donated">LGU Donated</option>
        </select>
        <select value={filterCondition} onChange={(e) => setFilterCondition(e.target.value)} className={selectClass}>
          <option value="">All Conditions</option>
          <option value="good">Good</option>
          <option value="fair">Fair</option>
          <option value="needs_repair">Needs Repair</option>
          <option value="missing_lost">Missing/Lost</option>
          <option value="decommissioned">Decommissioned</option>
        </select>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-2xl border border-[#e2e8e6] bg-white">
        <table className="min-w-full divide-y divide-[#eef2f0]">
          <thead>
            <tr className="bg-[#f8faf9]">
              <th className="px-4 py-3 text-left text-[10px] font-semibold uppercase tracking-wider text-[#8a9e98]">Code</th>
              <th
                className="cursor-pointer px-4 py-3 text-left text-[10px] font-semibold uppercase tracking-wider text-[#8a9e98] hover:text-[#1a2e28]"
                onClick={() => toggleSort("kit_name")}
              >
                Name <SortIcon field="kit_name" />
              </th>
              <th className="px-4 py-3 text-left text-[10px] font-semibold uppercase tracking-wider text-[#8a9e98]">Chapter</th>
              <th className="px-4 py-3 text-left text-[10px] font-semibold uppercase tracking-wider text-[#8a9e98]">Type</th>
              <th className="px-4 py-3 text-left text-[10px] font-semibold uppercase tracking-wider text-[#8a9e98]">Category</th>
              <th
                className="cursor-pointer px-4 py-3 text-left text-[10px] font-semibold uppercase tracking-wider text-[#8a9e98] hover:text-[#1a2e28]"
                onClick={() => toggleSort("quantity")}
              >
                Qty <SortIcon field="quantity" />
              </th>
              <th
                className="cursor-pointer px-4 py-3 text-left text-[10px] font-semibold uppercase tracking-wider text-[#8a9e98] hover:text-[#1a2e28]"
                onClick={() => toggleSort("condition")}
              >
                Condition <SortIcon field="condition" />
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#eef2f0]">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-12 text-center text-sm text-[#8a9e98]">
                  No kits found
                </td>
              </tr>
            ) : (
              filtered.map((kit) => {
                const os = ownershipStyles[kit.ownership_type];
                return (
                  <tr key={kit.id} className="hover:bg-[#f8faf9] transition-colors">
                    <td className="whitespace-nowrap px-4 py-3 text-xs font-mono text-[#8a9e98]">
                      {kit.kit_code || "—"}
                    </td>
                    <td className="px-4 py-3 text-sm">
                      <Link href={`/kits/${kit.id}`} className="font-semibold text-[#1a2e28] hover:text-[#36AD7C] transition-colors">
                        {kit.kit_name}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-xs font-medium text-[#5a706a]">
                      {kit.chapter?.name ?? "—"}
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <span
                        className="inline-flex rounded-md px-2 py-1 text-[11px] font-semibold"
                        style={{ background: os.bg, color: os.text }}
                      >
                        {ownershipLabels[kit.ownership_type]}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-[#5a706a]">{kit.category || "—"}</td>
                    <td className="px-4 py-3 text-sm font-bold tabular-nums text-[#1a2e28]">{kit.quantity}</td>
                    <td className="px-4 py-3 text-xs font-semibold capitalize" style={{ color: conditionStyles[kit.condition] }}>
                      {kit.condition.replace("_", " ")}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <p className="text-xs font-medium text-[#8a9e98] tabular-nums">{filtered.length} kit{filtered.length !== 1 ? "s" : ""}</p>
    </div>
  );
}

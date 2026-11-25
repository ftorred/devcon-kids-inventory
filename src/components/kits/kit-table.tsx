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

const ownershipColors: Record<string, string> = {
  permanent: "bg-blue-100 text-blue-700",
  hq_loaned: "bg-amber-100 text-amber-700",
  lgu_donated: "bg-purple-100 text-purple-700",
};

const conditionColors: Record<string, string> = {
  good: "text-emerald-600",
  fair: "text-amber-600",
  needs_repair: "text-orange-600",
  missing_lost: "text-red-600",
  decommissioned: "text-gray-400",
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
      <ChevronUp className="inline h-4 w-4" />
    ) : (
      <ChevronDown className="inline h-4 w-4" />
    );
  };

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search kits..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-gray-300 py-2 pl-9 pr-3 text-sm focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
          />
        </div>
        <Link
          href="/kits/new"
          className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
        >
          <Plus className="h-4 w-4" /> Add Kit
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        <select
          value={filterChapter}
          onChange={(e) => setFilterChapter(e.target.value)}
          className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm"
        >
          <option value="">All Chapters</option>
          {chapters.map((ch) => (
            <option key={ch.id} value={ch.id}>
              {ch.name}
            </option>
          ))}
        </select>
        <select
          value={filterOwnership}
          onChange={(e) => setFilterOwnership(e.target.value)}
          className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm"
        >
          <option value="">All Types</option>
          <option value="permanent">Permanent</option>
          <option value="hq_loaned">HQ Loaned</option>
          <option value="lgu_donated">LGU Donated</option>
        </select>
        <select
          value={filterCondition}
          onChange={(e) => setFilterCondition(e.target.value)}
          className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm"
        >
          <option value="">All Conditions</option>
          <option value="good">Good</option>
          <option value="fair">Fair</option>
          <option value="needs_repair">Needs Repair</option>
          <option value="missing_lost">Missing/Lost</option>
          <option value="decommissioned">Decommissioned</option>
        </select>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Code</th>
              <th
                className="cursor-pointer px-4 py-3 text-left text-xs font-medium uppercase text-gray-500"
                onClick={() => toggleSort("kit_name")}
              >
                Name <SortIcon field="kit_name" />
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Chapter</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Type</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Category</th>
              <th
                className="cursor-pointer px-4 py-3 text-left text-xs font-medium uppercase text-gray-500"
                onClick={() => toggleSort("quantity")}
              >
                Qty <SortIcon field="quantity" />
              </th>
              <th
                className="cursor-pointer px-4 py-3 text-left text-xs font-medium uppercase text-gray-500"
                onClick={() => toggleSort("condition")}
              >
                Condition <SortIcon field="condition" />
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-sm text-gray-400">
                  No kits found
                </td>
              </tr>
            ) : (
              filtered.map((kit) => (
                <tr key={kit.id} className="hover:bg-gray-50">
                  <td className="whitespace-nowrap px-4 py-3 text-sm font-mono text-gray-500">
                    {kit.kit_code || "—"}
                  </td>
                  <td className="px-4 py-3 text-sm">
                    <Link href={`/kits/${kit.id}`} className="font-medium text-gray-900 hover:text-emerald-600">
                      {kit.kit_name}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600">
                    {kit.chapter?.name ?? "—"}
                  </td>
                  <td className="px-4 py-3 text-sm">
                    <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${ownershipColors[kit.ownership_type]}`}>
                      {ownershipLabels[kit.ownership_type]}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600">{kit.category || "—"}</td>
                  <td className="px-4 py-3 text-sm font-medium text-gray-900">{kit.quantity}</td>
                  <td className={`px-4 py-3 text-sm font-medium capitalize ${conditionColors[kit.condition]}`}>
                    {kit.condition.replace("_", " ")}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <p className="text-xs text-gray-400">{filtered.length} kit{filtered.length !== 1 ? "s" : ""}</p>
    </div>
  );
}

"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { format } from "date-fns";
import { Search } from "lucide-react";
import type { Kit, Chapter } from "@/lib/types/database";
import { ConditionLabel, OwnershipChip } from "@/components/ui";

interface KitTableProps {
  kits: Kit[];
  chapters: Chapter[];
}

type SortField = "kit_name" | "quantity" | "condition" | "date_acquired";
type SortDir = "asc" | "desc";

const sortLabels: Record<SortField, string> = {
  kit_name: "name",
  quantity: "quantity",
  condition: "condition",
  date_acquired: "date acquired",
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

  const sortHeader = (field: SortField, children: React.ReactNode, right?: boolean) => (
    <th
      key={field}
      scope="col"
      aria-sort={sortField === field ? (sortDir === "asc" ? "ascending" : "descending") : undefined}
      style={right ? { textAlign: "right" } : undefined}
    >
      <button
        type="button"
        onClick={() => toggleSort(field)}
        className="inline-flex items-center gap-1 hover:text-text"
        style={sortField === field ? { color: "var(--text)" } : undefined}
      >
        {children}
        {sortField === field && <span aria-hidden>{sortDir === "asc" ? "↑" : "↓"}</span>}
      </button>
    </th>
  );

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2.5">
        <label className="relative flex min-w-0 flex-[1_1_260px]">
          <span className="sr-only">Search kits</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-text-muted" aria-hidden />
          <input
            type="search"
            placeholder="Search name, code or notes"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="field min-h-11 pl-10"
          />
        </label>
        <select aria-label="Chapter" value={filterChapter} onChange={(e) => setFilterChapter(e.target.value)} className="field min-h-11 w-auto">
          <option value="">All chapters</option>
          {chapters.map((ch) => (
            <option key={ch.id} value={ch.id}>{ch.name}</option>
          ))}
        </select>
        <select aria-label="Ownership" value={filterOwnership} onChange={(e) => setFilterOwnership(e.target.value)} className="field min-h-11 w-auto">
          <option value="">Any ownership</option>
          <option value="permanent">Permanent</option>
          <option value="hq_loaned">HQ loaned</option>
          <option value="lgu_donated">LGU donated</option>
        </select>
        <select aria-label="Condition" value={filterCondition} onChange={(e) => setFilterCondition(e.target.value)} className="field min-h-11 w-auto">
          <option value="">Any condition</option>
          <option value="good">Good</option>
          <option value="fair">Fair</option>
          <option value="needs_repair">Needs repair</option>
          <option value="missing_lost">Missing</option>
          <option value="decommissioned">Decommissioned</option>
        </select>
      </div>

      <p className="m-0 text-sm text-text-muted" aria-live="polite">
        Showing {filtered.length} of {kits.length} · sorted by {sortLabels[sortField]}
      </p>

      <div className="table-wrap">
        <table className="data-table min-w-[860px]">
          <thead>
            <tr>
              {sortHeader("kit_name", "Kit")}
              <th scope="col">Chapter</th>
              <th scope="col">Category</th>
              <th scope="col">Ownership</th>
              {sortHeader("quantity", "Qty", true)}
              {sortHeader("condition", "Condition")}
              {sortHeader("date_acquired", "Acquired")}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-12 text-center text-text-muted">
                  No kits match these filters.
                </td>
              </tr>
            ) : (
              filtered.map((kit) => (
                <tr key={kit.id}>
                  <th scope="row">
                    <Link href={`/kits/${kit.id}`} className="flex flex-col hover:text-violet-strong">
                      <b className="text-[15px]">{kit.kit_name}</b>
                      {kit.kit_code && <span className="text-[13px] text-text-muted">{kit.kit_code}</span>}
                    </Link>
                  </th>
                  <td>{kit.chapter?.name ?? "—"}</td>
                  <td>{kit.category || "—"}</td>
                  <td><OwnershipChip type={kit.ownership_type} /></td>
                  <td className="text-right font-bold" style={{ textAlign: "right" }}>{kit.quantity}</td>
                  <td><ConditionLabel condition={kit.condition} /></td>
                  <td className="whitespace-nowrap text-text-muted">
                    {kit.date_acquired ? format(new Date(kit.date_acquired), "MMM yyyy") : "—"}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

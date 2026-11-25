"use client";

import { useState } from "react";
import type { Kit, Chapter, KitOwnership, KitCondition } from "@/lib/types/database";

interface KitFormProps {
  chapters: Chapter[];
  kit?: Kit;
  action: (formData: FormData) => Promise<void>;
  submitLabel: string;
}

const categories = [
  "Hardware - micro:bit",
  "Hardware - Robotics",
  "Tools",
  "School Supplies",
  "Props",
  "Other",
];

const conditions: { value: KitCondition; label: string }[] = [
  { value: "good", label: "Good" },
  { value: "fair", label: "Fair" },
  { value: "needs_repair", label: "Needs Repair" },
  { value: "missing_lost", label: "Missing/Lost" },
  { value: "decommissioned", label: "Decommissioned" },
];

export function KitForm({ chapters, kit, action, submitLabel }: KitFormProps) {
  const [ownershipType, setOwnershipType] = useState<KitOwnership>(
    kit?.ownership_type ?? "permanent"
  );
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (formData: FormData) => {
    setSubmitting(true);
    try {
      await action(formData);
    } catch {
      setSubmitting(false);
    }
  };

  return (
    <form action={handleSubmit} className="space-y-6">
      {/* Chapter */}
      <div>
        <label className="block text-sm font-medium text-gray-700">Chapter *</label>
        <select
          name="chapter_id"
          defaultValue={kit?.chapter_id ?? ""}
          required
          className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
        >
          <option value="">Select chapter...</option>
          {chapters.map((ch) => (
            <option key={ch.id} value={ch.id}>
              {ch.name}
            </option>
          ))}
        </select>
      </div>

      {/* Ownership Type */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Ownership Type *</label>
        <div className="flex gap-4">
          {(["permanent", "hq_loaned", "lgu_donated"] as KitOwnership[]).map((type) => (
            <label key={type} className="flex items-center gap-2">
              <input
                type="radio"
                name="ownership_type"
                value={type}
                checked={ownershipType === type}
                onChange={() => setOwnershipType(type)}
                className="text-emerald-600 focus:ring-emerald-500"
              />
              <span className="text-sm capitalize">{type.replace("_", " ")}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Kit Code + Name */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-sm font-medium text-gray-700">Kit Code</label>
          <input
            type="text"
            name="kit_code"
            defaultValue={kit?.kit_code ?? ""}
            placeholder="e.g. MB-001"
            className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Kit Name *</label>
          <input
            type="text"
            name="kit_name"
            defaultValue={kit?.kit_name ?? ""}
            required
            placeholder="e.g. micro:bit Starter Kit"
            className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
          />
        </div>
      </div>

      {/* Category + Quantity */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-sm font-medium text-gray-700">Category</label>
          <select
            name="category"
            defaultValue={kit?.category ?? ""}
            className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
          >
            <option value="">Select category...</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Quantity *</label>
          <input
            type="number"
            name="quantity"
            defaultValue={kit?.quantity ?? 1}
            min={1}
            required
            className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
          />
        </div>
      </div>

      {/* Condition + Storage */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-sm font-medium text-gray-700">Condition</label>
          <select
            name="condition"
            defaultValue={kit?.condition ?? "good"}
            className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
          >
            {conditions.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Storage Location</label>
          <input
            type="text"
            name="storage_location"
            defaultValue={kit?.storage_location ?? ""}
            placeholder="e.g. Chapter HQ Cabinet A"
            className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
          />
        </div>
      </div>

      {/* Date Acquired */}
      <div>
        <label className="block text-sm font-medium text-gray-700">Date Acquired</label>
        <input
          type="date"
          name="date_acquired"
          defaultValue={kit?.date_acquired ?? ""}
          className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 sm:w-auto"
        />
      </div>

      {/* LGU Donated fields */}
      {ownershipType === "lgu_donated" && (
        <div className="rounded-lg border border-purple-200 bg-purple-50 p-4 space-y-4">
          <h4 className="text-sm font-medium text-purple-800">LGU Donation Details</h4>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-gray-700">Donor Name</label>
              <input
                type="text"
                name="donor_name"
                defaultValue={kit?.donor_name ?? ""}
                placeholder="e.g. Manila LGU - Youth Dev Office"
                className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Date Donated</label>
              <input
                type="date"
                name="date_donated"
                defaultValue={kit?.date_donated ?? ""}
                className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </div>
          </div>
        </div>
      )}

      {ownershipType === "hq_loaned" && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-4">
          <p className="text-sm text-amber-800">
            💡 After saving this kit, create a <strong>Loan record</strong> from the Loans page to track its lending status.
          </p>
        </div>
      )}

      {/* Notes */}
      <div>
        <label className="block text-sm font-medium text-gray-700">Notes</label>
        <textarea
          name="notes"
          defaultValue={kit?.notes ?? ""}
          rows={3}
          placeholder="Any additional notes..."
          className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
        />
      </div>

      {/* Hidden photo_urls (managed by photo upload component) */}
      <input type="hidden" name="photo_urls" value={JSON.stringify(kit?.photo_urls ?? [])} />

      {/* Submit */}
      <div className="flex gap-3">
        <button
          type="submit"
          disabled={submitting}
          className="rounded-lg bg-emerald-600 px-6 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
        >
          {submitting ? "Saving..." : submitLabel}
        </button>
        <a
          href="/kits"
          className="rounded-lg border border-gray-300 px-6 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          Cancel
        </a>
      </div>
    </form>
  );
}

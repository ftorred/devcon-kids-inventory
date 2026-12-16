"use client";

import { useState } from "react";
import Link from "next/link";
import type { Kit, Chapter, KitOwnership, KitCondition } from "@/lib/types/database";
import { ownershipLabels } from "@/components/ui";

interface KitFormProps {
  chapters: Chapter[];
  kit?: Kit;
  action: (formData: FormData) => Promise<void>;
  submitLabel: string;
  cancelHref?: string;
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
  { value: "needs_repair", label: "Needs repair" },
  { value: "missing_lost", label: "Missing or lost" },
  { value: "decommissioned", label: "Decommissioned" },
];

function Field({ id, label, children, hint }: { id: string; label: string; children: React.ReactNode; hint?: string }) {
  return (
    <div className="flex min-w-0 flex-col">
      <label htmlFor={id} className="field-label">{label}</label>
      {children}
      {hint && <span className="mt-1 text-sm text-text-muted">{hint}</span>}
    </div>
  );
}

export function KitForm({ chapters, kit, action, submitLabel, cancelHref = "/kits" }: KitFormProps) {
  const [ownershipType, setOwnershipType] = useState<KitOwnership>(kit?.ownership_type ?? "permanent");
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
    <form action={handleSubmit} className="flex max-w-[760px] flex-col gap-5">
      <fieldset className="card fieldset">
        <legend className="legend">What it is</legend>
        <Field id="kit_name" label="Kit name">
          <input id="kit_name" name="kit_name" className="field" defaultValue={kit?.kit_name ?? ""} required placeholder="e.g. micro:bit starter kit" />
        </Field>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(180px,1fr))] gap-4">
          <Field id="kit_code" label="Kit code (optional)">
            <input id="kit_code" name="kit_code" className="field" defaultValue={kit?.kit_code ?? ""} placeholder="e.g. MB-001" />
          </Field>
          <Field id="category" label="Category">
            <select id="category" name="category" className="field" defaultValue={kit?.category ?? ""}>
              <option value="">Choose a category</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </Field>
          <Field id="quantity" label="Quantity">
            <input id="quantity" name="quantity" type="number" min={1} required className="field" defaultValue={kit?.quantity ?? 1} />
          </Field>
        </div>
      </fieldset>

      <fieldset className="card fieldset">
        <legend className="legend">Who owns it</legend>
        <Field id="chapter_id" label="Chapter">
          <select id="chapter_id" name="chapter_id" className="field" defaultValue={kit?.chapter_id ?? ""} required>
            <option value="">Choose a chapter</option>
            {chapters.map((ch) => (
              <option key={ch.id} value={ch.id}>{ch.name}</option>
            ))}
          </select>
        </Field>
        <div className="flex flex-col gap-2">
          <span id="ownership-label" className="text-[15px] font-bold">Ownership</span>
          <div role="radiogroup" aria-labelledby="ownership-label" className="grid grid-cols-3 gap-1 rounded-xl bg-muted p-1">
            {(["permanent", "hq_loaned", "lgu_donated"] as KitOwnership[]).map((type) => {
              const on = ownershipType === type;
              return (
                <label
                  key={type}
                  className="flex min-h-11 cursor-pointer items-center justify-center rounded-[9px] px-2 text-center font-display text-sm font-bold has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-[var(--focus)]"
                  style={{
                    background: on ? "#fff" : "transparent",
                    color: on ? "var(--text)" : "var(--text-muted)",
                    boxShadow: on ? "0 1px 3px rgba(42,26,79,0.18)" : undefined,
                  }}
                >
                  <input
                    type="radio"
                    name="ownership_type"
                    value={type}
                    checked={on}
                    onChange={() => setOwnershipType(type)}
                    className="sr-only"
                  />
                  {ownershipLabels[type]}
                </label>
              );
            })}
          </div>
        </div>
        {ownershipType === "lgu_donated" && (
          <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-4 rounded-xl p-4" style={{ background: "var(--blue-panel)" }}>
            <Field id="donor_name" label="Donor">
              <input id="donor_name" name="donor_name" className="field" defaultValue={kit?.donor_name ?? ""} placeholder="e.g. Manila LGU, Youth Dev Office" />
            </Field>
            <Field id="date_donated" label="Date donated">
              <input id="date_donated" name="date_donated" type="date" className="field" defaultValue={kit?.date_donated ?? ""} />
            </Field>
          </div>
        )}
        {ownershipType === "hq_loaned" && (
          <p className="m-0 rounded-xl p-4 text-[15px]" style={{ background: "var(--amber-tint)", color: "var(--amber-text)" }}>
            After saving, record the loan on the <Link href="/loans/new" className="font-bold underline">new loan</Link> page so its return date is tracked.
          </p>
        )}
      </fieldset>

      <fieldset className="card fieldset">
        <legend className="legend">Where it is and what shape it&apos;s in</legend>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-4">
          <Field id="condition" label="Condition">
            <select id="condition" name="condition" className="field" defaultValue={kit?.condition ?? "good"}>
              {conditions.map((c) => (
                <option key={c.value} value={c.value}>{c.label}</option>
              ))}
            </select>
          </Field>
          <Field id="storage_location" label="Storage location">
            <input id="storage_location" name="storage_location" className="field" defaultValue={kit?.storage_location ?? ""} placeholder="e.g. Chapter office, cabinet A" />
          </Field>
          <Field id="date_acquired" label="Date acquired">
            <input id="date_acquired" name="date_acquired" type="date" className="field" defaultValue={kit?.date_acquired ?? ""} />
          </Field>
        </div>
        <Field id="notes" label="Notes">
          <textarea id="notes" name="notes" rows={3} className="field" defaultValue={kit?.notes ?? ""} placeholder="What's inside, what to check before and after each use" />
        </Field>
      </fieldset>

      {/* Hidden photo_urls (managed by photo upload component) */}
      <input type="hidden" name="photo_urls" value={JSON.stringify(kit?.photo_urls ?? [])} />

      <div className="flex flex-wrap gap-3">
        <button type="submit" disabled={submitting} className="btn btn-dark min-h-12 px-6 text-base">
          {submitting ? "Saving…" : submitLabel}
        </button>
        <Link href={cancelHref} className="btn btn-outline min-h-12 px-6 text-base">Cancel</Link>
      </div>
    </form>
  );
}

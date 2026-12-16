"use client";

import { useState } from "react";
import Link from "next/link";
import { differenceInDays, format } from "date-fns";
import type { Kit, Chapter } from "@/lib/types/database";

interface LoanFormProps {
  kits: Kit[];
  chapters: Chapter[];
  action: (formData: FormData) => Promise<void>;
}

export function LoanForm({ kits, chapters, action }: LoanFormProps) {
  const [submitting, setSubmitting] = useState(false);
  const [kitId, setKitId] = useState("");
  const [fromId, setFromId] = useState("");
  const [toId, setToId] = useState("");
  const today = format(new Date(), "yyyy-MM-dd");
  const [sent, setSent] = useState(today);
  const [due, setDue] = useState("");

  const days = sent && due ? differenceInDays(new Date(due), new Date(sent)) : null;
  const from = chapters.find((c) => c.id === fromId)?.name;
  const to = chapters.find((c) => c.id === toId)?.name;
  const kit = kits.find((k) => k.id === kitId);
  const sameChapter = fromId && fromId === toId;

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
        <legend className="legend">Which kit, from where to where</legend>
        <div className="flex flex-col">
          <label htmlFor="kit_id" className="field-label">Kit</label>
          <select
            id="kit_id"
            name="kit_id"
            required
            className="field"
            value={kitId}
            onChange={(e) => {
              setKitId(e.target.value);
              const k = kits.find((x) => x.id === e.target.value);
              if (k && !fromId) setFromId(k.chapter_id);
            }}
          >
            <option value="">Choose a kit</option>
            {kits.map((k) => (
              <option key={k.id} value={k.id}>
                {k.kit_name}
                {k.kit_code ? ` · ${k.kit_code}` : ""}
                {k.chapter?.name ? ` · ${k.chapter.name}` : ""}
              </option>
            ))}
          </select>
        </div>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-4">
          <div className="flex flex-col">
            <label htmlFor="from_chapter_id" className="field-label">From chapter</label>
            <select id="from_chapter_id" name="from_chapter_id" required className="field" value={fromId} onChange={(e) => setFromId(e.target.value)}>
              <option value="">Choose…</option>
              {chapters.map((ch) => (
                <option key={ch.id} value={ch.id}>{ch.name}</option>
              ))}
            </select>
          </div>
          <div className="flex flex-col">
            <label htmlFor="to_chapter_id" className="field-label">To chapter</label>
            <select id="to_chapter_id" name="to_chapter_id" required className="field" value={toId} onChange={(e) => setToId(e.target.value)}>
              <option value="">Choose…</option>
              {chapters.map((ch) => (
                <option key={ch.id} value={ch.id}>{ch.name}</option>
              ))}
            </select>
          </div>
        </div>
        {sameChapter && (
          <p className="m-0 text-sm font-bold text-coral-text">From and to are the same chapter.</p>
        )}
        <div className="flex flex-col">
          <label htmlFor="purpose" className="field-label">Purpose or event</label>
          <input id="purpose" name="purpose" className="field" placeholder="e.g. Exhibit / Codey's Quest: Porac" />
        </div>
      </fieldset>

      <fieldset className="card fieldset">
        <legend className="legend">When it comes back</legend>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-4">
          <div className="flex flex-col">
            <label htmlFor="date_sent" className="field-label">Date sent</label>
            <input id="date_sent" name="date_sent" type="date" required className="field" value={sent} onChange={(e) => setSent(e.target.value)} />
          </div>
          <div className="flex flex-col">
            <label htmlFor="expected_return" className="field-label">Due back</label>
            <input id="expected_return" name="expected_return" type="date" className="field" value={due} min={sent} onChange={(e) => setDue(e.target.value)} />
          </div>
        </div>
        {kit && from && to && !sameChapter && (
          <p className="m-0 rounded-xl bg-violet-tint p-4 text-[15px] text-text-2">
            <b>{kit.kit_name}</b> goes from {from} to <b>{to}</b>
            {days !== null && days > 0 ? ` for ${days} days.` : "."}
          </p>
        )}
        <div className="flex flex-col">
          <label htmlFor="notes" className="field-label">Notes</label>
          <textarea id="notes" name="notes" rows={3} className="field" placeholder="Who is carrying it, what to count on return" />
        </div>
      </fieldset>

      <div className="flex flex-wrap gap-3">
        <button type="submit" disabled={submitting || !!sameChapter} className="btn btn-dark min-h-12 px-6 text-base">
          {submitting ? "Saving…" : "Create loan"}
        </button>
        <Link href="/loans" className="btn btn-outline min-h-12 px-6 text-base">Cancel</Link>
      </div>
    </form>
  );
}

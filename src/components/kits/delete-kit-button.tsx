"use client";

import { useTransition } from "react";

export function DeleteKitButton({ action }: { action: () => Promise<void> }) {
  const [pending, startTransition] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      className="btn btn-danger min-h-12"
      onClick={() => {
        if (!confirm("Delete this kit and its loan history? This cannot be undone.")) return;
        startTransition(() => action());
      }}
    >
      {pending ? "Deleting…" : "Delete"}
    </button>
  );
}

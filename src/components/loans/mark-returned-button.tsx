"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { markReturned } from "@/app/(app)/loans/actions";

export function MarkReturnedButton({
  loanId,
  variant = "outline",
  large = false,
}: {
  loanId: string;
  variant?: "outline" | "primary";
  large?: boolean;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => {
        if (!confirm("Mark this loan as returned?")) return;
        startTransition(async () => {
          await markReturned(loanId);
          router.refresh();
        });
      }}
      className={`btn ${large ? "min-h-12" : "btn-sm"} ${variant === "primary" ? "btn-primary" : "btn-outline"}`}
    >
      {pending ? "Saving…" : "Mark returned"}
    </button>
  );
}

"use server";

import { db } from "@/lib/db";
import { loans } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function createLoan(formData: FormData) {
  await db.insert(loans).values({
    kitId: formData.get("kit_id") as string,
    fromChapterId: formData.get("from_chapter_id") as string,
    toChapterId: formData.get("to_chapter_id") as string,
    purpose: (formData.get("purpose") as string) || null,
    dateSent: formData.get("date_sent") as string,
    expectedReturn: (formData.get("expected_return") as string) || null,
    notes: (formData.get("notes") as string) || null,
    status: "on_loan",
  });

  revalidatePath("/loans");
  revalidatePath("/");
  redirect("/loans");
}

export async function markReturned(loanId: string) {
  await db.update(loans).set({
    status: "returned",
    actualReturn: new Date().toISOString().split("T")[0],
  }).where(eq(loans.id, loanId));

  revalidatePath("/loans");
  revalidatePath("/");
}

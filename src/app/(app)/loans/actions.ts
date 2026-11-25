"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function createLoan(formData: FormData) {
  const supabase = await createClient();

  const { error } = await supabase.from("loans").insert({
    kit_id: formData.get("kit_id") as string,
    from_chapter_id: formData.get("from_chapter_id") as string,
    to_chapter_id: formData.get("to_chapter_id") as string,
    purpose: (formData.get("purpose") as string) || null,
    date_sent: formData.get("date_sent") as string,
    expected_return: (formData.get("expected_return") as string) || null,
    notes: (formData.get("notes") as string) || null,
    status: "on_loan",
  });

  if (error) throw new Error(error.message);

  revalidatePath("/loans");
  revalidatePath("/");
  redirect("/loans");
}

export async function markReturned(loanId: string) {
  const supabase = await createClient();

  const { error } = await supabase
    .from("loans")
    .update({
      status: "returned",
      actual_return: new Date().toISOString().split("T")[0],
    })
    .eq("id", loanId);

  if (error) throw new Error(error.message);

  revalidatePath("/loans");
  revalidatePath("/");
}

"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { KitOwnership, KitCondition } from "@/lib/types/database";

export async function createKit(formData: FormData) {
  const supabase = await createClient();

  const ownershipType = formData.get("ownership_type") as KitOwnership;

  const { data, error } = await supabase
    .from("kits")
    .insert({
      chapter_id: formData.get("chapter_id") as string,
      ownership_type: ownershipType,
      kit_code: (formData.get("kit_code") as string) || null,
      kit_name: formData.get("kit_name") as string,
      category: (formData.get("category") as string) || null,
      quantity: parseInt(formData.get("quantity") as string) || 1,
      condition: (formData.get("condition") as KitCondition) || "good",
      storage_location: (formData.get("storage_location") as string) || null,
      notes: (formData.get("notes") as string) || null,
      date_acquired: (formData.get("date_acquired") as string) || null,
      donor_name:
        ownershipType === "lgu_donated"
          ? (formData.get("donor_name") as string) || null
          : null,
      date_donated:
        ownershipType === "lgu_donated"
          ? (formData.get("date_donated") as string) || null
          : null,
      photo_urls: formData.get("photo_urls")
        ? JSON.parse(formData.get("photo_urls") as string)
        : [],
    })
    .select()
    .single();

  if (error) throw new Error(error.message);

  revalidatePath("/kits");
  revalidatePath("/");
  redirect("/kits");
}

export async function updateKit(id: string, formData: FormData) {
  const supabase = await createClient();

  const ownershipType = formData.get("ownership_type") as KitOwnership;

  const { error } = await supabase
    .from("kits")
    .update({
      chapter_id: formData.get("chapter_id") as string,
      ownership_type: ownershipType,
      kit_code: (formData.get("kit_code") as string) || null,
      kit_name: formData.get("kit_name") as string,
      category: (formData.get("category") as string) || null,
      quantity: parseInt(formData.get("quantity") as string) || 1,
      condition: (formData.get("condition") as KitCondition) || "good",
      storage_location: (formData.get("storage_location") as string) || null,
      notes: (formData.get("notes") as string) || null,
      date_acquired: (formData.get("date_acquired") as string) || null,
      donor_name:
        ownershipType === "lgu_donated"
          ? (formData.get("donor_name") as string) || null
          : null,
      date_donated:
        ownershipType === "lgu_donated"
          ? (formData.get("date_donated") as string) || null
          : null,
      photo_urls: formData.get("photo_urls")
        ? JSON.parse(formData.get("photo_urls") as string)
        : [],
    })
    .eq("id", id);

  if (error) throw new Error(error.message);

  revalidatePath("/kits");
  revalidatePath(`/kits/${id}`);
  revalidatePath("/");
  redirect("/kits");
}

export async function deleteKit(id: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("kits").delete().eq("id", id);
  if (error) throw new Error(error.message);

  revalidatePath("/kits");
  revalidatePath("/");
  redirect("/kits");
}

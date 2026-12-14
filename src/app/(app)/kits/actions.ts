"use server";

import { db } from "@/lib/db";
import { kits } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { KitOwnership, KitCondition } from "@/lib/types/database";

export async function createKit(formData: FormData) {
  const ownershipType = formData.get("ownership_type") as KitOwnership;

  await db.insert(kits).values({
    chapterId: formData.get("chapter_id") as string,
    ownershipType: ownershipType,
    kitCode: (formData.get("kit_code") as string) || null,
    kitName: formData.get("kit_name") as string,
    category: (formData.get("category") as string) || null,
    quantity: parseInt(formData.get("quantity") as string) || 1,
    condition: (formData.get("condition") as KitCondition) || "good",
    storageLocation: (formData.get("storage_location") as string) || null,
    notes: (formData.get("notes") as string) || null,
    dateAcquired: (formData.get("date_acquired") as string) || null,
    donorName: ownershipType === "lgu_donated" ? (formData.get("donor_name") as string) || null : null,
    dateDonated: ownershipType === "lgu_donated" ? (formData.get("date_donated") as string) || null : null,
    photoUrls: formData.get("photo_urls") ? JSON.parse(formData.get("photo_urls") as string) : [],
  });

  revalidatePath("/kits");
  revalidatePath("/");
  redirect("/kits");
}

export async function updateKit(id: string, formData: FormData) {
  const ownershipType = formData.get("ownership_type") as KitOwnership;

  await db.update(kits).set({
    chapterId: formData.get("chapter_id") as string,
    ownershipType: ownershipType,
    kitCode: (formData.get("kit_code") as string) || null,
    kitName: formData.get("kit_name") as string,
    category: (formData.get("category") as string) || null,
    quantity: parseInt(formData.get("quantity") as string) || 1,
    condition: (formData.get("condition") as KitCondition) || "good",
    storageLocation: (formData.get("storage_location") as string) || null,
    notes: (formData.get("notes") as string) || null,
    dateAcquired: (formData.get("date_acquired") as string) || null,
    donorName: ownershipType === "lgu_donated" ? (formData.get("donor_name") as string) || null : null,
    dateDonated: ownershipType === "lgu_donated" ? (formData.get("date_donated") as string) || null : null,
    photoUrls: formData.get("photo_urls") ? JSON.parse(formData.get("photo_urls") as string) : [],
  }).where(eq(kits.id, id));

  revalidatePath("/kits");
  revalidatePath(`/kits/${id}`);
  revalidatePath("/");
  redirect("/kits");
}

export async function deleteKit(id: string) {
  await db.delete(kits).where(eq(kits.id, id));
  revalidatePath("/kits");
  revalidatePath("/");
  redirect("/kits");
}

import { db } from "@/lib/db";
import { kits, loans, chapters, auditLog } from "@/lib/db/schema";
import { eq, desc } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import type { Kit, Loan, Chapter, AuditLogEntry } from "@/lib/types/database";

export async function getKitsWithChapter(): Promise<Kit[]> {
  const rows = await db
    .select()
    .from(kits)
    .leftJoin(chapters, eq(kits.chapterId, chapters.id))
    .orderBy(kits.kitName);
  return rows.map((r) => ({
    id: r.kits.id,
    chapter_id: r.kits.chapterId,
    ownership_type: r.kits.ownershipType,
    kit_code: r.kits.kitCode,
    kit_name: r.kits.kitName,
    category: r.kits.category,
    quantity: r.kits.quantity ?? 1,
    condition: r.kits.condition ?? "good",
    storage_location: r.kits.storageLocation,
    photo_urls: r.kits.photoUrls ?? [],
    notes: r.kits.notes,
    donor_name: r.kits.donorName,
    date_donated: r.kits.dateDonated,
    date_acquired: r.kits.dateAcquired,
    created_at: r.kits.createdAt?.toISOString() ?? "",
    updated_at: r.kits.updatedAt?.toISOString() ?? "",
    chapter: r.chapters ? { name: r.chapters.name } : undefined,
  }));
}

export async function getKitById(id: string): Promise<Kit | null> {
  const rows = await db
    .select()
    .from(kits)
    .leftJoin(chapters, eq(kits.chapterId, chapters.id))
    .where(eq(kits.id, id))
    .limit(1);
  if (rows.length === 0) return null;
  const r = rows[0];
  return {
    id: r.kits.id,
    chapter_id: r.kits.chapterId,
    ownership_type: r.kits.ownershipType,
    kit_code: r.kits.kitCode,
    kit_name: r.kits.kitName,
    category: r.kits.category,
    quantity: r.kits.quantity ?? 1,
    condition: r.kits.condition ?? "good",
    storage_location: r.kits.storageLocation,
    photo_urls: r.kits.photoUrls ?? [],
    notes: r.kits.notes,
    donor_name: r.kits.donorName,
    date_donated: r.kits.dateDonated,
    date_acquired: r.kits.dateAcquired,
    created_at: r.kits.createdAt?.toISOString() ?? "",
    updated_at: r.kits.updatedAt?.toISOString() ?? "",
    chapter: r.chapters ? { name: r.chapters.name } : undefined,
  };
}

export async function getAllChapters(): Promise<Chapter[]> {
  const rows = await db.select().from(chapters).orderBy(chapters.name);
  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    region: r.region,
    coordinator_name: r.coordinatorName,
    coordinator_email: r.coordinatorEmail,
    is_hq: r.isHq ?? false,
    created_at: r.createdAt?.toISOString() ?? "",
    updated_at: r.updatedAt?.toISOString() ?? "",
  }));
}

export async function getChapterById(id: string): Promise<Chapter | null> {
  const rows = await db.select().from(chapters).where(eq(chapters.id, id)).limit(1);
  if (rows.length === 0) return null;
  const r = rows[0];
  return {
    id: r.id,
    name: r.name,
    region: r.region,
    coordinator_name: r.coordinatorName,
    coordinator_email: r.coordinatorEmail,
    is_hq: r.isHq ?? false,
    created_at: r.createdAt?.toISOString() ?? "",
    updated_at: r.updatedAt?.toISOString() ?? "",
  };
}

export async function getLoansWithDetails(): Promise<Loan[]> {
  const rows = await db
    .select()
    .from(loans)
    .leftJoin(kits, eq(loans.kitId, kits.id))
    .leftJoin(chapters, eq(loans.toChapterId, chapters.id))
    .orderBy(desc(loans.createdAt));

  return rows.map((r) => ({
    id: r.loans.id,
    kit_id: r.loans.kitId,
    from_chapter_id: r.loans.fromChapterId,
    to_chapter_id: r.loans.toChapterId,
    purpose: r.loans.purpose,
    date_sent: r.loans.dateSent,
    expected_return: r.loans.expectedReturn,
    actual_return: r.loans.actualReturn,
    status: r.loans.status ?? "on_loan",
    notes: r.loans.notes,
    created_at: r.loans.createdAt?.toISOString() ?? "",
    updated_at: r.loans.updatedAt?.toISOString() ?? "",
    kit: r.kits ? { kit_name: r.kits.kitName, kit_code: r.kits.kitCode } : undefined,
    to_chapter: r.chapters ? { name: r.chapters.name } : undefined,
  }));
}

export async function getDashboardLoans(): Promise<Loan[]> {
  // Same as getLoansWithDetails but includes from_chapter
  const allLoans = await getLoansWithDetails();
  // We need from_chapter too — do a separate lookup
  const chapterRows = await db.select().from(chapters);
  const chapterMap = new Map(chapterRows.map((c) => [c.id, c.name]));

  return allLoans.map((l) => ({
    ...l,
    from_chapter: { name: chapterMap.get(l.from_chapter_id) ?? "" },
  }));
}

export async function getRecentAudit(): Promise<AuditLogEntry[]> {
  const rows = await db
    .select()
    .from(auditLog)
    .orderBy(desc(auditLog.createdAt))
    .limit(10);
  return rows.map((r) => ({
    id: r.id,
    table_name: r.tableName,
    record_id: r.recordId,
    user_id: r.userId,
    action: r.action,
    changes: (r.changes as Record<string, { old: unknown; new: unknown }>) ?? {},
    created_at: r.createdAt?.toISOString() ?? "",
  }));
}

/** Every loan of one kit, newest first, with both chapter names. */
export async function getLoansForKit(kitId: string): Promise<Loan[]> {
  const fromChapter = alias(chapters, "from_chapter");
  const toChapter = alias(chapters, "to_chapter");
  const rows = await db
    .select()
    .from(loans)
    .leftJoin(fromChapter, eq(loans.fromChapterId, fromChapter.id))
    .leftJoin(toChapter, eq(loans.toChapterId, toChapter.id))
    .where(eq(loans.kitId, kitId))
    .orderBy(desc(loans.dateSent));

  return rows.map((r) => ({
    id: r.loans.id,
    kit_id: r.loans.kitId,
    from_chapter_id: r.loans.fromChapterId,
    to_chapter_id: r.loans.toChapterId,
    purpose: r.loans.purpose,
    date_sent: r.loans.dateSent,
    expected_return: r.loans.expectedReturn,
    actual_return: r.loans.actualReturn,
    status: r.loans.status ?? "on_loan",
    notes: r.loans.notes,
    created_at: r.loans.createdAt?.toISOString() ?? "",
    updated_at: r.loans.updatedAt?.toISOString() ?? "",
    from_chapter: r.from_chapter ? { name: r.from_chapter.name } : undefined,
    to_chapter: r.to_chapter ? { name: r.to_chapter.name } : undefined,
  }));
}

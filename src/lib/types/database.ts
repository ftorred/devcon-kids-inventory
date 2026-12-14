export type KitOwnership = "permanent" | "hq_loaned" | "lgu_donated";
export type KitCondition = "good" | "fair" | "needs_repair" | "missing_lost" | "decommissioned";
export type LoanStatus = "on_loan" | "overdue" | "returned";
export type UserRole = "admin" | "coordinator" | "viewer";

export interface Chapter {
  id: string;
  name: string;
  region: string | null;
  coordinator_name: string | null;
  coordinator_email: string | null;
  is_hq: boolean;
  created_at: string;
  updated_at: string;
}

export interface Kit {
  id: string;
  chapter_id: string;
  ownership_type: KitOwnership;
  kit_code: string | null;
  kit_name: string;
  category: string | null;
  quantity: number;
  condition: KitCondition;
  storage_location: string | null;
  photo_urls: string[];
  notes: string | null;
  donor_name: string | null;
  date_donated: string | null;
  date_acquired: string | null;
  created_at: string;
  updated_at: string;
  chapter?: { name: string } & Partial<Chapter>;
}

export interface Loan {
  id: string;
  kit_id: string;
  from_chapter_id: string;
  to_chapter_id: string;
  purpose: string | null;
  date_sent: string;
  expected_return: string | null;
  actual_return: string | null;
  status: LoanStatus;
  notes: string | null;
  created_at: string;
  updated_at: string;
  kit?: { kit_name: string; kit_code?: string | null } & Partial<Kit>;
  from_chapter?: { name: string } & Partial<Chapter>;
  to_chapter?: { name: string } & Partial<Chapter>;
}

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  role: UserRole;
  chapter_id: string | null;
  created_at: string;
}

export interface AuditLogEntry {
  id: string;
  table_name: string;
  record_id: string;
  user_id: string | null;
  action: string;
  changes: Record<string, { old: unknown; new: unknown }>;
  created_at: string;
}

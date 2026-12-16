import {
  pgTable, pgEnum, uuid, text, integer, boolean, date,
  timestamp, jsonb, primaryKey,
} from "drizzle-orm/pg-core";
import type { AdapterAccountType } from "next-auth/adapters";

// ---- Enums ----
export const kitOwnershipEnum = pgEnum("kit_ownership", ["permanent", "hq_loaned", "lgu_donated"]);
export const kitConditionEnum = pgEnum("kit_condition", ["good", "fair", "needs_repair", "missing_lost", "decommissioned"]);
export const loanStatusEnum = pgEnum("loan_status", ["on_loan", "overdue", "returned"]);

// ---- NextAuth tables ----
export const users = pgTable("users", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  name: text("name"),
  email: text("email").unique(),
  emailVerified: timestamp("emailVerified", { mode: "date" }),
  image: text("image"),
});

export const accounts = pgTable("accounts", {
  userId: text("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  type: text("type").$type<AdapterAccountType>().notNull(),
  provider: text("provider").notNull(),
  providerAccountId: text("providerAccountId").notNull(),
  refresh_token: text("refresh_token"),
  access_token: text("access_token"),
  expires_at: integer("expires_at"),
  token_type: text("token_type"),
  scope: text("scope"),
  id_token: text("id_token"),
  session_state: text("session_state"),
}, (t) => [primaryKey({ columns: [t.provider, t.providerAccountId] })]);

export const sessions = pgTable("sessions", {
  sessionToken: text("sessionToken").primaryKey(),
  userId: text("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  expires: timestamp("expires", { mode: "date" }).notNull(),
});

export const verificationTokens = pgTable("verification_tokens", {
  identifier: text("identifier").notNull(),
  token: text("token").notNull(),
  expires: timestamp("expires", { mode: "date" }).notNull(),
}, (t) => [primaryKey({ columns: [t.identifier, t.token] })]);

// ---- App tables ----
export const chapters = pgTable("chapters", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull().unique(),
  region: text("region"),
  coordinatorName: text("coordinator_name"),
  coordinatorEmail: text("coordinator_email"),
  isHq: boolean("is_hq").default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow(),
});

export const kits = pgTable("kits", {
  id: uuid("id").defaultRandom().primaryKey(),
  chapterId: uuid("chapter_id").notNull().references(() => chapters.id),
  ownershipType: kitOwnershipEnum("ownership_type").notNull(),
  kitCode: text("kit_code"),
  kitName: text("kit_name").notNull(),
  category: text("category"),
  quantity: integer("quantity").default(1),
  condition: kitConditionEnum("condition").default("good"),
  storageLocation: text("storage_location"),
  photoUrls: text("photo_urls").array().default([]),
  notes: text("notes"),
  donorName: text("donor_name"),
  dateDonated: date("date_donated"),
  dateAcquired: date("date_acquired"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow(),
});

export const loans = pgTable("loans", {
  id: uuid("id").defaultRandom().primaryKey(),
  kitId: uuid("kit_id").notNull().references(() => kits.id, { onDelete: "cascade" }),
  fromChapterId: uuid("from_chapter_id").notNull().references(() => chapters.id),
  toChapterId: uuid("to_chapter_id").notNull().references(() => chapters.id),
  purpose: text("purpose"),
  dateSent: date("date_sent").notNull(),
  expectedReturn: date("expected_return"),
  actualReturn: date("actual_return"),
  status: loanStatusEnum("status").default("on_loan"),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow(),
});

export const auditLog = pgTable("audit_log", {
  id: uuid("id").defaultRandom().primaryKey(),
  tableName: text("table_name").notNull(),
  recordId: uuid("record_id").notNull(),
  userId: text("user_id"),
  action: text("action").notNull(),
  changes: jsonb("changes"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
});

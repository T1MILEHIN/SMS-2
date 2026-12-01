import {
  bigint,
  decimal,
  index,
  int,
  json,
  mysqlEnum,
  mysqlTable,
  text,
  timestamp,
  uniqueIndex,
  varchar,
} from "drizzle-orm/mysql-core";

const timestamps = {
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
};

export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("open_id", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("login_method", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).notNull().default("user"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("last_signed_in").defaultNow().notNull(),
});

export const schools = mysqlTable("portal_schools", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 160 }).notNull(),
  code: varchar("code", { length: 64 }).notNull().unique(),
  address: text("address"),
  phone: varchar("phone", { length: 40 }),
  email: varchar("email", { length: 320 }),
  logoUrl: text("logo_url"),
  stampUrl: text("stamp_url"),
  signatureUrl: text("signature_url"),
  latitude: decimal("latitude", { precision: 10, scale: 7 }),
  longitude: decimal("longitude", { precision: 10, scale: 7 }),
  brandScheme: varchar("brand_scheme", { length: 32 }).notNull().default("monochromatic"),
  primaryColor: varchar("primary_color", { length: 16 }).notNull().default("#0f5c4b"),
  accentColor: varchar("accent_color", { length: 16 }).notNull().default("#d9902f"),
  resultCheckerEnabled: int("result_checker_enabled").notNull().default(0),
  ...timestamps,
});

export const portalUsers = mysqlTable("portal_users", {
  id: int("id").autoincrement().primaryKey(),
  username: varchar("username", { length: 64 }).notNull().unique(),
  passwordHash: varchar("password_hash", { length: 255 }).notNull(),
  name: varchar("name", { length: 160 }).notNull(),
  email: varchar("email", { length: 320 }),
  phone: varchar("phone", { length: 40 }),
  address: text("address"),
  accountNumber: varchar("account_number", { length: 80 }),
  qualification: text("qualification"),
  profileUrl: text("profile_url"),
  role: mysqlEnum("role", ["super_admin", "admin", "teacher", "parent", "student", "staff"]).notNull().default("staff"),
  schoolId: int("school_id").references(() => schools.id),
  active: int("active").notNull().default(1),
  lastLoginAt: timestamp("last_login_at"),
  ...timestamps,
}, table => [index("portal_users_school_idx").on(table.schoolId)]);

export const schoolMemberships = mysqlTable("school_memberships", {
  id: int("id").autoincrement().primaryKey(),
  schoolId: int("school_id").notNull().references(() => schools.id),
  userId: int("user_id").notNull().references(() => portalUsers.id),
  role: varchar("role", { length: 32 }).notNull(),
  permissionProfile: varchar("permission_profile", { length: 64 }).notNull().default("standard"),
  active: int("active").notNull().default(1),
  ...timestamps,
}, table => [uniqueIndex("school_membership_unique").on(table.schoolId, table.userId)]);

export const portalUserRoleAssignments = mysqlTable("portal_user_role_assignments", {
  id: int("id").autoincrement().primaryKey(),
  schoolId: int("school_id").notNull().references(() => schools.id),
  userId: int("user_id").notNull().references(() => portalUsers.id),
  role: varchar("role", { length: 32 }).notNull(),
  active: int("active").notNull().default(1),
  ...timestamps,
}, table => [uniqueIndex("portal_user_role_assignment_unique").on(table.schoolId, table.userId, table.role), index("portal_user_role_assignment_user_idx").on(table.userId)]);

export const parentStudentLinks = mysqlTable("portal_parent_student_links", {
  id: int("id").autoincrement().primaryKey(),
  schoolId: int("school_id").notNull().references(() => schools.id),
  parentUserId: int("parent_user_id").notNull().references(() => portalUsers.id),
  studentUserId: int("student_user_id").notNull().references(() => portalUsers.id),
  relationship: varchar("relationship", { length: 64 }).notNull().default("guardian"),
  active: int("active").notNull().default(1),
  ...timestamps,
}, table => [uniqueIndex("portal_parent_student_unique").on(table.schoolId, table.parentUserId, table.studentUserId), index("portal_parent_student_parent_idx").on(table.parentUserId)]);

export const portalSessions = mysqlTable("portal_sessions", {
  id: int("id").autoincrement().primaryKey(),
  token: varchar("token", { length: 128 }).notNull().unique(),
  userId: int("user_id").notNull().references(() => portalUsers.id),
  activeRole: varchar("active_role", { length: 32 }),
  expiresAt: timestamp("expires_at").notNull(),
  ...timestamps,
}, table => [index("portal_sessions_expiry_idx").on(table.expiresAt)]);

/**
 * Durable data store for each migrated Django workflow. `module` maps to a
 * portal page group while `recordType` keeps the original business vocabulary
 * (Student, TimetableEntry, ResultCheckerPin, PayrollRun, etc.) intact.
 */
export const portalRecords = mysqlTable("portal_records", {
  id: int("id").autoincrement().primaryKey(),
  schoolId: int("school_id").notNull().references(() => schools.id),
  module: varchar("module", { length: 64 }).notNull(),
  recordType: varchar("record_type", { length: 96 }).notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  status: varchar("status", { length: 48 }).notNull().default("draft"),
  audience: varchar("audience", { length: 48 }).notNull().default("school"),
  ownerUserId: int("owner_user_id").references(() => portalUsers.id),
  relatedUserId: int("related_user_id").references(() => portalUsers.id),
  amountKobo: bigint("amount_kobo", { mode: "number" }),
  dueAt: timestamp("due_at"),
  payload: json("payload"),
  ...timestamps,
}, table => [
  index("portal_records_school_module_idx").on(table.schoolId, table.module),
  index("portal_records_school_type_idx").on(table.schoolId, table.recordType),
  index("portal_records_status_idx").on(table.status),
]);

export const portalEvents = mysqlTable("portal_events", {
  id: int("id").autoincrement().primaryKey(),
  schoolId: int("school_id").notNull().references(() => schools.id),
  actorUserId: int("actor_user_id").references(() => portalUsers.id),
  eventType: varchar("event_type", { length: 96 }).notNull(),
  entityType: varchar("entity_type", { length: 96 }),
  entityId: int("entity_id"),
  metadata: json("metadata"),
  ...timestamps,
}, table => [index("portal_events_school_type_idx").on(table.schoolId, table.eventType)]);

export const portalFiles = mysqlTable("portal_files", {
  id: int("id").autoincrement().primaryKey(),
  schoolId: int("school_id").notNull().references(() => schools.id),
  recordId: int("record_id").references(() => portalRecords.id),
  uploadedByUserId: int("uploaded_by_user_id").notNull().references(() => portalUsers.id),
  fileName: varchar("file_name", { length: 255 }).notNull(),
  mimeType: varchar("mime_type", { length: 128 }).notNull(),
  storageKey: text("storage_key").notNull(),
  url: text("url").notNull(),
  sizeBytes: bigint("size_bytes", { mode: "number" }),
  ...timestamps,
}, table => [index("portal_files_record_idx").on(table.recordId)]);

export const portalSettings = mysqlTable("portal_settings", {
  id: int("id").autoincrement().primaryKey(),
  schoolId: int("school_id").notNull().references(() => schools.id),
  key: varchar("setting_key", { length: 128 }).notNull(),
  value: json("setting_value"),
  ...timestamps,
}, table => [uniqueIndex("portal_settings_school_key_unique").on(table.schoolId, table.key)]);

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;
export type PortalUser = typeof portalUsers.$inferSelect;
export type InsertPortalUser = typeof portalUsers.$inferInsert;

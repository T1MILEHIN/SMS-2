import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { type InsertUser, users } from "../drizzle/schema";
import * as schema from "../drizzle/schema";

const databaseUrl = process.env.PORTAL_DATABASE_URL || process.env.DATABASE_URL;
if (!databaseUrl) throw new Error("PORTAL_DATABASE_URL or DATABASE_URL is required for the MySQL portal database.");

export const db = drizzle({ connection: databaseUrl, schema, mode: "default" });

export async function healthCheckDatabase() {
  const result = await db.execute("SELECT 1 AS ok");
  return Array.isArray(result[0]) && Number((result[0][0] as { ok?: number } | undefined)?.ok) === 1;
}

export async function getUserByOpenId(openId: string) {
  return (await db.select().from(users).where(eq(users.openId, openId)).limit(1))[0];
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) throw new Error("User openId is required for upsert");
  await db.insert(users).values({
    openId: user.openId,
    name: user.name ?? null,
    email: user.email ?? null,
    loginMethod: user.loginMethod ?? null,
    role: user.role ?? "user",
    lastSignedIn: user.lastSignedIn ?? new Date(),
  }).onDuplicateKeyUpdate({
    set: {
      name: user.name ?? null,
      email: user.email ?? null,
      loginMethod: user.loginMethod ?? null,
      role: user.role ?? "user",
      lastSignedIn: user.lastSignedIn ?? new Date(),
      updatedAt: new Date(),
    },
  });
}

import { and, eq, gt } from "drizzle-orm";
import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { TRPCError } from "@trpc/server";
import { portalSessions, portalUsers, portalUserRoleAssignments, schoolMemberships, type PortalUser } from "../drizzle/schema";
import { db } from "./db";

export const PORTAL_ROLES = ["super_admin", "admin", "teacher", "parent", "student", "staff"] as const;
export type PortalRole = (typeof PORTAL_ROLES)[number];

export function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, storedHash: string) {
  const [salt, expectedHash] = storedHash.split(":");
  if (!salt || !expectedHash) return false;
  const derived = scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHash, "hex");
  return expected.length === derived.length && timingSafeEqual(expected, derived);
}

export function serializePortalUser(user: PortalUser) {
  return {
    id: user.id,
    username: user.username,
    name: user.name,
    email: user.email,
    phone: user.phone,
    profileUrl: user.profileUrl,
    role: user.role as PortalRole,
    schoolId: user.schoolId,
    active: user.active === 1,
  };
}

export async function createPortalSession(userId: number, activeRole?: PortalRole | null) {
  const token = randomBytes(36).toString("base64url");
  const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 12);
  await db.insert(portalSessions).values({ token, userId, activeRole: activeRole ?? null, expiresAt });
  return { token, expiresAt };
}

export async function getPortalUser(token?: string | null) {
  if (!token) return null;
  const now = new Date();
  const session = (await db
    .select({ user: portalUsers, activeRole: portalSessions.activeRole })
    .from(portalSessions)
    .innerJoin(portalUsers, eq(portalSessions.userId, portalUsers.id))
    .where(and(eq(portalSessions.token, token), gt(portalSessions.expiresAt, now)))
    .limit(1))[0];
  if (!session?.user?.active) return null;
  const currentRole = session.user.role as PortalRole;
  if (!session.activeRole || session.activeRole === currentRole) return session.user;
  const schoolId = session.user.schoolId;
  if (!schoolId) return session.user;
  const [membership, assignment] = await Promise.all([
    db.select({ role: schoolMemberships.role }).from(schoolMemberships).where(and(eq(schoolMemberships.schoolId, schoolId), eq(schoolMemberships.userId, session.user.id), eq(schoolMemberships.role, session.activeRole), eq(schoolMemberships.active, 1))).limit(1),
    db.select({ role: portalUserRoleAssignments.role }).from(portalUserRoleAssignments).where(and(eq(portalUserRoleAssignments.schoolId, schoolId), eq(portalUserRoleAssignments.userId, session.user.id), eq(portalUserRoleAssignments.role, session.activeRole), eq(portalUserRoleAssignments.active, 1))).limit(1),
  ]);
  if (!membership[0] && !assignment[0]) return session.user;
  return { ...session.user, role: session.activeRole as PortalUser["role"] };
}

export function resolveAuthorizedRole(user: PortalUser, requestedRole?: PortalRole | null, authorizedRoles: readonly PortalRole[] = [user.role as PortalRole]) {
  const currentRole = user.role as PortalRole;
  const effectiveRoles = authorizedRoles.includes(currentRole) ? authorizedRoles : [currentRole, ...authorizedRoles];
  const nextRole = requestedRole ?? currentRole;
  if (!effectiveRoles.includes(nextRole)) throw new TRPCError({ code: "FORBIDDEN", message: "That workspace is not authorized for this account." });
  return nextRole;
}

export async function requirePortalUserForRole(token: string | null | undefined, requestedRole?: PortalRole | null, allowedRoles?: readonly PortalRole[]) {
  const user = await requirePortalUser(token, allowedRoles);
  resolveAuthorizedRole(user, requestedRole);
  return user;
}

export async function requirePortalUser(token?: string | null, allowedRoles?: readonly PortalRole[]) {
  const user = await getPortalUser(token);
  if (!user) {
    throw new TRPCError({ code: "UNAUTHORIZED", message: "Please sign in to continue." });
  }
  if (allowedRoles && !allowedRoles.includes(user.role as PortalRole)) {
    throw new TRPCError({ code: "FORBIDDEN", message: "Your role does not have access to this action." });
  }
  return user;
}

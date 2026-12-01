import { describe, expect, it } from "vitest";
import { TRPCError } from "@trpc/server";
import { resolveAuthorizedRole } from "./portalAuth";

describe("portal active-role authorization", () => {
  const user = { role: "teacher" } as never;

  it("keeps the current role when no role is requested", () => {
    expect(resolveAuthorizedRole(user)).toBe("teacher");
  });

  it("accepts a role derived from server-side membership records", () => {
    expect(resolveAuthorizedRole(user, "parent", ["teacher", "parent"])).toBe("parent");
  });

  it("rejects an unauthorized requested role", () => {
    expect(() => resolveAuthorizedRole(user, "admin", ["teacher", "parent"])).toThrowError(TRPCError);
  });
});

import { describe, expect, it } from "vitest";
import { portalRedirectTarget } from "./protectedRoute";

describe("portalRedirectTarget", () => {
  const allowedModules = new Set(["academics", "people"]);
  const page = { section: "academics", roles: ["teacher", "admin"] };

  it("does not redirect while the session is loading", () => {
    expect(portalRedirectTarget({ loading: true, user: null, allowedModules, requestedPage: null })).toBeNull();
  });

  it("redirects unauthenticated users home", () => {
    expect(portalRedirectTarget({ loading: false, user: null, allowedModules, requestedPage: null })).toBe("/");
  });

  it("redirects unauthorized modules and pages to the portal", () => {
    expect(portalRedirectTarget({ loading: false, user: { role: "teacher" }, moduleId: "finance", allowedModules, requestedPage: null })).toBe("/portal");
    expect(portalRedirectTarget({ loading: false, user: { role: "student" }, moduleId: "academics", allowedModules, requestedPage: page })).toBe("/portal");
  });

  it("allows an authorized page", () => {
    expect(portalRedirectTarget({ loading: false, user: { role: "teacher" }, moduleId: "academics", allowedModules, requestedPage: page })).toBeNull();
  });
});

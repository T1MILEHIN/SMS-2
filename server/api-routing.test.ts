import { describe, expect, it } from "vitest";

describe("API routing response shapes", () => {
  const baseUrl = process.env.PORTAL_TEST_BASE_URL ?? "http://127.0.0.1:3000";

  it("returns JSON for an unknown tRPC procedure instead of the HTML shell", async () => {
    const response = await fetch(`${baseUrl}/api/trpc/portal.status?batch=1&input=%7B%7D`);
    expect(response.status).toBe(404);
    expect(response.headers.get("content-type")).toContain("application/json");
    const body = await response.json() as Array<{ error?: { json?: { message?: string } } }>;
    expect(body[0]?.error?.json?.message).toContain("No procedure found");
  });

  it("keeps the root application entry point as HTML", async () => {
    const response = await fetch(`${baseUrl}/?from_webdev=1`);
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toContain("text/html");
    expect((await response.text()).toLowerCase()).toContain("<!doctype");
  });
});

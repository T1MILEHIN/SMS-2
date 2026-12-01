import { describe, expect, it } from "vitest";
import { announcementCategoryMatches, paginateRecords } from "./portalEnhancements";

describe("portal enhancement helpers", () => {
  it("matches announcement categories and available/open tags", () => {
    expect(announcementCategoryMatches("urgent", { category: "urgent" })).toBe(true);
    expect(announcementCategoryMatches("general", { tags: ["general"] })).toBe(true);
    expect(announcementCategoryMatches("available", { category: "open" })).toBe(true);
    expect(announcementCategoryMatches("urgent", { category: "general" })).toBe(false);
  });

  it("clamps pages and returns the requested slice", () => {
    const result = paginateRecords([1, 2, 3, 4, 5], 4, 2);
    expect(result.pageCount).toBe(3);
    expect(result.page).toBe(3);
    expect(result.records).toEqual([5]);
  });
});

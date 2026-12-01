import { describe, expect, it } from "vitest";
import { buildSchoolPalette, type SchoolBrandScheme } from "./schoolPalette";

describe("school palette generator", () => {
  it("provides stable semantic roles for every supported relationship", () => {
    const schemes: SchoolBrandScheme[] = ["monochromatic", "analogous", "complementary", "triadic", "polyadic"];
    for (const scheme of schemes) {
      const palette = buildSchoolPalette(scheme, "#155E75", "#E09F3E");
      expect(palette.primary).toBe("#155e75");
      expect(palette.accent).toBe("#e09f3e");
      expect(palette.text).toMatch(/^#/);
      expect(palette.success).toMatch(/^#/);
      expect(palette.warning).toMatch(/^#/);
      expect(palette.danger).toMatch(/^#/);
      expect(palette.chart).toHaveLength(5);
    }
  });

  it("falls back safely for invalid custom colors", () => {
    const palette = buildSchoolPalette("analogous", "not-a-color", "#fff");
    expect(palette.primary).toBe("#155e75");
    expect(palette.accent).toBe("#e09f3e");
  });
});

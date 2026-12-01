export type SchoolBrandScheme = "monochromatic" | "analogous" | "complementary" | "triadic" | "polyadic";

export type SchoolPalette = {
  primary: string;
  accent: string;
  surface: string;
  surfaceMuted: string;
  text: string;
  textMuted: string;
  success: string;
  warning: string;
  danger: string;
  chart: string[];
};

const fallback: SchoolPalette = {
  primary: "#155e75",
  accent: "#e09f3e",
  surface: "#f8fafc",
  surfaceMuted: "#e2e8f0",
  text: "#0f172a",
  textMuted: "#475569",
  success: "#15803d",
  warning: "#b45309",
  danger: "#b91c1c",
  chart: ["#155e75", "#e09f3e", "#0f766e", "#7c3aed", "#be123c"],
};

function normalizeHex(value: string | undefined, fallbackValue: string) {
  return /^#[0-9a-f]{6}$/i.test(value ?? "") ? value!.toLowerCase() : fallbackValue;
}

export function buildSchoolPalette(scheme: SchoolBrandScheme, primaryColor?: string, accentColor?: string): SchoolPalette {
  const primary = normalizeHex(primaryColor, fallback.primary);
  const accent = normalizeHex(accentColor, fallback.accent);
  const chartsByScheme: Record<SchoolBrandScheme, string[]> = {
    monochromatic: [primary, "#0e7490", "#67e8f9", "#bae6fd", "#e0f2fe"],
    analogous: [primary, accent, "#0f766e", "#65a30d", "#ca8a04"],
    complementary: [primary, accent, "#0f766e", "#c2410c", "#475569"],
    triadic: [primary, accent, "#7c3aed", "#0f766e", "#be123c"],
    polyadic: [primary, accent, "#7c3aed", "#0f766e", "#be123c"],
  };
  return { ...fallback, primary, accent, chart: chartsByScheme[scheme] ?? chartsByScheme.analogous };
}

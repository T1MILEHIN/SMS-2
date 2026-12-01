import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const files = {
  router: readFileSync(resolve(root, "server/routers/portal.ts"), "utf8"),
  layout: readFileSync(resolve(root, "client/src/components/PortalDashboardLayout.tsx"), "utf8"),
  dashboard: readFileSync(resolve(root, "client/src/pages/PortalDashboard.tsx"), "utf8"),
  css: readFileSync(resolve(root, "client/src/index.css"), "utf8"),
};
const checks = [
  ["MySQL brand update mutation", files.router.includes("updateSchoolBrand")],
  ["Persisted logo rendering", files.layout.includes("school?.logoUrl")],
  ["Sidebar primary color binding", files.layout.includes("school?.primaryColor")],
  ["Sidebar accent color binding", files.layout.includes("school?.accentColor")],
  ["Dashboard hero primary color binding", files.dashboard.includes("school?.primaryColor")],
  ["Saved scheme CSS variants", ["brand-triadic", "brand-analogous", "brand-complementary", "brand-polyadic", "brand-monochromatic"].every(value => files.css.includes(value))],
];
const failures = checks.filter(([, passed]) => !passed).map(([label]) => label);
const report = ["# School Branding Audit", "", `- Status: **${failures.length ? "FAILED" : "PASSED"}**`, "", "| Binding | Status |", "|---|---|", ...checks.map(([label, passed]) => `| ${label} | ${passed ? "Passed" : "Failed"} |`), ""].join("\n");
writeFileSync(resolve(root, "BRANDING_AUDIT.md"), report);
console.log(report);
if (failures.length) process.exit(1);

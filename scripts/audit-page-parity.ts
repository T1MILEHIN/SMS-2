import { allModuleItems } from "../client/src/lib/portalNavigation";
import { legacyPageRegistry, type PortalRole } from "../client/src/lib/pageRegistry";
import { writeFileSync } from "node:fs";
import { resolve } from "node:path";

const roles: PortalRole[] = ["super_admin", "admin", "teacher", "parent", "student", "staff"];
const nonLayoutPages = legacyPageRegistry.filter(page => !page.layoutOnly);
const legacyTemplates = legacyPageRegistry.filter(page => !page.template.startsWith("supplemental/"));
const supplementalPages = legacyPageRegistry.filter(page => page.template.startsWith("supplemental/"));
const failures: string[] = [];

for (const page of nonLayoutPages) {
  if (!page.id || !page.section || !page.recordType) failures.push(`${page.template}: incomplete registry definition`);
  const reachableRoles = page.roles.filter(role => new Set(allModuleItems(role).map(item => item.id)).has(page.section));
  if (!reachableRoles.length) failures.push(`${page.template}: no intended role can reach module ${page.section}`);
}

const report = [
  "# React Page-Parity Audit",
  "",
  `- Preserved legacy Django templates: **${legacyTemplates.length}**`,
  `- Supplemental React service pages: **${supplementalPages.length}**`,
  `- Interactive page routes required: **${nonLayoutPages.length}**`,
  "- Dynamic route pattern: `/portal/<module>/pages/<legacy-page-id>`",
  `- Audit status: **${failures.length ? "FAILED" : "PASSED"}**`,
  "",
  failures.length ? "## Failures\n\n" + failures.map(item => `- ${item}`).join("\n") : "All non-layout legacy pages have a registry entry, a dynamic React route, and an intended role’s reachable navigation module.",
  "",
  "## Layout templates",
  "",
  legacyPageRegistry.filter(page => page.layoutOnly).map(page => `- \`${page.template}\` is a shared layout represented by the React application shell rather than a standalone business page.`).join("\n"),
  "",
].join("\n");

writeFileSync(resolve(process.cwd(), "PAGE_PARITY_AUDIT.md"), report);
console.log(report);
if (failures.length) process.exit(1);

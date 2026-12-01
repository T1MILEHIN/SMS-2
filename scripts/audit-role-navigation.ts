import { allModuleItems } from "../client/src/lib/portalNavigation";
import { pagesForSection, type PortalRole } from "../client/src/lib/pageRegistry";

const expectations: Record<"teacher" | "parent" | "student", string[]> = {
  teacher: ["academics", "attendance", "results", "calendar", "operations", "communication", "work", "analytics", "intelligence", "hr"],
  parent: ["people", "work", "academics", "attendance", "results", "finance", "payments", "communication", "calendar", "engagement", "analytics", "intelligence"],
  student: ["work", "academics", "attendance", "results", "calendar", "finance", "payments", "communication", "analytics", "intelligence"],
};

const failures: string[] = [];
const summaries: string[] = [];
for (const [role, modules] of Object.entries(expectations) as [PortalRole, string[]][]) {
  const available = new Set(allModuleItems(role).map(item => item.id));
  for (const module of modules) {
    if (!available.has(module)) failures.push(`${role}: missing navigation module ${module}`);
    const pages = pagesForSection(module, role);
    summaries.push(`| ${role} | ${module} | ${pages.length} |`);
  }
}

const report = ["# Role Navigation Audit", "", `- Status: **${failures.length ? "FAILED" : "PASSED"}**`, "", "| Role | Grouped module | Preserved pages available |", "|---|---|---:|", ...summaries, "", failures.length ? failures.map(failure => `- ${failure}`).join("\n") : "All requested Teacher, Parent, and Student modules are explicitly present in their navigation, with role-filtered preserved pages.", ""].join("\n");
console.log(report);
if (failures.length) process.exit(1);

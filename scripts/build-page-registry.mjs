import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const templates = readFileSync(resolve(root, "legacy_template_inventory.txt"), "utf8")
  .split("\n")
  .map(line => line.trim())
  .filter(Boolean);

const roleOrder = ["super_admin", "admin", "teacher", "parent", "student", "staff"];

function readable(value) {
  return value
    .replace(/\.html$/i, "")
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, letter => letter.toUpperCase())
    .replace(/ Id\b/g, " ID")
    .replace(/ Qr\b/g, " QR");
}

function sectionFor(template) {
  const path = template.toLowerCase();
  if (/(finance|payment|receipt|fee|debt|bank|result-checker|pin)/.test(path)) return "finance";
  if (/(attendance|late-penalty|location)/.test(path)) return "attendance";
  if (/(grade|reportcard|report-card|exam|question|score|result|broadsheet)/.test(path)) return "results";
  if (/(timetable|routine|calendar|schedule|event)/.test(path)) return "calendar";
  if (/(analytics|synaptic|cognitive|resonance|potential|learning-insight|prediction|decay)/.test(path)) return "intelligence";
  if (/(payroll|salary|leave|compliance|staff)/.test(path)) return "hr";
  if (/(admission|application|enquir)/.test(path)) return "approvals";
  if (/(communicat|message|notice|notification|meeting|support|parent)/.test(path)) return "communication";
  if (/(inventory|supplier|purchase|transport|hostel|library|document|service-health|operations|location)/.test(path)) return "operations";
  if (/(teacher|lesson|assignment|subject|class|student|school|people|account|idcard)/.test(path)) return "academics";
  return "work";
}

function rolesFor(template) {
  const path = template.toLowerCase();
  if (path.includes("parent")) return ["parent", "super_admin", "admin"];
  if (path.includes("teacher")) return ["teacher", "super_admin", "admin"];
  if (path.includes("student")) return ["student", "teacher", "super_admin", "admin"];
  if (path.includes("administration/") || path.includes("admin")) return ["super_admin", "admin"];
  return roleOrder;
}

function typeFor(template) {
  const base = template.split("/").pop().replace(/\.html$/i, "");
  const direct = {
    "admin-timetable": "TimetableEntry",
    "admin-lesson-notes": "GeneratedLessonNote",
    "admin-result-checker": "ResultCheckerPin",
    "admin-fee-reminders": "FeeReminderRule",
    "admin-communication": "CommunicationMessage",
    "admin-hr-payroll": "PayrollRun",
    "admin-public-admissions": "PublicAdmissionSubmission",
    "admin-approvals": "SensitiveApproval",
    "admin-audit-log": "AuditEvent",
    "admin-brand-settings": "SchoolBrandSettings",
    "admin-service-health": "ServiceHealthCheck",
    "admin-notification-rules": "NotificationRule",
  };
  return direct[base] ?? readable(base).replace(/\s+/g, "");
}

const entries = templates.map((template, index) => {
  const basename = template.split("/").pop().replace(/\.html$/i, "");
  const id = `legacy-${template.replace(/\.html$/i, "").replace(/[^a-zA-Z0-9]+/g, "-").replace(/(^-|-$)/g, "").toLowerCase()}`;
  const section = sectionFor(template);
  return {
    id,
    template,
    section,
    title: readable(basename),
    recordType: typeFor(template),
    roles: rolesFor(template),
    layoutOnly: ["base", "role-page"].includes(basename),
    summary: `Migrated from ${template}; this React route retains the page’s school workflow and stores actions through the Node portal service.`,
    order: index + 1,
  };
});

const supplementalPages = [
  ["parent-children", "people", "My Children", "ChildProfile", ["parent", "admin", "super_admin"]],
  ["parent-meetings", "engagement", "Meeting Requests", "ParentMeetingRequest", ["parent", "teacher", "admin", "super_admin"]],
  ["parent-notifications", "engagement", "Ward Notifications", "ParentPortalNotification", ["parent", "admin", "super_admin"]],
  ["parent-services", "engagement", "Family Services", "ParentEngagementEvent", ["parent", "admin", "super_admin"]],
  ["parent-progress", "analytics", "Child Progress", "ParentProgressInsight", ["parent", "admin", "super_admin"]],
  ["parent-pin-purchase", "payments", "Result Checker PIN Purchase", "ResultCheckerPurchase", ["parent", "admin", "super_admin"]],
  ["parent-fee-statement", "payments", "Fee Statement", "Invoice", ["parent", "admin", "super_admin"]],
  ["student-study-plan", "work", "My Study Plan", "StudentStudyPlan", ["student", "teacher", "admin", "super_admin"]],
  ["student-portfolio", "work", "Learning Portfolio", "StudentPortfolioItem", ["student", "teacher", "admin", "super_admin"]],
  ["student-revision-packs", "work", "Revision Packs", "RevisionPack", ["student", "teacher", "admin", "super_admin"]],
  ["student-learning-materials", "work", "Learning Materials", "ClassMediaAsset", ["student", "teacher", "parent", "admin", "super_admin"]],
  ["student-task-centre", "work", "Task Centre", "StudentTaskLink", ["student", "teacher", "admin", "super_admin"]],
  ["student-notifications", "engagement", "My Notifications", "ParentPortalNotification", ["student", "admin", "super_admin"]],
  ["student-fee-history", "payments", "My Fee History", "StudentFeeStatement", ["student", "parent", "admin", "super_admin"]],
  ["student-messages", "communication", "School Messages", "StudentCommunication", ["student", "teacher", "admin", "super_admin"]],
  ["student-progress", "analytics", "My Learning Progress", "StudentProgressInsight", ["student", "teacher", "parent", "admin", "super_admin"]],
  ["teacher-gradebook", "results", "Gradebook", "GradebookBatch", ["teacher", "admin", "super_admin"]],
  ["teacher-workload", "analytics", "Teaching Workload", "TeacherWorkload", ["teacher", "admin", "super_admin"]],
  ["teacher-media", "operations", "Media Library", "ClassMediaAsset", ["teacher", "admin", "super_admin"]],
  ["teacher-revision", "work", "Revision Pack Builder", "RevisionPack", ["teacher", "admin", "super_admin"]],
  ["admin-permission-profiles", "people", "Permission Profiles", "AdminPermissionProfile", ["admin", "super_admin"]],
  ["admin-decision-analytics", "analytics", "Decision Analytics", "DecisionAnalytics", ["admin", "super_admin"]],
  ["admin-health", "operations", "Service Health", "ServiceHealthCheck", ["admin", "super_admin"]],
].map(([id, section, title, recordType, roles], offset) => ({
  id: `supplemental-${id}`,
  template: `supplemental/${id}.tsx`,
  section,
  title,
  recordType,
  roles,
  layoutOnly: false,
  summary: `Dedicated ${title} workspace added to the React and Node school portal.`,
  order: templates.length + offset + 1,
}));

entries.push(...supplementalPages);

const source = `// Generated from legacy_template_inventory.txt. Do not manually remove entries.\nexport type PortalRole = ${roleOrder.map(role => `"${role}"`).join(" | ")};\n\nexport type LegacyPage = { id: string; template: string; section: string; title: string; recordType: string; roles: PortalRole[]; layoutOnly: boolean; summary: string; order: number };\n\nexport const legacyPageRegistry: LegacyPage[] = ${JSON.stringify(entries, null, 2)} as LegacyPage[];\n\nexport function pagesForSection(section: string, role: PortalRole) {\n  return legacyPageRegistry.filter(page => !page.layoutOnly && page.section === section && page.roles.includes(role));\n}\n\nexport function legacyPageById(id: string) {\n  return legacyPageRegistry.find(page => page.id === id);\n}\n\nexport const pageRegistryStats = { totalTemplates: ${entries.length}, interactivePages: legacyPageRegistry.filter(page => !page.layoutOnly).length };\n`;
writeFileSync(resolve(root, "client", "src", "lib", "pageRegistry.ts"), source);
console.log(`Generated ${entries.length} legacy page definitions.`);

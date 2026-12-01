import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const models = readFileSync(resolve(root, "legacy_model_inventory.txt"), "utf8").trim().split("\n").map(line => {
  const [, source, name] = line.match(/^(.+?):\d+\s+(.+)$/) || [];
  return { source, name };
});

function moduleFor(name) {
  const value = name.toLowerCase();
  if (/(payment|receipt|debt|fee|resultchecker|salary|payroll)/.test(value)) return "finance";
  if (/(attendance|penalty|location)/.test(value)) return "attendance";
  if (/(exam|question|grade|report|answer|submissionreview)/.test(value)) return "results";
  if (/(media|document|lesson|article|carousel|revision|task)/.test(value)) return "work";
  if (/(notification|communication|parent|meeting|delegate|engagement)/.test(value)) return "communication";
  if (/(analytics|interaction|cognitive|potential|resonance|decay)/.test(value)) return "intelligence";
  if (/(inventory|supplier|purchase|stock|transport|route|hostel|library|servicehealth)/.test(value)) return "operations";
  if (/(admission|approval|audit|compliance|incident|safeguarding|alert|export|permission|owner)/.test(value)) return "approvals";
  if (/(timetable|calendar|event|day|term|academic)/.test(value)) return "calendar";
  if (/(teacher|student|school|subject|class|profile|department)/.test(value)) return "academics";
  return "operations";
}

function storageFor(name) {
  return /(document|media|image|article|carousel|idcard)/i.test(name) ? "portal_files + portal_records" : "portal_records";
}

const rows = models.map(model => `| \`${model.name}\` | \`${model.source}\` | \`${moduleFor(model.name)}\` | \`portal_records.record_type = "${model.name}"\` | School-scoped integer record ID; legacy identifiers retained only as payload references when needed | ${storageFor(model.name)} |`).join("\n");
const markdown = `# Legacy Django Model Contract Map\n\nThis mapping preserves all **${models.length} legacy model names** without renaming the Django source. The Node/MySQL portal uses a durable school-scoped record contract: the legacy model name is saved exactly in \`portal_records.record_type\`, data fields are saved in \`payload\`, and source/related user identifiers are represented by relational MySQL keys. The original Django archive remains untouched.\n\n| Legacy model name | Source | Node module | MySQL identity contract | Identifier strategy | Storage contract |\n|---|---|---|---|---|---|\n${rows}\n\n## First-class relational tables\n\nThe Node portal uses dedicated MySQL tables for school identities and critical relations: \`portal_schools\`, \`portal_users\`, \`school_memberships\`, \`portal_sessions\`, \`portal_events\`, \`portal_records\`, \`portal_files\`, and \`portal_settings\`. This keeps schools, users, roles, sessions, audit events, file references, and settings relational while preserving every legacy business model name as an exact record type.\n`;
writeFileSync(resolve(root, "MODEL_CONTRACT_MAP.md"), markdown);
console.log(`Mapped ${models.length} legacy model names.`);

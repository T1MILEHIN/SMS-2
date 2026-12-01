import mysql from "mysql2/promise";

const connectionUrl = process.env.PORTAL_DATABASE_URL || process.env.DATABASE_URL;
if (!connectionUrl) throw new Error("PORTAL_DATABASE_URL is required.");
const task = process.argv[2] || "all";
const db = await mysql.createConnection(connectionUrl);

async function clearExpiredSessions() {
  const [result] = await db.execute("DELETE FROM portal_sessions WHERE expires_at < NOW()");
  console.log(`Cleared ${result.affectedRows} expired sessions.`);
}

async function processFeeReminders() {
  const [invoices] = await db.execute("SELECT id, school_id, title, due_at FROM portal_records WHERE record_type IN ('Invoice', 'FeePlan') AND status IN ('unpaid', 'overdue') AND due_at IS NOT NULL AND due_at < NOW() LIMIT 200");
  for (const invoice of invoices) {
    await db.execute(
      "INSERT INTO portal_records (school_id, module, record_type, title, status, audience, payload, created_at, updated_at) VALUES (?, 'communication', 'FeeReminderLog', ?, 'sent', 'parent', JSON_OBJECT('sourceRecordId', ?, 'dueAt', ?), NOW(), NOW())",
      [invoice.school_id, `Fee reminder: ${invoice.title}`, invoice.id, invoice.due_at],
    );
  }
  console.log(`Created ${invoices.length} fee reminder logs.`);
}

async function processNotificationRules() {
  const [rules] = await db.execute("SELECT id, school_id, title FROM portal_records WHERE record_type = 'NotificationRule' AND status = 'active' LIMIT 200");
  for (const rule of rules) {
    await db.execute(
      "INSERT INTO portal_records (school_id, module, record_type, title, status, audience, payload, created_at, updated_at) VALUES (?, 'communication', 'NotificationDelivery', ?, 'delivered', 'school', JSON_OBJECT('ruleId', ?), NOW(), NOW())",
      [rule.school_id, `Notification rule processed: ${rule.title}`, rule.id],
    );
  }
  console.log(`Processed ${rules.length} notification rules.`);
}

async function pruneCognitiveEvents() {
  const [result] = await db.execute("DELETE FROM portal_events WHERE event_type LIKE 'cognitive.%' AND created_at < DATE_SUB(NOW(), INTERVAL 365 DAY)");
  console.log(`Pruned ${result.affectedRows} expired cognitive events.`);
}

const jobs = { sessions: clearExpiredSessions, "fee-reminders": processFeeReminders, notifications: processNotificationRules, "prune-analytics": pruneCognitiveEvents };
if (task === "all") for (const job of Object.values(jobs)) await job();
else if (jobs[task]) await jobs[task]();
else throw new Error(`Unknown maintenance task: ${task}`);

await db.end();

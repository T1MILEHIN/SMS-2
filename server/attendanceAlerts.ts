import { and, eq, inArray } from "drizzle-orm";
import { parentStudentLinks, portalEvents, portalRecords, portalSettings, portalUsers, schools } from "../drizzle/schema";
import { db } from "./db";

type AttendanceWindow = { timeZone?: string; attendanceStart?: string; followUpAfterMinutes?: number };
type JsonMap = Record<string, unknown>;

function localDateAndMinutes(timeZone: string, now: Date) {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(now);
  const values = Object.fromEntries(parts.map(part => [part.type, part.value]));
  return { date: `${values.year}-${values.month}-${values.day}`, minutes: Number(values.hour) * 60 + Number(values.minute) };
}

function getPayload(value: unknown): JsonMap {
  return typeof value === "object" && value !== null ? value as JsonMap : {};
}

export async function runUnmarkedAttendanceAlerts(schoolId: number, now = new Date()) {
  const setting = (await db.select().from(portalSettings).where(and(eq(portalSettings.schoolId, schoolId), eq(portalSettings.key, "student_attendance_window"))).limit(1))[0];
  const window = getPayload(setting?.value) as AttendanceWindow;
  const timeZone = String(window.timeZone || "Africa/Lagos");
  const attendanceStart = String(window.attendanceStart || "08:00");
  const followUpAfterMinutes = Number(window.followUpAfterMinutes ?? 60);
  const startMinutes = Number(attendanceStart.slice(0, 2)) * 60 + Number(attendanceStart.slice(3, 5));
  const local = localDateAndMinutes(timeZone, now);
  if (local.minutes < startMinutes + followUpAfterMinutes) return { schoolId, date: local.date, skipped: "student attendance follow-up threshold not reached", alertsCreated: 0 };

  const [students, attendance, parents, links, assignments, admins] = await Promise.all([
    db.select({ id: portalRecords.id, studentId: portalRecords.relatedUserId, title: portalRecords.title, payload: portalRecords.payload }).from(portalRecords).where(and(eq(portalRecords.schoolId, schoolId), eq(portalRecords.recordType, "Student"))).limit(2000),
    db.select({ title: portalRecords.title, dueAt: portalRecords.dueAt, payload: portalRecords.payload }).from(portalRecords).where(and(eq(portalRecords.schoolId, schoolId), eq(portalRecords.recordType, "StudentAttendance"))).limit(5000),
    db.select({ id: portalUsers.id, name: portalUsers.name, phone: portalUsers.phone, email: portalUsers.email }).from(portalUsers).where(and(eq(portalUsers.schoolId, schoolId), eq(portalUsers.role, "parent"), eq(portalUsers.active, 1))).limit(2000),
    db.select({ parentUserId: parentStudentLinks.parentUserId, studentUserId: parentStudentLinks.studentUserId }).from(parentStudentLinks).where(and(eq(parentStudentLinks.schoolId, schoolId), eq(parentStudentLinks.active, 1))).limit(5000),
    db.select({ relatedUserId: portalRecords.relatedUserId, payload: portalRecords.payload }).from(portalRecords).where(and(eq(portalRecords.schoolId, schoolId), eq(portalRecords.recordType, "ClassTeacherAssignment"), eq(portalRecords.status, "active"))).limit(500),
    db.select({ id: portalUsers.id, name: portalUsers.name }).from(portalUsers).where(and(eq(portalUsers.schoolId, schoolId), inArray(portalUsers.role, ["admin", "super_admin"]), eq(portalUsers.active, 1))).limit(500),
  ]);
  const existingAlerts = await db.select({ payload: portalRecords.payload }).from(portalRecords).where(and(eq(portalRecords.schoolId, schoolId), eq(portalRecords.recordType, "AttendanceRiskAlert"))).limit(5000);
  const existingKeys = new Set(existingAlerts.map(row => String(getPayload(row.payload).alertKey ?? "")));
  const attendanceToday = new Set(attendance.filter(row => { const date = row.dueAt ? new Date(row.dueAt).toISOString().slice(0, 10) : String(getPayload(row.payload).date ?? ""); return date === local.date; }).map(row => String(getPayload(row.payload).studentId ?? getPayload(row.payload).studentUserId ?? row.title).toLowerCase()));
  const parentMap = new Map(parents.map(parent => [parent.id, parent]));
  const linksByStudent = new Map<number, number[]>();
  for (const link of links) linksByStudent.set(link.studentUserId, [...(linksByStudent.get(link.studentUserId) ?? []), link.parentUserId]);
  const teacherByClass = new Map<string, number>();
  for (const assignment of assignments) { const payload = getPayload(assignment.payload); const className = String(payload.className ?? "").trim().toLowerCase(); if (className && assignment.relatedUserId) teacherByClass.set(className, assignment.relatedUserId); }
  const recipients = admins.map(admin => ({ id: admin.id, name: admin.name, role: "admin" as const }));
  let alertsCreated = 0;
  for (const student of students) {
    const payload = getPayload(student.payload); const studentId = student.studentId ?? student.id; const className = String(payload.className ?? payload.class ?? "").trim(); if (!className) continue;
    const keys = [String(studentId).toLowerCase(), student.title.toLowerCase()]; if (keys.some(key => attendanceToday.has(key))) continue;
    const alertKey = `${schoolId}:${local.date}:${studentId}`; if (existingKeys.has(alertKey)) continue;
    const parentIds = linksByStudent.get(studentId) ?? []; const parent = parentIds.map(id => parentMap.get(id)).find(Boolean); const teacherId = teacherByClass.get(className.toLowerCase());
    const targetRecipients = [...recipients, ...(teacherId ? [{ id: teacherId, name: "Class teacher", role: "teacher" as const }] : [])];
    const parentName = parent?.name ?? "the child’s parent"; const parentPhone = parent?.phone ?? "not available";
    const message = `${student.title} has not been marked present for ${local.date}, more than one hour after attendance opened. Please contact ${parentName} via ${parentPhone}.`;
    for (const recipient of targetRecipients) { await db.insert(portalRecords).values({ schoolId, module: "communication", recordType: "AttendanceRiskAlert", title: `Attendance follow-up: ${student.title}`, status: "unread", audience: recipient.role, ownerUserId: recipient.id, relatedUserId: studentId, payload: { alertKey, date: local.date, studentId, studentName: student.title, className, parentId: parent?.id ?? null, parentName, parentPhone, parentEmail: parent?.email ?? null, instruction: "Reach out to the child’s parent by phone.", message } }); alertsCreated += 1; }
    await db.insert(portalEvents).values({ schoolId, actorUserId: null, eventType: "attendance.unmarked_alert_created", entityType: "Student", entityId: studentId, metadata: { alertKey, date: local.date, studentName: student.title, className, recipientCount: targetRecipients.length } }); existingKeys.add(alertKey);
  }
  return { schoolId, date: local.date, alertsCreated, studentsChecked: students.length };
}

export async function runUnmarkedAttendanceAlertsForAllSchools(now = new Date()) {
  const allSchools = await db.select({ id: schools.id }).from(schools).limit(5000);
  const results = []; for (const school of allSchools) results.push(await runUnmarkedAttendanceAlerts(school.id, now));
  return { schoolsChecked: results.length, alertsCreated: results.reduce((sum, result) => sum + result.alertsCreated, 0), results };
}

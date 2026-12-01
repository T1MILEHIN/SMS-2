import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { and, eq } from "drizzle-orm";
import { db } from "./db";
import { parentStudentLinks, portalEvents, portalFiles, portalRecords, portalSessions, portalSettings, portalUsers, schoolMemberships, schools } from "../drizzle/schema";
import { portalRouter } from "./routers/portal";
import { createPortalSession, hashPassword } from "./portalAuth";

const caller = portalRouter.createCaller({} as never);
const suffix = `test${Date.now().toString(36)}`;
let schoolId = 0;
let adminToken = "";
let teacherToken = "";
let staffToken = "";
let teacherId = 0;
let publishedMediaId = 0;

beforeAll(async () => {
  const [{ id: createdSchoolId }] = await db.insert(schools).values({ name: `Portal Test ${suffix}`, code: `portal-test-${suffix}` }).$returningId();
  schoolId = createdSchoolId;
  const [{ id: adminUserId }] = await db.insert(portalUsers).values({ username: `owner-${suffix}`, passwordHash: hashPassword("StrongPass!9"), name: "Portal Owner", role: "super_admin", schoolId }).$returningId();
  await db.insert(schoolMemberships).values({ schoolId, userId: adminUserId, role: "super_admin", permissionProfile: "owner" });
  adminToken = (await createPortalSession(adminUserId)).token;
  teacherId = (await caller.createUser({ token: adminToken, username: `teacher-${suffix}`, password: "StrongPass!9", name: "Teaching User", role: "teacher" })).id;
  await caller.createUser({ token: adminToken, username: `staff-${suffix}`, password: "StrongPass!9", name: "Support User", role: "staff" });
  const login = await caller.login({ username: `teacher-${suffix}`, password: "StrongPass!9" });
  teacherToken = login.token;
  staffToken = (await caller.login({ username: `staff-${suffix}`, password: "StrongPass!9" })).token;
});

afterAll(async () => {
  if (!schoolId) return;
  const ownedUsers = await db.select({ id: portalUsers.id }).from(portalUsers).where(eq(portalUsers.schoolId, schoolId));
  const ids = ownedUsers.map(user => user.id);
  for (const userId of ids) {
    await db.delete(portalSessions).where(eq(portalSessions.userId, userId));
    await db.delete(schoolMemberships).where(eq(schoolMemberships.userId, userId));
    await db.delete(parentStudentLinks).where(eq(parentStudentLinks.parentUserId, userId));
    await db.delete(parentStudentLinks).where(eq(parentStudentLinks.studentUserId, userId));
  }
  await db.delete(portalFiles).where(eq(portalFiles.schoolId, schoolId));
  await db.delete(portalEvents).where(eq(portalEvents.schoolId, schoolId));
  await db.delete(portalRecords).where(eq(portalRecords.schoolId, schoolId));
  await db.delete(portalSettings).where(eq(portalSettings.schoolId, schoolId));
  await db.delete(portalUsers).where(eq(portalUsers.schoolId, schoolId));
  await db.delete(schools).where(eq(schools.id, schoolId));
});

describe("portal MySQL workflows", () => {
  it("creates a fresh school workspace and returns the super-admin identity", async () => {
    const session = await caller.me({ token: adminToken });
    expect(session.user.role).toBe("super_admin");
    expect(session.school?.id).toBe(schoolId);
  });

  it("allows a teacher to persist academic work but blocks finance writes", async () => {
    const record = await caller.createRecord({ token: teacherToken, module: "academics", recordType: "GeneratedLessonNote", title: "Primary Science lesson", status: "draft", audience: "class", payload: { class: "Primary 5" } });
    expect(record.recordType).toBe("GeneratedLessonNote");
    await expect(caller.createRecord({ token: teacherToken, module: "finance", recordType: "Invoice", title: "Blocked fee", status: "draft", audience: "school", payload: {} })).rejects.toMatchObject({ code: "FORBIDDEN" });
  });

  it("allows only administrators to correct and mark lesson notes in the analyzer", async () => {
    const note = await caller.createRecord({ token: teacherToken, module: "academics", recordType: "GeneratedLessonNote", title: "Draft lesson note", status: "draft", audience: "student", payload: { class: "Primary 5" } });
    await expect(caller.updateAcademicContent({ token: teacherToken, recordId: note.id, correctedContent: "Corrected lesson note" })).rejects.toMatchObject({ code: "FORBIDDEN" });
    await expect(caller.updateAcademicContent({ token: adminToken, recordId: note.id, correctedContent: "Corrected lesson note", adminMark: "Add a practical example" })).resolves.toEqual({ ok: true });
    const updated = (await db.select().from(portalRecords).where(and(eq(portalRecords.id, note.id), eq(portalRecords.schoolId, schoolId))).limit(1))[0];
    expect(updated.title).toBe("Corrected lesson note");
    expect(updated.payload).toMatchObject({ correctedContent: "Corrected lesson note", adminMark: "Add a practical example" });
  });

  it("keeps unavailable finance workspaces and dashboard aggregates out of teacher reads", async () => {
    await caller.createRecord({ token: adminToken, module: "finance", recordType: "Invoice", title: "Internal fee record", status: "unpaid", audience: "school", payload: {} });
    await expect(caller.listRecords({ token: teacherToken, module: "finance" })).rejects.toMatchObject({ code: "FORBIDDEN" });
    const teacherDashboard = await caller.dashboard({ token: teacherToken });
    expect(teacherDashboard.metrics.invoices).toBe(0);
    expect(teacherDashboard.charts.activitySeries.flatMap(point => point.activity)).toHaveLength(7);
  });

  it("keeps finance records out of staff reads while allowing administrators to review them", async () => {
    await expect(caller.listRecords({ token: staffToken, module: "finance" })).rejects.toMatchObject({ code: "FORBIDDEN" });
    const financeRecords = await caller.listRecords({ token: adminToken, module: "finance", recordType: "Invoice" });
    expect(financeRecords.some(record => record.title === "Internal fee record")).toBe(true);
  });

  it("allows only the super administrator to delegate an administrator with a permission profile", async () => {
    const delegated = await caller.createUser({ token: adminToken, username: `academic-admin-${suffix}`, password: "StrongPass!9", name: "Academic Delegate", role: "admin", permissionProfile: "academic_admin" });
    const delegatedAdmins = await caller.listDelegatedAdmins({ token: adminToken });
    expect(delegatedAdmins.some(admin => admin.id === delegated.id && admin.permissionProfile === "academic_admin")).toBe(true);
    const delegatedToken = (await caller.login({ username: `academic-admin-${suffix}`, password: "StrongPass!9" })).token;
    await expect(caller.createUser({ token: delegatedToken, username: `blocked-admin-${suffix}`, password: "StrongPass!9", name: "Blocked Delegate", role: "admin", permissionProfile: "finance_admin" })).rejects.toMatchObject({ code: "FORBIDDEN" });
  });

  it("records a pending approval and allows an administrator to approve it", async () => {
    const approval = await caller.createRecord({ token: adminToken, module: "approvals", recordType: "SensitiveApproval", title: "Approve timetable update", status: "pending", audience: "school", payload: {} });
    await expect(caller.updateRecordStatus({ token: adminToken, recordId: approval.id, status: "approved", reviewNote: "Checked" })).resolves.toEqual({ ok: true });
    const updated = (await db.select().from(portalRecords).where(and(eq(portalRecords.id, approval.id), eq(portalRecords.schoolId, schoolId))).limit(1))[0];
    expect(updated.status).toBe("approved");
  });

  it("applies school branding within the isolated school workspace", async () => {
    const brand = await caller.updateSchoolBrand({ token: adminToken, brandScheme: "triadic", primaryColor: "#163d7a", accentColor: "#e8a83d", logoUrl: "https://example.test/logo.png" });
    expect(brand.brandScheme).toBe("triadic");
    expect(brand.primaryColor).toBe("#163d7a");
  });

  it("allows a school administrator to save dashboard-wide brand settings", async () => {
    await caller.createUser({ token: adminToken, username: `brand-admin-${suffix}`, password: "StrongPass!9", name: "Brand Administrator", role: "admin", permissionProfile: "school_admin" });
    const administratorToken = (await caller.login({ username: `brand-admin-${suffix}`, password: "StrongPass!9" })).token;
    const brand = await caller.updateSchoolBrand({ token: administratorToken, brandScheme: "analogous", primaryColor: "#155e75", accentColor: "#e09f3e", logoUrl: "https://example.test/brand-admin-logo.png" });
    expect(brand.brandScheme).toBe("analogous");
    expect(brand.primaryColor).toBe("#155e75");
    expect(brand.accentColor).toBe("#e09f3e");
    const runtimeBrand = await caller.me({ token: administratorToken });
    expect(runtimeBrand.school).toMatchObject({ brandScheme: "analogous", primaryColor: "#155e75", accentColor: "#e09f3e", logoUrl: "https://example.test/brand-admin-logo.png" });
  });

  it("applies the Admin-selected one-CA-or-two-CA structure to report-card records", async () => {
    await expect(caller.updateAcademicSettings({ token: adminToken, caCount: 2 })).resolves.toEqual({ caCount: 2 });
    await expect(caller.getAcademicSettings({ token: adminToken })).resolves.toEqual({ caCount: 2 });
    const twoCaReport = await caller.publishReportCard({ token: teacherToken, studentName: "Learner One", term: "First Term", academicYear: "2026/2027", overallGrade: "A", teacherComment: "Strong progress" });
    const twoCaRecord = (await db.select().from(portalRecords).where(eq(portalRecords.id, twoCaReport.id)).limit(1))[0];
    expect((twoCaRecord.payload as { caCount?: number }).caCount).toBe(2);
    await caller.updateAcademicSettings({ token: adminToken, caCount: 1 });
    const oneCaReport = await caller.publishReportCard({ token: teacherToken, studentName: "Learner One", term: "Second Term", academicYear: "2026/2027", overallGrade: "A" });
    const oneCaRecord = (await db.select().from(portalRecords).where(eq(portalRecords.id, oneCaReport.id)).limit(1))[0];
    expect((oneCaRecord.payload as { caCount?: number }).caCount).toBe(1);
    const savedSetting = (await db.select().from(portalSettings).where(and(eq(portalSettings.schoolId, schoolId), eq(portalSettings.key, "assessment_structure"))).limit(1))[0];
    expect((savedSetting.value as { caCount?: number }).caCount).toBe(1);
    const calculated = await caller.createRecord({ token: adminToken, module: "results", recordType: "ReportCardComment", title: "Calculated report card", status: "approved", audience: "parent", payload: { ca1: 18, ca2: 17, exam: 60 } });
    const oneCaView = (await caller.listRecords({ token: adminToken, module: "results", recordType: "Reportcard" })).find(record => record.id === calculated.id);
    expect(oneCaView?.payload).toMatchObject({ reportCardView: { caCount: 1, components: { ca1: 18 }, continuousAssessmentTotal: 18, total: 78 } });
    await caller.updateAcademicSettings({ token: adminToken, caCount: 2 });
    const twoCaView = (await caller.listRecords({ token: adminToken, module: "results", recordType: "Reportcard" })).find(record => record.id === calculated.id);
    expect(twoCaView?.payload).toMatchObject({ reportCardView: { caCount: 2, components: { ca1: 18, ca2: 17 }, continuousAssessmentTotal: 35, total: 95 } });
  });

  it("requires Admin approval and publishing before students can see exam questions", async () => {
    const student = await caller.createUser({ token: adminToken, username: `exam-student-${suffix}`, password: "StrongPass!9", name: "Exam Student", role: "student" });
    const studentToken = (await caller.login({ username: `exam-student-${suffix}`, password: "StrongPass!9" })).token;
    const question = await caller.createRecord({ token: teacherToken, module: "results", recordType: "ExamQuestion", title: "Photosynthesis question", status: "draft", audience: "student", payload: { marks: 5 } });
    expect(question.status).toBe("pending");
    expect((await caller.listRecords({ token: studentToken, module: "results", recordType: "ExamQuestion" })).some(record => record.id === question.id)).toBe(false);
    await expect(caller.updateRecordStatus({ token: teacherToken, recordId: question.id, status: "approved" })).rejects.toMatchObject({ code: "FORBIDDEN" });
    await caller.updateRecordStatus({ token: adminToken, recordId: question.id, status: "rejected", reviewNote: "Clarify the marking guide" });
    const returnedQuestion = (await db.select().from(portalRecords).where(eq(portalRecords.id, question.id)).limit(1))[0];
    expect(returnedQuestion.status).toBe("rejected");
    await caller.updateAcademicContent({ token: adminToken, recordId: question.id, correctedContent: "Corrected photosynthesis question", adminMark: "Use a measurable command word" });
    await caller.updateRecordStatus({ token: adminToken, recordId: question.id, status: "approved", reviewNote: "Vetted after correction" });
    expect((await caller.listRecords({ token: studentToken, module: "results", recordType: "ExamQuestion" })).some(record => record.id === question.id)).toBe(false);
    await expect(caller.publishAcademicContent({ token: adminToken, recordId: question.id })).resolves.toMatchObject({ status: "published" });
    expect((await caller.listRecords({ token: studentToken, module: "results", recordType: "ExamQuestion" })).some(record => record.id === question.id)).toBe(true);
    const adminQuestion = await caller.createRecord({ token: teacherToken, module: "results", recordType: "AdminExamQuestions", title: "Admin exam question", status: "draft", audience: "student", payload: { marks: 10 } });
    await caller.updateAcademicContent({ token: adminToken, recordId: adminQuestion.id, correctedContent: "Corrected admin exam question", adminMark: "Use a clear rubric" });
    await caller.updateRecordStatus({ token: adminToken, recordId: adminQuestion.id, status: "approved", reviewNote: "Vetted" });
    await expect(caller.publishAcademicContent({ token: adminToken, recordId: adminQuestion.id })).resolves.toMatchObject({ status: "published" });
    const additionalTypes = ["GeneratedLessonNote", "Assignment", "ContinuousAssessment", "MidTermTest", "Exam"] as const;
    for (const recordType of additionalTypes) {
      const submission = await caller.createRecord({ token: teacherToken, module: recordType === "GeneratedLessonNote" ? "academics" : "results", recordType, title: `${recordType} lifecycle`, status: "draft", audience: "student", payload: {} });
      expect(submission.status).toBe("pending");
      await caller.updateRecordStatus({ token: adminToken, recordId: submission.id, status: "approved", reviewNote: "Vetted by Admin" });
      await expect(caller.publishAcademicContent({ token: adminToken, recordId: submission.id })).resolves.toMatchObject({ status: "published" });
      if (recordType === "ContinuousAssessment") {
        const published = (await db.select().from(portalRecords).where(eq(portalRecords.id, submission.id)).limit(1))[0];
        expect(published.payload).toMatchObject({ caCount: 2, publishedAssessmentComponents: ["CA1", "CA2"] });
      }
    }
    expect(student.id).toBeGreaterThan(0);
  });

  it("runs concrete school operations across attendance, finance, media, alerts, payroll, health, and learning signals", async () => {
    await expect(caller.recordAttendance({ token: teacherToken, learnerName: "Learner One", attendanceDate: new Date(), status: "present", note: "On time" })).resolves.toHaveProperty("id");
    const invoice = await caller.createInvoice({ token: adminToken, studentName: "Learner One", description: "Term fee", amountKobo: 250000, dueAt: new Date() });
    await expect(caller.issueReceipt({ token: adminToken, invoiceId: invoice.id, amountKobo: 250000, channel: "bank" })).resolves.toHaveProperty("id");
    const invoiceAfterReceipt = (await db.select().from(portalRecords).where(eq(portalRecords.id, invoice.id)).limit(1))[0];
    expect(invoiceAfterReceipt.status).toBe("paid");
    const generatedPins = await caller.generateResultCheckerPins({ token: adminToken, count: 2, amountKobo: 5000 });
    expect(generatedPins.pins).toHaveLength(2);
    await expect(caller.verifyResultCheckerPin({ pin: generatedPins.pins[0] })).resolves.toMatchObject({ valid: true });
    await expect(caller.verifyResultCheckerPin({ pin: "00000000" })).resolves.toMatchObject({ valid: false });
    const media = await caller.publishClassMedia({ token: teacherToken, title: "Science revision", mediaKind: "video", url: "https://example.test/science.mp4", className: "Primary 5", published: true });
    publishedMediaId = media.id;
    await db.insert(portalFiles).values({ schoolId, recordId: publishedMediaId, uploadedByUserId: teacherId, fileName: "science-revision.pdf", mimeType: "application/pdf", storageKey: `test/${suffix}/science-revision.pdf`, url: "https://example.test/science-revision.pdf", sizeBytes: 1024 });
    await expect(caller.createNotificationRule({ token: adminToken, title: "Fee reminder", trigger: "invoice_overdue", message: "Please review your fee statement." })).resolves.toHaveProperty("id");
    await expect(caller.createPayrollRun({ token: adminToken, periodLabel: "January 2027", totalKobo: 1000000 })).resolves.toHaveProperty("id");
    await expect(caller.runServiceHealthCheck({ token: adminToken })).resolves.toMatchObject({ healthy: true });
    await expect(caller.processLearningSignals({ token: teacherToken, studentName: "Learner One", interactionCount: 1, attendanceRate: 65 })).resolves.toMatchObject({ decayRisk: "high" });
    await expect(caller.sendFamilyNotification({ token: adminToken, parentUserId: 999999, subject: "Urgent notice", body: "Please review.", loud: true })).rejects.toBeDefined();
    await expect(caller.reconcileInvoice({ token: adminToken, invoiceId: invoice.id, amountKobo: 250000, paymentReference: `BANK-${suffix}`, matched: true })).resolves.toMatchObject({ status: "paid" });
    await expect(caller.createLeaveRequest({ token: staffToken, staffName: "Support User", startDate: new Date(), endDate: new Date(), reason: "Family leave" })).resolves.toMatchObject({ status: "pending" });
    await expect(caller.createSafeguardingIncident({ token: staffToken, learnerName: "Learner One", category: "Welfare check", details: "Follow-up required", severity: "medium" })).resolves.toMatchObject({ status: "open" });
    await expect(caller.createComplianceCase({ token: staffToken, subject: "Safeguarding follow-up", caseType: "safeguarding", details: "Review welfare action plan", severity: "high" })).resolves.toMatchObject({ status: "open" });
    await expect(caller.createComplianceCase({ token: adminToken, subject: "Annual policy review", caseType: "compliance", details: "Policy evidence check", severity: "low" })).resolves.toMatchObject({ status: "open" });
    await caller.createRecord({ token: adminToken, module: "approvals", recordType: "PublicAdmissionSubmission", title: "Applicant One", status: "submitted", audience: "admin", payload: { parentName: "Parent One", phone: "+2348000000000", email: "parent@example.com" } });
    await expect(caller.exportAdmissionsCsv({ token: adminToken })).resolves.toMatchObject({ fileName: expect.stringContaining("admissions-"), csv: expect.stringContaining("Applicant One") });
    await expect(caller.exportSchoolCsv({ token: adminToken })).resolves.toMatchObject({ fileName: expect.stringContaining("school-export-"), csv: expect.stringContaining("Invoice"), count: expect.any(Number) });
    await expect(caller.exportSchoolCsv({ token: teacherToken })).rejects.toMatchObject({ code: "FORBIDDEN" });
    await expect(caller.processLatentPotential({ token: teacherToken, studentName: "Learner One", curiosityIndex: 90, synthesisRate: 84, resilienceScore: 86 })).resolves.toMatchObject({ category: "Systems Architect", score: 87 });
    await expect(caller.calculateTeacherStudentResonance({ token: teacherToken, teacherName: "Teaching User", studentName: "Learner One", teacherStyle: 80, studentProcessingSpeed: 75 })).resolves.toMatchObject({ resonanceScore: 95 });
  });

  it("enforces parent-student privacy: parents can only access linked ward records", async () => {
    const parentLogin = await caller.createUser({ token: adminToken, username: `parent-${suffix}`, password: "StrongPass!9", name: "Parent User", role: "parent" });
    const studentLogin = await caller.createUser({ token: adminToken, username: `student-${suffix}`, password: "StrongPass!9", name: "Student User", role: "student" });
    const parentToken = (await caller.login({ username: `parent-${suffix}`, password: "StrongPass!9" })).token;
    const studentToken = (await caller.login({ username: `student-${suffix}`, password: "StrongPass!9" })).token;
    const emptyFamily = await caller.listFamilyRecords({ token: parentToken });
    expect(emptyFamily).toHaveLength(0);
    await caller.linkParentStudent({ token: adminToken, parentUserId: parentLogin.id, studentUserId: studentLogin.id, relationship: "mother" });
    await caller.createRecord({ token: teacherToken, module: "attendance", recordType: "StudentAttendance", title: "Student User", status: "present", audience: "class", relatedUserId: studentLogin.id, payload: {} });
    await caller.createRecord({ token: teacherToken, module: "results", recordType: "TeacherWorkingNote", title: "Confidential teacher note", status: "draft", audience: "teacher", relatedUserId: studentLogin.id, payload: {} });
    const familyRecords = await caller.listFamilyRecords({ token: parentToken });
    expect(familyRecords.length).toBeGreaterThan(0);
    expect(familyRecords.every(record => record.relatedUserId === studentLogin.id)).toBe(true);
    expect(familyRecords.some(record => record.title === "Confidential teacher note")).toBe(false);
    const studentRecords = await caller.listRecords({ token: studentToken, module: "results" });
    expect(studentRecords.some(record => record.title === "Confidential teacher note")).toBe(false);
    const [parentDashboard, studentDashboard, staffDashboard, teacherDashboard, adminDashboard] = await Promise.all([caller.dashboard({ token: parentToken }), caller.dashboard({ token: studentToken }), caller.dashboard({ token: staffToken }), caller.dashboard({ token: teacherToken }), caller.dashboard({ token: adminToken })]);
    expect(parentDashboard.charts.activitySeries.some(point => point.attendance > 0)).toBe(true);
    expect(studentDashboard.charts.activitySeries.some(point => point.attendance > 0)).toBe(true);
    expect(staffDashboard.metrics.invoices).toBe(0);
    expect(teacherDashboard.metrics.invoices).toBe(0);
    expect(adminDashboard.metrics.invoices).toBeGreaterThan(0);
    expect(adminDashboard.quickActions).toEqual(["approvals", "operations", "finance"]);
    expect(teacherDashboard.quickActions).toEqual(["attendance", "results", "work"]);
    expect(parentDashboard.quickActions).toEqual(["people", "results", "communication"]);
    expect(studentDashboard.quickActions).toEqual(["work", "academics", "attendance"]);
    expect(staffDashboard.quickActions).toEqual(["operations", "communication", "calendar"]);
    const roleSessions = await Promise.all([caller.me({ token: parentToken }), caller.me({ token: studentToken }), caller.me({ token: teacherToken }), caller.me({ token: staffToken }), caller.me({ token: adminToken })]);
    expect(roleSessions.every(session => session.school?.primaryColor === "#155e75" && session.school?.accentColor === "#e09f3e")).toBe(true);
    const [parentMedia, studentMedia, staffMedia] = await Promise.all([caller.listPublishedMedia({ token: parentToken }), caller.listPublishedMedia({ token: studentToken }), caller.listPublishedMedia({ token: staffToken })]);
    expect(parentMedia.some(media => media.title === "Science revision")).toBe(true);
    expect(studentMedia.some(media => media.title === "Science revision")).toBe(true);
    expect(staffMedia.some(media => media.title === "Science revision")).toBe(true);
    expect(parentMedia.find(media => media.id === publishedMediaId)?.files.some(file => file.fileName === "science-revision.pdf")).toBe(true);
  });

  it("supports operational planning enhancements with safe scopes and transparent thresholds", async () => {
    const approval = await caller.createRecord({ token: adminToken, module: "approvals", recordType: "GeneratedLessonNote", title: "Bulk review note", status: "pending", audience: "student", payload: {} });
    const bulk = await caller.bulkUpdateApprovalStatus({ token: adminToken, recordIds: [approval.id], status: "approved" });
    expect(bulk.updated).toBe(1);
    const conflicts = await caller.detectTimetableConflicts({ token: teacherToken, entries: [{ teacher: "Teaching User", className: "Primary 5", room: "Room 1", day: "Monday", period: "1" }, { teacher: "Teaching User", className: "Primary 6", room: "Room 2", day: "Monday", period: "1" }] });
    expect(conflicts.conflicts.some(conflict => conflict.type === "teacher")).toBe(true);
    await expect(caller.createFeeInstallmentPlan({ token: adminToken, studentName: "Learner One", invoiceTitle: "Term fee plan", totalKobo: 100000, installments: [{ dueDate: "2027-01-10", amountKobo: 60000 }, { dueDate: "2027-02-10", amountKobo: 40000 }] })).resolves.toMatchObject({ status: "active", remainingKobo: 100000 });
    await expect(caller.createFeeInstallmentPlan({ token: adminToken, studentName: "Learner One", invoiceTitle: "Invalid plan", totalKobo: 100000, installments: [{ dueDate: "2027-01-10", amountKobo: 1 }] })).rejects.toMatchObject({ code: "BAD_REQUEST" });
    await caller.recordAttendance({ token: teacherToken, learnerName: "Risk Learner", attendanceDate: new Date(), status: "absent", note: "Follow-up" });
    const risk = await caller.attendanceRiskSummary({ token: adminToken });
    expect(risk.threshold).toContain("20%");
    await caller.createRecord({ token: adminToken, module: "hr", recordType: "StaffDocument", title: "Support User certificate", status: "active", audience: "school", payload: { staffName: "Support User", documentType: "Certificate", expiresAt: new Date(Date.now() + 10 * 86400000).toISOString() } });
    const expiry = await caller.staffDocumentExpirySummary({ token: staffToken });
    expect(expiry.exceptions.some(item => item.staffName === "Support User" && item.status === "due_soon")).toBe(true);
    const report = await caller.managementReport({ token: adminToken, module: "hr", limit: 20 });
    expect(report.csv).toContain("StaffDocument");
    await expect(caller.managementReport({ token: teacherToken, module: "hr" })).rejects.toMatchObject({ code: "FORBIDDEN" });
  });
});

  it("updates authenticated contact details and persists a student quick-entry record", async () => {
    const updated = await caller.updateProfile({ token: adminToken, name: "Portal Owner Updated", email: "owner@example.com", phone: "+2348000000000" });
    expect(updated.name).toBe("Portal Owner Updated");
    expect(updated.phone).toBe("+2348000000000");
    const student = await caller.createRecord({ token: adminToken, module: "people", recordType: "Student", title: `Quick Student ${suffix}`, status: "active", audience: "school", payload: { username: `student-${suffix}`, className: "Primary 4", phone: "+2348111111111" } });
    expect(student.recordType).toBe("Student");
    expect(student.payload).toMatchObject({ className: "Primary 4" });
  });

  it("searches permitted records with bounded role filters", async () => {
    await caller.createRecord({ token: adminToken, module: "people", recordType: "Student", title: `Search Student ${suffix}`, status: "active", audience: "school", payload: { className: "Primary 4" } });
    const studentResults = await caller.globalSearch({ token: teacherToken, query: "Search Student", kind: "students", limit: 10 });
    expect(studentResults.results.some(result => result.title.includes("Search Student"))).toBe(true);
    const staffResults = await caller.globalSearch({ token: adminToken, query: "Support User", kind: "staff", limit: 10 });
    expect(staffResults.results.some(result => result.recordType === "StaffDocument")).toBe(true);
    expect(studentResults.results.length).toBeLessThanOrEqual(10);
  });


it("configures other student fees with notebook details and scopes active visibility", async () => {
  const student = await caller.createUser({ token: adminToken, username: `fee-student-${suffix}`, password: "StrongPass!9", name: "Fee Student", role: "student" });
  const studentToken = (await caller.login({ username: `fee-student-${suffix}`, password: "StrongPass!9" })).token;
  const notebook = await caller.saveOtherFee({ token: adminToken, feeType: "notebooks", name: "Higher Education Notebook", notebookType: "Higher Education", leaves: 60, pieces: 4, unitPriceKobo: 125000, description: "Four 60-leaf notebooks" });
  expect(notebook.payload).toMatchObject({ feeType: "notebooks", notebookType: "Higher Education", leaves: 60, pieces: 4, unitPriceKobo: 125000 });
  const custom = await caller.saveOtherFee({ token: adminToken, feeType: "custom", name: "Laboratory levy", pieces: 1, unitPriceKobo: 50000 });
  expect((await caller.listOtherFees({ token: adminToken, activeOnly: true })).some(record => record.id === notebook.id && record.id !== custom.id)).toBe(true);
  expect((await caller.listOtherFees({ token: studentToken, activeOnly: true })).some(record => record.id === custom.id)).toBe(true);
  await caller.updateOtherFeeStatus({ token: adminToken, recordId: custom.id, status: "inactive" });
  expect((await caller.listOtherFees({ token: studentToken, activeOnly: true })).some(record => record.id === custom.id)).toBe(false);
  await expect(caller.saveOtherFee({ token: teacherToken, feeType: "uniform", name: "Teacher attempt", pieces: 1, unitPriceKobo: 1000 })).rejects.toMatchObject({ code: "FORBIDDEN" });
  expect(student.id).toBeGreaterThan(0);
});


it("registers subjects as Core or Elective/Trade and persists the classification", async () => {
  await caller.saveSchoolSections({ token: adminToken, sections: ["primary", "college"] });
  const core = await caller.registerSubject({ token: adminToken, subjectName: `Core Subject ${suffix}`, section: "primary", classification: "core" });
  const elective = await caller.registerSubject({ token: adminToken, subjectName: `Trade Subject ${suffix}`, section: "college", classification: "elective_trade" });
  expect(core.classification).toBe("core");
  expect(elective.classification).toBe("elective_trade");
  const rows = await db.select().from(portalRecords).where(eq(portalRecords.schoolId, schoolId));
  expect(rows.find(row => row.id === core.id)?.payload).toMatchObject({ classification: "core", section: "primary" });
  expect(rows.find(row => row.id === elective.id)?.payload).toMatchObject({ classification: "elective_trade", section: "college" });
});


it("returns a school-scoped parent directory with linked children", async () => {
  const parent = await caller.createUser({ token: adminToken, username: `parent-directory-${suffix}`, password: "StrongPass!9", name: "Ada Lovelace", role: "parent", email: "ada@example.com" });
  const child = await caller.createUser({ token: adminToken, username: `parent-child-${suffix}`, password: "StrongPass!9", name: "Grace Lovelace", role: "student" });
  await db.update(portalUsers).set({ phone: "+2348012345678", address: "12 Learning Street" }).where(eq(portalUsers.id, parent.id));
  await caller.linkParentStudent({ token: adminToken, parentUserId: parent.id, studentUserId: child.id, relationship: "mother" });
  const rows = await caller.listParentDirectory({ token: adminToken });
  const row = rows.find(item => item.id === parent.id);
  expect(row).toMatchObject({ firstName: "Ada", lastName: "Lovelace", email: "ada@example.com", phone: "+2348012345678", homeAddress: "12 Learning Street", children: ["Grace Lovelace"] });
});


it("updates parent directory contacts and records a parent communication", async () => {
  const parent = await caller.createUser({ token: adminToken, username: `parent-actions-${suffix}`, password: "StrongPass!9", name: "Contact Parent", role: "parent", email: "old@example.com" });
  await caller.updateParentDirectoryContact({ token: adminToken, parentUserId: parent.id, name: "Updated Parent", phone: "+2348098765432", email: "updated@example.com", address: "99 Family Avenue" });
  const rows = await caller.listParentDirectory({ token: adminToken });
  expect(rows.find(item => item.id === parent.id)).toMatchObject({ firstName: "Updated", lastName: "Parent", phone: "+2348098765432", email: "updated@example.com", homeAddress: "99 Family Avenue" });
  const message = await caller.createParentDirectoryMessage({ token: adminToken, parentUserId: parent.id, subject: "School update", message: "Please review the new school notice." });
  const records = await db.select().from(portalRecords).where(and(eq(portalRecords.id, message.id), eq(portalRecords.recordType, "ParentCommunication")));
  expect(records[0]?.payload).toMatchObject({ recipientName: "Updated Parent", subject: "School update" });
});


it("filters parent directory by class, section, and relationship and bounds bulk delivery", async () => {
  const parent = await caller.createUser({ token: adminToken, username: `parent-filter-${suffix}`, password: "StrongPass!9", name: "Filter Parent", role: "parent", email: "filter@example.com" });
  const child = await caller.createUser({ token: adminToken, username: `filter-child-${suffix}`, password: "StrongPass!9", name: "Filter Child", role: "student" });
  await caller.linkParentStudent({ token: adminToken, parentUserId: parent.id, studentUserId: child.id, relationship: "mother" });
  const owner = (await db.select({ id: portalUsers.id }).from(portalUsers).where(and(eq(portalUsers.schoolId, schoolId), eq(portalUsers.role, "super_admin"))).limit(1))[0];
  await db.insert(portalRecords).values({ schoolId, module: "people", recordType: "Student", title: child.name, status: "active", audience: "school", ownerUserId: owner.id, relatedUserId: child.id, payload: { className: "Primary 4", section: "Primary" } });
  expect((await caller.listParentDirectory({ token: adminToken, className: "Primary 4" })).some(item => item.id === parent.id)).toBe(true);
  expect((await caller.listParentDirectory({ token: adminToken, section: "Primary", relationship: "mother" })).some(item => item.id === parent.id)).toBe(true);
  expect((await caller.listParentDirectory({ token: adminToken, className: "JSS 1" })).some(item => item.id === parent.id)).toBe(false);
  const bulk = await caller.bulkParentNotification({ token: adminToken, parentUserIds: [parent.id], subject: "Reminder", message: "School reminder" });
  expect(bulk).toMatchObject({ delivered: 1, delivery: "in_app" });
});


it("generates and saves a timetable wizard preview with subject duration and school breaks", async () => {
  const preview = await caller.generateTimetableWizard({ token: adminToken, days: ["Monday", "Tuesday"], periods: [{ name: "Period 1", startTime: "08:00", endTime: "08:40" }, { name: "Period 2", startTime: "08:40", endTime: "09:20" }], breaks: [{ label: "Recess", afterPeriod: 1, durationMinutes: 30, kind: "recess" }], assignments: [{ teacherName: "Wizard Teacher", subjectName: "Mathematics", className: "Primary 5", weeklyFrequency: 2, durationMinutes: 60 }] });
  expect(preview.rows.some(row => row.kind === "break" && row.subjectName === "Recess")).toBe(true);
  expect(preview.rows.some(row => row.kind === "lesson" && row.durationMinutes === 60)).toBe(true);
  expect(preview.warnings.some(warning => warning.includes("exceeds the 40-minute period"))).toBe(true);
  const saved = await caller.saveTimetableWizard({ token: adminToken, rows: preview.rows, replaceExisting: false });
  expect(saved.saved).toBeGreaterThan(0);
});


it("blocks room and resource double-booking when a timetable entry is moved", async () => {
  const saved = await caller.saveTimetableWizard({ token: adminToken, rows: [{ day: "Wednesday", period: "Period 1", startTime: "08:00", endTime: "08:40", teacherName: "Resource Teacher A", subjectName: "English", className: "Primary 4", durationMinutes: 40, room: "Lab 1", resources: ["Projector"], kind: "lesson" }, { day: "Wednesday", period: "Period 2", startTime: "08:40", endTime: "09:20", teacherName: "Resource Teacher B", subjectName: "Basic Science", className: "Primary 5", durationMinutes: 40, room: "Lab 1", resources: ["Microscope"], kind: "lesson" }], replaceExisting: false });
  expect(saved.saved).toBe(2);
  const entries = await caller.listTimetableEntries({ token: adminToken });
  const first = entries.find(entry => entry.teacherName === "Resource Teacher A");
  const second = entries.find(entry => entry.teacherName === "Resource Teacher B");
  expect(first?.id).toBeTruthy();
  expect(second?.id).toBeTruthy();
  await expect(caller.updateTimetableEntry({ token: adminToken, entryId: second!.id, day: "Wednesday", period: "Period 1", startTime: "08:00", endTime: "08:40", teacherName: second!.teacherName, subjectName: second!.subjectName, className: second!.className, durationMinutes: second!.durationMinutes, room: "Lab 1", resources: ["Projector"] })).rejects.toThrow(/Room is already booked|resource is already booked/);
});

it("saves curriculum scheme entries and reports lesson-note alignment", async () => {
  const saved = await caller.saveCurriculumItem({ token: adminToken, subjectName: "Mathematics", className: "Primary 5", term: "First Term", week: 2, topic: "Fractions", objectives: "Compare equivalent fractions", activities: "Use fraction strips", resources: "Fraction strips", assessment: "Exit ticket" });
  expect(saved).toMatchObject({ subjectName: "Mathematics", className: "Primary 5", term: "First Term", week: 2, topic: "Fractions" });
  const entries = await caller.curriculumItems({ token: adminToken, subjectName: "Mathematics", className: "Primary 5", term: "First Term" });
  expect(entries.some(entry => entry.topic === "Fractions")).toBe(true);
  const [{ id: lessonNoteId }] = await db.insert(portalRecords).values({ schoolId, module: "academics", recordType: "GeneratedLessonNote", title: "Fractions lesson note", status: "pending", audience: "school", ownerUserId: teacherId, payload: { subjectName: "Mathematics", className: "Primary 5", term: "First Term", topic: "Fractions" } }).$returningId();
  const alignment = await caller.checkLessonNoteAlignment({ token: adminToken, lessonNoteId });
  expect(alignment.aligned).toBe(true);
  expect(alignment.warnings).toEqual([]);
});

it("supports assignment submission, late grading, examination logistics, and report export", async () => {
  const student = await caller.createUser({ token: adminToken, username: `assessment-student-${suffix}`, password: "StrongPass!9", name: "Assessment Student", role: "student" });
  const studentToken = (await caller.login({ username: `assessment-student-${suffix}`, password: "StrongPass!9" })).token;
  const assignment = await caller.createRecord({ token: adminToken, module: "results", recordType: "Assignment", title: "Published algebra task", status: "published", audience: "student", dueAt: new Date(Date.now() - 60_000), payload: { className: "Primary 5", subjectName: "Mathematics", instructions: "Show all working.", totalMarks: 20, answerKey: "Equivalent solutions accepted", rubric: "Accuracy and method" } });
  const submission = await caller.createAssignmentSubmission({ token: studentToken, assignmentId: assignment.id, studentName: student.name, studentUserId: student.id, content: "Worked solution" });
  expect(submission).toMatchObject({ late: true, status: "late" });
  await expect(caller.gradeAssignmentSubmission({ token: teacherToken, submissionId: submission.id, marksObtained: 16, feedback: "Check the final simplification.", rubric: { method: 8, accuracy: 8 } })).resolves.toMatchObject({ totalMarks: 20 });
  const exam = await caller.createExamSchedule({ token: adminToken, title: "Primary Mathematics Examination", subjectName: "Mathematics", className: "Primary 5", scheduledAt: new Date(Date.now() + 86_400_000), durationMinutes: 120, venue: "Hall A", totalMarks: 100 });
  await expect(caller.saveExamSeatingPlan({ token: adminToken, examId: exam.id, seats: [{ studentName: student.name, studentUserId: student.id, seatNumber: "A01", room: "Hall A" }] })).resolves.toMatchObject({ seats: 1 });
  await expect(caller.saveExamSeatingPlan({ token: adminToken, examId: exam.id, seats: [{ studentName: student.name, seatNumber: "A01", room: "Hall A" }, { studentName: "Second Student", seatNumber: "A01", room: "Hall A" }] })).rejects.toMatchObject({ code: "CONFLICT" });
  await expect(caller.assignExamInvigilator({ token: adminToken, examId: exam.id, teacherUserId: teacherId, duty: "Hall A lead" })).resolves.toHaveProperty("id");
  const grade = await caller.recordStudentGrade({ token: teacherToken, studentName: student.name, studentUserId: student.id, examId: exam.id, marksObtained: 80, totalMarks: 100, remarks: "Good work" });
  await expect(caller.exportExamReport({ token: adminToken, examId: exam.id })).resolves.toMatchObject({ fileName: `exam-report-${exam.id}.csv`, count: 1, csv: expect.stringContaining("Assessment Student") });
  expect(grade.grade).toBe("A");
});

it("supports multiple school bank accounts with distinct purposes", async () => {
  const tuition = await caller.saveSchoolAccountDetails({ token: adminToken, bankName: "Unity Bank", accountName: "Mansaviour School Tuition", accountNumber: `TUITION-${suffix}`, accountPurpose: `Tuition ${suffix}` });
  const development = await caller.saveSchoolAccountDetails({ token: adminToken, bankName: "Access Bank", accountName: "Mansaviour School Development", accountNumber: `DEVELOPMENT-${suffix}`, accountPurpose: `Development ${suffix}` });
  expect(development.id).not.toBe(tuition.id);
  expect((await caller.listSchoolAccountDetails({ token: teacherToken })).filter(account => [tuition.id, development.id].includes(account.id))).toHaveLength(2);
  await expect(caller.saveSchoolAccountDetails({ token: adminToken, bankName: "GTBank", accountName: "Another Account", accountNumber: `OTHER-${suffix}`, accountPurpose: `tuition ${suffix}` })).rejects.toMatchObject({ code: "CONFLICT" });
  await caller.deleteSchoolAccountDetails({ token: adminToken, id: development.id });
  expect((await caller.listSchoolAccountDetails({ token: adminToken })).some(account => account.id === development.id)).toBe(false);
});

  it("returns a clear conflict when a teacher username is already in use", async () => {
    const username = `teacher-duplicate-${suffix}`;
    await caller.createUser({ token: adminToken, username, password: "StrongPass!9", name: "First Teacher", role: "teacher" });
    await expect(caller.createUser({ token: adminToken, username: username.toUpperCase(), password: "StrongPass!9", name: "Second Teacher", role: "teacher" })).rejects.toMatchObject({ code: "CONFLICT", message: "That username is already in use. Choose a different username." });
  });

  it("supports availability checks and one-time recovery for an administrator or teacher", async () => {
    const username = `recovery-teacher-${suffix}`;
    const email = `recovery-${suffix}@example.com`;
    await caller.createUser({ token: adminToken, username, password: "StrongPass!9", name: "Recovery Teacher", email, role: "teacher" });
    await expect(caller.checkUsernameAvailability({ username: username.toUpperCase() })).resolves.toMatchObject({ available: false });
    await expect(caller.checkEmailAvailability({ email })).resolves.toMatchObject({ duplicate: true });
    const requested = await caller.requestPasswordReset({ username, email });
    expect(requested.accepted).toBe(true);
    expect(requested.recoveryToken).toEqual(expect.any(String));
    await expect(caller.resetPassword({ recoveryToken: requested.recoveryToken!, newPassword: "NewStrongPass!9" })).resolves.toEqual({ ok: true });
    await expect(caller.login({ username, password: "NewStrongPass!9" })).resolves.toHaveProperty("token");
    await expect(caller.resetPassword({ recoveryToken: requested.recoveryToken!, newPassword: "AnotherStrongPass!9" })).rejects.toMatchObject({ code: "BAD_REQUEST" });
  });


  it("lists, unbinds, and audits teacher attendance devices", async () => {
    const deviceKey = `device-${suffix}-management-123456789012345678901234`;
    const enrolled = await caller.enrollTeacherAttendanceDevice({ token: teacherToken, deviceKey });
    const listed = await caller.listTeacherAttendanceDevices({ token: adminToken });
    expect(listed.some(device => device.id === enrolled.id && device.teacherName)).toBe(true);
    const auditBefore = await caller.listTeacherDeviceAudit({ token: adminToken });
    expect(auditBefore.some(event => event.eventType === "attendance.teacher_device_enrolled")).toBe(true);
    await expect(caller.unbindTeacherAttendanceDevice({ token: adminToken, deviceId: enrolled.id })).resolves.toMatchObject({ ok: true });
    const listedAfter = await caller.listTeacherAttendanceDevices({ token: adminToken });
    expect(listedAfter.some(device => device.id === enrolled.id)).toBe(false);
    const auditAfter = await caller.listTeacherDeviceAudit({ token: adminToken });
    expect(auditAfter.some(event => event.eventType === "attendance.teacher_device_unbound")).toBe(true);
  });

  it("binds teacher phone attendance to the enrolled device", async () => {
    const deviceKey = `device-${suffix}-primary-123456789012345678901234`;
    await expect(caller.teacherAttendanceDevice({ token: teacherToken })).resolves.toMatchObject({ enrolled: false });
    await expect(caller.enrollTeacherAttendanceDevice({ token: teacherToken, deviceKey })).resolves.toMatchObject({ enrolled: true });
    await expect(caller.teacherAttendanceDevice({ token: teacherToken })).resolves.toMatchObject({ enrolled: true });
    await expect(caller.markTeacherGeoAttendance({ token: teacherToken, action: "clock_in", latitude: 6.5, longitude: 3.3, deviceKey: "different-device-key-123456789012345678901234" })).rejects.toMatchObject({ code: "FORBIDDEN", message: "This phone is not enrolled for your teacher account. Enrol this device or ask an administrator to re-bind it." });
  });

  it("records and updates student class-period attendance without duplicates", async () => {
    const username = `period-student-${suffix}`;
    const created = await caller.createUser({ token: adminToken, username, password: "StrongPass!9", name: "Period Student", role: "student" });
    await caller.createRecord({ token: adminToken, module: "people", recordType: "Student", title: "Period Student", status: "active", audience: "school", ownerUserId: created.id, relatedUserId: created.id, payload: { className: "Primary 5", section: "Primary" } });
    const roster = await caller.listStudentClassPeriodRoster({ token: teacherToken, className: "Primary 5" });
    expect(roster.some(student => student.id === created.id)).toBe(true);
    const date = "2026-08-22";
    await expect(caller.saveStudentClassPeriodAttendance({ token: teacherToken, date, className: "Primary 5", period: "Period 1", subjectName: "Mathematics", entries: [{ studentUserId: created.id, status: "late", note: "Arrived after register." }] })).resolves.toMatchObject({ saved: 1 });
    await caller.saveStudentClassPeriodAttendance({ token: teacherToken, date, className: "Primary 5", period: "Period 1", subjectName: "Mathematics", entries: [{ studentUserId: created.id, status: "present" }] });
    const history = await caller.listStudentClassPeriodAttendance({ token: adminToken, date, className: "Primary 5", period: "Period 1" });
    expect(history.filter(item => item.studentUserId === created.id)).toHaveLength(1);
    expect(history.find(item => item.studentUserId === created.id)?.status).toBe("present");
  });
  it("generates a student-linked invoice and records payment", async () => {
    const username = `invoice-student-${suffix}`;
    const created = await caller.createUser({ token: adminToken, username, password: "StrongPass!9", name: "Invoice Student", role: "student" });
    const invoice = await caller.createInvoice({ token: adminToken, studentUserId: created.id, description: "Term tuition", amountKobo: 180000, dueAt: new Date("2026-09-01T23:59:59Z") });
    expect(invoice).toMatchObject({ studentUserId: created.id, studentName: "Invoice Student" });
    await expect(caller.issueReceipt({ token: adminToken, invoiceId: invoice.id, amountKobo: 180000, channel: "bank" })).resolves.toHaveProperty("id");
    const invoices = await caller.listStudentInvoices({ token: adminToken, studentUserId: created.id });
    expect(invoices).toEqual(expect.arrayContaining([expect.objectContaining({ id: invoice.id, status: "paid", studentUserId: created.id })]));
  });

it("supports paginated finance histories and filtered reconciliation exports", async () => {
  const username = `paged-finance-${suffix}`;
  const created = await caller.createUser({ token: adminToken, username, password: "StrongPass!9", name: "Paged Finance Student", role: "student" });
  const invoice = await caller.createInvoice({ token: adminToken, studentUserId: created.id, description: "Paginated tuition", amountKobo: 250000 });
  const issued = await caller.issueReceipt({ token: adminToken, invoiceId: invoice.id, amountKobo: 250000, channel: "manual" });
  const firstPage = await caller.listStudentReceipts({ token: adminToken, studentUserId: created.id, limit: 1, offset: 0 });
  expect(firstPage).toEqual(expect.arrayContaining([expect.objectContaining({ receiptNumber: issued.receiptNumber, channel: "manual" })]));
  const exported = await caller.reconciliationExportRows({ token: adminToken, channel: "manual", status: "issued" });
  expect(exported).toEqual(expect.arrayContaining([expect.objectContaining({ receiptNumber: issued.receiptNumber, amountKobo: 250000 })]));
  const counts = await caller.financeHistoryCounts({ token: adminToken });
  expect(counts.receiptCount).toBeGreaterThan(0);
});

  it("routes CBT reset requests through administrator approval before enabling retake", async () => {
    const student = await caller.createUser({ token: adminToken, username: `reset-student-${suffix}`, password: "StrongPass!9", name: "Reset Student", role: "student" });
    const attempt = await caller.createRecord({ token: adminToken, module: "results", recordType: "CbtAttempt", title: "Mathematics CBT", status: "submitted", audience: "student", ownerUserId: student.id, relatedUserId: student.id, payload: { examId: 9001, answers: [{ questionId: 9002, answer: "A" }], score: 1, totalMarks: 2, percentage: 50 } });
    const request = await caller.requestCbtAttemptReset({ token: teacherToken, attemptId: attempt.id, reason: "Student mistakenly submitted" });
    expect(request.status).toBe("pending");
    const pending = await caller.listCbtResetRequests({ token: adminToken });
    expect(pending).toEqual(expect.arrayContaining([expect.objectContaining({ id: request.requestId, attemptId: attempt.id })]));
    await expect(caller.decideCbtResetRequest({ token: adminToken, requestId: request.requestId, decision: "approve" })).resolves.toMatchObject({ status: "reset" });
    const reset = (await db.select().from(portalRecords).where(eq(portalRecords.id, attempt.id)).limit(1))[0];
    expect(reset.status).toBe("reset");
    expect((reset.payload as Record<string, unknown>).answers).toEqual([]);
  });

  it("marks pending assessment alerts as read for administrators only", async () => {
    const alert = await caller.createRecord({ token: teacherToken, module: "results", recordType: "AssessmentApproval", title: "Pending Mathematics assessment", status: "pending", audience: "school", payload: { approvalPath: "/portal/approvals" } });
    await expect(caller.markAssessmentAlertRead({ token: teacherToken, id: alert.id })).rejects.toMatchObject({ code: "FORBIDDEN" });
    await expect(caller.markAssessmentAlertRead({ token: adminToken, id: alert.id })).resolves.toMatchObject({ id: alert.id, status: "read" });
    const updated = (await db.select({ status: portalRecords.status }).from(portalRecords).where(eq(portalRecords.id, alert.id)).limit(1))[0];
    expect(updated.status).toBe("read");
  });

  it("supports a school-configured number of CBT answer options", async () => {
    await expect(caller.saveQuestionOptionSettings({ token: adminToken, optionCount: 5 })).resolves.toMatchObject({ optionCount: 5 });
    await expect(caller.getQuestionOptionSettings({ token: teacherToken })).resolves.toMatchObject({ optionCount: 5, minimum: 2, maximum: 8 });
    const fourOptions = ["A", "B", "C", "D"];
    await expect(caller.importExamQuestions({ token: teacherToken, subjectName: "Mathematics", className: "Primary 5", rows: [{ question: `Needs five options ${suffix}`, options: fourOptions, correctOption: 0, marks: 1 }] })).rejects.toMatchObject({ code: "BAD_REQUEST" });
    const fiveOptions = [...fourOptions, "E"];
    await expect(caller.importExamQuestions({ token: teacherToken, subjectName: "Mathematics", className: "Primary 5", rows: [{ question: `Accepts five options ${suffix}`, options: fiveOptions, correctOption: 0, marks: 1 }] })).resolves.toMatchObject({ imported: 1 });
  });

  it("reports existing questions affected by a proposed lower option limit", async () => {
    const impact = await caller.listQuestionOptionImpact({ token: adminToken, proposedOptionCount: 4 });
    expect(impact).toEqual(expect.arrayContaining([expect.objectContaining({ question: `Accepts five options ${suffix}`, optionCount: 5, proposedOptionCount: 4, exceedsLimit: true, excessOptions: 1 })]));
    await expect(caller.listQuestionOptionImpact({ token: teacherToken, proposedOptionCount: 4 })).rejects.toMatchObject({ code: "FORBIDDEN" });
  });

  it("bulk repairs flagged question options with administrator-only controls", async () => {
    const flagged = await caller.listQuestionOptionImpact({ token: adminToken, proposedOptionCount: 4, subjectName: "Mathematics", difficulty: "Unspecified", sortBy: "subject" });
    const target = flagged.find(item => item.question === `Accepts five options ${suffix}`);
    expect(target?.exceedsLimit).toBe(true);
    await expect(caller.repairQuestionOptionImpact({ token: teacherToken, recordIds: [target!.id], proposedOptionCount: 4, mode: "trim" })).rejects.toMatchObject({ code: "FORBIDDEN" });
    await expect(caller.repairQuestionOptionImpact({ token: adminToken, recordIds: [target!.id], proposedOptionCount: 4, mode: "trim" })).resolves.toMatchObject({ updated: 1, mode: "trim" });
    const repaired = (await db.select().from(portalRecords).where(eq(portalRecords.id, target!.id)).limit(1))[0];
    expect(repaired.payload).toMatchObject({ options: ["A", "B", "C", "D"], optionRepair: { mode: "trim" } });
  });

it("normalizes login usernames without weakening password verification", async () => {
  const normalizedLogin = await caller.login({ username: `  TEACHER-${suffix}  `, password: "StrongPass!9" });
  expect(normalizedLogin).toHaveProperty("token");
  await expect(caller.login({ username: `teacher-${suffix}`, password: "wrong-password" })).rejects.toMatchObject({ code: "UNAUTHORIZED" });
});

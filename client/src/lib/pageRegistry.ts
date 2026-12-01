// Generated from legacy_template_inventory.txt. Do not manually remove entries.
export type PortalRole = "super_admin" | "admin" | "teacher" | "parent" | "student" | "staff";

export type LegacyPage = { id: string; template: string; section: string; title: string; recordType: string; roles: PortalRole[]; layoutOnly: boolean; summary: string; order: number };

export const legacyPageRegistry: LegacyPage[] = [
  {
    "id": "legacy-administration-admission-sheet-pdf",
    "template": "administration/admission_sheet_pdf.html",
    "section": "approvals",
    "title": "Admission Sheet Pdf",
    "recordType": "AdmissionSheetPdf",
    "roles": [
      "super_admin",
      "admin"
    ],
    "layoutOnly": false,
    "summary": "Migrated from administration/admission_sheet_pdf.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 1
  },
  {
    "id": "legacy-administration-attendance-sheet-pdf",
    "template": "administration/attendance_sheet_pdf.html",
    "section": "attendance",
    "title": "Attendance Sheet Pdf",
    "recordType": "AttendanceSheetPdf",
    "roles": [
      "super_admin",
      "admin"
    ],
    "layoutOnly": false,
    "summary": "Migrated from administration/attendance_sheet_pdf.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 2
  },
  {
    "id": "legacy-administration-broadsheet-entry",
    "template": "administration/broadsheet_entry.html",
    "section": "results",
    "title": "Broadsheet Entry",
    "recordType": "BroadsheetEntry",
    "roles": [
      "super_admin",
      "admin"
    ],
    "layoutOnly": false,
    "summary": "Migrated from administration/broadsheet_entry.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 3
  },
  {
    "id": "legacy-administration-broadsheet-entry2",
    "template": "administration/broadsheet_entry2.html",
    "section": "results",
    "title": "Broadsheet Entry2",
    "recordType": "BroadsheetEntry2",
    "roles": [
      "super_admin",
      "admin"
    ],
    "layoutOnly": false,
    "summary": "Migrated from administration/broadsheet_entry2.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 4
  },
  {
    "id": "legacy-administration-lesson-notes-analysis",
    "template": "administration/lesson_notes_analysis.html",
    "section": "academics",
    "title": "Lesson Note Review Queue",
    "recordType": "LessonNotesAnalysis",
    "roles": [
      "super_admin",
      "admin"
    ],
    "layoutOnly": false,
    "summary": "Review lesson-note analysis records and administrator corrections; submitted notes are analyzed from the Submitted Lesson Notes workspace.",
    "order": 5
  },
  {
    "id": "legacy-administration-security-dashboard",
    "template": "administration/security_dashboard.html",
    "section": "work",
    "title": "Security Dashboard",
    "recordType": "SecurityDashboard",
    "roles": [
      "super_admin",
      "admin"
    ],
    "layoutOnly": false,
    "summary": "Migrated from administration/security_dashboard.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 6
  },
  {
    "id": "legacy-administration-settings",
    "template": "administration/settings.html",
    "section": "work",
    "title": "Settings",
    "recordType": "Settings",
    "roles": [
      "super_admin",
      "admin"
    ],
    "layoutOnly": false,
    "summary": "Migrated from administration/settings.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 7
  },
  {
    "id": "legacy-administration-submission-logs",
    "template": "administration/submission_logs.html",
    "section": "work",
    "title": "Submission Logs",
    "recordType": "SubmissionLogs",
    "roles": [
      "super_admin",
      "admin"
    ],
    "layoutOnly": false,
    "summary": "Migrated from administration/submission_logs.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 8
  },
  {
    "id": "legacy-administration-submission-review",
    "template": "administration/submission_review.html",
    "section": "work",
    "title": "Submission Review",
    "recordType": "SubmissionReview",
    "roles": [
      "super_admin",
      "admin"
    ],
    "layoutOnly": false,
    "summary": "Migrated from administration/submission_review.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 9
  },
  {
    "id": "legacy-administration-teacher-upload-broadsheet",
    "template": "administration/teacher_upload_broadsheet.html",
    "section": "results",
    "title": "Teacher Upload Broadsheet",
    "recordType": "TeacherUploadBroadsheet",
    "roles": [
      "teacher",
      "super_admin",
      "admin"
    ],
    "layoutOnly": false,
    "summary": "Migrated from administration/teacher_upload_broadsheet.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 10
  },
  {
    "id": "legacy-app-add-edit-location",
    "template": "app/add_edit_location.html",
    "section": "attendance",
    "title": "Add Edit Location",
    "recordType": "AddEditLocation",
    "roles": [
      "super_admin",
      "admin",
      "teacher",
      "parent",
      "student",
      "staff"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/add_edit_location.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 11
  },
  {
    "id": "legacy-app-add-people",
    "template": "app/add_people.html",
    "section": "academics",
    "title": "Add People",
    "recordType": "AddPeople",
    "roles": [
      "super_admin",
      "admin",
      "teacher",
      "parent",
      "student",
      "staff"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/add_people.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 12
  },
  {
    "id": "legacy-app-add-students",
    "template": "app/add_students.html",
    "section": "academics",
    "title": "Add Students",
    "recordType": "AddStudents",
    "roles": [
      "student",
      "teacher",
      "super_admin",
      "admin"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/add_students.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 13
  },
  {
    "id": "legacy-app-add-teacher",
    "template": "app/add_teacher.html",
    "section": "academics",
    "title": "Add Teacher",
    "recordType": "AddTeacher",
    "roles": [
      "teacher",
      "super_admin",
      "admin"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/add_teacher.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 14
  },
  {
    "id": "legacy-app-admin-admissions",
    "template": "app/admin-admissions.html",
    "section": "approvals",
    "title": "Admin Admissions",
    "recordType": "AdminAdmissions",
    "roles": [
      "super_admin",
      "admin"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/admin-admissions.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 15
  },
  {
    "id": "legacy-app-admin-analytics",
    "template": "app/admin-analytics.html",
    "section": "intelligence",
    "title": "Admin Analytics",
    "recordType": "AdminAnalytics",
    "roles": [
      "super_admin",
      "admin"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/admin-analytics.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 16
  },
  {
    "id": "legacy-app-admin-approvals",
    "template": "app/admin-approvals.html",
    "section": "work",
    "title": "Admin Approvals",
    "recordType": "SensitiveApproval",
    "roles": [
      "super_admin",
      "admin"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/admin-approvals.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 17
  },
  {
    "id": "legacy-app-admin-audit-log",
    "template": "app/admin-audit-log.html",
    "section": "work",
    "title": "Admin Audit Log",
    "recordType": "AuditEvent",
    "roles": [
      "super_admin",
      "admin"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/admin-audit-log.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 18
  },
  {
    "id": "legacy-app-admin-brand-settings",
    "template": "app/admin-brand-settings.html",
    "section": "work",
    "title": "Admin Brand Settings",
    "recordType": "SchoolBrandSettings",
    "roles": [
      "super_admin",
      "admin"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/admin-brand-settings.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 19
  },
  {
    "id": "legacy-app-admin-communication",
    "template": "app/admin-communication.html",
    "section": "communication",
    "title": "Admin Communication",
    "recordType": "CommunicationMessage",
    "roles": [
      "super_admin",
      "admin"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/admin-communication.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 20
  },
  {
    "id": "legacy-app-admin-dashboard",
    "template": "app/admin-dashboard.html",
    "section": "work",
    "title": "Admin Dashboard",
    "recordType": "AdminDashboard",
    "roles": [
      "super_admin",
      "admin"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/admin-dashboard.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 21
  },
  {
    "id": "legacy-app-admin-decision-analytics",
    "template": "app/admin-decision-analytics.html",
    "section": "intelligence",
    "title": "Admin Decision Analytics",
    "recordType": "AdminDecisionAnalytics",
    "roles": [
      "super_admin",
      "admin"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/admin-decision-analytics.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 22
  },
  {
    "id": "legacy-app-admin-exam-questions",
    "template": "app/admin-exam-questions.html",
    "section": "results",
    "title": "Admin Exam Questions",
    "recordType": "AdminExamQuestions",
    "roles": [
      "super_admin",
      "admin"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/admin-exam-questions.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 23
  },
  {
    "id": "legacy-app-admin-fee-reminders",
    "template": "app/admin-fee-reminders.html",
    "section": "finance",
    "title": "Admin Fee Reminders",
    "recordType": "FeeReminderRule",
    "roles": [
      "super_admin",
      "admin"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/admin-fee-reminders.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 24
  },
  {
    "id": "legacy-app-admin-finance-control",
    "template": "app/admin-finance-control.html",
    "section": "finance",
    "title": "Admin Finance Control",
    "recordType": "AdminFinanceControl",
    "roles": [
      "super_admin",
      "admin"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/admin-finance-control.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 25
  },
  {
    "id": "legacy-app-admin-hr-payroll",
    "template": "app/admin-hr-payroll.html",
    "section": "hr",
    "title": "Admin Hr Payroll",
    "recordType": "PayrollRun",
    "roles": [
      "super_admin",
      "admin"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/admin-hr-payroll.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 26
  },
  {
    "id": "legacy-app-admin-lesson-notes",
    "template": "app/admin-lesson-notes.html",
    "section": "academics",
    "title": "Submitted Lesson Notes",
    "recordType": "GeneratedLessonNote",
    "roles": [
      "super_admin",
      "admin"
    ],
    "layoutOnly": false,
    "summary": "View submitted lesson notes, start analysis, review correctness and format findings, and approve or return corrections.",
    "order": 27
  },
  {
    "id": "legacy-app-admin-notification-rules",
    "template": "app/admin-notification-rules.html",
    "section": "communication",
    "title": "Admin Notification Rules",
    "recordType": "NotificationRule",
    "roles": [
      "super_admin",
      "admin"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/admin-notification-rules.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 28
  },
  {
    "id": "legacy-app-admin-operations-overview",
    "template": "app/admin-operations-overview.html",
    "section": "operations",
    "title": "Admin Operations Overview",
    "recordType": "AdminOperationsOverview",
    "roles": [
      "super_admin",
      "admin"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/admin-operations-overview.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 29
  },
  {
    "id": "legacy-app-admin-permissions",
    "template": "app/admin-permissions.html",
    "section": "work",
    "title": "Admin Permissions",
    "recordType": "AdminPermissions",
    "roles": [
      "super_admin",
      "admin"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/admin-permissions.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 30
  },
  {
    "id": "legacy-app-admin-public-admissions",
    "template": "app/admin-public-admissions.html",
    "section": "approvals",
    "title": "Admin Public Admissions",
    "recordType": "PublicAdmissionSubmission",
    "roles": [
      "super_admin",
      "admin"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/admin-public-admissions.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 31
  },
  {
    "id": "legacy-app-admin-result-checker",
    "template": "app/admin-result-checker.html",
    "section": "finance",
    "title": "Admin Result Checker",
    "recordType": "ResultCheckerPin",
    "roles": [
      "super_admin",
      "admin"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/admin-result-checker.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 32
  },
  {
    "id": "legacy-app-admin-retention-center",
    "template": "app/admin-retention-center.html",
    "section": "work",
    "title": "Admin Retention Center",
    "recordType": "AdminRetentionCenter",
    "roles": [
      "super_admin",
      "admin"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/admin-retention-center.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 33
  },
  {
    "id": "legacy-app-admin-service-health",
    "template": "app/admin-service-health.html",
    "section": "operations",
    "title": "Admin Service Health",
    "recordType": "ServiceHealthCheck",
    "roles": [
      "super_admin",
      "admin"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/admin-service-health.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 34
  },
  {
    "id": "legacy-app-admin-staff-compliance",
    "template": "app/admin-staff-compliance.html",
    "section": "hr",
    "title": "Admin Staff Compliance",
    "recordType": "AdminStaffCompliance",
    "roles": [
      "super_admin",
      "admin"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/admin-staff-compliance.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 35
  },
  {
    "id": "legacy-app-admin-timetable",
    "template": "app/admin-timetable.html",
    "section": "calendar",
    "title": "Admin Timetable",
    "recordType": "TimetableEntry",
    "roles": [
      "super_admin",
      "admin"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/admin-timetable.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 36
  },
  {
    "id": "legacy-app-admin-tools",
    "template": "app/admin-tools.html",
    "section": "work",
    "title": "Admin Tools",
    "recordType": "AdminTools",
    "roles": [
      "super_admin",
      "admin"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/admin-tools.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 37
  },
  {
    "id": "legacy-app-admin-verified-features",
    "template": "app/admin-verified-features.html",
    "section": "work",
    "title": "Admin Verified Features",
    "recordType": "AdminVerifiedFeatures",
    "roles": [
      "super_admin",
      "admin"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/admin-verified-features.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 38
  },
  {
    "id": "legacy-app-admin-exam-scoring-weights",
    "template": "app/admin_exam_scoring_weights.html",
    "section": "results",
    "title": "Admin Exam Scoring Weights",
    "recordType": "AdminExamScoringWeights",
    "roles": [
      "super_admin",
      "admin"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/admin_exam_scoring_weights.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 39
  },
  {
    "id": "legacy-app-admin-reportcards-by-class",
    "template": "app/admin_reportcards_by_class.html",
    "section": "results",
    "title": "Admin Reportcards By Class",
    "recordType": "AdminReportcardsByClass",
    "roles": [
      "super_admin",
      "admin"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/admin_reportcards_by_class.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 40
  },
  {
    "id": "legacy-app-all-grades",
    "template": "app/all_grades.html",
    "section": "results",
    "title": "All Grades",
    "recordType": "AllGrades",
    "roles": [
      "super_admin",
      "admin",
      "teacher",
      "parent",
      "student",
      "staff"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/all_grades.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 41
  },
  {
    "id": "legacy-app-all-teachers",
    "template": "app/all_teachers.html",
    "section": "academics",
    "title": "All Teachers",
    "recordType": "AllTeachers",
    "roles": [
      "teacher",
      "super_admin",
      "admin"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/all_teachers.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 42
  },
  {
    "id": "legacy-app-analytics-settings",
    "template": "app/analytics-settings.html",
    "section": "intelligence",
    "title": "Analytics Settings",
    "recordType": "AnalyticsSettings",
    "roles": [
      "super_admin",
      "admin",
      "teacher",
      "parent",
      "student",
      "staff"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/analytics-settings.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 43
  },
  {
    "id": "legacy-app-base",
    "template": "app/base.html",
    "section": "work",
    "title": "Base",
    "recordType": "Base",
    "roles": [
      "super_admin",
      "admin",
      "teacher",
      "parent",
      "student",
      "staff"
    ],
    "layoutOnly": true,
    "summary": "Migrated from app/base.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 44
  },
  {
    "id": "legacy-app-calendar-portal",
    "template": "app/calendar-portal.html",
    "section": "calendar",
    "title": "Calendar Portal",
    "recordType": "CalendarPortal",
    "roles": [
      "super_admin",
      "admin",
      "teacher",
      "parent",
      "student",
      "staff"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/calendar-portal.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 45
  },
  {
    "id": "legacy-app-cognitive-workspace",
    "template": "app/cognitive-workspace.html",
    "section": "intelligence",
    "title": "Cognitive Workspace",
    "recordType": "CognitiveWorkspace",
    "roles": [
      "super_admin",
      "admin",
      "teacher",
      "parent",
      "student",
      "staff"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/cognitive-workspace.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 46
  },
  {
    "id": "legacy-app-collect-fee",
    "template": "app/collect_fee.html",
    "section": "finance",
    "title": "Collect Fee",
    "recordType": "CollectFee",
    "roles": [
      "super_admin",
      "admin",
      "teacher",
      "parent",
      "student",
      "staff"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/collect_fee.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 47
  },
  {
    "id": "legacy-app-comment-students-list",
    "template": "app/comment_students_list.html",
    "section": "academics",
    "title": "Comment Students List",
    "recordType": "CommentStudentsList",
    "roles": [
      "student",
      "teacher",
      "super_admin",
      "admin"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/comment_students_list.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 48
  },
  {
    "id": "legacy-app-confirm-delete-exam",
    "template": "app/confirm_delete_exam.html",
    "section": "results",
    "title": "Confirm Delete Exam",
    "recordType": "ConfirmDeleteExam",
    "roles": [
      "super_admin",
      "admin",
      "teacher",
      "parent",
      "student",
      "staff"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/confirm_delete_exam.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 49
  },
  {
    "id": "legacy-app-confirm-delete-question",
    "template": "app/confirm_delete_question.html",
    "section": "results",
    "title": "Confirm Delete Question",
    "recordType": "ConfirmDeleteQuestion",
    "roles": [
      "super_admin",
      "admin",
      "teacher",
      "parent",
      "student",
      "staff"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/confirm_delete_question.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 50
  },
  {
    "id": "legacy-app-confirm-exam-retake",
    "template": "app/confirm_exam_retake.html",
    "section": "results",
    "title": "Confirm Exam Retake",
    "recordType": "ConfirmExamRetake",
    "roles": [
      "super_admin",
      "admin",
      "teacher",
      "parent",
      "student",
      "staff"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/confirm_exam_retake.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 51
  },
  {
    "id": "legacy-app-create-exam",
    "template": "app/create-exam.html",
    "section": "results",
    "title": "Create Exam",
    "recordType": "CreateExam",
    "roles": [
      "super_admin",
      "admin",
      "teacher",
      "parent",
      "student",
      "staff"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/create-exam.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 52
  },
  {
    "id": "legacy-app-create-school",
    "template": "app/create_school.html",
    "section": "academics",
    "title": "Create School",
    "recordType": "CreateSchool",
    "roles": [
      "super_admin",
      "admin",
      "teacher",
      "parent",
      "student",
      "staff"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/create_school.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 53
  },
  {
    "id": "legacy-app-edit-exam",
    "template": "app/edit_exam.html",
    "section": "results",
    "title": "Edit Exam",
    "recordType": "EditExam",
    "roles": [
      "super_admin",
      "admin",
      "teacher",
      "parent",
      "student",
      "staff"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/edit_exam.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 54
  },
  {
    "id": "legacy-app-edit-question",
    "template": "app/edit_question.html",
    "section": "results",
    "title": "Edit Question",
    "recordType": "EditQuestion",
    "roles": [
      "super_admin",
      "admin",
      "teacher",
      "parent",
      "student",
      "staff"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/edit_question.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 55
  },
  {
    "id": "legacy-app-edit-school",
    "template": "app/edit_school.html",
    "section": "academics",
    "title": "Edit School",
    "recordType": "EditSchool",
    "roles": [
      "super_admin",
      "admin",
      "teacher",
      "parent",
      "student",
      "staff"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/edit_school.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 56
  },
  {
    "id": "legacy-app-error",
    "template": "app/error.html",
    "section": "work",
    "title": "Error",
    "recordType": "Error",
    "roles": [
      "super_admin",
      "admin",
      "teacher",
      "parent",
      "student",
      "staff"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/error.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 57
  },
  {
    "id": "legacy-app-exam-interface",
    "template": "app/exam-interface.html",
    "section": "results",
    "title": "Exam Interface",
    "recordType": "ExamInterface",
    "roles": [
      "super_admin",
      "admin",
      "teacher",
      "parent",
      "student",
      "staff"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/exam-interface.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 58
  },
  {
    "id": "legacy-app-exam-detail",
    "template": "app/exam_detail.html",
    "section": "results",
    "title": "Exam Detail",
    "recordType": "ExamDetail",
    "roles": [
      "super_admin",
      "admin",
      "teacher",
      "parent",
      "student",
      "staff"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/exam_detail.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 59
  },
  {
    "id": "legacy-app-exam-retake-list",
    "template": "app/exam_retake_list.html",
    "section": "results",
    "title": "Exam Retake List",
    "recordType": "ExamRetakeList",
    "roles": [
      "super_admin",
      "admin",
      "teacher",
      "parent",
      "student",
      "staff"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/exam_retake_list.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 60
  },
  {
    "id": "legacy-app-exam-scoring-weights",
    "template": "app/exam_scoring_weights.html",
    "section": "results",
    "title": "Exam Scoring Weights",
    "recordType": "ExamScoringWeights",
    "roles": [
      "super_admin",
      "admin",
      "teacher",
      "parent",
      "student",
      "staff"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/exam_scoring_weights.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 61
  },
  {
    "id": "legacy-app-exam-security-report",
    "template": "app/exam_security_report.html",
    "section": "results",
    "title": "Exam Security Report",
    "recordType": "ExamSecurityReport",
    "roles": [
      "super_admin",
      "admin",
      "teacher",
      "parent",
      "student",
      "staff"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/exam_security_report.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 62
  },
  {
    "id": "legacy-app-fees",
    "template": "app/fees.html",
    "section": "finance",
    "title": "Fees",
    "recordType": "Fees",
    "roles": [
      "super_admin",
      "admin",
      "teacher",
      "parent",
      "student",
      "staff"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/fees.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 63
  },
  {
    "id": "legacy-app-grade-detail",
    "template": "app/grade_detail.html",
    "section": "results",
    "title": "Grade Detail",
    "recordType": "GradeDetail",
    "roles": [
      "super_admin",
      "admin",
      "teacher",
      "parent",
      "student",
      "staff"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/grade_detail.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 64
  },
  {
    "id": "legacy-app-inventory",
    "template": "app/inventory.html",
    "section": "operations",
    "title": "Inventory",
    "recordType": "Inventory",
    "roles": [
      "super_admin",
      "admin",
      "teacher",
      "parent",
      "student",
      "staff"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/inventory.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 65
  },
  {
    "id": "legacy-app-late-penalty-dashboard",
    "template": "app/late_penalty_dashboard.html",
    "section": "work",
    "title": "Late Penalty Dashboard",
    "recordType": "LatePenaltyDashboard",
    "roles": [
      "super_admin",
      "admin",
      "teacher",
      "parent",
      "student",
      "staff"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/late_penalty_dashboard.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 66
  },
  {
    "id": "legacy-app-lesson-notes-analysis",
    "template": "app/lesson_notes_analysis.html",
    "section": "academics",
    "title": "Lesson Note Analysis Workspace",
    "recordType": "LessonNotesAnalysis",
    "roles": [
      "super_admin",
      "admin",
      "teacher",
      "parent",
      "student",
      "staff"
    ],
    "layoutOnly": false,
    "summary": "Use the lesson-note analysis workspace to inspect submitted notes and their analysis results.",
    "order": 67
  },
  {
    "id": "legacy-app-manage-exam",
    "template": "app/manage_exam.html",
    "section": "results",
    "title": "Manage Exam",
    "recordType": "ManageExam",
    "roles": [
      "super_admin",
      "admin",
      "teacher",
      "parent",
      "student",
      "staff"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/manage_exam.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 68
  },
  {
    "id": "legacy-app-mark-attendance",
    "template": "app/mark_attendance.html",
    "section": "attendance",
    "title": "Mark Attendance",
    "recordType": "MarkAttendance",
    "roles": [
      "super_admin",
      "admin",
      "teacher",
      "parent",
      "student",
      "staff"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/mark_attendance.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 69
  },
  {
    "id": "legacy-app-parent-account",
    "template": "app/parent-account.html",
    "section": "communication",
    "title": "Parent Account",
    "recordType": "ParentAccount",
    "roles": [
      "parent",
      "super_admin",
      "admin"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/parent-account.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 70
  },
  {
    "id": "legacy-app-parent-analytics",
    "template": "app/parent-analytics.html",
    "section": "intelligence",
    "title": "Parent Analytics",
    "recordType": "ParentAnalytics",
    "roles": [
      "parent",
      "super_admin",
      "admin"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/parent-analytics.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 71
  },
  {
    "id": "legacy-app-parent-communication",
    "template": "app/parent-communication.html",
    "section": "communication",
    "title": "Parent Communication",
    "recordType": "ParentCommunication",
    "roles": [
      "parent",
      "super_admin",
      "admin"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/parent-communication.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 72
  },
  {
    "id": "legacy-app-parent-dashboard",
    "template": "app/parent-dashboard.html",
    "section": "communication",
    "title": "Parent Dashboard",
    "recordType": "ParentDashboard",
    "roles": [
      "parent",
      "super_admin",
      "admin"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/parent-dashboard.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 73
  },
  {
    "id": "legacy-app-parent-engagement",
    "template": "app/parent-engagement.html",
    "section": "communication",
    "title": "Parent Engagement",
    "recordType": "ParentEngagement",
    "roles": [
      "parent",
      "super_admin",
      "admin"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/parent-engagement.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 74
  },
  {
    "id": "legacy-app-parent-inbox",
    "template": "app/parent-inbox.html",
    "section": "communication",
    "title": "Parent Inbox",
    "recordType": "ParentInbox",
    "roles": [
      "parent",
      "super_admin",
      "admin"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/parent-inbox.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 75
  },
  {
    "id": "legacy-app-parent-learning",
    "template": "app/parent-learning.html",
    "section": "communication",
    "title": "Parent Learning",
    "recordType": "ParentLearning",
    "roles": [
      "parent",
      "super_admin",
      "admin"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/parent-learning.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 76
  },
  {
    "id": "legacy-app-parent-meeting-booking",
    "template": "app/parent-meeting-booking.html",
    "section": "communication",
    "title": "Parent Meeting Booking",
    "recordType": "ParentMeetingBooking",
    "roles": [
      "parent",
      "super_admin",
      "admin"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/parent-meeting-booking.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 77
  },
  {
    "id": "legacy-app-parent-notifications",
    "template": "app/parent-notifications.html",
    "section": "communication",
    "title": "Parent Notifications",
    "recordType": "ParentNotifications",
    "roles": [
      "parent",
      "super_admin",
      "admin"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/parent-notifications.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 78
  },
  {
    "id": "legacy-app-parent-pin-purchase",
    "template": "app/parent-pin-purchase.html",
    "section": "finance",
    "title": "Parent Pin Purchase",
    "recordType": "ParentPinPurchase",
    "roles": [
      "parent",
      "super_admin",
      "admin"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/parent-pin-purchase.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 79
  },
  {
    "id": "legacy-app-parent-services",
    "template": "app/parent-services.html",
    "section": "communication",
    "title": "Parent Services",
    "recordType": "ParentServices",
    "roles": [
      "parent",
      "super_admin",
      "admin"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/parent-services.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 80
  },
  {
    "id": "legacy-app-parent-subject-progress",
    "template": "app/parent-subject-progress.html",
    "section": "communication",
    "title": "Parent Subject Progress",
    "recordType": "ParentSubjectProgress",
    "roles": [
      "parent",
      "super_admin",
      "admin"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/parent-subject-progress.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 81
  },
  {
    "id": "legacy-app-parent-today",
    "template": "app/parent-today.html",
    "section": "communication",
    "title": "Parent Today",
    "recordType": "ParentToday",
    "roles": [
      "parent",
      "super_admin",
      "admin"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/parent-today.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 82
  },
  {
    "id": "legacy-app-parent-dashboard-view",
    "template": "app/parent_dashboard_view.html",
    "section": "communication",
    "title": "Parent Dashboard View",
    "recordType": "ParentDashboardView",
    "roles": [
      "parent",
      "super_admin",
      "admin"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/parent_dashboard_view.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 83
  },
  {
    "id": "legacy-app-parent-student-results",
    "template": "app/parent_student_results.html",
    "section": "results",
    "title": "Parent Student Results",
    "recordType": "ParentStudentResults",
    "roles": [
      "parent",
      "super_admin",
      "admin"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/parent_student_results.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 84
  },
  {
    "id": "legacy-app-payroll-payslip",
    "template": "app/payroll-payslip.html",
    "section": "hr",
    "title": "Payroll Payslip",
    "recordType": "PayrollPayslip",
    "roles": [
      "super_admin",
      "admin",
      "teacher",
      "parent",
      "student",
      "staff"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/payroll-payslip.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 85
  },
  {
    "id": "legacy-app-qr-attendance-scanner",
    "template": "app/qr_attendance_scanner.html",
    "section": "attendance",
    "title": "Qr Attendance Scanner",
    "recordType": "QrAttendanceScanner",
    "roles": [
      "super_admin",
      "admin",
      "teacher",
      "parent",
      "student",
      "staff"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/qr_attendance_scanner.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 86
  },
  {
    "id": "legacy-app-qr-attendance-scanner-teacher",
    "template": "app/qr_attendance_scanner_teacher.html",
    "section": "attendance",
    "title": "Qr Attendance Scanner Teacher",
    "recordType": "QrAttendanceScannerTeacher",
    "roles": [
      "teacher",
      "super_admin",
      "admin"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/qr_attendance_scanner_teacher.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 87
  },
  {
    "id": "legacy-app-receipt-list",
    "template": "app/receipt_list.html",
    "section": "finance",
    "title": "Receipt List",
    "recordType": "ReceiptList",
    "roles": [
      "super_admin",
      "admin",
      "teacher",
      "parent",
      "student",
      "staff"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/receipt_list.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 88
  },
  {
    "id": "legacy-app-receipt-print",
    "template": "app/receipt_print.html",
    "section": "finance",
    "title": "Receipt Print",
    "recordType": "ReceiptPrint",
    "roles": [
      "super_admin",
      "admin",
      "teacher",
      "parent",
      "student",
      "staff"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/receipt_print.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 89
  },
  {
    "id": "legacy-app-report",
    "template": "app/report.html",
    "section": "work",
    "title": "Report",
    "recordType": "Report",
    "roles": [
      "super_admin",
      "admin",
      "teacher",
      "parent",
      "student",
      "staff"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/report.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 90
  },
  {
    "id": "legacy-app-reportcard",
    "template": "app/reportcard.html",
    "section": "results",
    "title": "Reportcard",
    "recordType": "Reportcard",
    "roles": [
      "super_admin",
      "admin",
      "teacher",
      "parent",
      "student",
      "staff"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/reportcard.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 91
  },
  {
    "id": "legacy-app-result-checker-verify",
    "template": "app/result-checker-verify.html",
    "section": "finance",
    "title": "Result Checker Verify",
    "recordType": "ResultCheckerVerify",
    "roles": [
      "super_admin",
      "admin",
      "teacher",
      "parent",
      "student",
      "staff"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/result-checker-verify.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 92
  },
  {
    "id": "legacy-app-role-page",
    "template": "app/role-page.html",
    "section": "work",
    "title": "Role Page",
    "recordType": "RolePage",
    "roles": [
      "super_admin",
      "admin",
      "teacher",
      "parent",
      "student",
      "staff"
    ],
    "layoutOnly": true,
    "summary": "Migrated from app/role-page.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 93
  },
  {
    "id": "legacy-app-school-locations",
    "template": "app/school_locations.html",
    "section": "attendance",
    "title": "School Locations",
    "recordType": "SchoolLocations",
    "roles": [
      "super_admin",
      "admin",
      "teacher",
      "parent",
      "student",
      "staff"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/school_locations.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 94
  },
  {
    "id": "legacy-app-staff-penalty-records",
    "template": "app/staff_penalty_records.html",
    "section": "hr",
    "title": "Staff Penalty Records",
    "recordType": "StaffPenaltyRecords",
    "roles": [
      "super_admin",
      "admin",
      "teacher",
      "parent",
      "student",
      "staff"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/staff_penalty_records.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 95
  },
  {
    "id": "legacy-app-staff-penalty-summary",
    "template": "app/staff_penalty_summary.html",
    "section": "hr",
    "title": "Staff Penalty Summary",
    "recordType": "StaffPenaltySummary",
    "roles": [
      "super_admin",
      "admin",
      "teacher",
      "parent",
      "student",
      "staff"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/staff_penalty_summary.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 96
  },
  {
    "id": "legacy-app-student-analytics",
    "template": "app/student-analytics.html",
    "section": "intelligence",
    "title": "Student Analytics",
    "recordType": "StudentAnalytics",
    "roles": [
      "student",
      "teacher",
      "super_admin",
      "admin"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/student-analytics.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 97
  },
  {
    "id": "legacy-app-student-dashboard-actions",
    "template": "app/student-dashboard-actions.html",
    "section": "academics",
    "title": "Student Dashboard Actions",
    "recordType": "StudentDashboardActions",
    "roles": [
      "student",
      "teacher",
      "super_admin",
      "admin"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/student-dashboard-actions.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 98
  },
  {
    "id": "legacy-app-student-dashboard-home",
    "template": "app/student-dashboard-home.html",
    "section": "academics",
    "title": "Student Dashboard Home",
    "recordType": "StudentDashboardHome",
    "roles": [
      "student",
      "teacher",
      "super_admin",
      "admin"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/student-dashboard-home.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 99
  },
  {
    "id": "legacy-app-student-dashboard",
    "template": "app/student-dashboard.html",
    "section": "academics",
    "title": "Student Dashboard",
    "recordType": "StudentDashboard",
    "roles": [
      "student",
      "teacher",
      "super_admin",
      "admin"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/student-dashboard.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 100
  },
  {
    "id": "legacy-app-student-portfolio",
    "template": "app/student-portfolio.html",
    "section": "academics",
    "title": "Student Portfolio",
    "recordType": "StudentPortfolio",
    "roles": [
      "student",
      "teacher",
      "super_admin",
      "admin"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/student-portfolio.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 101
  },
  {
    "id": "legacy-app-student-revision-packs",
    "template": "app/student-revision-packs.html",
    "section": "academics",
    "title": "Student Revision Packs",
    "recordType": "StudentRevisionPacks",
    "roles": [
      "student",
      "teacher",
      "super_admin",
      "admin"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/student-revision-packs.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 102
  },
  {
    "id": "legacy-app-student-study-planner",
    "template": "app/student-study-planner.html",
    "section": "academics",
    "title": "Student Study Planner",
    "recordType": "StudentStudyPlanner",
    "roles": [
      "student",
      "teacher",
      "super_admin",
      "admin"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/student-study-planner.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 103
  },
  {
    "id": "legacy-app-student-task-centre",
    "template": "app/student-task-centre.html",
    "section": "academics",
    "title": "Student Task Centre",
    "recordType": "StudentTaskCentre",
    "roles": [
      "student",
      "teacher",
      "super_admin",
      "admin"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/student-task-centre.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 104
  },
  {
    "id": "legacy-app-studentexamresetpage",
    "template": "app/studentExamResetPage.html",
    "section": "results",
    "title": "StudentExamResetPage",
    "recordType": "StudentExamResetPage",
    "roles": [
      "student",
      "teacher",
      "super_admin",
      "admin"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/studentExamResetPage.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 105
  },
  {
    "id": "legacy-app-student-attendance-sheet",
    "template": "app/student_attendance_sheet.html",
    "section": "attendance",
    "title": "Student Attendance Sheet",
    "recordType": "StudentAttendanceSheet",
    "roles": [
      "student",
      "teacher",
      "super_admin",
      "admin"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/student_attendance_sheet.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 106
  },
  {
    "id": "legacy-app-student-detail",
    "template": "app/student_detail.html",
    "section": "academics",
    "title": "Student Detail",
    "recordType": "StudentDetail",
    "roles": [
      "student",
      "teacher",
      "super_admin",
      "admin"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/student_detail.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 107
  },
  {
    "id": "legacy-app-student-idcard",
    "template": "app/student_idcard.html",
    "section": "academics",
    "title": "Student Idcard",
    "recordType": "StudentIdcard",
    "roles": [
      "student",
      "teacher",
      "super_admin",
      "admin"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/student_idcard.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 108
  },
  {
    "id": "legacy-app-student-qr-code",
    "template": "app/student_qr_code.html",
    "section": "academics",
    "title": "Student QR Code",
    "recordType": "StudentQRCode",
    "roles": [
      "student",
      "teacher",
      "super_admin",
      "admin"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/student_qr_code.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 109
  },
  {
    "id": "legacy-app-students",
    "template": "app/students.html",
    "section": "academics",
    "title": "Students",
    "recordType": "Students",
    "roles": [
      "student",
      "teacher",
      "super_admin",
      "admin"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/students.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 110
  },
  {
    "id": "legacy-app-teacher-analytics",
    "template": "app/teacher-analytics.html",
    "section": "intelligence",
    "title": "Teacher Analytics",
    "recordType": "TeacherAnalytics",
    "roles": [
      "teacher",
      "super_admin",
      "admin"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/teacher-analytics.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 111
  },
  {
    "id": "legacy-app-teacher-attendance-insights",
    "template": "app/teacher-attendance-insights.html",
    "section": "attendance",
    "title": "Teacher Attendance Insights",
    "recordType": "TeacherAttendanceInsights",
    "roles": [
      "teacher",
      "super_admin",
      "admin"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/teacher-attendance-insights.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 112
  },
  {
    "id": "legacy-app-teacher-class-roster",
    "template": "app/teacher-class-roster.html",
    "section": "academics",
    "title": "Teacher Class Roster",
    "recordType": "TeacherClassRoster",
    "roles": [
      "teacher",
      "super_admin",
      "admin"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/teacher-class-roster.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 113
  },
  {
    "id": "legacy-app-teacher-communication",
    "template": "app/teacher-communication.html",
    "section": "communication",
    "title": "Teacher Communication",
    "recordType": "TeacherCommunication",
    "roles": [
      "teacher",
      "super_admin",
      "admin"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/teacher-communication.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 114
  },
  {
    "id": "legacy-app-teacher-cover-requests",
    "template": "app/teacher-cover-requests.html",
    "section": "academics",
    "title": "Teacher Cover Requests",
    "recordType": "TeacherCoverRequests",
    "roles": [
      "teacher",
      "super_admin",
      "admin"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/teacher-cover-requests.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 115
  },
  {
    "id": "legacy-app-teacher-gradebook",
    "template": "app/teacher-gradebook.html",
    "section": "results",
    "title": "Teacher Gradebook",
    "recordType": "TeacherGradebook",
    "roles": [
      "teacher",
      "super_admin",
      "admin"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/teacher-gradebook.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 116
  },
  {
    "id": "legacy-app-teacher-media-library",
    "template": "app/teacher-media-library.html",
    "section": "operations",
    "title": "Teacher Media Library",
    "recordType": "TeacherMediaLibrary",
    "roles": [
      "teacher",
      "super_admin",
      "admin"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/teacher-media-library.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 117
  },
  {
    "id": "legacy-app-teacher-quick-actions",
    "template": "app/teacher-quick-actions.html",
    "section": "academics",
    "title": "Teacher Quick Actions",
    "recordType": "TeacherQuickActions",
    "roles": [
      "teacher",
      "super_admin",
      "admin"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/teacher-quick-actions.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 118
  },
  {
    "id": "legacy-app-teacher-revision-packs",
    "template": "app/teacher-revision-packs.html",
    "section": "academics",
    "title": "Teacher Revision Packs",
    "recordType": "TeacherRevisionPacks",
    "roles": [
      "teacher",
      "super_admin",
      "admin"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/teacher-revision-packs.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 119
  },
  {
    "id": "legacy-app-teacher-workload",
    "template": "app/teacher-workload.html",
    "section": "academics",
    "title": "Teacher Workload",
    "recordType": "TeacherWorkload",
    "roles": [
      "teacher",
      "super_admin",
      "admin"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/teacher-workload.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 120
  },
  {
    "id": "legacy-app-teacher",
    "template": "app/teacher.html",
    "section": "academics",
    "title": "Teacher",
    "recordType": "Teacher",
    "roles": [
      "teacher",
      "super_admin",
      "admin"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/teacher.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 121
  },
  {
    "id": "legacy-app-teacher-attendance-sheet",
    "template": "app/teacher_attendance_sheet.html",
    "section": "attendance",
    "title": "Teacher Attendance Sheet",
    "recordType": "TeacherAttendanceSheet",
    "roles": [
      "teacher",
      "super_admin",
      "admin"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/teacher_attendance_sheet.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 122
  },
  {
    "id": "legacy-app-teacher-qr-code",
    "template": "app/teacher_qr_code.html",
    "section": "academics",
    "title": "Teacher QR Code",
    "recordType": "TeacherQRCode",
    "roles": [
      "teacher",
      "super_admin",
      "admin"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/teacher_qr_code.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 123
  },
  {
    "id": "legacy-app-teacher-reportcards",
    "template": "app/teacher_reportcards.html",
    "section": "results",
    "title": "Teacher Reportcards",
    "recordType": "TeacherReportcards",
    "roles": [
      "teacher",
      "super_admin",
      "admin"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/teacher_reportcards.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 124
  },
  {
    "id": "legacy-app-teacher-security-overview",
    "template": "app/teacher_security_overview.html",
    "section": "academics",
    "title": "Teacher Security Overview",
    "recordType": "TeacherSecurityOverview",
    "roles": [
      "teacher",
      "super_admin",
      "admin"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/teacher_security_overview.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 125
  },
  {
    "id": "legacy-app-teacher-upload-broadsheet",
    "template": "app/teacher_upload_broadsheet.html",
    "section": "results",
    "title": "Teacher Upload Broadsheet",
    "recordType": "TeacherUploadBroadsheet",
    "roles": [
      "teacher",
      "super_admin",
      "admin"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/teacher_upload_broadsheet.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 126
  },
  {
    "id": "legacy-app-teacher-view",
    "template": "app/teacher_view.html",
    "section": "academics",
    "title": "Teacher View",
    "recordType": "TeacherView",
    "roles": [
      "teacher",
      "super_admin",
      "admin"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/teacher_view.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 127
  },
  {
    "id": "legacy-app-term-summary",
    "template": "app/term_summary.html",
    "section": "work",
    "title": "Term Summary",
    "recordType": "TermSummary",
    "roles": [
      "super_admin",
      "admin",
      "teacher",
      "parent",
      "student",
      "staff"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/term_summary.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 128
  },
  {
    "id": "legacy-app-update-student",
    "template": "app/update_student.html",
    "section": "academics",
    "title": "Update Student",
    "recordType": "UpdateStudent",
    "roles": [
      "student",
      "teacher",
      "super_admin",
      "admin"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/update_student.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 129
  },
  {
    "id": "legacy-app-update-teacher",
    "template": "app/update_teacher.html",
    "section": "academics",
    "title": "Update Teacher",
    "recordType": "UpdateTeacher",
    "roles": [
      "teacher",
      "super_admin",
      "admin"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/update_teacher.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 130
  },
  {
    "id": "legacy-app-upload-exam-csv",
    "template": "app/upload_exam_csv.html",
    "section": "results",
    "title": "Upload Exam Csv",
    "recordType": "UploadExamCsv",
    "roles": [
      "super_admin",
      "admin",
      "teacher",
      "parent",
      "student",
      "staff"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/upload_exam_csv.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 131
  },
  {
    "id": "legacy-app-view-school-details",
    "template": "app/view_school_details.html",
    "section": "academics",
    "title": "View School Details",
    "recordType": "ViewSchoolDetails",
    "roles": [
      "super_admin",
      "admin",
      "teacher",
      "parent",
      "student",
      "staff"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/view_school_details.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 132
  },
  {
    "id": "legacy-app-view-students-assignments",
    "template": "app/view_students_assignments.html",
    "section": "academics",
    "title": "View Students Assignments",
    "recordType": "ViewStudentsAssignments",
    "roles": [
      "student",
      "teacher",
      "super_admin",
      "admin"
    ],
    "layoutOnly": false,
    "summary": "Migrated from app/view_students_assignments.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 133
  },
  {
    "id": "legacy-finance-payment-failed",
    "template": "finance/payment_failed.html",
    "section": "finance",
    "title": "Payment Failed",
    "recordType": "PaymentFailed",
    "roles": [
      "super_admin",
      "admin",
      "teacher",
      "parent",
      "student",
      "staff"
    ],
    "layoutOnly": false,
    "summary": "Migrated from finance/payment_failed.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 134
  },
  {
    "id": "legacy-finance-payment-page",
    "template": "finance/payment_page.html",
    "section": "finance",
    "title": "Payment Page",
    "recordType": "PaymentPage",
    "roles": [
      "super_admin",
      "admin",
      "teacher",
      "parent",
      "student",
      "staff"
    ],
    "layoutOnly": false,
    "summary": "Migrated from finance/payment_page.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 135
  },
  {
    "id": "legacy-finance-payment-pending",
    "template": "finance/payment_pending.html",
    "section": "finance",
    "title": "Payment Pending",
    "recordType": "PaymentPending",
    "roles": [
      "super_admin",
      "admin",
      "teacher",
      "parent",
      "student",
      "staff"
    ],
    "layoutOnly": false,
    "summary": "Migrated from finance/payment_pending.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 136
  },
  {
    "id": "legacy-finance-payment-success",
    "template": "finance/payment_success.html",
    "section": "finance",
    "title": "Payment Success",
    "recordType": "PaymentSuccess",
    "roles": [
      "super_admin",
      "admin",
      "teacher",
      "parent",
      "student",
      "staff"
    ],
    "layoutOnly": false,
    "summary": "Migrated from finance/payment_success.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 137
  },
  {
    "id": "legacy-myauth-login",
    "template": "myauth/login.html",
    "section": "work",
    "title": "Login",
    "recordType": "Login",
    "roles": [
      "super_admin",
      "admin",
      "teacher",
      "parent",
      "student",
      "staff"
    ],
    "layoutOnly": false,
    "summary": "Migrated from myauth/login.html; this React route retains the page’s school workflow and stores actions through the Node portal service.",
    "order": 138
  },
  {
    "id": "supplemental-parent-children",
    "template": "supplemental/parent-children.tsx",
    "section": "people",
    "title": "My Children",
    "recordType": "ChildProfile",
    "roles": [
      "parent",
      "admin",
      "super_admin"
    ],
    "layoutOnly": false,
    "summary": "Dedicated My Children workspace added to the React and Node school portal.",
    "order": 139
  },
  {
    "id": "supplemental-parent-meetings",
    "template": "supplemental/parent-meetings.tsx",
    "section": "engagement",
    "title": "Meeting Requests",
    "recordType": "ParentMeetingRequest",
    "roles": [
      "parent",
      "teacher",
      "admin",
      "super_admin"
    ],
    "layoutOnly": false,
    "summary": "Dedicated Meeting Requests workspace added to the React and Node school portal.",
    "order": 140
  },
  {
    "id": "supplemental-parent-notifications",
    "template": "supplemental/parent-notifications.tsx",
    "section": "engagement",
    "title": "Ward Notifications",
    "recordType": "ParentPortalNotification",
    "roles": [
      "parent",
      "admin",
      "super_admin"
    ],
    "layoutOnly": false,
    "summary": "Dedicated Ward Notifications workspace added to the React and Node school portal.",
    "order": 141
  },
  {
    "id": "supplemental-parent-services",
    "template": "supplemental/parent-services.tsx",
    "section": "engagement",
    "title": "Family Services",
    "recordType": "ParentEngagementEvent",
    "roles": [
      "parent",
      "admin",
      "super_admin"
    ],
    "layoutOnly": false,
    "summary": "Dedicated Family Services workspace added to the React and Node school portal.",
    "order": 142
  },
  {
    "id": "supplemental-parent-progress",
    "template": "supplemental/parent-progress.tsx",
    "section": "analytics",
    "title": "Child Progress",
    "recordType": "ParentProgressInsight",
    "roles": [
      "parent",
      "admin",
      "super_admin"
    ],
    "layoutOnly": false,
    "summary": "Dedicated Child Progress workspace added to the React and Node school portal.",
    "order": 143
  },
  {
    "id": "supplemental-parent-pin-purchase",
    "template": "supplemental/parent-pin-purchase.tsx",
    "section": "payments",
    "title": "Result Checker PIN Purchase",
    "recordType": "ResultCheckerPurchase",
    "roles": [
      "parent",
      "admin",
      "super_admin"
    ],
    "layoutOnly": false,
    "summary": "Dedicated Result Checker PIN Purchase workspace added to the React and Node school portal.",
    "order": 144
  },
  {
    "id": "supplemental-parent-fee-statement",
    "template": "supplemental/parent-fee-statement.tsx",
    "section": "payments",
    "title": "Fee Statement",
    "recordType": "Invoice",
    "roles": [
      "parent",
      "admin",
      "super_admin"
    ],
    "layoutOnly": false,
    "summary": "Dedicated Fee Statement workspace added to the React and Node school portal.",
    "order": 145
  },
  {
    "id": "supplemental-student-study-plan",
    "template": "supplemental/student-study-plan.tsx",
    "section": "work",
    "title": "My Study Plan",
    "recordType": "StudentStudyPlan",
    "roles": [
      "student",
      "teacher",
      "admin",
      "super_admin"
    ],
    "layoutOnly": false,
    "summary": "Dedicated My Study Plan workspace added to the React and Node school portal.",
    "order": 146
  },
  {
    "id": "supplemental-student-portfolio",
    "template": "supplemental/student-portfolio.tsx",
    "section": "work",
    "title": "Learning Portfolio",
    "recordType": "StudentPortfolioItem",
    "roles": [
      "student",
      "teacher",
      "admin",
      "super_admin"
    ],
    "layoutOnly": false,
    "summary": "Dedicated Learning Portfolio workspace added to the React and Node school portal.",
    "order": 147
  },
  {
    "id": "supplemental-student-revision-packs",
    "template": "supplemental/student-revision-packs.tsx",
    "section": "work",
    "title": "Revision Packs",
    "recordType": "RevisionPack",
    "roles": [
      "student",
      "teacher",
      "admin",
      "super_admin"
    ],
    "layoutOnly": false,
    "summary": "Dedicated Revision Packs workspace added to the React and Node school portal.",
    "order": 148
  },
  {
    "id": "supplemental-student-learning-materials",
    "template": "supplemental/student-learning-materials.tsx",
    "section": "work",
    "title": "Learning Materials",
    "recordType": "ClassMediaAsset",
    "roles": [
      "student",
      "teacher",
      "parent",
      "admin",
      "super_admin"
    ],
    "layoutOnly": false,
    "summary": "Dedicated Learning Materials workspace added to the React and Node school portal.",
    "order": 149
  },
  {
    "id": "supplemental-student-task-centre",
    "template": "supplemental/student-task-centre.tsx",
    "section": "work",
    "title": "Task Centre",
    "recordType": "StudentTaskLink",
    "roles": [
      "student",
      "teacher",
      "admin",
      "super_admin"
    ],
    "layoutOnly": false,
    "summary": "Dedicated Task Centre workspace added to the React and Node school portal.",
    "order": 150
  },
  {
    "id": "supplemental-student-notifications",
    "template": "supplemental/student-notifications.tsx",
    "section": "engagement",
    "title": "My Notifications",
    "recordType": "ParentPortalNotification",
    "roles": [
      "student",
      "admin",
      "super_admin"
    ],
    "layoutOnly": false,
    "summary": "Dedicated My Notifications workspace added to the React and Node school portal.",
    "order": 151
  },
  {
    "id": "supplemental-student-fee-history",
    "template": "supplemental/student-fee-history.tsx",
    "section": "payments",
    "title": "My Fee History",
    "recordType": "StudentFeeStatement",
    "roles": [
      "student",
      "parent",
      "admin",
      "super_admin"
    ],
    "layoutOnly": false,
    "summary": "Dedicated My Fee History workspace added to the React and Node school portal.",
    "order": 152
  },
  {
    "id": "supplemental-student-messages",
    "template": "supplemental/student-messages.tsx",
    "section": "communication",
    "title": "School Messages",
    "recordType": "StudentCommunication",
    "roles": [
      "student",
      "teacher",
      "admin",
      "super_admin"
    ],
    "layoutOnly": false,
    "summary": "Dedicated School Messages workspace added to the React and Node school portal.",
    "order": 153
  },
  {
    "id": "supplemental-student-progress",
    "template": "supplemental/student-progress.tsx",
    "section": "analytics",
    "title": "My Learning Progress",
    "recordType": "StudentProgressInsight",
    "roles": [
      "student",
      "teacher",
      "parent",
      "admin",
      "super_admin"
    ],
    "layoutOnly": false,
    "summary": "Dedicated My Learning Progress workspace added to the React and Node school portal.",
    "order": 154
  },
  {
    "id": "supplemental-teacher-gradebook",
    "template": "supplemental/teacher-gradebook.tsx",
    "section": "results",
    "title": "Gradebook",
    "recordType": "GradebookBatch",
    "roles": [
      "teacher",
      "admin",
      "super_admin"
    ],
    "layoutOnly": false,
    "summary": "Dedicated Gradebook workspace added to the React and Node school portal.",
    "order": 155
  },
  {
    "id": "supplemental-teacher-workload",
    "template": "supplemental/teacher-workload.tsx",
    "section": "analytics",
    "title": "Teaching Workload",
    "recordType": "TeacherWorkload",
    "roles": [
      "teacher",
      "admin",
      "super_admin"
    ],
    "layoutOnly": false,
    "summary": "Dedicated Teaching Workload workspace added to the React and Node school portal.",
    "order": 156
  },
  {
    "id": "supplemental-teacher-media",
    "template": "supplemental/teacher-media.tsx",
    "section": "operations",
    "title": "Media Library",
    "recordType": "ClassMediaAsset",
    "roles": [
      "teacher",
      "admin",
      "super_admin"
    ],
    "layoutOnly": false,
    "summary": "Dedicated Media Library workspace added to the React and Node school portal.",
    "order": 157
  },
  {
    "id": "supplemental-teacher-revision",
    "template": "supplemental/teacher-revision.tsx",
    "section": "work",
    "title": "Revision Pack Builder",
    "recordType": "RevisionPack",
    "roles": [
      "teacher",
      "admin",
      "super_admin"
    ],
    "layoutOnly": false,
    "summary": "Dedicated Revision Pack Builder workspace added to the React and Node school portal.",
    "order": 158
  },
  {
    "id": "supplemental-admin-permission-profiles",
    "template": "supplemental/admin-permission-profiles.tsx",
    "section": "people",
    "title": "Permission Profiles",
    "recordType": "AdminPermissionProfile",
    "roles": [
      "admin",
      "super_admin"
    ],
    "layoutOnly": false,
    "summary": "Dedicated Permission Profiles workspace added to the React and Node school portal.",
    "order": 159
  },
  {
    "id": "supplemental-admin-decision-analytics",
    "template": "supplemental/admin-decision-analytics.tsx",
    "section": "analytics",
    "title": "Decision Analytics",
    "recordType": "DecisionAnalytics",
    "roles": [
      "admin",
      "super_admin"
    ],
    "layoutOnly": false,
    "summary": "Dedicated Decision Analytics workspace added to the React and Node school portal.",
    "order": 160
  },
  {
    "id": "supplemental-admin-curriculum-scheme",
    "template": "supplemental/admin-curriculum-scheme.tsx",
    "section": "academics",
    "title": "Curriculum & Scheme of Work",
    "recordType": "CurriculumScheme",
    "roles": [
      "admin",
      "super_admin",
      "teacher"
    ],
    "layoutOnly": false,
    "summary": "Create term-by-term subject schemes and check lesson notes against the approved curriculum.",
    "order": 162
  },
  {
    "id": "supplemental-admin-health",
    "template": "supplemental/admin-health.tsx",
    "section": "operations",
    "title": "Service Health",
    "recordType": "ServiceHealthCheck",
    "roles": [
      "admin",
      "super_admin"
    ],
    "layoutOnly": false,
    "summary": "Dedicated Service Health workspace added to the React and Node school portal.",
    "order": 161
  },
  {
    "id": "supplemental-admin-admission-requests",
    "template": "supplemental/admin-admission-requests.tsx",
    "section": "approvals",
    "title": "Admission Requests",
    "recordType": "PublicAdmissionSubmission",
    "roles": ["admin", "super_admin"],
    "layoutOnly": false,
    "summary": "Review admission forms submitted by candidates.",
    "order": 163
  },
  {
    "id": "supplemental-admin-accept-admission",
    "template": "supplemental/admin-accept-admission.tsx",
    "section": "approvals",
    "title": "Accept Admission",
    "recordType": "PublicAdmissionSubmission",
    "roles": ["admin", "super_admin"],
    "layoutOnly": false,
    "summary": "Accept selected candidate admission requests.",
    "order": 164
  },
  {
    "id": "supplemental-active-session-book-list",
    "template": "supplemental/active-session-book-list.tsx",
    "section": "work",
    "title": "Active Session Book List",
    "recordType": "BookList",
    "roles": ["admin", "super_admin", "teacher", "parent", "student"],
    "layoutOnly": false,
    "summary": "Manage and view textbooks for the active academic session and term, with optional cover images.",
    "order": 166
  },
  {
    "id": "supplemental-student-invoice-payments",
    "template": "supplemental/student-invoice-payments.tsx",
    "section": "finance",
    "title": "Student Invoices & Payments",
    "recordType": "StudentInvoicePayments",
    "roles": ["admin", "super_admin", "teacher", "parent", "student"],
    "layoutOnly": false,
    "summary": "Generate student-specific invoices and review payments and balances.",
    "order": 168
  },
  {
    "id": "supplemental-student-class-period-attendance",
    "template": "supplemental/student-class-period-attendance.tsx",
    "section": "attendance",
    "title": "Student Class-Period Attendance",
    "recordType": "StudentClassPeriodAttendance",
    "roles": ["teacher", "admin", "super_admin"],
    "layoutOnly": false,
    "summary": "Mark and review learner attendance by class, subject, date, and teaching period.",
    "order": 167
  },
  {
    "id": "supplemental-admin-teacher-devices",
    "template": "supplemental/admin-teacher-devices.tsx",
    "section": "attendance",
    "title": "Teacher Attendance Devices",
    "recordType": "TeacherAttendanceDevice",
    "roles": ["admin", "super_admin"],
    "layoutOnly": false,
    "summary": "View, unbind, and replace device bindings for teacher phone attendance.",
    "order": 167
  },
  {
    "id": "supplemental-student-cbt",
    "template": "supplemental/student-cbt.tsx",
    "section": "results",
    "title": "CBT Examination Centre",
    "recordType": "StudentCBT",
    "roles": ["student"],
    "layoutOnly": false,
    "summary": "Take approved computer-based examinations with timed navigation and receive submission status and results.",
    "order": 169
  },
  {
    "id": "supplemental-admin-reject-admission",
    "template": "supplemental/admin-reject-admission.tsx",
    "section": "approvals",
    "title": "Reject Admission",
    "recordType": "PublicAdmissionSubmission",
    "roles": ["admin", "super_admin"],
    "layoutOnly": false,
    "summary": "Reject candidate requests with a recorded reason.",
    "order": 165
  },
  {
    "id": "supplemental-admin-cbt-integrity",
    "template": "supplemental/admin-cbt-integrity.tsx",
    "section": "approvals",
    "title": "CBT Anti-Malpractice Centre",
    "recordType": "CBTAntiMalpracticeEvent",
    "roles": ["admin", "super_admin", "teacher"],
    "layoutOnly": false,
    "summary": "Review suspicious CBT activity, device changes, disconnects, timing anomalies, and invigilator decisions.",
    "order": 170
  },
  {
    "id": "supplemental-admin-entrance-exams",
    "template": "supplemental/admin-entrance-exams.tsx",
    "section": "approvals",
    "title": "Entrance Exam Scheduling",
    "recordType": "EntranceExamSchedule",
    "roles": ["admin", "super_admin"],
    "layoutOnly": false,
    "summary": "Schedule entrance examinations, assign candidates, record attendance, and connect outcomes to admission decisions.",
    "order": 171
  },
  {
    "id": "supplemental-e-learning-library",
    "template": "supplemental/e-learning-library.tsx",
    "section": "work",
    "title": "E-learning Library",
    "recordType": "ELearningMaterial",
    "roles": ["admin", "super_admin", "teacher", "parent", "student"],
    "layoutOnly": false,
    "summary": "Organize digital lessons and learning materials by class, subject, term, and curriculum topic.",
    "order": 172
  },
  {
    "id": "supplemental-fee-reminder-delivery",
    "template": "supplemental/fee-reminder-delivery.tsx",
    "section": "finance",
    "title": "Fee Reminder Delivery",
    "recordType": "FeeReminderDelivery",
    "roles": ["admin", "super_admin", "staff"],
    "layoutOnly": false,
    "summary": "Track fee reminder queues, delivery outcomes, retries, and communication history.",
    "order": 173
  },
  {
    "id": "supplemental-inventory-assets",
    "template": "supplemental/inventory-assets.tsx",
    "section": "operations",
    "title": "Inventory & Assets",
    "recordType": "InventoryAsset",
    "roles": ["admin", "super_admin", "staff", "teacher"],
    "layoutOnly": false,
    "summary": "Track textbooks, uniforms, equipment, stock levels, issue/return history, and damaged assets.",
    "order": 174
  }
] as LegacyPage[];

function workflowPriority(page: LegacyPage) {
  const title = page.title.toLowerCase();
  if (/create school|school setup|school registration/.test(title)) return 1;
  if (/school details|view school|profile details/.test(title)) return 2;
  if (/settings|configuration|academic year|term setup/.test(title)) return 5;
  if (/^create |^add |^register |^setup |^configure |^generate /.test(title)) return 10;
  if (/^view |details|directory|list|overview/.test(title)) return 20;
  if (/manage|assign|edit|update|allocate|schedule/.test(title)) return 30;
  if (/upload|import|entry|submit|submission/.test(title)) return 35;
  if (/review|approval|approve|vet|verify|reconcile/.test(title)) return 40;
  if (/publish|activate|release/.test(title)) return 50;
  if (/report|statement|receipt|export|print|pdf|xlsx|csv|analytics/.test(title)) return 60;
  if (/archive|delete|reject|cancel/.test(title)) return 70;
  return 25;
}

export function pageCategory(page: LegacyPage) {
  const title = page.title.toLowerCase();
  if (page.section === "results") {
    if (/template|setting|configure|setup|academic year|term/.test(title)) return "Setup & templates";
    if (/entry|broadsheet|grade|score|mark|assessment/.test(title)) return "Score entry";
    if (/review|approval|approve|verify|moderate|checker/.test(title)) return "Review & approval";
    if (/publish|release|result/.test(title) && !/report card|reportcard/.test(title)) return "Publishing";
    if (/report|statement|export|print|pdf|xlsx|csv/.test(title)) return "Reports & exports";
    return "Student results";
  }
  if (page.section === "academics") {
    if (/create school|school details|setting|configure|academic year|term|department|class|subject|curriculum/.test(title)) return "Setup & curriculum";
    if (/timetable|lesson|scheme|planning|calendar/.test(title)) return "Planning & timetable";
    if (/assignment|assessment|exam|question|test|project|material|resource/.test(title)) return "Teaching & assessment";
    if (/review|approval|approve|vet|publish|moderate/.test(title)) return "Review & publishing";
    if (/report|export|print|analytics/.test(title)) return "Reports & analytics";
    return "Academic records";
  }
  if (page.section === "finance") {
    if (/setting|configure|fee plan|tuition|installment|account/.test(title)) return "Setup & fee plans";
    if (/invoice|payment|receipt|collection|statement/.test(title)) return "Invoices & payments";
    if (/reconcil|match|settlement/.test(title)) return "Reconciliation";
    if (/pin|result checker|scratch/.test(title)) return "Result checker";
    if (/report|export|print|analytics/.test(title)) return "Reports & exports";
    return "Finance records";
  }
  return "General";
}

export function pagesForSection(section: string, role: PortalRole) {
  return legacyPageRegistry
    .filter(page => !page.layoutOnly && page.section === section && page.roles.includes(role))
    .sort((left, right) => workflowPriority(left) - workflowPriority(right) || left.order - right.order || left.title.localeCompare(right.title));
}

export function legacyPageById(id: string) {
  return legacyPageRegistry.find(page => page.id === id);
}

export const pageRegistryStats = { totalTemplates: 161, interactivePages: legacyPageRegistry.filter(page => !page.layoutOnly).length };

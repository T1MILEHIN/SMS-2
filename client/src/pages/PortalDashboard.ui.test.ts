import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const source = readFileSync(resolve(process.cwd(), "client/src/pages/PortalDashboard.tsx"), "utf8");
const layoutSource = readFileSync(resolve(process.cwd(), "client/src/components/PortalDashboardLayout.tsx"), "utf8");
const portalContextSource = readFileSync(resolve(process.cwd(), "client/src/contexts/PortalContext.tsx"), "utf8");
const portalRouterSource = readFileSync(resolve(process.cwd(), "server/routers/portal.ts"), "utf8");
const operationalPanelSource = readFileSync(resolve(process.cwd(), "client/src/components/OperationalFeaturePanel.tsx"), "utf8");

describe("parent academic and attendance workflow wiring", () => {
  it("wires subject detail, learning-centre, and absence explanation features", () => {
    expect(source).toContain("Academic subject deep dive");
    expect(source).toContain("Assignments and learning centre");
    expect(source).toContain("submitAbsenceExplanation");
    expect(source).toContain('accept=".pdf,.jpg,.jpeg,.png"');
    expect(source).toContain("Submit explanation");
  });
});

describe("authentication error recovery", () => {
  it("does not enable portal.me without a token and clears unauthorized stale sessions", () => {
    expect(portalContextSource).toContain("enabled: Boolean(token)");
    expect(portalContextSource).toContain('localStorage.removeItem(TOKEN_KEY)');
    expect(portalContextSource).toContain('sessionStorage.removeItem(SESSION_TOKEN_KEY)');
    expect(portalContextSource).toContain("setToken(null)");
  });
});

describe("dashboard enhancement wiring", () => {
  it("wires the announcement category control and filtered empty-state helper", () => {
    expect(source).toContain("AnnouncementCategorySelect");
    expect(source).toContain("announcementEmptyState");
    expect(source).toContain("announcementCategory");
  });

  it("wires the clamped student pagination control", () => {
    expect(source).toContain("StudentPaginationControls");
    expect(source).toContain("const paginatedStudents = paginateRecords");
  });

  it("wires opt-in loud alert delivery for urgent family notices", () => {
    expect(source).toContain("playPortalLoudAlert");
    expect(source).toContain("Enable loud alerts");
    expect(source).toContain("aria-pressed={loudAlertsEnabled}");
  });

  it("wires accessible role-view transitions and live decision panels", () => {
    expect(source).toContain("view-transition");
    expect(source).toContain("Interactive attendance risk chart");
    expect(source).toContain("Interactive fee installment amount chart");
  });

  it("wires inline approval and chart export actions", () => {
    expect(source).toContain("Approve task");
    expect(source).toContain("Reject task");
    expect(source).toContain("downloadSvgChart");
    expect(source).toContain("printChart");
    expect(source).toContain("downloadCsv");
    expect(source).toContain("reviewNote");
  });
});


describe("approval, export, and search productivity wiring", () => {
  it("exposes CSV export and reviewer-note contracts", () => {
    expect(source).toContain("downloadCsv");
    expect(source).toContain("reviewReason");
    expect(source).toContain("reviewNote");
    expect(source).toContain("Safety or compliance concern");
    expect(source).toContain("Reviewer history");
    expect(source).toContain("downloadPngChart");
    expect(layoutSource).toContain("Save this search filter");
    expect(layoutSource).toContain("savedFilters");
    expect(layoutSource).toContain("event.key === \"/\"");
  });
});

describe("multi-role release wiring", () => {
  it("shows live pending-task and unread-notification counts in the welcome banner", () => {
    expect(source).toContain("pending task");
    expect(source).toContain("unread notification");
    expect(source).toContain("dashboard.data.taskInbox.length");
    expect(source).toContain("unreadAnnouncements.length");
  });

  it("provides administrator workspace role management with guarded grant and revoke actions", () => {
    expect(source).toContain("RoleManagementPanel");
    expect(source).toContain("listWorkspaceUsers");
    expect(source).toContain("assignWorkspaceRole");
    expect(source).toContain("revokeWorkspaceRole");
    expect(source).toContain("Primary roles remain protected");
  });

  it("provides an accessible first-session chooser backed by authorized workspace roles", () => {
    expect(layoutSource).toContain("showRoleChooser");
    expect(layoutSource).toContain("availableWorkspaceRoles");
    expect(layoutSource).toContain('role="dialog"');
    expect(layoutSource).toContain("aria-labelledby=\"role-chooser-title\"");
    expect(layoutSource).toContain("switchWorkspace.mutate");
    expect(layoutSource).toContain("mansaviour-role-chooser-");
  });
});

describe("academic structure administration wiring", () => {
  it("groups active year, term, department, and class-teacher workflows in academic operations", () => {
    expect(source).toContain("Academic structure");
    expect(source).toContain("academicStructure");
    expect(source).toContain("saveAcademicContext");
    expect(source).toContain("createDepartment");
    expect(source).toContain("assignClassTeacher");
    expect(source).toContain("Admin academic operations");
  });

  it("keeps structure mutations administrator-only and prevents duplicate class ownership", () => {
    const routerSource = readFileSync(resolve(process.cwd(), "server/routers/portal.ts"), "utf8");
    expect(routerSource).toContain("requirePortalUser(input.token, [\"super_admin\", \"admin\"])");
    expect(routerSource).toContain("That department already exists.");
    expect(routerSource).toContain("ClassTeacherAssignment");
    expect(routerSource).toContain("status: \"replaced\"");
  });
});

describe("teacher profile and document wiring", () => {
  it("exposes the requested teacher details in People & Roles", () => {
    expect(source).toContain("Teacher profiles & documents");
    expect(source).toContain("Teacher account number");
    expect(source).toContain("Teacher qualification");
    expect(source).toContain("Teacher document file");
    expect(source).toContain("uploadTeacherDocument");
  });

  it("keeps teacher profile updates and documents school-scoped and self-limited for teachers", () => {
    const routerSource = readFileSync(resolve(process.cwd(), "server/routers/portal.ts"), "utf8");
    expect(routerSource).toContain("Teachers can only update their own profile.");
    expect(routerSource).toContain("Teachers can only upload documents to their own profile.");
    expect(routerSource).toContain("10 MB");
    expect(routerSource).toContain("TeacherDocument");
  });
});

describe("map, logo, and teacher import wiring", () => {
  it("exposes coordinate verification and direct school-logo upload controls", () => {
    expect(source).toContain("Interactive school location map");
    expect(source).toContain("Direct school logo upload");
    expect(source).toContain("uploadSchoolLogo");
    expect(source).toContain("Detect current school location");
  });

  it("exposes the bounded CSV import contract and row-level feedback", () => {
    expect(source).toContain("Bulk teacher import");
    expect(source).toContain("importTeachersCsv");
    expect(source).toContain("Maximum 500 rows and 5 MB");
    expect(source).toContain("Row {row.row}");
  });
});

describe("department tuition scope", () => {
  it("shows SSS-only tuition guidance and excludes JSS classes in the UI", () => {
    expect(source).toContain("Department tuition · Senior Secondary only");
    expect(source).toContain("JSS1–JSS3 are deliberately excluded");
    expect(source).toContain("SSS One");
    expect(source).toContain("SSS Three");
  });

  it("keeps the server validation explicit", () => {
    const routerSource = readFileSync(resolve(process.cwd(), "server/routers/portal.ts"), "utf8");
    expect(routerSource).toContain("Department tuition is available only for SSS One");
    expect(routerSource).toContain("JSS1–JSS3 use class or school-level fees");
    expect(routerSource).toContain("finance.department_tuition_created");
  });
});

describe("school sections and subject catalogue", () => {
  it("exposes configurable Nursery, Primary, and College choices", () => {
    expect(source).toContain("Sections & subject catalogue");
    expect(source).toContain("Choose any combination of Nursery, Primary, and College");
    expect(source).toContain("Save school sections");
    expect(source).toContain("Register subject");
  });

  it("keeps subject registration protected by the enabled-section contract", () => {
    const routerSource = readFileSync(resolve(process.cwd(), "server/routers/portal.ts"), "utf8");
    expect(routerSource).toContain("getSchoolSections");
    expect(routerSource).toContain("saveSchoolSections");
    expect(routerSource).toContain("registerSubject");
    expect(routerSource).toContain("Enable the ");
  });
});

describe("multi-template report cards", () => {
  it("exposes multiple section-combination template management", () => {
    expect(source).toContain("Report-card templates");
    expect(source).toContain("Create more than one template");
    expect(source).toContain("Create report-card template");
    expect(source).toContain("Deactivate");
    expect(source).toContain("Activate");
  });

  it("uses server procedures for listing, creating, and changing template status", () => {
    const routerSource = readFileSync(resolve(process.cwd(), "server/routers/portal.ts"), "utf8");
    expect(routerSource).toContain("listReportCardTemplates");
    expect(routerSource).toContain("createReportCardTemplate");
    expect(routerSource).toContain("setReportCardTemplateStatus");
    expect(routerSource).toContain("A report-card template can only target enabled school sections.");
  });
});

describe("searchable subject catalogue", () => {
  it("contains more than 50 grouped subjects and all requested levels", () => {
    const catalogueSource = readFileSync(resolve(process.cwd(), "client/src/lib/subjectCatalog.ts"), "utf8");
    expect((catalogueSource.match(/\{ name:/g) ?? []).length).toBeGreaterThan(50);
    for (const level of ["Creche", "Kindergarten", "Nursery", "Primary", "JSS", "SSS"]) expect(catalogueSource).toContain(`\"${level}\"`);
  });

  it("exposes searchable selection instead of free-text-only entry", () => {
    expect(source).toContain("Search subjects…");
    expect(source).toContain("Subject level");
    expect(source).toContain("Select subject…");
    expect(source).toContain("SUBJECT_CATALOGUE.filter");
  });
});

describe("academic term dropdowns", () => {
  it("defines exactly the three supported terms", () => {
    const termSource = readFileSync(resolve(process.cwd(), "client/src/lib/termOptions.ts"), "utf8");
    expect(termSource).toContain("First Term");
    expect(termSource).toContain("Second Term");
    expect(termSource).toContain("Third Term");
    expect(termSource).toContain("as const");
  });

  it("reuses the shared options in portal term selectors", () => {
    expect(source).toContain("ACADEMIC_TERMS.map");
    expect(source).toContain('aria-label="Academic term"');
    expect(source).toContain('aria-label="Tuition term"');
  });
});

describe("academic advancement controls", () => {
  it("exposes both guarded academic advancement actions", () => {
    expect(source).toContain("Advance to next term");
    expect(source).toContain("Advance to next session");
    expect(source).toContain("Historical records will remain unchanged.");
    expect(source).toContain("window.confirm");
  });

  it("uses protected server procedures for term and session advancement", () => {
    const routerSource = readFileSync(resolve(process.cwd(), "server/routers/portal.ts"), "utf8");
    expect(routerSource).toContain("advanceAcademicTerm");
    expect(routerSource).toContain("advanceAcademicSession");
    expect(routerSource).toContain("academics.term_advanced");
    expect(routerSource).toContain("academics.session_advanced");
    expect(routerSource).toContain("First Term");
  });
});

describe("class teaching attendance", () => {
  it("exposes teacher period logging and admin completion metrics", () => {
    expect(source).toContain("Class teaching attendance");
    expect(source).toContain("Record teaching period");
    expect(source).toContain("Completion");
    expect(source).toContain("Completed periods");
    expect(source).toContain("Exceptions");
  });

  it("supports missed, shortened, substituted, and duplicate-safe server records", () => {
    const routerSource = readFileSync(resolve(process.cwd(), "server/routers/portal.ts"), "utf8");
    expect(routerSource).toContain("teachingAttendance");
    expect(routerSource).toContain("recordTeachingPeriod");
    expect(routerSource).toContain("TeachingPeriodAttendance");
    expect(routerSource).toContain("shortened");
    expect(routerSource).toContain("substituted");
    expect(routerSource).toContain("already has a teaching record");
  });
});

describe("class teaching attendance", () => {
  it("exposes teacher period logging and administrator completion metrics", () => {
    expect(source).toContain("Class teaching attendance");
    expect(source).toContain("Record teaching period");
    expect(source).toContain("Completion");
    expect(source).toContain("Completed periods");
    expect(source).toContain("Exceptions");
  });

  it("supports status exceptions and duplicate-safe server records", () => {
    const routerSource = readFileSync(resolve(process.cwd(), "server/routers/portal.ts"), "utf8");
    expect(routerSource).toContain("teachingAttendance");
    expect(routerSource).toContain("recordTeachingPeriod");
    expect(routerSource).toContain("TeachingPeriodAttendance");
    expect(routerSource).toContain("shortened");
    expect(routerSource).toContain("substituted");
    expect(routerSource).toContain("already has a teaching record");
  });
});

describe("boundary-aware academic advancement", () => {
  it("disables term advancement at Third Term and session advancement before the boundary", () => {
    expect(source).toContain('disabled={busy || !canAdvanceTerm}');
    expect(source).toContain('disabled={busy || !canAdvanceSession}');
    expect(source).toContain("Next-term advancement is disabled at Third Term");
    expect(source).toContain("Next-session advancement becomes available after Third Term");
  });

  it("enforces both boundary rules on the server", () => {
    const routerSource = readFileSync(resolve(process.cwd(), "server/routers/portal.ts"), "utf8");
    expect(routerSource).toContain("The active term is already Third Term");
    expect(routerSource).toContain("only after Third Term is active");
  });
});

describe("school academic naming and optional student identifiers", () => {
  it("keeps stable academic keys while allowing school display aliases", () => {
    expect(source).toMatch(/Academic\s+naming/);
    expect(source).toMatch(/Stable internal\s+keys remain unchanged/);
    const routerSource = readFileSync(resolve(process.cwd(), "server/routers/portal.ts"), "utf8");
    expect(routerSource).toContain("academicNaming");
    expect(routerSource).toContain("saveAcademicName");
    expect(routerSource).toContain("AcademicSubjectAlias");
    expect(routerSource).toContain("AcademicClassAlias");
  });

  it("keeps LIN and NIN optional in the student form payload", () => {
    expect(source).toContain("studentLin");
    expect(source).toContain("studentNin");
    expect(source).toContain("LIN (optional)");
    expect(source).toContain("NIN (optional)");
    expect(source).toContain("lin: studentLin || null");
    expect(source).toContain("nin: studentNin || null");
  });
});

describe("curriculum packs, teaching reports, and timetable import", () => {
  it("exposes reusable curriculum packs grouped from the subject catalogue", () => {
    expect(source).toContain("Curriculum packs");
    expect(source).toMatch(/Save\s+curriculum\s+pack/);
    expect(source).toContain('aria-label="Curriculum pack subjects"');
  });

  it("exposes teacher/date filters and a printable teaching report", () => {
    expect(source).toContain("Printable teaching attendance report");
    expect(source).toContain("Teaching report teacher");
    expect(source).toContain("Teaching report start date");
    expect(source).toContain("Teaching report end date");
    expect(source).toContain("Print report");
  });

  it("exposes bounded timetable CSV import and server-side conflict handling", () => {
    expect(source).toContain("Bulk timetable upload");
    expect(source).toContain("Timetable CSV file");
    const routerSource = readFileSync(resolve(process.cwd(), "server/routers/portal.ts"), "utf8");
    expect(routerSource).toContain("importTimetableCsv");
    expect(routerSource).toContain("Duplicate teacher/class period in this upload.");
    expect(routerSource).toContain("rows.length > 500");
  });
});

describe("teacher geofenced attendance alternative", () => {
  it("exposes the teacher phone link and administrator radius settings", () => {
    expect(source).toContain("Teacher phone attendance link");
    expect(source).toContain("Clock in from this phone");
    expect(source).toContain("Teacher attendance radius");
    expect(source).toContain("Teacher attendance radius in metres");
  });

  it("keeps the server action teacher-only and enforces school distance and replay checks", () => {
    const routerSource = readFileSync(resolve(process.cwd(), "server/routers/portal.ts"), "utf8");
    expect(routerSource).toContain("markTeacherGeoAttendance");
    expect(routerSource).toContain('["teacher"]');
    expect(routerSource).toContain("Location accuracy is too low");
    expect(routerSource).toContain("You are approximately");
    expect(routerSource).toContain("TeacherGeoAttendance");
    expect(routerSource).toContain("Morning attendance already taken.");
    expect(routerSource).toContain("Clock-out opens at");
    expect(routerSource).toContain("saveTeacherAttendanceWindow");
  });
});

describe("teacher attendance time windows", () => {
  it("exposes configurable clock-in, clock-out, and timezone controls", () => {
    expect(source).toContain("Teacher attendance schedule");
    expect(source).toContain("Teacher clock-in start time");
    expect(source).toContain("Teacher clock-in end time");
    expect(source).toContain("Teacher closing time");
    expect(source).toContain("School timezone");
    expect(source).toContain("Clock out");
  });

  it("enforces the morning duplicate message and closing-time gate server-side", () => {
    const routerSource = readFileSync(resolve(process.cwd(), "server/routers/portal.ts"), "utf8");
    expect(routerSource).toContain("Morning attendance already taken.");
    expect(routerSource).toContain("Clock-out opens at");
    expect(routerSource).toContain("Clock in before attempting to clock out.");
    expect(routerSource).toContain("Clock-out attendance already taken.");
    expect(routerSource).toContain("teacher_attendance_window");
  });
});


describe("other student fees workspace", () => {
  it("exposes standard and custom fee categories with notebook details", () => {
    expect(source).toContain("Other student fees");
    expect(source).toContain("Uniform");
    expect(source).toContain("Textbooks");
    expect(source).toContain("Notebooks");
    expect(source).toContain("PTA payment");
    expect(source).toContain("Friday wear");
    expect(source).toContain("Cardigan");
    expect(source).toContain("Custom fee");
    expect(source).toContain("Notebook type");
    expect(source).toContain("Number of pieces");
    expect(source).toContain("Unit price (naira)");
  });

  it("wires fee persistence, active visibility, and enable/disable actions", () => {
    expect(source).toContain("listOtherFees");
    expect(source).toContain("saveOtherFee");
    expect(source).toContain("updateOtherFeeStatus");
    expect(source).toContain("Add applicable fee");
    expect(source).toContain("Disable");
    expect(source).toContain("Enable");
  });
});


describe("subject classification workspace", () => {
  it("exposes Core and Elective/Trade registration choices", () => {
    expect(source).toContain("Subject classification");
    expect(source).toContain("Core subject");
    expect(source).toContain("Elective / Trade subject");
    expect(source).toContain("classification");
  });

  it("persists the classification in the protected registration contract", () => {
    const routerSource = readFileSync(resolve(process.cwd(), "server/routers/portal.ts"), "utf8");
    expect(routerSource).toContain("classification: z.enum([\"core\", \"elective_trade\"])");
    expect(routerSource).toContain("classification: input.classification");
    expect(routerSource).toContain("academic.subject_registered");
  });
});


describe("parent directory workspace", () => {
  it("exposes the requested tabular parent contact fields", () => {
    expect(source).toContain("Parent directory");
    expect(source).toContain("First name");
    expect(source).toContain("Last name");
    expect(source).toContain("Phone number");
    expect(source).toContain("Email address");
    expect(source).toContain("Home address");
    expect(source).toContain("Child / children");
  });

  it("uses the authorized directory procedure and linked-child chips", () => {
    const routerSource = readFileSync(resolve(process.cwd(), "server/routers/portal.ts"), "utf8");
    expect(source).toContain("listParentDirectory");
    expect(source).toContain("parent.children.map");
    expect(routerSource).toContain("listParentDirectory");
    expect(routerSource).toContain("parentStudentLinks");
    expect(routerSource).toContain("homeAddress");
  });
});


describe("parent directory productivity enhancement", () => {
  it("exposes search, sorting, filtered CSV export, editing, and communication actions", () => {
    expect(source).toContain("Search parent directory");
    expect(source).toContain("Export CSV");
    expect(source).toContain("Sort by ");
    expect(source).toContain("Edit details");
    expect(source).toContain("Message");
    expect(source).toContain("Edit parent contact details");
    expect(source).toContain("Message parent");
  });

  it("uses protected parent update and communication procedures", () => {
    const routerSource = readFileSync(resolve(process.cwd(), "server/routers/portal.ts"), "utf8");
    expect(source).toContain("updateParentDirectoryContact");
    expect(source).toContain("createParentDirectoryMessage");
    expect(routerSource).toContain("family.parent_contact_updated");
    expect(routerSource).toContain("communication.parent_message_sent");
  });
});


describe("shared-hosting parent delivery controls", () => {
  it("exposes bounded filters, printing, bulk messaging, and mail/SMS fallbacks", () => {
    expect(source).toContain("Filter parents by class");
    expect(source).toContain("Filter parents by section");
    expect(source).toContain("Filter parents by relationship");
    expect(source).toContain("Print contact sheet");
    expect(source).toContain("Message {selectedIds.length} selected");
    expect(source).toContain("mailto:");
    expect(source).toContain("sms:");
  });

  it("uses in-app bulk delivery without a resident worker", () => {
    const routerSource = readFileSync(resolve(process.cwd(), "server/routers/portal.ts"), "utf8");
    expect(routerSource).toContain("bulkParentNotification");
    expect(routerSource).toContain("max(100)");
    expect(routerSource).toContain('delivery: "in_app"');
  });
});


describe("timetable setup wizard", () => {
  it("exposes school days, periods, break types, frequency, and duration controls", () => {
    expect(source).toContain("Timetable setup wizard");
    expect(source).toContain("Add period");
    expect(source).toContain("Lesson break");
    expect(source).toContain("Times/week");
    expect(source).toContain("Duration");
    expect(source).toContain("Generate preview");
    expect(source).toContain("Save reviewed timetable");
  });
});


describe("timetable usability enhancements", () => {
  it("uses registered catalog data, recalculates times, and exposes filtered print views", () => {
    expect(source).toContain("timetableWizardCatalog");
    expect(source).toContain("Recalculate times");
    expect(source).toContain("Registered teacher and subject lists");
    expect(source).toContain("Print filtered timetable");
    expect(source).toContain("Print timetable by class");
    expect(source).toContain("Print timetable by teacher");
    expect(source).toContain("Print timetable by day");
  });
});


describe("curriculum and scheme-of-work wiring", () => {
  it("exposes administrator term planning and lesson-note alignment controls", () => {
    expect(source).toContain("Curriculum & Scheme of Work");
    expect(source).toContain("Save scheme entry");
    expect(source).toContain("Lesson-note alignment check");
    expect(source).toContain("Aligned with scheme of work");
    const routerSource = readFileSync(resolve(process.cwd(), "server/routers/portal.ts"), "utf8");
    expect(routerSource).toContain("curriculumItems");
    expect(routerSource).toContain("saveCurriculumItem");
    expect(routerSource).toContain("checkLessonNoteAlignment");
    expect(routerSource).toContain("No curriculum entry exists for this subject, class, and term.");
  });
});


describe("assessment operations and examination logistics wiring", () => {
  it("exposes rich authoring fields and stored attachment flow", () => {
    expect(source).toContain("Richer assessment authoring");
    expect(source).toContain("Assessment instructions");
    expect(source).toContain("Assessment answer key");
    expect(source).toContain("Assessment rubric");
    expect(source).toContain("Assessment attachment");
    expect(source).toContain("uploadPortalFile");
  });

  it("exposes submission, grading, scheduling, seating, invigilation, and report actions", () => {
    expect(source).toContain("Submit assignment");
    expect(source).toContain("Save grade and feedback");
    expect(source).toContain("Schedule examination");
    expect(source).toContain("Save seating plan");
    expect(source).toContain("Assign invigilator");
    expect(source).toContain("Download exam report");
    const routerSource = readFileSync(resolve(process.cwd(), "server/routers/portal.ts"), "utf8");
    for (const procedure of ["createAssignmentSubmission", "gradeAssignmentSubmission", "createExamSchedule", "saveExamSeatingPlan", "assignExamInvigilator", "exportExamReport"]) expect(routerSource).toContain(procedure);
  });
});


describe("optional TRCN teacher certificate wiring", () => {
  it("exposes Add Teacher TRCN selection and upload without required validation", () => {
    expect(source).toContain("Add teacher");
    expect(source).toContain("New teacher TRCN certificate type");
    expect(source).toContain("New teacher TRCN certificate number");
    expect(source).toContain("New teacher TRCN certificate file");
    expect(source).toContain("TRCN certificate not supplied");
    expect(source).toContain("Create teacher account");
  });

  it("passes optional TRCN metadata through secure teacher-document upload", () => {
    expect(source).toContain("TRCN Certificate");
    expect(source).toContain("TRCN certificate type");
    expect(source).toContain("certificateType: trcnCertificateType || undefined");
    expect(source).toContain("certificateNumber: trcnCertificateNumber || undefined");
    const routerSource = readFileSync(resolve(process.cwd(), "server/routers/portal.ts"), "utf8");
    expect(routerSource).toContain("certificateType: z.string().trim().max(120).optional()");
    expect(routerSource).toContain("certificateNumber: z.string().trim().max(120).optional()");
    expect(routerSource).toContain('documentKind: input.certificateType ? "TRCN Certificate"');
  });
});


describe("multi-format export wiring", () => {
  it("exposes shared XLSX and print-ready PDF helpers", () => {
    const exportsSource = readFileSync(resolve(process.cwd(), "client/src/lib/chartExports.ts"), "utf8");
    expect(exportsSource).toContain("downloadXlsx");
    expect(exportsSource).toContain("downloadXlsxFromCsv");
    expect(exportsSource).toContain("printRowsAsPdf");
    expect(source).toContain("downloadXlsx");
    expect(source).toContain("printRowsAsPdf");
    expect(source).toContain("Export CSV · XLSX · PDF");
  });
});

describe("school account details and academic date wiring", () => {
  it("exposes session and term date fields in academic structure", () => {
    expect(source).toContain("Session dates");
    expect(source).toContain("Term dates");
    expect(source).toContain("sessionStartDate");
    expect(source).toContain("termEndDate");
  });

  it("exposes school account details with administrator lifecycle controls", () => {
    expect(source).toContain("School account details");
    expect(source).toContain("Add school account");
    expect(source).toContain("Save account changes");
    expect(source).toContain("Delete");
    expect(source).toContain("read-only for");
    expect(source).toContain("parents, teachers, and students");
    const routerSource = readFileSync(resolve(process.cwd(), "server/routers/portal.ts"), "utf8");
    expect(routerSource).toContain("listSchoolAccountDetails");
    expect(routerSource).toContain("saveSchoolAccountDetails");
    expect(routerSource).toContain("deleteSchoolAccountDetails");
    expect(routerSource).toContain('status: "deleted"');
  });
});

describe("student and teacher profile additions", () => {
  it("exposes optional student address, parent email, and profile picture controls", () => {
    expect(source).toContain("Student home address (optional)");
    expect(source).toContain("Parent email address (optional)");
    expect(source).toContain("Student profile picture (optional)");
    expect(source).toContain("uploadStudentProfilePicture");
  });

  it("exposes optional teacher profile picture upload without changing TRCN optionality", () => {
    expect(source).toContain("Teacher profile picture (optional)");
    expect(source).toContain("New teacher profile picture");
    expect(source).toContain("TRCN certificate not supplied");
    const routerSource = readFileSync(resolve(process.cwd(), "server/routers/portal.ts"), "utf8");
    expect(routerSource).toContain("uploadStudentProfilePicture");
    expect(routerSource).toContain("Student profile pictures must be 5 MB or smaller.");
  });
});

describe("notification management and audience wiring", () => {
  it("exposes notification message, target, status, and lifecycle actions", () => {
    expect(source).toContain("Add New Notification");
    expect(source).toContain("Notification message");
    expect(source).toContain("Teachers only");
    expect(source).toContain("Students only");
    expect(source).toContain("Parents only");
    expect(source).toContain("Students and parents");
    expect(source).toContain("Everyone");
    expect(source).toContain("Activate");
    expect(source).toContain("Deactivate");
    expect(source).toContain("Save notification changes");
    expect(source).toContain("Delete");
  });

  it("uses protected school-scoped notification lifecycle procedures", () => {
    const routerSource = readFileSync(resolve(process.cwd(), "server/routers/portal.ts"), "utf8");
    expect(routerSource).toContain("saveNotification");
    expect(routerSource).toContain("setNotificationStatus");
    expect(routerSource).toContain("deleteNotification");
    expect(routerSource).toContain('recordType, \"NotificationRule\"');
    expect(routerSource).toContain('status: \"deleted\"');
  });
});

describe("scratch-card result checker wiring", () => {
  it("exposes administrator controls for enablement and permitted uses", () => {
    expect(source).toContain("Scratch card result checker");
    expect(source).toContain("Enable result checker");
    expect(source).toContain("Permitted uses per PIN");
    expect(source).toContain("Save checker settings");
  });

  it("exposes term/session generation, uploaded PIN viewing, and printing", () => {
    expect(source).toContain("Generate scratch cards");
    expect(source).toContain("PIN term");
    expect(source).toContain("PIN session");
    expect(source).toContain("View uploaded PINs");
    expect(source).toContain("Print PINs");
    expect(source).toContain("Serial number");
    const routerSource = readFileSync(resolve(process.cwd(), "server/routers/portal.ts"), "utf8");
    expect(routerSource).toContain("getResultCheckerSettings");
    expect(routerSource).toContain("updateResultCheckerSettings");
    expect(routerSource).toContain("listResultCheckerPins");
    expect(routerSource).toContain("usesRemaining");
    expect(routerSource).toContain("serialNumber");
  });
});

describe("admission management sub-pages", () => {
  it("registers request, accept, and reject admission pages", () => {
    const registrySource = readFileSync(resolve(process.cwd(), "client/src/lib/pageRegistry.ts"), "utf8");
    expect(registrySource).toContain("supplemental-admin-admission-requests");
    expect(registrySource).toContain("supplemental-admin-accept-admission");
    expect(registrySource).toContain("supplemental-admin-reject-admission");
    expect(source).toContain("Admission Requests");
    expect(source).toContain("Accept Admission");
    expect(source).toContain("Reject Admission");
  });

  it("provides audited admission decision actions and rejection reasons", () => {
    expect(source).toContain("Admission rejection reason");
    expect(source).toContain("Accept admission");
    expect(source).toContain("Reject admission");
    expect(source).toContain("updateRecordStatus");
    const routerSource = readFileSync(resolve(process.cwd(), "server/routers/portal.ts"), "utf8");
    expect(routerSource).toContain("PublicAdmissionSubmission");
    expect(routerSource).toContain("admissions.exported");
  });
});

describe("admission bulk actions and scratch-card print preview", () => {
  it("exposes candidate search, application date filters, row selection, and bulk decisions", () => {
    expect(source).toContain("Search admission candidate");
    expect(source).toContain("Application date from");
    expect(source).toContain("Application date to");
    expect(source).toContain("Bulk accept");
    expect(source).toContain("Bulk reject");
    expect(source).toContain("Select ${record.title}");
    expect(source).toContain("bulkUpdateApprovalStatus");
  });

  it("exposes a PIN print-preview state before printing", () => {
    expect(source).toContain("Print preview");
    expect(source).toContain("Review the visible PIN layout before printing.");
    expect(source).toContain("Close preview");
    expect(source).toContain("Print this list");
    expect(source).toContain("pinPreviewOpen");
  });
});

describe("target-dashboard notification marquee", () => {
  it("uses target-scoped active notifications with an accessible pause control", () => {
    const marquee = readFileSync(resolve(process.cwd(), "client/src/components/NotificationMarquee.tsx"), "utf8");
    expect(marquee).toContain("listRecords");
    expect(marquee).toContain("recordType: \"Notification\"");
    expect(marquee).toContain("aria-label=\"School notifications\"");
    expect(marquee).toContain("Pause notification marquee");
    expect(marquee).toContain("Resume notification marquee");
    expect(marquee).toContain("notification-marquee-track");
    expect(readFileSync(resolve(process.cwd(), "client/src/index.css"), "utf8")).toContain("prefers-reduced-motion: reduce");
  });
});

describe("active-session book list", () => {
  it("registers the grouped book page and optional image upload workflow", () => {
    const registry = readFileSync(resolve(process.cwd(), "client/src/lib/pageRegistry.ts"), "utf8");
    const workspace = readFileSync(resolve(process.cwd(), "client/src/pages/BookListWorkspace.tsx"), "utf8");
    const routerSource = readFileSync(resolve(process.cwd(), "server/routers/portal.ts"), "utf8");
    expect(registry).toContain("Active Session Book List");
    expect(workspace).toContain("Books for the active session");
    expect(workspace).toContain("Upload textbook image (optional)");
    expect(workspace).toContain("imageUrl");
    expect(routerSource).toContain("getAcademicContext");
    expect(routerSource).toContain("listActiveBooks");
    expect(routerSource).toContain("uploadBookImage");
    expect(routerSource).toContain("learning.book_image_uploaded");
  });
});

describe("one-hour unmarked attendance alerts", () => {
  it("keeps the threshold, recipient, parent-contact, and duplicate-safe workflow wired", () => {
    const alertSource = readFileSync(resolve(process.cwd(), "server/attendanceAlerts.ts"), "utf8");
    const indexSource = readFileSync(resolve(process.cwd(), "server/_core/index.ts"), "utf8");
    expect(alertSource).toContain("startMinutes + followUpAfterMinutes");
    expect(alertSource).toContain("AttendanceRiskAlert");
    expect(alertSource).toContain("alertKey");
    expect(alertSource).toContain("parentPhone");
    expect(alertSource).toContain("ClassTeacherAssignment");
    expect(alertSource).toContain("unmarked_alert_created");
    expect(indexSource).toContain("/api/scheduled/attendance-alerts");
    expect(indexSource).toContain("user.isCron");
  });
});

describe("QR attendance parent email delivery", () => {
  it("wires QR attendance to linked-parent SMTP and in-app notifications", () => {
    const routerSource = readFileSync(resolve(process.cwd(), "server/routers/portal.ts"), "utf8");
    const emailSource = readFileSync(resolve(process.cwd(), "server/email.ts"), "utf8");
    expect(routerSource).toContain("notifyLinkedParentsOfAttendance");
    expect(routerSource).toContain("attendance.parent_qr_notifications_processed");
    expect(emailSource).toContain("SMTP_HOST");
    expect(emailSource).toContain("sendAttendanceEmail");
  });
});

describe("separate teacher and student attendance timing", () => {
  it("keeps independent settings procedures and UI panels", () => {
    const routerSource = readFileSync(resolve(process.cwd(), "server/routers/portal.ts"), "utf8");
    const dashboardSource = readFileSync(resolve(process.cwd(), "client/src/pages/PortalDashboard.tsx"), "utf8");
    const alertSource = readFileSync(resolve(process.cwd(), "server/attendanceAlerts.ts"), "utf8");
    expect(routerSource).toContain("teacher_attendance_window");
    expect(routerSource).toContain("student_attendance_window");
    expect(routerSource).toContain("studentAttendanceSettings");
    expect(routerSource).toContain("saveStudentAttendanceWindow");
    expect(dashboardSource).toContain("StudentAttendanceSchedulePanel");
    expect(dashboardSource).toContain("TeacherGeoRadiusPanel");
    expect(alertSource).toContain('eq(portalSettings.key, "student_attendance_window")');
    expect(alertSource).toContain("followUpAfterMinutes");
    expect(alertSource).not.toContain('eq(portalSettings.key, "teacher_attendance_window")');
  });
});

describe("first-time workspace setup button", () => {
  it("does not disable bootstrap submission while setup status loads or reports a database error", () => {
    const source = readFileSync(resolve(process.cwd(), "client/src/pages/Home.tsx"), "utf8");
    expect(source).toContain("const busy = bootstrap.isPending || login.isPending;");
    expect(source).toContain("disabled={busy}");
    expect(source).toContain("Create secure workspace");
  });
});

describe("account recovery and people creation feedback", () => {
  it("wires recovery and live identity checks into the portal UI", () => {
    const homeSource = readFileSync(resolve(process.cwd(), "client/src/pages/Home.tsx"), "utf8");
    const dashboardSource = readFileSync(resolve(process.cwd(), "client/src/pages/PortalDashboard.tsx"), "utf8");
    const routerSource = readFileSync(resolve(process.cwd(), "server/routers/portal.ts"), "utf8");
    expect(homeSource).toContain("requestPasswordReset");
    expect(homeSource).toContain("resetPassword");
    expect(homeSource).toContain("One-time recovery token");
    expect(dashboardSource).toContain("checkUsernameAvailability");
    expect(dashboardSource).toContain("Username is already in use");
    expect(dashboardSource).toContain("This email is already linked to another portal account.");
    expect(routerSource).toContain("AccountRecoveryToken");
    expect(routerSource).toContain("checkEmailAvailability");
  });
});

describe("device-bound teacher phone attendance", () => {
  it("requires enrollment before location-based clock actions", () => {
    const dashboardSource = readFileSync(resolve(process.cwd(), "client/src/pages/PortalDashboard.tsx"), "utf8");
    const routerSource = readFileSync(resolve(process.cwd(), "server/routers/portal.ts"), "utf8");
    expect(dashboardSource).toContain("Enroll this phone");
    expect(dashboardSource).toContain("Enrolled device verified");
    expect(dashboardSource).toContain("deviceKey");
    expect(routerSource).toContain("enrollTeacherAttendanceDevice");
    expect(routerSource).toContain("rebindTeacherAttendanceDevice");
    expect(routerSource).toContain("This phone is not enrolled");
  });
});

describe("teacher device administration", () => {
  it("registers the grouped management page and controls", () => {
    const registry = readFileSync(resolve(process.cwd(), "client/src/lib/pageRegistry.ts"), "utf8");
    const workspace = readFileSync(resolve(process.cwd(), "client/src/pages/TeacherDeviceManagementPanel.tsx"), "utf8");
    expect(registry).toContain("supplemental-admin-teacher-devices");
    expect(workspace).toContain("Replacement history");
    expect(workspace).toContain("Unbind");
    expect(workspace).toContain("Re-bind");
  });
});

describe("student class-period attendance", () => {
  it("registers a role-scoped workspace with roster status controls", () => {
    const registry = readFileSync(resolve(process.cwd(), "client/src/lib/pageRegistry.ts"), "utf8");
    const workspace = readFileSync(resolve(process.cwd(), "client/src/pages/StudentPeriodAttendancePanel.tsx"), "utf8");
    expect(registry).toContain("supplemental-student-class-period-attendance");
    expect(registry).toContain("StudentClassPeriodAttendance");
    expect(workspace).toContain("Student class-period attendance");
    expect(workspace).toContain("Save attendance");
    expect(workspace).toContain("present");
    expect(workspace).toContain("late");
    expect(workspace).toContain("absent");
  });
});

describe("student invoice and payment workspace", () => {
  it("registers the student-specific finance page and payment controls", () => {
    const registry = readFileSync(resolve(process.cwd(), "client/src/lib/pageRegistry.ts"), "utf8");
    const workspace = readFileSync(resolve(process.cwd(), "client/src/pages/StudentInvoicePaymentPanel.tsx"), "utf8");
    expect(registry).toContain("supplemental-student-invoice-payments");
    expect(registry).toContain("StudentInvoicePayments");
    expect(workspace).toContain("Student fees, invoices & payments");
    expect(workspace).toContain("Generate invoice");
    expect(workspace).toContain("Manual payment");
  });
});

describe("student CBT approval-to-availability wiring", () => {
  it("keeps the student workspace gated by published exam content and connected to submission results", () => {
    const routerSource = readFileSync(resolve(process.cwd(), "server/routers/portal.ts"), "utf8");
    const dashboardSource = readFileSync(resolve(process.cwd(), "client/src/pages/PortalDashboard.tsx"), "utf8");
    const workspaceSource = readFileSync(resolve(process.cwd(), "client/src/pages/StudentCbtWorkspace.tsx"), "utf8");
    for (const procedure of ["publishAcademicContent", "listStudentCbtExams", "getStudentCbtExam", "submitStudentCbt", "listStudentCbtResults"]) expect(routerSource).toContain(procedure);
    expect(routerSource).toContain('eq(portalRecords.status, "published")');
    expect(dashboardSource).toContain('recordType === "StudentCBT"');
    expect(workspaceSource).toContain("Only examinations published after school approval appear here.");
    expect(workspaceSource).toContain("Submit examination");
    expect(workspaceSource).toContain("Submission received");
  });
});

describe("class teacher report cards and broadsheet", () => {
  it("exposes class-scoped report cards and admission_no upload controls", () => {
    const routerSource = readFileSync(resolve(process.cwd(), "server/routers/portal.ts"), "utf8");
    const dashboardSource = readFileSync(resolve(process.cwd(), "client/src/pages/PortalDashboard.tsx"), "utf8");
    expect(routerSource).toContain("listClassTeacherReportCards");
    expect(routerSource).toContain("ClassTeacherAssignment");
    expect(routerSource).toContain("Reportcard");
    expect(dashboardSource).toContain("Class report cards");
    expect(dashboardSource).toContain("admission_no");
    expect(dashboardSource).toContain("Confirm and populate report cards");
  });
});

describe("assessment authoring and question import", () => {
  it("exposes Project authoring and validated manual/CSV/XLSX question submission", () => {
    const routerSource = readFileSync(resolve(process.cwd(), "server/routers/portal.ts"), "utf8");
    expect(source).toContain('value="Project"');
    expect(source).toContain("CBT question authoring");
    expect(source).toContain("Upload CBT questions CSV or XLSX");
    expect(source).toContain("Submit questions for Admin vetting");
    expect(routerSource).toContain("importExamQuestions");
    expect(routerSource).toContain("Duplicate question for this examination.");
    expect(routerSource).toContain('author.role === "teacher" ? "pending" : "draft"');
    expect(routerSource).toContain('"Project"');
  });
});

describe("question templates, class directory, and pending assessment alerts", () => {
  it("exposes the requested teacher support workflows", () => {
    const routerSource = readFileSync(resolve(process.cwd(), "server/routers/portal.ts"), "utf8");
    expect(source).toContain("cbt-question-template.csv");
    expect(source).toContain("cbt-question-template.xlsx");
    expect(source).toContain("My class student directory");
    expect(source).toContain("Search class students");
    expect(source).toContain("class-students.xlsx");
    expect(source).toContain("class-students.csv");
    expect(source).toContain("waiting for approval");
    expect(routerSource).toContain("listClassTeacherStudents");
    expect(routerSource).toContain("ClassTeacherAssignment");
  });
});


describe("question option setting preview wiring", () => {
  it("exposes a live student preview for the selected option count", () => {
    expect(source).toContain("Student preview");
    expect(source).toContain("Array.from({ length: questionOptionCount }");
    expect(source).toContain("How a multiple-choice question will appear");
  });

  it("warns before reducing the saved question option limit", () => {
    expect(source).toContain("You are reducing the option limit");
    expect(source).toContain("Existing questions that contain more options may no longer match");
    expect(source).toContain("questionOptionCount < questionOptionSettings.data.optionCount");
  });
});


describe("question impact report controls", () => {
  it("wires subject and difficulty filters with sorting", () => {
    expect(source).toContain("Filter flagged questions by subject");
    expect(source).toContain("Filter flagged questions by difficulty");
    expect(source).toContain("Sort by difficulty");
    expect(source).toContain("listQuestionOptionImpact");
  });

  it("wires bulk repair actions and CSV export", () => {
    expect(source).toContain("Trim selected");
    expect(source).toContain("Reassign selected");
    expect(source).toContain("repairQuestionOptionImpact");
    expect(source).toContain("flagged-question-option-impact.csv");
    expect(source).toContain('anchor.download = "flagged-question-option-impact.csv"');
  });
});


describe("question impact repair safety and export controls", () => {
  it("exposes formatted exports and repair confirmation previews", () => {
    expect(source).toContain("flagged-question-option-impact.xlsx");
    expect(source).toContain("Flagged question option impact report");
    expect(source).toContain("Confirm ");
    expect(source).toContain('pendingRepair.mode === "trim"');
    expect(source).toContain("Before");
    expect(source).toContain("After");
    expect(source).toContain("Preview repair");
  });

  it("exposes undo wiring for the latest bulk repair", () => {
    expect(source).toContain("recent repair");
    expect(source).toContain("Undo {entry.mode}");
    expect(source).toContain("undoQuestionOptionImpact");
    const routerSource = readFileSync(resolve(process.cwd(), "server/routers/portal.ts"), "utf8");
    expect(routerSource).toContain("undoQuestionOptionImpact");
    expect(routerSource).toContain("assessment.question_options_bulk_undo");
  });
});


describe("question repair notifications and audit history", () => {
  it("exposes manual replacement answer selection and warning copy", () => {
    expect(source).toContain("Choose the replacement correct answer");
    expect(source).toContain("current correct answer is among the options");
    expect(source).toContain("replacementCorrectOptions");
  });

  it("exposes teacher notification and administrator audit-history wiring", () => {
    const routerSource = readFileSync(resolve(process.cwd(), "server/routers/portal.ts"), "utf8");
    expect(routerSource).toContain("QuestionRepairNotification");
    expect(routerSource).toContain("listQuestionOptionRepairHistory");
    expect(source).toContain("Question repair audit history");
    expect(source).toContain("Refresh history");
  });
});


describe("teacher repair alert and audit filters", () => {
  it("wires teacher repair notifications to read actions and question review", () => {
    expect(source).toContain("Question review alerts");
    expect(source).toContain("unread repair alert");
    expect(source).toContain("markQuestionRepairNotificationRead");
    expect(source).toContain("portal-repair-focus");
    expect(source).toContain("Open modified question review");
  });

  it("wires administrator repair-history filters", () => {
    expect(source).toContain("Filter repair history by actor ID");
    expect(source).toContain("Filter repair history by action");
    expect(source).toContain("Repair history from date");
    expect(source).toContain("Repair history to date");
    expect(source).toContain("actionType:");
    expect(source).toContain("repairHistoryAction");
  });
});


describe("parent dashboard family experience", () => {
  it("includes the ordered family action, risk, progress, finance, inbox, and calendar sections", () => {
    expect(source).toContain("Family action centre");
    expect(source).toContain("Attendance-risk alerts");
    expect(source).toContain("Academic progress");
    expect(source).toContain("Finance and receipts");
    expect(source).toContain("Communication inbox");
    expect(source).toContain("Parent calendar");
    expect(source).toContain("listStudentReceipts");
    expect(source).toContain("module: \"calendar\"");
  });
});


describe("parent child selection, preferences, and calendar", () => {
  it("wires persistent child selection and alert preferences", () => {
    expect(source).toContain("parent-selected-child");
    expect(source).toContain("listParentChildren");
    expect(source).toContain("getParentAlertPreferences");
    expect(source).toContain("saveParentAlertPreferences");
    expect(source).toContain("Select child profile");
  });

  it("wires administrator risk thresholds and parent calendar export filters", () => {
    expect(source).toContain("getAttendanceRiskSettings");
    expect(source).toContain("saveAttendanceRiskSettings");
    expect(source).toContain("Filter calendar month");
    expect(source).toContain("Filter calendar type");
    expect(source).toContain("Download PDF");
    expect(source).toContain("downloadParentCalendarPdf");
  });
});

describe("assignment resubmission and parent academic export wiring", () => {
  it("exposes teacher-side earlier-attempt comparison and school-scoped history", () => {
    const routerSource = readFileSync(resolve(process.cwd(), "server/routers/portal.ts"), "utf8");
    expect(source).toContain("Resubmission review");
    expect(source).toContain("submissionHistory");
    expect(source).toContain("Earlier attempts remain available for audit");
    expect(routerSource).toContain("listAssignmentSubmissionHistory");
    expect(routerSource).toContain("AssignmentSubmission");
    expect(routerSource).toContain("recordScopeFilters(reviewer, schoolId)");
  });

  it("exposes filtered parent academic PDF and XLSX downloads", () => {
    expect(source).toContain("downloadParentAcademicPdf");
    expect(source).toContain("downloadParentAcademicXlsx");
    expect(source).toContain("academic-performance-report.xlsx");
    expect(source).toContain("Download XLSX");
  });
});

describe("teacher assignment review productivity wiring", () => {
  it("exposes assignment, class, learner, status, and date filters", () => {
    expect(source).toContain("Filter by assignment");
    expect(source).toContain("Filter by class");
    expect(source).toContain("Filter by learner");
    expect(source).toContain("Filter by submission status");
    expect(source).toContain("Review submissions from date");
    expect(source).toContain("Review submissions to date");
    expect(source).toContain("reviewSubmissions");
  });

  it("exposes side-by-side changed-text comparison and exports", () => {
    expect(source).toContain("Side-by-side attempt comparison");
    expect(source).toContain("changed text highlighted");
    expect(source).toContain("renderAttemptDiff");
    expect(source).toContain("Export submission history XLSX");
    expect(source).toContain("Export grading outcomes XLSX");
    expect(source).toContain("assignment-grading-outcomes.xlsx");
  });

  it("keeps the history query protected and school-scoped", () => {
    const routerSource = readFileSync(resolve(process.cwd(), "server/routers/portal.ts"), "utf8");
    expect(routerSource).toContain("listAssignmentSubmissionHistory");
    expect(routerSource).toContain("requirePortalUser(input.token, [\"super_admin\", \"admin\", \"teacher\"])");
    expect(routerSource).toContain("recordScopeFilters(reviewer, schoolId)");
  });
});

describe("scalable assignment review wiring", () => {
  it("uses registered class and learner selectors", () => {
    expect(source).toContain("registeredClassOptions");
    expect(source).toContain("registeredLearnerOptions");
    expect(source).toContain("All learners");
  });

  it("uses server pagination for submission history", () => {
    const routerSource = readFileSync(resolve(process.cwd(), "server/routers/portal.ts"), "utf8");
    expect(routerSource).toContain("pageSize: z.number().int().min(1).max(100).default(25)");
    expect(routerSource).toContain("offset((input.page - 1) * input.pageSize)");
    expect(routerSource).toContain("pageCount");
    expect(source).toContain("submissionHistory.data.pageCount");
    expect(source).toContain("Previous");
    expect(source).toContain("Next");
  });

  it("supports selected export columns and branded XLSX headers", () => {
    const exportSource = readFileSync(resolve(process.cwd(), "client/src/lib/chartExports.ts"), "utf8");
    expect(source).toContain("reviewExportColumns");
    expect(source).toContain("XLSX columns");
    expect(source).toContain("downloadBrandedXlsx");
    expect(exportSource).toContain("downloadBrandedXlsx");
    expect(exportSource).toContain("options.title");
  });
});

describe("review directory, summary, and branded export wiring", () => {
  it("uses server-backed directory search and registered selectors", () => {
    expect(source).toContain("searchAssignmentReviewDirectory.useQuery");
    expect(source).toContain("reviewDirectorySearch");
    expect(source).toContain("registeredClassOptions");
    expect(source).toContain("registeredLearnerOptions");
  });

  it("renders a filtered review queue summary", () => {
    const routerSource = readFileSync(resolve(process.cwd(), "server/routers/portal.ts"), "utf8");
    expect(routerSource).toContain("getAssignmentReviewSummary");
    expect(routerSource).toContain("pending: 0, late: 0, graded: 0, total: 0");
    expect(source).toContain("Review queue summary");
    expect(source).toContain("Pending");
    expect(source).toContain("Late");
    expect(source).toContain("Graded");
  });

  it("adds generated date and logo link metadata to branded XLSX files", () => {
    const exportSource = readFileSync(resolve(process.cwd(), "client/src/lib/chartExports.ts"), "utf8");
    expect(exportSource).toContain("generatedAt");
    expect(exportSource).toContain("School logo");
    expect(exportSource).toContain("Open school logo");
    expect(source).toContain("getSchoolBranding.useQuery");
    expect(source).toContain("logoUrl: reviewBranding.data?.logoUrl");
  });
});


describe("lesson note analyzer verification wiring", () => {
  it("exposes the explicit analysis action and structured review findings", () => {
    const routerSource = readFileSync(resolve(process.cwd(), "server/routers/portal.ts"), "utf8");
    expect(source).toContain("analyzeLessonNote");
    expect(source).toContain('record.recordType === "GeneratedLessonNote"');
    expect(source).toContain("Analyze");
    expect(source).toContain("Lesson note verification");
    expect(source).toContain("correctnessStatus");
    expect(source).toContain("contentErrors");
    expect(source).toContain("formatCompliance");
    expect(source).toContain("requiredSectionsMissing");
    expect(source).toContain("formatOrderIssues");
    expect(source).toContain("corrections");
    expect(routerSource).toContain("standard school lesson-note format");
    expect(routerSource).toContain("verify content correctness and internal consistency");
    expect(routerSource).toContain("latest available lesson-note format");
    expect(routerSource).toContain("school-configured lesson-note format");
  });
});


describe("lesson-note governance wiring", () => {
  it("exposes school-specific ordered format settings and version history", () => {
    const routerSource = readFileSync(resolve(process.cwd(), "server/routers/portal.ts"), "utf8");
    expect(source).toContain("Lesson-note format");
    expect(source).toContain("Save lesson-note format");
    expect(source).toContain("Move ${section} up");
    expect(source).toContain("Version history");
    expect(source).toContain("lessonNoteVersions");
    expect(routerSource).toContain("getLessonNoteFormatSettings");
    expect(routerSource).toContain("saveLessonNoteFormatSettings");
    expect(routerSource).toContain("reviewerAcknowledged");
    expect(routerSource).toContain("before_correction");
    expect(routerSource).toContain("status_${input.status}");
  });

  it("requires explicit acknowledgment when an analyzed lesson note is approved", () => {
    const routerSource = readFileSync(resolve(process.cwd(), "server/routers/portal.ts"), "utf8");
    expect(source).toContain("I have reviewed the analysis");
    expect(source).toContain("acknowledgeCorrections");
    expect(routerSource).toContain("noteAnalyses.length > 0");
    expect(routerSource).toContain("Review the analysis and acknowledge corrections");
  });
});

describe("lesson-note accountability refinements", () => {
  it("wires scoped format templates and side-by-side comparison controls", () => {
    expect(source).toContain("School section (optional)");
    expect(source).toContain("Subject (optional)");
    expect(source).toContain("Class level (optional)");
    expect(source).toContain("Compare version");
    expect(source).toContain("With version");
    expect(source).toContain("lessonNoteDiff");
  });

  it("wires formal reviewer sign-off into printable lesson-note reports", () => {
    expect(source).toContain("Print signed report");
    expect(source).toContain("reviewerSignatureUrl");
    expect(source).toContain("approvalTimestamp");
    const exportSource = readFileSync(resolve(process.cwd(), "client/src/lib/chartExports.ts"), "utf8");
    expect(exportSource).toContain("Reviewed and approved by:");
    expect(exportSource).toContain("class=\"signature\"");
  });
});

describe("public report verification and advanced lesson-note comparison", () => {
  it("registers the public verification page and verification procedure", () => {
    expect(readFileSync(resolve(process.cwd(), "client/src/App.tsx"), "utf8")).toContain("/verify-report");
    const routerSource = readFileSync(resolve(process.cwd(), "server/routers/portal.ts"), "utf8");
    expect(routerSource).toContain("verifyLessonNoteReport");
    expect(routerSource).toContain("verificationCode");
  });

  it("renders a true QR verification URL and corrected-approved highlighting", () => {
    expect(source).toContain("QRCode.toDataURL");
    expect(source).toContain("verify-report?code=");
    expect(source).toContain("lessonNoteDiff(selectedLessonVersionB.content, selectedLessonVersionC.content)");
    expect(readFileSync(resolve(process.cwd(), "client/src/pages/VerifyReport.tsx"), "utf8")).toContain("Verify report");
  });
});

describe("Taberah-inspired operational workflows", () => {
  it("registers all five operational pages with preserved record contracts", () => {
    const registry = readFileSync(resolve(process.cwd(), "client/src/lib/pageRegistry.ts"), "utf8");
    expect(registry).toContain("CBTAntiMalpracticeEvent");
    expect(registry).toContain("EntranceExamSchedule");
    expect(registry).toContain("ELearningMaterial");
    expect(registry).toContain("FeeReminderDelivery");
    expect(registry).toContain("InventoryAsset");
  });

  it("provides structured create controls and keeps module writes permission-aware", () => {
    const panel = readFileSync(resolve(process.cwd(), "client/src/components/OperationalFeaturePanel.tsx"), "utf8");
    expect(panel).toContain("createRecord.useMutation");
    expect(panel).toContain("CBT integrity event");
    expect(panel).toContain("Resource description");
    expect(panel).toContain("Issue/return notes");
    expect(source).toContain("operationalWriteAllowed");
  });
});

describe("Entrance scoring and attachment safeguards", () => {
  it("wires candidate-specific attendance and scoring procedures", () => {
    expect(portalRouterSource).toContain("listEntranceExamCandidates");
    expect(portalRouterSource).toContain("saveEntranceExamCandidateResult");
    expect(portalRouterSource).toContain("candidateSource");
    expect(portalRouterSource).toContain("attendance");
  });

  it("enforces allowed attachment types and a 10 MB limit with client progress feedback", () => {
    expect(portalRouterSource).toContain("attachOperationalFile");
    expect(portalRouterSource).toContain("10 * 1024 * 1024");
    expect(portalRouterSource).toContain("allowedMimeTypes");
    expect(readFileSync(resolve(process.cwd(), "client/src/components/OperationalFeaturePanel.tsx"), "utf8")).toContain("uploadProgress");
  });
});

describe("Entrance reporting and fee-provider configuration", () => {
  it("wires printable entrance result reporting and automated score decisions", () => {
    expect(operationalPanelSource).toContain("printEntranceResults");
    expect(operationalPanelSource).toContain("Print result report");
    expect(portalRouterSource).toContain("saveAdmissionDecisionRules");
    expect(portalRouterSource).toContain("applyAdmissionDecision");
    expect(portalRouterSource).toContain("admissionDecision");
  });

  it("keeps fee-provider metadata configurable without storing raw credentials", () => {
    expect(portalRouterSource).toContain("getFeeDeliveryConfig");
    expect(portalRouterSource).toContain("saveFeeDeliveryConfig");
    expect(portalRouterSource).toContain("credentialReference");
    expect(operationalPanelSource).toContain("Raw credentials remain outside school records");
  });
});

describe("Entrance report logo and upload timing", () => {
  it("wires school logo selection into entrance reporting", () => {
    expect(operationalPanelSource).toContain("uploadSchoolLogo");
    expect(operationalPanelSource).toContain("Choose report logo");
    expect(operationalPanelSource).toContain("schoolLogoUrl");
    expect(portalRouterSource).toContain("school.logo_uploaded");
  });

  it("shows resumable upload progress, pause control, and estimated time remaining", () => {
    expect(operationalPanelSource).toContain("uploadEtaSeconds");
    expect(operationalPanelSource).toContain("Upload paused. Choose the same file again to resume.");
    expect(operationalPanelSource).toContain("about {uploadEtaSeconds");
    expect(operationalPanelSource).toContain("uploadOperationalChunk");
  });
});

describe("teacher dashboard action centre", () => {
  it("exposes every teacher feature as a grouped direct action button", () => {
    expect(source).toContain("All teacher tools");
    expect(source).toContain("Teacher Today & classes");
    expect(source).toContain("Attendance & timetable");
    expect(source).toContain("Academic work");
    expect(source).toContain("CBT, learning & resources");
    expect(source).toContain("Insights & account");
    expect(source).toContain("teacherActionGroups.map");
    expect(source).toContain("onClick={() => navigate(item.href)}");
  });
});

describe("teacher mark attendance workflow", () => {
  it("wires the dashboard action to a concrete teacher register and persistence mutation", () => {
    expect(source).toContain('{ label: "Mark attendance", href: "/portal/attendance" }');
    expect(source).toContain("TeacherAttendanceRegisterPanel");
    expect(source).toContain('moduleId === "attendance"');
    expect(readFileSync(resolve(process.cwd(), "client/src/components/TeacherAttendanceRegisterPanel.tsx"), "utf8")).toContain('recordType: "StudentAttendance"');
    expect(readFileSync(resolve(process.cwd(), "client/src/components/TeacherAttendanceRegisterPanel.tsx"), "utf8")).toContain('attendanceStatus: status');
    expect(readFileSync(resolve(process.cwd(), "client/src/components/TeacherAttendanceRegisterPanel.tsx"), "utf8")).toContain('"Saving…" : "Save"');
  });
});

describe("attendance query limit guard", () => {
  it("requests no more than the server-supported student page size", () => {
    const registerSource = readFileSync(resolve(process.cwd(), "client/src/components/TeacherAttendanceRegisterPanel.tsx"), "utf8");
    expect(registerSource).toContain("teacherAttendanceStudents.useQuery");
    expect(registerSource).not.toContain('recordType: "Student", limit: 200');
  });
});

describe("teacher attendance workspace authorization", () => {
  it("normalizes role values before checking readable and writable modules", () => {
    expect(portalRouterSource).toContain("function normalizedRole(role: string)");
    expect(portalRouterSource).toContain("const normalized = normalizedRole(role)");
    expect(portalRouterSource).toContain('normalized === "teacher"');
    expect(portalRouterSource).toContain('"attendance"');
  });
});

describe("attendance student register visibility", () => {
  it("keeps the people module readable for teachers because attendance loads student records from it", () => {
    expect(portalRouterSource).toContain('normalized === "teacher") return ["people", "academics", "attendance"');
    expect(readFileSync(resolve(process.cwd(), "client/src/components/TeacherAttendanceRegisterPanel.tsx"), "utf8")).toContain("teacherAttendanceStudents.useQuery");
  });
});

describe("attendance register productivity controls", () => {
  it("provides bulk present marking and searchable status filtering", () => {
    const registerSource = readFileSync(resolve(process.cwd(), "client/src/components/TeacherAttendanceRegisterPanel.tsx"), "utf8");
    expect(registerSource).toContain("Mark All Present");
    expect(registerSource).toContain("setStatuses(current => Object.fromEntries(rows.map");
    expect(registerSource).toContain("Search students");
    expect(registerSource).toContain("Filter by status");
    expect(registerSource).toContain("No learners match the current search and filters.");
    expect(registerSource).toContain("Clear filters");
  });
});

describe("attendance class and section productivity controls", () => {
  it("provides dependent class and section selectors plus confirmation before bulk marking", () => {
    const registerSource = readFileSync(resolve(process.cwd(), "client/src/components/TeacherAttendanceRegisterPanel.tsx"), "utf8");
    expect(registerSource).toContain("Filter by class");
    expect(registerSource).toContain("Filter by section");
    expect(registerSource).toContain("setSectionFilter(\"all\")");
    expect(registerSource).toContain("studentClass(student)");
    expect(registerSource).toContain("studentSection(student)");
    expect(registerSource).toContain("Mark all learners present?");
    expect(registerSource).toContain("save those attendance records in one operation");
    expect(registerSource).toContain("AlertDialogTitle");
  });
});

describe("attendance reason, summary, and duplicate protection", () => {
  it("captures reasons, renders summary counters, and uses duplicate-safe save contracts", () => {
    const registerSource = readFileSync(resolve(process.cwd(), "client/src/components/TeacherAttendanceRegisterPanel.tsx"), "utf8");
    const routerSource = readFileSync(resolve(process.cwd(), "server/routers/portal.ts"), "utf8");
    expect(registerSource).toContain("attendanceReason: reason");
    expect(registerSource).toContain("Reason for absence (optional)");
    expect(registerSource).toContain("Reason for lateness (optional)");
    expect(registerSource).toContain("Attendance summary");
    expect(registerSource).toContain("summaryCounts.present");
    expect(registerSource).toContain("summaryCounts.absent");
    expect(registerSource).toContain("summaryCounts.late");
    expect(routerSource).toContain("Attendance has already been submitted for this learner on this date.");
    expect(routerSource).toContain("Attendance has already been submitted for one or more learners on this date.");
  });
});

describe("archive-derived attendance workflow", () => {
  it("keeps the archive attendance contracts visible in server and UI flows", () => {
    const routerSource = readFileSync(resolve(process.cwd(), "server/routers/portal.ts"), "utf8");
    const teacherSource = readFileSync(resolve(process.cwd(), "client/src/components/TeacherAttendanceRegisterPanel.tsx"), "utf8");
    const adminSource = readFileSync(resolve(process.cwd(), "client/src/components/AdminAttendanceCorrectionPanel.tsx"), "utf8");
    expect(routerSource).toContain("adminUpdateAttendanceRecord");
    expect(routerSource).toContain("attendance_settings");
    expect(routerSource).toContain("reasonRequired");
    expect(routerSource).toContain("consecutiveAbsentDays");
    expect(teacherSource).toContain("4+ consecutive absences");
    expect(teacherSource).toContain("getAttendanceSettings");
    expect(adminSource).toContain("Edit record");
    expect(adminSource).toContain("adminUpdateAttendanceRecord");
  });
});

describe("archive-derived notification and QR attendance", () => {
  it("keeps parent absence delivery and QR verification contracts wired", () => {
    const routerSource = readFileSync(resolve(process.cwd(), "server/routers/portal.ts"), "utf8");
    const qrSource = readFileSync(resolve(process.cwd(), "client/src/components/QrAttendanceVerificationPanel.tsx"), "utf8");
    const studentQrSource = readFileSync(resolve(process.cwd(), "client/src/components/StudentAttendanceQrCard.tsx"), "utf8");
    expect(routerSource).toContain("AttendanceNotificationDelivery");
    expect(routerSource).toContain("parent_absence_notifications_queued");
    expect(routerSource).toContain("markStudentQrAttendance");
    expect(routerSource).toContain("locationVerified");
    expect(qrSource).toContain("Verify & mark present");
    expect(studentQrSource).toContain("getStudentAttendanceQrPayload");
  });
});

describe("attendance and operations summary enhancements", () => {
  it("wires camera scanning, geofence feedback, and finance/inventory summaries", () => {
    const routerSource = readFileSync(resolve(process.cwd(), "server/routers/portal.ts"), "utf8");
    const qrSource = readFileSync(resolve(process.cwd(), "client/src/components/QrAttendanceVerificationPanel.tsx"), "utf8");
    const summarySource = readFileSync(resolve(process.cwd(), "client/src/components/FinanceInventorySummaryPanel.tsx"), "utf8");
    expect(routerSource).toContain("attendanceGeofenceStatus");
    expect(qrSource).toContain("getUserMedia");
    expect(qrSource).toContain("Geofence match");
    expect(summarySource).toContain("Low-stock alerts");
    expect(summarySource).toContain("Recent transactions");
  });
});

describe("attendance and finance refinement controls", () => {
  it("keeps the requested archive-derived controls wired", () => {
    const routerSource = readFileSync(resolve(process.cwd(), "server/routers/portal.ts"), "utf8");
    const qrSource = readFileSync(resolve(process.cwd(), "client/src/components/QrAttendanceVerificationPanel.tsx"), "utf8");
    const settingsSource = readFileSync(resolve(process.cwd(), "client/src/pages/PortalDashboard.tsx"), "utf8");
    const operationalSource = readFileSync(resolve(process.cwd(), "client/src/components/OperationalFeaturePanel.tsx"), "utf8");
    const summarySource = readFileSync(resolve(process.cwd(), "client/src/components/FinanceInventorySummaryPanel.tsx"), "utf8");
    expect(routerSource).toContain("listStudentQrAttendanceHistory");
    expect(routerSource).toContain("studentRadiusMeters");
    expect(qrSource).toContain("Camera permission was denied");
    expect(qrSource).toContain("Recent QR scans");
    expect(settingsSource).toContain("Student QR geofence radius");
    expect(operationalSource).toContain("Minimum stock");
    expect(summarySource).toContain("Clear dates");
    expect(summarySource).toContain("fromDate");
  });
});

describe("attendance and finance export refinements", () => {
  it("keeps pagination, threshold editing, and date-range exports wired", () => {
    const qrSource = readFileSync(resolve(process.cwd(), "client/src/components/QrAttendanceVerificationPanel.tsx"), "utf8");
    const operationalSource = readFileSync(resolve(process.cwd(), "client/src/components/OperationalFeaturePanel.tsx"), "utf8");
    const financeSource = readFileSync(resolve(process.cwd(), "client/src/components/FinanceInventorySummaryPanel.tsx"), "utf8");
    const routerSource = readFileSync(resolve(process.cwd(), "server/routers/portal.ts"), "utf8");
    expect(qrSource).toContain("historyPage");
    expect(qrSource).toContain("Previous");
    expect(qrSource).toContain("Next");
    expect(operationalSource).toContain("updateInventoryMinimumStock");
    expect(operationalSource).toContain("Edit threshold");
    expect(financeSource).toContain("workbook.xlsx.writeBuffer");
    expect(financeSource).toContain("Finance transactions");
    expect(routerSource).toContain("pageSize: z.number().int().min(1).max(20)");
  });
});

describe("inventory undo and finance preview refinements", () => {
  it("keeps bulk undo, export preview, autocomplete, and stock filters wired", () => {
    const operationalSource = readFileSync(resolve(process.cwd(), "client/src/components/OperationalFeaturePanel.tsx"), "utf8");
    const financeSource = readFileSync(resolve(process.cwd(), "client/src/components/FinanceInventorySummaryPanel.tsx"), "utf8");
    expect(operationalSource).toContain("undoInventoryUpdates");
    expect(operationalSource).toContain("inventory-suggestions");
    expect(operationalSource).toContain("Filter inventory by stock status");
    expect(financeSource).toContain("Finance export preview");
    expect(financeSource).toContain("School logo preview");
    expect(financeSource).toContain("workbook.addImage");
  });
});

describe("threshold history and finance logo controls", () => {
  it("keeps history exports and configurable logo limits wired", () => {
    const operationalSource = readFileSync(resolve(process.cwd(), "client/src/components/OperationalFeaturePanel.tsx"), "utf8");
    const financeSource = readFileSync(resolve(process.cwd(), "client/src/components/FinanceInventorySummaryPanel.tsx"), "utf8");
    const routerSource = readFileSync(resolve(process.cwd(), "server/routers/portal.ts"), "utf8");
    expect(operationalSource).toContain("exportThresholdHistoryCsv");
    expect(operationalSource).toContain("exportThresholdHistoryPdf");
    expect(financeSource).toContain("saveFinanceExportSettings");
    expect(financeSource).toContain("xlsxLogoWidth");
    expect(financeSource).toContain("pdfLogoWidth");
    expect(routerSource).toContain("listInventoryThresholdHistory");
    expect(routerSource).toContain("FinanceExportSettings");
  });
});

describe("media library workspace", () => {
  it("keeps the school-scoped media controls and upload contract wired", () => {
    const mediaSource = readFileSync(resolve(process.cwd(), "client/src/pages/MediaLibrary.tsx"), "utf8");
    const portalSource = readFileSync(resolve(process.cwd(), "client/src/pages/PortalDashboard.tsx"), "utf8");
    const routerSource = readFileSync(resolve(process.cwd(), "server/routers/portal.ts"), "utf8");
    expect(mediaSource).toContain("Media Library");
    expect(mediaSource).toContain("Search media library");
    expect(mediaSource).toContain("uploadOperationalChunk");
    expect(mediaSource).toContain("deleteMediaLibraryAsset");
    expect(portalSource).toContain("<MediaLibrary token={token} />");
    expect(routerSource).toContain("MediaLibraryAsset");
    expect(routerSource).toContain("deleteMediaLibraryAsset");
  });
});

describe("class roster management", () => {
  it("keeps teacher assignment and student placement forms wired", () => {
    const panelSource = readFileSync(resolve(process.cwd(), "client/src/components/ClassRosterManagementPanel.tsx"), "utf8");
    const routerSource = readFileSync(resolve(process.cwd(), "server/routers/portal.ts"), "utf8");
    expect(panelSource).toContain("Assign Class Roster");
    expect(panelSource).toContain("Add Student to Class");
    expect(panelSource).toContain("updateStudentRosterPlacement");
    expect(panelSource).toContain("ClassTeacherAssignment");
    expect(routerSource).toContain("updateStudentRosterPlacement");
    expect(routerSource).toContain("student_roster_placement_updated");
  });
});

describe("roster enhancement controls", () => {
  it("keeps academic selectors, bulk import preview, and history filters wired", () => {
    const panelSource = readFileSync(resolve(process.cwd(), "client/src/components/ClassRosterManagementPanel.tsx"), "utf8");
    const routerSource = readFileSync(resolve(process.cwd(), "server/routers/portal.ts"), "utf8");
    expect(panelSource).toContain("Select registered class");
    expect(panelSource).toContain("Validation preview");
    expect(panelSource).toContain("Save validated placements");
    expect(panelSource).toContain("Roster history");
    expect(panelSource).toContain("XLSX.read");
    expect(routerSource).toContain("bulkUpdateStudentRosterPlacement");
    expect(routerSource).toContain("listRosterPlacementHistory");
  });
});

describe("view school details enhancement", () => {
  it("keeps school profile, branding, location, result checker, and account sections wired", () => {
    const panelSource = readFileSync(resolve(process.cwd(), "client/src/components/SchoolDetailsPanel.tsx"), "utf8");
    const routerSource = readFileSync(resolve(process.cwd(), "server/routers/portal.ts"), "utf8");
    expect(panelSource).toContain("School profile");
    expect(panelSource).toContain("Contact and location");
    expect(panelSource).toContain("Result checker");
    expect(panelSource).toContain("School bank accounts");
    expect(routerSource).toContain("getSchoolDetails");
  });
});

describe("people query limit guard", () => {
  it("keeps roster lookups within the listRecords maximum", () => {
    const source = readFileSync(resolve(process.cwd(), "client/src/components/ClassRosterManagementPanel.tsx"), "utf8");
    expect(source).toContain('recordType: "Student", limit: 100');
    expect(source).not.toContain('recordType: "Student", limit: 500');
    expect(source).toContain('module: "academics", limit: 100');
    expect(source).not.toContain('module: "academics", limit: 200');
  });
});

describe("add people form", () => {
  it("exposes role selection, contact fields, and the portal create-user wiring", () => {
    const panelSource = readFileSync(resolve(process.cwd(), "client/src/components/AddPeoplePanel.tsx"), "utf8");
    const dashboardSource = readFileSync(resolve(process.cwd(), "client/src/pages/PortalDashboard.tsx"), "utf8");
    const routerSource = readFileSync(resolve(process.cwd(), "server/routers/portal.ts"), "utf8");
    expect(dashboardSource).toContain("<AddPeoplePanel />");
    expect(panelSource).toContain("Add People");
    expect(panelSource).toContain('value="student"');
    expect(panelSource).toContain('value="parent"');
    expect(panelSource).toContain("checkUsernameAvailability");
    expect(routerSource).toContain("phone: z.string().trim().max(40).optional()");
    expect(routerSource).toContain("address: z.string().trim().max(500).optional()");
  });
});

describe("lesson-note navigation labels", () => {
  it("distinguishes submitted notes, administrator review, and analysis workspace", () => {
    const source = readFileSync(resolve(process.cwd(), "client/src/lib/pageRegistry.ts"), "utf8");
    expect(source).toContain('"title": "Submitted Lesson Notes"');
    expect(source).toContain('"title": "Lesson Note Review Queue"');
    expect(source).toContain('"title": "Lesson Note Analysis Workspace"');
    expect(source).not.toContain('"title": "Lesson Notes Analysis"');
  });
});

describe("picture attachment coverage", () => {
  it("keeps profile-picture upload wired to school-scoped storage", () => {
    const peopleSource = readFileSync(resolve(process.cwd(), "client/src/components/AddPeoplePanel.tsx"), "utf8");
    const routerSource = readFileSync(resolve(process.cwd(), "server/routers/portal.ts"), "utf8");
    const booksSource = readFileSync(resolve(process.cwd(), "client/src/pages/BookListWorkspace.tsx"), "utf8");
    expect(peopleSource).toContain("Profile picture (optional)");
    expect(peopleSource).toContain("uploadUserProfilePicture");
    expect(routerSource).toContain("people/${input.userId}/profile-");
    expect(booksSource).toContain("Upload textbook image (optional)");
  });
});

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import PortalDashboardLayout, {
  ModuleTrail,
} from "@/components/PortalDashboardLayout";
import SidebarOrderSettingsPanel from "@/components/SidebarOrderSettingsPanel";
import OperationalFeaturePanel from "@/components/OperationalFeaturePanel";
import StudentAttendanceSchedulePanel from "@/components/StudentAttendanceSchedulePanel";
import TeacherAttendanceRegisterPanel from "@/components/TeacherAttendanceRegisterPanel";
import AdminAttendanceCorrectionPanel from "@/components/AdminAttendanceCorrectionPanel";
import QrAttendanceVerificationPanel from "@/components/QrAttendanceVerificationPanel";
import StudentAttendanceQrCard from "@/components/StudentAttendanceQrCard";
import FinanceInventorySummaryPanel from "@/components/FinanceInventorySummaryPanel";
import BookListWorkspace from "@/pages/BookListWorkspace";
import MediaLibrary from "@/pages/MediaLibrary";
import ClassRosterManagementPanel from "@/components/ClassRosterManagementPanel";
import AddPeoplePanel from "@/components/AddPeoplePanel";
import SchoolDetailsPanel from "@/components/SchoolDetailsPanel";
import TeacherDeviceManagementPanel from "@/pages/TeacherDeviceManagementPanel";
import StudentPeriodAttendancePanel from "@/pages/StudentPeriodAttendancePanel";
import StudentInvoicePaymentPanel from "@/pages/StudentInvoicePaymentPanel";
import StudentCbtWorkspace from "@/pages/StudentCbtWorkspace";
import CbtReviewPanel from "@/pages/CbtReviewPanel";
import {
  AnnouncementCategorySelect,
  StudentPaginationControls,
} from "@/components/PortalEnhancementControls";
import { usePortalSession } from "@/contexts/PortalContext";
import { allModuleItems } from "@/lib/portalNavigation";
import {
  SUBJECT_CATALOGUE,
  SUBJECT_LEVELS,
  type SubjectLevel,
} from "@/lib/subjectCatalog";
import { ACADEMIC_TERMS, type AcademicTerm } from "@/lib/termOptions";
import {
  announcementCategoryMatches,
  announcementEmptyState,
  paginateRecords,
  type AnnouncementCategory,
} from "@/lib/portalEnhancements";
import { legacyPageById, pagesForSection } from "@/lib/pageRegistry";
import { trpc } from "@/lib/trpc";
import { MapView } from "@/components/Map";
import {
  downloadCsv,
  downloadXlsx,
  downloadBrandedXlsx,
  downloadXlsxFromCsv,
  downloadPngChart,
  downloadSvgChart,
  printChart,
  printRowsAsPdf,
} from "@/lib/chartExports";
import {
  ArrowUpRight,
  BellRing,
  BookOpenCheck,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  GraduationCap,
  Landmark,
  Plus,
  UsersRound,
} from "lucide-react";
import { FormEvent, useEffect, useState } from "react";
import QRCode from "qrcode";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useLocation } from "wouter";
import * as XLSX from "xlsx";

const metricStyle = [
  {
    key: "students",
    label: "Learners",
    icon: UsersRound,
    tone: "bg-emerald-50 text-emerald-700",
  },
  {
    key: "classes",
    label: "Active classes",
    icon: GraduationCap,
    tone: "bg-amber-50 text-amber-700",
  },
  {
    key: "invoices",
    label: "Fee records",
    icon: Landmark,
    tone: "bg-sky-50 text-sky-700",
  },
  {
    key: "pendingApprovals",
    label: "Awaiting review",
    icon: CheckCircle2,
    tone: "bg-violet-50 text-violet-700",
  },
] as const;

type TeacherAction = { label: string; href: string };
const teacherActionGroups: Array<{ label: string; items: TeacherAction[] }> = [
  { label: "Teacher Today & classes", items: [{ label: "Teacher Today", href: "/portal/overview" }, { label: "Quick actions", href: "/portal/people" }, { label: "Class roster", href: "/portal/people" }, { label: "Student directory", href: "/portal/people" }] },
  { label: "Attendance & timetable", items: [{ label: "Mark attendance", href: "/portal/attendance" }, { label: "Class-period attendance", href: "/portal/attendance" }, { label: "Teacher attendance sheet", href: "/portal/attendance" }, { label: "Attendance insights", href: "/portal/analytics" }, { label: "QR/device attendance", href: "/portal/attendance" }, { label: "Timetable", href: "/portal/timetable" }, { label: "Teaching workload", href: "/portal/analytics" }] },
  { label: "Academic work", items: [{ label: "Submit lesson note", href: "/portal/academics" }, { label: "Assignments & projects", href: "/portal/academics" }, { label: "CA and examinations", href: "/portal/results" }, { label: "Gradebook", href: "/portal/results" }, { label: "Report cards", href: "/portal/results" }, { label: "Upload broadsheet", href: "/portal/results" }] },
  { label: "CBT, learning & resources", items: [{ label: "CBT questions", href: "/portal/results" }, { label: "Attempt review", href: "/portal/approvals" }, { label: "Media library", href: "/portal/work" }, { label: "Revision packs", href: "/portal/work" }, { label: "Learning materials", href: "/portal/work" }, { label: "Communication", href: "/portal/communication" }] },
  { label: "Insights & account", items: [{ label: "Teacher analytics", href: "/portal/analytics" }, { label: "Notifications", href: "/portal/communication" }, { label: "Cover requests", href: "/portal/operations" }, { label: "Profile & security", href: "/portal/settings" }] },
];
const teacherActionButtons = teacherActionGroups.flatMap(group => group.items);

function LoadingDashboard() {
  return (
    <div className="grid gap-5">
      <Skeleton className="h-32 rounded-3xl" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} className="h-32 rounded-2xl" />
        ))}
      </div>
      <Skeleton className="h-64 rounded-3xl" />
    </div>
  );
}

function assessmentLabels(payload: unknown) {
  const caCount =
    typeof payload === "object" && payload
      ? (payload as { caCount?: number }).caCount
      : 1;
  return caCount === 2 ? ["CA1", "CA2"] : ["CA"];
}
function reportCardSummary(payload: unknown) {
  const data =
    typeof payload === "object" && payload
      ? (payload as {
          reportCardView?: {
            caCount?: number;
            components?: { ca1?: number; ca2?: number };
            continuousAssessmentTotal?: number;
            exam?: number;
            total?: number;
          };
        })
      : {};
  return data.reportCardView;
}

function playPortalLoudAlert() {
  try {
    const AudioContextCtor =
      window.AudioContext ??
      (window as typeof window & { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (AudioContextCtor) {
      const context = new AudioContextCtor();
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.frequency.value = 880;
      gain.gain.setValueAtTime(0.0001, context.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.18, context.currentTime + 0.02);
      gain.gain.exponentialRampToValueAtTime(
        0.0001,
        context.currentTime + 0.45
      );
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start();
      oscillator.stop(context.currentTime + 0.46);
      window.setTimeout(() => void context.close(), 700);
    }
    if ("vibrate" in navigator) navigator.vibrate([180, 90, 180]);
  } catch {
    /* Browser policies may block audio; the visible unread alert remains available. */
  }
}

const DEFAULT_LESSON_NOTE_SECTIONS = [
  "Subject",
  "Class",
  "Term",
  "Week",
  "Date",
  "Topic",
  "Sub-topic",
  "Duration",
  "Previous knowledge",
  "Lesson objectives",
  "Instructional materials",
  "Reference",
  "Introduction",
  "Lesson presentation",
  "Learner activities",
  "Evaluation",
  "Assignment",
  "Conclusion",
  "Teacher reflection",
];

function lessonNoteDiff(left: string, right: string) {
  const leftTokens = left.split(/(\s+)/);
  const rightTokens = right.split(/(\s+)/);
  const max = Math.max(leftTokens.length, rightTokens.length);
  return Array.from({ length: max }, (_, index) => ({ left: leftTokens[index] ?? "", right: rightTokens[index] ?? "", changed: (leftTokens[index] ?? "") !== (rightTokens[index] ?? "") }));
}

const DEFAULT_REVIEW_REASONS = [
  "Meets school requirements",
  "Needs correction",
  "Incomplete evidence",
  "Duplicate submission",
  "Incorrect format",
  "Missing required content",
  "Safety or compliance concern",
];

const PORTAL_ROLE_OPTIONS = [
  "super_admin",
  "admin",
  "teacher",
  "parent",
  "student",
  "staff",
] as const;

function RoleManagementPanel() {
  const { token } = usePortalSession();
  const usersQuery = trpc.portal.listWorkspaceUsers.useQuery(
    { token: token ?? "" },
    { enabled: Boolean(token) }
  );
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);
  const [selectedRole, setSelectedRole] =
    useState<(typeof PORTAL_ROLE_OPTIONS)[number]>("teacher");
  const [notice, setNotice] = useState("");
  const assignRole = trpc.portal.assignWorkspaceRole.useMutation({
    onSuccess: result => {
      setNotice(`${result.role.replaceAll("_", " ")} workspace granted.`);
      void usersQuery.refetch();
    },
  });
  const revokeRole = trpc.portal.revokeWorkspaceRole.useMutation({
    onSuccess: result => {
      setNotice(`${result.role.replaceAll("_", " ")} workspace revoked.`);
      void usersQuery.refetch();
    },
  });
  const selectedUser = usersQuery.data?.users.find(
    item => item.id === selectedUserId
  );
  const busy = assignRole.isPending || revokeRole.isPending;
  return (
    <section
      className="mt-5 rounded-2xl border border-sky-100 bg-sky-50/65 p-4 sm:p-5"
      aria-labelledby="role-management-title"
    >
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
        <div>
          <p
            id="role-management-title"
            className="text-sm font-black text-[var(--school-primary)]"
          >
            Workspace role management
          </p>
          <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-600">
            Give an existing active account an additional workspace, or revoke
            an assignment. Primary roles remain protected and every change is
            audited.
          </p>
        </div>
        <span className="rounded-full bg-white px-3 py-1 text-xs font-black text-sky-800">
          {usersQuery.data?.users.length ?? 0} active accounts
        </span>
      </div>
      {usersQuery.isLoading ? (
        <div className="mt-4 space-y-2">
          <Skeleton className="h-10 rounded-xl" />
          <Skeleton className="h-24 rounded-xl" />
        </div>
      ) : usersQuery.isError ? (
        <p
          className="mt-4 rounded-xl bg-white p-3 text-sm text-red-700"
          role="alert"
        >
          User role assignments could not be loaded. {usersQuery.error.message}
        </p>
      ) : (
        <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
          <label className="text-xs font-bold text-slate-600">
            Select an account
            <select
              value={selectedUserId ?? ""}
              onChange={event => {
                const value = Number(event.target.value);
                setSelectedUserId(value || null);
                setNotice("");
              }}
              className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-800"
              aria-label="Select account for workspace role management"
            >
              <option value="">Choose a user…</option>
              {usersQuery.data?.users.map(item => (
                <option key={item.id} value={item.id}>
                  {item.name} · {item.role.replaceAll("_", " ")}
                </option>
              ))}
            </select>
          </label>
          {selectedUser ? (
            <div className="rounded-xl border border-white bg-white p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="font-black text-slate-800">
                    {selectedUser.name}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {selectedUser.email || selectedUser.username}
                  </p>
                </div>
                <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-black uppercase text-emerald-800">
                  Primary: {selectedUser.role.replaceAll("_", " ")}
                </span>
              </div>
              <p className="mt-3 text-xs font-bold uppercase tracking-wide text-slate-400">
                Authorized workspaces
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {selectedUser.roles.map(role => (
                  <span
                    key={role}
                    className={`rounded-full px-2.5 py-1 text-xs font-bold ${role === selectedUser.role ? "bg-slate-100 text-slate-600" : "bg-sky-100 text-sky-800"}`}
                  >
                    {role.replaceAll("_", " ")}
                    {role === selectedUser.role ? " · primary" : ""}
                  </span>
                ))}
              </div>
              <div className="mt-4 grid gap-2 sm:grid-cols-[1fr_auto] sm:items-end">
                <label className="text-xs font-bold text-slate-600">
                  Workspace to manage
                  <select
                    value={selectedRole}
                    onChange={event =>
                      setSelectedRole(event.target.value as typeof selectedRole)
                    }
                    className="mt-1.5 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
                    aria-label="Workspace role to manage"
                  >
                    {PORTAL_ROLE_OPTIONS.map(role => (
                      <option key={role} value={role}>
                        {role.replaceAll("_", " ")}
                      </option>
                    ))}
                  </select>
                </label>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    size="sm"
                    disabled={busy || selectedRole === selectedUser.role}
                    onClick={() =>
                      token &&
                      assignRole.mutate({
                        token,
                        userId: selectedUser.id,
                        role: selectedRole,
                      })
                    }
                  >
                    {assignRole.isPending ? "Saving…" : "Grant"}
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={
                      busy ||
                      selectedRole === selectedUser.role ||
                      !selectedUser.secondaryRoles.includes(selectedRole)
                    }
                    onClick={() =>
                      token &&
                      revokeRole.mutate({
                        token,
                        userId: selectedUser.id,
                        role: selectedRole,
                      })
                    }
                  >
                    {revokeRole.isPending ? "Revoking…" : "Revoke"}
                  </Button>
                </div>
              </div>
              {notice && (
                <p
                  className="mt-3 text-xs font-bold text-emerald-700"
                  role="status"
                >
                  {notice}
                </p>
              )}
              {(assignRole.error || revokeRole.error) && (
                <p className="mt-3 text-xs font-bold text-red-700" role="alert">
                  {assignRole.error?.message || revokeRole.error?.message}
                </p>
              )}
            </div>
          ) : (
            <p className="rounded-xl bg-white p-4 text-sm text-slate-500">
              Choose an account to review its primary and secondary workspaces.
            </p>
          )}
        </div>
      )}
    </section>
  );
}

function AcademicStructurePanel() {
  const { token } = usePortalSession();
  const [, navigate] = useLocation();
  const structure = trpc.portal.academicStructure.useQuery(
    { token: token ?? "" },
    { enabled: Boolean(token) }
  );
  const [academicYear, setAcademicYear] = useState("");
  const [term, setTerm] = useState<AcademicTerm>("First Term");
  const [sessionStartDate, setSessionStartDate] = useState("");
  const [sessionEndDate, setSessionEndDate] = useState("");
  const [termStartDate, setTermStartDate] = useState("");
  const [termEndDate, setTermEndDate] = useState("");
  const [departmentName, setDepartmentName] = useState("");
  const [departmentDescription, setDepartmentDescription] = useState("");
  const [className, setClassName] = useState("");
  const [teacherId, setTeacherId] = useState("");
  const [department, setDepartment] = useState("");
  const [classSection, setClassSection] = useState<"creche" | "kindergarten" | "nursery" | "primary" | "jss" | "sss">("jss");
  const [classLevel, setClassLevel] = useState("JSS 1");
  const [classArm, setClassArm] = useState("A");
  const classLevels: Record<typeof classSection, string[]> = {
    creche: ["Creche"],
    kindergarten: ["Kindergarten 1", "Kindergarten 2"],
    nursery: ["Nursery 1", "Nursery 2", "Nursery 3"],
    primary: ["Primary 1", "Primary 2", "Primary 3", "Primary 4", "Primary 5", "Primary 6"],
    jss: ["JSS 1", "JSS 2", "JSS 3"],
    sss: ["SSS 1", "SSS 2", "SSS 3"],
  };
  const [notice, setNotice] = useState("");
  useEffect(() => {
    if (structure.data?.context) {
      setAcademicYear(structure.data.context.academicYear);
      setTerm((structure.data.context.term as typeof term) || "First Term");
      setSessionStartDate(structure.data.context.sessionStartDate ?? "");
      setSessionEndDate(structure.data.context.sessionEndDate ?? "");
      setTermStartDate(structure.data.context.termStartDate ?? "");
      setTermEndDate(structure.data.context.termEndDate ?? "");
    }
  }, [structure.data?.context]);
  const saveContext = trpc.portal.saveAcademicContext.useMutation({
    onSuccess: result => {
      setNotice(
        `Academic context saved for ${result.academicYear}, ${result.term}.`
      );
      void structure.refetch();
    },
  });
  const advanceTerm = trpc.portal.advanceAcademicTerm.useMutation({
    onSuccess: result => {
      setNotice(`Advanced to ${result.term}.`);
      void structure.refetch();
    },
  });
  const advanceSession = trpc.portal.advanceAcademicSession.useMutation({
    onSuccess: result => {
      setNotice(
        `Advanced to academic session ${result.academicYear}, First Term.`
      );
      void structure.refetch();
    },
  });
  const createDepartment = trpc.portal.createDepartment.useMutation({
    onSuccess: result => {
      setDepartmentName("");
      setDepartmentDescription("");
      setNotice(`${result.name} department created.`);
      void structure.refetch();
    },
  });
  const createClass = trpc.portal.createClass.useMutation({
    onSuccess: result => {
      setNotice(`${result.className} class created for ${academicYear}, ${term}.`);
      void structure.refetch();
    },
  });
  const assignTeacher = trpc.portal.assignClassTeacher.useMutation({
    onSuccess: result => {
      setClassName("");
      setTeacherId("");
      setNotice(
        `${result.teacherName} is now class teacher for ${result.className}.`
      );
      void structure.refetch();
    },
  });
  const busy =
    saveContext.isPending ||
    advanceTerm.isPending ||
    advanceSession.isPending ||
    createDepartment.isPending ||
    createClass.isPending ||
    assignTeacher.isPending;
  const canAdvanceTerm = term !== "Third Term";
  const canAdvanceSession =
    term === "Third Term" && /^\d{4}\s*\/\s*\d{4}$/.test(academicYear.trim());
  if (structure.isLoading)
    return (
      <section className="mb-6 rounded-2xl border border-emerald-100 bg-emerald-50/60 p-5">
        <Skeleton className="h-8 w-56 rounded-xl" />
        <Skeleton className="mt-3 h-24 rounded-xl" />
      </section>
    );
  if (structure.isError)
    return (
      <section
        className="mb-6 rounded-2xl border border-red-100 bg-red-50 p-5 text-sm text-red-700"
        role="alert"
      >
        Academic structure could not be loaded. {structure.error.message}
      </section>
    );
  return (
    <section
      className="mb-6 rounded-[24px] border border-emerald-100 bg-emerald-50/55 p-5 sm:p-6"
      aria-labelledby="academic-structure-title"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[.18em] text-[var(--school-accent)]">
            Admin academic operations
          </p>
          <h3
            id="academic-structure-title"
            className="mt-2 text-xl font-black tracking-tight text-[var(--school-primary)]"
          >
            Academic structure
          </h3>
          <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-600">
            Set the school’s active year and term, organise departments, and
            assign one accountable class teacher per class.
          </p>
        </div>
        <span className="rounded-full bg-white px-3 py-1 text-xs font-black text-[var(--school-primary)]">
          {structure.data?.context.academicYear || "No year set"} ·{" "}
          {structure.data?.context.term || "No term set"}
        </span>
      </div>
      <div className="mt-5 rounded-2xl border border-emerald-100 bg-white p-4 sm:p-5" aria-labelledby="setup-guide-title">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[.16em] text-emerald-700">First time here?</p>
            <h4 id="setup-guide-title" className="mt-1 text-lg font-black text-slate-900">Your school setup, step by step</h4>
            <p className="mt-1 text-sm text-slate-600">Complete these in order. You can return to any step later; saved records stay in place.</p>
          </div>
          <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">{[Boolean(structure.data?.context.academicYear), Boolean(structure.data?.classes.length), Boolean(structure.data?.teachers.length), Boolean(structure.data?.studentCount), Boolean(structure.data?.assignments.length)].filter(Boolean).length} of 5 essentials complete</span>
        </div>
        <ol className="mt-4 grid gap-2 sm:grid-cols-2 xl:grid-cols-5">
          {[
            { title: "1. Set session and term", detail: "Use a session such as 2026/2027, then choose First, Second, or Third Term.", done: Boolean(structure.data?.context.academicYear), action: () => document.getElementById("academic-session-form")?.scrollIntoView({ behavior: "smooth", block: "center" }), label: "Set session" },
            { title: "2. Create classes and arms", detail: "Create each arm separately, such as JSS 1 A and JSS 1 B.", done: Boolean(structure.data?.classes.length), action: () => document.getElementById("class-arms-form")?.scrollIntoView({ behavior: "smooth", block: "center" }), label: "Create classes" },
            { title: "3. Add teachers", detail: "Create teacher accounts before assigning class teachers.", done: Boolean(structure.data?.teachers.length), action: () => navigate("/portal/academics/pages/legacy-app-add-teacher"), label: "Add teachers" },
            { title: "4. Enrol students", detail: "Register students and place them in the correct class and arm.", done: Boolean(structure.data?.studentCount), action: () => navigate("/portal/academics/pages/legacy-app-add-students"), label: "Add students" },
            { title: "5. Assign class teachers", detail: "Give each class arm a teacher responsible for its daily coordination.", done: Boolean(structure.data?.assignments.length), action: () => document.getElementById("class-teacher-form")?.scrollIntoView({ behavior: "smooth", block: "center" }), label: "Assign teachers" },
          ].map(step => <li key={step.title} className="flex min-w-0 flex-col rounded-xl bg-slate-50 p-3">
            <div className="flex items-center justify-between gap-2"><p className="text-sm font-black text-slate-800">{step.title}</p><span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-black ${step.done ? "bg-emerald-100 text-emerald-800" : "bg-white text-slate-500"}`}>{step.done ? "Done" : "Next"}</span></div>
            <p className="mt-1 flex-1 text-xs leading-5 text-slate-600">{step.detail}</p>
            <Button type="button" variant="outline" size="sm" className="mt-3 w-full" onClick={step.action}>{step.label}</Button>
          </li>)}
        </ol>
        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-slate-100 pt-3 text-xs text-slate-600">
          <span><strong>Next:</strong> Set up departments and subjects, then schemes of work.</span>
          <button type="button" className="font-bold text-emerald-800 underline underline-offset-2" onClick={() => document.getElementById("academic-departments-form")?.scrollIntoView({ behavior: "smooth", block: "center" })}>Departments</button>
          <button type="button" className="font-bold text-emerald-800 underline underline-offset-2" onClick={() => navigate("/portal/academics/pages/supplemental-admin-curriculum-scheme")}>Subjects and curriculum</button>
        </div>
      </div>
      <div className="mt-5 grid gap-4 xl:grid-cols-3">
        <form
          id="academic-session-form"
          className="rounded-2xl border border-white bg-white p-4"
          onSubmit={event => {
            event.preventDefault();
            if (token)
              saveContext.mutate({
                token,
                academicYear,
                term,
                sessionStartDate,
                sessionEndDate,
                termStartDate,
                termEndDate,
              });
          }}
        >
          <p className="font-black text-slate-800">Academic year & term</p>
          <p className="mt-1 text-xs leading-5 text-slate-500">
            This context is used by new academic workflows and audit records.
          </p>
          <input
            required
            value={academicYear}
            onChange={event => setAcademicYear(event.target.value)}
            className="mt-3 h-10 w-full rounded-xl border border-slate-200 px-3 text-sm"
            placeholder="2026/2027"
            aria-label="Academic year"
          />
          <select
            value={term}
            onChange={event => setTerm(event.target.value as typeof term)}
            className="mt-2 h-10 w-full rounded-xl border border-slate-200 px-3 text-sm"
            aria-label="Academic term"
          >
            {ACADEMIC_TERMS.map(option => (
              <option key={option}>{option}</option>
            ))}
          </select>
          <div className="mt-3 rounded-xl bg-slate-50 p-3">
            <p className="text-xs font-black uppercase tracking-wide text-slate-500">
              Session dates
            </p>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              <label className="text-xs font-bold text-slate-600">
                Starting day
                <input
                  type="date"
                  value={sessionStartDate}
                  onChange={event => setSessionStartDate(event.target.value)}
                  className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
                  aria-label="Session starting day"
                />
              </label>
              <label className="text-xs font-bold text-slate-600">
                Ending date
                <input
                  type="date"
                  value={sessionEndDate}
                  onChange={event => setSessionEndDate(event.target.value)}
                  className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
                  aria-label="Session ending date"
                />
              </label>
            </div>
          </div>
          <div className="mt-3 rounded-xl bg-slate-50 p-3">
            <p className="text-xs font-black uppercase tracking-wide text-slate-500">
              Term dates
            </p>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              <label className="text-xs font-bold text-slate-600">
                Starting day
                <input
                  type="date"
                  value={termStartDate}
                  onChange={event => setTermStartDate(event.target.value)}
                  className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
                  aria-label="Term starting day"
                />
              </label>
              <label className="text-xs font-bold text-slate-600">
                Ending date
                <input
                  type="date"
                  value={termEndDate}
                  onChange={event => setTermEndDate(event.target.value)}
                  className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
                  aria-label="Term ending date"
                />
              </label>
            </div>
          </div>
          <Button
            className="mt-3 w-full rounded-xl bg-[var(--school-primary)]"
            type="submit"
            disabled={busy}
          >
            {saveContext.isPending ? "Saving…" : "Save active context"}
          </Button>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            <Button
              type="button"
              variant="outline"
              disabled={busy || !canAdvanceTerm}
              title={
                !canAdvanceTerm
                  ? "Third Term is active; advance to the next session instead."
                  : undefined
              }
              onClick={() => {
                if (
                  token &&
                  window.confirm(
                    `Advance from ${term} to the next term? Historical records will remain unchanged.`
                  )
                )
                  advanceTerm.mutate({ token });
              }}
            >
              {advanceTerm.isPending
                ? "Advancing term…"
                : "Advance to next term"}
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={busy || !canAdvanceSession}
              title={
                !canAdvanceSession
                  ? "Advance the session only when Third Term is active and the year is YYYY/YYYY."
                  : undefined
              }
              onClick={() => {
                if (
                  token &&
                  window.confirm(
                    `Advance from ${academicYear || "the current session"} to the next academic session? This starts First Term and preserves historical records.`
                  )
                )
                  advanceSession.mutate({ token });
              }}
            >
              {advanceSession.isPending
                ? "Advancing session…"
                : "Advance to next session"}
            </Button>
          </div>
          <p className="mt-2 text-xs leading-5 text-slate-500">
            {canAdvanceTerm
              ? "Next-term advancement is available."
              : "Next-term advancement is disabled at Third Term; use next-session advancement."}{" "}
            {canAdvanceSession
              ? "The session boundary is ready."
              : "Next-session advancement becomes available after Third Term with a YYYY/YYYY session."}
          </p>
        </form>
        <form
          id="class-arms-form"
          className="rounded-2xl border border-white bg-white p-4"
          onSubmit={event => {
            event.preventDefault();
            if (token) createClass.mutate({ token, className: classLevel, academicYear, term, section: classSection, arm: classArm });
          }}
        >
          <p className="font-black text-slate-800">Classes and arms</p>
          <p className="mt-1 text-xs leading-5 text-slate-500">Create each arm separately, for example JSS 1 A and JSS 1 B, under the active session and term.</p>
          <select
            value={classSection}
            onChange={event => {
              const nextSection = event.target.value as typeof classSection;
              setClassSection(nextSection);
              setClassLevel(classLevels[nextSection][0]);
            }}
            className="mt-3 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
            aria-label="School section"
          >
            {[["creche", "Creche"], ["kindergarten", "Kindergarten"], ["nursery", "Nursery"], ["primary", "Primary"], ["jss", "Junior secondary (JSS)"], ["sss", "Senior secondary (SSS)"]].map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
          <select value={classLevel} onChange={event => setClassLevel(event.target.value)} className="mt-2 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm" aria-label="Class level">
            {classLevels[classSection].map(level => <option key={level}>{level}</option>)}
          </select>
          <select value={classArm} onChange={event => setClassArm(event.target.value)} className="mt-2 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm" aria-label="Class arm">
            {"ABCDEFGHIJ".split("").map(arm => <option key={arm} value={arm}>Arm {arm}</option>)}
            <option value="None">No arm</option>
          </select>
          <Button className="mt-3 w-full rounded-xl bg-[var(--school-primary)]" type="submit" disabled={busy || !/^\d{4}\/\d{4}$/.test(academicYear.trim())}>
            {createClass.isPending ? "Creating…" : "Create class"}
          </Button>
          <div className="mt-3 flex flex-wrap gap-2">
            {structure.data?.classes.map(item => <span key={item.id} className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-900">{item.name}</span>)}
          </div>
        </form>
        <form
          id="academic-departments-form"
          className="rounded-2xl border border-white bg-white p-4"
          onSubmit={event => {
            event.preventDefault();
            if (token)
              createDepartment.mutate({
                token,
                name: departmentName,
                description: departmentDescription || undefined,
              });
          }}
        >
          <p className="font-black text-slate-800">Departments</p>
          <p className="mt-1 text-xs leading-5 text-slate-500">
            Create Science, Arts, Commercial, or any school-specific department.
          </p>
          <input
            required
            value={departmentName}
            onChange={event => setDepartmentName(event.target.value)}
            className="mt-3 h-10 w-full rounded-xl border border-slate-200 px-3 text-sm"
            placeholder="Science"
            aria-label="Department name"
          />
          <input
            value={departmentDescription}
            onChange={event => setDepartmentDescription(event.target.value)}
            className="mt-2 h-10 w-full rounded-xl border border-slate-200 px-3 text-sm"
            placeholder="Optional description"
            aria-label="Department description"
          />
          <Button
            className="mt-3 w-full rounded-xl bg-[var(--school-primary)]"
            type="submit"
            disabled={busy || !departmentName.trim()}
          >
            {createDepartment.isPending ? "Creating…" : "Create department"}
          </Button>
          <div className="mt-3 flex flex-wrap gap-2">
            {structure.data?.departments.map(item => (
              <span
                key={item.id}
                className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-900"
              >
                {item.name}
              </span>
            ))}
          </div>
        </form>
        <form
          id="class-teacher-form"
          className="rounded-2xl border border-white bg-white p-4"
          onSubmit={event => {
            event.preventDefault();
            if (token)
              assignTeacher.mutate({
                token,
                className,
                teacherId: Number(teacherId),
                department: department || undefined,
              });
          }}
        >
          <p className="font-black text-slate-800">Assign class teacher</p>
          <p className="mt-1 text-xs leading-5 text-slate-500">
            Reassigning a class replaces its previous active class-teacher
            record.
          </p>
          <input
            required
            value={className}
            onChange={event => setClassName(event.target.value)}
            className="mt-3 h-10 w-full rounded-xl border border-slate-200 px-3 text-sm"
            placeholder="JSS 1A"
            aria-label="Class name"
          />
          <select
            required
            value={teacherId}
            onChange={event => setTeacherId(event.target.value)}
            className="mt-2 h-10 w-full rounded-xl border border-slate-200 px-3 text-sm"
            aria-label="Class teacher"
          >
            <option value="">Select teacher…</option>
            {structure.data?.teachers.map(teacher => (
              <option key={teacher.id} value={teacher.id}>
                {teacher.name}
              </option>
            ))}
          </select>
          <select
            value={department}
            onChange={event => setDepartment(event.target.value)}
            className="mt-2 h-10 w-full rounded-xl border border-slate-200 px-3 text-sm"
            aria-label="Class department"
          >
            <option value="">No department</option>
            {structure.data?.departments.map(item => (
              <option key={item.id} value={item.name}>
                {item.name}
              </option>
            ))}
          </select>
          <Button
            className="mt-3 w-full rounded-xl bg-[var(--school-primary)]"
            type="submit"
            disabled={busy || !teacherId}
          >
            {assignTeacher.isPending ? "Assigning…" : "Assign class teacher"}
          </Button>
        </form>
      </div>
      <div className="mt-4 grid gap-3 lg:grid-cols-2">
        <div className="rounded-2xl bg-white p-4">
          <p className="text-xs font-black uppercase tracking-wide text-slate-400">
            Current class teachers
          </p>
          {structure.data?.assignments.length ? (
            <div className="mt-2 space-y-2">
              {structure.data.assignments.map(item => (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 px-3 py-2"
                >
                  <span className="text-sm font-bold text-slate-800">
                    {item.className}
                  </span>
                  <span className="text-xs text-slate-500">
                    {item.teacherName}
                    {item.department ? ` · ${item.department}` : ""}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-2 text-sm text-slate-500">
              No class-teacher assignments have been created.
            </p>
          )}
        </div>
        <div className="rounded-2xl bg-white p-4">
          <p className="text-xs font-black uppercase tracking-wide text-slate-400">
            Workflow note
          </p>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Teachers can use the assigned class context in attendance, lesson
            notes, assessments, and communication. Administrators retain
            approval control over academic publishing.
          </p>
        </div>
      </div>
      {notice && (
        <p className="mt-4 text-sm font-bold text-emerald-700" role="status">
          {notice}
        </p>
      )}
      {(saveContext.error ||
        advanceTerm.error ||
        advanceSession.error ||
        createDepartment.error ||
        createClass.error ||
        assignTeacher.error) && (
        <p className="mt-4 text-sm font-bold text-red-700" role="alert">
          {saveContext.error?.message ||
            advanceTerm.error?.message ||
            advanceSession.error?.message ||
            createDepartment.error?.message ||
            createClass.error?.message ||
            assignTeacher.error?.message}
        </p>
      )}
    </section>
  );
}

function SchoolAccountDetailsPanel() {
  const { token, user } = usePortalSession();
  const accounts = trpc.portal.listSchoolAccountDetails.useQuery(
    { token: token ?? "" },
    { enabled: Boolean(token) }
  );
  const [editingId, setEditingId] = useState<number | null>(null);
  const [bankName, setBankName] = useState("");
  const [accountName, setAccountName] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [accountPurpose, setAccountPurpose] = useState("");
  const save = trpc.portal.saveSchoolAccountDetails.useMutation({
    onSuccess: () => {
      setEditingId(null);
      setBankName("");
      setAccountName("");
      setAccountNumber("");
      setAccountPurpose("");
      void accounts.refetch();
    },
  });
  const remove = trpc.portal.deleteSchoolAccountDetails.useMutation({
    onSuccess: () => void accounts.refetch(),
  });
  const canManage = Boolean(
    user && ["super_admin", "admin"].includes(user.role)
  );
  const startEdit = (account: NonNullable<typeof accounts.data>[number]) => {
    setEditingId(account.id);
    setBankName(account.bankName);
    setAccountName(account.accountName);
    setAccountNumber(account.accountNumber);
    setAccountPurpose(account.accountPurpose);
  };
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (token)
      save.mutate({
        token,
        id: editingId ?? undefined,
        bankName,
        accountName,
        accountNumber,
        accountPurpose,
      });
  };
  return (
    <section
      className="mt-6 rounded-[24px] border border-blue-100 bg-blue-50/55 p-5 sm:p-6"
      aria-labelledby="school-account-details-title"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[.18em] text-blue-700">
            School information
          </p>
          <h3
            id="school-account-details-title"
            className="mt-2 text-xl font-black text-[var(--school-primary)]"
          >
            School account details
          </h3>
          <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-600">
            Use these verified school banking details when making tuition, fee,
            or approved school payments. Account information is read-only for
            parents, teachers, and students.
          </p>
        </div>
        <span className="rounded-full bg-white px-3 py-1 text-[10px] font-black uppercase tracking-wide text-blue-700">
          {accounts.data?.length ?? 0} account
          {accounts.data?.length === 1 ? "" : "s"}
        </span>
      </div>
      {canManage && (
        <form
          className="mt-4 grid gap-3 rounded-2xl bg-white p-4 sm:grid-cols-2"
          onSubmit={submit}
        >
          <div className="sm:col-span-2">
            <p className="font-black text-slate-800">
              {editingId ? "Edit school account" : "Add school account"}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              All fields identify the account clearly; administrators can update
              or deactivate details at any time.
            </p>
          </div>
          <input
            required
            value={bankName}
            onChange={event => setBankName(event.target.value)}
            className="h-10 rounded-xl border border-slate-200 px-3 text-sm"
            placeholder="Bank name"
            aria-label="School bank name"
          />
          <input
            required
            value={accountName}
            onChange={event => setAccountName(event.target.value)}
            className="h-10 rounded-xl border border-slate-200 px-3 text-sm"
            placeholder="Account name"
            aria-label="School account name"
          />
          <input
            required
            value={accountNumber}
            onChange={event => setAccountNumber(event.target.value)}
            className="h-10 rounded-xl border border-slate-200 px-3 text-sm"
            placeholder="Account number"
            aria-label="School account number"
          />
          <input
            required
            value={accountPurpose}
            onChange={event => setAccountPurpose(event.target.value)}
            className="h-10 rounded-xl border border-slate-200 px-3 text-sm"
            placeholder="Purpose e.g. Tuition payments"
            aria-label="School account purpose"
          />
          <div className="flex flex-wrap gap-2 sm:col-span-2">
            <Button type="submit" disabled={save.isPending}>
              {save.isPending
                ? "Saving…"
                : editingId
                  ? "Save account changes"
                  : "Add account details"}
            </Button>
            {editingId && (
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setEditingId(null);
                  setBankName("");
                  setAccountName("");
                  setAccountNumber("");
                  setAccountPurpose("");
                }}
              >
                Cancel
              </Button>
            )}
          </div>
          {save.error && (
            <p className="text-sm text-red-700 sm:col-span-2" role="alert">
              {save.error.message}
            </p>
          )}
        </form>
      )}
      {accounts.isLoading ? (
        <Skeleton className="mt-4 h-24 rounded-2xl" />
      ) : accounts.isError ? (
        <p
          className="mt-4 rounded-2xl bg-white p-4 text-sm text-red-700"
          role="alert"
        >
          School account details could not be loaded. {accounts.error.message}
        </p>
      ) : accounts.data?.length ? (
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {accounts.data.map(account => (
            <article
              key={account.id}
              className="rounded-2xl bg-white p-4 shadow-sm"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-black uppercase tracking-wide text-blue-700">
                    {account.accountPurpose}
                  </p>
                  <h4 className="mt-1 font-black text-slate-800">
                    {account.bankName}
                  </h4>
                </div>
                {canManage && (
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => startEdit(account)}
                    >
                      Edit
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      className="text-red-700"
                      onClick={() => {
                        if (
                          token &&
                          window.confirm(
                            "Delete these school account details from dashboard payment instructions?"
                          )
                        )
                          remove.mutate({ token, id: account.id });
                      }}
                      disabled={remove.isPending}
                    >
                      Delete
                    </Button>
                  </div>
                )}
              </div>
              <dl className="mt-3 grid gap-2 text-sm">
                <div>
                  <dt className="text-xs font-bold text-slate-500">
                    Account name
                  </dt>
                  <dd className="font-semibold text-slate-800">
                    {account.accountName}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-bold text-slate-500">
                    Account number
                  </dt>
                  <dd className="font-semibold tracking-wide text-slate-800">
                    {account.accountNumber}
                  </dd>
                </div>
              </dl>
            </article>
          ))}
        </div>
      ) : (
        <p className="mt-4 rounded-2xl bg-white p-4 text-sm text-slate-500">
          No school account details have been published yet.
        </p>
      )}
      {remove.error && (
        <p className="mt-3 text-sm text-red-700" role="alert">
          {remove.error.message}
        </p>
      )}
    </section>
  );
}

function Overview() {
  const { token, user, school } = usePortalSession();
  const dashboard = trpc.portal.dashboard.useQuery(
    { token: token ?? "" },
    { enabled: Boolean(token) }
  );
  const reviewReasonsQuery = trpc.portal.getReviewReasons.useQuery(
    { token: token ?? "" },
    {
      enabled: Boolean(
        token &&
          ["super_admin", "admin", "teacher", "staff"].includes(
            user?.role ?? ""
          )
      ),
    }
  );
  const reviewReasonOptions = reviewReasonsQuery.data?.reasons.length
    ? reviewReasonsQuery.data.reasons
    : DEFAULT_REVIEW_REASONS;
  const taskStatus = trpc.portal.bulkUpdateApprovalStatus.useMutation({
    onSuccess: () => {
      setReviewTask(null);
      setReviewReason("");
      setReviewNote("");
      void dashboard.refetch();
    },
  });
  const [selectedChildId, setSelectedChildId] = useState<number | null>(() => { const saved = localStorage.getItem("parent-selected-child"); return saved ? Number(saved) : null; });
  const [calendarMonth, setCalendarMonth] = useState(() => new Date().toISOString().slice(0, 7));
  const [calendarType, setCalendarType] = useState("all");
  const [parentActionNotice, setParentActionNotice] = useState<string | null>(null);
  const [absenceDate, setAbsenceDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [absenceReason, setAbsenceReason] = useState("");
  const [absenceFile, setAbsenceFile] = useState<{ fileName: string; mimeType: "application/pdf" | "image/jpeg" | "image/png"; dataBase64: string } | null>(null);
  const [academicTermFilter, setAcademicTermFilter] = useState("all");
  const [academicSubjectFilter, setAcademicSubjectFilter] = useState("all");
  const [assignmentSubmitId, setAssignmentSubmitId] = useState("");
  const [assignmentContent, setAssignmentContent] = useState("");
  const [assignmentFile, setAssignmentFile] = useState<{ fileName: string; mimeType: "application/pdf" | "image/jpeg" | "image/png"; dataBase64: string } | null>(null);
  const parentChildren = trpc.portal.listParentChildren.useQuery({ token: token ?? "" }, { enabled: Boolean(token && user?.role === "parent") });
  const parentAlertPreferences = trpc.portal.getParentAlertPreferences.useQuery({ token: token ?? "" }, { enabled: Boolean(token && user?.role === "parent") });
  const parentRiskSummary = trpc.portal.attendanceRiskSummary.useQuery({ token: token ?? "" }, { enabled: Boolean(token && user?.role === "parent"), refetchInterval: 30000 });
  const saveParentAlertPreferences = trpc.portal.saveParentAlertPreferences.useMutation({ onSuccess: () => void parentAlertPreferences.refetch() });
  const submitAbsenceExplanation = trpc.portal.submitAttendanceExplanation.useMutation({ onSuccess: () => { setAbsenceReason(""); setAbsenceFile(null); setParentActionNotice("Absence explanation submitted for school review."); } });
  const submitParentAssignment = trpc.portal.createAssignmentSubmission.useMutation({ onSuccess: () => { setAssignmentContent(""); setAssignmentFile(null); setParentActionNotice("Assignment submitted for teacher review."); } });
  useEffect(() => { if (selectedChildId) localStorage.setItem("parent-selected-child", String(selectedChildId)); else localStorage.removeItem("parent-selected-child"); }, [selectedChildId]);
  useEffect(() => { if (user?.role === "parent" && parentChildren.data?.length && (!selectedChildId || !parentChildren.data.some(child => child.id === selectedChildId))) setSelectedChildId(parentChildren.data[0].id); }, [parentChildren.data, selectedChildId, user?.role]);
  const family = trpc.portal.listFamilyRecords.useQuery(
    { token: token ?? "" },
    { enabled: Boolean(token && user?.role === "parent") }
  );
  const parentReceipts = trpc.portal.listStudentReceipts.useQuery(
    { token: token ?? "", studentUserId: selectedChildId ?? undefined, limit: 20, offset: 0 },
    { enabled: Boolean(token && user?.role === "parent"), refetchInterval: 30000 }
  );
  const parentCalendar = trpc.portal.listRecords.useQuery(
    { token: token ?? "", module: "calendar", limit: 30 },
    { enabled: Boolean(token && user?.role === "parent") }
  );
  const announcements = trpc.portal.listRecords.useQuery(
    {
      token: token ?? "",
      module: "communication",
      recordType: "ParentPortalNotification",
      limit: 20,
    },
    { enabled: Boolean(token), refetchInterval: 15000 }
  );
  const repairAlerts = trpc.portal.listRecords.useQuery(
    { token: token ?? "", module: "communication", recordType: "QuestionRepairNotification", limit: 20 },
    { enabled: Boolean(token && user?.role === "teacher"), refetchInterval: 15000 }
  );
  const markRepairAlertRead = trpc.portal.markQuestionRepairNotificationRead.useMutation({
    onSuccess: () => void repairAlerts.refetch(),
  });
  const [showAnnouncements, setShowAnnouncements] = useState(false);
  const [readAnnouncementIds, setReadAnnouncementIds] = useState<number[]>([]);
  const [selectedAnnouncement, setSelectedAnnouncement] = useState<
    number | null
  >(null);
  const [announcementSearch, setAnnouncementSearch] = useState("");
  const [announcementCategory, setAnnouncementCategory] =
    useState<AnnouncementCategory>("all");
  const [loudAlertsEnabled, setLoudAlertsEnabled] = useState(false);
  const [loudAlertedIds, setLoudAlertedIds] = useState<number[]>([]);
  const [reviewTask, setReviewTask] = useState<{
    id: number;
    title: string;
    action: "approved" | "rejected";
  } | null>(null);
  const [reviewReason, setReviewReason] = useState("");
  const [reviewNote, setReviewNote] = useState("");
  const [, navigate] = useLocation();
  useEffect(() => {
    if (user) {
      try {
        const saved = localStorage.getItem(
          `mansaviour-read-announcements-${user.id}`
        );
        setReadAnnouncementIds(saved ? (JSON.parse(saved) as number[]) : []);
      } catch {
        setReadAnnouncementIds([]);
      }
    }
  }, [user?.id]);
  useEffect(() => {
    if (user)
      localStorage.setItem(
        `mansaviour-read-announcements-${user.id}`,
        JSON.stringify(readAnnouncementIds)
      );
  }, [readAnnouncementIds, user?.id]);
  useEffect(() => {
    if (user)
      setLoudAlertsEnabled(
        localStorage.getItem(`mansaviour-loud-alerts-${user.id}`) === "on"
      );
  }, [user?.id]);
  useEffect(() => {
    if (user)
      localStorage.setItem(
        `mansaviour-loud-alerts-${user.id}`,
        loudAlertsEnabled ? "on" : "off"
      );
  }, [loudAlertsEnabled, user?.id]);
  useEffect(() => {
    if (!loudAlertsEnabled || !announcements.data?.length) return;
    const latestLoud = announcements.data.find(notice => {
      const payload =
        typeof notice.payload === "object" && notice.payload
          ? (notice.payload as { loud?: unknown })
          : {};
      return (
        payload.loud === true &&
        !readAnnouncementIds.includes(notice.id) &&
        !loudAlertedIds.includes(notice.id)
      );
    });
    if (latestLoud) {
      playPortalLoudAlert();
      setLoudAlertedIds(ids => [...ids, latestLoud.id]);
    }
  }, [
    announcements.data,
    loudAlertsEnabled,
    loudAlertedIds,
    readAnnouncementIds,
  ]);
  const unreadAnnouncements = (announcements.data ?? []).filter(
    notice => !readAnnouncementIds.includes(notice.id)
  );
  const unreadRepairAlerts = (repairAlerts.data ?? []).filter(notice => notice.status === "unread");
  const visibleAnnouncements = (announcements.data ?? []).filter(notice => {
    const payload =
      typeof notice.payload === "object" && notice.payload
        ? (notice.payload as {
            body?: unknown;
            category?: unknown;
            tags?: unknown;
          })
        : {};
    return (
      announcementCategoryMatches(announcementCategory, payload) &&
      `${notice.title} ${String(payload.body ?? "")}`
        .toLowerCase()
        .includes(announcementSearch.toLowerCase().trim())
    );
  });
  if (dashboard.isLoading || !user) return <LoadingDashboard />;
  if (dashboard.isError || !dashboard.data)
    return (
      <>
        <ModuleTrail />
        <Card className="brand-card border-0">
          <CardContent className="p-6 sm:p-8">
            <Badge className="border-0 bg-amber-100 text-amber-900 hover:bg-amber-100">
              Dashboard update needed
            </Badge>
            <h2 className="mt-4 text-2xl font-black tracking-tight text-slate-900">
              We could not load your school pulse.
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-6 text-slate-600">
              Your saved school records are unaffected. Check your connection
              and try loading the live summary again.
            </p>
            <Button
              className="mt-5 rounded-xl"
              onClick={() => void dashboard.refetch()}
            >
              Try again
            </Button>
          </CardContent>
        </Card>
      </>
    );
  const timeGreeting =
    new Date().getHours() < 12
      ? "Good morning"
      : new Date().getHours() < 17
        ? "Good afternoon"
        : "Good evening";
  const permittedModules = new Set(
    allModuleItems(user.role).map(item => item.id)
  );
  const operationalActions = [
    {
      module: "attendance",
      icon: ClipboardCheck,
      title: "Open attendance",
      text: "Set up classes and daily registers",
    },
    {
      module: "academics",
      icon: BookOpenCheck,
      title: "Academic records",
      text: "Create subjects, assessments and result rules",
    },
    {
      module: "finance",
      icon: Landmark,
      title: "Finance controls",
      text: "Create fee plans and reconciliation rules",
    },
    {
      module: "engagement",
      icon: BellRing,
      title: "Family engagement",
      text: "Configure messages and notifications",
    },
  ].filter(item => permittedModules.has(item.module));
  const roleDashboard = {
    super_admin: {
      eyebrow: "School leadership",
      title: "Keep the whole school moving",
      description:
        "Review approvals, operating signals, and financial activity from one calm command centre.",
      actions: [
        { module: "approvals", label: "Review approvals" },
        { module: "operations", label: "Open operations" },
        { module: "finance", label: "Open finance" },
      ],
    },
    admin: {
      eyebrow: "Administration",
      title: "Turn today’s signals into decisions",
      description:
        "Start with the queue that needs an administrator’s attention, then move into the relevant school workspace.",
      actions: [
        { module: "approvals", label: "Review approvals" },
        { module: "operations", label: "Manage operations" },
        { module: "finance", label: "Review finance" },
      ],
    },
    teacher: {
      eyebrow: "Teaching day",
      title: "Prepare the next learning moment",
      description:
        "Move from attendance to assessment and learning resources without losing your place.",
      actions: [
        { module: "attendance", label: "Take attendance" },
        { module: "results", label: "Open gradebook" },
        { module: "work", label: "Open learning work" },
      ],
    },
    parent: {
      eyebrow: "Family view",
      title: "Stay close to your ward’s progress",
      description:
        "Find the family records, results, and school messages that help you support learning at home.",
      actions: [
        { module: "people", label: "View linked wards" },
        { module: "results", label: "View results" },
        { module: "communication", label: "Open messages" },
      ],
    },
    student: {
      eyebrow: "Your learning day",
      title: "Know what to do next",
      description:
        "Open your study workspace, check attendance, and keep academic work moving forward.",
      actions: [
        { module: "work", label: "Open study work" },
        { module: "academics", label: "Open academics" },
        { module: "attendance", label: "Check attendance" },
      ],
    },
    staff: {
      eyebrow: "School operations",
      title: "Keep the day running smoothly",
      description:
        "Move quickly between operational records, school communication, and the calendar.",
      actions: [
        { module: "operations", label: "Open operations" },
        { module: "communication", label: "Open communication" },
        { module: "calendar", label: "View calendar" },
      ],
    },
  }[user.role];
  const roleActions = roleDashboard.actions.filter(action =>
    permittedModules.has(action.module)
  );
  const roleStats = {
    super_admin: [
      {
        label: "Awaiting review",
        value: dashboard.data.metrics.pendingApprovals,
      },
      { label: "Learners in view", value: dashboard.data.metrics.students },
      { label: "Fee records", value: dashboard.data.metrics.invoices },
    ],
    admin: [
      {
        label: "Awaiting review",
        value: dashboard.data.metrics.pendingApprovals,
      },
      { label: "Active classes", value: dashboard.data.metrics.classes },
      { label: "Fee records", value: dashboard.data.metrics.invoices },
    ],
    teacher: [
      { label: "Active classes", value: dashboard.data.metrics.classes },
      {
        label: "Present today",
        value: dashboard.data.charts.attendance.present,
      },
      { label: "School updates", value: dashboard.data.metrics.notifications },
    ],
    parent: [
      { label: "Linked ward records", value: family.data?.length ?? 0 },
      {
        label: "Present records",
        value: dashboard.data.charts.attendance.present,
      },
      { label: "School updates", value: dashboard.data.metrics.notifications },
    ],
    student: [
      { label: "Classes in view", value: dashboard.data.metrics.classes },
      {
        label: "Attendance records",
        value:
          dashboard.data.charts.attendance.present +
          dashboard.data.charts.attendance.late +
          dashboard.data.charts.attendance.absent,
      },
      { label: "School updates", value: dashboard.data.metrics.notifications },
    ],
    staff: [
      { label: "Operational classes", value: dashboard.data.metrics.classes },
      { label: "Open reviews", value: dashboard.data.metrics.pendingApprovals },
      { label: "School updates", value: dashboard.data.metrics.notifications },
    ],
  }[user.role];
  const priorityAction = {
    super_admin: {
      label: "Review priority work",
      destination: "/portal/approvals",
      summary: `${dashboard.data.metrics.pendingApprovals} items awaiting review`,
    },
    admin: {
      label: "Review priority work",
      destination: "/portal/approvals",
      summary: `${dashboard.data.metrics.pendingApprovals} items awaiting review`,
    },
    teacher: {
      label: "Open attendance",
      destination: "/portal/attendance",
      summary: `${dashboard.data.metrics.classes} active classes in view`,
    },
    parent: {
      label: "View my family",
      destination: "/portal/people",
      summary: `${family.data?.length ?? 0} linked ward records`,
    },
    student: {
      label: "Open my workspace",
      destination: "/portal/work",
      summary: "Your study tools are ready",
    },
    staff: {
      label: "Open operations",
      destination: "/portal/operations",
      summary: `${dashboard.data.metrics.classes} active classes in view`,
    },
  }[user.role];
  const parentDashboardPanel = user.role === "parent" ? (() => {
    const familyRecords = (family.data ?? []).filter(record => !selectedChildId || record.relatedUserId === selectedChildId);
    const selectedChild = parentChildren.data?.find(child => child.id === selectedChildId);
    const absentCount = familyRecords.filter(record => record.recordType === "StudentAttendance" && record.status === "absent").length;
    const lateCount = familyRecords.filter(record => record.recordType === "StudentAttendance" && record.status === "late").length;
    const progressRows = familyRecords.map(record => { const payload = typeof record.payload === "object" && record.payload ? record.payload as Record<string, unknown> : {}; const score = Number(payload.score ?? payload.overallScore ?? payload.percentage); return { subject: String(payload.subjectName ?? payload.subject ?? record.title), score }; }).filter(row => Number.isFinite(row.score) && row.score >= 0 && row.score <= 100).slice(0, 8);
    const unpaidInvoices = familyRecords.filter(record => record.recordType === "Invoice" && !["paid", "settled"].includes(record.status)).length;
    const academicSourceRows = familyRecords.filter(record => /Report|Grade|Assessment/i.test(record.recordType));
    const academicSubjects = Array.from(new Set(academicSourceRows.map(record => { const payload = typeof record.payload === "object" && record.payload ? record.payload as Record<string, unknown> : {}; return String(payload.subjectName ?? payload.subject ?? record.title); })));
    const academicRows = academicSourceRows.filter(record => { const payload = typeof record.payload === "object" && record.payload ? record.payload as Record<string, unknown> : {}; const term = String(payload.term ?? "Current term"); const subject = String(payload.subjectName ?? payload.subject ?? record.title); return (academicTermFilter === "all" || term === academicTermFilter) && (academicSubjectFilter === "all" || subject === academicSubjectFilter); }).slice(0, 8);
    const assignmentRows = familyRecords.filter(record => /Assignment/i.test(record.recordType)).slice(0, 8);
    const absentRows = familyRecords.filter(record => record.recordType === "StudentAttendance" && record.status === "absent").slice(0, 8);
    const absenceExplanationRows = familyRecords.filter(record => record.recordType === "AttendanceAbsenceExplanation").slice(0, 6);
    const upcoming = (parentCalendar.data ?? []).filter(record => new Date(record.dueAt ?? record.createdAt).getTime() >= Date.now()).filter(record => String(record.dueAt ?? record.createdAt).slice(0, 7) === calendarMonth || calendarMonth === new Date().toISOString().slice(0, 7)).filter(record => calendarType === "all" || record.recordType.toLowerCase().includes(calendarType.toLowerCase())).slice(0, 6);
    const downloadParentCalendarPdf = () => { const rows = upcoming.map(record => ({ Event: record.title, Type: record.recordType, Status: record.status, Date: new Date(record.dueAt ?? record.createdAt).toLocaleString() })); if (printRowsAsPdf(rows, `Family schedule ${calendarMonth}`, { schoolName: school?.name, address: school?.address, email: school?.email, phone: school?.phone, logoUrl: school?.logoUrl, primaryColor: school?.primaryColor })) setParentActionNotice("Monthly family schedule opened for PDF printing."); };
    const downloadParentAcademicPdf = () => { const rows = academicRows.map(record => { const payload = typeof record.payload === "object" && record.payload ? record.payload as Record<string, unknown> : {}; return { Subject: String(payload.subjectName ?? payload.subject ?? record.title), Term: String(payload.term ?? "Current term"), CA1: String(payload.ca1 ?? "—"), CA2: String(payload.ca2 ?? "—"), Exam: String(payload.exam ?? "—"), Score: String(payload.score ?? payload.overallScore ?? "—"), "Teacher comment": String(payload.teacherComment ?? "") }; }); if (printRowsAsPdf(rows, "Academic performance report", { schoolName: school?.name, address: school?.address, email: school?.email, phone: school?.phone, logoUrl: school?.logoUrl, primaryColor: school?.primaryColor })) setParentActionNotice("Filtered academic performance report opened for PDF printing."); };
    const downloadParentAcademicXlsx = () => { const rows = academicRows.map(record => { const payload = typeof record.payload === "object" && record.payload ? record.payload as Record<string, unknown> : {}; return { School: school?.name ?? "School portal", Subject: String(payload.subjectName ?? payload.subject ?? record.title), Term: String(payload.term ?? "Current term"), CA1: String(payload.ca1 ?? "—"), CA2: String(payload.ca2 ?? "—"), Exam: String(payload.exam ?? "—"), Score: String(payload.score ?? payload.overallScore ?? "—"), "Teacher comment": String(payload.teacherComment ?? "") }; }); if (downloadXlsx(rows, "academic-performance-report.xlsx")) setParentActionNotice("Filtered academic performance report downloaded as XLSX."); };
    const downloadParentCalendarIcs = () => { const escapeIcs = (value: string) => value.replaceAll("\\", "\\\\").replaceAll(";", "\\;").replaceAll(",", "\\,").replaceAll("\n", "\\n"); const events = upcoming.map(record => { const date = new Date(record.dueAt ?? record.createdAt); const stamp = date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, ""); return ["BEGIN:VEVENT", `UID:school-portal-${record.id}@${school?.name?.toLowerCase().replace(/[^a-z0-9]+/g, "-") ?? "school"}`, `DTSTAMP:${stamp}`, `DTSTART:${stamp}`, `SUMMARY:${escapeIcs(record.title)}`, `DESCRIPTION:${escapeIcs(record.recordType + " · " + record.status)}`, "END:VEVENT"].join("\\r\\n"); }); const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//School Portal//Family Schedule//EN", ...events, "END:VCALENDAR"].join("\\r\\n"); const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" }); const url = URL.createObjectURL(blob); const anchor = document.createElement("a"); anchor.href = url; anchor.download = `family-schedule-${calendarMonth}.ics`; anchor.click(); URL.revokeObjectURL(url); setParentActionNotice("Monthly family schedule downloaded as an ICS file."); };
    return <section className="mt-6 space-y-6" aria-label="Parent family dashboard">
      <Card className="brand-card border-0 shadow-sm"><CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"><div><p className="text-xs font-black uppercase tracking-wide text-[var(--school-accent)]">Viewing child</p><p className="mt-1 text-sm text-slate-500">Switch the dashboard focus without losing your selection.</p></div><select value={selectedChildId ?? ""} onChange={event => setSelectedChildId(event.target.value ? Number(event.target.value) : null)} aria-label="Select child profile" className="h-10 min-w-52 rounded-xl border border-slate-200 bg-white px-3 text-sm font-bold text-slate-800"><option value="">All linked children</option>{parentChildren.data?.map(child => <option key={child.id} value={child.id}>{child.name}</option>)}</select></CardContent></Card>
      {selectedChild && <Card className="brand-card border-0 shadow-sm"><CardContent className="flex flex-wrap items-center gap-4 p-4"><div className="grid h-16 w-16 place-items-center overflow-hidden rounded-2xl bg-emerald-50 text-xl font-black text-[var(--school-primary)]">{selectedChild.profileUrl ? <img src={selectedChild.profileUrl} alt="" className="h-full w-full object-cover" /> : selectedChild.name.slice(0, 1).toUpperCase()}</div><div><p className="text-lg font-black text-slate-900">{selectedChild.name}</p><p className="mt-1 text-sm text-slate-600">{selectedChild.className || "Class not recorded"} · {selectedChild.section || "Section not recorded"} · House: {selectedChild.house || "Not recorded"}</p><p className="mt-1 text-xs text-slate-500">{selectedChild.relationship || "Linked child"}</p></div>{parentRiskSummary.data?.risks.find(risk => risk.studentName === selectedChild.name) && <Badge className="ml-auto border-0 bg-amber-100 text-amber-900">{parentRiskSummary.data.risks.find(risk => risk.studentName === selectedChild.name)?.risk} attendance risk</Badge>}</CardContent></Card>}
      {parentActionNotice && <p className="rounded-xl border border-emerald-100 bg-emerald-50 p-3 text-xs font-semibold text-emerald-900" role="status">{parentActionNotice}</p>}
      <Card className="brand-card border-0 shadow-sm"><CardHeader><CardTitle className="text-base">Alert preferences</CardTitle><p className="mt-1 text-sm text-slate-500">Choose which family alerts should appear for this account.</p></CardHeader><CardContent><div className="grid gap-2 sm:grid-cols-3">{(["attendance", "announcements", "finance"] as const).map(key => <label key={key} className="flex items-center gap-2 rounded-xl bg-slate-50 p-3 text-sm font-semibold text-slate-700"><input type="checkbox" checked={parentAlertPreferences.data?.[key] ?? true} onChange={event => { const current = parentAlertPreferences.data ?? { attendance: true, announcements: true, finance: true }; if (token) saveParentAlertPreferences.mutate({ token, ...current, [key]: event.target.checked }); }} />{key === "attendance" ? "Attendance" : key === "announcements" ? "Announcements" : "Finance"}</label>)}</div></CardContent></Card>
      <div className="grid gap-4 lg:grid-cols-2"><Card className="brand-card border-0 shadow-sm"><CardHeader><div className="flex flex-wrap items-start justify-between gap-3"><div><CardTitle className="text-lg">Academic subject deep dive</CardTitle><p className="mt-1 text-sm text-slate-500">Term scores, CA and examination breakdowns, and teacher comments.</p></div><div className="flex flex-wrap gap-2"><Button size="sm" variant="outline" className="rounded-lg" onClick={downloadParentAcademicPdf} disabled={!academicRows.length}>Download PDF</Button><Button size="sm" variant="outline" className="rounded-lg" onClick={downloadParentAcademicXlsx} disabled={!academicRows.length}>Download XLSX</Button></div></div></CardHeader><CardContent className="space-y-2"><div className="grid gap-2 sm:grid-cols-2"><select value={academicTermFilter} onChange={event => setAcademicTermFilter(event.target.value)} aria-label="Academic term filter" className="h-9 rounded-lg border border-slate-200 bg-white px-2 text-xs"><option value="all">All terms</option><option value="First Term">First Term</option><option value="Second Term">Second Term</option><option value="Third Term">Third Term</option></select><select value={academicSubjectFilter} onChange={event => setAcademicSubjectFilter(event.target.value)} aria-label="Academic subject filter" className="h-9 rounded-lg border border-slate-200 bg-white px-2 text-xs"><option value="all">All subjects</option>{academicSubjects.map(subject => <option key={subject} value={subject}>{subject}</option>)}</select></div>{academicRows.length ? academicRows.map(record => { const payload = typeof record.payload === "object" && record.payload ? record.payload as Record<string, unknown> : {}; return <div key={record.id} className="rounded-xl bg-slate-50 p-3"><div className="flex items-center justify-between gap-2"><p className="font-bold text-slate-800">{String(payload.subjectName ?? record.title)}</p><span className="text-sm font-black text-[var(--school-primary)]">{String(payload.score ?? payload.overallScore ?? "—")}</span></div><p className="mt-1 text-xs text-slate-500">Term: {String(payload.term ?? "Current term")} · CA1: {String(payload.ca1 ?? "—")} · CA2: {String(payload.ca2 ?? "—")} · Exam: {String(payload.exam ?? "—")}</p>{Boolean(payload.teacherComment) && <p className="mt-2 text-xs italic text-slate-600">“{String(payload.teacherComment)}”</p>}</div>; }) : <p className="rounded-xl bg-slate-50 p-3 text-sm text-slate-600">No subject-level academic records are available yet.</p>}</CardContent></Card><Card className="brand-card border-0 shadow-sm"><CardHeader><CardTitle className="text-lg">Assignments and learning centre</CardTitle><p className="mt-1 text-sm text-slate-500">Track pending work, deadlines, submission status, and feedback.</p></CardHeader><CardContent className="space-y-2">{assignmentRows.length ? assignmentRows.map(record => { const payload = typeof record.payload === "object" && record.payload ? record.payload as Record<string, unknown> : {}; return <div key={record.id} className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 p-3"><div><p className="font-bold text-slate-800">{record.title}</p><p className="mt-1 text-xs text-slate-500">{record.recordType === "AssignmentSubmission" ? `Submitted: ${String(payload.submittedAt ?? record.createdAt)}` : `Due: ${String(payload.dueDate ?? record.dueAt ?? "Not specified")}`}</p>{Boolean(payload.feedback) && <p className="mt-1 text-xs italic text-slate-600">Teacher feedback: {String(payload.feedback)}</p>}{record.recordType === "AssignmentSubmission" && <Button type="button" size="sm" variant="ghost" className="mt-1 h-7 px-0 text-xs font-bold text-[var(--school-primary)]" onClick={() => { setAssignmentSubmitId(String(payload.assignmentId ?? "")); setAssignmentContent(""); setAssignmentFile(null); }}>Resubmit</Button>}</div><span className="rounded-full bg-amber-100 px-2 py-1 text-[11px] font-bold text-amber-900">{String(payload.submissionStatus ?? record.status)}</span></div>; }) : <p className="rounded-xl bg-slate-50 p-3 text-sm text-slate-600">No assignments are currently available.</p>}<form className="space-y-2 rounded-xl border border-slate-100 bg-slate-50 p-3" onSubmit={event => { event.preventDefault(); if (token && selectedChild && assignmentSubmitId) submitParentAssignment.mutate({ token, assignmentId: Number(assignmentSubmitId), studentUserId: selectedChild.id, studentName: selectedChild.name, content: assignmentContent, fileName: assignmentFile?.fileName, mimeType: assignmentFile?.mimeType, dataBase64: assignmentFile?.dataBase64 }); }}><p className="text-xs font-black uppercase tracking-wide text-slate-700">Submit assignment for {selectedChild?.name ?? "a linked child"}</p><select value={assignmentSubmitId} onChange={event => setAssignmentSubmitId(event.target.value)} aria-label="Assignment to submit" className="h-9 w-full rounded-lg border border-slate-200 bg-white px-2 text-xs"><option value="">Select assignment…</option>{assignmentRows.filter(record => record.recordType === "Assignment").map(record => <option key={record.id} value={record.id}>{record.title}</option>)}</select><textarea value={assignmentContent} onChange={event => setAssignmentContent(event.target.value)} placeholder="Write your submission or response" className="min-h-16 w-full rounded-lg border border-slate-200 bg-white p-2 text-xs" required /><input type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={event => { const file = event.target.files?.[0]; if (!file) return; const reader = new FileReader(); reader.onload = () => { if (["application/pdf", "image/jpeg", "image/png"].includes(file.type)) setAssignmentFile({ fileName: file.name, mimeType: file.type as "application/pdf" | "image/jpeg" | "image/png", dataBase64: String(reader.result) }); }; reader.readAsDataURL(file); }} className="w-full text-xs" /><Button type="submit" disabled={submitParentAssignment.isPending || !selectedChild || !assignmentSubmitId || !assignmentContent.trim()} size="sm" className="w-full rounded-lg bg-[var(--school-primary)]">{submitParentAssignment.isPending ? "Submitting…" : "Submit assignment"}</Button></form><Button variant="outline" className="w-full rounded-xl" onClick={() => navigate("/portal/assignments")}>Open learning centre</Button></CardContent></Card></div>
      <div className="grid gap-4 lg:grid-cols-[1.15fr_.85fr]">
        <Card className="brand-card border-0 shadow-sm"><CardHeader><CardTitle className="text-lg">Family action centre</CardTitle><p className="mt-1 text-sm text-slate-500">The next useful action for each linked child, in one place.</p></CardHeader><CardContent className="space-y-3">{familyRecords.length ? familyRecords.slice(0, 5).map(record => <button key={record.id} type="button" onClick={() => navigate(`/portal/${record.module === "finance" ? "finance" : record.module === "attendance" ? "attendance" : "people"}`)} className="flex w-full items-center justify-between rounded-xl border border-slate-100 bg-slate-50 p-3 text-left transition hover:border-emerald-200 hover:bg-emerald-50"><span><span className="block font-bold text-slate-800">{record.title}</span><span className="mt-1 block text-xs text-slate-500">{record.status} · {new Date(record.createdAt).toLocaleDateString()}</span></span><ArrowUpRight className="h-4 w-4 text-[var(--school-primary)]" /></button>) : <p className="rounded-xl bg-slate-50 p-3 text-sm text-slate-600">No linked child records require action yet.</p>}<Button className="w-full rounded-xl bg-[var(--school-primary)]" onClick={() => navigate("/portal/people")}>Open family view <ArrowUpRight className="ml-2 h-4 w-4" /></Button></CardContent></Card>
        <Card className="brand-card border-0 shadow-sm"><CardHeader><CardTitle className="text-lg">Attendance-risk alerts</CardTitle><p className="mt-1 text-sm text-slate-500">Attendance patterns that may need a parent’s attention.</p></CardHeader><CardContent><div className="grid grid-cols-2 gap-3"><div className="rounded-xl bg-red-50 p-4"><p className="text-2xl font-black text-red-700">{absentCount}</p><p className="text-xs font-bold text-red-900">Absent records</p></div><div className="rounded-xl bg-amber-50 p-4"><p className="text-2xl font-black text-amber-700">{lateCount}</p><p className="text-xs font-bold text-amber-900">Late records</p></div></div><p className="mt-4 text-sm leading-6 text-slate-600">{absentCount ? "Please review the attendance detail and contact the school where an absence is unexpected." : "No absence risk is currently flagged in the linked family records."}</p>{absenceExplanationRows.length > 0 && <div className="mt-3 space-y-2"><p className="text-xs font-black uppercase tracking-wide text-slate-600">Absence explanation status</p>{absenceExplanationRows.map(record => <div key={record.id} className="flex items-center justify-between gap-2 rounded-lg bg-white p-2 text-xs"><span className="truncate text-slate-700">{record.title}</span><span className={`rounded-full px-2 py-1 font-bold ${record.status === "approved" ? "bg-emerald-100 text-emerald-800" : record.status === "rejected" ? "bg-red-100 text-red-800" : "bg-amber-100 text-amber-800"}`}>{record.status}</span></div>)}</div>}<Button variant="outline" className="mt-3 w-full rounded-xl" onClick={() => navigate("/portal/attendance")}>Review attendance</Button>{selectedChild && <form className="mt-4 space-y-2 rounded-xl border border-slate-100 bg-slate-50 p-3" onSubmit={event => { event.preventDefault(); if (token) submitAbsenceExplanation.mutate({ token, studentUserId: selectedChild.id, absenceDate, reason: absenceReason, fileName: absenceFile?.fileName, mimeType: absenceFile?.mimeType, dataBase64: absenceFile?.dataBase64 }); }}><p className="text-xs font-black uppercase tracking-wide text-slate-700">Explain an absence</p><input type="date" value={absenceDate} onChange={event => setAbsenceDate(event.target.value)} className="h-9 w-full rounded-lg border border-slate-200 bg-white px-2 text-xs" required /><textarea value={absenceReason} onChange={event => setAbsenceReason(event.target.value)} placeholder="Tell the school why the absence occurred" className="min-h-16 w-full rounded-lg border border-slate-200 bg-white p-2 text-xs" required /><input type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={event => { const file = event.target.files?.[0]; if (!file) return; const reader = new FileReader(); reader.onload = () => { const dataBase64 = String(reader.result); if (["application/pdf", "image/jpeg", "image/png"].includes(file.type)) setAbsenceFile({ fileName: file.name, mimeType: file.type as "application/pdf" | "image/jpeg" | "image/png", dataBase64 }); }; reader.readAsDataURL(file); }} className="w-full text-xs" /><Button type="submit" disabled={submitAbsenceExplanation.isPending || !absenceReason.trim()} size="sm" className="w-full rounded-lg bg-[var(--school-primary)]">{submitAbsenceExplanation.isPending ? "Submitting…" : "Submit explanation"}</Button></form>}</CardContent></Card>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="brand-card border-0 shadow-sm"><CardHeader><CardTitle className="text-lg">Academic progress</CardTitle><p className="mt-1 text-sm text-slate-500">Recent subject scores from linked child records.</p></CardHeader><CardContent>{progressRows.length ? <><div className="h-64" role="img" aria-label="Bar chart of recent subject progress"><ResponsiveContainer width="100%" height="100%"><BarChart data={progressRows} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}><CartesianGrid vertical={false} strokeDasharray="3 3" /><XAxis dataKey="subject" tickLine={false} axisLine={false} /><YAxis domain={[0, 100]} tickLine={false} axisLine={false} /><Tooltip /><Bar dataKey="score" fill="var(--school-primary)" radius={[6, 6, 0, 0]} /></BarChart></ResponsiveContainer></div><p className="mt-2 text-xs text-slate-500">Scores are shown on a 0–100 scale; the table and report-card workspace remain the source of detail.</p></> : <p className="rounded-xl bg-slate-50 p-3 text-sm text-slate-600">Academic progress will appear after assessment records are published.</p>}</CardContent></Card>
        <Card className="brand-card border-0 shadow-sm"><CardHeader><CardTitle className="text-lg">Finance and receipts</CardTitle><p className="mt-1 text-sm text-slate-500">A lightweight summary of payments and outstanding invoices.</p></CardHeader><CardContent><div className="grid grid-cols-2 gap-3"><div className="rounded-xl bg-emerald-50 p-4"><p className="text-2xl font-black text-emerald-700">₦{((parentReceipts.data ?? []).reduce((sum, receipt) => sum + receipt.amountKobo, 0) / 100).toLocaleString()}</p><p className="text-xs font-bold text-emerald-900">Recorded payments</p></div><div className="rounded-xl bg-amber-50 p-4"><p className="text-2xl font-black text-amber-700">{unpaidInvoices}</p><p className="text-xs font-bold text-amber-900">Open invoices</p></div></div><div className="mt-3 space-y-2">{parentReceipts.data?.slice(0, 3).map(receipt => <div key={receipt.id} className="flex items-center justify-between rounded-lg bg-slate-50 p-2 text-xs"><span className="font-semibold text-slate-700">{receipt.receiptNumber}</span><span className="text-slate-500">₦{(receipt.amountKobo / 100).toLocaleString()}</span></div>)}</div><Button variant="outline" className="mt-3 w-full rounded-xl" onClick={() => navigate("/portal/finance")}>Open finance and receipts</Button></CardContent></Card>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="brand-card border-0 shadow-sm"><CardHeader><CardTitle className="text-lg">Communication inbox</CardTitle><p className="mt-1 text-sm text-slate-500">School notices and family messages, with unread state.</p></CardHeader><CardContent className="space-y-2">{visibleAnnouncements.slice(0, 4).map(notice => <button key={notice.id} type="button" onClick={() => { setSelectedAnnouncement(notice.id); setReadAnnouncementIds(ids => ids.includes(notice.id) ? ids : [...ids, notice.id]); }} className="w-full rounded-xl border border-slate-100 bg-slate-50 p-3 text-left hover:bg-emerald-50"><p className="font-bold text-slate-800">{notice.title}</p><p className="mt-1 line-clamp-2 text-xs text-slate-500">{typeof notice.payload === "object" && notice.payload && "body" in notice.payload ? String((notice.payload as { body?: unknown }).body ?? "") : "School message"}</p></button>)}{!visibleAnnouncements.length && <p className="rounded-xl bg-slate-50 p-3 text-sm text-slate-600">No messages match the current inbox.</p>}<Button variant="outline" className="w-full rounded-xl" onClick={() => { setShowAnnouncements(true); window.scrollTo({ top: 0, behavior: "smooth" }); }}>Open full inbox</Button></CardContent></Card>
        <Card className="brand-card border-0 shadow-sm"><CardHeader><div className="flex flex-wrap items-start justify-between gap-3"><div><CardTitle className="text-lg">Parent calendar</CardTitle><p className="mt-1 text-sm text-slate-500">Upcoming school dates, deadlines, and family meetings.</p></div><div className="flex flex-wrap gap-2"><input type="month" value={calendarMonth} onChange={event => setCalendarMonth(event.target.value)} aria-label="Filter calendar month" className="h-9 rounded-lg border border-slate-200 px-2 text-xs" /><select value={calendarType} onChange={event => setCalendarType(event.target.value)} aria-label="Filter calendar type" className="h-9 rounded-lg border border-slate-200 bg-white px-2 text-xs"><option value="all">All types</option><option value="exam">Exams</option><option value="meeting">Meetings</option><option value="fee">Fees</option><option value="event">Events</option></select><Button type="button" size="sm" variant="outline" onClick={downloadParentCalendarPdf}>Download PDF</Button><Button type="button" size="sm" variant="outline" onClick={downloadParentCalendarIcs}>Download ICS</Button></div></div></CardHeader><CardContent className="space-y-2">{upcoming.length ? upcoming.map(event => <button key={event.id} type="button" onClick={() => navigate("/portal/calendar")} className="flex w-full items-center justify-between rounded-xl border border-slate-100 bg-slate-50 p-3 text-left hover:bg-violet-50"><span><span className="block font-bold text-slate-800">{event.title}</span><span className="mt-1 block text-xs text-slate-500">{new Date(event.dueAt ?? event.createdAt).toLocaleString()}</span></span><ArrowUpRight className="h-4 w-4 text-[var(--school-primary)]" /></button>) : <p className="rounded-xl bg-slate-50 p-3 text-sm text-slate-600">No upcoming calendar items are available.</p>}<Button variant="outline" className="w-full rounded-xl" onClick={() => navigate("/portal/calendar")}>Open calendar</Button></CardContent></Card>
      </div>
    </section>;
  })() : null;
  return (
    <>
      <ModuleTrail />
      <section
        className="mb-5 overflow-hidden rounded-3xl border border-emerald-100 bg-gradient-to-br from-[var(--school-primary)] to-[var(--school-primary)]/85 p-5 text-white shadow-lg shadow-emerald-950/10 sm:p-6"
        aria-label={`${roleDashboard.eyebrow} welcome`}
      >
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[var(--school-accent)]">
              {roleDashboard.eyebrow} · {timeGreeting}
            </p>
            <h2 className="mt-2 text-2xl font-black tracking-tight sm:text-3xl">
              {roleDashboard.title}
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-6 text-emerald-50/80">
              {roleDashboard.description}
            </p>
          </div>
          <div className="grid w-full gap-2 sm:grid-cols-3 lg:w-auto">
            {roleActions.map(action => (
              <button
                key={action.module}
                type="button"
                onClick={() => navigate(`/portal/${action.module}`)}
                className="group rounded-2xl border border-white/15 bg-white/10 px-3 py-3 text-left transition hover:-translate-y-0.5 hover:bg-white/18 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--school-accent)]"
              >
                <span className="block text-xs font-black">{action.label}</span>
                <span className="mt-1 inline-flex items-center text-[10px] font-bold text-emerald-50/70">
                  Open workspace{" "}
                  <ArrowUpRight className="ml-1 h-3 w-3 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>
      <section
        className="mb-5 rounded-2xl border border-amber-100 bg-amber-50/70 p-4 shadow-sm"
        aria-label="School announcements"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-[var(--school-accent)]/15 text-[var(--school-primary)]">
              <BellRing className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-black text-[var(--school-primary)]">
                School announcements
              </p>
              <p className="text-xs text-slate-600">
                New notices refresh automatically every 15 seconds.
              </p>
            </div>
            {(announcements.data?.length ?? 0) > 0 && (
              <Badge className="border-0 bg-[var(--school-primary)] text-white">
                {unreadAnnouncements.length} unread
              </Badge>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowAnnouncements(value => !value)}
              aria-expanded={showAnnouncements}
            >
              {showAnnouncements ? "Hide notices" : "View notices"}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setLoudAlertsEnabled(value => !value)}
              aria-pressed={loudAlertsEnabled}
            >
              {loudAlertsEnabled ? "Loud alerts on" : "Enable loud alerts"}
            </Button>
            {unreadAnnouncements.length > 0 && (
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  setReadAnnouncementIds(
                    (announcements.data ?? []).map(notice => notice.id)
                  )
                }
              >
                Mark all as read
              </Button>
            )}
          </div>
        </div>
        {showAnnouncements && (
          <div className="mt-4 space-y-2">
            <div className="grid gap-2 sm:grid-cols-[1fr_150px]">
              <input
                value={announcementSearch}
                onChange={event => setAnnouncementSearch(event.target.value)}
                aria-label="Search announcements"
                placeholder="Search announcements by keyword"
                className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none transition focus:ring-2 focus:ring-[var(--school-primary)]"
              />
              <AnnouncementCategorySelect
                value={announcementCategory}
                onChange={setAnnouncementCategory}
              />
            </div>
            {announcements.isLoading ? (
              <Skeleton className="h-14 rounded-xl" />
            ) : announcements.isError ? (
              <p
                className="rounded-xl bg-white p-3 text-sm text-red-700"
                role="alert"
              >
                Announcements could not be loaded. Please try again.
              </p>
            ) : visibleAnnouncements.length ? (
              visibleAnnouncements.map(notice => (
                <button
                  type="button"
                  key={notice.id}
                  onClick={() => {
                    setSelectedAnnouncement(notice.id);
                    setReadAnnouncementIds(ids =>
                      ids.includes(notice.id) ? ids : [...ids, notice.id]
                    );
                  }}
                  className="w-full rounded-xl bg-white p-3 text-left motion-safe:transition-all motion-safe:duration-200 motion-safe:ease-out motion-safe:hover:-translate-y-0.5 motion-safe:hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--school-primary)]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-bold text-slate-800">{notice.title}</p>
                    <span className="text-xs text-slate-500">
                      {new Date(notice.createdAt).toLocaleString()}
                    </span>
                  </div>
                  {selectedAnnouncement === notice.id ? (
                    <p className="mt-2 max-h-96 whitespace-pre-wrap text-sm leading-6 text-slate-600 motion-safe:transition-all motion-safe:duration-200 motion-safe:ease-out">
                      {typeof notice.payload === "object" &&
                      notice.payload &&
                      "body" in notice.payload
                        ? String(
                            (notice.payload as { body?: unknown }).body ?? ""
                          )
                        : "New school notice available."}
                    </p>
                  ) : (
                    <p className="mt-1 text-xs font-semibold text-[var(--school-primary)]">
                      Open full announcement
                    </p>
                  )}
                </button>
              ))
            ) : (
              <p className="rounded-xl bg-white p-3 text-sm text-slate-600">
                {announcementEmptyState(
                  announcementSearch,
                  announcementCategory
                )}
              </p>
            )}
          </div>
        )}
      </section>
      {user.role === "teacher" && (
        <section className="mb-5 rounded-2xl border border-rose-100 bg-rose-50/70 p-4 shadow-sm" aria-label="Question repair alerts">
          <div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-sm font-black text-rose-900">Question review alerts</p><p className="mt-1 text-xs text-rose-800/80">Administrators may update options or correct answers before student delivery.</p></div><Badge className="border-0 bg-rose-600 text-white">{unreadRepairAlerts.length} unread repair alert{unreadRepairAlerts.length === 1 ? "" : "s"}</Badge></div>
          <div className="mt-3 space-y-2">{repairAlerts.isLoading ? <Skeleton className="h-12 rounded-xl" /> : repairAlerts.data?.length ? repairAlerts.data.map(alert => { const payload = typeof alert.payload === "object" && alert.payload ? alert.payload as { body?: unknown; recordIds?: unknown } : {}; const recordIds = Array.isArray(payload.recordIds) ? payload.recordIds.map(Number).filter(Number.isInteger) : []; const firstQuestionId = recordIds[0]; return <div key={alert.id} className={`flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white p-3 ${alert.status === "unread" ? "ring-1 ring-rose-200" : "opacity-75"}`}><button type="button" className="min-w-0 flex-1 text-left" onClick={() => { if (firstQuestionId) localStorage.setItem("portal-repair-focus", String(firstQuestionId)); void (alert.status === "unread" ? markRepairAlertRead.mutateAsync({ token: token ?? "", id: alert.id }) : Promise.resolve()); navigate("/portal/settings"); }}><p className="font-bold text-slate-800">{alert.title}</p><p className="mt-1 text-xs leading-5 text-slate-600">{String(payload.body ?? "Review modified CBT questions.")}</p><p className="mt-1 text-[11px] font-bold text-rose-700">Open modified question review</p></button>{alert.status === "unread" && <Button type="button" size="sm" variant="outline" disabled={markRepairAlertRead.isPending} onClick={() => markRepairAlertRead.mutate({ token: token ?? "", id: alert.id })}>Mark as read</Button>}</div>; }) : <p className="rounded-xl bg-white p-3 text-xs text-slate-600">No administrator question repairs have been reported.</p>}</div>
        </section>
      )}
      <section
        className="relative overflow-hidden rounded-[28px] p-6 text-white shadow-[0_20px_45px_rgba(15,92,75,.18)] sm:p-8"
        style={{ backgroundColor: school?.primaryColor ?? "#0f5c4b" }}
      >
        <div className="absolute -right-12 -top-16 h-56 w-56 rounded-full bg-amber-300/15 blur-2xl" />
        <div className="relative flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <Badge className="border-0 bg-white/15 px-3 py-1 text-white hover:bg-white/15">
              {user.role.replace("_", " ")}
            </Badge>
            <h2 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl">
              {timeGreeting}, {user.name.split(" ")[0]}.
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-6 text-emerald-50/80">
              {school?.name ?? "Your school"} is ready for today’s teaching,
              family communication and operational decisions.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <p className="inline-flex rounded-full border border-white/15 bg-black/10 px-3 py-1.5 text-xs font-bold text-emerald-50/90">
                {priorityAction.summary}
              </p>
              <p
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-bold text-emerald-50/90"
                aria-label={`${dashboard.data.taskInbox.length} pending tasks`}
              >
                {dashboard.data.taskInbox.length} pending task
                {dashboard.data.taskInbox.length === 1 ? "" : "s"}
              </p>
              <p
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-bold text-emerald-50/90"
                aria-label={`${unreadAnnouncements.length} unread notifications`}
              >
                {unreadAnnouncements.length} unread notification
                {unreadAnnouncements.length === 1 ? "" : "s"}
              </p>
            </div>
          </div>
          <Button
            onClick={() => navigate(priorityAction.destination)}
            className="rounded-xl bg-white hover:bg-emerald-50"
            style={{ color: school?.primaryColor ?? "#0f5c4b" }}
          >
            {priorityAction.label} <ArrowUpRight className="ml-2 h-4 w-4" />
          </Button>
        </div>
      </section>
      <SchoolAccountDetailsPanel />
      {parentDashboardPanel}
      <section className="mt-6 rounded-[24px] border border-emerald-100 bg-emerald-50/65 p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[.18em] text-[var(--school-accent)]">
              {roleDashboard.eyebrow}
            </p>
            <h3 className="mt-2 text-xl font-black tracking-tight text-[var(--school-primary)]">
              {roleDashboard.title}
            </h3>
            <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-600">
              {roleDashboard.description}
            </p>
          </div>
          <span className="text-xs font-bold text-[var(--school-primary)]">
            {roleActions.length} quick routes available
          </span>
        </div>
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          {roleStats.map(stat => (
            <div
              key={stat.label}
              className="rounded-xl border border-emerald-100 bg-white/80 px-4 py-3"
            >
              <p className="text-2xl font-black tracking-tight text-[var(--school-primary)]">
                {stat.value}
              </p>
              <p className="mt-1 text-xs font-bold text-slate-500">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          {roleActions.map(action => (
            <button
              key={action.module}
              onClick={() => navigate(`/portal/${action.module}`)}
              className="group flex min-h-11 items-center justify-between rounded-xl border border-emerald-100 bg-white px-4 py-3 text-left text-sm font-bold text-slate-800 shadow-sm transition hover:-translate-y-0.5 hover:border-emerald-200 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--school-primary)] focus-visible:ring-offset-2"
            >
              {action.label}
              <ArrowUpRight className="h-4 w-4 text-[var(--school-primary)] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </button>
          ))}
        </div>
      </section>
      <section className="mt-6 grid gap-6 lg:grid-cols-[1.15fr_.85fr]">
        <Card className="brand-card border-0 shadow-sm">
          <CardHeader>
            <div className="flex items-start justify-between gap-3">
              <div>
                <CardTitle className="text-lg">Your task inbox</CardTitle>
                <p className="mt-1 text-sm text-slate-500">
                  Prioritized next steps for this role, based on the latest
                  school records.
                </p>
              </div>
              <Badge className="border-0 bg-[var(--school-primary)] text-white">
                {dashboard.data.taskInbox.length}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {dashboard.data.taskInbox.length ? (
              dashboard.data.taskInbox.map(task => (
                <div
                  key={task.id}
                  className="group flex w-full items-start justify-between gap-4 rounded-2xl border border-slate-100 bg-slate-50 p-4 transition hover:-translate-y-0.5 hover:shadow-sm"
                >
                  <button
                    type="button"
                    onClick={() => navigate(task.destination)}
                    className="min-w-0 flex-1 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--school-primary)]"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-bold text-slate-800">{task.title}</p>
                      {task.priority === "high" && (
                        <span className="rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-black uppercase tracking-wide text-red-700">
                          Priority
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-sm text-slate-500">{task.detail}</p>
                  </button>
                  {task.recordId &&
                  ["super_admin", "admin"].includes(user.role) ? (
                    <div className="flex shrink-0 flex-wrap gap-2">
                      <Button
                        size="sm"
                        className="h-8 px-2 text-xs"
                        disabled={taskStatus.isPending}
                        onClick={() => {
                          setReviewTask({
                            id: task.recordId,
                            title: task.title,
                            action: "approved",
                          });
                          setReviewReason("");
                          setReviewNote("");
                        }}
                      >
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-8 px-2 text-xs"
                        disabled={taskStatus.isPending}
                        onClick={() => {
                          setReviewTask({
                            id: task.recordId,
                            title: task.title,
                            action: "rejected",
                          });
                          setReviewReason("");
                          setReviewNote("");
                        }}
                      >
                        Reject
                      </Button>
                    </div>
                  ) : (
                    <ArrowUpRight className="mt-1 h-4 w-4 shrink-0 text-[var(--school-primary)] transition-transform group-hover:translate-x-0.5" />
                  )}
                </div>
              ))
            ) : (
              <p className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">
                No tasks need attention right now.
              </p>
            )}
          </CardContent>
        </Card>
        <Card className="brand-card border-0 shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg">
              {user.role === "teacher"
                ? "Teacher Today"
                : user.role === "parent"
                  ? "Family action plan"
                  : "Decision center"}
            </CardTitle>
            <p className="mt-1 text-sm text-slate-500">
              {user.role === "teacher"
                ? "A focused start for attendance, marking, and learning work."
                : user.role === "parent"
                  ? "Next steps grouped around your linked wards."
                  : "The signal that should shape your next decision."}
            </p>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 text-sm">
              {user.role === "teacher" && (
                <>
                  <p className="rounded-xl bg-emerald-50 p-3 font-semibold text-emerald-900">
                    Take attendance first, then review pending learning work.
                  </p>
                  <Button
                    className="w-full rounded-xl bg-[var(--school-primary)]"
                    onClick={() => navigate("/portal/attendance")}
                  >
                    Open today’s register{" "}
                    <ArrowUpRight className="ml-2 h-4 w-4" />
                  </Button>
                </>
              )}
              {user.role === "parent" && (
                <>
                  <p className="rounded-xl bg-amber-50 p-3 font-semibold text-amber-900">
                    Check attendance, assignments, and notices for each linked
                    ward.
                  </p>
                  <Button
                    className="w-full rounded-xl bg-[var(--school-primary)]"
                    onClick={() => navigate("/portal/people")}
                  >
                    Open family view <ArrowUpRight className="ml-2 h-4 w-4" />
                  </Button>
                </>
              )}
              {user.role !== "teacher" && user.role !== "parent" && (
                <>
                  <p className="rounded-xl bg-violet-50 p-3 font-semibold text-violet-900">
                    {dashboard.data.metrics.pendingApprovals
                      ? `${dashboard.data.metrics.pendingApprovals} approval items need review.`
                      : "No approval items are waiting right now."}
                  </p>
                  <Button
                    className="w-full rounded-xl bg-[var(--school-primary)]"
                    onClick={() =>
                      navigate(
                        user.role === "student"
                          ? "/portal/work"
                          : "/portal/approvals"
                      )
                    }
                  >
                    {user.role === "student"
                      ? "Open study work"
                      : "Open decision queue"}{" "}
                    <ArrowUpRight className="ml-2 h-4 w-4" />
                  </Button>
                </>
              )}
            </div>
          </CardContent>
        </Card>
      </section>
      {user.role === "teacher" && (
        <section className="mt-6 rounded-[24px] border border-emerald-100 bg-emerald-50/40 p-5 sm:p-6" aria-labelledby="teacher-action-centre-title">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div><p className="text-xs font-black uppercase tracking-[0.18em] text-emerald-700">All teacher tools</p><h2 id="teacher-action-centre-title" className="mt-1 text-xl font-black text-slate-950">Open a workspace</h2><p className="mt-1 text-sm text-slate-600">Every teacher feature is available as a direct action button below.</p></div>
            <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-emerald-800">{teacherActionButtons.length} actions</span>
          </div>
          <div className="mt-5 grid gap-5 lg:grid-cols-2">
            {teacherActionGroups.map(group => <div key={group.label} className="rounded-2xl bg-white/85 p-4 shadow-sm"><h3 className="text-sm font-black text-slate-900">{group.label}</h3><div className="mt-3 grid gap-2 sm:grid-cols-2">{group.items.map(item => <Button key={item.label} type="button" variant="outline" className="h-auto min-h-11 justify-between gap-2 rounded-xl border-slate-200 bg-white px-3 py-2 text-left text-xs font-bold text-slate-800 hover:border-emerald-300 hover:bg-emerald-50" onClick={() => navigate(item.href)}><span className="min-w-0 truncate">{item.label}</span><ArrowUpRight className="h-4 w-4 shrink-0 text-emerald-700" /></Button>)}</div></div>)}
          </div>
        </section>
      )}
      <section className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metricStyle.map(metric => {
          const Icon = metric.icon;
          const value = dashboard.data.metrics[metric.key];
          return (
            <Card key={metric.key} className="brand-card border-0 shadow-sm">
              <CardContent className="flex items-center justify-between p-5">
                <div>
                  <p className="text-sm font-medium text-slate-500">
                    {metric.label}
                  </p>
                  <p className="mt-1 text-3xl font-black tracking-tight text-slate-900">
                    {value}
                  </p>
                </div>
                <div
                  className={`brand-icon grid h-11 w-11 place-items-center rounded-2xl ${metric.tone}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
              </CardContent>
            </Card>
          );
        })}
      </section>
      <section className="mt-6 grid gap-6 xl:grid-cols-[1.35fr_.65fr]">
        <Card className="brand-card border-0 shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg">School activity pulse</CardTitle>
            <p className="mt-1 text-sm text-slate-500">
              Seven-day view of recorded activity and completed attendance.
              Values update from live school records.
            </p>
          </CardHeader>
          <CardContent>
            <div
              className="h-72"
              role="img"
              aria-label="Line chart showing school activity and present attendance over seven days"
            >
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={dashboard.data.charts.activitySeries}
                  margin={{ top: 10, right: 12, left: -20, bottom: 0 }}
                >
                  <CartesianGrid
                    vertical={false}
                    strokeDasharray="3 3"
                    stroke="#dbe7e3"
                  />
                  <XAxis dataKey="day" tickLine={false} axisLine={false} />
                  <YAxis
                    allowDecimals={false}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip
                    contentStyle={{ borderRadius: 14, borderColor: "#dbe7e3" }}
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="activity"
                    name="Activity"
                    stroke={school?.primaryColor ?? "#0f5c4b"}
                    strokeWidth={3}
                    dot={{ r: 3 }}
                    activeDot={{ r: 6 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="attendance"
                    name="Present"
                    stroke={school?.accentColor ?? "#d9902f"}
                    strokeWidth={3}
                    dot={{ r: 3 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <p className="mt-3 rounded-xl bg-slate-50 px-3 py-2 text-xs font-medium leading-5 text-slate-600">
              {dashboard.data.charts.activitySeries.length
                ? `Latest view: ${dashboard.data.charts.activitySeries.at(-1)?.activity ?? 0} recorded activities and ${dashboard.data.charts.activitySeries.at(-1)?.attendance ?? 0} present learners.`
                : "No activity has been recorded in the current seven-day window."}
            </p>
            <p className="sr-only">
              Activity trend:{" "}
              {dashboard.data.charts.activitySeries
                .map(
                  point =>
                    `${point.day}: ${point.activity} activities and ${point.attendance} present`
                )
                .join("; ")}
            </p>
          </CardContent>
        </Card>
        <Card className="brand-card border-0 shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg">Attendance mix</CardTitle>
            <p className="mt-1 text-sm text-slate-500">
              Current attendance records by status.
            </p>
          </CardHeader>
          <CardContent>
            <div
              className="h-56"
              role="img"
              aria-label="Pie chart showing present, late, and absent attendance"
            >
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={[
                      {
                        name: "Present",
                        value: dashboard.data.charts.attendance.present,
                      },
                      {
                        name: "Late",
                        value: dashboard.data.charts.attendance.late,
                      },
                      {
                        name: "Absent",
                        value: dashboard.data.charts.attendance.absent,
                      },
                    ]}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={48}
                    outerRadius={76}
                    paddingAngle={3}
                  >
                    {[
                      school?.primaryColor ?? "#0f5c4b",
                      school?.accentColor ?? "#d9902f",
                      "#c2410c",
                    ].map(color => (
                      <Cell key={color} fill={color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="grid grid-cols-3 gap-2 text-center text-xs">
              <span>
                <b className="block text-sm text-slate-800">
                  {dashboard.data.charts.attendance.present}
                </b>
                Present
              </span>
              <span>
                <b className="block text-sm text-slate-800">
                  {dashboard.data.charts.attendance.late}
                </b>
                Late
              </span>
              <span>
                <b className="block text-sm text-slate-800">
                  {dashboard.data.charts.attendance.absent}
                </b>
                Absent
              </span>
            </div>
          </CardContent>
        </Card>
      </section>
      <section className="mt-6">
        <Card className="brand-card border-0 shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg">Decision signals</CardTitle>
            <p className="mt-1 text-sm text-slate-500">
              Live records across approvals, workload, engagement, and learning
              intelligence.
            </p>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {(
                [
                  {
                    key: "approvals",
                    label: "Approvals",
                    color: "var(--school-chart-1)",
                  },
                  {
                    key: "workload",
                    label: "Workload",
                    color: "var(--school-chart-2)",
                  },
                  {
                    key: "engagement",
                    label: "Engagement",
                    color: "var(--school-chart-3)",
                  },
                  {
                    key: "learningIntelligence",
                    label: "Learning intelligence",
                    color: "var(--school-chart-4)",
                  },
                ] as const
              ).map(signal => {
                const value = dashboard.data.charts.decisionSignals[signal.key];
                const width = Math.min(100, value * 10);
                return (
                  <div
                    key={signal.key}
                    className="rounded-2xl border border-slate-100 bg-slate-50 p-4"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-sm font-bold text-slate-700">
                        {signal.label}
                      </p>
                      <span className="text-xl font-black text-[var(--school-primary)]">
                        {value}
                      </span>
                    </div>
                    <div
                      className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200"
                      role="img"
                      aria-label={`${signal.label}: ${value} records`}
                    >
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${width}%`,
                          backgroundColor: signal.color,
                        }}
                      />
                    </div>
                    <p className="mt-2 text-xs text-slate-500">
                      {value
                        ? `${value} live records in view.`
                        : "No records in view."}
                    </p>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </section>
      <section className="mt-6">
        <Card className="brand-card border-0 shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg">Fee collection movement</CardTitle>
            <p className="mt-1 text-sm text-slate-500">
              Receipts recorded each day, shown in Nigerian naira.
            </p>
          </CardHeader>
          <CardContent>
            <div
              className="h-56"
              role="img"
              aria-label="Bar chart showing fee collection by day"
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={dashboard.data.charts.activitySeries}
                  margin={{ top: 8, right: 12, left: -20, bottom: 0 }}
                >
                  <CartesianGrid
                    vertical={false}
                    strokeDasharray="3 3"
                    stroke="#dbe7e3"
                  />
                  <XAxis dataKey="day" tickLine={false} axisLine={false} />
                  <YAxis
                    tickFormatter={value => `₦${Math.round(value / 100)}`}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip
                    formatter={(value: number) => [
                      `₦${(value / 100).toLocaleString()}`,
                      "Receipts",
                    ]}
                    contentStyle={{ borderRadius: 14, borderColor: "#dbe7e3" }}
                  />
                  <Bar
                    dataKey="feesKobo"
                    name="Receipts"
                    radius={[8, 8, 0, 0]}
                    fill={school?.accentColor ?? "#d9902f"}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </section>
      {user.role === "parent" && (
        <section className="mt-6">
          <Card className="brand-card border-0 shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg">My linked wards</CardTitle>
            </CardHeader>
            <CardContent>
              {family.isLoading ? (
                <Skeleton className="h-20 rounded-2xl" />
              ) : family.isError ? (
                <div className="brand-tile rounded-2xl border p-4 text-sm leading-6 text-slate-600">
                  <p className="font-bold text-slate-800">
                    Your ward records are temporarily unavailable.
                  </p>
                  <p className="mt-1">
                    Your family links remain protected. Please try again when
                    your connection is restored.
                  </p>
                  <Button
                    variant="link"
                    className="brand-text mt-2 h-auto p-0"
                    onClick={() => void family.refetch()}
                  >
                    Reload ward records
                  </Button>
                </div>
              ) : family.data?.length ? (
                <div className="space-y-2">
                  {family.data.slice(0, 5).map(record => (
                    <div key={record.id} className="brand-tile rounded-2xl p-3">
                      <p className="font-bold text-slate-800">{record.title}</p>
                      <p className="mt-1 text-sm text-slate-500">
                        {record.recordType} · {record.status}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="brand-tile rounded-2xl p-4 text-sm leading-6 text-slate-600">
                  No ward records are linked to your account yet. Please contact
                  the school office to confirm your family connection.
                </p>
              )}
            </CardContent>
          </Card>
        </section>
      )}
      {reviewTask && (
        <div
          className="fixed inset-0 z-[60] grid place-items-center bg-slate-950/40 p-4"
          role="presentation"
        >
          <div
            className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl"
            role="dialog"
            aria-modal="true"
            aria-labelledby="review-dialog-title"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2
                  id="review-dialog-title"
                  className="text-xl font-black text-[var(--school-primary)]"
                >
                  {reviewTask.action === "approved"
                    ? "Approve task"
                    : "Reject task"}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  {reviewTask.title}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setReviewTask(null)}
                className="rounded-lg px-2 py-1 text-sm font-bold text-slate-500 hover:bg-slate-100"
                aria-label="Close reviewer note dialog"
              >
                Close
              </button>
            </div>
            <form
              className="mt-5 space-y-4"
              onSubmit={event => {
                event.preventDefault();
                taskStatus.mutate({
                  token: token ?? "",
                  recordIds: [reviewTask.id],
                  status: reviewTask.action,
                  reviewNote: `${reviewReason.trim()}${reviewReason.trim() && reviewNote.trim() ? " — " : ""}${reviewNote.trim()}`,
                });
              }}
            >
              <label className="block text-sm font-bold text-slate-700">
                Reason{" "}
                <select
                  value={reviewReason}
                  onChange={event => setReviewReason(event.target.value)}
                  className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
                >
                  <option value="">Select an optional reason</option>
                  {reviewReasonOptions.map(reason => (
                    <option key={reason} value={reason}>
                      {reason}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block text-sm font-bold text-slate-700">
                Reviewer note{" "}
                <textarea
                  value={reviewNote}
                  onChange={event => setReviewNote(event.target.value)}
                  className="mt-1.5 min-h-28 w-full rounded-xl border border-slate-200 bg-white p-3 text-sm"
                  placeholder="Add context for the teacher or administrator (optional)"
                  maxLength={500}
                />
              </label>
              {taskStatus.error && (
                <p className="text-sm font-medium text-red-700" role="alert">
                  {taskStatus.error.message}
                </p>
              )}
              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setReviewTask(null)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={taskStatus.isPending}>
                  {taskStatus.isPending
                    ? "Saving…"
                    : reviewTask.action === "approved"
                      ? "Approve task"
                      : "Reject task"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
      <section className="mt-6 grid gap-6 xl:grid-cols-[1.25fr_.75fr]">
        <Card className="brand-card border-0 shadow-sm">
          <CardHeader className="flex-row items-center justify-between">
            <div>
              <CardTitle className="text-lg">Operational pulse</CardTitle>
              <p className="mt-1 text-sm text-slate-500">
                Your first workspace is ready. Build the school structure in the
                order that suits your team.
              </p>
            </div>
            {permittedModules.has("operations") && (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => navigate("/portal/operations")}
                aria-label="Open school operations"
              >
                <CalendarClock className="brand-text h-5 w-5" />
              </Button>
            )}
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-2">
            {operationalActions.map(item => (
              <button
                key={item.title}
                onClick={() => navigate(`/portal/${item.module}`)}
                className="brand-tile group rounded-2xl border border-slate-100 bg-slate-50 p-4 text-left transition duration-150 hover:-translate-y-0.5 hover:shadow-sm"
              >
                <item.icon className="brand-text h-5 w-5" />
                <p className="mt-3 font-bold text-slate-800">{item.title}</p>
                <p className="mt-1 text-sm leading-5 text-slate-500">
                  {item.text}
                </p>
              </button>
            ))}
          </CardContent>
        </Card>
        <Card className="brand-card border-0 shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg">Latest communication</CardTitle>
          </CardHeader>
          <CardContent>
            {dashboard.data.recentMessages.length ? (
              <div className="space-y-3">
                {dashboard.data.recentMessages.map(message => (
                  <div
                    key={message.id}
                    className="brand-tile rounded-2xl border border-slate-100 p-3"
                  >
                    <p className="font-bold text-slate-800">
                      {message.subject}
                    </p>
                    <p className="mt-1 line-clamp-2 text-sm text-slate-500">
                      {message.body}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="brand-tile rounded-2xl p-5">
                <p className="font-bold text-slate-800">Your inbox is clear.</p>
                <p className="mt-1 text-sm leading-5 text-slate-600">
                  When your team begins sending school updates, the most recent
                  messages will appear here.
                </p>
                <Button
                  variant="link"
                  className="brand-text mt-2 h-auto p-0"
                  onClick={() => navigate("/portal/communication")}
                >
                  Create a school update{" "}
                  <ArrowUpRight className="ml-1 h-3.5 w-3.5" />
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </section>
    </>
  );
}

function TeacherProfilePanel() {
  const { token, user } = usePortalSession();
  const directory = trpc.portal.teacherDirectory.useQuery(
    { token: token ?? "" },
    { enabled: Boolean(token) }
  );
  const [teacherId, setTeacherId] = useState(0);
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [qualification, setQualification] = useState("");
  const [trcnCertificateType, setTrcnCertificateType] = useState("");
  const [trcnCertificateNumber, setTrcnCertificateNumber] = useState("");
  const [documentTitle, setDocumentTitle] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [notice, setNotice] = useState("");
  const teacher =
    directory.data?.find(item => item.id === teacherId) ?? directory.data?.[0];
  useEffect(() => {
    if (teacher) {
      setTeacherId(teacher.id);
      setEmail(teacher.email ?? "");
      setPhone(teacher.phone ?? "");
      setAccountNumber(teacher.accountNumber ?? "");
      setQualification(teacher.qualification ?? "");
    }
  }, [
    teacher?.id,
    teacher?.email,
    teacher?.phone,
    teacher?.accountNumber,
    teacher?.qualification,
  ]);
  const update = trpc.portal.updateTeacherProfile.useMutation({
    onSuccess: () => {
      setNotice("Teacher profile saved.");
      void directory.refetch();
    },
  });
  const upload = trpc.portal.uploadTeacherDocument.useMutation({
    onSuccess: result => {
      setFile(null);
      setDocumentTitle("");
      setNotice("Document uploaded securely.");
      void directory.refetch();
    },
  });
  if (directory.isLoading)
    return (
      <section className="mb-6 rounded-2xl border border-slate-100 bg-white p-6">
        <Skeleton className="h-8 w-64 rounded-xl" />
        <Skeleton className="mt-4 h-32 rounded-xl" />
      </section>
    );
  if (directory.isError)
    return (
      <section
        className="mb-6 rounded-2xl border border-red-100 bg-red-50 p-5 text-sm text-red-700"
        role="alert"
      >
        Teacher profiles could not be loaded. {directory.error.message}
      </section>
    );
  if (!teacher)
    return (
      <section className="mb-6 rounded-2xl border border-amber-100 bg-amber-50 p-5 text-sm text-amber-900">
        No teacher account is available yet. Create or activate a teacher
        account first.
      </section>
    );
  const handleUpload = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!token || !file) return;
    const dataBase64 = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error("Could not read file."));
      reader.readAsDataURL(file);
    });
    upload.mutate({
      token,
      teacherId: teacher.id,
      title:
        documentTitle ||
        (trcnCertificateType
          ? "TRCN Certificate"
          : file.type.startsWith("image/")
            ? "Profile image"
            : file.name),
      certificateType: trcnCertificateType || undefined,
      certificateNumber: trcnCertificateNumber || undefined,
      fileName: file.name,
      mimeType: file.type as
        | "application/pdf"
        | "image/jpeg"
        | "image/png"
        | "application/msword"
        | "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      dataBase64,
    });
  };
  return (
    <section
      className="mb-6 rounded-[24px] border border-indigo-100 bg-indigo-50/45 p-5 sm:p-6"
      aria-labelledby="teacher-profile-title"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[.18em] text-indigo-600">
            People & roles · staff records
          </p>
          <h3
            id="teacher-profile-title"
            className="mt-2 text-xl font-black text-[var(--school-primary)]"
          >
            Teacher profiles & documents
          </h3>
          <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-600">
            Keep each teacher’s contact, banking, qualification, image, and
            supporting result records in one secure staff profile.
          </p>
        </div>
        {user?.role !== "teacher" && (
          <select
            value={teacher.id}
            onChange={event => setTeacherId(Number(event.target.value))}
            className="h-10 rounded-xl border border-white bg-white px-3 text-sm font-bold"
            aria-label="Teacher profile"
          >
            {directory.data?.map(item => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        )}
      </div>
      <div className="mt-5 grid gap-4 lg:grid-cols-[1.2fr_.8fr]">
        <form
          className="rounded-2xl border border-white bg-white p-4"
          onSubmit={event => {
            event.preventDefault();
            if (token)
              update.mutate({
                token,
                teacherId: teacher.id,
                email,
                phone,
                accountNumber,
                qualification,
                profileUrl: teacher.profileUrl ?? "",
              });
          }}
        >
          <div className="flex items-center gap-3">
            {teacher.profileUrl ? (
              <img
                src={teacher.profileUrl}
                alt={`${teacher.name} profile`}
                className="h-14 w-14 rounded-2xl object-cover"
              />
            ) : (
              <div className="grid h-14 w-14 place-items-center rounded-2xl bg-indigo-100 text-lg font-black text-indigo-700">
                {teacher.name.slice(0, 1)}
              </div>
            )}
            <div>
              <p className="font-black text-slate-800">{teacher.name}</p>
              <p className="text-xs text-slate-500">{teacher.username}</p>
            </div>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <input
              value={email}
              onChange={event => setEmail(event.target.value)}
              type="email"
              className="h-10 rounded-xl border border-slate-200 px-3 text-sm"
              placeholder="Email address"
              aria-label="Teacher email"
            />
            <input
              value={phone}
              onChange={event => setPhone(event.target.value)}
              className="h-10 rounded-xl border border-slate-200 px-3 text-sm"
              placeholder="Phone number"
              aria-label="Teacher phone"
            />
            <input
              value={accountNumber}
              onChange={event => setAccountNumber(event.target.value)}
              className="h-10 rounded-xl border border-slate-200 px-3 text-sm"
              placeholder="Account number"
              aria-label="Teacher account number"
            />
            <input
              value={teacher.profileUrl ?? ""}
              readOnly
              className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm"
              placeholder="Profile image uploaded below"
              aria-label="Teacher profile image URL"
            />
          </div>
          <textarea
            value={qualification}
            onChange={event => setQualification(event.target.value)}
            className="mt-3 min-h-24 w-full rounded-xl border border-slate-200 p-3 text-sm"
            placeholder="Qualification(s), institution, year, certifications"
            aria-label="Teacher qualification"
          />
          <Button
            type="submit"
            className="mt-3 rounded-xl bg-[var(--school-primary)]"
            disabled={update.isPending}
          >
            {update.isPending ? "Saving…" : "Save teacher profile"}
          </Button>
        </form>
        <div className="rounded-2xl border border-white bg-white p-4">
          <p className="font-black text-slate-800">
            Attach image, TRCN certificate, or result document
          </p>
          <p className="mt-1 text-xs leading-5 text-slate-500">
            TRCN information is optional. PDF, JPG, PNG, DOC, or DOCX up to 10
            MB.
          </p>
          <select
            value={trcnCertificateType}
            onChange={event => setTrcnCertificateType(event.target.value)}
            className="mt-3 h-10 w-full rounded-xl border border-slate-200 px-3 text-sm"
            aria-label="TRCN certificate type"
          >
            <option value="">No TRCN certificate selected</option>
            <option value="TRCN Full Registration Certificate">
              TRCN Full Registration Certificate
            </option>
            <option value="TRCN Provisional Certificate">
              TRCN Provisional Certificate
            </option>
            <option value="TRCN Certificate of Attendance">
              TRCN Certificate of Attendance
            </option>
            <option value="Other TRCN document">Other TRCN document</option>
          </select>
          <input
            value={trcnCertificateNumber}
            onChange={event => setTrcnCertificateNumber(event.target.value)}
            className="mt-2 h-10 w-full rounded-xl border border-slate-200 px-3 text-sm"
            placeholder="TRCN certificate number (optional)"
            aria-label="TRCN certificate number"
          />
          <form className="mt-3 space-y-2" onSubmit={handleUpload}>
            <input
              value={documentTitle}
              onChange={event => setDocumentTitle(event.target.value)}
              className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm"
              placeholder="e.g. B.Ed certificate or Profile image"
              aria-label="Document title"
            />
            <input
              required
              type="file"
              accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
              onChange={event => setFile(event.target.files?.[0] ?? null)}
              className="block w-full text-sm"
              aria-label="Teacher document file"
            />
            <Button
              type="submit"
              className="w-full rounded-xl bg-[var(--school-primary)]"
              disabled={!file || upload.isPending}
            >
              {upload.isPending ? "Uploading…" : "Upload securely"}
            </Button>
          </form>
          <div className="mt-4 space-y-2">
            {teacher.documents.length ? (
              teacher.documents.map(doc => (
                <a
                  key={doc.id}
                  href={doc.url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-sm hover:bg-indigo-50"
                >
                  <span className="font-bold text-slate-700">{doc.title}</span>
                  <span className="text-xs text-indigo-700">
                    {doc.fileName}
                  </span>
                </a>
              ))
            ) : (
              <p className="text-sm text-slate-500">
                No teacher documents uploaded yet.
              </p>
            )}
          </div>
        </div>
      </div>
      {notice && (
        <p className="mt-4 text-sm font-bold text-emerald-700" role="status">
          {notice}
        </p>
      )}
      {(update.error || upload.error) && (
        <p className="mt-4 text-sm font-bold text-red-700" role="alert">
          {update.error?.message || upload.error?.message}
        </p>
      )}
    </section>
  );
}

function AdmissionManagementPanel({
  mode,
}: {
  mode: "requests" | "accept" | "reject";
}) {
  const { token } = usePortalSession();
  const records = trpc.portal.listRecords.useQuery(
    {
      token: token ?? "",
      module: "approvals",
      recordType: "PublicAdmissionSubmission",
      limit: 100,
    },
    { enabled: Boolean(token) }
  );
  const statusMutation = trpc.portal.updateRecordStatus.useMutation({
    onSuccess: () => void records.refetch(),
  });
  const [reason, setReason] = useState("");
  const [search, setSearch] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const bulkMutation = trpc.portal.bulkUpdateApprovalStatus.useMutation({
    onSuccess: () => {
      setSelectedIds([]);
      setReason("");
      void records.refetch();
    },
  });
  const pending = (records.data ?? []).filter(record =>
    ["submitted", "pending"].includes(record.status)
  );
  const baseVisible = mode === "requests" ? (records.data ?? []) : pending;
  const visible = baseVisible.filter(record => {
    const payload =
      typeof record.payload === "object" && record.payload
        ? (record.payload as Record<string, unknown>)
        : {};
    const candidate =
      `${record.title} ${String(payload.name ?? payload.fullName ?? payload.candidateName ?? "")}`.toLowerCase();
    const applicationDate = new Date(record.createdAt)
      .toISOString()
      .slice(0, 10);
    return (
      (!search.trim() || candidate.includes(search.trim().toLowerCase())) &&
      (!fromDate || applicationDate >= fromDate) &&
      (!toDate || applicationDate <= toDate)
    );
  });
  const actionLabel =
    mode === "accept" ? "Accept admission" : "Reject admission";
  const update = (recordId: number, status: "approved" | "rejected") => {
    if (!token) return;
    statusMutation.mutate({
      token,
      recordId,
      status,
      reviewNote:
        status === "rejected"
          ? reason || "Admission request rejected by administrator."
          : "Admission accepted by administrator.",
    });
    setReason("");
  };
  const toggleSelected = (recordId: number) =>
    setSelectedIds(ids =>
      ids.includes(recordId)
        ? ids.filter(id => id !== recordId)
        : [...ids, recordId]
    );
  const bulkUpdate = (status: "approved" | "rejected") => {
    if (!token || !selectedIds.length) return;
    if (status === "rejected" && !reason.trim()) return;
    if (
      window.confirm(
        `Are you sure you want to ${status === "approved" ? "accept" : "reject"} ${selectedIds.length} admission request(s)?`
      )
    )
      bulkMutation.mutate({
        token,
        recordIds: selectedIds,
        status,
        reviewNote:
          status === "rejected" ? reason : "Admissions accepted in bulk.",
      });
  };
  return (
    <section
      className="mt-6 rounded-2xl border border-sky-100 bg-sky-50/55 p-5"
      aria-labelledby="admission-management-title"
    >
      <div>
        <p className="text-[10px] font-black uppercase tracking-[.18em] text-sky-700">
          Approvals · admission management
        </p>
        <h3
          id="admission-management-title"
          className="mt-2 text-xl font-black text-[var(--school-primary)]"
        >
          {mode === "requests"
            ? "Admission Requests"
            : mode === "accept"
              ? "Accept Admission"
              : "Reject Admission"}
        </h3>
        <p className="mt-1 text-sm leading-6 text-slate-600">
          {mode === "requests"
            ? "Review forms already submitted by candidates and move them to the appropriate decision queue."
            : mode === "accept"
              ? "Approve pending candidate requests after reviewing their submitted details."
              : "Reject pending candidate requests and keep a reason in the admission audit history."}
        </p>
      </div>
      <div className="mt-4 grid gap-2 rounded-2xl bg-white p-4 md:grid-cols-[1.5fr_1fr_1fr_auto]">
        <input
          value={search}
          onChange={event => setSearch(event.target.value)}
          className="h-10 rounded-xl border border-slate-200 px-3 text-sm"
          placeholder="Search candidate by name"
          aria-label="Search admission candidate"
        />
        <input
          type="date"
          value={fromDate}
          onChange={event => setFromDate(event.target.value)}
          className="h-10 rounded-xl border border-slate-200 px-3 text-sm"
          aria-label="Application date from"
        />
        <input
          type="date"
          value={toDate}
          onChange={event => setToDate(event.target.value)}
          className="h-10 rounded-xl border border-slate-200 px-3 text-sm"
          aria-label="Application date to"
        />
        <Button
          type="button"
          variant="outline"
          onClick={() => {
            setSearch("");
            setFromDate("");
            setToDate("");
            setSelectedIds([]);
          }}
          className="rounded-xl"
        >
          Clear filters
        </Button>
      </div>
      {
        <div className="mt-3 flex flex-wrap items-center gap-2 rounded-xl border border-sky-100 bg-white p-3">
          <span className="text-xs font-bold text-slate-600">
            {selectedIds.length} selected
          </span>
          <Button
            type="button"
            size="sm"
            className="rounded-xl bg-emerald-700"
            disabled={!selectedIds.length || bulkMutation.isPending}
            onClick={() => bulkUpdate("approved")}
          >
            Bulk accept
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="rounded-xl"
            disabled={
              !selectedIds.length || bulkMutation.isPending || !reason.trim()
            }
            onClick={() => bulkUpdate("rejected")}
          >
            Bulk reject
          </Button>
        </div>
      }
      {(mode === "reject" || mode === "requests") && (
        <textarea
          value={reason}
          onChange={event => setReason(event.target.value)}
          className="mt-4 min-h-20 w-full rounded-xl border border-slate-200 bg-white p-3 text-sm"
          placeholder="Rejection reason (optional but recommended)"
          aria-label="Admission rejection reason"
        />
      )}
      {records.isLoading ? (
        <Skeleton className="mt-4 h-24 rounded-2xl" />
      ) : visible.length ? (
        <div className="mt-4 space-y-3">
          {visible.map(record => {
            const payload =
              typeof record.payload === "object" && record.payload
                ? (record.payload as Record<string, unknown>)
                : {};
            return (
              <article
                key={record.id}
                className="rounded-2xl border border-white bg-white p-4 shadow-sm"
              >
                <div className="mb-2 flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={selectedIds.includes(record.id)}
                    onChange={() => toggleSelected(record.id)}
                    aria-label={`Select ${record.title}`}
                  />
                  <span className="text-[11px] font-bold uppercase tracking-wide text-slate-400">
                    Application date:{" "}
                    {new Date(record.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-black text-slate-800">{record.title}</p>
                    <p className="mt-1 text-xs text-slate-500">
                      {String(
                        payload.email ??
                          payload.phone ??
                          "Candidate details submitted"
                      )}{" "}
                      · {new Date(record.createdAt).toLocaleString()}
                    </p>
                    <span className="mt-2 inline-flex rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-bold capitalize text-slate-600">
                      {record.status}
                    </span>
                  </div>
                  {mode !== "requests" && (
                    <Button
                      type="button"
                      size="sm"
                      variant={mode === "accept" ? "default" : "outline"}
                      disabled={
                        statusMutation.isPending ||
                        (mode === "reject" && !reason.trim())
                      }
                      onClick={() =>
                        update(
                          record.id,
                          mode === "accept" ? "approved" : "rejected"
                        )
                      }
                      className="rounded-xl"
                    >
                      {statusMutation.isPending ? "Saving…" : actionLabel}
                    </Button>
                  )}
                </div>
                {mode === "requests" && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => update(record.id, "approved")}
                      className="rounded-xl bg-emerald-700"
                    >
                      Accept admission
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => update(record.id, "rejected")}
                      className="rounded-xl"
                    >
                      Reject admission
                    </Button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      ) : (
        <p className="mt-4 rounded-xl bg-white p-4 text-sm text-slate-500">
          {mode === "requests"
            ? "No admission forms have been submitted yet."
            : "No pending admission requests are waiting in this queue."}
        </p>
      )}
      {statusMutation.error && (
        <p className="mt-3 text-sm font-bold text-red-700" role="alert">
          {statusMutation.error.message}
        </p>
      )}
    </section>
  );
}

function ResultCheckerManagementPanel() {
  const { token } = usePortalSession();
  const settings = trpc.portal.getResultCheckerSettings.useQuery(
    { token: token ?? "" },
    { enabled: Boolean(token) }
  );
  const pins = trpc.portal.listResultCheckerPins.useQuery(
    { token: token ?? "", limit: 100 },
    { enabled: Boolean(token) }
  );
  const [enabled, setEnabled] = useState(true);
  const [usageLimit, setUsageLimit] = useState(1);
  const [count, setCount] = useState(10);
  const [amount, setAmount] = useState("0");
  const [term, setTerm] = useState<AcademicTerm>(ACADEMIC_TERMS[0]);
  const [session, setSession] = useState("");
  const [notice, setNotice] = useState("");
  const [pinPreviewOpen, setPinPreviewOpen] = useState(false);
  const pinRows = (pins.data ?? []).map(pin => ({
    Serial: pin.serialNumber,
    PIN: pin.pin,
    Term: pin.term,
    Session: pin.session,
    Status: pin.status,
    "Uses remaining": `${pin.usesRemaining}/${pin.usesAllowed}`,
  }));
  useEffect(() => {
    if (settings.data) {
      setEnabled(settings.data.enabled);
      setUsageLimit(settings.data.usageLimit);
    }
  }, [settings.data]);
  const saveSettings = trpc.portal.updateResultCheckerSettings.useMutation({
    onSuccess: data => {
      setEnabled(data.enabled);
      setUsageLimit(data.usageLimit);
      setNotice("Result checker settings saved.");
      void settings.refetch();
    },
  });
  const generate = trpc.portal.generateResultCheckerPins.useMutation({
    onSuccess: data => {
      setNotice(
        `${data.pins.length} PINs generated for ${data.term} · ${data.session}.`
      );
      void pins.refetch();
    },
  });
  const printPins = () => {
    printRowsAsPdf(pinRows, "Result checker PINs");
    setNotice("Printable PIN list opened.");
  };
  return (
    <section
      className="mt-6 rounded-2xl border border-amber-100 bg-amber-50/55 p-5"
      aria-labelledby="result-checker-management-title"
    >
      <div>
        <p className="text-[10px] font-black uppercase tracking-[.18em] text-amber-700">
          Finance · result checker
        </p>
        <h3
          id="result-checker-management-title"
          className="mt-2 text-xl font-black text-[var(--school-primary)]"
        >
          Scratch card result checker
        </h3>
        <p className="mt-1 text-sm leading-6 text-slate-600">
          Enable or disable scratch-card checking, choose how many times each
          card can be used, and generate term/session-labelled PINs.
        </p>
      </div>
      <form
        className="mt-4 grid gap-3 rounded-2xl bg-white p-4"
        onSubmit={event => {
          event.preventDefault();
          if (token) saveSettings.mutate({ token, enabled, usageLimit });
        }}
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-bold">
            <input
              type="checkbox"
              checked={enabled}
              onChange={event => setEnabled(event.target.checked)}
              aria-label="Enable result checker"
            />
            Enable result checker
          </label>
          <label className="text-xs font-bold text-slate-700">
            Permitted uses per PIN
            <input
              type="number"
              min={1}
              max={20}
              value={usageLimit}
              onChange={event =>
                setUsageLimit(
                  Math.max(1, Math.min(20, Number(event.target.value) || 1))
                )
              }
              className="mt-1.5 h-10 w-full rounded-xl border border-slate-200 px-3 text-sm"
              aria-label="Result checker permitted uses"
            />
          </label>
        </div>
        <Button
          type="submit"
          disabled={saveSettings.isPending}
          className="w-fit rounded-xl bg-[var(--school-primary)]"
        >
          {saveSettings.isPending ? "Saving…" : "Save checker settings"}
        </Button>
      </form>
      <form
        className="mt-4 grid gap-3 rounded-2xl bg-white p-4"
        onSubmit={event => {
          event.preventDefault();
          if (token)
            generate.mutate({
              token,
              count,
              amountKobo: Math.round(Number(amount || 0) * 100),
              term,
              session,
              usageLimit,
            });
        }}
      >
        <h4 className="font-black text-slate-800">Generate scratch cards</h4>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <input
            type="number"
            min={1}
            max={200}
            required
            value={count}
            onChange={event => setCount(Number(event.target.value))}
            className="h-10 rounded-xl border border-slate-200 px-3 text-sm"
            placeholder="Quantity"
            aria-label="PIN quantity"
          />
          <select
            value={term}
            onChange={event => setTerm(event.target.value as AcademicTerm)}
            className="h-10 rounded-xl border border-slate-200 px-3 text-sm"
            aria-label="PIN term"
          >
            {ACADEMIC_TERMS.map(option => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          <input
            required
            value={session}
            onChange={event => setSession(event.target.value)}
            className="h-10 rounded-xl border border-slate-200 px-3 text-sm"
            placeholder="Session e.g. 2026/2027"
            aria-label="PIN session"
          />
          <input
            type="number"
            min={0}
            step="0.01"
            value={amount}
            onChange={event => setAmount(event.target.value)}
            className="h-10 rounded-xl border border-slate-200 px-3 text-sm"
            placeholder="Selling amount (₦)"
            aria-label="PIN selling amount"
          />
          <Button
            type="submit"
            disabled={!enabled || generate.isPending}
            className="rounded-xl bg-[var(--school-primary)]"
          >
            {generate.isPending ? "Generating…" : "Generate PINs"}
          </Button>
        </div>
        <p className="text-xs text-slate-500">
          Each generated card receives a serial number, PIN, term, session, and
          configured usage allowance.
        </p>
      </form>
      <div className="mt-4 rounded-2xl bg-white p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h4 className="font-black text-slate-800">Uploaded PINs</h4>
            <p className="text-xs text-slate-500">
              {pins.data?.length ?? 0} generated cards visible to this school.
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            onClick={() => void pins.refetch()}
          >
            View uploaded PINs
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => setPinPreviewOpen(true)}
            disabled={!pins.data?.length}
            className="rounded-xl"
          >
            Print preview
          </Button>
          <Button
            type="button"
            onClick={printPins}
            disabled={!pins.data?.length}
            className="rounded-xl"
          >
            Print PINs
          </Button>
        </div>
        {pins.data?.length ? (
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-slate-500">
                  <th className="p-2">Serial number</th>
                  <th className="p-2">PIN</th>
                  <th className="p-2">Term</th>
                  <th className="p-2">Session</th>
                  <th className="p-2">Status</th>
                  <th className="p-2">Uses left</th>
                </tr>
              </thead>
              <tbody>
                {pins.data.map(pin => (
                  <tr key={pin.id} className="border-b border-slate-50">
                    <td className="p-2 font-semibold">{pin.serialNumber}</td>
                    <td className="p-2 font-mono font-bold">{pin.pin}</td>
                    <td className="p-2">{pin.term}</td>
                    <td className="p-2">{pin.session}</td>
                    <td className="p-2 capitalize">
                      {pin.status.replace("_", " ")}
                    </td>
                    <td className="p-2">
                      {pin.usesRemaining}/{pin.usesAllowed}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="mt-3 text-sm text-slate-500">
            No generated PINs are available yet.
          </p>
        )}
        {pinPreviewOpen && (
          <div
            className="mt-4 rounded-2xl border-2 border-dashed border-amber-200 bg-amber-50/50 p-4"
            aria-label="Scratch card PIN print preview"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-black uppercase tracking-wide text-amber-700">
                  Print preview
                </p>
                <p className="text-sm text-slate-600">
                  Review the visible PIN layout before printing.
                </p>
              </div>
              <div className="flex gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => setPinPreviewOpen(false)}
                >
                  Close preview
                </Button>
                <Button type="button" size="sm" onClick={printPins}>
                  Print this list
                </Button>
              </div>
            </div>
            <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {(pins.data ?? []).map(pin => (
                <div
                  key={`preview-${pin.id}`}
                  className="rounded-xl border border-amber-100 bg-white p-3"
                >
                  <p className="text-[10px] font-black uppercase tracking-wide text-slate-400">
                    {pin.serialNumber}
                  </p>
                  <p className="mt-1 font-mono text-lg font-black tracking-[.18em] text-[var(--school-primary)]">
                    {pin.pin}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {pin.term} · {pin.session}
                  </p>
                  <p className="text-xs font-bold capitalize text-amber-700">
                    {pin.status.replace("_", " ")} · {pin.usesRemaining}/
                    {pin.usesAllowed} uses
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
      {notice && (
        <p className="mt-3 text-sm font-bold text-emerald-700" role="status">
          {notice}
        </p>
      )}
      {(saveSettings.error || generate.error) && (
        <p className="mt-3 text-sm font-bold text-red-700" role="alert">
          {saveSettings.error?.message || generate.error?.message}
        </p>
      )}
    </section>
  );
}

function NotificationManagementPanel() {
  const { token } = usePortalSession();
  const notifications = trpc.portal.listRecords.useQuery(
    {
      token: token ?? "",
      module: "communication",
      recordType: "NotificationRule",
      limit: 100,
    },
    { enabled: Boolean(token) }
  );
  const [message, setMessage] = useState("");
  const [target, setTarget] = useState("everyone");
  const [status, setStatus] = useState<"active" | "inactive">("inactive");
  const [editingId, setEditingId] = useState<number | undefined>();
  const save = trpc.portal.saveNotification.useMutation({
    onSuccess: () => {
      setMessage("");
      setTarget("everyone");
      setStatus("inactive");
      setEditingId(undefined);
      void notifications.refetch();
    },
  });
  const setNotificationStatus = trpc.portal.setNotificationStatus.useMutation({
    onSuccess: () => void notifications.refetch(),
  });
  const deleteNotification = trpc.portal.deleteNotification.useMutation({
    onSuccess: () => void notifications.refetch(),
  });
  const edit = (record: {
    id: number;
    title: string;
    status: string;
    payload: unknown;
  }) => {
    const payload =
      typeof record.payload === "object" && record.payload
        ? (record.payload as Record<string, unknown>)
        : {};
    setEditingId(record.id);
    setMessage(String(payload.message ?? ""));
    setTarget(String(payload.target ?? "everyone"));
    setStatus(record.status === "active" ? "active" : "inactive");
  };
  return (
    <section
      className="mt-6 rounded-2xl border border-violet-100 bg-violet-50/50 p-5"
      aria-labelledby="notification-management-title"
    >
      <div>
        <p className="text-[10px] font-black uppercase tracking-[.18em] text-violet-700">
          Communication
        </p>
        <h3
          id="notification-management-title"
          className="mt-2 text-xl font-black text-[var(--school-primary)]"
        >
          Add New Notification
        </h3>
        <p className="mt-1 text-sm leading-6 text-slate-600">
          Create targeted school notices and manage their status without leaving
          the communication workspace.
        </p>
      </div>
      <form
        className="mt-4 grid gap-3"
        onSubmit={event => {
          event.preventDefault();
          if (token)
            save.mutate({ token, id: editingId, message, target, status });
        }}
      >
        <textarea
          required
          value={message}
          onChange={event => setMessage(event.target.value)}
          className="min-h-24 rounded-xl border border-slate-200 bg-white p-3 text-sm"
          placeholder="Notification message"
          aria-label="Notification message"
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="text-xs font-bold text-slate-700">
            Target audience
            <select
              value={target}
              onChange={event => setTarget(event.target.value)}
              className="mt-1.5 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
              aria-label="Notification target audience"
            >
              <option value="teacher">Teachers only</option>
              <option value="student">Students only</option>
              <option value="parent">Parents only</option>
              <option value="student_parent">Students and parents</option>
              <option value="everyone">Everyone</option>
            </select>
          </label>
          <label className="text-xs font-bold text-slate-700">
            Status
            <select
              value={status}
              onChange={event =>
                setStatus(event.target.value as "active" | "inactive")
              }
              className="mt-1.5 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
              aria-label="Notification status"
            >
              <option value="inactive">Inactive</option>
              <option value="active">Active</option>
            </select>
          </label>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            type="submit"
            disabled={save.isPending}
            className="rounded-xl bg-[var(--school-primary)]"
          >
            {save.isPending
              ? "Saving…"
              : editingId
                ? "Save notification changes"
                : "Add notification"}
          </Button>
          {editingId && (
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setEditingId(undefined);
                setMessage("");
                setTarget("everyone");
                setStatus("inactive");
              }}
            >
              Cancel edit
            </Button>
          )}
        </div>
        {save.error && (
          <p className="text-sm font-medium text-red-700" role="alert">
            {save.error.message}
          </p>
        )}
      </form>
      <div className="mt-5 space-y-3">
        {notifications.isLoading ? (
          <Skeleton className="h-20 rounded-xl" />
        ) : notifications.data?.length ? (
          notifications.data.map(record => {
            const payload =
              typeof record.payload === "object" && record.payload
                ? (record.payload as Record<string, unknown>)
                : {};
            return (
              <article
                key={record.id}
                className="rounded-2xl border border-white bg-white p-4 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-black text-slate-800">
                      {String(payload.message ?? record.title)}
                    </p>
                    <p className="mt-1 text-xs font-semibold text-slate-500">
                      Target:{" "}
                      {String(payload.target ?? record.audience ?? "everyone")}{" "}
                      · Status: {record.status}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        setNotificationStatus.mutate({
                          token: token ?? "",
                          id: record.id,
                          status:
                            record.status === "active" ? "inactive" : "active",
                        })
                      }
                    >
                      {record.status === "active" ? "Deactivate" : "Activate"}
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => edit(record)}
                    >
                      Edit
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        if (window.confirm("Delete this notification?"))
                          deleteNotification.mutate({
                            token: token ?? "",
                            id: record.id,
                          });
                      }}
                    >
                      Delete
                    </Button>
                  </div>
                </div>
              </article>
            );
          })
        ) : (
          <p className="rounded-xl bg-white p-4 text-sm text-slate-500">
            No notifications have been created yet.
          </p>
        )}
      </div>
    </section>
  );
}

function AddTeacherPanel() {
  const { token, user } = usePortalSession();
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [qualification, setQualification] = useState("");
  const [trcnType, setTrcnType] = useState("");
  const [trcnNumber, setTrcnNumber] = useState("");
  const [certificate, setCertificate] = useState<File | null>(null);
  const [teacherProfileFile, setTeacherProfileFile] = useState<File | null>(
    null
  );
  const [notice, setNotice] = useState("");
  const canCreate = Boolean(
    user && ["super_admin", "admin"].includes(user.role)
  );
  const update = trpc.portal.updateTeacherProfile.useMutation();
  const upload = trpc.portal.uploadTeacherDocument.useMutation();
  const create = trpc.portal.createUser.useMutation({
    onSuccess: async teacher => {
      if (!token) return;
      let profileUrl = "";
      if (teacherProfileFile) {
        const profileDataBase64 = await new Promise<string>(
          (resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(String(reader.result));
            reader.onerror = () =>
              reject(new Error("Could not read teacher profile picture."));
            reader.readAsDataURL(teacherProfileFile);
          }
        );
        const uploadedProfile = await upload.mutateAsync({
          token,
          teacherId: teacher.id,
          title: "Teacher profile picture",
          fileName: teacherProfileFile.name,
          mimeType: teacherProfileFile.type as
            | "application/pdf"
            | "image/jpeg"
            | "image/png"
            | "application/msword"
            | "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
          dataBase64: profileDataBase64,
        });
        profileUrl = uploadedProfile.url;
      }
      await update.mutateAsync({
        token,
        teacherId: teacher.id,
        email,
        phone,
        accountNumber,
        qualification,
        profileUrl,
      });
      if (certificate) {
        const dataBase64 = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result));
          reader.onerror = () =>
            reject(new Error("Could not read TRCN certificate."));
          reader.readAsDataURL(certificate);
        });
        await upload.mutateAsync({
          token,
          teacherId: teacher.id,
          title: "TRCN Certificate",
          certificateType: trcnType || undefined,
          certificateNumber: trcnNumber || undefined,
          fileName: certificate.name,
          mimeType: certificate.type as
            | "application/pdf"
            | "image/jpeg"
            | "image/png"
            | "application/msword"
            | "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
          dataBase64,
        });
      }
      setName("");
      setUsername("");
      setPassword("");
      setEmail("");
      setPhone("");
      setAccountNumber("");
      setQualification("");
      setTrcnType("");
      setTrcnNumber("");
      setCertificate(null);
      setTeacherProfileFile(null);
      setNotice(
        "Teacher account created. TRCN certificate details were saved only because they were supplied."
      );
    },
  });
  if (!canCreate) return null;
  return (
    <section
      className="mt-6 rounded-2xl border border-emerald-100 bg-emerald-50/50 p-5"
      aria-labelledby="add-teacher-title"
    >
      <div>
        <p className="text-[10px] font-black uppercase tracking-[.18em] text-emerald-700">
          People & roles
        </p>
        <h3
          id="add-teacher-title"
          className="mt-2 text-xl font-black text-[var(--school-primary)]"
        >
          Add teacher
        </h3>
        <p className="mt-1 text-sm leading-6 text-slate-600">
          Create a teacher account and optionally attach TRCN registration
          evidence. TRCN details are never required to save the teacher.
        </p>
      </div>
      <form
        className="mt-4 grid gap-3"
        onSubmit={event => {
          event.preventDefault();
          if (token)
            create.mutate({
              token,
              name,
              username,
              password,
              email: email || undefined,
              role: "teacher",
            });
        }}
      >
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <input
            required
            value={name}
            onChange={event => setName(event.target.value)}
            className="h-10 rounded-xl border border-white bg-white px-3 text-sm"
            placeholder="Full name"
            aria-label="New teacher full name"
          />
          <input
            required
            value={username}
            onChange={event => setUsername(event.target.value)}
            className="h-10 rounded-xl border border-white bg-white px-3 text-sm"
            placeholder="Username"
            aria-label="New teacher username"
          />
          <input
            required
            minLength={8}
            type="password"
            value={password}
            onChange={event => setPassword(event.target.value)}
            className="h-10 rounded-xl border border-white bg-white px-3 text-sm"
            placeholder="Temporary password"
            aria-label="New teacher password"
          />
          <input
            type="email"
            value={email}
            onChange={event => setEmail(event.target.value)}
            className="h-10 rounded-xl border border-white bg-white px-3 text-sm"
            placeholder="Email (optional)"
            aria-label="New teacher email"
          />
          <input
            value={phone}
            onChange={event => setPhone(event.target.value)}
            className="h-10 rounded-xl border border-white bg-white px-3 text-sm"
            placeholder="Phone (optional)"
            aria-label="New teacher phone"
          />
          <input
            value={accountNumber}
            onChange={event => setAccountNumber(event.target.value)}
            className="h-10 rounded-xl border border-white bg-white px-3 text-sm"
            placeholder="Account number (optional)"
            aria-label="New teacher account number"
          />
          <input
            value={qualification}
            onChange={event => setQualification(event.target.value)}
            className="h-10 rounded-xl border border-white bg-white px-3 text-sm"
            placeholder="Qualification (optional)"
            aria-label="New teacher qualification"
          />
          <label className="text-xs font-bold text-emerald-900">
            Teacher profile picture (optional)
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={event =>
                setTeacherProfileFile(event.target.files?.[0] ?? null)
              }
              className="mt-1.5 block h-10 w-full rounded-xl bg-white px-3 py-2 text-xs"
              aria-label="New teacher profile picture"
            />
          </label>
          <select
            value={trcnType}
            onChange={event => setTrcnType(event.target.value)}
            className="h-10 rounded-xl border border-white bg-white px-3 text-sm"
            aria-label="New teacher TRCN certificate type"
          >
            <option value="">TRCN certificate not supplied</option>
            <option value="TRCN Full Registration Certificate">
              TRCN Full Registration Certificate
            </option>
            <option value="TRCN Provisional Certificate">
              TRCN Provisional Certificate
            </option>
            <option value="TRCN Certificate of Attendance">
              TRCN Certificate of Attendance
            </option>
            <option value="Other TRCN document">Other TRCN document</option>
          </select>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <input
            value={trcnNumber}
            onChange={event => setTrcnNumber(event.target.value)}
            className="h-10 rounded-xl border border-white bg-white px-3 text-sm"
            placeholder="TRCN number (optional)"
            aria-label="New teacher TRCN certificate number"
          />
          <input
            type="file"
            accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
            onChange={event => setCertificate(event.target.files?.[0] ?? null)}
            className="block h-10 w-full rounded-xl bg-white px-3 py-2 text-xs"
            aria-label="New teacher TRCN certificate file"
          />
        </div>
        <Button
          type="submit"
          disabled={create.isPending || update.isPending || upload.isPending}
          className="w-fit rounded-xl bg-[var(--school-primary)]"
        >
          {create.isPending || update.isPending || upload.isPending
            ? "Creating teacher…"
            : "Create teacher account"}
        </Button>
        {notice && (
          <p className="text-sm font-bold text-emerald-800" role="status">
            {notice}
          </p>
        )}
        {(create.error || update.error || upload.error) && (
          <p className="text-sm font-bold text-red-700" role="alert">
            {create.error?.message ||
              update.error?.message ||
              upload.error?.message}
          </p>
        )}
      </form>
    </section>
  );
}

function AcademicNamingPanel() {
  const { token } = usePortalSession();
  const query = trpc.portal.getAcademicNaming.useQuery(
    { token: token ?? "" },
    { enabled: Boolean(token) }
  );
  const [subjectAliases, setSubjectAliases] = useState<
    Array<{ key: string; label: string }>
  >([]);
  const [classAliases, setClassAliases] = useState<
    Array<{ key: string; label: string }>
  >([]);
  const [subjectKey, setSubjectKey] = useState("");
  const [subjectLabel, setSubjectLabel] = useState("");
  const [classKey, setClassKey] = useState("");
  const [classLabel, setClassLabel] = useState("");
  const [search, setSearch] = useState("");
  const save = trpc.portal.saveAcademicNaming.useMutation({
    onSuccess: value => {
      setSubjectAliases(value.subjectAliases);
      setClassAliases(value.classAliases);
    },
  });
  useEffect(() => {
    if (query.data) {
      setSubjectAliases(query.data.subjectAliases);
      setClassAliases(query.data.classAliases);
    }
  }, [query.data]);
  const choices = SUBJECT_CATALOGUE.filter(item =>
    item.name.toLowerCase().includes(search.toLowerCase().trim())
  );
  const saveAll = () =>
    token && save.mutate({ token, subjectAliases, classAliases });
  return (
    <section
      className="mt-6 rounded-2xl border border-sky-100 bg-sky-50/55 p-5"
      aria-labelledby="academic-naming-title"
    >
      <div>
        <p className="text-[10px] font-black uppercase tracking-[.18em] text-sky-700">
          Master academic naming
        </p>
        <h3
          id="academic-naming-title"
          className="mt-2 text-xl font-black text-[var(--school-primary)]"
        >
          School names for subjects and classes
        </h3>
        <p className="mt-1 text-sm leading-6 text-slate-600">
          Keep stable internal keys for reports and billing, while displaying
          the names your school uses locally.
        </p>
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl bg-white p-4">
          <p className="font-black text-slate-800">Subject display names</p>
          <p className="mt-1 text-xs text-slate-500">
            Search the catalogue, select a stable subject, and enter your
            preferred name.
          </p>
          <input
            value={search}
            onChange={event => setSearch(event.target.value)}
            className="mt-3 h-10 w-full rounded-xl border border-slate-200 px-3 text-sm"
            placeholder="Search catalogue subjects…"
            aria-label="Search catalogue subjects"
          />
          <select
            value={subjectKey}
            onChange={event => {
              setSubjectKey(event.target.value);
              setSubjectLabel(
                subjectAliases.find(item => item.key === event.target.value)
                  ?.label ?? event.target.value
              );
            }}
            className="mt-2 h-10 w-full rounded-xl border border-slate-200 px-3 text-sm"
            aria-label="Subject to rename"
          >
            <option value="">Select subject…</option>
            {choices.map(item => (
              <option key={item.name} value={item.name}>
                {item.name}
              </option>
            ))}
          </select>
          <div className="mt-2 flex gap-2">
            <input
              value={subjectLabel}
              onChange={event => setSubjectLabel(event.target.value)}
              className="h-10 min-w-0 flex-1 rounded-xl border border-slate-200 px-3 text-sm"
              placeholder="Preferred school name"
              aria-label="Preferred subject name"
            />
            <Button
              type="button"
              size="sm"
              disabled={!subjectKey || !subjectLabel.trim()}
              onClick={() => {
                setSubjectAliases(items => [
                  ...items.filter(item => item.key !== subjectKey),
                  { key: subjectKey, label: subjectLabel.trim() },
                ]);
                setSubjectKey("");
                setSubjectLabel("");
              }}
            >
              Add / update
            </Button>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {subjectAliases.map(item => (
              <span
                key={item.key}
                className="rounded-full bg-sky-50 px-2.5 py-1 text-xs font-bold text-sky-900"
              >
                {item.key} → {item.label}
              </span>
            ))}
          </div>
        </div>
        <div className="rounded-2xl bg-white p-4">
          <p className="font-black text-slate-800">Class display names</p>
          <p className="mt-1 text-xs text-slate-500">
            Map each stable class key to the label parents and teachers should
            see.
          </p>
          <div className="mt-3 flex gap-2">
            <input
              value={classKey}
              onChange={event => setClassKey(event.target.value)}
              className="h-10 min-w-0 flex-1 rounded-xl border border-slate-200 px-3 text-sm"
              placeholder="Internal class e.g. SSS One"
              aria-label="Internal class name"
            />
            <input
              value={classLabel}
              onChange={event => setClassLabel(event.target.value)}
              className="h-10 min-w-0 flex-1 rounded-xl border border-slate-200 px-3 text-sm"
              placeholder="School class name"
              aria-label="Preferred class name"
            />
          </div>
          <Button
            type="button"
            size="sm"
            className="mt-2"
            disabled={!classKey.trim() || !classLabel.trim()}
            onClick={() => {
              setClassAliases(items => [
                ...items.filter(
                  item =>
                    item.key.toLowerCase() !== classKey.trim().toLowerCase()
                ),
                { key: classKey.trim(), label: classLabel.trim() },
              ]);
              setClassKey("");
              setClassLabel("");
            }}
          >
            Add / update class
          </Button>
          <div className="mt-3 flex flex-wrap gap-2">
            {classAliases.map(item => (
              <span
                key={item.key}
                className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700"
              >
                {item.key} → {item.label}
              </span>
            ))}
          </div>
        </div>
      </div>
      <Button
        type="button"
        className="mt-4 rounded-xl bg-[var(--school-primary)]"
        disabled={save.isPending}
        onClick={saveAll}
      >
        {save.isPending ? "Saving names…" : "Save academic names"}
      </Button>
      {save.error && (
        <p className="mt-3 text-sm font-bold text-red-700" role="alert">
          {save.error.message}
        </p>
      )}
      {save.data && (
        <p className="mt-3 text-sm font-bold text-emerald-700" role="status">
          Academic display names saved.
        </p>
      )}
    </section>
  );
}

function ReportCardTemplatePanel() {
  const { token } = usePortalSession();
  const templates = trpc.portal.listReportCardTemplates.useQuery(
    { token: token ?? "" },
    { enabled: Boolean(token) }
  );
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [sections, setSections] = useState<string[]>(["primary"]);
  const create = trpc.portal.createReportCardTemplate.useMutation({
    onSuccess: () => {
      setName("");
      setDescription("");
      void templates.refetch();
    },
  });
  const toggle = (value: string) =>
    setSections(current =>
      current.includes(value)
        ? current.filter(item => item !== value)
        : [...current, value]
    );
  const status = trpc.portal.setReportCardTemplateStatus.useMutation({
    onSuccess: () => void templates.refetch(),
  });
  return (
    <section
      className="mt-6 rounded-2xl border border-amber-100 bg-amber-50/55 p-5"
      aria-labelledby="report-template-title"
    >
      <div>
        <p className="text-[10px] font-black uppercase tracking-[.18em] text-amber-700">
          Results administration
        </p>
        <h3
          id="report-template-title"
          className="mt-2 text-xl font-black text-[var(--school-primary)]"
        >
          Report-card templates
        </h3>
        <p className="mt-1 text-sm leading-6 text-slate-600">
          Create more than one template and assign each template to any
          combination of enabled school sections. Existing report records remain
          unchanged.
        </p>
      </div>
      <form
        className="mt-4 grid gap-3"
        onSubmit={event => {
          event.preventDefault();
          if (token)
            create.mutate({
              token,
              name,
              description: description || undefined,
              sections: sections as ("nursery" | "primary" | "college")[],
            });
        }}
      >
        <input
          required
          value={name}
          onChange={event => setName(event.target.value)}
          className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm"
          placeholder="Template name e.g. Primary standard"
          aria-label="Report-card template name"
        />
        <textarea
          value={description}
          onChange={event => setDescription(event.target.value)}
          className="min-h-20 rounded-xl border border-slate-200 bg-white p-3 text-sm"
          placeholder="Optional template description"
          aria-label="Report-card template description"
        />
        <div className="flex flex-wrap gap-2">
          {[
            ["nursery", "Nursery"],
            ["primary", "Primary"],
            ["college", "College"],
          ].map(([value, label]) => (
            <label
              key={value}
              className="flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-xs font-bold text-slate-700"
            >
              <input
                type="checkbox"
                checked={sections.includes(value)}
                onChange={() => toggle(value)}
                aria-label={`Apply template to ${label}`}
              />
              {label}
            </label>
          ))}
        </div>
        <Button
          type="submit"
          disabled={!name.trim() || !sections.length || create.isPending}
          className="rounded-xl bg-[var(--school-primary)]"
        >
          {create.isPending
            ? "Creating template…"
            : "Create report-card template"}
        </Button>
      </form>
      {(create.error || status.error) && (
        <p className="mt-3 text-sm font-bold text-red-700" role="alert">
          {create.error?.message || status.error?.message}
        </p>
      )}
      <div className="mt-5 space-y-2">
        {templates.isLoading ? (
          <Skeleton className="h-14 rounded-xl" />
        ) : templates.data?.length ? (
          templates.data.map(template => (
            <div
              key={template.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white p-3"
            >
              <div>
                <p className="font-bold text-slate-800">{template.name}</p>
                <p className="text-xs text-slate-500">
                  {template.sections.join(" + ")} · {template.status}
                </p>
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={() =>
                  token &&
                  status.mutate({
                    token,
                    templateId: template.id,
                    status:
                      template.status === "active" ? "inactive" : "active",
                  })
                }
              >
                {template.status === "active" ? "Deactivate" : "Activate"}
              </Button>
            </div>
          ))
        ) : (
          <p className="rounded-xl bg-white p-4 text-sm text-slate-500">
            No report-card templates created yet.
          </p>
        )}
      </div>
    </section>
  );
}

function ParentDirectoryPanel() {
  const { token } = usePortalSession();
  const parents = trpc.portal.listParentDirectory.useQuery(
    { token: token ?? "" },
    { enabled: Boolean(token) }
  );
  const update = trpc.portal.updateParentDirectoryContact.useMutation({
    onSuccess: () => {
      setNotice("Parent details updated.");
      setEditing(null);
      void parents.refetch();
    },
  });
  const send = trpc.portal.createParentDirectoryMessage.useMutation({
    onSuccess: () => {
      setNotice("Message saved in the parent communication record.");
      setMessageTo(null);
      setSubject("");
      setMessage("");
    },
  });
  const [search, setSearch] = useState("");
  const [classFilter, setClassFilter] = useState("");
  const [sectionFilter, setSectionFilter] = useState("");
  const [relationshipFilter, setRelationshipFilter] = useState("");
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [sortKey, setSortKey] = useState<
    "firstName" | "lastName" | "phone" | "email" | "homeAddress"
  >("lastName");
  const [sortAsc, setSortAsc] = useState(true);
  const [editing, setEditing] = useState<{
    id: number;
    name: string;
    phone: string;
    email: string;
    address: string;
  } | null>(null);
  const [messageTo, setMessageTo] = useState<number | null>(null);
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [notice, setNotice] = useState("");
  const setSort = (key: typeof sortKey) => {
    if (sortKey === key) setSortAsc(value => !value);
    else {
      setSortKey(key);
      setSortAsc(true);
    }
  };
  const filtered = (parents.data ?? [])
    .filter(
      parent =>
        (!classFilter || parent.classes.includes(classFilter)) &&
        (!sectionFilter || parent.sections.includes(sectionFilter)) &&
        (!relationshipFilter ||
          parent.relationships.includes(relationshipFilter)) &&
        [
          parent.firstName,
          parent.lastName,
          parent.phone,
          parent.email,
          parent.homeAddress,
          ...parent.children,
        ]
          .join(" ")
          .toLowerCase()
          .includes(search.toLowerCase().trim())
    )
    .sort((a, b) => {
      const left = a[sortKey].toLowerCase();
      const right = b[sortKey].toLowerCase();
      return (left.localeCompare(right) || a.id - b.id) * (sortAsc ? 1 : -1);
    });
  const classes = Array.from(
    new Set((parents.data ?? []).flatMap(parent => parent.classes))
  ).sort();
  const sections = Array.from(
    new Set((parents.data ?? []).flatMap(parent => parent.sections))
  ).sort();
  const relationships = Array.from(
    new Set((parents.data ?? []).flatMap(parent => parent.relationships))
  ).sort();
  const toggleSelected = (id: number) =>
    setSelectedIds(current =>
      current.includes(id)
        ? current.filter(item => item !== id)
        : [...current, id]
    );
  const printContacts = () => {
    const rows = filtered
      .map(
        parent =>
          `<tr><td>${parent.firstName} ${parent.lastName}</td><td>${parent.phone || "—"}</td><td>${parent.email || "—"}</td><td>${parent.homeAddress || "—"}</td><td>${parent.children.join(", ") || "—"}</td></tr>`
      )
      .join("");
    const printWindow = window.open("", "_blank", "noopener,noreferrer");
    if (printWindow) {
      printWindow.document.write(
        `<html><head><title>Parent contact sheet</title><style>body{font-family:Arial,sans-serif;padding:24px}table{width:100%;border-collapse:collapse}th,td{border:1px solid #cbd5e1;padding:8px;text-align:left}th{background:#e2e8f0}</style></head><body><h1>Parent contact sheet</h1><table><thead><tr><th>Parent</th><th>Phone</th><th>Email</th><th>Home address</th><th>Children</th></tr></thead><tbody>${rows}</tbody></table><script>window.print();</script></body></html>`
      );
      printWindow.document.close();
    }
    setNotice("Printable parent contact sheet opened.");
  };
  const download = () => {
    const escape = (value: string) => '"' + value.replaceAll('"', '""') + '"';
    const rows = [
      [
        "First name",
        "Last name",
        "Phone number",
        "Email address",
        "Home address",
        "Child / children",
      ],
      ...filtered.map(parent => [
        parent.firstName,
        parent.lastName,
        parent.phone,
        parent.email,
        parent.homeAddress,
        parent.children.join("; "),
      ]),
    ];
    const url = URL.createObjectURL(
      new Blob(
        [
          rows
            .map(row => row.map(value => escape(value)).join(","))
            .join("\\n"),
        ],
        { type: "text/csv;charset=utf-8" }
      )
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = "parent-directory.csv";
    link.click();
    URL.revokeObjectURL(url);
    downloadXlsx(
      rows
        .slice(1)
        .map(row => ({
          "First name": row[0],
          "Last name": row[1],
          "Phone number": row[2],
          "Email address": row[3],
          "Home address": row[4],
          "Child / children": row[5],
        })),
      "parent-directory.xlsx"
    );
    printRowsAsPdf(
      rows
        .slice(1)
        .map(row => ({
          "First name": row[0],
          "Last name": row[1],
          "Phone number": row[2],
          "Email address": row[3],
          "Home address": row[4],
          "Child / children": row[5],
        })),
      "Parent directory"
    );
    setNotice("Parent directory CSV, XLSX, and PDF print view opened.");
  };
  const saveEdit = (event: FormEvent) => {
    event.preventDefault();
    if (token && editing)
      update.mutate({
        token,
        parentUserId: editing.id,
        name: editing.name,
        phone: editing.phone,
        email: editing.email,
        address: editing.address,
      });
  };
  const sendMessage = (event: FormEvent) => {
    event.preventDefault();
    if (token && messageTo && messageTo !== -1)
      send.mutate({ token, parentUserId: messageTo, subject, message });
  };
  const sendBulk = trpc.portal.bulkParentNotification.useMutation({
    onSuccess: result => {
      setNotice(`${result.delivered} in-app parent notifications queued.`);
      setSelectedIds([]);
      setMessageTo(null);
      setSubject("");
      setMessage("");
    },
  });
  const sendBulkMessage = (event: FormEvent) => {
    event.preventDefault();
    if (token && selectedIds.length)
      sendBulk.mutate({
        token,
        parentUserIds: selectedIds,
        subject,
        message,
        loud: false,
      });
  };
  const sortButton = (key: typeof sortKey, label: string) => (
    <button
      type="button"
      onClick={() => setSort(key)}
      className="inline-flex items-center gap-1 font-black hover:text-[var(--school-primary)]"
      aria-label={"Sort by " + label}
    >
      {label}
      <span aria-hidden="true">
        {sortKey === key ? (sortAsc ? "↑" : "↓") : "↕"}
      </span>
    </button>
  );
  return (
    <section
      className="mb-6 rounded-2xl border border-indigo-100 bg-indigo-50/55 p-4 sm:p-5"
      aria-labelledby="parent-directory-title"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[.18em] text-indigo-700">
            People & families
          </p>
          <h3
            id="parent-directory-title"
            className="mt-2 text-xl font-black text-[var(--school-primary)]"
          >
            Parent directory
          </h3>
          <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-600">
            Search, sort, export, update, or contact parent accounts and their
            linked children.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <span className="rounded-full bg-white px-3 py-1 text-[10px] font-black uppercase tracking-wide text-indigo-700">
            {filtered.length} shown
          </span>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={download}
            disabled={!filtered.length}
          >
            Export CSV · XLSX · PDF
          </Button>
        </div>
      </div>
      <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
        <input
          value={search}
          onChange={event => setSearch(event.target.value)}
          className="h-10 min-w-[240px] flex-1 rounded-xl border border-slate-200 bg-white px-3 text-sm"
          placeholder="Search parent, contact, address, or child…"
          aria-label="Search parent directory"
        />
        {search && (
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => setSearch("")}
          >
            Clear search
          </Button>
        )}
        <select
          value={classFilter}
          onChange={event => setClassFilter(event.target.value)}
          className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm"
          aria-label="Filter parents by class"
        >
          <option value="">All classes</option>
          {classes.map(value => (
            <option key={value} value={value}>
              {value}
            </option>
          ))}
        </select>
        <select
          value={sectionFilter}
          onChange={event => setSectionFilter(event.target.value)}
          className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm"
          aria-label="Filter parents by section"
        >
          <option value="">All sections</option>
          {sections.map(value => (
            <option key={value} value={value}>
              {value}
            </option>
          ))}
        </select>
        <select
          value={relationshipFilter}
          onChange={event => setRelationshipFilter(event.target.value)}
          className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm"
          aria-label="Filter parents by relationship"
        >
          <option value="">All relationships</option>
          {relationships.map(value => (
            <option key={value} value={value}>
              {value}
            </option>
          ))}
        </select>
      </div>
      <div className="mt-2 flex flex-wrap gap-2">
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={printContacts}
          disabled={!filtered.length}
        >
          Print contact sheet
        </Button>
        {selectedIds.length > 0 && (
          <Button type="button" size="sm" onClick={() => setMessageTo(-1)}>
            Message {selectedIds.length} selected
          </Button>
        )}
      </div>
      {parents.isLoading ? (
        <Skeleton className="mt-4 h-28 rounded-2xl" />
      ) : parents.isError ? (
        <p
          className="mt-4 rounded-xl bg-white p-4 text-sm text-red-700"
          role="alert"
        >
          Parent directory could not be loaded. {parents.error.message}
        </p>
      ) : filtered.length ? (
        <div className="mt-4 overflow-x-auto rounded-2xl bg-white shadow-sm">
          <table className="w-full min-w-[1050px] text-left text-sm">
            <caption className="sr-only">
              Parent contact details and linked children
            </caption>
            <thead>
              <tr className="border-b border-slate-100 text-[11px] uppercase tracking-wide text-slate-500">
                <th className="p-3">{sortButton("firstName", "First name")}</th>
                <th className="p-3">{sortButton("lastName", "Last name")}</th>
                <th className="p-3">{sortButton("phone", "Phone number")}</th>
                <th className="p-3">{sortButton("email", "Email address")}</th>
                <th className="p-3">
                  {sortButton("homeAddress", "Home address")}
                </th>
                <th className="p-3">Child / children</th>
                <th className="p-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(parent => (
                <tr
                  key={parent.id}
                  className="border-b border-slate-50 align-top transition-colors hover:bg-indigo-50/45 last:border-0"
                >
                  <td className="p-3 font-bold text-slate-800">
                    {parent.firstName || "—"}
                  </td>
                  <td className="p-3 font-bold text-slate-800">
                    {parent.lastName || "—"}
                  </td>
                  <td className="p-3 text-slate-600">{parent.phone || "—"}</td>
                  <td className="p-3 text-slate-600">{parent.email || "—"}</td>
                  <td className="max-w-[220px] whitespace-normal p-3 text-slate-600">
                    {parent.homeAddress || "—"}
                  </td>
                  <td className="p-3">
                    <div className="flex flex-wrap gap-1.5">
                      {parent.children.length ? (
                        parent.children.map(child => (
                          <span
                            key={child}
                            className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-900"
                          >
                            {child}
                          </span>
                        ))
                      ) : (
                        <span className="text-slate-500">No linked child</span>
                      )}
                    </div>
                  </td>
                  <td className="p-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(parent.id)}
                        onChange={() => toggleSelected(parent.id)}
                        aria-label={`Select ${parent.firstName} ${parent.lastName}`}
                      />
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          setEditing({
                            id: parent.id,
                            name: [parent.firstName, parent.lastName]
                              .filter(Boolean)
                              .join(" "),
                            phone: parent.phone,
                            email: parent.email,
                            address: parent.homeAddress,
                          })
                        }
                      >
                        Edit details
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => setMessageTo(parent.id)}
                      >
                        Message
                      </Button>
                      {parent.email && (
                        <a
                          className="text-xs font-bold text-[var(--school-primary)] underline"
                          href={`mailto:${parent.email}`}
                        >
                          Email
                        </a>
                      )}
                      {parent.phone && (
                        <a
                          className="text-xs font-bold text-[var(--school-primary)] underline"
                          href={`sms:${parent.phone}`}
                        >
                          SMS
                        </a>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="mt-4 rounded-2xl bg-white p-4 text-sm text-slate-600">
          {search
            ? "No parents match this search."
            : "No active parent accounts are available for this school."}
        </p>
      )}
      {editing && (
        <form
          onSubmit={saveEdit}
          className="mt-4 grid gap-3 rounded-2xl bg-white p-4 sm:grid-cols-2"
          aria-labelledby="edit-parent-title"
        >
          <div className="sm:col-span-2">
            <h4 id="edit-parent-title" className="font-black text-slate-800">
              Edit parent contact details
            </h4>
            <p className="mt-1 text-xs text-slate-500">
              Changes are restricted to this school and recorded in the audit
              trail.
            </p>
          </div>
          <label className="text-xs font-bold text-slate-700">
            Full name
            <input
              required
              value={editing.name}
              onChange={event =>
                setEditing({ ...editing, name: event.target.value })
              }
              className="mt-1 block h-10 w-full rounded-xl border border-slate-200 px-3 text-sm"
              aria-label="Edit parent full name"
            />
          </label>
          <label className="text-xs font-bold text-slate-700">
            Phone number
            <input
              value={editing.phone}
              onChange={event =>
                setEditing({ ...editing, phone: event.target.value })
              }
              className="mt-1 block h-10 w-full rounded-xl border border-slate-200 px-3 text-sm"
              aria-label="Edit parent phone number"
            />
          </label>
          <label className="text-xs font-bold text-slate-700">
            Email address
            <input
              type="email"
              value={editing.email}
              onChange={event =>
                setEditing({ ...editing, email: event.target.value })
              }
              className="mt-1 block h-10 w-full rounded-xl border border-slate-200 px-3 text-sm"
              aria-label="Edit parent email address"
            />
          </label>
          <label className="text-xs font-bold text-slate-700 sm:col-span-2">
            Home address
            <textarea
              value={editing.address}
              onChange={event =>
                setEditing({ ...editing, address: event.target.value })
              }
              className="mt-1 block min-h-20 w-full rounded-xl border border-slate-200 p-3 text-sm"
              aria-label="Edit parent home address"
            />
          </label>
          <div className="flex gap-2 sm:col-span-2">
            <Button type="submit" disabled={update.isPending}>
              {update.isPending ? "Saving…" : "Save details"}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setEditing(null)}
            >
              Cancel
            </Button>
          </div>
          {update.error && (
            <p className="text-sm text-red-700 sm:col-span-2" role="alert">
              {update.error.message}
            </p>
          )}
        </form>
      )}
      {messageTo && (
        <form
          onSubmit={messageTo === -1 ? sendBulkMessage : sendMessage}
          className="mt-4 grid gap-3 rounded-2xl bg-white p-4 sm:grid-cols-2"
          aria-labelledby="message-parent-title"
        >
          <div className="sm:col-span-2">
            <h4 id="message-parent-title" className="font-black text-slate-800">
              Message parent{messageTo === -1 ? "s" : ""}
            </h4>
            <p className="mt-1 text-xs text-slate-500">
              This creates a school-scoped in-app notification for the selected
              parent or selected parent group (maximum 100 recipients).
            </p>
          </div>
          <label className="text-xs font-bold text-slate-700">
            Subject
            <input
              required
              value={subject}
              onChange={event => setSubject(event.target.value)}
              className="mt-1 block h-10 w-full rounded-xl border border-slate-200 px-3 text-sm"
              aria-label="Parent message subject"
            />
          </label>
          <label className="text-xs font-bold text-slate-700 sm:col-span-2">
            Message
            <textarea
              required
              value={message}
              onChange={event => setMessage(event.target.value)}
              className="mt-1 block min-h-24 w-full rounded-xl border border-slate-200 p-3 text-sm"
              aria-label="Parent message"
            />
          </label>
          <div className="flex gap-2 sm:col-span-2">
            <Button type="submit" disabled={send.isPending}>
              {send.isPending ? "Saving message…" : "Send message"}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setMessageTo(null)}
            >
              Cancel
            </Button>
          </div>
          {send.error && (
            <p className="text-sm text-red-700 sm:col-span-2" role="alert">
              {send.error.message}
            </p>
          )}
        </form>
      )}
      {notice && (
        <p
          className="mt-3 text-sm font-semibold text-emerald-700"
          role="status"
        >
          {notice}
        </p>
      )}
    </section>
  );
}
function TimetableWizardPanel() {
  const { token } = usePortalSession();
  const catalog = trpc.portal.timetableWizardCatalog.useQuery(
    { token: token ?? "" },
    { enabled: Boolean(token) }
  );
  const savedEntries = trpc.portal.listTimetableEntries.useQuery(
    { token: token ?? "" },
    { enabled: Boolean(token) }
  );
  const [step, setStep] = useState(1);
  const [days, setDays] = useState<string[]>([
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
  ]);
  const [periods, setPeriods] = useState([
    { name: "Period 1", startTime: "08:00", endTime: "08:40" },
    { name: "Period 2", startTime: "08:40", endTime: "09:20" },
    { name: "Period 3", startTime: "09:20", endTime: "10:00" },
    { name: "Period 4", startTime: "10:30", endTime: "11:10" },
  ]);
  const [breaks, setBreaks] = useState<
    Array<{
      label: string;
      afterPeriod: number;
      durationMinutes: number;
      kind: "recess" | "short_break" | "lesson_break" | "other";
    }>
  >([{ label: "Recess", afterPeriod: 3, durationMinutes: 30, kind: "recess" }]);
  const [assignments, setAssignments] = useState([
    {
      teacherName: "",
      subjectName: "",
      className: "",
      weeklyFrequency: 2,
      durationMinutes: 40,
      room: "",
      resources: "",
    },
  ]);
  const [preview, setPreview] = useState<NonNullable<
    Awaited<
      ReturnType<typeof trpc.portal.generateTimetableWizard.useMutation>
    >["data"]
  > | null>(null);
  const [notice, setNotice] = useState("");
  const [classFilter, setClassFilter] = useState("");
  const [teacherFilter, setTeacherFilter] = useState("");
  const [dayFilter, setDayFilter] = useState("");
  const generate = trpc.portal.generateTimetableWizard.useMutation({
    onSuccess: result => {
      setPreview(result);
      setStep(4);
      setNotice("Preview generated. Review warnings before saving.");
    },
  });
  const save = trpc.portal.saveTimetableWizard.useMutation({
    onSuccess: result =>
      setNotice(result.saved + " timetable lessons saved successfully."),
  });
  const toggleDay = (day: string) =>
    setDays(current =>
      current.includes(day)
        ? current.filter(item => item !== day)
        : [...current, day]
    );
  const updatePeriod = (
    index: number,
    key: "name" | "startTime" | "endTime",
    value: string
  ) =>
    setPeriods(current =>
      current.map((item, itemIndex) =>
        itemIndex === index ? { ...item, [key]: value } : item
      )
    );
  const updateAssignment = (
    index: number,
    key:
      | "teacherName"
      | "subjectName"
      | "className"
      | "weeklyFrequency"
      | "durationMinutes"
      | "room"
      | "resources",
    value: string | number
  ) =>
    setAssignments(current =>
      current.map((item, itemIndex) =>
        itemIndex === index ? { ...item, [key]: value } : item
      )
    );
  const minutes = (value: string) =>
    Number(value.slice(0, 2)) * 60 + Number(value.slice(3, 5));
  const clock = (value: number) => {
    const normalized = Math.max(0, value);
    return (
      String(Math.floor(normalized / 60) % 24).padStart(2, "0") +
      ":" +
      String(normalized % 60).padStart(2, "0")
    );
  };
  const recalculatePeriods = () => {
    let cursor = minutes(periods[0]?.startTime || "08:00");
    const next = periods.map((period, index) => {
      const duration =
        assignments[index % Math.max(assignments.length, 1)]?.durationMinutes ||
        40;
      const start = clock(cursor);
      const end = clock(cursor + duration);
      const breakAfter = breaks.find(item => item.afterPeriod === index + 1);
      cursor += duration + (breakAfter?.durationMinutes || 0);
      return { ...period, startTime: start, endTime: end };
    });
    setPeriods(next);
    setNotice(
      "Period times recalculated from subject durations and configured breaks."
    );
  };
  const addPeriod = () =>
    setPeriods(current => [
      ...current,
      {
        name: "Period " + (current.length + 1),
        startTime: current[current.length - 1]?.endTime || "08:00",
        endTime: current[current.length - 1]?.endTime || "08:40",
      },
    ]);
  const addAssignment = () =>
    setAssignments(current => [
      ...current,
      {
        teacherName: "",
        subjectName: "",
        className: "",
        weeklyFrequency: 2,
        durationMinutes: 40,
        room: "",
        resources: "",
      },
    ]);
  const addBreak = () =>
    setBreaks(current => [
      ...current,
      {
        label: "Short break",
        afterPeriod: Math.max(1, periods.length - 1),
        durationMinutes: 10,
        kind: "short_break",
      },
    ]);
  const generatePreview = (event: FormEvent) => {
    event.preventDefault();
    if (token)
      generate.mutate({
        token,
        days: days as Array<
          | "Monday"
          | "Tuesday"
          | "Wednesday"
          | "Thursday"
          | "Friday"
          | "Saturday"
        >,
        periods,
        breaks,
        assignments: assignments.map(item => ({
          ...item,
          resources: item.resources
            .split(",")
            .map(value => value.trim())
            .filter(Boolean),
        })),
      });
  };
  const savePreview = () => {
    if (token && preview)
      save.mutate({ token, rows: preview.rows, replaceExisting: false });
  };
  const [draggedId, setDraggedId] = useState<number | null>(null);
  const updateEntry = trpc.portal.updateTimetableEntry.useMutation({
    onSuccess: () => {
      setNotice("Timetable entry moved and saved.");
      void savedEntries.refetch();
    },
    onError: error => setNotice("Move blocked: " + error.message),
  });
  const filteredSaved = (savedEntries.data ?? []).filter(
    row =>
      (!classFilter || row.className === classFilter) &&
      (!teacherFilter || row.teacherName === teacherFilter) &&
      (!dayFilter || row.day === dayFilter)
  );
  const exportFiltered = () => {
    const rows = filteredSaved.map(row => ({
      day: row.day,
      period: row.period,
      teacher: row.teacherName,
      subject: row.subjectName,
      class: row.className,
      room: row.room,
      resources: row.resources.join("; "),
      start: row.startTime,
      end: row.endTime,
    }));
    downloadCsv(rows, "timetable-filtered.csv");
    downloadXlsx(rows, "timetable-filtered.xlsx");
    printRowsAsPdf(rows, "Filtered timetable");
    setNotice("Filtered timetable CSV, XLSX, and PDF print view opened.");
  };
  const moveEntry = (target: (typeof filteredSaved)[number]) => {
    const dragged = (savedEntries.data ?? []).find(row => row.id === draggedId);
    if (!token || !dragged || dragged.id === target.id) return;
    updateEntry.mutate({
      token,
      entryId: dragged.id,
      day: target.day as
        | "Monday"
        | "Tuesday"
        | "Wednesday"
        | "Thursday"
        | "Friday"
        | "Saturday",
      period: target.period,
      startTime: target.startTime,
      endTime: target.endTime,
      teacherName: dragged.teacherName,
      subjectName: dragged.subjectName,
      className: dragged.className,
      durationMinutes: dragged.durationMinutes,
      room: dragged.room,
      resources: dragged.resources,
    });
    setDraggedId(null);
  };
  const printSaved = () => {
    const rows = filteredSaved
      .map(
        row =>
          "<tr><td>" +
          row.day +
          "</td><td>" +
          row.period +
          "</td><td>" +
          row.teacherName +
          "</td><td>" +
          row.subjectName +
          "</td><td>" +
          row.className +
          "</td><td>" +
          row.startTime +
          "–" +
          row.endTime +
          "</td></tr>"
      )
      .join("");
    const printWindow = window.open("", "_blank", "noopener,noreferrer");
    if (printWindow) {
      printWindow.document.write(
        "<html><head><title>Printable timetable</title><style>body{font-family:Arial,sans-serif;padding:24px}table{width:100%;border-collapse:collapse}th,td{border:1px solid #cbd5e1;padding:8px;text-align:left}th{background:#e2e8f0}</style></head><body><h1>Timetable</h1><table><thead><tr><th>Day</th><th>Period</th><th>Teacher</th><th>Subject</th><th>Class</th><th>Time</th></tr></thead><tbody>" +
          rows +
          "</tbody></table><script>window.print();</script></body></html>"
      );
      printWindow.document.close();
    }
    setNotice("Filtered timetable print view opened.");
  };
  return (
    <section
      className="mb-6 rounded-2xl border border-cyan-100 bg-cyan-50/55 p-4 sm:p-5"
      aria-labelledby="timetable-wizard-title"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[.18em] text-cyan-700">
            Academic operations
          </p>
          <h3
            id="timetable-wizard-title"
            className="mt-2 text-xl font-black text-[var(--school-primary)]"
          >
            Timetable setup wizard
          </h3>
          <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-600">
            Build a timetable from registered teachers and subjects, set weekly
            frequency and subject duration, recalculate times, review conflicts,
            and save only after approval.
          </p>
        </div>
        <span className="rounded-full bg-white px-3 py-1 text-xs font-black text-cyan-800">
          Step {step} of 4
        </span>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {["School days", "Periods", "Lessons", "Review"].map((label, index) => (
          <button
            type="button"
            key={label}
            onClick={() => setStep(index + 1)}
            className={
              "rounded-xl px-2 py-2 text-[10px] font-black uppercase tracking-wide transition " +
              (step === index + 1
                ? "bg-[var(--school-primary)] text-white"
                : "bg-white text-slate-500 hover:bg-cyan-100")
            }
          >
            {index + 1}. {label}
          </button>
        ))}
      </div>
      {step === 1 && (
        <div className="mt-5 rounded-2xl bg-white p-4">
          <h4 className="font-black text-slate-800">
            Which days does this school run?
          </h4>
          <div className="mt-3 flex flex-wrap gap-2">
            {[
              "Monday",
              "Tuesday",
              "Wednesday",
              "Thursday",
              "Friday",
              "Saturday",
            ].map(day => (
              <label
                key={day}
                className={
                  "cursor-pointer rounded-xl border px-3 py-2 text-sm font-semibold transition " +
                  (days.includes(day)
                    ? "border-cyan-500 bg-cyan-50 text-cyan-900"
                    : "border-slate-200 text-slate-600")
                }
              >
                <input
                  type="checkbox"
                  className="sr-only"
                  checked={days.includes(day)}
                  onChange={() => toggleDay(day)}
                />
                {day}
              </label>
            ))}
          </div>
          <Button
            type="button"
            className="mt-4"
            disabled={!days.length}
            onClick={() => setStep(2)}
          >
            Continue to periods
          </Button>
        </div>
      )}
      {step === 2 && (
        <div className="mt-5 grid gap-4">
          <div className="rounded-2xl bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="font-black text-slate-800">Teaching periods</h4>
                <p className="mt-1 text-xs text-slate-500">
                  Period times can be recalculated automatically from lesson
                  durations and breaks.
                </p>
              </div>
              <div className="flex gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={recalculatePeriods}
                >
                  Recalculate times
                </Button>
                <Button type="button" size="sm" onClick={addPeriod}>
                  Add period
                </Button>
              </div>
            </div>
            <div className="mt-3 space-y-2">
              {periods.map((period, index) => (
                <div
                  key={index}
                  className="grid gap-2 sm:grid-cols-[1.2fr_1fr_1fr_auto]"
                >
                  <input
                    required
                    value={period.name}
                    onChange={event =>
                      updatePeriod(index, "name", event.target.value)
                    }
                    className="h-10 rounded-xl border border-slate-200 px-3 text-sm"
                    aria-label={"Period " + (index + 1) + " name"}
                  />
                  <input
                    required
                    type="time"
                    value={period.startTime}
                    onChange={event =>
                      updatePeriod(index, "startTime", event.target.value)
                    }
                    className="h-10 rounded-xl border border-slate-200 px-3 text-sm"
                    aria-label={"Period " + (index + 1) + " start"}
                  />
                  <input
                    required
                    type="time"
                    value={period.endTime}
                    onChange={event =>
                      updatePeriod(index, "endTime", event.target.value)
                    }
                    className="h-10 rounded-xl border border-slate-200 px-3 text-sm"
                    aria-label={"Period " + (index + 1) + " end"}
                  />
                  <span className="grid h-10 place-items-center rounded-xl bg-slate-50 px-3 text-xs font-bold text-slate-500">
                    {Math.max(
                      0,
                      minutes(period.endTime) - minutes(period.startTime)
                    )}{" "}
                    min
                  </span>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-2xl bg-white p-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h4 className="font-black text-slate-800">
                  Breaks and transitions
                </h4>
                <p className="mt-1 text-xs text-slate-500">
                  Recess, short breaks, lesson breaks, and custom breaks are
                  inserted after a numbered period.
                </p>
              </div>
              <Button type="button" size="sm" onClick={addBreak}>
                Add break
              </Button>
            </div>
            <div className="mt-3 space-y-2">
              {breaks.map((item, index) => (
                <div
                  key={index}
                  className="grid gap-2 sm:grid-cols-[1.3fr_1fr_1fr_1fr]"
                >
                  <input
                    value={item.label}
                    onChange={event =>
                      setBreaks(current =>
                        current.map((row, rowIndex) =>
                          rowIndex === index
                            ? { ...row, label: event.target.value }
                            : row
                        )
                      )
                    }
                    className="h-10 rounded-xl border border-slate-200 px-3 text-sm"
                    aria-label={"Break " + (index + 1) + " label"}
                  />
                  <select
                    value={item.kind}
                    onChange={event =>
                      setBreaks(current =>
                        current.map((row, rowIndex) =>
                          rowIndex === index
                            ? {
                                ...row,
                                kind: event.target.value as typeof item.kind,
                              }
                            : row
                        )
                      )
                    }
                    className="h-10 rounded-xl border border-slate-200 px-3 text-sm"
                    aria-label={"Break " + (index + 1) + " type"}
                  >
                    <option value="recess">Recess</option>
                    <option value="short_break">Short break</option>
                    <option value="lesson_break">Lesson break</option>
                    <option value="other">Other</option>
                  </select>
                  <input
                    type="number"
                    min="1"
                    value={item.durationMinutes}
                    onChange={event =>
                      setBreaks(current =>
                        current.map((row, rowIndex) =>
                          rowIndex === index
                            ? {
                                ...row,
                                durationMinutes: Number(event.target.value),
                              }
                            : row
                        )
                      )
                    }
                    className="h-10 rounded-xl border border-slate-200 px-3 text-sm"
                    aria-label={"Break " + (index + 1) + " duration"}
                  />
                  <input
                    type="number"
                    min="1"
                    max={periods.length}
                    value={item.afterPeriod}
                    onChange={event =>
                      setBreaks(current =>
                        current.map((row, rowIndex) =>
                          rowIndex === index
                            ? {
                                ...row,
                                afterPeriod: Number(event.target.value),
                              }
                            : row
                        )
                      )
                    }
                    className="h-10 rounded-xl border border-slate-200 px-3 text-sm"
                    aria-label={"Break " + (index + 1) + " placement"}
                  />
                </div>
              ))}
            </div>
          </div>
          <div className="flex gap-2">
            <Button type="button" variant="outline" onClick={() => setStep(1)}>
              Back
            </Button>
            <Button type="button" onClick={() => setStep(3)}>
              Continue to lessons
            </Button>
          </div>
        </div>
      )}
      {step === 3 && (
        <div className="mt-5 rounded-2xl bg-white p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 className="font-black text-slate-800">Lesson allocations</h4>
              <p className="mt-1 text-xs text-slate-500">
                Selectors use active registered teachers and subjects for this
                school. A fallback text entry remains available for planning
                before registration.
              </p>
            </div>
            <Button type="button" size="sm" onClick={addAssignment}>
              Add lesson allocation
            </Button>
          </div>
          {catalog.isLoading ? (
            <Skeleton className="mt-3 h-12 rounded-xl" />
          ) : catalog.isError ? (
            <p
              className="mt-3 rounded-xl bg-amber-50 p-3 text-sm text-amber-900"
              role="alert"
            >
              Registered teacher and subject lists could not be loaded; you can
              still enter names for planning.
            </p>
          ) : null}
          <div className="mt-3 space-y-3">
            {assignments.map((item, index) => (
              <div
                key={index}
                className="grid gap-2 rounded-xl border border-slate-100 p-3 sm:grid-cols-2 lg:grid-cols-5"
              >
                <input
                  list="timetable-teachers"
                  required
                  value={item.teacherName}
                  onChange={event =>
                    updateAssignment(index, "teacherName", event.target.value)
                  }
                  className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm"
                  placeholder="Teacher name"
                  aria-label={"Teacher " + (index + 1)}
                />
                <input
                  list="timetable-subjects"
                  required
                  value={item.subjectName}
                  onChange={event =>
                    updateAssignment(index, "subjectName", event.target.value)
                  }
                  className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm"
                  placeholder="Subject"
                  aria-label={"Subject " + (index + 1)}
                />
                <input
                  required
                  value={item.className}
                  onChange={event =>
                    updateAssignment(index, "className", event.target.value)
                  }
                  className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm"
                  placeholder="Class"
                  aria-label={"Class " + (index + 1)}
                />
                <input
                  required
                  type="number"
                  min="1"
                  max="20"
                  value={item.weeklyFrequency}
                  onChange={event =>
                    updateAssignment(
                      index,
                      "weeklyFrequency",
                      Number(event.target.value)
                    )
                  }
                  className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm"
                  placeholder="Times/week"
                  aria-label={"Frequency " + (index + 1)}
                />
                <input
                  required
                  type="number"
                  min="1"
                  max="240"
                  value={item.durationMinutes}
                  onChange={event =>
                    updateAssignment(
                      index,
                      "durationMinutes",
                      Number(event.target.value)
                    )
                  }
                  className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm"
                  placeholder="Minutes"
                  aria-label={"Duration " + (index + 1)}
                />
                <input
                  value={item.room}
                  onChange={event =>
                    updateAssignment(index, "room", event.target.value)
                  }
                  className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm"
                  placeholder="Room"
                  aria-label={"Room " + (index + 1)}
                />
                <input
                  value={item.resources}
                  onChange={event =>
                    updateAssignment(index, "resources", event.target.value)
                  }
                  className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm"
                  placeholder="Resources, comma separated"
                  aria-label={"Resources " + (index + 1)}
                />
                <p className="text-xs text-slate-500 lg:col-span-5">
                  {catalog.data?.subjects.find(
                    subject => subject.name === item.subjectName
                  )?.classification
                    ? "Classification: " +
                      catalog.data.subjects.find(
                        subject => subject.name === item.subjectName
                      )?.classification
                    : "Select a registered subject or enter a planned subject."}
                </p>
              </div>
            ))}
          </div>
          <datalist id="timetable-teachers">
            {catalog.data?.teachers.map(teacher => (
              <option key={teacher.id} value={teacher.name} />
            ))}
          </datalist>
          <datalist id="timetable-subjects">
            {catalog.data?.subjects.map(subject => (
              <option key={subject.id} value={subject.name}>
                {subject.classification}
              </option>
            ))}
          </datalist>
          <div className="mt-4 flex gap-2">
            <Button type="button" variant="outline" onClick={() => setStep(2)}>
              Back
            </Button>
            <Button
              type="button"
              onClick={() => setStep(4)}
              disabled={
                !assignments.every(
                  item => item.teacherName && item.subjectName && item.className
                )
              }
            >
              Review inputs
            </Button>
          </div>
        </div>
      )}
      {step === 4 && (
        <form
          onSubmit={generatePreview}
          className="mt-5 rounded-2xl bg-white p-4"
        >
          <h4 className="font-black text-slate-800">Generate and review</h4>
          <p className="mt-1 text-sm leading-6 text-slate-600">
            The preview honors breaks, records per-subject durations, warns
            about duration overruns and unmet frequency, and prevents
            same-teacher or same-class collisions.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button type="button" variant="outline" onClick={() => setStep(3)}>
              Edit lesson allocations
            </Button>
            <Button type="submit" disabled={generate.isPending}>
              {generate.isPending ? "Generating…" : "Generate preview"}
            </Button>
          </div>
          {preview && (
            <div className="mt-5">
              <div className="grid gap-2 sm:grid-cols-3">
                <div className="rounded-xl bg-cyan-50 p-3">
                  <p className="text-xs text-slate-500">Lessons</p>
                  <p className="text-xl font-black text-cyan-900">
                    {preview.summary.lessons}
                  </p>
                </div>
                <div className="rounded-xl bg-amber-50 p-3">
                  <p className="text-xs text-slate-500">Breaks</p>
                  <p className="text-xl font-black text-amber-900">
                    {preview.summary.breaks}
                  </p>
                </div>
                <div className="rounded-xl bg-violet-50 p-3">
                  <p className="text-xs text-slate-500">Allocations</p>
                  <p className="text-xl font-black text-violet-900">
                    {preview.summary.assignments}
                  </p>
                </div>
              </div>
              {preview.warnings.length ? (
                <div
                  className="mt-3 rounded-xl bg-amber-50 p-3 text-sm text-amber-900"
                  role="alert"
                >
                  <p className="font-black">Review warnings</p>
                  <ul className="mt-1 list-disc pl-5">
                    {preview.warnings.map(warning => (
                      <li key={warning}>{warning}</li>
                    ))}
                  </ul>
                </div>
              ) : (
                <p className="mt-3 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">
                  No duration or teacher/class conflicts were detected in this
                  preview.
                </p>
              )}
              <div className="mt-3 overflow-x-auto rounded-xl border border-slate-100">
                <table className="w-full min-w-[850px] text-left text-xs">
                  <caption className="sr-only">
                    Generated timetable preview
                  </caption>
                  <thead>
                    <tr className="border-b border-slate-100 text-[10px] uppercase tracking-wide text-slate-500">
                      <th className="p-2">Day</th>
                      <th className="p-2">Period</th>
                      <th className="p-2">Teacher</th>
                      <th className="p-2">Subject</th>
                      <th className="p-2">Class</th>
                      <th className="p-2">Duration</th>
                    </tr>
                  </thead>
                  <tbody>
                    {preview.rows.map((row, index) => (
                      <tr key={index} className="border-b border-slate-50">
                        <td className="p-2">{row.day}</td>
                        <td className="p-2">{row.period}</td>
                        <td className="p-2">{row.teacherName || "—"}</td>
                        <td className="p-2 font-semibold">{row.subjectName}</td>
                        <td className="p-2">{row.className || "—"}</td>
                        <td className="p-2">{row.durationMinutes} min</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <Button
                type="button"
                className="mt-4"
                onClick={savePreview}
                disabled={
                  save.isPending ||
                  !preview.rows.some(row => row.kind === "lesson")
                }
              >
                {save.isPending ? "Saving…" : "Save reviewed timetable"}
              </Button>
            </div>
          )}
          {notice && (
            <p
              className="mt-3 text-sm font-semibold text-emerald-700"
              role="status"
            >
              {notice}
            </p>
          )}
        </form>
      )}
      <div className="mt-5 rounded-2xl bg-white p-4">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h4 className="font-black text-slate-800">
              Printable timetable views
            </h4>
            <p className="mt-1 text-xs text-slate-500">
              Filter saved lessons by class, teacher, or day, then open a
              print-ready contact sheet.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={printSaved}
              disabled={!filteredSaved.length}
            >
              Print filtered timetable
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={exportFiltered}
              disabled={!filteredSaved.length}
            >
              Export CSV · XLSX · PDF
            </Button>
          </div>
        </div>
        <div className="mt-3 grid gap-2 sm:grid-cols-3">
          <select
            value={classFilter}
            onChange={event => setClassFilter(event.target.value)}
            className="h-10 rounded-xl border border-slate-200 px-3 text-sm"
            aria-label="Print timetable by class"
          >
            <option value="">All classes</option>
            {Array.from(
              new Set(
                (savedEntries.data ?? [])
                  .map(row => row.className)
                  .filter(Boolean)
              )
            )
              .sort()
              .map(value => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
          </select>
          <select
            value={teacherFilter}
            onChange={event => setTeacherFilter(event.target.value)}
            className="h-10 rounded-xl border border-slate-200 px-3 text-sm"
            aria-label="Print timetable by teacher"
          >
            <option value="">All teachers</option>
            {Array.from(
              new Set(
                (savedEntries.data ?? [])
                  .map(row => row.teacherName)
                  .filter(Boolean)
              )
            )
              .sort()
              .map(value => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
          </select>
          <select
            value={dayFilter}
            onChange={event => setDayFilter(event.target.value)}
            className="h-10 rounded-xl border border-slate-200 px-3 text-sm"
            aria-label="Print timetable by day"
          >
            <option value="">All days</option>
            {Array.from(
              new Set(
                (savedEntries.data ?? []).map(row => row.day).filter(Boolean)
              )
            )
              .sort()
              .map(value => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
          </select>
        </div>
        <p className="mt-3 text-xs font-semibold text-slate-500">
          {filteredSaved.length} saved lesson
          {filteredSaved.length === 1 ? "" : "s"} match the current print
          filters.
        </p>
        {filteredSaved.length ? (
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            <p className="text-xs font-bold uppercase tracking-wide text-slate-500 sm:col-span-2">
              Drag a lesson onto another lesson to move it; the server will
              block teacher, class, room, or resource double-booking.
            </p>
            {filteredSaved.map(row => (
              <button
                type="button"
                key={row.id}
                draggable
                onDragStart={() => setDraggedId(row.id)}
                onDragOver={event => event.preventDefault()}
                onDrop={() => moveEntry(row)}
                className="rounded-xl border border-slate-100 bg-slate-50 p-3 text-left transition hover:border-cyan-300 hover:bg-cyan-50"
                aria-label={"Move " + row.subjectName + " for " + row.className}
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="font-black text-slate-800">
                    {row.subjectName}
                  </span>
                  <span className="text-[10px] font-bold uppercase text-slate-500">
                    {row.day}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-600">
                  {row.period} · {row.teacherName} · {row.className}
                </p>
                <p className="mt-1 text-[10px] text-slate-500">
                  {row.room || "No room"}
                  {row.resources.length ? " · " + row.resources.join(", ") : ""}
                </p>
              </button>
            ))}
          </div>
        ) : null}
        {updateEntry.error && (
          <p
            className="mt-3 rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-700"
            role="alert"
          >
            {updateEntry.error.message}
          </p>
        )}
      </div>
    </section>
  );
}
function SchoolSectionsPanel() {
  const { token } = usePortalSession();
  const query = trpc.portal.getSchoolSections.useQuery(
    { token: token ?? "" },
    { enabled: Boolean(token) }
  );
  const [sections, setSections] = useState<string[]>([]);
  const [subjectName, setSubjectName] = useState("");
  const [subjectSearch, setSubjectSearch] = useState("");
  const [subjectLevel, setSubjectLevel] = useState<SubjectLevel>("Primary");
  const [classification, setClassification] = useState<
    "core" | "elective_trade"
  >("core");
  const [section, setSection] = useState<"nursery" | "primary" | "college">(
    "primary"
  );
  const catalogueSection = ["Creche", "Kindergarten", "Nursery"].includes(
    subjectLevel
  )
    ? "nursery"
    : subjectLevel === "Primary"
      ? "primary"
      : "college";
  const subjectOptions = SUBJECT_CATALOGUE.filter(
    item =>
      item.levels.includes(subjectLevel) &&
      item.name.toLowerCase().includes(subjectSearch.toLowerCase().trim())
  );
  const [notice, setNotice] = useState("");
  useEffect(() => {
    if (query.data) setSections(query.data.sections);
  }, [query.data]);
  const save = trpc.portal.saveSchoolSections.useMutation({
    onSuccess: result => {
      setSections(result.sections);
      setNotice("School sections saved.");
      void query.refetch();
    },
  });
  const register = trpc.portal.registerSubject.useMutation({
    onSuccess: result => {
      setSubjectName("");
      setNotice(`${result.subjectName} registered for ${result.section}.`);
    },
  });
  const toggle = (value: string) =>
    setSections(current =>
      current.includes(value)
        ? current.filter(item => item !== value)
        : [...current, value]
    );
  return (
    <section
      className="mb-6 rounded-2xl border border-violet-100 bg-violet-50/55 p-5"
      aria-labelledby="school-sections-title"
    >
      <div>
        <p className="text-[10px] font-black uppercase tracking-[.18em] text-violet-700">
          School structure
        </p>
        <h3
          id="school-sections-title"
          className="mt-2 text-xl font-black text-[var(--school-primary)]"
        >
          Sections & subject catalogue
        </h3>
        <p className="mt-1 text-sm leading-6 text-slate-600">
          Choose any combination of Nursery, Primary, and College. Schools may
          operate with one, two, or all three sections.
        </p>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        {[
          ["nursery", "Nursery"],
          ["primary", "Primary"],
          ["college", "College"],
        ].map(([value, label]) => (
          <label
            key={value}
            className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 text-sm font-bold ${sections.includes(value) ? "border-violet-300 bg-white text-violet-900" : "border-white bg-white/60 text-slate-500"}`}
          >
            <input
              type="checkbox"
              checked={sections.includes(value)}
              onChange={() => toggle(value)}
              aria-label={`${label} section`}
            />
            {label}
          </label>
        ))}
      </div>
      <Button
        className="mt-3 rounded-xl bg-[var(--school-primary)]"
        disabled={!sections.length || save.isPending}
        onClick={() =>
          token &&
          save.mutate({
            token,
            sections: sections as ("nursery" | "primary" | "college")[],
          })
        }
      >
        {save.isPending ? "Saving sections…" : "Save school sections"}
      </Button>
      <div className="mt-5 rounded-2xl bg-white p-4">
        <p className="font-black text-slate-800">Register subjects</p>
        <p className="mt-1 text-xs leading-5 text-slate-500">
          Search the 50+ subject catalogue, choose the learner level, and
          register the subject under its matching school section.
        </p>
        <form
          className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-[150px_1fr_180px_auto]"
          onSubmit={event => {
            event.preventDefault();
            if (token)
              register.mutate({
                token,
                subjectName,
                section: catalogueSection,
                classification,
              });
          }}
        >
          <select
            value={subjectLevel}
            onChange={event => {
              const level = event.target.value as SubjectLevel;
              setSubjectLevel(level);
              setSubjectName("");
              setSection(
                ["Creche", "Kindergarten", "Nursery"].includes(level)
                  ? "nursery"
                  : level === "Primary"
                    ? "primary"
                    : "college"
              );
            }}
            className="h-10 rounded-xl border border-slate-200 px-3 text-sm"
            aria-label="Subject level"
          >
            {SUBJECT_LEVELS.map(level => (
              <option key={level}>{level}</option>
            ))}
          </select>
          <input
            value={subjectSearch}
            onChange={event => setSubjectSearch(event.target.value)}
            className="h-10 rounded-xl border border-slate-200 px-3 text-sm"
            placeholder="Search subjects…"
            aria-label="Search subjects"
          />
          <select
            value={classification}
            onChange={event =>
              setClassification(event.target.value as typeof classification)
            }
            className="h-10 rounded-xl border border-slate-200 px-3 text-sm"
            aria-label="Subject classification"
          >
            <option value="core">Core subject</option>
            <option value="elective_trade">Elective / Trade subject</option>
          </select>
          <select
            required
            value={subjectName}
            onChange={event => setSubjectName(event.target.value)}
            className="h-10 rounded-xl border border-slate-200 px-3 text-sm"
            aria-label="Select subject"
          >
            <option value="">
              {subjectOptions.length ? "Select subject…" : "No subjects found"}
            </option>
            {subjectOptions.map(item => (
              <option key={item.name} value={item.name}>
                {item.name}
              </option>
            ))}
          </select>
          <Button
            type="submit"
            disabled={
              !subjectName ||
              !sections.includes(catalogueSection) ||
              register.isPending
            }
            className="rounded-xl bg-[var(--school-primary)]"
          >
            {register.isPending ? "Adding…" : "Register subject"}
          </Button>
        </form>
        <p className="mt-2 text-xs font-semibold text-slate-500">
          Level {subjectLevel} maps to the {catalogueSection} section.{" "}
          {sections.includes(catalogueSection)
            ? "This section is enabled."
            : "Enable this section above before registering."}
        </p>
        {(save.error || register.error) && (
          <p className="mt-3 text-sm font-bold text-red-700" role="alert">
            {save.error?.message || register.error?.message}
          </p>
        )}
        {notice && (
          <p className="mt-3 text-sm font-bold text-emerald-700" role="status">
            {notice}
          </p>
        )}
      </div>
    </section>
  );
}

function DepartmentTuitionPanel() {
  const { token } = usePortalSession();
  const [department, setDepartment] = useState("Science");
  const [className, setClassName] = useState("SSS One");
  const [amount, setAmount] = useState("");
  const [academicYear, setAcademicYear] = useState("");
  const [term, setTerm] = useState("First Term");
  const mutation = trpc.portal.createDepartmentTuition.useMutation();
  return (
    <section
      className="mb-6 rounded-2xl border border-amber-100 bg-amber-50/60 p-5"
      aria-labelledby="department-tuition-title"
    >
      <h3
        id="department-tuition-title"
        className="font-black text-[var(--school-primary)]"
      >
        Department tuition · Senior Secondary only
      </h3>
      <p className="mt-1 text-sm leading-6 text-slate-600">
        Science, Arts, and Commercial tuition can vary for SSS One–SSS Three.
        JSS1–JSS3 are deliberately excluded and must use class or school-level
        fees.
      </p>
      <form
        className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5"
        onSubmit={event => {
          event.preventDefault();
          if (token)
            mutation.mutate({
              token,
              department,
              className,
              amountKobo: Math.round(Number(amount) * 100),
              academicYear,
              term,
            });
        }}
      >
        <select
          value={department}
          onChange={event => setDepartment(event.target.value)}
          className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm"
          aria-label="Tuition department"
        >
          <option>Science</option>
          <option>Arts</option>
          <option>Commercial</option>
        </select>
        <select
          value={className}
          onChange={event => setClassName(event.target.value)}
          className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm"
          aria-label="Senior secondary class"
        >
          <option>SSS One</option>
          <option>SSS Two</option>
          <option>SSS Three</option>
        </select>
        <input
          required
          value={amount}
          onChange={event => setAmount(event.target.value)}
          type="number"
          min="0"
          step="0.01"
          className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm"
          placeholder="Tuition amount"
          aria-label="Department tuition amount"
        />
        <input
          required
          value={academicYear}
          onChange={event => setAcademicYear(event.target.value)}
          className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm"
          placeholder="Academic year e.g. 2026/2027"
          aria-label="Tuition academic year"
        />
        <select
          value={term}
          onChange={event => setTerm(event.target.value)}
          className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm"
          aria-label="Tuition term"
        >
          {ACADEMIC_TERMS.map(option => (
            <option key={option}>{option}</option>
          ))}
        </select>
        <Button
          type="submit"
          disabled={mutation.isPending}
          className="rounded-xl bg-[var(--school-primary)] sm:col-span-2 lg:col-span-5"
        >
          {mutation.isPending ? "Saving tuition…" : "Save department tuition"}
        </Button>
      </form>
      {mutation.data && (
        <p className="mt-3 text-sm font-bold text-emerald-700" role="status">
          Department tuition saved for {className}.
        </p>
      )}
      {mutation.error && (
        <p className="mt-3 text-sm font-bold text-red-700" role="alert">
          {mutation.error.message}
        </p>
      )}
    </section>
  );
}

function SchoolMapPreview({
  latitude,
  longitude,
}: {
  latitude: string;
  longitude: string;
}) {
  const lat = Number(latitude);
  const lng = Number(longitude);
  if (
    !Number.isFinite(lat) ||
    !Number.isFinite(lng) ||
    lat < -90 ||
    lat > 90 ||
    lng < -180 ||
    lng > 180
  )
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-4 text-sm text-slate-500">
        Enter valid coordinates to preview the school on the map.
      </div>
    );
  const delta = 0.01;
  const bbox = `${lng - delta},${lat - delta},${lng + delta},${lat + delta}`;
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <iframe
        title="Interactive school location map"
        className="h-64 w-full border-0"
        loading="lazy"
        src={`https://www.openstreetmap.org/export/embed.html?bbox=${encodeURIComponent(bbox)}&layer=mapnik&marker=${lat}%2C${lng}`}
      />
      <div className="flex flex-wrap items-center justify-between gap-2 p-3 text-xs">
        <span className="font-bold text-slate-700">
          Verified point: {lat.toFixed(7)}, {lng.toFixed(7)}
        </span>
        <a
          className="font-bold text-[var(--school-primary)] underline"
          href={`https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=16/${lat}/${lng}`}
          target="_blank"
          rel="noreferrer"
        >
          Open interactive map
        </a>
      </div>
    </div>
  );
}

function SchoolLogoUpload({
  onUploaded,
}: {
  onUploaded: (url: string) => void;
}) {
  const { token } = usePortalSession();
  const [file, setFile] = useState<File | null>(null);
  const upload = trpc.portal.uploadSchoolLogo.useMutation({
    onSuccess: result => {
      onUploaded(result.url);
      setFile(null);
    },
  });
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!file || !token) return;
    if (file.size > 5 * 1024 * 1024) {
      upload.reset();
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string")
        upload.mutate({
          token,
          fileName: file.name,
          mimeType: file.type as "image/png" | "image/jpeg" | "image/webp",
          dataBase64: reader.result,
        });
    };
    reader.readAsDataURL(file);
  };
  return (
    <form className="space-y-2" onSubmit={submit}>
      <label className="block text-xs font-bold text-slate-600">
        Direct school logo upload
        <input
          required
          type="file"
          accept="image/png,image/jpeg,image/webp"
          onChange={event => setFile(event.target.files?.[0] ?? null)}
          className="mt-1.5 block w-full text-xs"
          aria-label="School logo image file"
        />
      </label>
      <Button
        type="submit"
        disabled={!file || upload.isPending}
        className="w-full rounded-xl bg-[var(--school-primary)]"
      >
        {upload.isPending ? "Uploading logo…" : "Upload school logo"}
      </Button>
      {upload.error && (
        <p className="text-xs font-medium text-red-700" role="alert">
          {upload.error.message}
        </p>
      )}
    </form>
  );
}

function TeacherCsvImportPanel() {
  const { token } = usePortalSession();
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<{
    imported: number;
    skipped: number;
    results: Array<{ row: number; status: string; message: string }>;
    truncated: boolean;
  } | null>(null);
  const importTeachers = trpc.portal.importTeachersCsv.useMutation({
    onSuccess: value => {
      setResult(value);
      setFile(null);
    },
  });
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!file || !token) return;
    if (file.size > 5 * 1024 * 1024) {
      importTeachers.reset();
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string")
        importTeachers.mutate({ token, dataBase64: reader.result });
    };
    reader.readAsDataURL(file);
  };
  return (
    <section
      className="mt-6 rounded-2xl border border-sky-100 bg-sky-50/60 p-4"
      aria-labelledby="teacher-csv-title"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3
            id="teacher-csv-title"
            className="font-black text-[var(--school-primary)]"
          >
            Bulk teacher import
          </h3>
          <p className="mt-1 text-xs leading-5 text-slate-600">
            CSV columns: name, username, email, phone, account_number,
            qualification. Maximum 500 rows and 5 MB.
          </p>
        </div>
        <a
          className="text-xs font-bold text-[var(--school-primary)] underline"
          href={`data:text/csv;charset=utf-8,${encodeURIComponent("name,username,email,phone,account_number,qualification\\nAda Lovelace,ada,ada@example.com,08000000000,0123456789,BSc Mathematics")}`}
          download="teacher-import-template.csv"
        >
          Download template
        </a>
      </div>
      <form
        className="mt-3 flex flex-wrap items-center gap-3"
        onSubmit={submit}
      >
        <input
          required
          type="file"
          accept=".csv,text/csv"
          onChange={event => setFile(event.target.files?.[0] ?? null)}
          className="block min-w-0 flex-1 text-xs"
          aria-label="Teacher CSV file"
        />
        <Button
          type="submit"
          disabled={!file || importTeachers.isPending}
          className="rounded-xl bg-[var(--school-primary)]"
        >
          {importTeachers.isPending ? "Importing…" : "Import teachers"}
        </Button>
      </form>
      {importTeachers.error && (
        <p className="mt-3 text-sm font-bold text-red-700" role="alert">
          {importTeachers.error.message}
        </p>
      )}
      {result && (
        <div className="mt-4 rounded-xl bg-white p-3" role="status">
          <p className="font-bold text-slate-800">
            Imported {result.imported}; skipped {result.skipped}
            {result.truncated
              ? " (only the first 500 rows were processed)"
              : ""}
            .
          </p>
          <div className="mt-2 max-h-40 space-y-1 overflow-auto text-xs">
            {result.results.map(row => (
              <p
                key={`${row.row}-${row.message}`}
                className={
                  row.status === "imported"
                    ? "text-emerald-700"
                    : "text-amber-800"
                }
              >
                Row {row.row}: {row.message}
              </p>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

function AcademicNamingAliasPanel() {
  const { token } = usePortalSession();
  const [type, setType] = useState<"subject" | "class">("subject");
  const [stableKey, setStableKey] = useState("");
  const [displayName, setDisplayName] = useState("");
  const naming = trpc.portal.academicNaming.useQuery(
    { token: token ?? "" },
    { enabled: Boolean(token) }
  );
  const save = trpc.portal.saveAcademicName.useMutation({
    onSuccess: () => {
      setStableKey("");
      setDisplayName("");
      void naming.refetch();
    },
  });
  return (
    <section
      className="mb-6 rounded-[24px] border border-violet-100 bg-violet-50/55 p-5 sm:p-6"
      aria-labelledby="academic-naming-title"
    >
      <div>
        <p className="text-[10px] font-black uppercase tracking-[.18em] text-violet-700">
          Admin master catalogue
        </p>
        <h3
          id="academic-naming-title"
          className="mt-2 text-xl font-black text-[var(--school-primary)]"
        >
          Academic naming
        </h3>
        <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-600">
          Give subjects and classes the names your school uses. Stable internal
          keys remain unchanged for reports, fees, permissions, and historical
          records.
        </p>
      </div>
      <form
        className="mt-4 grid gap-3 rounded-2xl bg-white p-4 sm:grid-cols-3"
        onSubmit={event => {
          event.preventDefault();
          if (token) save.mutate({ token, type, stableKey, displayName });
        }}
      >
        <select
          value={type}
          onChange={event => setType(event.target.value as typeof type)}
          className="h-10 rounded-xl border border-slate-200 px-3 text-sm"
          aria-label="Academic naming type"
        >
          <option value="subject">Subject</option>
          <option value="class">Class</option>
        </select>
        <input
          required
          value={stableKey}
          onChange={event => setStableKey(event.target.value)}
          className="h-10 rounded-xl border border-slate-200 px-3 text-sm"
          placeholder="Stable key e.g. Mathematics"
          aria-label="Stable academic key"
        />
        <input
          required
          value={displayName}
          onChange={event => setDisplayName(event.target.value)}
          className="h-10 rounded-xl border border-slate-200 px-3 text-sm"
          placeholder="School display name"
          aria-label="School display name"
        />
        <Button
          type="submit"
          className="rounded-xl bg-[var(--school-primary)] sm:col-span-3"
          disabled={save.isPending}
        >
          {save.isPending ? "Saving name…" : "Save school name"}
        </Button>
      </form>
      {naming.isError && (
        <p className="mt-3 text-sm font-medium text-red-700" role="alert">
          Academic names could not be loaded. {naming.error.message}
        </p>
      )}
      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        {naming.data
          ?.filter(item => item.stableKey !== item.displayName)
          .map(item => (
            <div
              key={`${item.type}-${item.stableKey}`}
              className="rounded-2xl bg-white p-3"
            >
              <p className="text-xs font-black uppercase tracking-wide text-violet-700">
                {item.type}
              </p>
              <p className="mt-1 font-bold text-slate-800">
                {item.displayName}
              </p>
              <p className="text-xs text-slate-500">
                Internal key: {item.stableKey}
              </p>
            </div>
          ))}
      </div>
    </section>
  );
}
function TeachingAttendancePanel() {
  const { token, user } = usePortalSession();
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [className, setClassName] = useState("");
  const [subjectName, setSubjectName] = useState("");
  const [periodNumber, setPeriodNumber] = useState("1");
  const [allottedMinutes, setAllottedMinutes] = useState("40");
  const [taughtMinutes, setTaughtMinutes] = useState("40");
  const [teachingStatus, setTeachingStatus] = useState<
    "completed" | "shortened" | "missed" | "substituted"
  >("completed");
  const [note, setNote] = useState("");
  const query = trpc.portal.teachingAttendance.useQuery(
    { token: token ?? "", date },
    { enabled: Boolean(token) }
  );
  const save = trpc.portal.recordTeachingPeriod.useMutation({
    onSuccess: () => {
      setClassName("");
      setSubjectName("");
      setNote("");
      void query.refetch();
    },
  });
  const isTeacher = user?.role === "teacher";
  return (
    <section
      className="mb-6 rounded-[24px] border border-cyan-100 bg-cyan-50/55 p-5 sm:p-6"
      aria-labelledby="teaching-attendance-title"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[.18em] text-cyan-700">
            Attendance · lesson delivery
          </p>
          <h3
            id="teaching-attendance-title"
            className="mt-2 text-xl font-black text-[var(--school-primary)]"
          >
            Class teaching attendance
          </h3>
          <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-600">
            Record each allotted period so the school can verify who taught a
            class, when it happened, and whether the full period was completed.
          </p>
        </div>
        <label className="text-xs font-bold text-slate-600">
          Review date
          <input
            type="date"
            value={date}
            onChange={event => setDate(event.target.value)}
            className="mt-1 block h-10 rounded-xl border border-white bg-white px-3 text-sm"
            aria-label="Teaching attendance date"
          />
        </label>
      </div>
      {isTeacher && (
        <form
          className="mt-5 rounded-2xl border border-white bg-white p-4"
          onSubmit={event => {
            event.preventDefault();
            if (token)
              save.mutate({
                token,
                date,
                className,
                subjectName,
                periodNumber: Number(periodNumber),
                allottedMinutes: Number(allottedMinutes),
                taughtMinutes: Number(taughtMinutes),
                teachingStatus,
                note: note || undefined,
              });
          }}
        >
          <p className="font-black text-slate-800">Log a taught period</p>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <input
              required
              value={className}
              onChange={event => setClassName(event.target.value)}
              className="h-10 rounded-xl border border-slate-200 px-3 text-sm"
              placeholder="Class e.g. JSS 1A"
              aria-label="Teaching attendance class"
            />
            <input
              required
              value={subjectName}
              onChange={event => setSubjectName(event.target.value)}
              className="h-10 rounded-xl border border-slate-200 px-3 text-sm"
              placeholder="Subject"
              aria-label="Teaching attendance subject"
            />
            <input
              required
              min="1"
              max="20"
              type="number"
              value={periodNumber}
              onChange={event => setPeriodNumber(event.target.value)}
              className="h-10 rounded-xl border border-slate-200 px-3 text-sm"
              aria-label="Teaching period number"
            />
            <select
              value={teachingStatus}
              onChange={event =>
                setTeachingStatus(event.target.value as typeof teachingStatus)
              }
              className="h-10 rounded-xl border border-slate-200 px-3 text-sm"
              aria-label="Teaching period status"
            >
              <option value="completed">Completed</option>
              <option value="shortened">Shortened</option>
              <option value="missed">Missed</option>
              <option value="substituted">Substituted</option>
            </select>
            <input
              required
              min="1"
              max="300"
              type="number"
              value={allottedMinutes}
              onChange={event => setAllottedMinutes(event.target.value)}
              className="h-10 rounded-xl border border-slate-200 px-3 text-sm"
              aria-label="Allotted minutes"
              placeholder="Allotted minutes"
            />
            <input
              required
              min="0"
              max="300"
              type="number"
              value={taughtMinutes}
              onChange={event => setTaughtMinutes(event.target.value)}
              className="h-10 rounded-xl border border-slate-200 px-3 text-sm"
              aria-label="Taught minutes"
              placeholder="Taught minutes"
            />
            <input
              value={note}
              onChange={event => setNote(event.target.value)}
              className="h-10 rounded-xl border border-slate-200 px-3 text-sm sm:col-span-2"
              placeholder="Optional note or substitution detail"
              aria-label="Teaching attendance note"
            />
          </div>
          <Button
            type="submit"
            className="mt-3 rounded-xl bg-[var(--school-primary)]"
            disabled={save.isPending}
          >
            {save.isPending ? "Saving period…" : "Record teaching period"}
          </Button>
        </form>
      )}
      {query.isLoading ? (
        <Skeleton className="mt-5 h-24 rounded-2xl" />
      ) : query.isError ? (
        <p
          className="mt-5 rounded-2xl bg-white p-4 text-sm text-red-700"
          role="alert"
        >
          Teaching attendance could not be loaded. {query.error.message}
        </p>
      ) : (
        <>
          <div className="mt-5 grid gap-3 sm:grid-cols-4">
            <div className="rounded-2xl bg-white p-4">
              <p className="text-xs font-black uppercase tracking-wide text-slate-400">
                Completion
              </p>
              <p className="mt-2 text-2xl font-black text-[var(--school-primary)]">
                {query.data?.summary.completionRate ?? 0}%
              </p>
            </div>
            <div className="rounded-2xl bg-white p-4">
              <p className="text-xs font-black uppercase tracking-wide text-slate-400">
                Allotted
              </p>
              <p className="mt-2 text-lg font-black text-slate-800">
                {query.data?.summary.allottedMinutes ?? 0} min
              </p>
            </div>
            <div className="rounded-2xl bg-white p-4">
              <p className="text-xs font-black uppercase tracking-wide text-slate-400">
                Completed periods
              </p>
              <p className="mt-2 text-lg font-black text-emerald-700">
                {query.data?.summary.completedPeriods ?? 0}
              </p>
            </div>
            <div className="rounded-2xl bg-white p-4">
              <p className="text-xs font-black uppercase tracking-wide text-cyan-700">
                Exceptions
              </p>
              <p className="mt-2 text-lg font-black text-cyan-800">
                {query.data?.summary.exceptionPeriods ?? 0}
              </p>
            </div>
          </div>
          <div className="mt-4 space-y-2">
            {query.data?.items.length ? (
              query.data.items.map(item => (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white p-4"
                >
                  <div>
                    <p className="font-bold text-slate-800">
                      {item.className} · {item.subjectName}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {item.teacherName} · Period {item.periodNumber} ·{" "}
                      {item.taughtMinutes}/{item.allottedMinutes} minutes
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-black uppercase ${item.teachingStatus === "completed" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-800"}`}
                  >
                    {item.teachingStatus}
                  </span>
                </div>
              ))
            ) : (
              <p className="rounded-2xl bg-white p-4 text-sm text-slate-500">
                No teaching periods have been recorded for this date.
              </p>
            )}
          </div>
        </>
      )}
    </section>
  );
}

function CurriculumPackPanel() {
  const { token } = usePortalSession();
  const [name, setName] = useState("");
  const [subjects, setSubjects] = useState("");
  const packs = trpc.portal.curriculumPacks.useQuery(
    { token: token ?? "" },
    { enabled: Boolean(token) }
  );
  const save = trpc.portal.saveCurriculumPack.useMutation({
    onSuccess: () => {
      setName("");
      setSubjects("");
      void packs.refetch();
    },
  });
  return (
    <section
      className="mb-6 rounded-2xl border border-violet-100 bg-violet-50/60 p-4"
      aria-labelledby="curriculum-pack-title"
    >
      <h3
        id="curriculum-pack-title"
        className="font-black text-[var(--school-primary)]"
      >
        Curriculum packs
      </h3>
      <p className="mt-1 text-xs leading-5 text-slate-600">
        Group catalogue subjects into reusable packs for faster class and
        section setup.
      </p>
      <form
        className="mt-3 grid gap-2 sm:grid-cols-2"
        onSubmit={event => {
          event.preventDefault();
          if (token)
            save.mutate({
              token,
              name,
              subjects: subjects
                .split(",")
                .map(value => value.trim())
                .filter(Boolean),
            });
        }}
      >
        <input
          required
          value={name}
          onChange={event => setName(event.target.value)}
          className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm"
          placeholder="Pack name e.g. Primary Core"
          aria-label="Curriculum pack name"
        />
        <input
          required
          value={subjects}
          onChange={event => setSubjects(event.target.value)}
          className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm"
          placeholder="Subjects separated by commas"
          aria-label="Curriculum pack subjects"
        />
        <Button
          type="submit"
          disabled={save.isPending}
          className="rounded-xl bg-[var(--school-primary)] sm:col-span-2"
        >
          {save.isPending ? "Saving pack…" : "Save curriculum pack"}
        </Button>
      </form>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        {packs.data?.map(pack => (
          <div key={pack.id} className="rounded-xl bg-white p-3">
            <p className="font-bold text-slate-800">{pack.name}</p>
            <p className="mt-1 text-xs text-slate-500">
              {Array.isArray(pack.subjects)
                ? pack.subjects.join(" · ")
                : "No subjects"}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
function SchoolBrandAssetUpload({
  assetType,
  onUploaded,
}: {
  assetType: "stamp" | "signature";
  onUploaded: (url: string) => void;
}) {
  const { token } = usePortalSession();
  const [file, setFile] = useState<File | null>(null);
  const upload = trpc.portal.uploadSchoolBrandAsset.useMutation({
    onSuccess: result => {
      onUploaded(result.url);
      setFile(null);
    },
  });
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!file || !token) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string")
        upload.mutate({
          token,
          assetType,
          fileName: file.name,
          mimeType: file.type as "image/png" | "image/jpeg" | "image/webp",
          dataBase64: reader.result,
        });
    };
    reader.readAsDataURL(file);
  };
  return (
    <form
      className="space-y-2 rounded-xl border border-dashed border-slate-200 p-3"
      onSubmit={submit}
    >
      <label className="block text-xs font-bold text-slate-600">
        {assetType === "stamp"
          ? "School stamp image"
          : "Authorized school signature image"}
        <input
          type="file"
          accept="image/png,image/jpeg,image/webp"
          onChange={event => setFile(event.target.files?.[0] ?? null)}
          className="mt-1.5 block w-full text-xs"
          aria-label={
            assetType === "stamp"
              ? "School stamp image file"
              : "School signature image file"
          }
        />
      </label>
      <Button
        type="submit"
        size="sm"
        variant="outline"
        disabled={!file || upload.isPending}
      >
        {upload.isPending ? "Uploading…" : `Upload ${assetType}`}
      </Button>
      {upload.error && (
        <p className="text-xs font-medium text-red-700" role="alert">
          {upload.error.message}
        </p>
      )}
    </form>
  );
}

function TeachingAttendanceReportPanel() {
  const { token } = usePortalSession();
  const [teacherId, setTeacherId] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const report = trpc.portal.teachingAttendanceReport.useQuery(
    {
      token: token ?? "",
      teacherId: teacherId ? Number(teacherId) : undefined,
      from: from || undefined,
      to: to || undefined,
    },
    { enabled: Boolean(token) }
  );
  const teachers = trpc.portal.teacherDirectory.useQuery(
    { token: token ?? "" },
    { enabled: Boolean(token) }
  );
  return (
    <section
      className="mb-6 rounded-2xl border border-cyan-100 bg-cyan-50/60 p-4"
      aria-labelledby="teaching-report-title"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3
            id="teaching-report-title"
            className="font-black text-[var(--school-primary)]"
          >
            Printable teaching attendance report
          </h3>
          <p className="mt-1 text-xs leading-5 text-slate-600">
            Filter by teacher and date range, then print the verified period
            log.
          </p>
        </div>
        <Button
          size="sm"
          variant="outline"
          onClick={() => window.print()}
          disabled={!report.data?.items.length}
        >
          Print report
        </Button>
      </div>
      <div className="mt-3 grid gap-2 sm:grid-cols-3">
        <select
          value={teacherId}
          onChange={event => setTeacherId(event.target.value)}
          className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm"
          aria-label="Teaching report teacher"
        >
          <option value="">All teachers</option>
          {teachers.data?.map(teacher => (
            <option key={teacher.id} value={teacher.id}>
              {teacher.name}
            </option>
          ))}
        </select>
        <input
          type="date"
          value={from}
          onChange={event => setFrom(event.target.value)}
          className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm"
          aria-label="Teaching report start date"
        />
        <input
          type="date"
          value={to}
          onChange={event => setTo(event.target.value)}
          className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm"
          aria-label="Teaching report end date"
        />
      </div>
      {report.isLoading ? (
        <Skeleton className="mt-3 h-20 rounded-xl" />
      ) : report.isError ? (
        <p className="mt-3 text-sm text-red-700" role="alert">
          Report could not be loaded. {report.error.message}
        </p>
      ) : (
        <div className="mt-3 overflow-x-auto rounded-xl bg-white">
          <table className="w-full min-w-[680px] text-left text-xs">
            <thead>
              <tr className="border-b text-slate-500">
                <th className="p-3">Date</th>
                <th className="p-3">Teacher</th>
                <th className="p-3">Class / subject</th>
                <th className="p-3">Period</th>
                <th className="p-3">Minutes</th>
                <th className="p-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {report.data?.items.map(item => (
                <tr key={item.id} className="border-b last:border-0">
                  <td className="p-3">{item.date}</td>
                  <td className="p-3 font-semibold">{item.teacherName}</td>
                  <td className="p-3">
                    {item.className} · {item.subjectName}
                  </td>
                  <td className="p-3">{item.periodNumber}</td>
                  <td className="p-3">
                    {item.taughtMinutes}/{item.allottedMinutes}
                  </td>
                  <td className="p-3 capitalize">{item.teachingStatus}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {!report.data?.items.length && (
            <p className="p-4 text-sm text-slate-500">
              No teaching records match these filters.
            </p>
          )}
        </div>
      )}
    </section>
  );
}
function TimetableImportPanel() {
  const { token } = usePortalSession();
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<{
    imported: number;
    skipped: number;
    results: Array<{ row: number; status: string; message: string }>;
    truncated: boolean;
  } | null>(null);
  const importCsv = trpc.portal.importTimetableCsv.useMutation({
    onSuccess: value => {
      setResult(value);
      setFile(null);
    },
  });
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!file || !token) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string")
        importCsv.mutate({ token, dataBase64: reader.result });
    };
    reader.readAsDataURL(file);
  };
  return (
    <section
      className="mb-6 rounded-2xl border border-sky-100 bg-sky-50/60 p-4"
      aria-labelledby="timetable-import-title"
    >
      <h3
        id="timetable-import-title"
        className="font-black text-[var(--school-primary)]"
      >
        Bulk timetable upload
      </h3>
      <p className="mt-1 text-xs leading-5 text-slate-600">
        CSV columns: teacher, class_name, subject, day, period, start_time,
        end_time, room. Maximum 500 rows and 5 MB; duplicate teacher/class
        periods are skipped.
      </p>
      <form className="mt-3 flex flex-wrap gap-3" onSubmit={submit}>
        <input
          required
          type="file"
          accept=".csv,text/csv"
          onChange={event => setFile(event.target.files?.[0] ?? null)}
          className="min-w-0 flex-1 text-xs"
          aria-label="Timetable CSV file"
        />
        <Button
          type="submit"
          disabled={!file || importCsv.isPending}
          className="rounded-xl bg-[var(--school-primary)]"
        >
          {importCsv.isPending
            ? "Uploading timetable…"
            : "Upload timetable CSV"}
        </Button>
      </form>
      {importCsv.error && (
        <p className="mt-3 text-sm text-red-700" role="alert">
          {importCsv.error.message}
        </p>
      )}
      {result && (
        <p className="mt-3 text-sm font-semibold text-slate-700" role="status">
          Imported {result.imported}; skipped {result.skipped}
          {result.truncated ? "; first 500 rows processed" : ""}.
        </p>
      )}
    </section>
  );
}
function TeacherGeoAttendancePanel() {
  const { token } = usePortalSession();
  const geo = trpc.portal.teacherAttendanceGeoSettings.useQuery(
    { token: token ?? "" },
    { enabled: Boolean(token) }
  );
  const device = trpc.portal.teacherAttendanceDevice.useQuery(
    { token: token ?? "" },
    { enabled: Boolean(token) }
  );
  const mark = trpc.portal.markTeacherGeoAttendance.useMutation();
  const enroll = trpc.portal.enrollTeacherAttendanceDevice.useMutation({
    onSuccess: () => {
      setMessage("This phone is now enrolled for your teacher account.");
      void device.refetch();
    },
  });
  const [message, setMessage] = useState("");
  const [deviceKey] = useState(() => {
    const storageKey = "mansaviour-teacher-attendance-device";
    const existing = window.localStorage.getItem(storageKey);
    if (existing) return existing;
    const created =
      window.crypto?.randomUUID?.() ??
      `${Date.now()}-${Math.random()}-${Math.random()}`;
    window.localStorage.setItem(storageKey, created);
    return created;
  });
  const submit = (action: "clock_in" | "clock_out") => {
    if (!device.data?.enrolled) {
      setMessage("Enroll this phone before recording attendance.");
      return;
    }
    if (!navigator.geolocation) {
      setMessage("This phone does not provide browser location.");
      return;
    }
    setMessage(
      action === "clock_in"
        ? "Checking enrolled device and location for clock-in…"
        : "Checking enrolled device and location for clock-out…"
    );
    navigator.geolocation.getCurrentPosition(
      position => {
        mark.mutate(
          {
            token: token ?? "",
            action,
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracyMeters: position.coords.accuracy,
            deviceKey,
          },
          {
            onSuccess: value =>
              setMessage(
                value.action === "clock_in"
                  ? "Morning attendance recorded."
                  : "Clock-out recorded."
              ),
            onError: error => setMessage(error.message),
          }
        );
      },
      error =>
        setMessage(error.message || "Location permission was not granted."),
      { enableHighAccuracy: true, maximumAge: 0, timeout: 10000 }
    );
  };
  return (
    <section
      className="mb-6 rounded-2xl border border-emerald-100 bg-emerald-50/60 p-4"
      aria-labelledby="teacher-geofence-title"
    >
      <h3
        id="teacher-geofence-title"
        className="font-black text-[var(--school-primary)]"
      >
        Teacher phone attendance link
      </h3>
      <p className="mt-1 text-xs leading-5 text-slate-600">
        Teacher-only alternative to QR attendance. Clock in between{" "}
        {geo.data?.clockInStart ?? "06:00"} and{" "}
        {geo.data?.clockInEnd ?? "10:00"}; clock-out opens at{" "}
        {geo.data?.closingTime ?? "15:00"} (
        {geo.data?.timeZone ?? "Africa/Lagos"}). This phone must be enrolled to
        your teacher account.
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        {!device.data?.enrolled && (
          <Button
            type="button"
            onClick={() => enroll.mutate({ token: token ?? "", deviceKey })}
            disabled={enroll.isPending}
            className="rounded-xl bg-[var(--school-primary)]"
          >
            {enroll.isPending ? "Enrolling phone…" : "Enroll this phone"}
          </Button>
        )}
        {device.data?.enrolled && (
          <span className="rounded-xl bg-emerald-100 px-3 py-2 text-xs font-bold text-emerald-800">
            Enrolled device verified
          </span>
        )}
        <Button
          type="button"
          onClick={() => submit("clock_in")}
          disabled={
            mark.isPending ||
            !device.data?.enrolled ||
            !geo.data?.latitude ||
            !geo.data?.longitude
          }
          className="rounded-xl bg-[var(--school-primary)]"
        >
          {mark.isPending ? "Verifying location…" : "Clock in from this phone"}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => submit("clock_out")}
          disabled={
            mark.isPending ||
            !device.data?.enrolled ||
            !geo.data?.latitude ||
            !geo.data?.longitude
          }
          className="rounded-xl"
        >
          Clock out
        </Button>
      </div>
      {message && (
        <p className="mt-3 text-sm font-semibold text-slate-700" role="status">
          {message}
        </p>
      )}
      {enroll.error && (
        <p className="mt-3 text-sm text-amber-800" role="alert">
          {enroll.error.message}
        </p>
      )}
    </section>
  );
}
function TeacherGeoRadiusPanel() {
  const { token } = usePortalSession();
  const geo = trpc.portal.teacherAttendanceGeoSettings.useQuery(
    { token: token ?? "" },
    { enabled: Boolean(token) }
  );
  const [radius, setRadius] = useState("150");
  const [clockInStart, setClockInStart] = useState("06:00");
  const [clockInEnd, setClockInEnd] = useState("10:00");
  const [closingTime, setClosingTime] = useState("15:00");
  const [timeZone, setTimeZone] = useState("Africa/Lagos");
  const save = trpc.portal.saveTeacherAttendanceWindow.useMutation({
    onSuccess: value => {
      setRadius(String(value.radiusMeters));
      setClockInStart(value.clockInStart);
      setClockInEnd(value.clockInEnd);
      setClosingTime(value.closingTime);
      setTimeZone(value.timeZone);
      void geo.refetch();
    },
  });
  useEffect(() => {
    if (geo.data) {
      setRadius(String(geo.data.radiusMeters));
      setClockInStart(geo.data.clockInStart);
      setClockInEnd(geo.data.clockInEnd);
      setClosingTime(geo.data.closingTime);
      setTimeZone(geo.data.timeZone);
    }
  }, [geo.data]);
  return (
    <section
      className="mb-6 rounded-2xl border border-amber-100 bg-amber-50/60 p-4"
      aria-labelledby="teacher-radius-title"
    >
      <h3
        id="teacher-radius-title"
        className="font-black text-[var(--school-primary)]"
      >
        Teacher attendance schedule
      </h3>
      <p className="mt-1 text-xs leading-5 text-slate-600">
        Set the geofence radius, morning clock-in window, and the closing time
        that unlocks teacher clock-out. Students remain QR-only.
      </p>
      <form
        className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-5"
        onSubmit={event => {
          event.preventDefault();
          if (token)
            save.mutate({
              token,
              radiusMeters: Number(radius),
              clockInStart,
              clockInEnd,
              closingTime,
              timeZone,
            });
        }}
      >
        <label className="text-xs font-bold text-slate-700">
          Radius (metres)
          <input
            required
            min="25"
            max="2000"
            type="number"
            value={radius}
            onChange={event => setRadius(event.target.value)}
            className="mt-1 block h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
            aria-label="Teacher attendance radius in metres"
          />
        </label>
        <label className="text-xs font-bold text-slate-700">
          Clock-in starts
          <input
            required
            type="time"
            value={clockInStart}
            onChange={event => setClockInStart(event.target.value)}
            className="mt-1 block h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
            aria-label="Teacher clock-in start time"
          />
        </label>
        <label className="text-xs font-bold text-slate-700">
          Clock-in ends
          <input
            required
            type="time"
            value={clockInEnd}
            onChange={event => setClockInEnd(event.target.value)}
            className="mt-1 block h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
            aria-label="Teacher clock-in end time"
          />
        </label>
        <label className="text-xs font-bold text-slate-700">
          Clock-out opens
          <input
            required
            type="time"
            value={closingTime}
            onChange={event => setClosingTime(event.target.value)}
            className="mt-1 block h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
            aria-label="Teacher closing time"
          />
        </label>
        <label className="text-xs font-bold text-slate-700">
          School timezone
          <input
            required
            value={timeZone}
            onChange={event => setTimeZone(event.target.value)}
            className="mt-1 block h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
            aria-label="School timezone"
          />
        </label>
        <Button
          type="submit"
          disabled={
            save.isPending || !geo.data?.latitude || !geo.data?.longitude
          }
          className="rounded-xl bg-[var(--school-primary)] sm:col-span-2 lg:col-span-5"
        >
          {save.isPending ? "Saving schedule…" : "Save teacher schedule"}
        </Button>
      </form>
      {(!geo.data?.latitude || !geo.data?.longitude) && (
        <p className="mt-3 text-sm text-amber-800" role="alert">
          Save the school latitude and longitude first.
        </p>
      )}
    </section>
  );
}
function OtherFeesPanel() {
  const { user, token } = usePortalSession();
  const fees = trpc.portal.listOtherFees.useQuery(
    {
      token: token ?? "",
      activeOnly: Boolean(
        user && !["super_admin", "admin"].includes(user.role)
      ),
    },
    { enabled: Boolean(token) }
  );
  const save = trpc.portal.saveOtherFee.useMutation({
    onSuccess: () => {
      setName("");
      setDescription("");
      setNotebookType("");
      setLeaves("");
      setPieces("1");
      setPrice("");
      void fees.refetch();
    },
  });
  const toggle = trpc.portal.updateOtherFeeStatus.useMutation({
    onSuccess: () => void fees.refetch(),
  });
  const [feeType, setFeeType] = useState<
    | "uniform"
    | "textbooks"
    | "notebooks"
    | "pta"
    | "friday_wear"
    | "cardigan"
    | "custom"
  >("uniform");
  const [name, setName] = useState("Uniform");
  const [notebookType, setNotebookType] = useState("");
  const [leaves, setLeaves] = useState("");
  const [pieces, setPieces] = useState("1");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const standardNames: Record<string, string> = {
    uniform: "Uniform",
    textbooks: "Textbooks",
    notebooks: "Notebooks",
    pta: "PTA payment",
    friday_wear: "Friday wear",
    cardigan: "Cardigan",
    custom: "",
  };
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!token) return;
    save.mutate({
      token,
      feeType,
      name: name || standardNames[feeType],
      notebookType: notebookType || undefined,
      leaves: leaves ? Number(leaves) : undefined,
      pieces: Number(pieces) || 1,
      unitPriceKobo: Math.round(Number(price || 0) * 100),
      description: description || undefined,
    });
  };
  return (
    <section
      className="mb-6 rounded-2xl border border-sky-100 bg-sky-50/55 p-4"
      aria-labelledby="other-fees-title"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3
            id="other-fees-title"
            className="font-black text-[var(--school-primary)]"
          >
            Other student fees
          </h3>
          <p className="mt-1 max-w-2xl text-xs leading-5 text-slate-600">
            Tick and price every applicable charge beyond tuition. Add notebook
            specifications such as Higher Education or 60 leaves, pieces, and
            unit price.
          </p>
        </div>
        <span className="rounded-full bg-white px-3 py-1 text-[10px] font-black uppercase tracking-wide text-sky-700">
          {fees.data?.filter(fee => fee.status === "active").length ?? 0} active
        </span>
      </div>
      {user && ["super_admin", "admin"].includes(user.role) && (
        <form
          className="mt-4 grid gap-3 rounded-2xl bg-white p-4 sm:grid-cols-2 lg:grid-cols-4"
          onSubmit={submit}
        >
          <label className="text-xs font-bold text-slate-700">
            Fee category
            <select
              value={feeType}
              onChange={event => {
                const value = event.target.value as typeof feeType;
                setFeeType(value);
                if (value !== "custom") setName(standardNames[value]);
              }}
              className="mt-1 block h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
              aria-label="Other fee category"
            >
              <option value="uniform">Uniform</option>
              <option value="textbooks">Textbooks</option>
              <option value="notebooks">Notebooks</option>
              <option value="pta">PTA payment</option>
              <option value="friday_wear">Friday wear</option>
              <option value="cardigan">Cardigan</option>
              <option value="custom">Custom fee</option>
            </select>
          </label>
          <label className="text-xs font-bold text-slate-700">
            Fee name
            <input
              required
              value={name}
              onChange={event => setName(event.target.value)}
              className="mt-1 block h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
              aria-label="Other fee name"
              placeholder="e.g. Laboratory levy"
            />
          </label>
          {feeType === "notebooks" && (
            <>
              <label className="text-xs font-bold text-slate-700">
                Notebook type
                <input
                  required
                  value={notebookType}
                  onChange={event => setNotebookType(event.target.value)}
                  className="mt-1 block h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
                  aria-label="Notebook type"
                  placeholder="Higher Education"
                />
              </label>
              <label className="text-xs font-bold text-slate-700">
                Leaves
                <input
                  required
                  type="number"
                  min="1"
                  value={leaves}
                  onChange={event => setLeaves(event.target.value)}
                  className="mt-1 block h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
                  aria-label="Notebook leaves"
                  placeholder="60"
                />
              </label>
            </>
          )}
          <label className="text-xs font-bold text-slate-700">
            Number of pieces
            <input
              required
              type="number"
              min="1"
              value={pieces}
              onChange={event => setPieces(event.target.value)}
              className="mt-1 block h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
              aria-label="Fee number of pieces"
            />
          </label>
          <label className="text-xs font-bold text-slate-700">
            Unit price (naira)
            <input
              required
              type="number"
              min="0"
              step="0.01"
              value={price}
              onChange={event => setPrice(event.target.value)}
              className="mt-1 block h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
              aria-label="Fee unit price in naira"
              placeholder="0.00"
            />
          </label>
          <label className="text-xs font-bold text-slate-700 lg:col-span-2">
            Description
            <input
              value={description}
              onChange={event => setDescription(event.target.value)}
              className="mt-1 block h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
              aria-label="Other fee description"
              placeholder="Optional details for parents"
            />
          </label>
          <Button
            type="submit"
            disabled={save.isPending}
            className="rounded-xl bg-[var(--school-primary)] lg:col-span-4"
          >
            {save.isPending ? "Saving fee…" : "Add applicable fee"}
          </Button>
          {save.error && (
            <p className="text-sm text-red-700 lg:col-span-4" role="alert">
              {save.error.message}
            </p>
          )}
        </form>
      )}
      {fees.isLoading ? (
        <Skeleton className="mt-4 h-20 rounded-2xl" />
      ) : fees.isError ? (
        <p
          className="mt-4 rounded-xl bg-white p-4 text-sm text-red-700"
          role="alert"
        >
          Other fees could not be loaded. {fees.error.message}
        </p>
      ) : fees.data?.length ? (
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {fees.data.map(fee => {
            const data =
              typeof fee.payload === "object" && fee.payload
                ? (fee.payload as {
                    feeType?: string;
                    notebookType?: string;
                    leaves?: number;
                    pieces?: number;
                    unitPriceKobo?: number;
                    description?: string;
                  })
                : {};
            return (
              <article
                key={fee.id}
                className="rounded-2xl border border-white bg-white p-4 shadow-sm"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h4 className="font-black text-slate-800">{fee.title}</h4>
                    <p className="mt-1 text-xs font-bold uppercase tracking-wide text-sky-700">
                      {fee.status === "active" ? "Payable" : "Disabled"} ·{" "}
                      {data.feeType?.replace("_", " ")}
                    </p>
                  </div>
                  {user && ["super_admin", "admin"].includes(user.role) && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        toggle.mutate({
                          token: token ?? "",
                          recordId: fee.id,
                          status:
                            fee.status === "active" ? "inactive" : "active",
                        })
                      }
                      disabled={toggle.isPending}
                    >
                      {fee.status === "active" ? "Disable" : "Enable"}
                    </Button>
                  )}
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2 text-xs text-slate-600">
                  <p>
                    <b className="text-slate-800">Price:</b> ₦
                    {(
                      (data.unitPriceKobo ?? fee.amountKobo ?? 0) / 100
                    ).toLocaleString()}
                  </p>
                  <p>
                    <b className="text-slate-800">Pieces:</b> {data.pieces ?? 1}
                  </p>
                  {data.notebookType && (
                    <p>
                      <b className="text-slate-800">Notebook:</b>{" "}
                      {data.notebookType} · {data.leaves} leaves
                    </p>
                  )}
                  {data.description && (
                    <p className="col-span-2">
                      <b className="text-slate-800">Details:</b>{" "}
                      {data.description}
                    </p>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <p className="mt-4 rounded-2xl bg-white p-4 text-sm text-slate-600">
          No other student fees have been configured.
        </p>
      )}
    </section>
  );
}
function ScholarshipPanel() {
  const { user, token } = usePortalSession();
  const scholarships = trpc.portal.listScholarships.useQuery(
    { token: token ?? "" },
    { enabled: Boolean(token) }
  );
  const students = trpc.portal.studentDirectory.useQuery(
    { token: token ?? "" },
    {
      enabled: Boolean(
        token && user && ["super_admin", "admin"].includes(user.role)
      ),
    }
  );
  const save = trpc.portal.createScholarship.useMutation({
    onSuccess: () => {
      setStudentId("");
      setScholarshipType("");
      setSponsorName("");
      setNotes("");
      void scholarships.refetch();
    },
  });
  const review = trpc.portal.updateScholarshipStatus.useMutation({
    onSuccess: () => void scholarships.refetch(),
  });
  const [studentId, setStudentId] = useState("");
  const [scholarshipType, setScholarshipType] = useState("Merit scholarship");
  const [sponsorType, setSponsorType] = useState<
    "school" | "external" | "family" | "other"
  >("school");
  const [sponsorName, setSponsorName] = useState("");
  const [coverage, setCoverage] = useState<string[]>(["tuition"]);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [tuitionAmount, setTuitionAmount] = useState("");
  const [amountCovered, setAmountCovered] = useState("");
  const [percentage, setPercentage] = useState("");
  const [notes, setNotes] = useState("");
  const toggleCoverage = (value: string) =>
    setCoverage(values =>
      values.includes(value)
        ? values.filter(item => item !== value)
        : [...values, value]
    );
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!token || !studentId || !startDate || !endDate) return;
    save.mutate({
      token,
      studentUserId: Number(studentId),
      scholarshipType,
      sponsorType,
      sponsorName: sponsorName || undefined,
      coverage: coverage as Array<
        | "tuition"
        | "uniform"
        | "textbooks"
        | "transport"
        | "boarding"
        | "meals"
        | "exams"
        | "other"
      >,
      startDate,
      endDate,
      tuitionAmountKobo: tuitionAmount
        ? Math.round(Number(tuitionAmount) * 100)
        : undefined,
      amountCoveredKobo: amountCovered
        ? Math.round(Number(amountCovered) * 100)
        : undefined,
      coveragePercentage: percentage ? Number(percentage) : undefined,
      notes: notes || undefined,
    });
  };
  const coverageOptions = [
    "tuition",
    "uniform",
    "textbooks",
    "transport",
    "boarding",
    "meals",
    "exams",
    "other",
  ];
  return (
    <section
      className="mb-6 rounded-2xl border border-violet-100 bg-violet-50/55 p-4"
      aria-labelledby="scholarship-title"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3
            id="scholarship-title"
            className="font-black text-[var(--school-primary)]"
          >
            Student scholarships
          </h3>
          <p className="mt-1 max-w-2xl text-xs leading-5 text-slate-600">
            Record who funds the award, exactly what it covers, the active
            duration, and the amount applied to tuition. New awards require
            administrator review.
          </p>
        </div>
        <span className="rounded-full bg-white px-3 py-1 text-[10px] font-black uppercase tracking-wide text-violet-700">
          {scholarships.data?.length ?? 0} records
        </span>
      </div>
      {user && ["super_admin", "admin"].includes(user.role) && (
        <form
          className="mt-4 grid gap-3 rounded-2xl bg-white p-4 sm:grid-cols-2 lg:grid-cols-4"
          onSubmit={submit}
        >
          <label className="text-xs font-bold text-slate-700 lg:col-span-2">
            Student
            <select
              required
              value={studentId}
              onChange={event => setStudentId(event.target.value)}
              className="mt-1 block h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
              aria-label="Scholarship student"
            >
              <option value="">Select a student</option>
              {students.data?.map(student => (
                <option key={student.id} value={student.id}>
                  {student.name} · {student.username}
                </option>
              ))}
            </select>
          </label>
          <label className="text-xs font-bold text-slate-700">
            Scholarship type
            <input
              required
              value={scholarshipType}
              onChange={event => setScholarshipType(event.target.value)}
              className="mt-1 block h-10 w-full rounded-xl border border-slate-200 px-3 text-sm"
              aria-label="Scholarship type"
              placeholder="Need-based, merit, sports"
            />
          </label>
          <label className="text-xs font-bold text-slate-700">
            Responsible sponsor
            <select
              value={sponsorType}
              onChange={event =>
                setSponsorType(event.target.value as typeof sponsorType)
              }
              className="mt-1 block h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
              aria-label="Scholarship sponsor type"
            >
              <option value="school">School</option>
              <option value="external">External organisation</option>
              <option value="family">Family</option>
              <option value="other">Other</option>
            </select>
          </label>
          <label className="text-xs font-bold text-slate-700 lg:col-span-2">
            Sponsor / organisation name
            <input
              value={sponsorName}
              onChange={event => setSponsorName(event.target.value)}
              className="mt-1 block h-10 w-full rounded-xl border border-slate-200 px-3 text-sm"
              aria-label="Scholarship sponsor name"
              placeholder={
                sponsorType === "external"
                  ? "Organisation responsible"
                  : "Optional sponsor name"
              }
            />
          </label>
          <fieldset className="lg:col-span-4">
            <legend className="text-xs font-bold text-slate-700">
              What does it cover?
            </legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {coverageOptions.map(option => (
                <label
                  key={option}
                  className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold capitalize"
                >
                  <input
                    type="checkbox"
                    checked={coverage.includes(option)}
                    onChange={() => toggleCoverage(option)}
                    aria-label={"Scholarship covers " + option}
                  />
                  {option}
                </label>
              ))}
            </div>
          </fieldset>
          <label className="text-xs font-bold text-slate-700">
            Starts
            <input
              required
              type="date"
              value={startDate}
              onChange={event => setStartDate(event.target.value)}
              className="mt-1 block h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
              aria-label="Scholarship start date"
            />
          </label>
          <label className="text-xs font-bold text-slate-700">
            Ends
            <input
              required
              type="date"
              value={endDate}
              onChange={event => setEndDate(event.target.value)}
              className="mt-1 block h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
              aria-label="Scholarship end date"
            />
          </label>
          <label className="text-xs font-bold text-slate-700">
            Tuition fee (naira)
            <input
              type="number"
              min="0"
              step="0.01"
              value={tuitionAmount}
              onChange={event => setTuitionAmount(event.target.value)}
              className="mt-1 block h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
              aria-label="Tuition amount in naira"
            />
          </label>
          <label className="text-xs font-bold text-slate-700">
            Amount covered (naira)
            <input
              type="number"
              min="0"
              step="0.01"
              value={amountCovered}
              onChange={event => setAmountCovered(event.target.value)}
              className="mt-1 block h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
              aria-label="Scholarship amount covered in naira"
            />
          </label>
          <label className="text-xs font-bold text-slate-700">
            Tuition coverage (%)
            <input
              type="number"
              min="0"
              max="100"
              value={percentage}
              onChange={event => setPercentage(event.target.value)}
              className="mt-1 block h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
              aria-label="Tuition coverage percentage"
            />
          </label>
          <label className="text-xs font-bold text-slate-700 lg:col-span-2">
            Notes
            <textarea
              value={notes}
              onChange={event => setNotes(event.target.value)}
              className="mt-1 block min-h-10 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
              aria-label="Scholarship notes"
              placeholder="Conditions, renewal notes, or supporting context"
            />
          </label>
          <Button
            type="submit"
            disabled={save.isPending || !coverage.length}
            className="rounded-xl bg-[var(--school-primary)] lg:col-span-4"
          >
            {save.isPending
              ? "Saving scholarship…"
              : "Save scholarship for review"}
          </Button>
          {save.error && (
            <p className="text-sm text-red-700 lg:col-span-4" role="alert">
              {save.error.message}
            </p>
          )}
        </form>
      )}
      {scholarships.isLoading ? (
        <Skeleton className="mt-4 h-24 rounded-2xl" />
      ) : scholarships.isError ? (
        <p
          className="mt-4 rounded-xl bg-white p-4 text-sm text-red-700"
          role="alert"
        >
          Scholarships could not be loaded. {scholarships.error.message}
        </p>
      ) : scholarships.data?.length ? (
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {scholarships.data.map(record => {
            const data =
              typeof record.payload === "object" && record.payload
                ? (record.payload as {
                    studentName?: string;
                    scholarshipType?: string;
                    sponsorType?: string;
                    sponsorName?: string;
                    coverage?: string[];
                    startDate?: string;
                    endDate?: string;
                    amountCoveredKobo?: number;
                    coveragePercentage?: number;
                  })
                : {};
            return (
              <article
                key={record.id}
                className="rounded-2xl border border-white bg-white p-4 shadow-sm"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h4 className="font-black text-slate-800">
                      {data.studentName ?? record.title}
                    </h4>
                    <p className="mt-1 text-xs font-bold uppercase tracking-wide text-violet-700">
                      {data.scholarshipType ?? "Scholarship"} · {record.status}
                    </p>
                  </div>
                  {user &&
                    ["super_admin", "admin"].includes(user.role) &&
                    record.status === "pending" && (
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          onClick={() =>
                            review.mutate({
                              token: token ?? "",
                              recordId: record.id,
                              status: "approved",
                            })
                          }
                          disabled={review.isPending}
                        >
                          Approve
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            review.mutate({
                              token: token ?? "",
                              recordId: record.id,
                              status: "rejected",
                              reviewNote:
                                "Needs additional scholarship information",
                            })
                          }
                          disabled={review.isPending}
                        >
                          Reject
                        </Button>
                      </div>
                    )}
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2 text-xs text-slate-600">
                  <p>
                    <b className="text-slate-800">Sponsor:</b>{" "}
                    {data.sponsorName || data.sponsorType || "—"}
                  </p>
                  <p>
                    <b className="text-slate-800">Covers:</b>{" "}
                    {data.coverage?.join(", ") || "—"}
                  </p>
                  <p>
                    <b className="text-slate-800">Duration:</b>{" "}
                    {data.startDate
                      ? new Date(data.startDate).toLocaleDateString()
                      : "—"}{" "}
                    –{" "}
                    {data.endDate
                      ? new Date(data.endDate).toLocaleDateString()
                      : "—"}
                  </p>
                  <p>
                    <b className="text-slate-800">Tuition:</b>{" "}
                    {data.amountCoveredKobo
                      ? "₦" +
                        (data.amountCoveredKobo / 100).toLocaleString() +
                        " covered"
                      : data.coveragePercentage
                        ? data.coveragePercentage + "% covered"
                        : "As configured"}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <p className="mt-4 rounded-2xl bg-white p-4 text-sm text-slate-600">
          No scholarship records are available for this account yet.
        </p>
      )}
    </section>
  );
}
function CurriculumPanel() {
  const { token, user } = usePortalSession();
  const isAdmin = user ? ["super_admin", "admin"].includes(user.role) : false;
  const subjects = trpc.portal.listRecords.useQuery(
    {
      token: token ?? "",
      module: "academics",
      recordType: "Subject",
      limit: 100,
    },
    { enabled: Boolean(token) }
  );
  const notes = trpc.portal.listRecords.useQuery(
    {
      token: token ?? "",
      module: "academics",
      recordType: "GeneratedLessonNote",
      limit: 100,
    },
    { enabled: Boolean(token) }
  );
  const curriculum = trpc.portal.curriculumItems.useQuery(
    { token: token ?? "" },
    { enabled: Boolean(token) }
  );
  const [subjectName, setSubjectName] = useState("");
  const [className, setClassName] = useState("");
  const [term, setTerm] = useState<"First Term" | "Second Term" | "Third Term">(
    "First Term"
  );
  const [week, setWeek] = useState("1");
  const [topic, setTopic] = useState("");
  const [objectives, setObjectives] = useState("");
  const [activities, setActivities] = useState("");
  const [resources, setResources] = useState("");
  const [assessment, setAssessment] = useState("");
  const [lessonNoteId, setLessonNoteId] = useState("");
  const save = trpc.portal.saveCurriculumItem.useMutation({
    onSuccess: () => {
      setTopic("");
      setObjectives("");
      setActivities("");
      setResources("");
      setAssessment("");
      void curriculum.refetch();
    },
  });
  const alignment = trpc.portal.checkLessonNoteAlignment.useQuery(
    { token: token ?? "", lessonNoteId: Number(lessonNoteId) },
    { enabled: Boolean(token && lessonNoteId) }
  );
  return (
    <section
      className="mb-6 border-b border-slate-100 bg-violet-50/45 p-6 sm:p-8"
      aria-labelledby="curriculum-title"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[.18em] text-violet-700">
            Academic operations
          </p>
          <h3
            id="curriculum-title"
            className="mt-2 text-2xl font-black text-[var(--school-primary)]"
          >
            Curriculum & Scheme of Work
          </h3>
          <p className="mt-1 max-w-3xl text-sm leading-6 text-slate-600">
            Create a term-by-term teaching plan for every registered subject and
            use it as an evidence-based check before lesson notes are approved.
          </p>
        </div>
        <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-violet-800">
          Admin-managed · school scoped
        </span>
      </div>
      {isAdmin && (
        <form
          className="mt-5 grid gap-3 rounded-2xl border border-violet-100 bg-white p-4"
          onSubmit={event => {
            event.preventDefault();
            if (token)
              save.mutate({
                token,
                subjectName,
                className,
                term,
                week: Number(week),
                topic,
                objectives,
                activities,
                resources,
                assessment,
              });
          }}
        >
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <label className="text-xs font-bold text-slate-600">
              Registered subject
              <input
                list="curriculum-subjects"
                required
                value={subjectName}
                onChange={event => setSubjectName(event.target.value)}
                className="mt-1.5 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
                placeholder="Select or type subject"
                aria-label="Curriculum subject"
              />
              <datalist id="curriculum-subjects">
                {subjects.data?.map(item => (
                  <option key={item.id} value={item.title} />
                ))}
              </datalist>
            </label>
            <label className="text-xs font-bold text-slate-600">
              Class
              <input
                required
                value={className}
                onChange={event => setClassName(event.target.value)}
                className="mt-1.5 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
                placeholder="JSS 1A"
                aria-label="Curriculum class"
              />
            </label>
            <label className="text-xs font-bold text-slate-600">
              Term
              <select
                value={term}
                onChange={event => setTerm(event.target.value as typeof term)}
                className="mt-1.5 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
                aria-label="Curriculum term"
              >
                {ACADEMIC_TERMS.map(option => (
                  <option key={option}>{option}</option>
                ))}
              </select>
            </label>
            <label className="text-xs font-bold text-slate-600">
              Week
              <input
                required
                type="number"
                min="1"
                max="52"
                value={week}
                onChange={event => setWeek(event.target.value)}
                className="mt-1.5 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
                aria-label="Curriculum week"
              />
            </label>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            <label className="text-xs font-bold text-slate-600">
              Topic
              <input
                required
                value={topic}
                onChange={event => setTopic(event.target.value)}
                className="mt-1.5 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
                placeholder="Topic or unit title"
                aria-label="Curriculum topic"
              />
            </label>
            <label className="text-xs font-bold text-slate-600">
              Learning objectives
              <textarea
                value={objectives}
                onChange={event => setObjectives(event.target.value)}
                className="mt-1.5 min-h-20 w-full rounded-xl border border-slate-200 bg-white p-3 text-sm"
                placeholder="What learners should understand or do"
                aria-label="Curriculum objectives"
              />
            </label>
            <label className="text-xs font-bold text-slate-600">
              Activities
              <textarea
                value={activities}
                onChange={event => setActivities(event.target.value)}
                className="mt-1.5 min-h-20 w-full rounded-xl border border-slate-200 bg-white p-3 text-sm"
                placeholder="Teaching and learner activities"
                aria-label="Curriculum activities"
              />
            </label>
            <label className="text-xs font-bold text-slate-600">
              Resources & assessment
              <textarea
                value={resources}
                onChange={event => setResources(event.target.value)}
                className="mt-1.5 min-h-20 w-full rounded-xl border border-slate-200 bg-white p-3 text-sm"
                placeholder="Resources and assessment guidance"
                aria-label="Curriculum resources"
              />
            </label>
          </div>
          <Button
            type="submit"
            disabled={save.isPending || !subjectName || !className || !topic}
            className="rounded-xl bg-[var(--school-primary)]"
          >
            {save.isPending ? "Saving scheme…" : "Save scheme entry"}
          </Button>
          {save.error && (
            <p className="text-sm font-bold text-red-700" role="alert">
              {save.error.message}
            </p>
          )}
        </form>
      )}
      <div className="mt-5 grid gap-4 lg:grid-cols-[1.2fr_.8fr]">
        <div className="rounded-2xl border border-violet-100 bg-white p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-black text-slate-800">Saved scheme entries</p>
            <span className="text-xs text-slate-500">
              {curriculum.data?.length ?? 0} entries
            </span>
          </div>
          {curriculum.isLoading ? (
            <Skeleton className="mt-3 h-20 rounded-xl" />
          ) : curriculum.data?.length ? (
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {curriculum.data.map(item => (
                <article key={item.id} className="rounded-xl bg-slate-50 p-3">
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-bold text-slate-800">{item.topic}</p>
                    <span className="rounded-full bg-violet-100 px-2 py-0.5 text-[10px] font-bold text-violet-800">
                      Week {item.week}
                    </span>
                  </div>
                  <p className="mt-1 text-xs font-semibold text-slate-500">
                    {item.subjectName} · {item.className} · {item.term}
                  </p>
                  {item.objectives && (
                    <p className="mt-2 line-clamp-2 text-xs leading-5 text-slate-600">
                      {item.objectives}
                    </p>
                  )}
                </article>
              ))}
            </div>
          ) : (
            <p className="mt-3 text-sm leading-6 text-slate-600">
              No scheme entries have been saved yet. Add the first weekly plan
              above.
            </p>
          )}
        </div>
        <div className="rounded-2xl border border-violet-100 bg-white p-4">
          <p className="font-black text-slate-800">
            Lesson-note alignment check
          </p>
          <p className="mt-1 text-xs leading-5 text-slate-500">
            Select a submitted lesson note to compare its subject, class, term,
            and topic against the saved scheme.
          </p>
          <select
            value={lessonNoteId}
            onChange={event => setLessonNoteId(event.target.value)}
            className="mt-3 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
            aria-label="Lesson note to check"
          >
            <option value="">Select lesson note…</option>
            {notes.data?.map(note => (
              <option key={note.id} value={note.id}>
                {note.title}
              </option>
            ))}
          </select>
          {alignment.isLoading && <Skeleton className="mt-3 h-16 rounded-xl" />}
          {alignment.data && (
            <div
              className={
                "mt-3 rounded-xl p-3 " +
                (alignment.data.aligned
                  ? "bg-emerald-50 text-emerald-900"
                  : "bg-amber-50 text-amber-900")
              }
              role="status"
            >
              <p className="font-bold">
                {alignment.data.aligned
                  ? "Aligned with scheme of work"
                  : "Alignment needs review"}
              </p>
              {alignment.data.warnings.map(warning => (
                <p key={warning} className="mt-1 text-xs leading-5">
                  {warning}
                </p>
              ))}
              {alignment.data.matchedTopic && (
                <p className="mt-1 text-xs">
                  Matched topic: {alignment.data.matchedTopic}
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function AssessmentManagementPanel() {
  const { user, token } = usePortalSession();
  const [recordType, setRecordType] = useState<
    | "Assignment"
    | "ContinuousAssessment"
    | "MidTermTest"
    | "Exam"
    | "ExamQuestion"
  >("Assignment");
  const [title, setTitle] = useState("");
  const [subjectName, setSubjectName] = useState("");
  const [className, setClassName] = useState("");
  const [dueAt, setDueAt] = useState("");
  const types = [
    "Assignment",
    "ContinuousAssessment",
    "MidTermTest",
    "Exam",
    "ExamQuestion",
  ] as const;
  const queries = types.map(type =>
    trpc.portal.listRecords.useQuery(
      { token: token ?? "", module: "results", recordType: type, limit: 20 },
      { enabled: Boolean(token) }
    )
  );
  const create = trpc.portal.createRecord.useMutation({
    onSuccess: () => {
      setTitle("");
      setSubjectName("");
      setClassName("");
      setDueAt("");
      void Promise.all(queries.map(query => query.refetch()));
    },
  });
  const records = queries
    .flatMap(query => query.data ?? [])
    .sort(
      (a, b) => Number(new Date(b.createdAt)) - Number(new Date(a.createdAt))
    );
  const canCreate =
    user && ["teacher", "admin", "super_admin"].includes(user.role);
  const isStudent = user?.role === "student";
  return (
    <section
      className="mb-6 border-b border-slate-100 bg-sky-50/45 p-6 sm:p-8"
      aria-labelledby="assessment-management-title"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[.18em] text-sky-700">
            Results & assessment
          </p>
          <h3
            id="assessment-management-title"
            className="mt-2 text-2xl font-black text-[var(--school-primary)]"
          >
            Assignment & Examination Management
          </h3>
          <p className="mt-1 max-w-3xl text-sm leading-6 text-slate-600">
            Create assignments and assessments, route teacher work through Admin
            vetting, and publish only approved material to learners.
          </p>
        </div>
        <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-sky-800">
          {isStudent ? "Published learner view" : "School-scoped workflow"}
        </span>
      </div>
      {canCreate && (
        <form
          className="mt-5 grid gap-3 rounded-2xl border border-sky-100 bg-white p-4"
          onSubmit={event => {
            event.preventDefault();
            if (token)
              create.mutate({
                token,
                module: "results",
                recordType,
                title,
                status: "draft",
                audience: "student",
                dueAt: dueAt ? new Date(dueAt).getTime() : undefined,
                payload: { subjectName, className, assessmentType: recordType },
              });
          }}
        >
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <label className="text-xs font-bold text-slate-600">
              Assessment type
              <select
                value={recordType}
                onChange={event =>
                  setRecordType(event.target.value as typeof recordType)
                }
                className="mt-1.5 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
                aria-label="Assessment type"
              >
                {types.map(type => (
                  <option key={type} value={type}>
                    {type === "ExamQuestion"
                      ? "Exam question"
                      : type === "ContinuousAssessment"
                        ? "Continuous assessment"
                        : type === "MidTermTest"
                          ? "Mid-term test"
                          : type}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-xs font-bold text-slate-600">
              Title
              <input
                required
                value={title}
                onChange={event => setTitle(event.target.value)}
                className="mt-1.5 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
                placeholder="e.g. Fractions practice"
                aria-label="Assessment title"
              />
            </label>
            <label className="text-xs font-bold text-slate-600">
              Subject
              <input
                required
                value={subjectName}
                onChange={event => setSubjectName(event.target.value)}
                className="mt-1.5 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
                placeholder="Mathematics"
                aria-label="Assessment subject"
              />
            </label>
            <label className="text-xs font-bold text-slate-600">
              Class
              <input
                required
                value={className}
                onChange={event => setClassName(event.target.value)}
                className="mt-1.5 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
                placeholder="Primary 5"
                aria-label="Assessment class"
              />
            </label>
          </div>
          <div className="flex flex-wrap items-end gap-3">
            <label className="text-xs font-bold text-slate-600">
              Due date/time
              <input
                type="datetime-local"
                value={dueAt}
                onChange={event => setDueAt(event.target.value)}
                className="mt-1.5 h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm"
                aria-label="Assessment due date"
              />
            </label>
            <Button
              type="submit"
              disabled={
                create.isPending || !title || !subjectName || !className
              }
              className="rounded-xl bg-[var(--school-primary)]"
            >
              {create.isPending ? "Saving assessment…" : "Save assessment"}
            </Button>
            {create.error && (
              <p className="text-sm font-bold text-red-700" role="alert">
                {create.error.message}
              </p>
            )}
          </div>
          <p className="text-xs leading-5 text-slate-500">
            Teacher-created publishable assessments enter Admin review
            automatically. Administrators can approve, correct, return, and
            publish from Approvals & review.
          </p>
        </form>
      )}
      <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {types.map((type, index) => (
          <article
            key={type}
            className="rounded-2xl border border-sky-100 bg-white p-4"
          >
            <p className="text-xs font-black uppercase tracking-wide text-slate-500">
              {type === "ExamQuestion"
                ? "Exam questions"
                : type === "ContinuousAssessment"
                  ? "Continuous assessment"
                  : type === "MidTermTest"
                    ? "Mid-term tests"
                    : type + "s"}
            </p>
            <p className="mt-2 text-3xl font-black text-[var(--school-primary)]">
              {queries[index].data?.length ?? 0}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {isStudent ? "published records" : "visible records"}
            </p>
          </article>
        ))}
      </div>
      <div className="mt-5 rounded-2xl border border-sky-100 bg-white p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-black text-slate-800">
            Recent assessment activity
          </p>
          <span className="text-xs text-slate-500">
            {records.length} records
          </span>
        </div>
        {queries.some(query => query.isLoading) ? (
          <Skeleton className="mt-3 h-20 rounded-xl" />
        ) : records.length ? (
          <div className="mt-3 grid gap-2 md:grid-cols-2">
            {records.slice(0, 10).map(record => (
              <article key={record.id} className="rounded-xl bg-slate-50 p-3">
                <div className="flex items-start justify-between gap-2">
                  <p className="font-bold text-slate-800">{record.title}</p>
                  <span className="rounded-full bg-sky-100 px-2 py-0.5 text-[10px] font-bold uppercase text-sky-800">
                    {record.status}
                  </span>
                </div>
                <p className="mt-1 text-xs font-semibold text-slate-500">
                  {record.recordType} ·{" "}
                  {typeof record.payload === "object" && record.payload
                    ? String(
                        (record.payload as { subjectName?: unknown })
                          .subjectName ?? "Subject not set"
                      )
                    : "Subject not set"}{" "}
                  ·{" "}
                  {typeof record.payload === "object" && record.payload
                    ? String(
                        (record.payload as { className?: unknown }).className ??
                          "Class not set"
                      )
                    : "Class not set"}
                </p>
              </article>
            ))}
          </div>
        ) : (
          <p className="mt-3 text-sm leading-6 text-slate-600">
            No assignments or examinations are available yet. Create the first
            assessment above or wait for an approved publication.
          </p>
        )}
      </div>
    </section>
  );
}

function RicherAssessmentAuthoringPanel() {
  const { user, token } = usePortalSession();
  const [title, setTitle] = useState("");
  const [type, setType] = useState<
    | "Assignment"
    | "ExamQuestion"
    | "ContinuousAssessment"
    | "MidTermTest"
    | "Exam"
    | "Project"
  >("Assignment");
  const [subject, setSubject] = useState("");
  const [className, setClassName] = useState("");
  const [instructions, setInstructions] = useState("");
  const [marks, setMarks] = useState("100");
  const [answerKey, setAnswerKey] = useState("");
  const [rubric, setRubric] = useState("");
  const [attachment, setAttachment] = useState<File | null>(null);
  const canCreate = Boolean(
    user && ["teacher", "admin", "super_admin"].includes(user.role)
  );
  const upload = trpc.portal.uploadPortalFile.useMutation();
  const create = trpc.portal.createRecord.useMutation({
    onSuccess: async record => {
      if (attachment && token) {
        const data = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result));
          reader.onerror = () => reject(reader.error);
          reader.readAsDataURL(attachment);
        });
        await upload.mutateAsync({
          token,
          recordId: record.id,
          fileName: attachment.name,
          mimeType: attachment.type || "application/octet-stream",
          dataBase64: data,
        });
      }
      setTitle("");
      setInstructions("");
      setAnswerKey("");
      setRubric("");
      setAttachment(null);
    },
  });
  if (!canCreate) return null;
  return (
    <section
      className="mt-4 rounded-2xl border border-sky-100 bg-white p-4"
      aria-labelledby="richer-assessment-title"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h4
            id="richer-assessment-title"
            className="font-black text-slate-800"
          >
            Richer assessment authoring
          </h4>
          <p className="mt-1 text-xs leading-5 text-slate-500">
            Add learner instructions, total marks, answer keys, marking rubrics,
            and an optional supporting attachment.
          </p>
        </div>
        <span className="rounded-full bg-sky-50 px-3 py-1 text-[10px] font-black uppercase tracking-wide text-sky-800">
          Admin vetting applies
        </span>
      </div>
      <form
        className="mt-4 grid gap-3"
        onSubmit={event => {
          event.preventDefault();
          if (token)
            create.mutate({
              token,
              module: "results",
              recordType: type,
              title,
              status: "draft",
              audience: "student",
              payload: {
                subjectName: subject,
                className,
                instructions,
                totalMarks: Number(marks),
                answerKey,
                rubric,
                attachmentPending: Boolean(attachment),
              },
            });
        }}
      >
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <label className="text-xs font-bold text-slate-600">
            Type
            <select
              value={type}
              onChange={event => setType(event.target.value as typeof type)}
              className="mt-1.5 h-10 w-full rounded-xl border border-slate-200 px-3 text-sm"
              aria-label="Rich assessment type"
            >
              <option value="Assignment">Assignment</option>
              <option value="ExamQuestion">Exam question</option>
              <option value="ContinuousAssessment">
                Continuous assessment
              </option>
              <option value="MidTermTest">Mid-term test</option>
              <option value="Exam">Exam</option>
              <option value="Project">Project</option>
            </select>
          </label>
          <label className="text-xs font-bold text-slate-600">
            Title
            <input
              required
              value={title}
              onChange={event => setTitle(event.target.value)}
              className="mt-1.5 h-10 w-full rounded-xl border border-slate-200 px-3 text-sm"
              aria-label="Rich assessment title"
            />
          </label>
          <label className="text-xs font-bold text-slate-600">
            Subject
            <input
              required
              value={subject}
              onChange={event => setSubject(event.target.value)}
              className="mt-1.5 h-10 w-full rounded-xl border border-slate-200 px-3 text-sm"
              aria-label="Rich assessment subject"
            />
          </label>
          <label className="text-xs font-bold text-slate-600">
            Class
            <input
              required
              value={className}
              onChange={event => setClassName(event.target.value)}
              className="mt-1.5 h-10 w-full rounded-xl border border-slate-200 px-3 text-sm"
              aria-label="Rich assessment class"
            />
          </label>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          <label className="text-xs font-bold text-slate-600">
            Instructions
            <textarea
              required
              value={instructions}
              onChange={event => setInstructions(event.target.value)}
              className="mt-1.5 min-h-24 w-full rounded-xl border border-slate-200 p-3 text-sm"
              placeholder="What learners should do and how to submit"
              aria-label="Assessment instructions"
            />
          </label>
          <label className="text-xs font-bold text-slate-600">
            Answer key
            <textarea
              value={answerKey}
              onChange={event => setAnswerKey(event.target.value)}
              className="mt-1.5 min-h-24 w-full rounded-xl border border-slate-200 p-3 text-sm"
              placeholder="Expected answers or marking points"
              aria-label="Assessment answer key"
            />
          </label>
          <label className="text-xs font-bold text-slate-600">
            Rubric
            <textarea
              value={rubric}
              onChange={event => setRubric(event.target.value)}
              className="mt-1.5 min-h-24 w-full rounded-xl border border-slate-200 p-3 text-sm"
              placeholder="Criteria and performance levels"
              aria-label="Assessment rubric"
            />
          </label>
          <label className="text-xs font-bold text-slate-600">
            Total marks
            <input
              required
              type="number"
              min="1"
              value={marks}
              onChange={event => setMarks(event.target.value)}
              className="mt-1.5 h-10 w-full rounded-xl border border-slate-200 px-3 text-sm"
              aria-label="Assessment total marks"
            />
            <span className="mt-2 block text-[11px] font-normal text-slate-500">
              Optional file:{" "}
              <input
                type="file"
                onChange={event =>
                  setAttachment(event.target.files?.[0] ?? null)
                }
                className="mt-1 block w-full text-xs"
                aria-label="Assessment attachment"
              />
            </span>
          </label>
        </div>
        <Button
          type="submit"
          disabled={create.isPending || upload.isPending}
          className="w-fit rounded-xl bg-[var(--school-primary)]"
        >
          {create.isPending || upload.isPending
            ? "Saving authoring package…"
            : "Save assessment package"}
        </Button>
        {create.error && (
          <p className="text-xs font-bold text-red-700" role="alert">
            {create.error.message}
          </p>
        )}
        {upload.error && (
          <p className="text-xs font-bold text-red-700" role="alert">
            Attachment upload failed: {upload.error.message}
          </p>
        )}
      </form>
    </section>
  );
}

function CbtQuestionAuthoringPanel() {
  const { token, user } = usePortalSession();
  const optionSettings = trpc.portal.getQuestionOptionSettings.useQuery(
    { token: token ?? "" },
    { enabled: Boolean(token) }
  );
  const optionCount = optionSettings.data?.optionCount ?? 4;
  const [subjectName, setSubjectName] = useState("");
  const [className, setClassName] = useState("");
  const [examId, setExamId] = useState("");
  const [question, setQuestion] = useState("");
  const [options, setOptions] = useState("");
  const [correctOption, setCorrectOption] = useState("");
  const [marks, setMarks] = useState("1");
  const [rows, setRows] = useState<
    Array<{
      question: string;
      options: string[];
      correctOption?: number;
      marks: number;
    }>
  >([]);
  const [fileName, setFileName] = useState("");
  const importQuestions = trpc.portal.importExamQuestions.useMutation({
    onSuccess: result => {
      setRows([]);
      setQuestion("");
      setFileName("");
      setActionNotice(
        `Imported ${result.imported} question(s) as ${result.status}; Admin publication is required before students can access them.`
      );
    },
  });
  const [actionNotice, setActionNotice] = useState("");
  if (!user || !["teacher", "admin", "super_admin"].includes(user.role))
    return null;
  const addManual = () => {
    const parsedMarks = Number(marks);
    const parsedCorrect =
      correctOption.trim() === "" ? undefined : Number(correctOption) - 1;
    if (
      !question.trim() ||
      !Number.isInteger(parsedMarks) ||
      parsedMarks < 1 ||
      options
        .split("|")
        .map(value => value.trim())
        .filter(Boolean).length !== optionCount ||
      (parsedCorrect !== undefined &&
        (!Number.isInteger(parsedCorrect) || parsedCorrect < 0))
    ) {
      setActionNotice(
        `Each question must have exactly ${optionCount} answer options.`
      );
      return;
    }
    setRows(current => [
      ...current,
      {
        question: question.trim(),
        options: options
          .split("|")
          .map(value => value.trim())
          .filter(Boolean),
        correctOption: parsedCorrect,
        marks: parsedMarks,
      },
    ]);
    setQuestion("");
    setOptions("");
    setCorrectOption("");
  };
  const parseFile = async (file: File) => {
    setFileName(file.name);
    const workbook = XLSX.read(await file.arrayBuffer(), { type: "array" });
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    const raw = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
      defval: "",
    });
    setRows(
      raw
        .map(item => {
          const normalized = Object.fromEntries(
            Object.entries(item).map(([key, value]) => [
              key.trim().toLowerCase().replace(/\\s+/g, "_"),
              value,
            ])
          );
          const optionValues = String(normalized.options ?? "")
            .split("|")
            .map(value => value.trim())
            .filter(Boolean);
          const parsedCorrect = Number(
            normalized.correctoption ?? normalized.correct_option ?? ""
          );
          return {
            question: String(normalized.question ?? "").trim(),
            options: optionValues,
            correctOption:
              Number.isInteger(parsedCorrect) && parsedCorrect > 0
                ? parsedCorrect - 1
                : undefined,
            marks: Number(normalized.marks ?? 1),
          };
        })
        .filter(row => row.question)
    );
  };
  const downloadTemplate = (format: "csv" | "xlsx") => {
    const sample = [
      {
        question: "Type question text here",
        options: Array.from(
          { length: optionCount },
          (_, index) => `Option ${String.fromCharCode(65 + index)}`
        ).join(" | "),
        correctOption: 1,
        marks: 1,
      },
    ];
    if (format === "csv") {
      const csv = `question,options,correctOption,marks\nType question text here,"${Array.from({ length: optionCount }, (_, index) => `Option ${String.fromCharCode(65 + index)}`).join(" | ")}",1,1\n`;
      const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = "cbt-question-template.csv";
      anchor.click();
      URL.revokeObjectURL(url);
    } else {
      const worksheet = XLSX.utils.json_to_sheet(sample);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Questions");
      XLSX.writeFile(workbook, "cbt-question-template.xlsx");
    }
  };
  return (
    <section
      className="mt-4 rounded-2xl border border-amber-100 bg-amber-50/55 p-4"
      aria-labelledby="cbt-question-authoring-title"
    >
      <div>
        <h4
          id="cbt-question-authoring-title"
          className="font-black text-slate-800"
        >
          CBT question authoring
        </h4>
        <p className="mt-1 text-xs leading-5 text-slate-600">
          Type a question or upload CSV/XLSX rows. Use columns question, options
          (pipe-separated), correctOption (1-based), and marks. This school
          requires exactly {optionCount} answer options per question. Teacher
          submissions remain pending for Admin vetting.
        </p>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <input
          value={subjectName}
          onChange={event => setSubjectName(event.target.value)}
          className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm"
          placeholder="Subject"
          aria-label="CBT question subject"
        />
        <input
          value={className}
          onChange={event => setClassName(event.target.value)}
          className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm"
          placeholder="Class"
          aria-label="CBT question class"
        />
        <input
          value={examId}
          onChange={event => setExamId(event.target.value)}
          type="number"
          min="1"
          className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm"
          placeholder="Optional exam ID"
          aria-label="CBT question examination ID"
        />
      </div>
      <div className="mt-3 grid gap-3 md:grid-cols-[2fr_1fr_1fr_1fr_auto]">
        <input
          value={question}
          onChange={event => setQuestion(event.target.value)}
          className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm"
          placeholder="Type question text"
          aria-label="CBT question text"
        />
        <input
          value={options}
          onChange={event => setOptions(event.target.value)}
          className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm"
          placeholder={`Option A | Option B | … (${optionCount} total)`}
          aria-label="CBT question options"
        />
        <input
          value={correctOption}
          onChange={event => setCorrectOption(event.target.value)}
          type="number"
          min="1"
          className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm"
          placeholder="Correct #"
          aria-label="CBT correct option"
        />
        <input
          value={marks}
          onChange={event => setMarks(event.target.value)}
          type="number"
          min="1"
          className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm"
          placeholder="Marks"
          aria-label="CBT question marks"
        />
        <Button type="button" onClick={addManual}>
          Add question
        </Button>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="text-xs font-bold text-slate-600">Template:</span>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => downloadTemplate("csv")}
        >
          CSV
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => downloadTemplate("xlsx")}
        >
          XLSX
        </Button>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <input
          type="file"
          accept=".csv,.xlsx,.xls"
          onChange={event => {
            const file = event.target.files?.[0];
            if (file) void parseFile(file);
          }}
          aria-label="Upload CBT questions CSV or XLSX"
          className="text-xs"
        />
        {fileName && (
          <span className="text-xs font-bold text-slate-600">
            {fileName} · {rows.length} rows
          </span>
        )}
      </div>
      {rows.length > 0 && (
        <div className="mt-3 rounded-xl bg-white p-3 text-xs">
          <p className="font-black text-slate-800">
            Ready to import {rows.length} question(s)
          </p>
          <div className="mt-2 max-h-32 space-y-1 overflow-auto">
            {rows.slice(0, 5).map((row, index) => (
              <p key={`${row.question}-${index}`} className="text-slate-600">
                {index + 1}. {row.question} · {row.marks} mark(s)
              </p>
            ))}
          </div>
        </div>
      )}
      <Button
        type="button"
        className="mt-3 rounded-xl"
        disabled={
          !token ||
          !subjectName ||
          !className ||
          !rows.length ||
          importQuestions.isPending
        }
        onClick={() =>
          token &&
          importQuestions.mutate({
            token,
            subjectName,
            className,
            examId: examId ? Number(examId) : undefined,
            rows,
          })
        }
      >
        {importQuestions.isPending
          ? "Importing questions…"
          : "Submit questions for Admin vetting"}
      </Button>
      {actionNotice && (
        <p className="mt-2 text-xs font-bold text-emerald-700" role="status">
          {actionNotice}
        </p>
      )}
      {importQuestions.error && (
        <p className="mt-2 text-xs font-bold text-red-700" role="alert">
          {importQuestions.error.message}
        </p>
      )}
    </section>
  );
}
function ClassBroadsheetPanel() {
  const { token, user } = usePortalSession();
  const [className, setClassName] = useState("");
  const [term, setTerm] = useState<"First Term" | "Second Term" | "Third Term">(
    "First Term"
  );
  const [academicYear, setAcademicYear] = useState("");
  const [rows, setRows] = useState<
    Array<{
      admission_no: string;
      subjectName: string;
      ca1?: number;
      ca2?: number;
      exam?: number;
      project?: number;
    }>
  >([]);
  const [fileName, setFileName] = useState("");
  const [showPreview, setShowPreview] = useState(false);
  const preview = trpc.portal.previewClassBroadsheet.useQuery(
    { token: token ?? "", className, term, academicYear, rows },
    {
      enabled: Boolean(
        token &&
          user?.role === "teacher" &&
          className &&
          academicYear &&
          rows.length
      ),
    }
  );
  const apply = trpc.portal.applyClassBroadsheet.useMutation({
    onSuccess: () => {
      setRows([]);
      setFileName("");
    },
  });
  if (user?.role !== "teacher") return null;
  const parseFile = async (file: File) => {
    setFileName(file.name);
    const workbook = XLSX.read(await file.arrayBuffer(), { type: "array" });
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    const raw = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
      defval: "",
    });
    const number = (value: unknown) => {
      const parsed = Number(value);
      return String(value).trim() === "" || !Number.isFinite(parsed)
        ? undefined
        : parsed;
    };
    setRows(
      raw
        .map(item => {
          const normalized = Object.fromEntries(
            Object.entries(item).map(([key, value]) => [
              key.trim().toLowerCase().replace(/\\s+/g, "_"),
              value,
            ])
          );
          return {
            admission_no: String(
              normalized.admission_no ?? normalized.admissionno ?? ""
            ).trim(),
            subjectName: String(
              normalized.subjectname ?? normalized.subject ?? ""
            ).trim(),
            ca1: number(normalized.ca1),
            ca2: number(normalized.ca2),
            exam: number(normalized.exam),
            project: number(normalized.project),
          };
        })
        .filter(row => row.admission_no && row.subjectName)
    );
  };
  const downloadTemplate = (format: "csv" | "xlsx") => {
    const sample = [
      {
        admission_no: "STU-0001",
        subjectName: "Mathematics",
        ca1: 20,
        ca2: 20,
        exam: 60,
        project: 0,
      },
    ];
    if (format === "csv") {
      const csv = XLSX.utils.sheet_to_csv(XLSX.utils.json_to_sheet(sample));
      const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = "class-broadsheet-template.csv";
      anchor.click();
      URL.revokeObjectURL(url);
    } else {
      const sheet = XLSX.utils.json_to_sheet(sample);
      const book = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(book, sheet, "Broadsheet");
      XLSX.writeFile(book, "class-broadsheet-template.xlsx");
    }
  };
  return (
    <section
      className="mt-4 rounded-2xl border border-emerald-100 bg-emerald-50/60 p-4"
      aria-labelledby="broadsheet-title"
    >
      <div>
        <h4 id="broadsheet-title" className="font-black text-slate-800">
          Class broadsheet upload
        </h4>
        <p className="mt-1 text-xs leading-5 text-slate-600">
          Upload CSV or XLSX rows keyed by each student’s admission_no. The
          upload is checked against your assigned class and saved as pending
          report-card data.
        </p>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <input
          value={className}
          onChange={event => setClassName(event.target.value)}
          className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm"
          placeholder="Class, e.g. Primary 5"
          aria-label="Broadsheet class"
        />
        <select
          value={term}
          onChange={event => setTerm(event.target.value as typeof term)}
          className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm"
          aria-label="Broadsheet term"
        >
          <option>First Term</option>
          <option>Second Term</option>
          <option>Third Term</option>
        </select>
        <input
          value={academicYear}
          onChange={event => setAcademicYear(event.target.value)}
          className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm"
          placeholder="Academic year, e.g. 2026/2027"
          aria-label="Broadsheet academic year"
        />
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="text-xs font-bold text-slate-600">Template:</span>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => downloadTemplate("csv")}
        >
          CSV
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => downloadTemplate("xlsx")}
        >
          XLSX
        </Button>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <input
          type="file"
          accept=".csv,.xlsx,.xls"
          onChange={event => {
            const file = event.target.files?.[0];
            if (file) void parseFile(file);
          }}
          aria-label="Upload broadsheet CSV or XLSX"
          className="block max-w-full text-xs"
        />
        {fileName && (
          <span className="text-xs font-bold text-slate-600">
            {fileName} · {rows.length} rows
          </span>
        )}
      </div>
      {preview.isFetching && (
        <p className="mt-3 text-xs font-bold text-sky-700" role="status">
          Validating admission_no matches…
        </p>
      )}
      {preview.error && (
        <p className="mt-3 text-xs font-bold text-red-700" role="alert">
          {preview.error.message}
        </p>
      )}
      {preview.data && (
        <>
          <div className="mt-3 rounded-xl bg-white p-3 text-xs">
            <p className="font-black text-slate-800">
              Preview ready: {preview.data.validRows} valid ·{" "}
              {preview.data.errorRows} errors · {preview.data.totalRows} total
            </p>
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="mt-2"
              onClick={() => setShowPreview(true)}
            >
              Review uploaded grades
            </Button>
          </div>
          {showPreview && (
            <div
              className="fixed inset-0 z-50 grid place-items-center bg-slate-950/50 p-4"
              role="dialog"
              aria-modal="true"
              aria-labelledby="broadsheet-preview-title"
            >
              <div className="max-h-[85vh] w-full max-w-4xl overflow-auto rounded-2xl bg-white p-5 shadow-2xl">
                <div className="flex items-center justify-between gap-3">
                  <h5
                    id="broadsheet-preview-title"
                    className="text-lg font-black text-slate-800"
                  >
                    Verify broadsheet before applying
                  </h5>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setShowPreview(false)}
                  >
                    Close
                  </Button>
                </div>
                <p className="mt-1 text-xs text-slate-600">
                  Check admission numbers and grades. Nothing is written to
                  report cards until you confirm below.
                </p>
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b">
                        <th className="p-2">Admission no.</th>
                        <th className="p-2">Subject</th>
                        <th className="p-2">CA1</th>
                        <th className="p-2">CA2</th>
                        <th className="p-2">Exam</th>
                        <th className="p-2">Project</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((row, index) => (
                        <tr
                          key={`${row.admission_no}-${row.subjectName}-${index}`}
                          className="border-b"
                        >
                          <td className="p-2 font-mono">{row.admission_no}</td>
                          <td className="p-2">{row.subjectName}</td>
                          <td className="p-2">{row.ca1 ?? "—"}</td>
                          <td className="p-2">{row.ca2 ?? "—"}</td>
                          <td className="p-2">{row.exam ?? "—"}</td>
                          <td className="p-2">{row.project ?? "—"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="mt-4 flex flex-wrap justify-end gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowPreview(false)}
                  >
                    Continue editing
                  </Button>
                  <Button
                    type="button"
                    disabled={preview.data.errorRows > 0 || apply.isPending}
                    onClick={() => {
                      setShowPreview(false);
                      if (token)
                        apply.mutate({
                          token,
                          className,
                          term,
                          academicYear,
                          rows,
                        });
                    }}
                  >
                    {apply.isPending
                      ? "Applying…"
                      : "Confirm and populate report cards"}
                  </Button>
                </div>
              </div>
            </div>
          )}
        </>
      )}
      <Button
        className="mt-3 rounded-xl"
        disabled={
          !preview.data || preview.data.errorRows > 0 || apply.isPending
        }
        onClick={() =>
          token && apply.mutate({ token, className, term, academicYear, rows })
        }
      >
        {apply.isPending
          ? "Applying broadsheet…"
          : "Confirm and populate report cards"}
      </Button>
      {apply.data && (
        <p className="mt-2 text-xs font-bold text-emerald-700" role="status">
          Saved {apply.data.saved} report-card record(s) as pending for
          administrator review.
        </p>
      )}
    </section>
  );
}
function ClassTeacherReportCardPanel() {
  const { token, user } = usePortalSession();
  const [term, setTerm] = useState("");
  const [academicYear, setAcademicYear] = useState("");
  const cards = trpc.portal.listClassTeacherReportCards.useQuery(
    {
      token: token ?? "",
      term: term
        ? (term as "First Term" | "Second Term" | "Third Term")
        : undefined,
      academicYear: academicYear || undefined,
    },
    { enabled: Boolean(token && user?.role === "teacher") }
  );
  if (user?.role !== "teacher") return null;
  return (
    <section
      className="mt-4 rounded-2xl border border-violet-100 bg-violet-50/55 p-4"
      aria-labelledby="teacher-report-cards-title"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h4
            id="teacher-report-cards-title"
            className="font-black text-slate-800"
          >
            Class report cards
          </h4>
          <p className="mt-1 text-xs leading-5 text-slate-600">
            View report-card entries for students in your assigned class.
            Administrator approval and publication status remain visible.
          </p>
        </div>
        <span className="rounded-full bg-white px-3 py-1 text-xs font-black text-violet-800">
          {cards.data?.length ?? 0} entries
        </span>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <select
          value={term}
          onChange={event => setTerm(event.target.value)}
          className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm"
          aria-label="Report card term filter"
        >
          <option value="">All terms</option>
          <option>First Term</option>
          <option>Second Term</option>
          <option>Third Term</option>
        </select>
        <input
          value={academicYear}
          onChange={event => setAcademicYear(event.target.value)}
          className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm"
          placeholder="Academic year, e.g. 2026/2027"
          aria-label="Report card academic year filter"
        />
      </div>
      {cards.isLoading ? (
        <div className="mt-4 space-y-2">
          <Skeleton className="h-12 rounded-xl" />
          <Skeleton className="h-12 rounded-xl" />
          <Skeleton className="h-12 rounded-xl" />
        </div>
      ) : cards.error ? (
        <p
          className="mt-4 rounded-xl bg-white p-3 text-sm text-red-700"
          role="alert"
        >
          Report cards could not be loaded. {cards.error.message}
        </p>
      ) : cards.data?.length ? (
        <div className="mt-4 overflow-x-auto rounded-xl bg-white">
          <table className="min-w-full text-left text-xs">
            <thead className="border-b border-slate-100 text-[10px] uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-3 py-3">Student</th>
                <th className="px-3 py-3">Admission no</th>
                <th className="px-3 py-3">Subject</th>
                <th className="px-3 py-3">Term</th>
                <th className="px-3 py-3">Scores</th>
                <th className="px-3 py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {cards.data.map(card => (
                <tr
                  key={card.id}
                  className="border-b border-slate-50 last:border-0"
                >
                  <td className="px-3 py-3 font-bold text-slate-800">
                    {card.studentName}
                  </td>
                  <td className="px-3 py-3 font-mono text-slate-600">
                    {card.admission_no || "—"}
                  </td>
                  <td className="px-3 py-3 text-slate-600">
                    {card.subjectName || "—"}
                  </td>
                  <td className="px-3 py-3 text-slate-600">
                    {card.term || "—"} · {card.academicYear || "—"}
                  </td>
                  <td className="px-3 py-3 text-slate-600">
                    CA1 {card.components.ca1} · CA2 {card.components.ca2} · Exam{" "}
                    {card.components.exam} · Project {card.components.project}
                  </td>
                  <td className="px-3 py-3">
                    <span className="rounded-full bg-amber-50 px-2 py-1 font-bold text-amber-800">
                      {card.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="mt-4 rounded-xl bg-white p-4 text-sm text-slate-600">
          No report cards are available for your assigned class yet.
        </p>
      )}
    </section>
  );
}
function renderAttemptDiff(text: string, otherText: string) { const otherTokens = new Set(otherText.split(/\s+/).filter(Boolean).map(token => token.toLowerCase())); return text.split(/(\s+)/).map((token, index) => token.trim() ? <mark key={`${token}-${index}`} className={otherTokens.has(token.toLowerCase()) ? "bg-transparent" : "rounded bg-amber-200 px-0.5 text-amber-950"}>{token}</mark> : <span key={`${token}-${index}`}>{token}</span>); }
function AssessmentOperationsPanel() {
  const { user, token } = usePortalSession();
  const [assignmentId, setAssignmentId] = useState("");
  const [studentName, setStudentName] = useState("");
  const [submissionContent, setSubmissionContent] = useState("");
  const [submissionId, setSubmissionId] = useState("");
  const [reviewAssignmentId, setReviewAssignmentId] = useState("");
  const [reviewStudentName, setReviewStudentName] = useState("");
  const [reviewAssignmentFilter, setReviewAssignmentFilter] = useState("all");
  const [reviewClassFilter, setReviewClassFilter] = useState("all");
  const [reviewLearnerFilter, setReviewLearnerFilter] = useState("");
  const [reviewDirectorySearch, setReviewDirectorySearch] = useState("");
  const [reviewStatusFilter, setReviewStatusFilter] = useState("all");
  const [reviewFromDate, setReviewFromDate] = useState("");
  const [reviewToDate, setReviewToDate] = useState("");
  const [comparisonAttemptId, setComparisonAttemptId] = useState("");
  const [reviewExportNotice, setReviewExportNotice] = useState("");
  const [reviewPage, setReviewPage] = useState(1);
  const [reviewExportColumns, setReviewExportColumns] = useState(["Assignment", "Class", "Learner", "Status", "Submitted", "Marks", "Feedback", "Response"]);
  const [marks, setMarks] = useState("");
  const [feedback, setFeedback] = useState("");
  const [examTitle, setExamTitle] = useState("");
  const [examSubject, setExamSubject] = useState("");
  const [examClass, setExamClass] = useState("");
  const [examDate, setExamDate] = useState("");
  const [examDuration, setExamDuration] = useState("120");
  const [examVenue, setExamVenue] = useState("");
  const [examMarks, setExamMarks] = useState("100");
  const [examId, setExamId] = useState("");
  const [seatRows, setSeatRows] = useState("");
  const [teacherId, setTeacherId] = useState("");
  const [duty, setDuty] = useState("");
  const assignments = trpc.portal.listRecords.useQuery(
    {
      token: token ?? "",
      module: "results",
      recordType: "Assignment",
      limit: 50,
    },
    { enabled: Boolean(token) }
  );
  const submissions = trpc.portal.listRecords.useQuery(
    {
      token: token ?? "",
      module: "results",
      recordType: "AssignmentSubmission",
      limit: 50,
    },
    {
      enabled: Boolean(
        token && user && ["teacher", "admin", "super_admin"].includes(user.role)
      ),
    }
  );
  const reviewDirectory = trpc.portal.searchAssignmentReviewDirectory.useQuery({ token: token ?? "", query: reviewDirectorySearch || undefined, limit: 50 }, { enabled: Boolean(token && user && ["teacher", "admin", "super_admin"].includes(user.role)) });
  const reviewBranding = trpc.portal.getSchoolBranding.useQuery({ token: token ?? "" }, { enabled: Boolean(token && user && ["teacher", "admin", "super_admin"].includes(user.role)) });
  const submissionHistory = trpc.portal.listAssignmentSubmissionHistory.useQuery(
    {
      token: token ?? "",
      assignmentId: reviewAssignmentFilter !== "all" ? Number(reviewAssignmentFilter) : undefined,
      className: reviewClassFilter !== "all" ? reviewClassFilter : undefined,
      studentUserId: reviewLearnerFilter ? Number(reviewLearnerFilter) : undefined,
      status: reviewStatusFilter !== "all" ? reviewStatusFilter : undefined,
      fromDate: reviewFromDate || undefined,
      toDate: reviewToDate || undefined,
      page: reviewPage,
      pageSize: 25,
    },
    {
      enabled: Boolean(token && user && ["teacher", "admin", "super_admin"].includes(user.role)),
    }
  );
  const reviewItems = submissionHistory.data?.items ?? [];
  const selectedAttempt = reviewItems.find(attempt => String(attempt.id) === comparisonAttemptId) ?? reviewItems.find(attempt => String(attempt.id) === submissionId);
  const selectedAttemptIndex = selectedAttempt ? reviewItems.findIndex(attempt => attempt.id === selectedAttempt.id) : -1;
  const previousAttempt = selectedAttemptIndex > 0 ? reviewItems[selectedAttemptIndex - 1] : undefined;
  const schedules = trpc.portal.listRecords.useQuery(
    {
      token: token ?? "",
      module: "results",
      recordType: "ExamSchedule",
      limit: 50,
    },
    { enabled: Boolean(token) }
  );
  const teachers = trpc.portal.listRecords.useQuery(
    { token: token ?? "", module: "people", recordType: "Teacher", limit: 100 },
    {
      enabled: Boolean(
        token && user && ["admin", "super_admin"].includes(user.role)
      ),
    }
  );
  const submit = trpc.portal.createAssignmentSubmission.useMutation({
    onSuccess: () => {
      setSubmissionContent("");
      void submissions.refetch();
    },
  });
  const grade = trpc.portal.gradeAssignmentSubmission.useMutation({
    onSuccess: () => {
      setMarks("");
      setFeedback("");
      void submissions.refetch();
    },
  });
  const schedule = trpc.portal.createExamSchedule.useMutation({
    onSuccess: result => {
      setExamId(String(result.id));
      void schedules.refetch();
    },
  });
  const seating = trpc.portal.saveExamSeatingPlan.useMutation();
  const invigilate = trpc.portal.assignExamInvigilator.useMutation();
  const report = trpc.portal.exportExamReport.useQuery(
    { token: token ?? "", examId: Number(examId) },
    { enabled: false }
  );
  const canManage = Boolean(
    user && ["admin", "super_admin"].includes(user.role)
  );
  const canTeach = Boolean(
    user && ["teacher", "admin", "super_admin"].includes(user.role)
  );
  const registeredClassOptions = reviewDirectory.data?.classes ?? [];
  const registeredLearnerOptions = reviewDirectory.data?.learners ?? [];
  const reviewSummary = trpc.portal.getAssignmentReviewSummary.useQuery({ token: token ?? "", assignmentId: reviewAssignmentFilter !== "all" ? Number(reviewAssignmentFilter) : undefined, className: reviewClassFilter !== "all" ? reviewClassFilter : undefined, studentUserId: reviewLearnerFilter ? Number(reviewLearnerFilter) : undefined, status: reviewStatusFilter !== "all" ? reviewStatusFilter : undefined, fromDate: reviewFromDate || undefined, toDate: reviewToDate || undefined }, { enabled: Boolean(token && user && ["teacher", "admin", "super_admin"].includes(user.role)) });
  const reviewSubmissions = reviewItems;
  const reviewExportRows = reviewSubmissions.map(item => { const payload = item.payload && typeof item.payload === "object" ? item.payload as Record<string, unknown> : {}; return { Assignment: String(payload.assignmentTitle ?? payload.assignmentId ?? ""), Class: String(payload.className ?? ""), Learner: String(payload.studentName ?? item.title), Status: item.status, Submitted: new Date(item.createdAt).toLocaleString(), Marks: String(payload.marksObtained ?? ""), Feedback: String(payload.feedback ?? ""), Response: String(payload.content ?? "") }; });
  const reviewGradingRows = reviewSubmissions.filter(item => { const payload = item.payload && typeof item.payload === "object" ? item.payload as Record<string, unknown> : {}; return payload.marksObtained !== null && payload.marksObtained !== undefined && payload.marksObtained !== ""; }).map(item => { const payload = item.payload as Record<string, unknown>; return { Assignment: String(payload.assignmentTitle ?? payload.assignmentId ?? ""), Class: String(payload.className ?? ""), Learner: String(payload.studentName ?? item.title), Status: item.status, Submitted: new Date(item.createdAt).toLocaleString(), Marks: String(payload.marksObtained ?? ""), Percentage: String(payload.percentage ?? ""), Feedback: String(payload.feedback ?? "") }; });
  const exportReviewXlsx = () => { if (downloadBrandedXlsx(reviewExportRows, "assignment-submission-history.xlsx", { title: "Assignment Submission History", schoolName: reviewBranding.data?.name ?? "School Portal", primaryColor: reviewBranding.data?.primaryColor ?? "#0F766E", logoUrl: reviewBranding.data?.logoUrl, columns: reviewExportColumns })) setReviewExportNotice("Submission history XLSX exported with selected columns."); };
  const exportGradingXlsx = () => { const columns = reviewExportColumns.filter(column => column !== "Response"); if (downloadBrandedXlsx(reviewGradingRows, "assignment-grading-outcomes.xlsx", { title: "Assignment Grading Outcomes", schoolName: reviewBranding.data?.name ?? "School Portal", primaryColor: reviewBranding.data?.primaryColor ?? "#0F766E", logoUrl: reviewBranding.data?.logoUrl, columns })) setReviewExportNotice("Grading outcomes XLSX exported with selected columns."); };
  const downloadReport = async () => {
    const result = await report.refetch();
    if (!result.data) return;
    const blob = new Blob([result.data.csv], {
      type: "text/csv;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = result.data.fileName;
    anchor.click();
    URL.revokeObjectURL(url);
    const baseName = result.data.fileName.replace(/\.csv$/i, "");
    downloadXlsxFromCsv(result.data.csv, `${baseName}.xlsx`);
    const rows = result.data.csv
      .trim()
      .split("\\n")
      .slice(1)
      .map(line => {
        const values = line.split(",");
        return {
          Student: values[0] ?? "",
          Status: values[1] ?? "",
          Marks: values[2] ?? "",
          Feedback: values.slice(3).join(","),
        };
      });
    printRowsAsPdf(rows, "Examination report");
  };
  return (
    <section
      className="mb-6 border-b border-slate-100 bg-amber-50/40 p-6 sm:p-8"
      aria-labelledby="assessment-operations-title"
    >
      <div>
        <p className="text-[10px] font-black uppercase tracking-[.18em] text-amber-700">
          Assessment operations
        </p>
        <h3
          id="assessment-operations-title"
          className="mt-2 text-2xl font-black text-[var(--school-primary)]"
        >
          Authoring, submissions & examinations
        </h3>
        <p className="mt-1 max-w-3xl text-sm leading-6 text-slate-600">
          Keep assessment evidence in one place: richer instructions and marking
          guides, class submissions, feedback, examination logistics,
          invigilation, and printable results.
        </p>
      </div>
      {canTeach && (
        <div className="mt-5 grid gap-4 lg:grid-cols-2">
          <form
            className="rounded-2xl border border-amber-100 bg-white p-4"
            onSubmit={event => {
              event.preventDefault();
              if (token)
                submit.mutate({
                  token,
                  assignmentId: Number(assignmentId),
                  studentName,
                  content: submissionContent,
                });
            }}
          >
            <h4 className="font-black text-slate-800">Submit assignment</h4>
            <div className="mt-3 grid gap-3">
              <select
                required
                value={assignmentId}
                onChange={event => setAssignmentId(event.target.value)}
                className="h-10 rounded-xl border border-slate-200 px-3 text-sm"
                aria-label="Published assignment"
              >
                <option value="">Select published assignment…</option>
                {assignments.data
                  ?.filter(item => item.status === "published")
                  .map(item => (
                    <option key={item.id} value={item.id}>
                      {item.title}
                    </option>
                  ))}
              </select>
              <input
                required
                value={studentName}
                onChange={event => setStudentName(event.target.value)}
                className="h-10 rounded-xl border border-slate-200 px-3 text-sm"
                placeholder="Student name"
                aria-label="Student name"
              />
              <textarea
                required
                value={submissionContent}
                onChange={event => setSubmissionContent(event.target.value)}
                className="min-h-24 rounded-xl border border-slate-200 p-3 text-sm"
                placeholder="Submission response or evidence"
                aria-label="Assignment submission"
              />
              <Button
                type="submit"
                disabled={submit.isPending}
                className="rounded-xl bg-[var(--school-primary)]"
              >
                {submit.isPending ? "Submitting…" : "Submit assignment"}
              </Button>
              {submit.error && (
                <p className="text-xs font-bold text-red-700" role="alert">
                  {submit.error.message}
                </p>
              )}
            </div>
          </form>
          <form
            className="rounded-2xl border border-amber-100 bg-white p-4"
            onSubmit={event => {
              event.preventDefault();
              if (token)
                grade.mutate({
                  token,
                  submissionId: Number(submissionId),
                  marksObtained: Number(marks),
                  feedback,
                });
            }}
          >
            <h4 className="font-black text-slate-800">
              Grade and give feedback
            </h4>
            <div className="mt-3 grid gap-3">
              <select
                required
                value={submissionId}
                onChange={event => { const nextId = event.target.value; setSubmissionId(nextId); const selected = submissions.data?.find(item => String(item.id) === nextId); const payload = selected?.payload && typeof selected.payload === "object" ? selected.payload as Record<string, unknown> : {}; setReviewAssignmentId(String(payload.assignmentId ?? "")); setReviewStudentName(String(payload.studentName ?? selected?.title?.split(" · ").slice(1).join(" · ") ?? "")); setMarks(String(payload.marksObtained ?? "")); setFeedback(String(payload.feedback ?? "")); }}
                className="h-10 rounded-xl border border-slate-200 px-3 text-sm"
                aria-label="Assignment submission"
              >
                <option value="">Select submission…</option>
                {submissions.data?.map(item => (
                  <option key={item.id} value={item.id}>
                    {item.title} · {item.status}
                  </option>
                ))}
              </select>
              <input
                required
                type="number"
                min="0"
                value={marks}
                onChange={event => setMarks(event.target.value)}
                className="h-10 rounded-xl border border-slate-200 px-3 text-sm"
                placeholder="Marks obtained"
                aria-label="Marks obtained"
              />
              <textarea
                value={feedback}
                onChange={event => setFeedback(event.target.value)}
                className="min-h-20 rounded-xl border border-slate-200 p-3 text-sm"
                placeholder="Feedback for learner and parent"
                aria-label="Assignment feedback"
              />
              <Button
                type="submit"
                disabled={grade.isPending}
                className="rounded-xl bg-[var(--school-primary)]"
              >
                {grade.isPending ? "Saving grade…" : "Save grade and feedback"}
              </Button>
              {grade.error && (
                <p className="text-xs font-bold text-red-700" role="alert">
                  {grade.error.message}
                </p>
              )}
            </div>
          </form>
        </div>
      )}
      {canTeach && (
        <section className="mt-4 rounded-2xl border border-amber-100 bg-white p-4" aria-labelledby="submission-history-title">
          <h4 id="submission-history-title" className="font-black text-slate-800">Resubmission review</h4>
          <p className="mt-1 text-xs leading-5 text-slate-500">Filter the review queue, compare attempts, and select the version to grade. Earlier attempts remain available for audit.</p>
          <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-4" aria-label="Review queue summary"><div className="rounded-xl bg-amber-50 p-3"><p className="text-[11px] font-black uppercase tracking-wide text-amber-700">Pending</p><p className="mt-1 text-2xl font-black text-amber-900">{reviewSummary.data?.pending ?? 0}</p></div><div className="rounded-xl bg-rose-50 p-3"><p className="text-[11px] font-black uppercase tracking-wide text-rose-700">Late</p><p className="mt-1 text-2xl font-black text-rose-900">{reviewSummary.data?.late ?? 0}</p></div><div className="rounded-xl bg-emerald-50 p-3"><p className="text-[11px] font-black uppercase tracking-wide text-emerald-700">Graded</p><p className="mt-1 text-2xl font-black text-emerald-900">{reviewSummary.data?.graded ?? 0}</p></div><div className="rounded-xl bg-slate-100 p-3"><p className="text-[11px] font-black uppercase tracking-wide text-slate-600">Total</p><p className="mt-1 text-2xl font-black text-slate-900">{reviewSummary.data?.total ?? 0}</p></div></div>
          <div className="mt-3 flex flex-wrap gap-2"><input value={reviewDirectorySearch} onChange={event => setReviewDirectorySearch(event.target.value)} aria-label="Search registered classes and learners" placeholder="Search registered class or learner" className="h-9 min-w-60 flex-1 rounded-lg border border-slate-200 bg-white px-2 text-xs" /></div>
          <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3" aria-label="Assignment review filters">
            <select value={reviewAssignmentFilter} onChange={event => { setReviewAssignmentFilter(event.target.value); setReviewPage(1); }} aria-label="Filter by assignment" className="h-9 rounded-lg border border-slate-200 bg-white px-2 text-xs"><option value="all">All assignments</option>{assignments.data?.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}</select>
            <select value={reviewClassFilter} onChange={event => { setReviewClassFilter(event.target.value); setReviewPage(1); }} aria-label="Filter by class" className="h-9 rounded-lg border border-slate-200 bg-white px-2 text-xs"><option value="all">All classes</option>{registeredClassOptions.map(className => <option key={className} value={className}>{className}</option>)}</select>
            <select value={reviewLearnerFilter} onChange={event => { setReviewLearnerFilter(event.target.value); setReviewPage(1); }} aria-label="Filter by learner" className="h-9 rounded-lg border border-slate-200 bg-white px-2 text-xs"><option value="">All learners</option>{registeredLearnerOptions.map(learner => <option key={learner.id} value={learner.id}>{learner.name}{learner.className ? ` · ${learner.className}` : ""}</option>)}</select>
            <select value={reviewStatusFilter} onChange={event => { setReviewStatusFilter(event.target.value); setReviewPage(1); }} aria-label="Filter by submission status" className="h-9 rounded-lg border border-slate-200 bg-white px-2 text-xs"><option value="all">All statuses</option><option value="submitted">Submitted</option><option value="late">Late</option><option value="graded">Graded</option></select>
            <input type="date" value={reviewFromDate} onChange={event => { setReviewFromDate(event.target.value); setReviewPage(1); }} aria-label="Review submissions from date" className="h-9 rounded-lg border border-slate-200 bg-white px-2 text-xs" />
            <input type="date" value={reviewToDate} onChange={event => { setReviewToDate(event.target.value); setReviewPage(1); }} aria-label="Review submissions to date" className="h-9 rounded-lg border border-slate-200 bg-white px-2 text-xs" />
          </div>
          <div className="mt-3 rounded-xl border border-slate-100 bg-slate-50 p-3"><p className="text-xs font-black uppercase tracking-wide text-slate-600">XLSX columns</p><div className="mt-2 flex flex-wrap gap-2">{["Assignment", "Class", "Learner", "Status", "Submitted", "Marks", "Feedback", "Response"].map(column => <label key={column} className="flex items-center gap-1 text-xs text-slate-700"><input type="checkbox" checked={reviewExportColumns.includes(column)} onChange={event => setReviewExportColumns(current => event.target.checked ? [...current, column] : current.filter(value => value !== column))} />{column}</label>)}</div></div><div className="mt-3 flex flex-wrap items-center gap-2"><Button type="button" size="sm" variant="outline" onClick={exportReviewXlsx} disabled={!reviewExportRows.length || !reviewExportColumns.length}>Export submission history XLSX</Button><Button type="button" size="sm" variant="outline" onClick={exportGradingXlsx} disabled={!reviewGradingRows.length || !reviewExportColumns.some(column => column !== "Response")}>Export grading outcomes XLSX</Button><span className="text-xs text-slate-500">{submissionHistory.data?.total ?? 0} matching submission{(submissionHistory.data?.total ?? 0) === 1 ? "" : "s"}</span></div>{reviewExportNotice && <p className="mt-2 text-xs font-semibold text-emerald-700" role="status">{reviewExportNotice}</p>}
          {submissionHistory.isLoading ? <div className="mt-4 h-20 animate-pulse rounded-xl bg-slate-100" /> : reviewItems.length ? <div className="mt-3 grid gap-2 md:grid-cols-2">{reviewItems.map((attempt, index) => { const payload = attempt.payload && typeof attempt.payload === "object" ? attempt.payload as Record<string, unknown> : {}; return <button type="button" key={attempt.id} onClick={() => { setSubmissionId(String(attempt.id)); setComparisonAttemptId(String(attempt.id)); setMarks(String(payload.marksObtained ?? "")); setFeedback(String(payload.feedback ?? "")); }} className={`rounded-xl border p-3 text-left transition hover:border-amber-300 ${String(attempt.id) === submissionId ? "border-amber-400 bg-amber-50" : "border-slate-100 bg-slate-50"}`}><div className="flex flex-wrap items-center justify-between gap-2"><span className="text-sm font-black text-slate-800">Attempt {index + 1}</span><span className="text-[11px] font-bold uppercase tracking-wide text-slate-500">{attempt.status}</span></div><p className="mt-1 text-xs text-slate-500">{new Date(attempt.createdAt).toLocaleString()} · Marks: {String(payload.marksObtained ?? "Not graded")}</p><p className="mt-1 line-clamp-3 text-xs text-slate-600">{String(payload.content ?? "No written response recorded.")}</p>{Boolean(payload.feedback) && <p className="mt-1 text-xs italic text-emerald-700">Feedback: {String(payload.feedback)}</p>}</button>; })}</div> : <p className="mt-4 rounded-xl bg-slate-50 p-3 text-xs text-slate-600">Choose a submission to compare its earlier attempts.</p>}
          {submissionHistory.data && <div className="mt-3 flex items-center justify-between gap-2 rounded-xl border border-slate-100 bg-white p-2 text-xs"><span>Page {submissionHistory.data.page} of {submissionHistory.data.pageCount} · {submissionHistory.data.total} total</span><div className="flex gap-2"><Button type="button" size="sm" variant="outline" disabled={reviewPage <= 1} onClick={() => setReviewPage(page => Math.max(1, page - 1))}>Previous</Button><Button type="button" size="sm" variant="outline" disabled={reviewPage >= submissionHistory.data.pageCount} onClick={() => setReviewPage(page => Math.min(submissionHistory.data.pageCount, page + 1))}>Next</Button></div></div>}
          {selectedAttempt && previousAttempt && <div className="mt-4 grid gap-3 lg:grid-cols-2" aria-label="Side-by-side attempt comparison"><div className="rounded-xl border border-slate-200 bg-slate-50 p-3"><p className="text-xs font-black uppercase tracking-wide text-slate-500">Previous attempt · {new Date(previousAttempt.createdAt).toLocaleString()}</p><p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-700">{String((previousAttempt.payload as Record<string, unknown> | null)?.content ?? "No written response recorded.")}</p></div><div className="rounded-xl border border-amber-200 bg-amber-50/50 p-3"><p className="text-xs font-black uppercase tracking-wide text-amber-700">Selected attempt · changed text highlighted</p><p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-800">{renderAttemptDiff(String((selectedAttempt.payload as Record<string, unknown> | null)?.content ?? "No written response recorded."), String((previousAttempt.payload as Record<string, unknown> | null)?.content ?? ""))}</p></div></div>}
        </section>
      )}
      {canManage && (
        <div className="mt-4 grid gap-4 lg:grid-cols-3">
          <form
            className="rounded-2xl border border-amber-100 bg-white p-4"
            onSubmit={event => {
              event.preventDefault();
              if (token)
                schedule.mutate({
                  token,
                  title: examTitle,
                  subjectName: examSubject,
                  className: examClass,
                  scheduledAt: examDate,
                  durationMinutes: Number(examDuration),
                  venue: examVenue,
                  totalMarks: Number(examMarks),
                });
            }}
          >
            <h4 className="font-black text-slate-800">Schedule examination</h4>
            <div className="mt-3 grid gap-2">
              <input
                required
                value={examTitle}
                onChange={event => setExamTitle(event.target.value)}
                className="h-9 rounded-lg border border-slate-200 px-2 text-sm"
                placeholder="Examination title"
                aria-label="Examination title"
              />
              <input
                required
                value={examSubject}
                onChange={event => setExamSubject(event.target.value)}
                className="h-9 rounded-lg border border-slate-200 px-2 text-sm"
                placeholder="Subject"
                aria-label="Examination subject"
              />
              <input
                required
                value={examClass}
                onChange={event => setExamClass(event.target.value)}
                className="h-9 rounded-lg border border-slate-200 px-2 text-sm"
                placeholder="Class"
                aria-label="Examination class"
              />
              <input
                required
                type="datetime-local"
                value={examDate}
                onChange={event => setExamDate(event.target.value)}
                className="h-9 rounded-lg border border-slate-200 px-2 text-sm"
                aria-label="Examination date"
              />
              <div className="grid grid-cols-3 gap-2">
                <input
                  required
                  type="number"
                  min="15"
                  value={examDuration}
                  onChange={event => setExamDuration(event.target.value)}
                  className="h-9 rounded-lg border border-slate-200 px-2 text-sm"
                  placeholder="Minutes"
                  aria-label="Exam duration"
                />
                <input
                  required
                  value={examVenue}
                  onChange={event => setExamVenue(event.target.value)}
                  className="h-9 rounded-lg border border-slate-200 px-2 text-sm"
                  placeholder="Venue"
                  aria-label="Exam venue"
                />
                <input
                  required
                  type="number"
                  min="1"
                  value={examMarks}
                  onChange={event => setExamMarks(event.target.value)}
                  className="h-9 rounded-lg border border-slate-200 px-2 text-sm"
                  placeholder="Marks"
                  aria-label="Exam total marks"
                />
              </div>
              <Button
                type="submit"
                disabled={schedule.isPending}
                className="mt-1 rounded-xl bg-[var(--school-primary)]"
              >
                {schedule.isPending ? "Scheduling…" : "Schedule examination"}
              </Button>
            </div>
          </form>
          <form
            className="rounded-2xl border border-amber-100 bg-white p-4"
            onSubmit={event => {
              event.preventDefault();
              const seats = seatRows
                .split("\\n")
                .map(row => row.split(",").map(value => value.trim()))
                .filter(row => row.length >= 3 && row[0])
                .map(row => ({
                  studentName: row[0],
                  seatNumber: row[1],
                  room: row[2],
                }));
              if (token)
                seating.mutate({ token, examId: Number(examId), seats });
            }}
          >
            <h4 className="font-black text-slate-800">Seating plan</h4>
            <input
              required
              value={examId}
              onChange={event => setExamId(event.target.value)}
              className="mt-3 h-9 w-full rounded-lg border border-slate-200 px-2 text-sm"
              placeholder="Exam schedule ID"
              aria-label="Exam schedule ID"
            />
            <textarea
              required
              value={seatRows}
              onChange={event => setSeatRows(event.target.value)}
              className="mt-2 min-h-28 w-full rounded-lg border border-slate-200 p-2 text-xs"
              placeholder="One learner per line: Name, Seat 01, Room A"
              aria-label="Seating plan rows"
            />
            <Button
              type="submit"
              disabled={seating.isPending}
              className="mt-2 rounded-xl"
            >
              {seating.isPending ? "Saving seats…" : "Save seating plan"}
            </Button>
          </form>
          <form
            className="rounded-2xl border border-amber-100 bg-white p-4"
            onSubmit={event => {
              event.preventDefault();
              if (token)
                invigilate.mutate({
                  token,
                  examId: Number(examId),
                  teacherUserId: Number(teacherId),
                  duty,
                });
            }}
          >
            <h4 className="font-black text-slate-800">Assign invigilator</h4>
            <input
              required
              value={examId}
              onChange={event => setExamId(event.target.value)}
              className="mt-3 h-9 w-full rounded-lg border border-slate-200 px-2 text-sm"
              placeholder="Exam schedule ID"
              aria-label="Invigilation exam ID"
            />
            <select
              required
              value={teacherId}
              onChange={event => setTeacherId(event.target.value)}
              className="mt-2 h-9 w-full rounded-lg border border-slate-200 px-2 text-sm"
              aria-label="Invigilator"
            >
              <option value="">Select teacher…</option>
              {teachers.data?.map(item => (
                <option key={item.id} value={item.id}>
                  {item.title}
                </option>
              ))}
            </select>
            <input
              required
              value={duty}
              onChange={event => setDuty(event.target.value)}
              className="mt-2 h-9 w-full rounded-lg border border-slate-200 px-2 text-sm"
              placeholder="Duty, e.g. Room A lead"
              aria-label="Invigilator duty"
            />
            <Button
              type="submit"
              disabled={invigilate.isPending}
              className="mt-2 rounded-xl"
            >
              {invigilate.isPending ? "Assigning…" : "Assign invigilator"}
            </Button>
          </form>
        </div>
      )}
      {canManage && (
        <div className="mt-4 rounded-2xl border border-amber-100 bg-white p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h4 className="font-black text-slate-800">
                Printable examination reports
              </h4>
              <p className="mt-1 text-xs text-slate-500">
                Download a lightweight CSV report for printing or spreadsheet
                review.
              </p>
            </div>
            <div className="flex gap-2">
              <select
                value={examId}
                onChange={event => setExamId(event.target.value)}
                className="h-9 rounded-lg border border-slate-200 px-2 text-sm"
                aria-label="Exam report schedule"
              >
                {schedules.data?.map(item => (
                  <option key={item.id} value={item.id}>
                    {item.title}
                  </option>
                ))}
              </select>
              <Button
                type="button"
                onClick={() => void downloadReport()}
                disabled={!examId || report.isFetching}
                className="rounded-xl"
              >
                {report.isFetching ? "Preparing…" : "Download exam report"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

function AttendanceExplanationReviewPanel() {
  const { token, user } = usePortalSession();
  const [status, setStatus] = useState<"pending" | "approved" | "rejected" | "all">("pending");
  const [note, setNote] = useState("");
  const reviews = trpc.portal.listAttendanceExplanationReviews.useQuery({ token: token ?? "", status }, { enabled: Boolean(token && user && ["super_admin", "admin", "teacher"].includes(user.role)) });
  const review = trpc.portal.reviewAttendanceExplanation.useMutation({ onSuccess: () => { setNote(""); void reviews.refetch(); } });
  if (!user || !["super_admin", "admin", "teacher"].includes(user.role)) return null;
  return <section className="border-b border-amber-100 bg-amber-50/50 p-6 sm:p-8" aria-label="Absence explanation reviews"><div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-[10px] font-black uppercase tracking-[.18em] text-amber-700">Attendance workflow</p><h3 className="mt-2 text-xl font-black text-amber-950">Absence explanations</h3><p className="mt-1 text-sm text-amber-900/80">Review parent-submitted explanations and supporting notes.</p></div><select value={status} onChange={event => setStatus(event.target.value as typeof status)} aria-label="Absence explanation status filter" className="h-10 rounded-xl border border-amber-200 bg-white px-3 text-sm"><option value="pending">Pending</option><option value="approved">Approved</option><option value="rejected">Rejected</option><option value="all">All statuses</option></select></div><div className="mt-4 space-y-3">{reviews.isLoading ? <Skeleton className="h-20 rounded-2xl" /> : reviews.data?.length ? reviews.data.map(item => <div key={item.id} className="rounded-2xl border border-amber-100 bg-white p-4"><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="font-bold text-slate-800">{item.title}</p><p className="mt-1 text-xs text-slate-500">Absence date: {item.absenceDate} · Submitted {new Date(item.createdAt).toLocaleDateString()}</p><p className="mt-2 text-sm text-slate-700">{item.reason}</p></div><span className="rounded-full bg-amber-100 px-2 py-1 text-[11px] font-bold uppercase text-amber-900">{item.status}</span></div>{item.noteUrl && <a href={item.noteUrl} target="_blank" rel="noreferrer" className="mt-2 inline-block text-xs font-bold text-[var(--school-primary)] underline">Open supporting note</a>}{item.status === "pending" && <div className="mt-3 flex flex-wrap gap-2"><input value={note} onChange={event => setNote(event.target.value)} placeholder="Optional review note" aria-label={`Review note for ${item.title}`} className="h-9 min-w-56 flex-1 rounded-lg border border-slate-200 px-2 text-xs" /><Button size="sm" disabled={review.isPending} onClick={() => token && review.mutate({ token, id: item.id, decision: "approved", reviewNote: note })} className="rounded-lg bg-emerald-700">Approve</Button><Button size="sm" variant="outline" disabled={review.isPending} onClick={() => token && review.mutate({ token, id: item.id, decision: "rejected", reviewNote: note })} className="rounded-lg border-red-200 text-red-700">Reject</Button></div>}</div>) : <p className="rounded-2xl bg-white p-4 text-sm text-slate-600">No absence explanations match this status.</p>}</div></section>;
}

function ModuleWorkspace({ moduleId }: { moduleId: string }) {
  const { user, token } = usePortalSession();
  const [, navigate] = useLocation();
  const family = trpc.portal.listFamilyRecords.useQuery(
    { token: token ?? "" },
    {
      enabled: Boolean(
        token && user?.role === "parent" && moduleId === "people"
      ),
    }
  );
  const item = user
    ? allModuleItems(user.role).find(entry => entry.id === moduleId)
    : null;
  const pages = user ? pagesForSection(moduleId, user.role) : [];
  const Icon = item?.icon ?? GraduationCap;
  const canAccessApprovals = Boolean(
    user && allModuleItems(user.role).some(entry => entry.id === "approvals")
  );
  const academicStructurePanel =
    user &&
    moduleId === "academics" &&
    ["super_admin", "admin"].includes(user.role) ? (
      <AcademicStructurePanel />
    ) : null;
  const teachingAttendancePanel =
    user &&
    moduleId === "academics" &&
    ["super_admin", "admin", "teacher"].includes(user.role) ? (
      <TeachingAttendancePanel />
    ) : null;
  const teacherGeoPanel =
    user && moduleId === "academics" && user.role === "teacher" ? (
      <TeacherGeoAttendancePanel />
    ) : null;
  const adminGeoPanel =
    user &&
    moduleId === "academics" &&
    ["super_admin", "admin"].includes(user.role) ? (
      <>
        <TeacherGeoRadiusPanel />
        <StudentAttendanceSchedulePanel />
      </>
    ) : null;
  const curriculumPanel =
    user &&
    moduleId === "academics" &&
    ["super_admin", "admin", "teacher"].includes(user.role) ? (
      <CurriculumPanel />
    ) : null;
  const scholarshipPanel =
    user && moduleId === "scholarships" ? <ScholarshipPanel /> : null;
  const otherFeesPanel =
    user && moduleId === "finance" ? <OtherFeesPanel /> : null;
  const parentDirectoryPanel =
    user &&
    moduleId === "people" &&
    ["super_admin", "admin"].includes(user.role) ? (
      <ParentDirectoryPanel />
    ) : null;
  const teacherProfilePanel =
    user &&
    moduleId === "people" &&
    ["super_admin", "admin", "teacher"].includes(user.role) ? (
      <TeacherProfilePanel />
    ) : null;
  const familyPanel =
    user?.role === "parent" && moduleId === "people" ? (
      <div className="border-b border-slate-100 bg-emerald-50/45 p-6 sm:p-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[.18em] text-[var(--school-accent)]">
              Family view
            </p>
            <h3 className="mt-2 text-xl font-black text-[var(--school-primary)]">
              Linked wards
            </h3>
            <p className="mt-1 text-sm leading-6 text-slate-600">
              Private records connected to your parent account.
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => void family.refetch()}
          >
            Refresh records
          </Button>
        </div>
        <div className="mt-4">
          {family.isLoading ? (
            <Skeleton className="h-20 rounded-2xl" />
          ) : family.isError ? (
            <p
              className="rounded-2xl bg-white p-4 text-sm text-red-700"
              role="alert"
            >
              Ward records could not be loaded. Please try again.
            </p>
          ) : family.data?.length ? (
            <div className="grid gap-3 sm:grid-cols-2">
              {family.data.map(record => (
                <div
                  key={record.id}
                  className="rounded-2xl border border-emerald-100 bg-white p-4"
                >
                  <p className="font-bold text-slate-800">{record.title}</p>
                  <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    {record.recordType} · {record.status}
                  </p>
                  <p className="mt-2 text-sm text-slate-600">
                    Updated {new Date(record.createdAt).toLocaleDateString()}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="rounded-2xl bg-white p-4 text-sm leading-6 text-slate-600">
              No linked ward records are available yet.
            </p>
          )}
        </div>
      </div>
    ) : null;
  return (
    <>
      {user && moduleId === "attendance" && ["super_admin", "admin", "teacher"].includes(user.role) ? <AttendanceExplanationReviewPanel /> : null}
      {user && moduleId === "attendance" && ["admin", "super_admin"].includes(user.role) ? <AdminAttendanceCorrectionPanel /> : null}
      {user && moduleId === "attendance" && ["admin", "super_admin", "teacher"].includes(user.role) ? <QrAttendanceVerificationPanel /> : null}
      {user?.role === "student" && moduleId === "attendance" ? <StudentAttendanceQrCard /> : null}
      {user && token && moduleId === "finance" && ["admin", "super_admin", "staff"].includes(user.role) ? <FinanceInventorySummaryPanel token={token} module="finance" /> : null}
      {user && token && moduleId === "operations" && ["admin", "super_admin", "staff"].includes(user.role) ? <FinanceInventorySummaryPanel token={token} module="operations" /> : null}
      {user && token && moduleId === "work" && ["admin", "super_admin", "teacher", "staff", "student"].includes(user.role) ? <MediaLibrary token={token} /> : null}
      {user?.role === "teacher" && moduleId === "attendance" ? <TeacherAttendanceRegisterPanel /> : null}
      {scholarshipPanel}
      {otherFeesPanel}
      {parentDirectoryPanel}
      {curriculumPanel}
      {user && moduleId === "results" ? (
        <>
          <PendingAssessmentAlertPanel />
          <AssessmentManagementPanel />
          <RicherAssessmentAuthoringPanel />
          <AssessmentOperationsPanel />
          <CbtQuestionAuthoringPanel />
          <ClassBroadsheetPanel />
          <ClassTeacherReportCardPanel />
        </>
      ) : null}
      {user && moduleId === "people" && user.role === "teacher" ? (
        <ClassTeacherStudentDirectoryPanel />
      ) : null}
      {user && moduleId === "people" ? <ClassRosterManagementPanel /> : null}
      {/* existing workspace */}
      <ModuleTrail moduleId={moduleId} />
      <section className="overflow-hidden rounded-[28px] border border-slate-100 bg-white shadow-sm">
        <div className="brand-workspace-hero border-b p-6 sm:p-8">
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-[var(--school-primary)] text-amber-200">
            <Icon className="h-6 w-6" />
          </div>
          <h2 className="mt-5 text-3xl font-black tracking-tight text-[var(--school-primary)]">
            {item?.label ?? "Portal workspace"}
          </h2>
          <p className="mt-2 max-w-2xl leading-6 text-slate-600">
            {item?.description ?? "A focused workspace for school operations."}
          </p>
          <p className="mt-4 text-xs font-bold uppercase tracking-[.14em] text-slate-500">
            {pages.length} preserved workflows available to your role
          </p>
        </div>
        {academicStructurePanel}
        {teachingAttendancePanel}
        {teacherGeoPanel}
        {adminGeoPanel}
        {user &&
          moduleId === "academics" &&
          ["super_admin", "admin"].includes(user.role) && (
            <>
              <AcademicNamingAliasPanel />
              <CurriculumPackPanel />
              <TeachingAttendanceReportPanel />
              <TimetableImportPanel />
              <TimetableWizardPanel />
              <SchoolSectionsPanel />
            </>
          )}
        {teacherProfilePanel}
        {user &&
          moduleId === "people" &&
          ["super_admin", "admin"].includes(user.role) && (
            <>
              <AddPeoplePanel />
              <AddTeacherPanel />
              <TeacherCsvImportPanel />
            </>
          )}
        {user &&
          moduleId === "finance" &&
          ["super_admin", "admin"].includes(user.role) && (
            <DepartmentTuitionPanel />
          )}
        <div className="grid gap-4 p-6 sm:grid-cols-2 xl:grid-cols-3 sm:p-8">
          {pages.length ? (
            pages.map(page => (
              <button
                key={page.id}
                onClick={() => navigate(`/portal/${moduleId}/pages/${page.id}`)}
                className="brand-tile group rounded-2xl border p-5 text-left transition duration-150 hover:-translate-y-0.5 hover:shadow-sm"
              >
                <div className="flex items-start justify-between gap-3">
                  <FileText className="brand-text h-5 w-5" />
                  <span className="text-[10px] font-black tracking-widest text-[var(--school-accent)]">
                    PRESERVED PAGE
                  </span>
                </div>
                <p className="mt-5 font-bold text-slate-800">{page.title}</p>
                <p className="mt-1 line-clamp-2 text-sm leading-5 text-slate-500">
                  {page.recordType} workflow
                </p>
                <span className="brand-text mt-4 inline-flex items-center text-xs font-bold">
                  Open page{" "}
                  <ArrowUpRight className="ml-1 h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
              </button>
            ))
          ) : (
            <div className="brand-tile col-span-full rounded-2xl border p-6">
              <p className="font-bold text-slate-800">
                No workflows are assigned to this module yet.
              </p>
              <p className="mt-1 max-w-xl text-sm leading-6 text-slate-600">
                Your role does not currently have a preserved page in this area.
                Return to your overview or choose another workspace from the
                navigation.
              </p>
              <Button
                className="mt-4 rounded-xl"
                onClick={() => navigate("/portal")}
              >
                Return to overview
              </Button>
            </div>
          )}
        </div>
        {familyPanel}
        <div className="flex flex-wrap gap-3 border-t border-slate-100 p-6 sm:px-8">
          <Button onClick={() => navigate("/portal")}>
            Return to overview
          </Button>
          {canAccessApprovals && (
            <Button
              variant="outline"
              onClick={() => navigate("/portal/approvals")}
            >
              View approvals
            </Button>
          )}
        </div>
      </section>
    </>
  );
}

function LegacyPageWorkspace({ pageId }: { pageId: string }) {
  const { token, user, school } = usePortalSession();
  const [, navigate] = useLocation();
  const page = legacyPageById(pageId);
  const [title, setTitle] = useState("");
  const [note, setNote] = useState("");
  const [amount, setAmount] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [brandScheme, setBrandScheme] = useState(
    school?.brandScheme ?? "monochromatic"
  );
  const [primaryColor, setPrimaryColor] = useState(
    school?.primaryColor ?? "#0f5c4b"
  );
  const [accentColor, setAccentColor] = useState(
    school?.accentColor ?? "#d9902f"
  );
  const [logoUrl, setLogoUrl] = useState(school?.logoUrl ?? "");
  const [stampUrl, setStampUrl] = useState(school?.stampUrl ?? "");
  const [signatureUrl, setSignatureUrl] = useState(school?.signatureUrl ?? "");
  const [schoolAddress, setSchoolAddress] = useState(school?.address ?? "");
  const [schoolEmail, setSchoolEmail] = useState(school?.email ?? "");
  const [schoolPhone, setSchoolPhone] = useState(school?.phone ?? "");
  const [schoolLatitude, setSchoolLatitude] = useState(
    school?.latitude ? String(school.latitude) : ""
  );
  const [schoolLongitude, setSchoolLongitude] = useState(
    school?.longitude ? String(school.longitude) : ""
  );
  const detectSchoolLocation = () => {
    if (!navigator.geolocation) {
      setActionNotice(
        "This browser does not support location detection. Enter coordinates manually."
      );
      return;
    }
    navigator.geolocation.getCurrentPosition(
      position => {
        setSchoolLatitude(position.coords.latitude.toFixed(7));
        setSchoolLongitude(position.coords.longitude.toFixed(7));
        setActionNotice(
          "Location detected. Review the coordinates and save the school profile."
        );
      },
      () =>
        setActionNotice(
          "Location permission was unavailable. Enter coordinates manually."
        ),
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 }
    );
  };
  const [caCount, setCaCount] = useState<1 | 2>(1);
  const [questionOptionCount, setQuestionOptionCount] = useState(4);
  const [riskAbsenceCount, setRiskAbsenceCount] = useState(3);
  const [riskAbsenceRate, setRiskAbsenceRate] = useState(20);
  const [riskLateCount, setRiskLateCount] = useState(2);
  const [attendanceReasonRequired, setAttendanceReasonRequired] = useState(false);
  const [studentRadiusMeters, setStudentRadiusMeters] = useState(150);
  const [lessonNoteSections, setLessonNoteSections] = useState<string[]>(DEFAULT_LESSON_NOTE_SECTIONS);
  const [newLessonNoteSection, setNewLessonNoteSection] = useState("");
  const [lessonFormatSchoolSection, setLessonFormatSchoolSection] = useState("");
  const [lessonFormatSubjectName, setLessonFormatSubjectName] = useState("");
  const [lessonFormatClassLevel, setLessonFormatClassLevel] = useState("");
  const [calendarMonth, setCalendarMonth] = useState(() => new Date().toISOString().slice(0, 7));
  const [calendarType, setCalendarType] = useState("all");
  const [previewViewport, setPreviewViewport] = useState<"desktop" | "mobile">(
    "desktop"
  );
  const [impactSubject, setImpactSubject] = useState("");
  const [impactDifficulty, setImpactDifficulty] = useState("");
  const [impactSort, setImpactSort] = useState<
    "subject" | "difficulty" | "recent"
  >("subject");
  const [selectedImpactIds, setSelectedImpactIds] = useState<number[]>([]);
  const [pendingRepair, setPendingRepair] = useState<{
    recordIds: number[];
    mode: "trim" | "reassign";
  } | null>(null);
  const [replacementCorrectOptions, setReplacementCorrectOptions] = useState<Record<number, number>>({});
  const [repairHistoryActor, setRepairHistoryActor] = useState("");
  const [repairHistoryAction, setRepairHistoryAction] = useState<"all" | "repair" | "undo">("all");
  const [repairHistoryFrom, setRepairHistoryFrom] = useState("");
  const [repairHistoryTo, setRepairHistoryTo] = useState("");
  const [repairHistory, setRepairHistory] = useState<Array<{ id: string; createdAt: number; mode: "trim" | "reassign"; changes: Array<{ recordId: number; previousOptions: string[]; previousCorrectOption: number | null; previousStatus: string }> }>>([]);
  const [activeUndoId, setActiveUndoId] = useState<string | null>(null);
  const [actionNotice, setActionNotice] = useState<string | null>(null);
  const [selectedApprovalIds, setSelectedApprovalIds] = useState<number[]>([]);
  const [timetableTeacher, setTimetableTeacher] = useState("");
  const [timetableClass, setTimetableClass] = useState("");
  const [timetableRoom, setTimetableRoom] = useState("");
  const [timetableConflictNotice, setTimetableConflictNotice] = useState<
    string | null
  >(null);
  const [installmentStudent, setInstallmentStudent] = useState("");
  const [installmentTitle, setInstallmentTitle] = useState("");
  const [installmentTotal, setInstallmentTotal] = useState("");
  const [installmentFirst, setInstallmentFirst] = useState("");
  const [installmentSecond, setInstallmentSecond] = useState("");
  const [installmentNotice, setInstallmentNotice] = useState<string | null>(
    null
  );
  const [editingRecordId, setEditingRecordId] = useState<number | null>(null);
  const [correctionText, setCorrectionText] = useState("");
  const [adminMark, setAdminMark] = useState("");
  const [lessonAnalysis, setLessonAnalysis] = useState<Record<string, unknown> | null>(null);
  const [lessonReviewAcknowledged, setLessonReviewAcknowledged] = useState(false);
  const [lessonVersionAId, setLessonVersionAId] = useState<number | null>(null);
  const [lessonVersionBId, setLessonVersionBId] = useState<number | null>(null);
  const [lessonVersionCId, setLessonVersionCId] = useState<number | null>(null);
  const [historyStatus, setHistoryStatus] = useState("all");
  const [historyFrom, setHistoryFrom] = useState("");
  const [historyTo, setHistoryTo] = useState("");
  const [studentSearch, setStudentSearch] = useState("");
  const [studentSort, setStudentSort] = useState<"newest" | "oldest" | "name">(
    "newest"
  );
  const [studentPageNumber, setStudentPageNumber] = useState(1);
  const studentPageSize = 10;
  const [delegateName, setDelegateName] = useState("");
  const [delegateUsername, setDelegateUsername] = useState("");
  const [delegateEmail, setDelegateEmail] = useState("");
  const [delegatePassword, setDelegatePassword] = useState("");
  const [delegateProfile, setDelegateProfile] = useState<
    | "school_admin"
    | "academic_admin"
    | "finance_admin"
    | "admissions_admin"
    | "operations_admin"
    | "people_admin"
    | "communications_admin"
  >("school_admin");
  const [profileName, setProfileName] = useState(user?.name ?? "");
  const [profileEmail, setProfileEmail] = useState(user?.email ?? "");
  const [profilePhone, setProfilePhone] = useState(user?.phone ?? "");
  const [customReviewReasons, setCustomReviewReasons] = useState("");
  const [showStudentForm, setShowStudentForm] = useState(false);
  const [studentName, setStudentName] = useState("");
  const [studentUsername, setStudentUsername] = useState("");
  const [studentClass, setStudentClass] = useState("");
  const [studentPhone, setStudentPhone] = useState("");
  const [studentLin, setStudentLin] = useState("");
  const [studentNin, setStudentNin] = useState("");
  const [studentAddress, setStudentAddress] = useState("");
  const [parentEmail, setParentEmail] = useState("");
  const [studentProfileFile, setStudentProfileFile] = useState<File | null>(
    null
  );
  const records = trpc.portal.listRecords.useQuery(
    {
      token: token ?? "",
      module: page?.section,
      recordType: page?.recordType,
      limit: 50,
    },
    { enabled: Boolean(token && page) }
  );
  const delegatedAdmins = trpc.portal.listDelegatedAdmins.useQuery(
    { token: token ?? "" },
    {
      enabled: Boolean(
        token &&
          user?.role === "super_admin" &&
          page?.recordType === "AdminPermissions"
      ),
    }
  );
  const academicSettings = trpc.portal.getAcademicSettings.useQuery(
    { token: token ?? "" },
    {
      enabled: Boolean(
        token &&
          page?.recordType === "Settings" &&
          ["super_admin", "admin"].includes(user?.role ?? "")
      ),
    }
  );
  const attendanceRiskSettings = trpc.portal.getAttendanceRiskSettings.useQuery({ token: token ?? "" }, { enabled: Boolean(token && page?.recordType === "Settings" && ["super_admin", "admin"].includes(user?.role ?? "")) });
  const attendanceSettings = trpc.portal.getAttendanceSettings.useQuery({ token: token ?? "" }, { enabled: Boolean(token && page?.recordType === "Settings" && ["super_admin", "admin"].includes(user?.role ?? "")) });
  const lessonNoteFormatSettings = trpc.portal.getLessonNoteFormatSettings.useQuery({ token: token ?? "" }, { enabled: Boolean(token && page?.recordType === "Settings" && ["super_admin", "admin"].includes(user?.role ?? "")) });
  useEffect(() => {
    if (lessonNoteFormatSettings.data?.requiredSections.length) setLessonNoteSections(lessonNoteFormatSettings.data.requiredSections);
  }, [lessonNoteFormatSettings.data?.requiredSections]);
  const [lessonFormatPreviewOpen, setLessonFormatPreviewOpen] = useState(false);
  const saveLessonNoteFormatSettings = trpc.portal.saveLessonNoteFormatSettings.useMutation({ onSuccess: result => { setLessonNoteSections(result.requiredSections); setActionNotice("Lesson-note format saved. Future analyses will use this exact order."); void lessonNoteFormatSettings.refetch(); } });
  const duplicateLessonNoteFormat = trpc.portal.duplicateLessonNoteFormat.useMutation({ onSuccess: () => { setActionNotice("Lesson-note template duplicated."); void lessonNoteFormatSettings.refetch(); } });
  useEffect(() => { if (attendanceSettings.data) { setAttendanceReasonRequired(attendanceSettings.data.reasonRequired); setStudentRadiusMeters(attendanceSettings.data.studentRadiusMeters); } }, [attendanceSettings.data]);
  const saveAttendanceRiskSettings = trpc.portal.saveAttendanceRiskSettings.useMutation({ onSuccess: () => void attendanceRiskSettings.refetch() });
  const saveAttendanceSettings = trpc.portal.saveAttendanceSettings.useMutation({ onSuccess: result => { setAttendanceReasonRequired(result.reasonRequired); setStudentRadiusMeters(result.studentRadiusMeters); void attendanceSettings.refetch(); setActionNotice("Attendance verification settings saved."); } });
  const questionOptionSettings = trpc.portal.getQuestionOptionSettings.useQuery(
    { token: token ?? "" },
    {
      enabled: Boolean(
        token &&
          page?.recordType === "Settings" &&
          ["super_admin", "admin"].includes(user?.role ?? "")
      ),
    }
  );
  const questionOptionRepairHistory = trpc.portal.listQuestionOptionRepairHistory.useQuery(
    { token: token ?? "", actorId: repairHistoryActor ? Number(repairHistoryActor) : undefined, actionType: repairHistoryAction === "all" ? undefined : repairHistoryAction, from: repairHistoryFrom ? new Date(`${repairHistoryFrom}T00:00:00`) : undefined, to: repairHistoryTo ? new Date(`${repairHistoryTo}T23:59:59.999`) : undefined },
    { enabled: Boolean(token && page?.recordType === "Settings" && ["super_admin", "admin"].includes(user?.role ?? "")) }
  );
  const questionOptionImpact = trpc.portal.listQuestionOptionImpact.useQuery(
    {
      token: token ?? "",
      proposedOptionCount: questionOptionCount,
      subjectName: impactSubject || undefined,
      difficulty: impactDifficulty || undefined,
      sortBy: impactSort,
    },
    {
      enabled: Boolean(
        token &&
          page?.recordType === "Settings" &&
          ["super_admin", "admin"].includes(user?.role ?? "")
      ),
    }
  );
  useEffect(() => {
    if (academicSettings.data)
      setCaCount(academicSettings.data.caCount as 1 | 2);
  }, [academicSettings.data]);
  useEffect(() => {
    if (questionOptionSettings.data)
      setQuestionOptionCount(questionOptionSettings.data.optionCount);
  }, [questionOptionSettings.data]);
  const create = trpc.portal.createRecord.useMutation({
    onSuccess: () => {
      setTitle("");
      setNote("");
      setActionNotice("Entry saved and ready for its configured workflow.");
      void records.refetch();
    },
  });
  useEffect(() => {
    setStudentPageNumber(1);
  }, [studentSearch, studentSort, page?.recordType]);
  if (!page || !user) return <ModuleWorkspace moduleId="work" />;
  const operationalWriteAllowed = page.recordType === "ELearningMaterial" ? ["super_admin", "admin", "teacher", "student"].includes(user.role) : page.recordType === "FeeReminderDelivery" ? ["super_admin", "admin"].includes(user.role) : true;
  const canCreate = page.roles.includes(user.role) && operationalWriteAllowed;
  const canReview = ["super_admin", "admin"].includes(user.role);
  const setupSequence = pagesForSection(page.section, user.role).filter(candidate => /create|add|register|setup|configure|generate|school details/i.test(candidate.title));
  const setupIndex = setupSequence.findIndex(candidate => candidate.id === page.id);
  const recommendedNextPage = setupIndex >= 0 ? setupSequence[setupIndex + 1] : undefined;
  const needsAmount =
    page.section === "finance" ||
    /(fee|payment|receipt|pin|payroll|salary|debt)/i.test(page.recordType);
  const needsDueDate =
    needsAmount ||
    /(task|assignment|exam|meeting|event|leave|timetable)/i.test(
      page.recordType
    );
  const isPublishable = [
    "GeneratedLessonNote",
    "LessonNotesAnalysis",
    "ExamQuestion",
    "AdminExamQuestions",
    "Assignment",
    "ContinuousAssessment",
    "MidTermTest",
    "Exam",
  ].includes(page.recordType);
  const operationalFeatureTypes = ["CBTAntiMalpracticeEvent", "EntranceExamSchedule", "ELearningMaterial", "FeeReminderDelivery", "InventoryAsset"] as const;
  const operationalFeaturePanel = token && operationalFeatureTypes.includes(page.recordType as typeof operationalFeatureTypes[number]) ? <OperationalFeaturePanel token={token} recordType={page.recordType as typeof operationalFeatureTypes[number]} /> : null;
  const schoolDetailsPanel = /view school details|school details/i.test(page.title) ? <SchoolDetailsPanel /> : null;
  const isReportCardPage = [
    "Reportcard",
    "ParentStudentResults",
    "TeacherReportcards",
  ].includes(page.recordType);
  const isAcademicReviewWorkspace =
    canReview &&
    [
      "GeneratedLessonNote",
      "LessonNotesAnalysis",
      "ExamQuestion",
      "AdminExamQuestions",
    ].includes(page.recordType);
  const isStudentRecordsPage =
    /student/i.test(page.recordType) || /student/i.test(page.title);
  const lessonAnalysisDetails = lessonAnalysis?.analysis as {
    summary?: string;
    alignment?: string;
    strengths?: string[];
    gaps?: string[];
    recommendations?: string[];
    curriculumCoverage?: string;
    lessonStructure?: string;
    languageAndClarity?: string;
    nextActions?: string[];
    confidence?: number;
    correctnessStatus?: string;
    contentErrors?: string[];
    formatCompliance?: string;
    formatErrors?: string[];
    requiredSectionsMissing?: string[];
    formatOrderIssues?: string[];
    corrections?: string[];
    verificationNotes?: string[];
    formatCheckedAgainst?: string;
  } | undefined;
  const lessonAnalysisLessonId = Number(
    (lessonAnalysis?.lessonNote as { id?: unknown } | undefined)?.id ?? 0
  );
  const visibleRecords = [...(records.data ?? [])]
    .filter(
      record =>
        !isStudentRecordsPage ||
        record.title.toLowerCase().includes(studentSearch.toLowerCase().trim())
    )
    .sort((left, right) =>
      studentSort === "name"
        ? left.title.localeCompare(right.title)
        : studentSort === "oldest"
          ? new Date(left.createdAt).getTime() -
            new Date(right.createdAt).getTime()
          : new Date(right.createdAt).getTime() -
            new Date(left.createdAt).getTime()
    );
  const studentPageCount = Math.max(
    1,
    Math.ceil(visibleRecords.length / studentPageSize)
  );
  const paginatedStudents = paginateRecords(
    visibleRecords,
    studentPageNumber,
    studentPageSize
  );
  const safeStudentPageNumber = paginatedStudents.page;
  const pagedRecords = paginatedStudents.records;
  function exportStudentRecords() {
    const escape = (value: unknown) =>
      `"${String(value ?? "").replaceAll('"', '""')}"`;
    const csv = [
      "Student,LIN,NIN,Status,Created at,Amount (kobo)",
      ...visibleRecords
        .map(record => {
          const payload =
            typeof record.payload === "object" && record.payload
              ? (record.payload as Record<string, unknown>)
              : {};
          return [
            record.title,
            payload.lin ?? "",
            payload.nin ?? "",
            record.status,
            new Date(record.createdAt).toISOString(),
            record.amountKobo ?? "",
          ];
        })
        .map(row => row.map(escape).join(",")),
    ].join("\\n");
    const url = URL.createObjectURL(
      new Blob([csv], { type: "text/csv;charset=utf-8" })
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = "student-records.csv";
    link.click();
    URL.revokeObjectURL(url);
    const rows = visibleRecords.map(record => {
      const payload =
        typeof record.payload === "object" && record.payload
          ? (record.payload as Record<string, unknown>)
          : {};
      return {
        Student: record.title,
        LIN: String(payload.lin ?? ""),
        NIN: String(payload.nin ?? ""),
        Status: record.status,
        "Created at": new Date(record.createdAt).toISOString(),
        "Amount (kobo)": record.amountKobo ?? "",
      };
    });
    downloadXlsx(rows, "student-records.xlsx");
    printRowsAsPdf(rows, "Student records");
  }
  const statusMutation = trpc.portal.updateRecordStatus.useMutation({
    onSuccess: () => {
      setActionNotice("Review status updated.");
      void records.refetch();
    },
  });
  const printLessonNoteReport = async (record: NonNullable<typeof records.data>[number]) => { const payload = typeof record.payload === "object" && record.payload ? record.payload as Record<string, unknown> : {}; const content = String(payload.correctedContent ?? payload.content ?? payload.lessonNote ?? payload.body ?? record.title); const reviewerName = String(payload.reviewerName ?? ""); const approvalTimestamp = String(payload.approvalTimestamp ?? payload.reviewedAt ?? ""); const verificationCode = String(payload.verificationCode ?? ""); const verificationUrl = verificationCode ? `${window.location.origin}/verify-report?code=${encodeURIComponent(verificationCode)}` : ""; const verificationQrDataUrl = verificationUrl ? await QRCode.toDataURL(verificationUrl, { width: 160, margin: 1, errorCorrectionLevel: "M" }) : ""; if (printRowsAsPdf([{ Subject: String(payload.subjectName ?? ""), Class: String(payload.className ?? ""), Term: String(payload.term ?? ""), Topic: String(payload.topic ?? record.title), "Lesson note": content, Status: record.status }], `Lesson note · ${record.title}`, { schoolName: school?.name, address: school?.address, email: school?.email, phone: school?.phone, logoUrl: school?.logoUrl, primaryColor: school?.primaryColor, reviewerName, reviewerSignatureUrl: school?.signatureUrl, approvalTimestamp, verificationCode, verificationUrl, verificationQrDataUrl })) setActionNotice("Printable lesson-note report opened."); };
  const publishMutation = trpc.portal.publishAcademicContent.useMutation({
    onSuccess: () => {
      setActionNotice("Approved academic content published to students.");
      void records.refetch();
    },
  });
  const lessonNoteVersions = trpc.portal.lessonNoteVersions.useQuery({ token: token ?? "", lessonNoteId: editingRecordId ?? 0 }, { enabled: Boolean(token && editingRecordId && isAcademicReviewWorkspace) });
  const selectedLessonVersionA = lessonNoteVersions.data?.find(version => version.id === lessonVersionAId);
  const selectedLessonVersionB = lessonNoteVersions.data?.find(version => version.id === lessonVersionBId);
  const selectedLessonVersionC = lessonNoteVersions.data?.find(version => version.id === lessonVersionCId);
  const editAcademicContent = trpc.portal.updateAcademicContent.useMutation({
    onSuccess: () => {
      setEditingRecordId(null);
      setCorrectionText("");
      setAdminMark("");
      setActionNotice("Lesson note correction saved.");
      void records.refetch();
    },
  });
  const analyzeLessonNote = trpc.portal.analyzeLessonNote.useMutation({
    onSuccess: data => {
      setLessonAnalysis(data as unknown as Record<string, unknown>);
      setActionNotice("Lesson note analysis completed and saved for review.");
    },
  });
  const updateBrand = trpc.portal.updateSchoolBrand.useMutation({
    onSuccess: () =>
      setActionNotice(
        "School brand settings saved. The portal will use the updated palette on refresh."
      ),
  });
  const createDelegatedAdmin = trpc.portal.createUser.useMutation({
    onSuccess: () => {
      setDelegateName("");
      setDelegateUsername("");
      setDelegateEmail("");
      setDelegatePassword("");
      setActionNotice(
        "Administrator account created with the selected permission profile."
      );
      void delegatedAdmins.refetch();
    },
  });
  const [usernameAvailabilityInput, setUsernameAvailabilityInput] =
    useState("");
  useEffect(() => {
    const timer = window.setTimeout(
      () => setUsernameAvailabilityInput(delegateUsername.trim()),
      350
    );
    return () => window.clearTimeout(timer);
  }, [delegateUsername]);
  const usernameAvailability = trpc.portal.checkUsernameAvailability.useQuery(
    { username: usernameAvailabilityInput || "___" },
    { enabled: usernameAvailabilityInput.length >= 3 }
  );
  const emailAvailability = trpc.portal.checkEmailAvailability.useQuery(
    { email: delegateEmail || "placeholder@example.com" },
    { enabled: /^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$/.test(delegateEmail) }
  );
  const updateAcademicSettings = trpc.portal.updateAcademicSettings.useMutation(
    {
      onSuccess: data => {
        setCaCount(data.caCount);
        setActionNotice(
          `Assessment structure saved: ${data.caCount === 1 ? "one CA" : "two CAs"} per term.`
        );
        void academicSettings.refetch();
      },
    }
  );
  const updateQuestionOptionSettings =
    trpc.portal.saveQuestionOptionSettings.useMutation({
      onSuccess: data => {
        setQuestionOptionCount(data.optionCount);
        setActionNotice(
          `Question format saved: ${data.optionCount} answer options per question.`
        );
        void questionOptionSettings.refetch();
      },
    });
  const undoQuestionOptionImpact =
    trpc.portal.undoQuestionOptionImpact.useMutation({
      onSuccess: data => {
        setRepairHistory(current => current.filter(entry => entry.id !== activeUndoId));
        setActiveUndoId(null);
        setActionNotice(
          `${data.restored} question${data.restored === 1 ? "" : "s"} restored.`
        );
        void questionOptionImpact.refetch();
      },
    });
    const repairQuestionOptionImpact =
    trpc.portal.repairQuestionOptionImpact.useMutation({
      onSuccess: data => {
        setSelectedImpactIds([]);
        setRepairHistory(current => [{ id: crypto.randomUUID(), createdAt: Date.now(), mode: data.mode, changes: data.changes }, ...current].slice(0, 10));
        setPendingRepair(null);
        setActionNotice(
          `${data.updated} flagged question${data.updated === 1 ? "" : "s"} repaired using ${data.mode === "trim" ? "trim" : "answer-preserving reassignment"}.`
        );
        void questionOptionImpact.refetch();
      },
    });
  const updateProfile = trpc.portal.updateProfile.useMutation({
    onSuccess: data => {
      setProfileName(data.name);
      setProfileEmail(data.email ?? "");
      setProfilePhone(data.phone ?? "");
      setActionNotice("Account details updated.");
    },
  });
  const reviewReasonsQuery = trpc.portal.getReviewReasons.useQuery(
    { token: token ?? "" },
    {
      enabled: Boolean(
        token &&
          page.recordType === "Settings" &&
          ["super_admin", "admin"].includes(user?.role ?? "")
      ),
    }
  );
  const updateReviewReasons = trpc.portal.updateReviewReasons.useMutation({
    onSuccess: data => {
      setCustomReviewReasons(data.reasons.join("\n"));
      setActionNotice("Reviewer reasons saved.");
      void reviewReasonsQuery.refetch();
    },
  });
  useEffect(() => {
    if (reviewReasonsQuery.data)
      setCustomReviewReasons(reviewReasonsQuery.data.reasons.join("\n"));
  }, [reviewReasonsQuery.data]);
  const uploadProfilePicture = trpc.portal.uploadProfilePicture.useMutation({
    onSuccess: () =>
      setActionNotice(
        "Profile picture updated. Refreshing your avatar shortly."
      ),
  });
  const uploadStudentProfile =
    trpc.portal.uploadStudentProfilePicture.useMutation();
  const createStudent = trpc.portal.createRecord.useMutation({
    onSuccess: async result => {
      if (token && studentProfileFile && result?.id) {
        const dataBase64 = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result));
          reader.onerror = () =>
            reject(new Error("Could not read student profile picture."));
          reader.readAsDataURL(studentProfileFile);
        });
        await uploadStudentProfile.mutateAsync({
          token,
          recordId: result.id,
          fileName: studentProfileFile.name,
          mimeType: studentProfileFile.type as
            | "image/png"
            | "image/jpeg"
            | "image/webp",
          dataBase64,
        });
      }
      setShowStudentForm(false);
      setStudentName("");
      setStudentUsername("");
      setStudentClass("");
      setStudentPhone("");
      setStudentLin("");
      setStudentNin("");
      setStudentAddress("");
      setParentEmail("");
      setStudentProfileFile(null);
      setActionNotice("Student added successfully.");
      void records.refetch();
    },
  });
  const bulkApproval = trpc.portal.bulkUpdateApprovalStatus.useMutation({
    onSuccess: data => {
      setSelectedApprovalIds([]);
      setActionNotice(
        `${data.updated} approval item${data.updated === 1 ? "" : "s"} updated.`
      );
      void records.refetch();
    },
  });
  const timetableCheck = trpc.portal.detectTimetableConflicts.useMutation({
    onSuccess: data =>
      setTimetableConflictNotice(
        data.conflicts.length
          ? `${data.conflicts.length} timetable conflict${data.conflicts.length === 1 ? "" : "s"} detected.`
          : "No timetable conflicts detected."
      ),
    onError: error => setTimetableConflictNotice(error.message),
  });
  const installmentPlan = trpc.portal.createFeeInstallmentPlan.useMutation({
    onSuccess: data =>
      setInstallmentNotice(`Installment plan ${data.id} saved.`),
    onError: error => setInstallmentNotice(error.message),
  });
  const attendanceRisk = trpc.portal.attendanceRiskSummary.useQuery(
    { token: token ?? "" },
    { enabled: Boolean(token && /attendance/i.test(page?.recordType ?? "")) }
  );
  const staffExpiry = trpc.portal.staffDocumentExpirySummary.useQuery(
    { token: token ?? "" },
    {
      enabled: Boolean(
        token &&
          /staff|hr|document|compliance/i.test(
            `${page?.recordType ?? ""} ${page?.section ?? ""}`
          ) &&
          ["super_admin", "admin", "staff"].includes(user?.role ?? "")
      ),
    }
  );
  const managementReport = trpc.portal.managementReport.useQuery(
    { token: token ?? "", module: page?.section, limit: 100 },
    {
      enabled: Boolean(
        token &&
          /report|audit/i.test(
            `${page?.recordType ?? ""} ${page?.title ?? ""}`
          ) &&
          ["super_admin", "admin", "staff"].includes(user?.role ?? "")
      ),
    }
  );
  const reviewerHistory = trpc.portal.reviewerHistory.useQuery(
    {
      token: token ?? "",
      recordIds: (records.data ?? []).map(record => record.id).slice(0, 100),
    },
    {
      enabled: Boolean(
        token &&
          records.data?.length &&
          page?.section === "approvals" &&
          canReview
      ),
    }
  );
  const filteredReviewerHistory = (reviewerHistory.data ?? []).filter(event => {
    const status =
      event.metadata.status ?? event.eventType.replace("approval.", "");
    const eventDate = new Date(event.createdAt).toISOString().slice(0, 10);
    return (
      (historyStatus === "all" || status === historyStatus) &&
      (!historyFrom || eventDate >= historyFrom) &&
      (!historyTo || eventDate <= historyTo)
    );
  });
  async function save(event: FormEvent) {
    event.preventDefault();
    if (!title.trim() || !token) return;
    const activePage = page!;
    await create.mutateAsync({
      token,
      module: activePage.section,
      recordType: activePage.recordType,
      title,
      status: activePage.recordType.includes("Approval") ? "pending" : "draft",
      audience: "school",
      amountKobo: amount ? Math.round(Number(amount) * 100) : undefined,
      dueAt: dueDate ? new Date(`${dueDate}T12:00:00`) : undefined,
      payload: { body: note, sourceTemplate: activePage.template },
    });
  }
  const accountSettingsForm =
    page.recordType === "Settings" ? (
      <form
        className="mt-5 space-y-3 rounded-2xl border border-slate-100 bg-slate-50 p-4"
        onSubmit={event => {
          event.preventDefault();
          if (token)
            updateProfile.mutate({
              token,
              name: profileName,
              email: profileEmail,
              phone: profilePhone,
            });
        }}
      >
        <p className="text-sm font-black text-[var(--school-primary)]">
          Account settings
        </p>
        <input
          value={profileName}
          onChange={event => setProfileName(event.target.value)}
          required
          minLength={3}
          className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
          placeholder="Full name"
        />
        <input
          value={profileEmail}
          onChange={event => setProfileEmail(event.target.value)}
          type="email"
          className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
          placeholder="Email address"
        />
        <input
          value={profilePhone}
          onChange={event => setProfilePhone(event.target.value)}
          className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
          placeholder="Phone number"
        />
        <label className="block text-xs font-bold text-slate-600">
          Profile picture
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            className="mt-1.5 block w-full text-xs"
            onChange={event => {
              const file = event.target.files?.[0];
              if (!file || !token) return;
              const reader = new FileReader();
              reader.onload = () => {
                if (typeof reader.result === "string")
                  uploadProfilePicture.mutate({
                    token,
                    fileName: file.name,
                    mimeType: file.type as
                      | "image/jpeg"
                      | "image/png"
                      | "image/webp",
                    dataBase64: reader.result,
                  });
              };
              reader.readAsDataURL(file);
            }}
          />
        </label>
        <Button
          type="submit"
          disabled={updateProfile.isPending}
          className="w-full rounded-xl bg-[var(--school-primary)]"
        >
          {updateProfile.isPending ? "Saving account…" : "Save account details"}
        </Button>
        {updateProfile.error && (
          <p className="text-xs font-medium text-red-700" role="alert">
            {updateProfile.error.message}
          </p>
        )}
      </form>
    ) : null;
  const academicSettingsForm =
    page.recordType === "Settings" && canReview ? (
      <form
        className="mt-5 space-y-4 rounded-2xl border border-amber-100 bg-amber-50/70 p-4"
        onSubmit={event => {
          event.preventDefault();
          if (token) updateAcademicSettings.mutate({ token, caCount });
        }}
      >
        <div>
          <p className="text-sm font-black text-[var(--school-primary)]">
            Assessment structure
          </p>
          <p className="mt-1 text-sm leading-5 text-slate-600">
            Choose how many continuous-assessment components appear in teacher
            entry, grading, and student report cards.
          </p>
        </div>
        <label className="text-xs font-bold text-slate-600">
          Continuous assessments
          <select
            value={caCount}
            onChange={event => setCaCount(Number(event.target.value) as 1 | 2)}
            className="mt-1.5 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
          >
            <option value={1}>One CA</option>
            <option value={2}>Two CAs (CA1 and CA2)</option>
          </select>
        </label>
        <p className="text-xs leading-5 text-slate-500">
          Current setting:{" "}
          {academicSettings.isLoading
            ? "Loading…"
            : caCount === 1
              ? "One CA will appear on report cards."
              : "CA1 and CA2 will appear on report cards."}
        </p>
        <Button
          type="submit"
          disabled={updateAcademicSettings.isPending}
          className="w-full rounded-xl bg-[var(--school-primary)]"
        >
          {updateAcademicSettings.isPending
            ? "Saving assessment structure…"
            : "Save assessment structure"}
        </Button>
        {updateAcademicSettings.error && (
          <p className="text-sm font-medium text-red-700">
            {updateAcademicSettings.error.message}
          </p>
        )}
      </form>
    ) : null;
  const exportQuestionImpact = () => {
    const rows = questionOptionImpact.data ?? [];
    const escape = (value: unknown) =>
      `"${String(value ?? "").replaceAll('"', '""')}"`;
    const csv = [
      "Question,Subject,Class,Difficulty,Current options,Proposed limit,Excess options,Status",
      ...rows.map(item =>
        [
          item.question,
          item.subjectName,
          item.className,
          item.difficulty,
          item.optionCount,
          item.proposedOptionCount,
          item.excessOptions,
          item.status,
        ]
          .map(escape)
          .join(",")
      ),
    ].join("\n");
    const url = URL.createObjectURL(
      new Blob([csv], { type: "text/csv;charset=utf-8" })
    );
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "flagged-question-option-impact.csv";
    anchor.click();
    URL.revokeObjectURL(url);
    setActionNotice("Flagged-question impact report downloaded as CSV.");
  };
    const exportQuestionImpactXlsx = () => { const rows = (questionOptionImpact.data ?? []).map(item => ({ Question: item.question, Subject: item.subjectName, Class: item.className, Difficulty: item.difficulty, Options: item.options.join(" | "), "Current options": item.optionCount, "Proposed limit": item.proposedOptionCount, "Excess options": item.excessOptions, Status: item.status })); if (downloadXlsx(rows, "flagged-question-option-impact.xlsx")) setActionNotice("Flagged-question impact report downloaded as XLSX."); };
  const exportQuestionImpactPdf = () => { const rows = (questionOptionImpact.data ?? []).map(item => ({ Question: item.question, Subject: item.subjectName, Class: item.className, Difficulty: item.difficulty, "Current options": item.optionCount, "Proposed limit": item.proposedOptionCount, "Excess options": item.excessOptions, Status: item.status })); if (printRowsAsPdf(rows, "Flagged question option impact report", { schoolName: school?.name, address: school?.address, email: school?.email, phone: school?.phone, logoUrl: school?.logoUrl, primaryColor: school?.primaryColor })) setActionNotice("Flagged-question impact report opened for PDF printing."); };
  const previewRepairOptions = (item: NonNullable<typeof questionOptionImpact.data>[number], mode: "trim" | "reassign") => { const options = [...item.options]; let correctOption = item.correctOption ?? -1; if (mode === "reassign" && correctOption >= questionOptionCount) { const replacementIndex = questionOptionCount - 1; [options[replacementIndex], options[correctOption]] = [options[correctOption], options[replacementIndex]]; correctOption = replacementIndex; } return { options: options.slice(0, questionOptionCount), correctOption: correctOption >= 0 && correctOption < questionOptionCount ? correctOption : null }; };
  const repairPreviewRows = pendingRepair ? (questionOptionImpact.data ?? []).filter(item => pendingRepair.recordIds.includes(item.id)) : [];
  const lessonNoteFormatForm = page.recordType === "Settings" && canReview ? (
    <form className="mt-5 space-y-4 rounded-2xl border border-emerald-100 bg-emerald-50/70 p-4" onSubmit={event => { event.preventDefault(); if (token) saveLessonNoteFormatSettings.mutate({ token, schoolSection: lessonFormatSchoolSection, subjectName: lessonFormatSubjectName, classLevel: lessonFormatClassLevel, requiredSections: lessonNoteSections }); }}>
      <div>
        <p className="text-sm font-black text-emerald-950">Lesson-note format</p>
        <p className="mt-1 text-sm leading-5 text-emerald-900/75">Define the exact required sections and their order. The analyzer will use this list for every lesson note in this school.</p>
      </div>
      <div className="grid gap-2 sm:grid-cols-3"><input value={lessonFormatSchoolSection} onChange={event => setLessonFormatSchoolSection(event.target.value)} className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm" placeholder="School section (optional)" aria-label="School section" /><input value={lessonFormatSubjectName} onChange={event => setLessonFormatSubjectName(event.target.value)} className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm" placeholder="Subject (optional)" aria-label="Subject" /><input value={lessonFormatClassLevel} onChange={event => setLessonFormatClassLevel(event.target.value)} className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm" placeholder="Class level (optional)" aria-label="Class level" /></div>
      <p className="text-xs text-emerald-900/70">Leave all scope fields blank to create the school-wide default. More specific templates take precedence during analysis.</p>
      <ol className="space-y-2" aria-label="Required lesson-note sections">
        {lessonNoteSections.map((section, index) => <li key={`${section}-${index}`} className="flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-sm font-semibold text-slate-700"><span className="w-6 text-xs font-black text-emerald-700">{index + 1}</span><span className="min-w-0 flex-1">{section}</span><Button type="button" size="sm" variant="outline" disabled={index === 0} onClick={() => setLessonNoteSections(items => { const next = [...items]; [next[index - 1], next[index]] = [next[index], next[index - 1]]; return next; })} aria-label={`Move ${section} up`}>↑</Button><Button type="button" size="sm" variant="outline" disabled={index === lessonNoteSections.length - 1} onClick={() => setLessonNoteSections(items => { const next = [...items]; [next[index], next[index + 1]] = [next[index + 1], next[index]]; return next; })} aria-label={`Move ${section} down`}>↓</Button><Button type="button" size="sm" variant="outline" onClick={() => setLessonNoteSections(items => items.filter((_, itemIndex) => itemIndex !== index))} aria-label={`Remove ${section}`}>Remove</Button></li>)}
      </ol>
      <div className="flex gap-2"><input value={newLessonNoteSection} onChange={event => setNewLessonNoteSection(event.target.value)} className="h-10 min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3 text-sm" placeholder="Add required section" aria-label="New lesson-note section" /><Button type="button" variant="outline" onClick={() => { const value = newLessonNoteSection.trim(); if (value && !lessonNoteSections.includes(value)) { setLessonNoteSections(items => [...items, value]); setNewLessonNoteSection(""); } }}>Add section</Button></div>
      <div className="flex flex-wrap gap-2"><Button type="submit" disabled={saveLessonNoteFormatSettings.isPending || lessonNoteSections.length === 0} className="flex-1 rounded-xl bg-emerald-700">{saveLessonNoteFormatSettings.isPending ? "Saving format…" : "Save lesson-note format"}</Button><Button type="button" variant="outline" onClick={() => setLessonFormatPreviewOpen(value => !value)}>{lessonFormatPreviewOpen ? "Hide preview" : "Preview template"}</Button>{lessonNoteFormatSettings.data?.templates?.[0] && <Button type="button" variant="outline" disabled={duplicateLessonNoteFormat.isPending} onClick={() => token && duplicateLessonNoteFormat.mutate({ token, sourceKey: lessonNoteFormatSettings.data.templates[0].key, schoolSection: lessonFormatSchoolSection, subjectName: lessonFormatSubjectName, classLevel: lessonFormatClassLevel })}>Duplicate template</Button>}</div>{lessonFormatPreviewOpen && <div className="rounded-xl border border-emerald-200 bg-white p-3" aria-label="Lesson-note template preview"><p className="text-xs font-black uppercase tracking-wide text-emerald-700">Student/teacher preview</p><ol className="mt-2 grid gap-1 sm:grid-cols-2">{lessonNoteSections.map((section, index) => <li key={`preview-${section}-${index}`} className="rounded-lg bg-emerald-50 px-3 py-2 text-sm"><span className="mr-2 font-black text-emerald-700">{index + 1}.</span>{section}</li>)}</ol></div>}
      {lessonNoteFormatSettings.isLoading && <p className="text-xs text-slate-500">Loading the school’s saved format…</p>}
      {saveLessonNoteFormatSettings.error && <p className="text-xs font-bold text-red-700" role="alert">{saveLessonNoteFormatSettings.error.message}</p>}
    </form>
  ) : null;
  const attendanceRiskSettingsForm = page.recordType === "Settings" && ["super_admin", "admin"].includes(user.role) ? <form className="mt-5 space-y-3 rounded-2xl border border-red-100 bg-red-50/60 p-4" onSubmit={event => { event.preventDefault(); if (token) { saveAttendanceRiskSettings.mutate({ token, absenceCount: riskAbsenceCount, absenceRatePercent: riskAbsenceRate, lateCount: riskLateCount }); saveAttendanceSettings.mutate({ token, reasonRequired: attendanceReasonRequired, studentRadiusMeters }); } }}><div><p className="text-sm font-black text-red-900">Attendance-risk thresholds</p><p className="mt-1 text-xs leading-5 text-red-800/80">Set when repeated absence or lateness should become a parent-facing risk alert.</p></div><label className="flex items-center gap-2 rounded-xl border border-red-200 bg-white p-3 text-sm font-bold text-slate-700"><input type="checkbox" checked={attendanceReasonRequired} onChange={event => setAttendanceReasonRequired(event.target.checked)} /> Require a reason before saving Absent or Late</label><label className="block rounded-xl border border-red-200 bg-white p-3 text-xs font-bold text-slate-700">Student QR geofence radius (metres)<input type="number" min={10} max={5000} value={studentRadiusMeters} onChange={event => setStudentRadiusMeters(Number(event.target.value))} className="mt-1 h-9 w-full rounded-lg border border-slate-200 px-2" /><span className="mt-1 block font-normal text-slate-500">QR attendance location checks use this radius when school coordinates are configured.</span></label><div className="grid gap-3 sm:grid-cols-3"><label className="text-xs font-bold text-slate-700">Absence count<input type="number" min={1} max={30} value={riskAbsenceCount} onChange={event => setRiskAbsenceCount(Number(event.target.value))} className="mt-1 h-9 w-full rounded-lg border border-slate-200 px-2" /></label><label className="text-xs font-bold text-slate-700">Absence rate %<input type="number" min={1} max={100} value={riskAbsenceRate} onChange={event => setRiskAbsenceRate(Number(event.target.value))} className="mt-1 h-9 w-full rounded-lg border border-slate-200 px-2" /></label><label className="text-xs font-bold text-slate-700">Late count<input type="number" min={1} max={30} value={riskLateCount} onChange={event => setRiskLateCount(Number(event.target.value))} className="mt-1 h-9 w-full rounded-lg border border-slate-200 px-2" /></label></div><Button type="submit" disabled={saveAttendanceRiskSettings.isPending} className="w-full rounded-xl bg-red-700">Save attendance thresholds</Button></form> : null;
  const questionOptionSettingsForm = page.recordType === "Settings" && canReview ? (
      <form
        className="mt-5 space-y-4 rounded-2xl border border-sky-100 bg-sky-50/70 p-4"
        onSubmit={event => {
          event.preventDefault();
          if (token)
            updateQuestionOptionSettings.mutate({
              token,
              optionCount: questionOptionCount,
            });
        }}
      >
        <div>
          <p className="text-sm font-black text-[var(--school-primary)]">
            Question answer options
          </p>
          <p className="mt-1 text-sm leading-5 text-slate-600">
            Choose how many answer choices teachers must provide for each
            multiple-choice question. This applies to manual authoring, CSV/XLSX
            imports, and student CBT delivery.
          </p>
        </div>
        {questionOptionSettings.data &&
          questionOptionCount < questionOptionSettings.data.optionCount && (
            <div
              className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-950"
              role="alert"
            >
              <p className="font-black">
                You are reducing the option limit from{" "}
                {questionOptionSettings.data.optionCount} to{" "}
                {questionOptionCount}.
              </p>
              <p className="mt-1 leading-5">
                Existing questions that contain more options may no longer match
                this school format. Review or edit those questions before
                saving; previously stored question data will not be deleted
                automatically.
              </p>
            </div>
          )}
        <div
          className={`rounded-xl border border-sky-100 bg-white p-4 shadow-sm transition-[max-width] duration-200 ${previewViewport === "mobile" ? "mx-auto max-w-[390px]" : "max-w-none"}`}
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-black uppercase tracking-wide text-sky-800">
                Student preview
              </p>
              <p className="mt-1 font-bold text-slate-800">
                How a multiple-choice question will appear
              </p>
            </div>
            <div className="flex items-center gap-2">
              <div
                className="flex rounded-lg border border-slate-200 bg-slate-50 p-0.5"
                role="group"
                aria-label="Preview viewport"
              >
                <button
                  type="button"
                  className={`rounded-md px-2.5 py-1 text-xs font-bold ${previewViewport === "desktop" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500"}`}
                  aria-pressed={previewViewport === "desktop"}
                  onClick={() => setPreviewViewport("desktop")}
                >
                  Desktop
                </button>
                <button
                  type="button"
                  className={`rounded-md px-2.5 py-1 text-xs font-bold ${previewViewport === "mobile" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500"}`}
                  aria-pressed={previewViewport === "mobile"}
                  onClick={() => setPreviewViewport("mobile")}
                >
                  Mobile
                </button>
              </div>
              <span className="rounded-full bg-sky-50 px-2.5 py-1 text-[11px] font-bold text-sky-800">
                {questionOptionCount} choices
              </span>
            </div>
          </div>
          <p className="mt-3 text-sm font-semibold text-slate-800">
            Which option best answers this sample question?
          </p>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {Array.from({ length: questionOptionCount }, (_, index) => (
              <div
                key={index}
                className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-xs font-black text-slate-600">
                  {String.fromCharCode(65 + index)}
                </span>
                <span>Sample answer {String.fromCharCode(65 + index)}</span>
              </div>
            ))}
          </div>
          <p className="mt-3 text-xs text-slate-500">
            This is a visual preview only. Correct answers and marks are
            configured separately for each question.
          </p>
        </div>
        {questionOptionImpact.isLoading ? (
          <div className="rounded-xl border border-slate-200 bg-white p-3 text-xs text-slate-500">
            Checking existing questions against the proposed limit…
          </div>
        ) : questionOptionImpact.data?.length ? (
          <div
            className="rounded-xl border border-red-200 bg-red-50/70 p-4"
            role="region"
            aria-label="Questions affected by proposed option limit"
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="font-black text-red-950">Affected questions</p>
                <p className="mt-1 text-xs leading-5 text-red-900">
                  These existing questions exceed the proposed{" "}
                  {questionOptionCount}-option limit and are highlighted for
                  review. They are not deleted automatically.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-red-100 px-2.5 py-1 text-xs font-black text-red-800">
                  {questionOptionImpact.data.length} flagged
                </span>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={exportQuestionImpact}
                >
                  CSV
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={exportQuestionImpactXlsx}
                >
                  XLSX
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={exportQuestionImpactPdf}
                >
                  PDF
                </Button>
              </div>
            </div>
            <div className="mt-3 grid gap-2 sm:grid-cols-3">
              <select
                value={impactSubject}
                onChange={event => setImpactSubject(event.target.value)}
                className="h-9 rounded-lg border border-red-200 bg-white px-2 text-xs"
                aria-label="Filter flagged questions by subject"
              >
                <option value="">All subjects</option>
                {Array.from(
                  new Set(
                    questionOptionImpact.data
                      .map(item => item.subjectName)
                      .filter(Boolean)
                  )
                )
                  .sort()
                  .map(subject => (
                    <option key={subject} value={subject}>
                      {subject}
                    </option>
                  ))}
              </select>
              <select
                value={impactDifficulty}
                onChange={event => setImpactDifficulty(event.target.value)}
                className="h-9 rounded-lg border border-red-200 bg-white px-2 text-xs"
                aria-label="Filter flagged questions by difficulty"
              >
                <option value="">All difficulty levels</option>
                {Array.from(
                  new Set(
                    questionOptionImpact.data.map(item => item.difficulty)
                  )
                )
                  .sort()
                  .map(level => (
                    <option key={level} value={level}>
                      {level}
                    </option>
                  ))}
              </select>
              <select
                value={impactSort}
                onChange={event =>
                  setImpactSort(event.target.value as typeof impactSort)
                }
                className="h-9 rounded-lg border border-red-200 bg-white px-2 text-xs"
                aria-label="Sort flagged questions"
              >
                <option value="subject">Sort by subject</option>
                <option value="difficulty">Sort by difficulty</option>
                <option value="recent">Sort by newest</option>
              </select>
            </div>
            <div className="mt-3 space-y-2">
              {questionOptionImpact.data.slice(0, 20).map(item => (
                <div
                  key={item.id}
                  className="rounded-lg border border-red-200 bg-white p-3"
                >
                  <div className="flex items-start gap-2">
                    <input
                      type="checkbox"
                      checked={selectedImpactIds.includes(item.id)}
                      onChange={event =>
                        setSelectedImpactIds(current =>
                          event.target.checked
                            ? Array.from(new Set([...current, item.id]))
                            : current.filter(id => id !== item.id)
                        )
                      }
                      aria-label={`Select affected question ${item.question}`}
                      className="mt-1 h-4 w-4 rounded border-red-300"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <p className="min-w-0 flex-1 text-sm font-bold text-slate-800">
                          {item.question}
                        </p>
                        <span className="rounded-full bg-red-100 px-2 py-1 text-[10px] font-black uppercase text-red-800">
                          {item.optionCount} options · {item.excessOptions} over
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-600">
                        {item.subjectName || "Subject not set"} ·{" "}
                        {item.className || "Class not set"} · {item.difficulty}{" "}
                        · {item.status}
                      </p>
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        className="mt-2 h-8 px-2 text-xs"
                        onClick={() =>
                          setPendingRepair({
                            recordIds: [item.id],
                            mode: "trim",
                          })
                        }
                      >
                        Preview repair
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-red-200 pt-3">
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={
                  !selectedImpactIds.length ||
                  repairQuestionOptionImpact.isPending
                }
                onClick={() =>
                  setPendingRepair({
                    recordIds: selectedImpactIds,
                    mode: "trim",
                  })
                }
              >
                Trim selected
              </Button>
              <Button
                type="button"
                size="sm"
                disabled={
                  !selectedImpactIds.length ||
                  repairQuestionOptionImpact.isPending
                }
                onClick={() =>
                  setPendingRepair({
                    recordIds: selectedImpactIds,
                    mode: "reassign",
                  })
                }
              >
                Reassign selected
              </Button>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() =>
                  setSelectedImpactIds(
                    questionOptionImpact.data.map(item => item.id)
                  )
                }
              >
                Select all
              </Button>
              {selectedImpactIds.length > 0 && (
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => setSelectedImpactIds([])}
                >
                  Clear selection
                </Button>
              )}
              <span className="text-xs text-red-900">
                {selectedImpactIds.length} selected. Reassign preserves a
                selected correct answer when it is among the excess options;
                trim clears it if it is removed.
              </span>
            </div>
            {questionOptionImpact.data.length > 20 && (
              <p className="mt-2 text-xs font-bold text-red-900">
                Showing the first 20 of {questionOptionImpact.data.length}{" "}
                flagged questions.
              </p>
            )}
          </div>
        ) : (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 text-sm text-emerald-900">
            <p className="font-bold">
              No existing questions are affected by this proposed limit.
            </p>
          </div>
        )}
        <label className="text-xs font-bold text-slate-600">
          Answer options per question
          <select
            value={questionOptionCount}
            onChange={event =>
              setQuestionOptionCount(Number(event.target.value))
            }
            className="mt-1.5 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
            aria-label="Answer options per question"
          >
            {Array.from({ length: 7 }, (_, index) => index + 2).map(count => (
              <option key={count} value={count}>
                {count} options
              </option>
            ))}
          </select>
        </label>
        <p className="text-xs leading-5 text-slate-500">
          {questionOptionSettings.isLoading
            ? "Loading current setting…"
            : `Students will see ${questionOptionCount} choices for each configured question.`}
        </p>
        <Button
          type="submit"
          disabled={updateQuestionOptionSettings.isPending}
          className="w-full rounded-xl bg-[var(--school-primary)]"
        >
          {updateQuestionOptionSettings.isPending
            ? "Saving question format…"
            : "Save question format"}
        </Button>
        {updateQuestionOptionSettings.error && (
          <p className="text-sm font-medium text-red-700" role="alert">
            {updateQuestionOptionSettings.error.message}
          </p>
        )}
        {repairHistory.filter(entry => Date.now() - entry.createdAt < 15 * 60 * 1000).length ? (
          <div
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-950"
            role="status"
          >
            <span>
              {repairHistory.filter(entry => Date.now() - entry.createdAt < 15 * 60 * 1000).length} recent repair{repairHistory.filter(entry => Date.now() - entry.createdAt < 15 * 60 * 1000).length === 1 ? "" : "s"} available for undo within 15 minutes.
            </span>
              <div className="flex flex-wrap gap-2">
                {repairHistory.filter(entry => Date.now() - entry.createdAt < 15 * 60 * 1000).map(entry => <Button key={entry.id} type="button" size="sm" variant="outline" disabled={undoQuestionOptionImpact.isPending} onClick={() => { setActiveUndoId(entry.id); if (token) undoQuestionOptionImpact.mutate({ token, changes: entry.changes }); }}>Undo {entry.mode} · {entry.changes.length}</Button>)}
              </div>
          </div>
        ) : null}
        {pendingRepair && repairPreviewRows.length ? (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="repair-preview-title"
          >
            <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3
                    id="repair-preview-title"
                    className="text-lg font-black text-[var(--school-primary)]"
                  >
                    Confirm{" "}
                    {pendingRepair.mode === "trim" ? "trim" : "reassignment"}
                  </h3>
                  <p className="mt-1 text-sm leading-5 text-slate-600">
                    Review the before-and-after options for{" "}
                    {repairPreviewRows.length} selected question
                    {repairPreviewRows.length === 1 ? "" : "s"} before applying
                    this change.
                  </p>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setPendingRepair(null)}
                  aria-label="Close repair preview"
                >
                  Close
                </Button>
              </div>
              <div className="mt-4 space-y-3">
                {repairPreviewRows.map(item => {
                  const after = previewRepairOptions(item, pendingRepair.mode);
                  return (
                    <div
                      key={item.id}
                      className="rounded-xl border border-slate-200 p-3"
                    >
                      <p className="font-bold text-slate-800">
                        {item.question}
                      </p>
                      {pendingRepair.mode === "trim" && item.correctOption !== null && item.correctOption >= questionOptionCount && (
                        <div className="mt-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800" role="alert">
                          <p className="font-bold">Warning: the current correct answer is among the options that would be trimmed.</p>
                          <label className="mt-2 block font-semibold">Choose the replacement correct answer
                            <select className="mt-1 h-9 w-full rounded-lg border border-red-200 bg-white px-2 text-xs text-slate-800" value={replacementCorrectOptions[item.id] ?? ""} onChange={event => setReplacementCorrectOptions(current => ({ ...current, [item.id]: Number(event.target.value) }))}>
                              <option value="">Select an answer</option>
                              {item.options.slice(0, questionOptionCount).map((option, index) => <option key={`${item.id}-replacement-${index}`} value={index}>{String.fromCharCode(65 + index)}. {option}</option>)}
                            </select>
                          </label>
                        </div>
                      )}
                      <div className="mt-2 grid gap-3 md:grid-cols-2">
                        <div>
                          <p className="text-[10px] font-black uppercase tracking-wide text-slate-500">
                            Before · {item.options.length} options
                          </p>
                          <div className="mt-1 flex flex-wrap gap-1.5">
                            {item.options.map((option, index) => (
                              <span
                                key={`${item.id}-before-${index}`}
                                className={`rounded-md px-2 py-1 text-xs ${index === item.correctOption ? "bg-emerald-100 font-bold text-emerald-900" : "bg-slate-100 text-slate-700"}`}
                              >
                                {String.fromCharCode(65 + index)}. {option}
                              </span>
                            ))}
                          </div>
                        </div>
                        <div>
                          <p className="text-[10px] font-black uppercase tracking-wide text-amber-700">
                            After · {after.options.length} options
                          </p>
                          <div className="mt-1 flex flex-wrap gap-1.5">
                            {after.options.map((option, index) => (
                              <span
                                key={`${item.id}-after-${index}`}
                                className={`rounded-md px-2 py-1 text-xs ${index === after.correctOption ? "bg-emerald-100 font-bold text-emerald-900" : "bg-amber-50 text-amber-900"}`}
                              >
                                {String.fromCharCode(65 + index)}. {option}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="mt-5 flex flex-wrap justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setPendingRepair(null)}
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  disabled={!token || repairQuestionOptionImpact.isPending}
                  onClick={() =>
                    token &&
                    repairQuestionOptionImpact.mutate({
                      token,
                      recordIds: pendingRepair.recordIds,
                      proposedOptionCount: questionOptionCount,
                      mode: pendingRepair.mode,
                      replacementCorrectOptions: Object.fromEntries(Object.entries(replacementCorrectOptions).map(([id, option]) => [String(id), option])),
                    })
                  }
                >
                  {repairQuestionOptionImpact.isPending
                    ? "Applying…"
                    : `Confirm ${pendingRepair.mode === "trim" ? "trim" : "reassignment"}`}
                </Button>
              </div>
            </div>
          </div>
        ) : null}
      </form>
    ) : null;
  const questionOptionRepairHistoryPanel = page.recordType === "Settings" && canReview ? (
    <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm" aria-labelledby="question-repair-history-title">
      <div className="flex flex-wrap items-center justify-between gap-3"><div><p id="question-repair-history-title" className="text-sm font-black text-[var(--school-primary)]">Question repair audit history</p><p className="mt-1 text-xs text-slate-500">Administrator actions, affected question IDs, actors, and timestamps.</p></div><Button type="button" size="sm" variant="outline" onClick={() => void questionOptionRepairHistory.refetch()}>Refresh history</Button></div>
      <div className="mt-3 grid gap-2 sm:grid-cols-4">
        <input value={repairHistoryActor} onChange={event => setRepairHistoryActor(event.target.value.replace(/[^0-9]/g, ""))} inputMode="numeric" placeholder="Actor ID" aria-label="Filter repair history by actor ID" className="h-9 rounded-lg border border-slate-200 bg-white px-2 text-xs" />
        <select value={repairHistoryAction} onChange={event => setRepairHistoryAction(event.target.value as "all" | "repair" | "undo")} aria-label="Filter repair history by action" className="h-9 rounded-lg border border-slate-200 bg-white px-2 text-xs"><option value="all">All actions</option><option value="repair">Bulk repairs</option><option value="undo">Undos</option></select>
        <input type="date" value={repairHistoryFrom} onChange={event => setRepairHistoryFrom(event.target.value)} aria-label="Repair history from date" className="h-9 rounded-lg border border-slate-200 bg-white px-2 text-xs" />
        <input type="date" value={repairHistoryTo} onChange={event => setRepairHistoryTo(event.target.value)} aria-label="Repair history to date" className="h-9 rounded-lg border border-slate-200 bg-white px-2 text-xs" />
      </div>
      <div className="mt-3 space-y-2">{questionOptionRepairHistory.isLoading ? <p className="text-xs text-slate-500">Loading repair history…</p> : questionOptionRepairHistory.data?.length ? questionOptionRepairHistory.data.map(event => { const metadata = event.metadata as { recordIds?: number[]; mode?: string; updated?: number; restored?: number }; return <div key={event.id} className="rounded-xl border border-slate-100 bg-slate-50 p-3 text-xs"><p className="font-bold text-slate-800">{event.eventType.includes("undo") ? "Repair undone" : "Questions repaired"} · {event.actorName ?? "Unknown administrator"}</p><p className="mt-1 text-slate-600">{new Date(event.createdAt).toLocaleString()} · {metadata.mode ? `Mode: ${metadata.mode} · ` : ""}{metadata.recordIds?.length ?? metadata.restored ?? metadata.updated ?? 0} question records</p><p className="mt-1 break-words text-slate-500">Question IDs: {(metadata.recordIds ?? []).join(", ") || "Recorded in event details"}</p></div> }) : <p className="text-xs text-slate-500">No question repair events recorded yet.</p>}</div>
    </section>
  ) : null;
  const roleManagementPanel =
    page.recordType === "Settings" &&
    ["super_admin", "admin"].includes(user.role) ? (
      <RoleManagementPanel />
    ) : null;
  const reportTemplatePanel =
    page.recordType === "Settings" &&
    ["super_admin", "admin"].includes(user.role) ? (
      <ReportCardTemplatePanel />
    ) : null;
  const reviewReasonsForm =
    page.recordType === "Settings" &&
    ["super_admin", "admin"].includes(user.role) ? (
      <form
        className="mt-5 space-y-3 rounded-2xl border border-violet-100 bg-violet-50/70 p-4"
        onSubmit={event => {
          event.preventDefault();
          if (token)
            updateReviewReasons.mutate({
              token,
              reasons: customReviewReasons
                .split("\n")
                .map(reason => reason.trim())
                .filter(Boolean),
            });
        }}
      >
        <div>
          <p className="text-sm font-black text-[var(--school-primary)]">
            Reviewer rejection reasons
          </p>
          <p className="mt-1 text-xs leading-5 text-slate-600">
            Add one common reason per line. These options appear in the approval
            reviewer modal for your school.
          </p>
        </div>
        <textarea
          value={customReviewReasons}
          onChange={event => setCustomReviewReasons(event.target.value)}
          className="min-h-32 w-full rounded-xl border border-slate-200 bg-white p-3 text-sm"
          aria-label="Common reviewer rejection reasons"
          placeholder="Needs correction\nIncomplete evidence"
        />
        <Button
          type="submit"
          disabled={updateReviewReasons.isPending}
          className="rounded-xl bg-[var(--school-primary)]"
        >
          {updateReviewReasons.isPending
            ? "Saving reasons…"
            : "Save reviewer reasons"}
        </Button>
        {updateReviewReasons.error && (
          <p className="text-sm font-medium text-red-700" role="alert">
            {updateReviewReasons.error.message}
          </p>
        )}
      </form>
    ) : null;
  const brandForm =
    page.recordType === "SchoolBrandSettings" && canReview ? (
      <form
        className="mt-5 space-y-4 rounded-2xl bg-emerald-50/70 p-4"
        onSubmit={event => {
          event.preventDefault();
          if (token)
            updateBrand.mutate({
              token,
              brandScheme: brandScheme as
                | "monochromatic"
                | "triadic"
                | "analogous"
                | "complementary"
                | "polyadic",
              primaryColor,
              accentColor,
              logoUrl,
              stampUrl,
              signatureUrl,
              address: schoolAddress,
              email: schoolEmail,
              phone: schoolPhone,
              latitude: schoolLatitude ? Number(schoolLatitude) : null,
              longitude: schoolLongitude ? Number(schoolLongitude) : null,
            });
        }}
      >
        <p className="text-sm font-black text-[var(--school-primary)]">
          School identity & brand
        </p>
        <p className="text-xs leading-5 text-slate-600">
          Logo, address, contact details, and coordinates appear across the
          authenticated school portal.
        </p>
        <input
          value={schoolAddress}
          onChange={event => setSchoolAddress(event.target.value)}
          className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
          placeholder="School address"
          aria-label="School address"
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <input
            value={schoolEmail}
            onChange={event => setSchoolEmail(event.target.value)}
            type="email"
            className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
            placeholder="School email address"
            aria-label="School email address"
          />
          <input
            value={schoolPhone}
            onChange={event => setSchoolPhone(event.target.value)}
            className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
            placeholder="School phone number"
            aria-label="School phone number"
          />
        </div>
        <select
          value={brandScheme}
          onChange={event => setBrandScheme(event.target.value)}
          className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
        >
          <option value="monochromatic">Monochromatic</option>
          <option value="triadic">Triadic</option>
          <option value="analogous">Analogous</option>
          <option value="complementary">Complementary</option>
          <option value="polyadic">Polyadic</option>
        </select>
        <div className="grid grid-cols-2 gap-3">
          <input
            type="color"
            value={primaryColor}
            onChange={event => setPrimaryColor(event.target.value)}
            className="h-10 w-full rounded-xl"
            aria-label="Primary school colour"
          />
          <input
            type="color"
            value={accentColor}
            onChange={event => setAccentColor(event.target.value)}
            className="h-10 w-full rounded-xl"
            aria-label="Accent school colour"
          />
        </div>
        <SchoolLogoUpload
          onUploaded={url => {
            setLogoUrl(url);
            setActionNotice(
              "School logo uploaded. Save the school profile to keep the updated identity settings together."
            );
          }}
        />
        <div className="grid gap-3 md:grid-cols-2">
          <div>
            <SchoolBrandAssetUpload
              assetType="stamp"
              onUploaded={url => {
                setStampUrl(url);
                setActionNotice(
                  "School stamp uploaded. It remains optional until you save the school profile."
                );
              }}
            />
            <input
              value={stampUrl}
              readOnly
              type="url"
              className="mt-2 h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm"
              placeholder="Optional uploaded school stamp URL"
              aria-label="Uploaded school stamp URL"
            />
          </div>
          <div>
            <SchoolBrandAssetUpload
              assetType="signature"
              onUploaded={url => {
                setSignatureUrl(url);
                setActionNotice(
                  "School signature uploaded. It remains optional until you save the school profile."
                );
              }}
            />
            <input
              value={signatureUrl}
              readOnly
              type="url"
              className="mt-2 h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm"
              placeholder="Optional uploaded school signature URL"
              aria-label="Uploaded school signature URL"
            />
          </div>
        </div>
        <input
          value={logoUrl}
          readOnly
          type="url"
          className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm"
          placeholder="Uploaded logo URL"
          aria-label="Uploaded school logo URL"
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <input
            value={schoolLatitude}
            onChange={event => setSchoolLatitude(event.target.value)}
            type="number"
            step="0.0000001"
            min="-90"
            max="90"
            className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
            placeholder="Latitude"
            aria-label="School latitude"
          />
          <input
            value={schoolLongitude}
            onChange={event => setSchoolLongitude(event.target.value)}
            type="number"
            step="0.0000001"
            min="-180"
            max="180"
            className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
            placeholder="Longitude"
            aria-label="School longitude"
          />
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={detectSchoolLocation}
          className="w-full rounded-xl"
        >
          Detect current school location
        </Button>
        <SchoolMapPreview
          latitude={schoolLatitude}
          longitude={schoolLongitude}
        />
        <Button
          type="submit"
          disabled={updateBrand.isPending}
          className="w-full rounded-xl bg-[var(--school-primary)]"
        >
          {updateBrand.isPending ? "Saving brand…" : "Save school brand"}
        </Button>
        {updateBrand.error && (
          <p className="text-sm font-medium text-red-700">
            {updateBrand.error.message}
          </p>
        )}
      </form>
    ) : null;
  const admissionManagementPanel =
    page.recordType === "PublicAdmissionSubmission" &&
    pageId.startsWith("supplemental-admin-admission-") &&
    canReview ? (
      <AdmissionManagementPanel
        mode={
          pageId.includes("accept-admission")
            ? "accept"
            : pageId.includes("reject-admission")
              ? "reject"
              : "requests"
        }
      />
    ) : null;
  const resultCheckerManagementPanel =
    page.recordType === "ResultCheckerPin" && canReview ? (
      <ResultCheckerManagementPanel />
    ) : null;
  const notificationManagementPanel =
    page.recordType === "NotificationRule" && canReview ? (
      <NotificationManagementPanel />
    ) : null;
  const delegationForm =
    page.recordType === "AdminPermissions" ? (
      user.role === "super_admin" ? (
        <div className="mt-5 space-y-5 rounded-2xl border border-emerald-100 bg-emerald-50/70 p-4">
          <div>
            <p className="text-sm font-black text-[var(--school-primary)]">
              Delegate an administrator
            </p>
            <p className="mt-1 text-sm leading-5 text-slate-600">
              Create an additional administrator and assign the responsibility
              profile that matches their school duties. Only the super
              administrator can perform this action.
            </p>
          </div>
          <form
            className="grid gap-3"
            onSubmit={event => {
              event.preventDefault();
              if (token)
                createDelegatedAdmin.mutate({
                  token,
                  name: delegateName,
                  username: delegateUsername,
                  email: delegateEmail || undefined,
                  password: delegatePassword,
                  role: "admin",
                  permissionProfile: delegateProfile,
                });
            }}
          >
            <input
              required
              value={delegateName}
              onChange={event => setDelegateName(event.target.value)}
              className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
              placeholder="Administrator full name"
            />
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <input
                  required
                  value={delegateUsername}
                  onChange={event => setDelegateUsername(event.target.value)}
                  className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
                  placeholder="Username"
                  aria-label="Administrator username"
                />
                {usernameAvailabilityInput.length >= 3 && (
                  <p
                    className={`mt-1 text-xs font-semibold ${usernameAvailability.isLoading ? "text-slate-500" : usernameAvailability.data?.available ? "text-emerald-700" : "text-red-700"}`}
                    role="status"
                  >
                    {usernameAvailability.isLoading
                      ? "Checking username…"
                      : usernameAvailability.data?.available
                        ? "Username is available"
                        : "Username is already in use"}
                  </p>
                )}
              </div>
              <input
                required
                minLength={8}
                value={delegatePassword}
                onChange={event => setDelegatePassword(event.target.value)}
                type="password"
                className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
                placeholder="Temporary password"
              />
            </div>
            <div>
              <input
                value={delegateEmail}
                onChange={event => setDelegateEmail(event.target.value)}
                type="email"
                className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
                placeholder="Email address (optional)"
                aria-label="Administrator email address"
              />
              {emailAvailability.data?.duplicate && (
                <p
                  className="mt-1 text-xs font-semibold text-amber-700"
                  role="status"
                >
                  This email is already linked to another portal account.
                </p>
              )}
            </div>
            <label className="text-xs font-bold text-slate-600">
              Permission profile
              <select
                value={delegateProfile}
                onChange={event =>
                  setDelegateProfile(
                    event.target.value as typeof delegateProfile
                  )
                }
                className="mt-1.5 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
              >
                <option value="school_admin">School administration</option>
                <option value="academic_admin">Academic administration</option>
                <option value="finance_admin">Finance administration</option>
                <option value="admissions_admin">
                  Admissions administration
                </option>
                <option value="operations_admin">
                  Operations administration
                </option>
                <option value="people_admin">
                  People and roles administration
                </option>
                <option value="communications_admin">
                  Communication administration
                </option>
              </select>
            </label>
            <Button
              type="submit"
              disabled={createDelegatedAdmin.isPending}
              className="rounded-xl bg-[var(--school-primary)]"
            >
              {createDelegatedAdmin.isPending
                ? "Creating administrator…"
                : "Create delegated administrator"}
            </Button>
            {createDelegatedAdmin.error && (
              <p className="text-sm font-medium text-red-700">
                {createDelegatedAdmin.error.message}
              </p>
            )}
          </form>
          <div className="border-t border-emerald-100 pt-4">
            <p className="text-xs font-black uppercase tracking-[.14em] text-slate-500">
              Delegated administrators
            </p>
            {delegatedAdmins.isLoading ? (
              <Skeleton className="mt-3 h-16 rounded-xl" />
            ) : delegatedAdmins.data?.length ? (
              <div className="mt-3 space-y-2">
                {delegatedAdmins.data.map(delegate => (
                  <div
                    key={delegate.id}
                    className="brand-tile flex flex-wrap items-center justify-between gap-2 rounded-xl border p-3"
                  >
                    <div>
                      <p className="font-bold text-slate-800">
                        {delegate.name}
                      </p>
                      <p className="text-xs text-slate-500">
                        {delegate.username} · {delegate.role.replace("_", " ")}
                      </p>
                    </div>
                    <Badge variant="outline" className="capitalize">
                      {delegate.permissionProfile.replaceAll("_", " ")}
                    </Badge>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-3 text-sm leading-6 text-slate-600">
                No delegated administrator accounts have been created yet.
              </p>
            )}
          </div>
        </div>
      ) : (
        <div className="mt-5 rounded-2xl bg-amber-50 p-4 text-sm leading-6 text-amber-900">
          Only the school super administrator can create delegated administrator
          accounts or assign permission profiles.
        </div>
      )
    ) : null;
  const planningPanel = (
    <>
      {canReview && page.section === "approvals" && (
        <div className="mt-5 rounded-2xl border border-violet-100 bg-violet-50/70 p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-black text-[var(--school-primary)]">
                Bulk approval actions
              </p>
              <p className="mt-1 text-xs leading-5 text-slate-600">
                Select pending items from this school workspace, then apply one
                reviewed status with an audit event.
              </p>
            </div>
            <Button
              size="sm"
              disabled={!selectedApprovalIds.length || bulkApproval.isPending}
              onClick={() => {
                if (
                  token &&
                  selectedApprovalIds.length &&
                  window.confirm(
                    `Update ${selectedApprovalIds.length} selected approval item(s)?`
                  )
                )
                  bulkApproval.mutate({
                    token,
                    recordIds: selectedApprovalIds,
                    status: "approved",
                  });
              }}
            >
              {bulkApproval.isPending
                ? "Updating…"
                : `Approve selected (${selectedApprovalIds.length})`}
            </Button>
          </div>
          <div className="mt-3 space-y-2">
            {records.data
              ?.filter(record =>
                ["pending", "submitted"].includes(record.status)
              )
              .map(record => (
                <label
                  key={record.id}
                  className="flex items-center gap-3 rounded-xl bg-white p-3 text-sm"
                >
                  <input
                    type="checkbox"
                    checked={selectedApprovalIds.includes(record.id)}
                    onChange={event =>
                      setSelectedApprovalIds(ids =>
                        event.target.checked
                          ? [...ids, record.id]
                          : ids.filter(id => id !== record.id)
                      )
                    }
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-bold text-slate-800">
                      {record.title}
                    </span>
                    <span className="text-xs text-slate-500">
                      {record.recordType} · {record.status}
                    </span>
                  </span>
                </label>
              )) ?? (
              <p className="text-sm text-slate-600">
                No pending approvals in this workspace.
              </p>
            )}
          </div>
        </div>
      )}
      {canCreate && /timetable/i.test(page.recordType) && (
        <form
          className="mt-5 rounded-2xl border border-sky-100 bg-sky-50/70 p-4"
          onSubmit={event => {
            event.preventDefault();
            if (token)
              timetableCheck.mutate({
                token,
                entries: [
                  {
                    teacher: timetableTeacher,
                    className: timetableClass,
                    room: timetableRoom,
                    day: "Monday",
                    period: "1",
                  },
                  {
                    teacher: timetableTeacher,
                    className: timetableClass,
                    room: timetableRoom,
                    day: "Monday",
                    period: "1",
                  },
                ],
              });
          }}
        >
          <p className="text-sm font-black text-[var(--school-primary)]">
            Timetable conflict check
          </p>
          <p className="mt-1 text-xs leading-5 text-slate-600">
            Check teacher, class, room, day, and period collisions before saving
            a timetable entry.
          </p>
          <div className="mt-3 grid gap-2 sm:grid-cols-3">
            <input
              required
              value={timetableTeacher}
              onChange={event => setTimetableTeacher(event.target.value)}
              className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm"
              placeholder="Teacher"
            />
            <input
              required
              value={timetableClass}
              onChange={event => setTimetableClass(event.target.value)}
              className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm"
              placeholder="Class"
            />
            <input
              value={timetableRoom}
              onChange={event => setTimetableRoom(event.target.value)}
              className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm"
              placeholder="Room (optional)"
            />
          </div>
          <Button
            type="submit"
            size="sm"
            className="mt-3"
            disabled={timetableCheck.isPending}
          >
            {timetableCheck.isPending ? "Checking…" : "Check conflicts"}
          </Button>
          {timetableConflictNotice && (
            <p
              className="mt-2 text-sm font-semibold text-slate-700"
              role="status"
            >
              {timetableConflictNotice}
            </p>
          )}
        </form>
      )}
      {canCreate && page.section === "finance" && (
        <form
          className="mt-5 rounded-2xl border border-amber-100 bg-amber-50/70 p-4"
          onSubmit={event => {
            event.preventDefault();
            if (token)
              installmentPlan.mutate({
                token,
                studentName: installmentStudent,
                invoiceTitle: installmentTitle,
                totalKobo: Math.round(Number(installmentTotal) * 100),
                installments: [
                  {
                    dueDate: new Date().toISOString().slice(0, 10),
                    amountKobo: Math.round(Number(installmentFirst) * 100),
                  },
                  {
                    dueDate: new Date(Date.now() + 30 * 86400000)
                      .toISOString()
                      .slice(0, 10),
                    amountKobo: Math.round(Number(installmentSecond) * 100),
                  },
                ],
              });
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-black text-[var(--school-primary)]">
              Fee installment planner
            </p>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  downloadSvgChart(
                    "fee-installment-chart",
                    "fee-installment-plan.svg"
                  );
                  setActionNotice("SVG chart downloaded.");
                }}
              >
                Image
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  printChart("fee-installment-chart", "Fee installment plan");
                  setActionNotice("Print/PDF export opened.");
                }}
              >
                PDF / print
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  void downloadPngChart(
                    "fee-installment-chart",
                    "fee-installment-plan.png"
                  );
                  setActionNotice("PNG chart download started.");
                }}
              >
                PNG
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  const rows = [
                    {
                      installment: "First",
                      amount: Number(installmentFirst) || 0,
                    },
                    {
                      installment: "Second",
                      amount: Number(installmentSecond) || 0,
                    },
                  ];
                  downloadCsv(rows, "fee-installment-plan.csv");
                  downloadXlsx(rows, "fee-installment-plan.xlsx");
                  setActionNotice("CSV and XLSX data downloaded.");
                }}
              >
                CSV
              </Button>
            </div>
          </div>
          <p className="mt-1 text-xs leading-5 text-slate-600">
            Save a two-step payment plan whose installments must equal the
            invoice total.
          </p>
          {(Number(installmentFirst) > 0 || Number(installmentSecond) > 0) && (
            <div
              id="fee-installment-chart"
              className="mt-3 h-36"
              role="img"
              aria-label="Interactive fee installment amount chart"
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={[
                    { name: "First", amount: Number(installmentFirst) || 0 },
                    { name: "Second", amount: Number(installmentSecond) || 0 },
                  ]}
                >
                  <CartesianGrid
                    vertical={false}
                    strokeDasharray="3 3"
                    stroke="#eadfca"
                  />
                  <XAxis dataKey="name" tickLine={false} axisLine={false} />
                  <YAxis
                    tickFormatter={value => `₦${value}`}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip
                    formatter={(value: number) => [
                      `₦${value.toLocaleString()}`,
                      "Planned amount",
                    ]}
                  />
                  <Bar
                    dataKey="amount"
                    name="Planned amount"
                    fill="var(--school-accent)"
                    radius={[7, 7, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            <input
              required
              value={installmentStudent}
              onChange={event => setInstallmentStudent(event.target.value)}
              className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm"
              placeholder="Student name"
            />
            <input
              required
              value={installmentTitle}
              onChange={event => setInstallmentTitle(event.target.value)}
              className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm"
              placeholder="Invoice title"
            />
            <input
              required
              type="number"
              min="1"
              step="0.01"
              value={installmentTotal}
              onChange={event => setInstallmentTotal(event.target.value)}
              className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm"
              placeholder="Total amount (₦)"
            />
            <input
              required
              type="number"
              min="0.01"
              step="0.01"
              value={installmentFirst}
              onChange={event => setInstallmentFirst(event.target.value)}
              className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm"
              placeholder="First installment (₦)"
            />
            <input
              required
              type="number"
              min="0.01"
              step="0.01"
              value={installmentSecond}
              onChange={event => setInstallmentSecond(event.target.value)}
              className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm"
              placeholder="Second installment (₦)"
            />
          </div>
          <Button
            type="submit"
            size="sm"
            className="mt-3"
            disabled={installmentPlan.isPending}
          >
            {installmentPlan.isPending ? "Saving…" : "Save installment plan"}
          </Button>
          {installmentNotice && (
            <p
              className="mt-2 text-sm font-semibold text-slate-700"
              role="status"
            >
              {installmentNotice}
            </p>
          )}
        </form>
      )}
      {/attendance/i.test(page.recordType) && (
        <div className="mt-5 rounded-2xl border border-red-100 bg-red-50/70 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-black text-[var(--school-primary)]">
              Attendance-risk alerts
            </p>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  downloadSvgChart(
                    "attendance-risk-chart",
                    "attendance-risk.svg"
                  );
                  setActionNotice("SVG chart downloaded.");
                }}
              >
                Image
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  printChart("attendance-risk-chart", "Attendance-risk report");
                  setActionNotice("Print/PDF export opened.");
                }}
              >
                PDF / print
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  void downloadPngChart(
                    "attendance-risk-chart",
                    "attendance-risk.png"
                  );
                  setActionNotice("PNG chart download started.");
                }}
              >
                PNG
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  const rows = (attendanceRisk.data?.risks ?? []).map(item => ({
                    student: item.studentName,
                    absent: item.absent,
                    late: item.late,
                    present: item.present,
                    risk: item.risk,
                  }));
                  downloadCsv(rows, "attendance-risk.csv");
                  downloadXlsx(rows, "attendance-risk.xlsx");
                  setActionNotice("CSV and XLSX data downloaded.");
                }}
              >
                CSV
              </Button>
            </div>
          </div>
          <p className="mt-1 text-xs leading-5 text-slate-600">
            Transparent threshold: 3 absences or 20% absence rate is high risk.
          </p>
          {attendanceRisk.data?.risks.length ? (
            <div
              id="attendance-risk-chart"
              className="mt-3 h-44"
              role="img"
              aria-label="Interactive attendance risk chart"
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={attendanceRisk.data.risks.map(item => ({
                    name: item.studentName,
                    absent: item.absent,
                    late: item.late,
                    present: item.present,
                  }))}
                  margin={{ top: 6, right: 8, left: -22, bottom: 0 }}
                >
                  <CartesianGrid
                    vertical={false}
                    strokeDasharray="3 3"
                    stroke="#ead9d5"
                  />
                  <XAxis
                    dataKey="name"
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 10 }}
                  />
                  <YAxis
                    allowDecimals={false}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip />
                  <Legend />
                  <Bar
                    dataKey="absent"
                    name="Absent"
                    fill="var(--school-danger)"
                    radius={[5, 5, 0, 0]}
                  />
                  <Bar
                    dataKey="late"
                    name="Late"
                    fill="var(--school-warning)"
                    radius={[5, 5, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : null}
          {attendanceRisk.isLoading ? (
            <Skeleton className="mt-3 h-10 rounded-xl" />
          ) : attendanceRisk.data?.risks.length ? (
            <div className="mt-3 space-y-2">
              {attendanceRisk.data.risks.map(item => (
                <div key={item.studentName} className="rounded-xl bg-white p-3">
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-bold text-slate-800">
                      {item.studentName}
                    </p>
                    <span className="text-xs font-black uppercase text-red-700">
                      {item.risk}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    {item.absent} absent · {item.late} late · {item.present}{" "}
                    present
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-3 rounded-xl bg-white p-3 text-sm text-slate-600">
              No attendance-risk alerts in the current view.
            </p>
          )}
        </div>
      )}
      {staffExpiry.data && (
        <div className="mt-5 rounded-2xl border border-orange-100 bg-orange-50/70 p-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-black text-[var(--school-primary)]">
                HR expiry and exception queue
              </p>
              <p className="mt-1 text-xs leading-5 text-slate-600">
                Documents due within 30 days or already expired.
              </p>
            </div>
            <Badge variant="outline">
              {staffExpiry.data.exceptions.length}
            </Badge>
          </div>
          {staffExpiry.data.exceptions.length ? (
            <div className="mt-3 space-y-2">
              {staffExpiry.data.exceptions.map(item => (
                <div key={item.id} className="rounded-xl bg-white p-3">
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-bold text-slate-800">{item.staffName}</p>
                    <span className="text-xs font-black uppercase text-orange-700">
                      {item.status.replace("_", " ")}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    {item.documentType} ·{" "}
                    {item.daysRemaining === null
                      ? "No expiry date"
                      : `${item.daysRemaining} days remaining`}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-3 rounded-xl bg-white p-3 text-sm text-slate-600">
              No document expiry exceptions require attention.
            </p>
          )}
        </div>
      )}
      {managementReport.data && (
        <div className="mt-5 rounded-2xl border border-slate-100 bg-slate-50 p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-black text-[var(--school-primary)]">
                Printable management report
              </p>
              <p className="mt-1 text-xs text-slate-600">
                {managementReport.data.count} records with a chronological
                operational snapshot.
              </p>
            </div>
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                const url = URL.createObjectURL(
                  new Blob([managementReport.data.csv], {
                    type: "text/csv;charset=utf-8",
                  })
                );
                const link = document.createElement("a");
                link.href = url;
                link.download = managementReport.data.fileName;
                link.click();
                URL.revokeObjectURL(url);
              }}
            >
              Download CSV · XLSX
            </Button>
          </div>
          <button
            type="button"
            className="mt-3 text-xs font-bold text-[var(--school-primary)] underline"
            onClick={() => window.print()}
          >
            Print this report
          </button>
        </div>
      )}
    </>
  );
  return (
    <>
      <ModuleTrail moduleId={page.section} />
      {planningPanel}
      <section className="overflow-hidden rounded-[28px] border border-slate-100 bg-white shadow-sm">
        <div className="brand-workspace-hero border-b p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-5">
            <div>
              <span className="text-[10px] font-black uppercase tracking-[.18em] text-[var(--school-accent)]">
                Preserved workflow
              </span>
              <h2 className="mt-3 text-3xl font-black tracking-tight text-[var(--school-primary)]">
                {page.title}
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
                {page.summary}
              </p>
            </div>
            <Badge className="border-0 bg-[var(--school-primary)] px-3 py-1.5 text-white hover:bg-[var(--school-primary)]">
              {page.recordType}
            </Badge>
          </div>
        </div>
        <div className="grid gap-8 p-6 lg:grid-cols-[.85fr_1.15fr] sm:p-8">
          <div>
            <h3 className="text-lg font-black text-slate-800">
              Create a new entry
            </h3>
            <p className="mt-1 text-sm leading-6 text-slate-500">
              This action writes a durable record to the Node.js portal database
              and creates an audit event.
            </p>
            {actionNotice && (
              <p
                className="mt-4 rounded-xl bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-900"
                role="status"
              >
                {actionNotice}
              </p>
            )}
            {accountSettingsForm}
            {academicSettingsForm}
            {lessonNoteFormatForm}
            {questionOptionSettingsForm}
            {questionOptionRepairHistoryPanel}
            {roleManagementPanel}
            {reportTemplatePanel}
            {reviewReasonsForm}
            {brandForm}
            {delegationForm}
            {admissionManagementPanel}
            {schoolDetailsPanel}
            {operationalFeaturePanel}
            {resultCheckerManagementPanel}
            {notificationManagementPanel}
            {page.recordType === "Settings" && ["super_admin", "admin"].includes(user.role) ? <SidebarOrderSettingsPanel userId={user.id} role={user.role as "super_admin" | "admin"} /> : null}
            {canCreate ? (
              <form className="mt-5 space-y-4" onSubmit={save}>
                <input
                  value={title}
                  onChange={event => setTitle(event.target.value)}
                  className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none ring-[var(--school-primary)] transition focus:ring-2"
                  placeholder={`Title for ${page.title}`}
                  required
                />
                {needsAmount && (
                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-600">
                      Amount (₦)
                    </label>
                    <input
                      value={amount}
                      onChange={event => setAmount(event.target.value)}
                      inputMode="decimal"
                      type="number"
                      min="0"
                      step="0.01"
                      className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none ring-[var(--school-primary)] transition focus:ring-2"
                      placeholder="0.00"
                    />
                  </div>
                )}
                {needsDueDate && (
                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-600">
                      Relevant date
                    </label>
                    <input
                      value={dueDate}
                      onChange={event => setDueDate(event.target.value)}
                      type="date"
                      className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none ring-[var(--school-primary)] transition focus:ring-2"
                    />
                  </div>
                )}
                <textarea
                  value={note}
                  onChange={event => setNote(event.target.value)}
                  className="min-h-28 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none ring-[var(--school-primary)] transition focus:ring-2"
                  placeholder="Details, note, or supporting information"
                />
                <Button
                  type="submit"
                  disabled={create.isPending}
                  className="rounded-xl bg-[var(--school-primary)] hover:brightness-90"
                >
                  <Plus className="mr-2 h-4 w-4" />
                  {create.isPending ? "Saving…" : `Save ${page.recordType}`}
                </Button>
                {create.error && (
                  <p className="text-sm font-medium text-red-700">
                    {create.error.message}
                  </p>
                )}
              </form>
            ) : (
              <div className="mt-5 rounded-2xl bg-amber-50 p-4 text-sm leading-6 text-amber-900">
                Your role can view this preserved page but needs an
                administrator or assigned workflow role to create new records.
              </div>
            )}
          </div>
          <div>
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-black text-slate-800">
                  Saved entries
                </h3>
                <p className="text-xs text-slate-500">
                  {isStudentRecordsPage
                    ? "Manage your student register."
                    : "Recent saved workflow entries."}
                </p>
              </div>
              {isStudentRecordsPage && canCreate && (
                <Button
                  size="sm"
                  onClick={() => setShowStudentForm(true)}
                  className="rounded-xl bg-[var(--school-primary)]"
                >
                  <Plus className="mr-1 h-4 w-4" />
                  Add new student
                </Button>
              )}
              <Badge variant="outline">{visibleRecords.length}</Badge>
            </div>
            {showStudentForm && isStudentRecordsPage && (
              <div
                className="mt-4 rounded-2xl border border-emerald-100 bg-emerald-50/60 p-4"
                role="dialog"
                aria-label="Add new student"
              >
                <div className="mb-3 flex items-center justify-between">
                  <p className="font-black text-[var(--school-primary)]">
                    Add new student
                  </p>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowStudentForm(false)}
                  >
                    Close
                  </Button>
                </div>
                <form
                  className="grid gap-3 sm:grid-cols-2"
                  onSubmit={event => {
                    event.preventDefault();
                    if (token)
                      createStudent.mutate({
                        token,
                        module: page.section,
                        recordType: "Student",
                        title: studentName,
                        status: "active",
                        audience: "school",
                        payload: {
                          username: studentUsername,
                          className: studentClass,
                          phone: studentPhone,
                          address: studentAddress || null,
                          parentEmail: parentEmail || null,
                          lin: studentLin || null,
                          nin: studentNin || null,
                        },
                      });
                  }}
                >
                  <input
                    required
                    minLength={3}
                    value={studentName}
                    onChange={event => setStudentName(event.target.value)}
                    className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm"
                    placeholder="Student full name"
                  />
                  <input
                    required
                    minLength={3}
                    value={studentUsername}
                    onChange={event => setStudentUsername(event.target.value)}
                    className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm"
                    placeholder="Student ID / username"
                  />
                  <input
                    value={studentClass}
                    onChange={event => setStudentClass(event.target.value)}
                    className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm"
                    placeholder="Class"
                  />
                  <input
                    value={studentLin}
                    onChange={event => setStudentLin(event.target.value)}
                    className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm"
                    placeholder="LIN (optional)"
                    aria-label="Learner Identification Number"
                  />
                  <input
                    value={studentNin}
                    onChange={event => setStudentNin(event.target.value)}
                    className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm"
                    placeholder="NIN (optional)"
                    aria-label="National Identification Number"
                  />
                  <input
                    value={studentPhone}
                    onChange={event => setStudentPhone(event.target.value)}
                    className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm"
                    placeholder="Guardian phone"
                    aria-label="Guardian phone"
                  />
                  <input
                    value={studentAddress}
                    onChange={event => setStudentAddress(event.target.value)}
                    className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm sm:col-span-2"
                    placeholder="Student home address (optional)"
                    aria-label="Student home address"
                  />
                  <input
                    type="email"
                    value={parentEmail}
                    onChange={event => setParentEmail(event.target.value)}
                    className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm"
                    placeholder="Parent email address (optional)"
                    aria-label="Parent email address"
                  />
                  <label className="text-xs font-bold text-slate-600">
                    Student profile picture (optional)
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={event =>
                        setStudentProfileFile(event.target.files?.[0] ?? null)
                      }
                      className="mt-1.5 block h-10 w-full rounded-xl bg-white px-3 py-2 text-xs"
                      aria-label="Student profile picture"
                    />
                  </label>
                  <Button
                    type="submit"
                    disabled={
                      createStudent.isPending || uploadStudentProfile.isPending
                    }
                    className="rounded-xl bg-[var(--school-primary)] sm:col-span-2"
                  >
                    {createStudent.isPending
                      ? "Adding student…"
                      : "Add student"}
                  </Button>
                  {createStudent.error && (
                    <p
                      className="text-xs font-medium text-red-700 sm:col-span-2"
                      role="alert"
                    >
                      {createStudent.error.message}
                    </p>
                  )}
                </form>
              </div>
            )}
            {isStudentRecordsPage && (
              <div className="mt-3 grid gap-2 sm:grid-cols-[1fr_180px_150px]">
                <input
                  value={studentSearch}
                  onChange={event => setStudentSearch(event.target.value)}
                  aria-label="Filter student records"
                  placeholder="Search student records"
                  className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm"
                />
                <select
                  value={studentSort}
                  onChange={event =>
                    setStudentSort(event.target.value as typeof studentSort)
                  }
                  aria-label="Sort student records"
                  className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm"
                >
                  <option value="newest">Newest first</option>
                  <option value="oldest">Oldest first</option>
                  <option value="name">Student name A–Z</option>
                </select>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={exportStudentRecords}
                  disabled={!visibleRecords.length}
                >
                  Export CSV · XLSX · PDF
                </Button>
              </div>
            )}
            {isStudentRecordsPage &&
              visibleRecords.length > studentPageSize && (
                <div className="mt-4">
                  <StudentPaginationControls
                    page={safeStudentPageNumber}
                    pageCount={studentPageCount}
                    onPageChange={setStudentPageNumber}
                  />
                </div>
              )}
            <div className="mt-4 space-y-3">
              {statusMutation.error && (
                <p
                  className="rounded-xl bg-red-50 px-3 py-2 text-sm font-medium text-red-700"
                  role="alert"
                >
                  {statusMutation.error.message}
                </p>
              )}
              {records.isLoading ? (
                <Skeleton className="h-24 rounded-2xl" />
              ) : records.isError ? (
                <div className="brand-tile rounded-2xl border p-5 text-sm leading-6 text-slate-600">
                  <p className="font-bold text-slate-800">
                    Saved entries could not be loaded.
                  </p>
                  <p className="mt-1">
                    Your existing records remain secure. Please try this page
                    again.
                  </p>
                  <Button
                    variant="link"
                    className="brand-text mt-2 h-auto p-0"
                    onClick={() => void records.refetch()}
                  >
                    Reload entries
                  </Button>
                </div>
              ) : pagedRecords.length ? (
                pagedRecords.map(record => (
                  <div
                    key={record.id}
                    className="brand-tile rounded-2xl border p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <p className="font-bold text-slate-800">{record.title}</p>
                      <Badge variant="outline" className="capitalize">
                        {record.status}
                      </Badge>
                    </div>
                    {record.amountKobo !== null && (
                      <p className="brand-text mt-1 text-sm font-semibold">
                        ₦
                        {(record.amountKobo / 100).toLocaleString(undefined, {
                          minimumFractionDigits: 2,
                        })}
                      </p>
                    )}
                    <p className="mt-1 text-xs text-slate-500">
                      {new Date(record.createdAt).toLocaleString()}
                    </p>
                    {isStudentRecordsPage && (
                      <p className="mt-1 text-xs text-slate-500">
                        LIN:{" "}
                        {String(
                          (typeof record.payload === "object" && record.payload
                            ? (record.payload as Record<string, unknown>).lin
                            : "") || "Not supplied"
                        )}{" "}
                        · NIN:{" "}
                        {String(
                          (typeof record.payload === "object" && record.payload
                            ? (record.payload as Record<string, unknown>).nin
                            : "") || "Not supplied"
                        )}
                      </p>
                    )}
                    {page.section === "approvals" && (
                      <div
                        className="mt-3 rounded-xl border border-slate-100 bg-slate-50 p-3"
                        aria-label={`Reviewer history for ${record.title}`}
                      >
                        <p className="text-[10px] font-black uppercase tracking-wide text-slate-400">
                          Reviewer history
                        </p>
                        <div className="mt-2 grid gap-2 sm:grid-cols-3">
                          <select
                            value={historyStatus}
                            onChange={event =>
                              setHistoryStatus(event.target.value)
                            }
                            className="h-9 rounded-lg border border-slate-200 bg-white px-2 text-xs"
                            aria-label="Filter reviewer history by status"
                          >
                            <option value="all">All statuses</option>
                            <option value="approved">Approved</option>
                            <option value="rejected">Rejected</option>
                            <option value="returned">Returned</option>
                          </select>
                          <input
                            type="date"
                            value={historyFrom}
                            onChange={event =>
                              setHistoryFrom(event.target.value)
                            }
                            className="h-9 rounded-lg border border-slate-200 bg-white px-2 text-xs"
                            aria-label="Reviewer history from date"
                          />
                          <input
                            type="date"
                            value={historyTo}
                            onChange={event => setHistoryTo(event.target.value)}
                            className="h-9 rounded-lg border border-slate-200 bg-white px-2 text-xs"
                            aria-label="Reviewer history to date"
                          />
                        </div>
                        {reviewerHistory.isLoading ? (
                          <Skeleton className="mt-2 h-8 rounded-lg" />
                        ) : filteredReviewerHistory.filter(
                            event => event.entityId === record.id
                          ).length ? (
                          <div className="mt-2 space-y-2">
                            {filteredReviewerHistory
                              .filter(event => event.entityId === record.id)
                              .map(event => (
                                <div
                                  key={event.id}
                                  className="rounded-lg bg-white p-2 text-xs"
                                >
                                  <p className="font-bold text-slate-700">
                                    {event.metadata.status ??
                                      event.eventType.replace("approval.", "")}
                                  </p>
                                  {event.metadata.reviewNote && (
                                    <p className="mt-1 text-slate-600">
                                      {event.metadata.reviewNote}
                                    </p>
                                  )}
                                  <p className="mt-1 text-[10px] text-slate-400">
                                    {event.actorName ?? "School reviewer"} ·{" "}
                                    {new Date(event.createdAt).toLocaleString()}
                                  </p>
                                </div>
                              ))}
                          </div>
                        ) : (
                          <p className="mt-2 text-xs text-slate-500">
                            No reviewer notes recorded yet.
                          </p>
                        )}
                      </div>
                    )}
                    {isReportCardPage && (
                      <div
                        className="mt-3 rounded-xl bg-amber-50/70 p-3"
                        aria-label="Configured report card assessment summary"
                      >
                        <div className="flex flex-wrap gap-2">
                          {Object.entries(
                            reportCardSummary(record.payload)?.components ??
                              Object.fromEntries(
                                assessmentLabels(record.payload).map(label => [
                                  label.toLowerCase(),
                                  "—",
                                ])
                              )
                          ).map(([label, value]) => (
                            <span
                              key={label}
                              className="rounded-full bg-white px-2.5 py-1 text-[11px] font-bold uppercase text-amber-800"
                            >
                              {label}: {value}
                            </span>
                          ))}
                        </div>
                        {reportCardSummary(record.payload) && (
                          <p className="mt-2 text-xs font-semibold text-amber-900">
                            CA total:{" "}
                            {reportCardSummary(record.payload)
                              ?.continuousAssessmentTotal ?? 0}{" "}
                            · Exam:{" "}
                            {reportCardSummary(record.payload)?.exam ?? 0} ·
                            Overall:{" "}
                            {reportCardSummary(record.payload)?.total ?? 0}
                          </p>
                        )}
                      </div>
                    )}
                    {canReview && record.status === "pending" && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        <Button
                          size="sm"
                          onClick={() =>
                            statusMutation.mutate({
                              token: token ?? "",
                              recordId: record.id,
                              status: "approved",
                              reviewNote: "Approved from portal",
                              acknowledgeCorrections: record.recordType === "GeneratedLessonNote" ? lessonReviewAcknowledged : undefined,
                            })
                          }
                          disabled={statusMutation.isPending || (record.recordType === "GeneratedLessonNote" && !lessonReviewAcknowledged)}
                        >
                          Approve
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            statusMutation.mutate({
                              token: token ?? "",
                              recordId: record.id,
                              status: "rejected",
                              reviewNote: "Returned for review",
                            })
                          }
                        >
                          Return
                        </Button>
                      </div>
                    )}
                    {isAcademicReviewWorkspace && (
                      <div className="mt-3 rounded-xl border border-amber-100 bg-amber-50/60 p-3">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setEditingRecordId(record.id);
                            setLessonAnalysis(null);
                            setLessonReviewAcknowledged(false);
                            setLessonVersionAId(null);
                            setLessonVersionBId(null);
                            setLessonVersionCId(null);
                            setCorrectionText(record.title);
                            setAdminMark("");
                          }}
                        >
                          {record.recordType.includes("Exam")
                            ? "Edit / mark exam question"
                            : "Edit / mark lesson note"}
                        </Button>
                        {record.recordType === "GeneratedLessonNote" && <Button size="sm" type="button" variant="outline" className="ml-2" onClick={() => { void printLessonNoteReport(record); }}>Print signed report</Button>}
                        {record.recordType === "GeneratedLessonNote" && (
                          <Button
                            size="sm"
                            type="button"
                            className="ml-2 bg-[var(--school-primary)] text-white"
                            disabled={analyzeLessonNote.isPending}
                            onClick={() => {
                              if (!token) return;
                              setLessonAnalysis(null);
                              setLessonReviewAcknowledged(false);
                              setEditingRecordId(record.id);
                              analyzeLessonNote.mutate({
                                token,
                                lessonNoteId: record.id,
                              });
                            }}
                          >
                            {analyzeLessonNote.isPending ? "Analyzing…" : "Analyze"}
                          </Button>
                        )}
                        {editingRecordId === record.id && (
                          <form
                            className="mt-3 space-y-2"
                            onSubmit={event => {
                              event.preventDefault();
                              if (token)
                                editAcademicContent.mutate({
                                  token,
                                  recordId: record.id,
                                  correctedContent: correctionText,
                                  adminMark,
                                });
                            }}
                          >
                            <textarea
                              value={correctionText}
                              onChange={event =>
                                setCorrectionText(event.target.value)
                              }
                              className="min-h-24 w-full rounded-lg border border-slate-200 bg-white p-2 text-sm"
                              aria-label={
                                record.recordType.includes("Exam")
                                  ? "Corrected exam question"
                                  : "Corrected lesson note content"
                              }
                              required
                            />
                            <input
                              value={adminMark}
                              onChange={event =>
                                setAdminMark(event.target.value)
                              }
                              className="h-9 w-full rounded-lg border border-slate-200 bg-white px-2 text-sm"
                              aria-label="Admin review mark"
                              placeholder="Review mark or correction note"
                            />
                            <Button
                              size="sm"
                              type="submit"
                              disabled={editAcademicContent.isPending}
                            >
                              {editAcademicContent.isPending
                                ? "Saving correction…"
                                : "Save correction"}
                            </Button>
                            {editAcademicContent.error && (
                              <p
                                className="text-xs font-medium text-red-700"
                                role="alert"
                              >
                                {editAcademicContent.error.message}
                              </p>
                            )}
                          </form>
                        )}
                        {record.recordType === "GeneratedLessonNote" && record.status === "pending" && (
                          <label className="mt-3 flex items-start gap-2 rounded-lg bg-white p-3 text-xs font-semibold text-slate-700">
                            <input type="checkbox" checked={lessonReviewAcknowledged} onChange={event => setLessonReviewAcknowledged(event.target.checked)} className="mt-0.5" />
                            <span>I have reviewed the analysis, correctness findings, format compliance, and recommended corrections before approval.</span>
                          </label>
                        )}
                        {lessonAnalysisLessonId === record.id && lessonAnalysisDetails && (
                          <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4" role="status" aria-live="polite">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <p className="font-black text-emerald-950">Lesson note verification</p>
                              <div className="flex flex-wrap gap-2 text-xs font-bold">
                                <span className="rounded-full bg-white px-2.5 py-1 text-emerald-800">Content: {lessonAnalysisDetails.correctnessStatus?.replaceAll("_", " ") ?? "not assessed"}</span>
                                <span className="rounded-full bg-white px-2.5 py-1 text-emerald-800">Format: {lessonAnalysisDetails.formatCompliance?.replaceAll("_", " ") ?? "not assessed"}</span>
                                <span className="rounded-full bg-white px-2.5 py-1 text-emerald-800">Alignment: {lessonAnalysisDetails.alignment?.replaceAll("_", " ") ?? "not assessed"}</span>
                              </div>
                            </div>
                            <p className="mt-2 text-sm leading-6 text-emerald-950">{lessonAnalysisDetails.summary}</p>
                            <p className="mt-2 text-xs text-emerald-800">Checked against: {lessonAnalysisDetails.formatCheckedAgainst ?? "the available lesson-note format"}</p>
                            <div className="mt-3 grid gap-3 md:grid-cols-2">
                              {(["contentErrors", "formatErrors", "requiredSectionsMissing", "formatOrderIssues", "corrections", "verificationNotes"] as const).map(key => (
                                <div key={key} className="rounded-lg bg-white/85 p-3">
                                  <p className="text-xs font-black uppercase tracking-wide text-emerald-700">{key.replaceAll(/([A-Z])/g, " $1")}</p>
                                  {(lessonAnalysisDetails[key]?.length ?? 0) > 0 ? (
                                    <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-slate-700">
                                      {lessonAnalysisDetails[key]?.map(item => <li key={item}>{item}</li>)}
                                    </ul>
                                  ) : (
                                    <p className="mt-1 text-sm text-slate-600">No issues reported.</p>
                                  )}
                                </div>
                              ))}
                            </div>
                            {analyzeLessonNote.error && <p className="mt-2 text-sm font-bold text-red-700" role="alert">{analyzeLessonNote.error.message}</p>}
                          </div>
                        )}
                        {record.recordType === "GeneratedLessonNote" && editingRecordId === record.id && (lessonNoteVersions.data?.length ?? 0) > 0 && (
                          <div className="mt-3 rounded-xl border border-slate-200 bg-white p-3">
                            <p className="text-xs font-black uppercase tracking-wide text-slate-500">Version history</p>
                            <div className="mt-2 space-y-2">
                              {lessonNoteVersions.data?.map(version => <details key={version.id} className="rounded-lg border border-slate-100 p-2"><summary className="cursor-pointer text-xs font-bold text-slate-700">Version {version.version} · {version.action.replaceAll("_", " ")} · {version.status} · {new Date(version.createdAt).toLocaleString()}</summary><p className="mt-2 whitespace-pre-wrap text-xs leading-5 text-slate-600">{version.content}</p></details>)}
                            </div>
                            {lessonNoteVersions.data && lessonNoteVersions.data.length >= 2 && <div className="mt-3 border-t border-slate-100 pt-3"><div className="grid gap-2 sm:grid-cols-2"><label className="text-xs font-bold text-slate-600">Compare version<select value={lessonVersionAId ?? ""} onChange={event => setLessonVersionAId(Number(event.target.value) || null)} className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-white px-2"><option value="">Select earlier version</option>{lessonNoteVersions.data.map(version => <option key={version.id} value={version.id}>Version {version.version} · {version.action}</option>)}</select></label><label className="text-xs font-bold text-slate-600">With version<select value={lessonVersionBId ?? ""} onChange={event => setLessonVersionBId(Number(event.target.value) || null)} className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-white px-2"><option value="">Select later version</option>{lessonNoteVersions.data.map(version => <option key={version.id} value={version.id}>Version {version.version} · {version.action}</option>)}</select></label><label className="text-xs font-bold text-slate-600">Approved version<select value={lessonVersionCId ?? ""} onChange={event => setLessonVersionCId(Number(event.target.value) || null)} className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-white px-2"><option value="">Select approved version</option>{lessonNoteVersions.data.map(version => <option key={version.id} value={version.id}>Version {version.version} · {version.status}</option>)}</select></label></div>{selectedLessonVersionA && selectedLessonVersionB && <div className="mt-3 grid gap-3 md:grid-cols-2"><div className="rounded-lg border border-slate-200 bg-slate-50 p-3"><p className="text-xs font-black text-slate-500">Version {selectedLessonVersionA.version}</p><p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-700">{lessonNoteDiff(selectedLessonVersionA.content, selectedLessonVersionB.content).map((part, index) => <span key={`a-${index}`} className={part.changed ? "rounded bg-rose-100 px-0.5 text-rose-900" : ""}>{part.left}</span>)}</p></div><div className="rounded-lg border border-emerald-200 bg-emerald-50/50 p-3"><p className="text-xs font-black text-emerald-700">Version {selectedLessonVersionB.version}</p><p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-700">{lessonNoteDiff(selectedLessonVersionA.content, selectedLessonVersionB.content).map((part, index) => <span key={`b-${index}`} className={part.changed ? "rounded bg-emerald-200 px-0.5 text-emerald-950" : ""}>{part.right}</span>)}</p></div>{selectedLessonVersionC && <div className="rounded-lg border border-sky-200 bg-sky-50/60 p-3 md:col-span-2"><p className="text-xs font-black text-sky-700">Approved version {selectedLessonVersionC.version}</p><p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-700">{lessonNoteDiff(selectedLessonVersionB.content, selectedLessonVersionC.content).map((part, index) => <span key={`c-${index}`} className={part.changed ? "rounded bg-sky-200 px-0.5 text-sky-950" : ""}>{part.right}</span>)}</p></div>}</div>}</div>}
                          </div>
                        )}
                      </div>
                    )}
                    {canReview &&
                      isPublishable &&
                      record.status === "approved" && (
                        <div className="mt-3 flex flex-wrap items-center gap-2">
                          <Button
                            size="sm"
                            onClick={() =>
                              publishMutation.mutate({
                                token: token ?? "",
                                recordId: record.id,
                              })
                            }
                            disabled={publishMutation.isPending}
                          >
                            {" "}
                            {publishMutation.isPending
                              ? "Publishing…"
                              : "Publish to students"}
                          </Button>
                          <span className="text-xs text-slate-500">
                            Only published content is visible to students.
                          </span>
                        </div>
                      )}
                  </div>
                ))
              ) : (
                <div className="brand-tile rounded-2xl border p-5 text-sm leading-6 text-slate-600">
                  <p className="font-bold text-slate-800">
                    Nothing has been saved here yet.
                  </p>
                  <p className="mt-1">
                    The first saved entry will appear in this workspace, ready
                    for the relevant review flow.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
        {setupIndex >= 0 && <div className="border-t border-amber-100 bg-amber-50/70 p-6 sm:px-8" role="complementary" aria-label="Recommended next setup step"><p className="text-[10px] font-black uppercase tracking-[.18em] text-amber-700">Recommended next step</p>{recommendedNextPage ? <div className="mt-2 flex flex-wrap items-center justify-between gap-3"><div><p className="text-sm font-black text-amber-950">Continue with {recommendedNextPage.title}</p><p className="mt-1 text-xs leading-5 text-amber-900/75">Complete the next setup item in this section to keep your school configuration moving in the right order.</p></div><Button type="button" onClick={() => navigate(`/portal/${page.section}/pages/${recommendedNextPage.id}`)} className="rounded-xl bg-amber-700 text-white hover:bg-amber-800">Open next step <ArrowUpRight className="ml-2 h-4 w-4" /></Button></div> : <p className="mt-2 text-sm font-semibold text-amber-950">You have reached the end of the recommended setup sequence for this section.</p>}</div>}
        <div className="flex flex-wrap gap-3 border-t border-slate-100 p-6 sm:px-8">
          <Button
            variant="outline"
            onClick={() => navigate(`/portal/${page.section}`)}
          >
            Back to {page.section}
          </Button>
          <Button variant="ghost" onClick={() => navigate("/portal")}>
            School overview
          </Button>
        </div>
      </section>
    </>
  );
}

function ClassTeacherStudentDirectoryPanel() {
  const { token, user } = usePortalSession();
  const [search, setSearch] = useState("");
  const [className, setClassName] = useState("");
  const students = trpc.portal.listClassTeacherStudents.useQuery(
    {
      token: token ?? "",
      search: search || undefined,
      className: className || undefined,
    },
    { enabled: Boolean(token && user?.role === "teacher") }
  );
  const rows = students.data ?? [];
  const exportRows = rows.map(row => ({
    admission_no: row.admission_no,
    name: row.name,
    class: row.className,
    email: row.email,
    phone: row.phone,
    address: row.address,
  }));
  const download = (format: "csv" | "xlsx" | "pdf") => {
    if (format === "xlsx") {
      const sheet = XLSX.utils.json_to_sheet(exportRows);
      const book = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(book, sheet, "Students");
      XLSX.writeFile(book, "class-students.xlsx");
      return;
    }
    if (format === "csv") {
      const csv = XLSX.utils.sheet_to_csv(XLSX.utils.json_to_sheet(exportRows));
      const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = "class-students.csv";
      anchor.click();
      URL.revokeObjectURL(url);
      return;
    }
    window.print();
  };
  if (!user || user.role !== "teacher") return null;
  return (
    <section
      className="mt-4 rounded-2xl border border-violet-100 bg-violet-50/45 p-4"
      aria-labelledby="class-student-directory-title"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h4
            id="class-student-directory-title"
            className="font-black text-slate-800"
          >
            My class student directory
          </h4>
          <p className="mt-1 text-xs leading-5 text-slate-600">
            Student details are restricted to your assigned class. Search by
            name, admission number, class, or contact.
          </p>
        </div>
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={() => download("csv")}>
            CSV
          </Button>
          <Button size="sm" variant="outline" onClick={() => download("xlsx")}>
            XLSX
          </Button>
          <Button size="sm" variant="outline" onClick={() => download("pdf")}>
            PDF
          </Button>
        </div>
      </div>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <input
          value={search}
          onChange={event => setSearch(event.target.value)}
          className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm"
          placeholder="Search students…"
          aria-label="Search class students"
        />
        <input
          value={className}
          onChange={event => setClassName(event.target.value)}
          className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm"
          placeholder="Filter by class"
          aria-label="Filter class students"
        />
      </div>
      {students.isLoading ? (
        <Skeleton className="mt-3 h-24 rounded-xl" />
      ) : students.isError ? (
        <p className="mt-3 text-sm text-red-700" role="alert">
          Student directory could not be loaded.
        </p>
      ) : (
        <div className="mt-3 overflow-x-auto rounded-xl bg-white">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b text-slate-500">
                <th className="p-3">Admission no.</th>
                <th className="p-3">Name</th>
                <th className="p-3">Class</th>
                <th className="p-3">Parent contact</th>
                <th className="p-3">Address</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(row => (
                <tr key={row.id} className="border-b last:border-0">
                  <td className="p-3 font-bold">{row.admission_no || "—"}</td>
                  <td className="p-3">{row.name}</td>
                  <td className="p-3">{row.className}</td>
                  <td className="p-3">{row.email || row.phone || "—"}</td>
                  <td className="p-3">{row.address || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {!rows.length && (
            <p className="p-4 text-sm text-slate-600">
              No students match the current filters.
            </p>
          )}
        </div>
      )}
    </section>
  );
}
function PendingAssessmentAlertPanel() {
  const { token, user } = usePortalSession();
  const pending = trpc.portal.listRecords.useQuery(
    { token: token ?? "", module: "results", limit: 100 },
    {
      enabled: Boolean(
        token && user && ["admin", "super_admin"].includes(user.role)
      ),
    }
  );
  const utils = trpc.useUtils();
  const markRead = trpc.portal.markAssessmentAlertRead.useMutation({
    onSuccess: () => void utils.portal.listRecords.invalidate(),
  });
  const rows = (pending.data ?? [])
    .filter(record => record.status === "pending")
    .slice(0, 8);
  if (!user || !["admin", "super_admin"].includes(user.role) || !rows.length)
    return null;
  return (
    <div
      className="mb-4 rounded-2xl border border-amber-200 bg-amber-50 p-4"
      role="status"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-black text-amber-950">
            {rows.length} assessment{rows.length === 1 ? " is" : "s are"}{" "}
            waiting for approval
          </p>
          <p className="mt-1 text-xs text-amber-900">
            New teacher submissions are held from student view until you review
            and publish them.
          </p>
        </div>
        <Button
          size="sm"
          onClick={() => {
            window.location.href = "/portal/approvals";
          }}
        >
          Open approvals
        </Button>
      </div>
      <div className="mt-3 space-y-2">
        {rows.map(record => (
          <div
            key={record.id}
            className="flex flex-wrap items-center gap-2 rounded-xl bg-white/80 p-3"
          >
            <span className="min-w-0 flex-1 truncate text-xs font-bold text-slate-800">
              {record.title}{" "}
              <span className="font-normal text-slate-500">
                · {record.recordType}
              </span>
            </span>
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                window.location.href = "/portal/approvals";
              }}
            >
              Review
            </Button>
            <Button
              size="sm"
              variant="ghost"
              disabled={markRead.isPending}
              onClick={() => token && markRead.mutate({ token, id: record.id })}
            >
              Mark read
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function PortalDashboard({
  moduleId,
  pageId,
}: {
  moduleId?: string;
  pageId?: string;
}) {
  const viewKey = pageId
    ? `page-${pageId}`
    : moduleId
      ? `module-${moduleId}`
      : "overview";
  const isBookListPage = pageId
    ? legacyPageById(pageId)?.recordType === "BookList"
    : false;
  const isTeacherDevicePage = pageId
    ? legacyPageById(pageId)?.recordType === "TeacherAttendanceDevice"
    : false;
  const isStudentPeriodAttendancePage = pageId
    ? legacyPageById(pageId)?.recordType === "StudentClassPeriodAttendance"
    : false;
  const isStudentInvoicePage = pageId
    ? legacyPageById(pageId)?.recordType === "StudentInvoicePayments"
    : false;
  const isStudentCbtPage = pageId
    ? legacyPageById(pageId)?.recordType === "StudentCBT"
    : false;
  return (
    <PortalDashboardLayout>
      <div key={viewKey} className="view-transition" aria-live="polite">
        {pageId ? (
          isBookListPage ? (
            <BookListWorkspace />
          ) : isTeacherDevicePage ? (
            <TeacherDeviceManagementPanel />
          ) : isStudentPeriodAttendancePage ? (
            <StudentPeriodAttendancePanel />
          ) : isStudentInvoicePage ? (
            <StudentInvoicePaymentPanel />
          ) : isStudentCbtPage ? (
            <StudentCbtWorkspace />
          ) : (
            <LegacyPageWorkspace pageId={pageId} />
          )
        ) : moduleId ? (
          <>
            <ModuleWorkspace moduleId={moduleId} />
            {moduleId === "results" && <CbtReviewPanel />}
          </>
        ) : (
          <Overview />
        )}
      </div>
    </PortalDashboardLayout>
  );
}

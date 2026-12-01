import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { trpc } from "@/lib/trpc";
import { usePortalSession } from "@/contexts/PortalContext";
import { downloadCsv, printRowsAsPdf } from "@/lib/chartExports";

type AttendanceStatus = "present" | "absent" | "late" | "excused";
type StatusFilter = "all" | AttendanceStatus;
type StudentRow = {
  id: number;
  title: string;
  relatedUserId?: number | null;
  payload?: unknown;
  consecutiveAbsentDays?: number;
};
type StudentPayload = {
  className?: unknown;
  class?: unknown;
  section?: unknown;
  sectionName?: unknown;
};

const attendanceOptions: Array<{ value: AttendanceStatus; label: string }> = [
  { value: "present", label: "Present" },
  { value: "absent", label: "Absent" },
  { value: "late", label: "Late" },
  { value: "excused", label: "Excused" },
];

function studentPayload(student: StudentRow): StudentPayload {
  return typeof student.payload === "object" && student.payload
    ? (student.payload as StudentPayload)
    : {};
}
function studentClass(student: StudentRow) {
  const payload = studentPayload(student);
  return (
    String(payload.className ?? payload.class ?? "Unassigned").trim() ||
    "Unassigned"
  );
}
function studentSection(student: StudentRow) {
  const payload = studentPayload(student);
  return (
    String(payload.sectionName ?? payload.section ?? "Unassigned").trim() ||
    "Unassigned"
  );
}

export default function TeacherAttendanceRegisterPanel() {
  const { token, user } = usePortalSession();
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [statuses, setStatuses] = useState<Record<number, AttendanceStatus>>(
    {}
  );
  const [reasons, setReasons] = useState<Record<number, string>>({});
  const [search, setSearch] = useState("");
  const [classFilter, setClassFilter] = useState("all");
  const [sectionFilter, setSectionFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [confirmBulkPresent, setConfirmBulkPresent] = useState(false);
  const [notice, setNotice] = useState("");
  const students = trpc.portal.teacherAttendanceStudents.useQuery(
    { token: token ?? "" },
    { enabled: Boolean(token && user?.role === "teacher") }
  );
  const attendanceSettings = trpc.portal.getAttendanceSettings.useQuery(
    { token: token ?? "" },
    { enabled: Boolean(token && user?.role === "teacher") }
  );
  const saveAttendance = trpc.portal.createRecord.useMutation({
    onSuccess: () => setNotice("Attendance saved successfully."),
    onError: error => setNotice(error.message),
  });
  const bulkSaveAttendance = trpc.portal.bulkSaveStudentAttendance.useMutation({
    onSuccess: result => {
      setNotice(
        `${result.saved} attendance record${result.saved === 1 ? "" : "s"} saved successfully.`
      );
      setConfirmBulkPresent(false);
    },
    onError: error => setNotice(error.message),
  });
  const rows = useMemo(
    () => (students.data ?? []) as StudentRow[],
    [students.data]
  );
  const classes = useMemo(
    () =>
      Array.from(new Set(rows.map(studentClass))).sort((a, b) =>
        a.localeCompare(b)
      ),
    [rows]
  );
  const sections = useMemo(
    () =>
      Array.from(
        new Set(
          rows
            .filter(
              student =>
                classFilter === "all" || studentClass(student) === classFilter
            )
            .map(studentSection)
        )
      ).sort((a, b) => a.localeCompare(b)),
    [rows, classFilter]
  );
  const summaryRows = useMemo(
    () =>
      rows.filter(
        student =>
          (classFilter === "all" || studentClass(student) === classFilter) &&
          (sectionFilter === "all" || studentSection(student) === sectionFilter)
      ),
    [rows, classFilter, sectionFilter]
  );
  const summaryCounts = useMemo(
    () =>
      summaryRows.reduce(
        (counts, student) => {
          const status = statuses[student.id] ?? "present";
          if (status === "present") counts.present += 1;
          else if (status === "absent") counts.absent += 1;
          else if (status === "late") counts.late += 1;
          return counts;
        },
        { present: 0, absent: 0, late: 0 }
      ),
    [summaryRows, statuses]
  );
  const filteredRows = useMemo(() => {
    const needle = search.trim().toLowerCase();
    return rows.filter(student => {
      const matchesSearch =
        !needle ||
        student.title.toLowerCase().includes(needle) ||
        String(student.id).includes(needle);
      const currentStatus = statuses[student.id] ?? "present";
      return (
        matchesSearch &&
        (classFilter === "all" || studentClass(student) === classFilter) &&
        (sectionFilter === "all" ||
          studentSection(student) === sectionFilter) &&
        (statusFilter === "all" || currentStatus === statusFilter)
      );
    });
  }, [rows, search, classFilter, sectionFilter, statusFilter, statuses]);
  const markAllPresent = () => {
    setStatuses(current =>
      Object.fromEntries(rows.map(student => [student.id, "present" as const]))
    );
    if (token && date && rows.length)
      bulkSaveAttendance.mutate({
        token,
        attendanceDate: date,
        rows: rows.map(student => ({
          studentId: student.id,
          learnerName: student.title,
          relatedUserId: student.relatedUserId ?? undefined,
          status: "present" as const,
          reason: "",
        })),
      });
  };
  const clearFilters = () => {
    setSearch("");
    setClassFilter("all");
    setSectionFilter("all");
    setStatusFilter("all");
  };
  const exportRows = filteredRows.map(student => ({
    Student: student.title,
    Class: studentClass(student),
    Section: studentSection(student),
    Status: statuses[student.id] ?? "present",
    Date: date,
    "Admission record": student.id,
  }));
  const exportCsv = () => {
    if (downloadCsv(exportRows, `attendance-${date}.csv`))
      setNotice("Filtered attendance CSV downloaded.");
  };
  const exportPdf = () => {
    if (printRowsAsPdf(exportRows, `Attendance register · ${date}`))
      setNotice("Filtered attendance PDF opened for printing.");
  };
  const saveStudentAttendance = (
    student: StudentRow,
    status: AttendanceStatus
  ) => {
    if (!token) return;
    const reason = reasons[student.id]?.trim() ?? "";
    if (
      attendanceSettings.data?.reasonRequired &&
      (status === "absent" || status === "late") &&
      !reason
    ) {
      setNotice(
        "A reason is required before saving an absent or late learner."
      );
      return;
    }
    saveAttendance.mutate({
      token,
      module: "attendance",
      recordType: "StudentAttendance",
      title: `${student.title} · ${date}`,
      status,
      audience: "school",
      relatedUserId: student.relatedUserId ?? undefined,
      dueAt: new Date(`${date}T12:00:00`).getTime(),
      payload: {
        studentId: student.id,
        studentName: student.title,
        attendanceDate: date,
        attendanceStatus: status,
        attendanceReason: reason,
        markedByRole: "teacher",
      },
    });
  };
  if (user?.role !== "teacher") return null;
  return (
    <Card
      className="mb-6 border-0 bg-white shadow-sm"
      aria-labelledby="teacher-attendance-register-title"
    >
      <CardHeader className="border-b border-slate-100">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-black uppercase tracking-[.16em] text-emerald-700">
              Teacher register
            </p>
            <CardTitle
              id="teacher-attendance-register-title"
              className="mt-1 text-xl"
            >
              Mark attendance
            </CardTitle>
            <p className="mt-1 text-sm text-slate-500">
              Select a date, narrow the register, and record each learner’s
              attendance status.
            </p>
          </div>
          <div className="flex flex-wrap items-end gap-2">
            <label className="text-xs font-bold text-slate-600">
              Attendance date
              <input
                type="date"
                value={date}
                onChange={event => setDate(event.target.value)}
                className="mt-1 block h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm"
              />
            </label>
            <Button
              type="button"
              variant="outline"
              className="h-10 border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
              disabled={students.isLoading || rows.length === 0}
              onClick={() => setConfirmBulkPresent(true)}
            >
              Mark All Present
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-4 sm:p-6">
        {students.isLoading ? (
          <p className="text-sm text-slate-500">Loading class register…</p>
        ) : students.isError ? (
          <p
            className="rounded-xl bg-red-50 p-3 text-sm text-red-700"
            role="alert"
          >
            The student register could not be loaded. {students.error.message}
          </p>
        ) : rows.length === 0 ? (
          <p className="rounded-xl bg-slate-50 p-3 text-sm text-slate-600">
            No students are available in your authorized register.
          </p>
        ) : (
          <>
            <div className="mb-4 grid gap-3 rounded-2xl bg-slate-50 p-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.4fr)_repeat(3,minmax(0,1fr))_auto] lg:items-end">
              <label className="text-xs font-bold text-slate-600">
                Search students
                <input
                  type="search"
                  value={search}
                  onChange={event => setSearch(event.target.value)}
                  placeholder="Search by name or admission record…"
                  className="mt-1 block h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
                  aria-label="Search attendance students"
                />
              </label>
              <label className="text-xs font-bold text-slate-600">
                Filter by class
                <select
                  value={classFilter}
                  onChange={event => {
                    setClassFilter(event.target.value);
                    setSectionFilter("all");
                  }}
                  className="mt-1 block h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
                  aria-label="Filter attendance students by class"
                >
                  <option value="all">All classes</option>
                  {classes.map(value => (
                    <option key={value} value={value}>
                      {value}
                    </option>
                  ))}
                </select>
              </label>
              <label className="text-xs font-bold text-slate-600">
                Filter by section
                <select
                  value={sectionFilter}
                  onChange={event => setSectionFilter(event.target.value)}
                  className="mt-1 block h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
                  aria-label="Filter attendance students by section"
                >
                  <option value="all">All sections</option>
                  {sections.map(value => (
                    <option key={value} value={value}>
                      {value}
                    </option>
                  ))}
                </select>
              </label>
              <label className="text-xs font-bold text-slate-600">
                Filter by status
                <select
                  value={statusFilter}
                  onChange={event =>
                    setStatusFilter(event.target.value as StatusFilter)
                  }
                  className="mt-1 block h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
                  aria-label="Filter attendance students by status"
                >
                  <option value="all">All statuses</option>
                  {attendanceOptions.map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant="outline"
                  className="h-10 border-slate-200 bg-white"
                  onClick={clearFilters}
                  disabled={
                    !search &&
                    classFilter === "all" &&
                    sectionFilter === "all" &&
                    statusFilter === "all"
                  }
                >
                  Clear filters
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="h-10 border-slate-200 bg-white"
                  onClick={exportCsv}
                  disabled={!filteredRows.length}
                >
                  Export CSV
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="h-10 border-slate-200 bg-white"
                  onClick={exportPdf}
                  disabled={!filteredRows.length}
                >
                  Export PDF
                </Button>
              </div>
            </div>
            <div
              className="mb-4 grid grid-cols-3 gap-2"
              aria-label="Attendance summary"
            >
              <div className="rounded-xl bg-emerald-50 p-3">
                <p className="text-2xl font-black text-emerald-700">
                  {summaryCounts.present}
                </p>
                <p className="text-xs font-bold text-emerald-900">Present</p>
              </div>
              <div className="rounded-xl bg-rose-50 p-3">
                <p className="text-2xl font-black text-rose-700">
                  {summaryCounts.absent}
                </p>
                <p className="text-xs font-bold text-rose-900">Absent</p>
              </div>
              <div className="rounded-xl bg-amber-50 p-3">
                <p className="text-2xl font-black text-amber-700">
                  {summaryCounts.late}
                </p>
                <p className="text-xs font-bold text-amber-900">Late</p>
              </div>
            </div>
            <p
              className="mb-3 text-xs font-semibold text-slate-500"
              aria-live="polite"
            >
              Showing {filteredRows.length} of {rows.length} learners · Summary
              follows the selected class and section
            </p>
            {filteredRows.length === 0 ? (
              <p className="rounded-xl bg-slate-50 p-3 text-sm text-slate-600">
                No learners match the current search and filters.
              </p>
            ) : (
              <div className="space-y-2">
                {filteredRows.map(student => {
                  const status = statuses[student.id] ?? "present";
                  return (
                    <div
                      key={student.id}
                      className="grid gap-2 rounded-xl border border-slate-100 p-3 sm:grid-cols-[minmax(0,1fr)_150px_auto] sm:items-center"
                    >
                      <div>
                        <p className="font-bold text-slate-800">
                          {student.title}{" "}
                          {Number(student.consecutiveAbsentDays ?? 0) > 3 && (
                            <span
                              className="ml-2 inline-flex rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-black uppercase text-red-700"
                              title="Absent for more than 3 consecutive days"
                            >
                              4+ consecutive absences
                            </span>
                          )}
                        </p>
                        <p className="text-xs text-slate-500">
                          {studentClass(student)} · {studentSection(student)} ·
                          Admission record #{student.id}
                        </p>
                      </div>
                      <select
                        value={status}
                        onChange={event =>
                          setStatuses(current => ({
                            ...current,
                            [student.id]: event.target
                              .value as AttendanceStatus,
                          }))
                        }
                        className="h-10 rounded-lg border border-slate-200 bg-white px-2 text-sm"
                        aria-label={`Attendance status for ${student.title}`}
                      >
                        {attendanceOptions.map(option => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                      {(status === "absent" || status === "late") && (
                        <input
                          value={reasons[student.id] ?? ""}
                          onChange={event =>
                            setReasons(current => ({
                              ...current,
                              [student.id]: event.target.value,
                            }))
                          }
                          maxLength={240}
                          placeholder={
                            status === "absent"
                              ? "Reason for absence (optional)"
                              : "Reason for lateness (optional)"
                          }
                          aria-label={`Reason for ${status} for ${student.title}`}
                          className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm sm:col-span-2"
                        />
                      )}
                      <Button
                        type="button"
                        size="sm"
                        disabled={saveAttendance.isPending || !date}
                        onClick={() => saveStudentAttendance(student, status)}
                      >
                        {saveAttendance.isPending ? "Saving…" : "Save"}
                      </Button>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
        {notice && (
          <p
            className={`mt-4 rounded-xl p-3 text-sm font-semibold ${notice.includes("could not") || notice.includes("failed") ? "bg-red-50 text-red-700" : "bg-emerald-50 text-emerald-700"}`}
            role="status"
          >
            {notice}
          </p>
        )}
      </CardContent>
      <AlertDialog
        open={confirmBulkPresent}
        onOpenChange={open => {
          if (!bulkSaveAttendance.isPending) setConfirmBulkPresent(open);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Mark all learners present?</AlertDialogTitle>
            <AlertDialogDescription>
              This will set every learner in the loaded register to Present for{" "}
              {date}, and save those attendance records in one operation.
              Continue only if the register is correct.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              disabled={bulkSaveAttendance.isPending}
              onClick={markAllPresent}
            >
              {bulkSaveAttendance.isPending ? "Saving…" : "Mark All Present"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
}

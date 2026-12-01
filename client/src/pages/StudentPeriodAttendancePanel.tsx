import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { usePortalSession } from "@/contexts/PortalContext";
import { trpc } from "@/lib/trpc";
import { downloadCsv, downloadXlsx } from "@/lib/chartExports";
import { useMemo, useState } from "react";

const statuses = ["present", "late", "absent", "excused"] as const;

export default function StudentPeriodAttendancePanel() {
  const { token } = usePortalSession();
  const [className, setClassName] = useState("");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [dateStart, setDateStart] = useState("");
  const [dateEnd, setDateEnd] = useState("");
  const [period, setPeriod] = useState("Period 1");
  const [subjectName, setSubjectName] = useState("");
  const [statusesByStudent, setStatusesByStudent] = useState<
    Record<number, (typeof statuses)[number]>
  >({});
  const roster = trpc.portal.listStudentClassPeriodRoster.useQuery(
    { token: token ?? "", className },
    { enabled: Boolean(token && className.trim()) }
  );
  const history = trpc.portal.listStudentClassPeriodAttendance.useQuery(
    {
      token: token ?? "",
      date: undefined,
      dateStart: dateStart || undefined,
      dateEnd: dateEnd || undefined,
      className: className || undefined,
      subjectName: subjectName || undefined,
    },
    { enabled: Boolean(token) }
  );
  const save = trpc.portal.saveStudentClassPeriodAttendance.useMutation({
    onSuccess: () => void history.refetch(),
  });
  const entries = useMemo(
    () =>
      (roster.data ?? []).map(student => ({
        studentUserId: student.id,
        status: statusesByStudent[student.id] ?? ("present" as const),
      })),
    [roster.data, statusesByStudent]
  );
  const exportRows = (history.data ?? []).map(item => ({
    student: item.title,
    class: item.className,
    subject: item.subjectName,
    period: item.period,
    date: item.date,
    status: item.status,
    note: item.note,
  }));
  const printAttendance = () => {
    const popup = window.open("", "_blank", "noopener,noreferrer");
    if (!popup) return;
    popup.document.write(
      `<html><head><title>Student attendance report</title><style>body{font-family:Arial;padding:24px}table{border-collapse:collapse;width:100%}th,td{border:1px solid #ddd;padding:8px;text-align:left}h1{color:#155e75}</style></head><body><h1>Student class-period attendance</h1><p>${className || "All classes"} · ${subjectName || "All subjects"} · ${dateStart || "Any date"} to ${dateEnd || "Any date"}</p><table><thead><tr><th>Student</th><th>Class</th><th>Subject</th><th>Period</th><th>Date</th><th>Status</th></tr></thead><tbody>${exportRows.map(row => `<tr><td>${row.student}</td><td>${row.class}</td><td>${row.subject}</td><td>${row.period}</td><td>${row.date}</td><td>${row.status}</td></tr>`).join("")}</tbody></table><script>window.print();</script></body></html>`
    );
    popup.document.close();
  };
  return (
    <section
      className="rounded-[24px] border border-slate-100 bg-white p-5 shadow-sm sm:p-6"
      aria-labelledby="student-period-attendance-title"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[.18em] text-[var(--school-primary)]">
            Attendance workspace
          </p>
          <h2
            id="student-period-attendance-title"
            className="mt-2 text-2xl font-black text-slate-900"
          >
            Student class-period attendance
          </h2>
          <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-600">
            Record one attendance status for every learner in a class and
            period. Saving the same class, date, period, and subject updates the
            existing record instead of creating a duplicate.
          </p>
        </div>
        <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-black text-emerald-700">
          {roster.data?.length ?? 0} learners
        </span>
      </div>
      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <label className="text-xs font-bold text-slate-600">
          Class
          <input
            value={className}
            onChange={event => setClassName(event.target.value)}
            className="mt-1.5 h-10 w-full rounded-xl border border-slate-200 px-3 text-sm"
            placeholder="e.g. JSS 1"
          />
        </label>
        <label className="text-xs font-bold text-slate-600">
          Date
          <input
            type="date"
            value={date}
            onChange={event => setDate(event.target.value)}
            className="mt-1.5 h-10 w-full rounded-xl border border-slate-200 px-3 text-sm"
          />
        </label>
        <label className="text-xs font-bold text-slate-600">
          Period
          <input
            value={period}
            onChange={event => setPeriod(event.target.value)}
            className="mt-1.5 h-10 w-full rounded-xl border border-slate-200 px-3 text-sm"
            placeholder="Period 1"
          />
        </label>
        <label className="text-xs font-bold text-slate-600">
          Subject
          <input
            value={subjectName}
            onChange={event => setSubjectName(event.target.value)}
            className="mt-1.5 h-10 w-full rounded-xl border border-slate-200 px-3 text-sm"
            placeholder="Mathematics"
          />
        </label>
        <Button
          className="self-end rounded-xl bg-[var(--school-primary)]"
          disabled={
            !token ||
            !className.trim() ||
            !subjectName.trim() ||
            !entries.length ||
            save.isPending
          }
          onClick={() =>
            save.mutate({
              token: token ?? "",
              date,
              className: className.trim(),
              period: period.trim(),
              subjectName: subjectName.trim(),
              entries,
            })
          }
        >
          {save.isPending ? "Saving…" : "Save attendance"}
        </Button>
      </div>
      {roster.isLoading && <Skeleton className="mt-5 h-32 rounded-2xl" />}
      {roster.error && (
        <p className="mt-4 text-sm text-red-700" role="alert">
          {roster.error.message}
        </p>
      )}
      {roster.data?.length ? (
        <div className="mt-5 overflow-x-auto rounded-2xl border border-slate-100">
          <table className="w-full min-w-[520px] text-left text-sm">
            <caption className="sr-only">Students in selected class</caption>
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <th className="p-3">Student</th>
                <th className="p-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {roster.data.map(student => (
                <tr
                  key={student.id}
                  className="border-b border-slate-50 last:border-0"
                >
                  <td className="p-3 font-bold text-slate-800">
                    {student.name}
                  </td>
                  <td className="p-3">
                    <select
                      value={statusesByStudent[student.id] ?? "present"}
                      onChange={event =>
                        setStatusesByStudent(current => ({
                          ...current,
                          [student.id]: event.target
                            .value as (typeof statuses)[number],
                        }))
                      }
                      className="h-9 rounded-lg border border-slate-200 px-2 text-sm"
                      aria-label={`Attendance status for ${student.name}`}
                    >
                      {statuses.map(status => (
                        <option key={status} value={status}>
                          {status[0].toUpperCase() + status.slice(1)}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : className.trim() && !roster.isLoading ? (
        <p className="mt-5 rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">
          No active students were found for this class.
        </p>
      ) : (
        <p className="mt-5 rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">
          Enter a class name to load its student roster.
        </p>
      )}
      {save.error && (
        <p className="mt-3 text-sm font-semibold text-red-700" role="alert">
          {save.error.message}
        </p>
      )}
      {save.data && (
        <p
          className="mt-3 text-sm font-semibold text-emerald-700"
          role="status"
        >
          Saved {save.data.saved} class-period attendance records.
        </p>
      )}
      <div className="mt-6 border-t border-slate-100 pt-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="font-black text-slate-900">Saved records & exports</p>
            <p className="text-xs text-slate-500">
              Filter by subject and inclusive date range, then download or print
              the report.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <label className="text-[11px] font-bold text-slate-500">
              From
              <input
                type="date"
                value={dateStart}
                onChange={event => setDateStart(event.target.value)}
                className="ml-1 h-8 rounded-lg border border-slate-200 px-2 text-xs"
              />
            </label>
            <label className="text-[11px] font-bold text-slate-500">
              To
              <input
                type="date"
                value={dateEnd}
                onChange={event => setDateEnd(event.target.value)}
                className="ml-1 h-8 rounded-lg border border-slate-200 px-2 text-xs"
              />
            </label>
            <Button
              size="sm"
              variant="outline"
              onClick={() => downloadCsv(exportRows, "student-attendance.csv")}
              disabled={!exportRows.length}
            >
              CSV
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() =>
                downloadXlsx(exportRows, "student-attendance.xlsx")
              }
              disabled={!exportRows.length}
            >
              XLSX
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={printAttendance}
              disabled={!exportRows.length}
            >
              PDF / print
            </Button>
          </div>
          <span className="text-xs font-bold text-slate-400">
            {history.data?.length ?? 0} records
          </span>
        </div>
        {history.isLoading ? (
          <Skeleton className="mt-3 h-12 rounded-xl" />
        ) : history.data?.length ? (
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {history.data.slice(0, 12).map(item => (
              <div key={item.id} className="rounded-xl bg-slate-50 p-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-bold text-slate-800">{item.title}</p>
                  <span className="text-xs font-black uppercase text-[var(--school-primary)]">
                    {item.status}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  {item.subjectName} · {item.period} · {item.date}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-3 text-sm text-slate-500">
            No class-period attendance has been saved for this view.
          </p>
        )}
      </div>
    </section>
  );
}

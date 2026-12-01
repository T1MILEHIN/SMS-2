import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { usePortalSession } from "@/contexts/PortalContext";
import { trpc } from "@/lib/trpc";

export default function StudentAttendanceSchedulePanel() {
  const { token } = usePortalSession();
  const settings = trpc.portal.studentAttendanceSettings.useQuery(
    { token: token ?? "" },
    { enabled: Boolean(token) }
  );
  const [attendanceStart, setAttendanceStart] = useState("08:00");
  const [lateAfterMinutes, setLateAfterMinutes] = useState("15");
  const [timeZone, setTimeZone] = useState("Africa/Lagos");
  const save = trpc.portal.saveStudentAttendanceWindow.useMutation({
    onSuccess: value => {
      setAttendanceStart(value.attendanceStart);
      setLateAfterMinutes(String(value.lateAfterMinutes));
      setTimeZone(value.timeZone);
      void settings.refetch();
    },
  });
  useEffect(() => {
    if (settings.data) {
      setAttendanceStart(settings.data.attendanceStart);
      setLateAfterMinutes(String(settings.data.lateAfterMinutes));
      setTimeZone(settings.data.timeZone);
    }
  }, [settings.data]);
  return (
    <section
      className="mb-6 rounded-2xl border border-sky-100 bg-sky-50/70 p-4"
      aria-labelledby="student-attendance-schedule-title"
    >
      <h3
        id="student-attendance-schedule-title"
        className="font-black text-[var(--school-primary)]"
      >
        Student attendance schedule
      </h3>
      <p className="mt-1 text-xs leading-5 text-slate-600">
        This schedule is independent from teacher attendance. Set when student
        attendance opens and when an unmarked student becomes late. The one-hour
        parent follow-up alert is calculated separately from this student
        schedule.
      </p>
      <form
        className="mt-3 grid gap-3 sm:grid-cols-3"
        onSubmit={event => {
          event.preventDefault();
          if (token)
            save.mutate({
              token,
              attendanceStart,
              lateAfterMinutes: Number(lateAfterMinutes),
              timeZone,
            });
        }}
      >
        <label className="text-xs font-bold text-slate-700">
          Student attendance opens
          <input
            required
            type="time"
            value={attendanceStart}
            onChange={event => setAttendanceStart(event.target.value)}
            className="mt-1 block h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
            aria-label="Student attendance opening time"
          />
        </label>
        <label className="text-xs font-bold text-slate-700">
          Student late after (minutes)
          <input
            required
            min="1"
            max="180"
            type="number"
            value={lateAfterMinutes}
            onChange={event => setLateAfterMinutes(event.target.value)}
            className="mt-1 block h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
            aria-label="Student late threshold in minutes"
          />
        </label>
        <label className="text-xs font-bold text-slate-700">
          Student attendance timezone
          <input
            required
            value={timeZone}
            onChange={event => setTimeZone(event.target.value)}
            className="mt-1 block h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
            aria-label="Student attendance timezone"
          />
        </label>
        <Button
          type="submit"
          disabled={save.isPending}
          className="rounded-xl bg-[var(--school-primary)] sm:col-span-3"
        >
          {save.isPending
            ? "Saving student schedule…"
            : "Save student schedule"}
        </Button>
      </form>
      {save.error && (
        <p className="mt-3 text-sm font-semibold text-red-700" role="alert">
          {save.error.message}
        </p>
      )}
    </section>
  );
}

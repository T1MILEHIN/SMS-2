import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { usePortalSession } from "@/contexts/PortalContext";

type AttendanceStatus = "present" | "absent" | "late" | "excused";
type AttendanceRecord = {
  id: number;
  title: string;
  status: string;
  dueAt?: Date | number | string | null;
  payload?: unknown;
};

function payloadOf(record: AttendanceRecord) {
  return typeof record.payload === "object" && record.payload
    ? (record.payload as Record<string, unknown>)
    : {};
}
function dateOf(record: AttendanceRecord) {
  const value = payloadOf(record).attendanceDate;
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)
    ? value
    : record.dueAt
      ? new Date(record.dueAt).toISOString().slice(0, 10)
      : "";
}
function studentNameOf(record: AttendanceRecord) {
  return String(payloadOf(record).studentName ?? record.title).replace(
    /\s·\s\d{4}-\d{2}-\d{2}$/,
    ""
  );
}

export default function AdminAttendanceCorrectionPanel() {
  const { token, user } = usePortalSession();
  const records = trpc.portal.listRecords.useQuery(
    {
      token: token ?? "",
      module: "attendance",
      recordType: "StudentAttendance",
      limit: 100,
    },
    {
      enabled: Boolean(
        token && ["admin", "super_admin"].includes(user?.role ?? "")
      ),
    }
  );
  const update = trpc.portal.adminUpdateAttendanceRecord.useMutation({
    onSuccess: () => {
      setNotice("Attendance record updated.");
      void records.refetch();
    },
    onError: error => setNotice(error.message),
  });
  const [editingId, setEditingId] = useState<number | null>(null);
  const [draftDate, setDraftDate] = useState("");
  const [draftStatus, setDraftStatus] = useState<AttendanceStatus>("present");
  const [draftReason, setDraftReason] = useState("");
  const [notice, setNotice] = useState("");
  const rows = useMemo(
    () => (records.data ?? []) as AttendanceRecord[],
    [records.data]
  );
  if (!["admin", "super_admin"].includes(user?.role ?? "")) return null;
  const beginEdit = (record: AttendanceRecord) => {
    setEditingId(record.id);
    setDraftDate(dateOf(record));
    setDraftStatus((record.status as AttendanceStatus) || "present");
    setDraftReason(String(payloadOf(record).attendanceReason ?? ""));
    setNotice("");
  };
  return (
    <Card
      className="mb-6 border-0 bg-white shadow-sm"
      aria-labelledby="admin-attendance-correction-title"
    >
      <CardHeader className="border-b border-slate-100">
        <CardTitle id="admin-attendance-correction-title" className="text-xl">
          Attendance corrections
        </CardTitle>
        <p className="text-sm text-slate-500">
          Review and correct past StudentAttendance records when an entry was
          made in error. Every update is school-scoped and audited.
        </p>
      </CardHeader>
      <CardContent className="p-4 sm:p-6">
        {records.isLoading ? (
          <p className="text-sm text-slate-500">Loading attendance records…</p>
        ) : records.isError ? (
          <p
            className="rounded-xl bg-red-50 p-3 text-sm text-red-700"
            role="alert"
          >
            Attendance records could not be loaded. {records.error.message}
          </p>
        ) : rows.length === 0 ? (
          <p className="rounded-xl bg-slate-50 p-3 text-sm text-slate-600">
            No attendance records are available to correct.
          </p>
        ) : (
          <div className="space-y-3">
            {rows.map(record => {
              const editing = editingId === record.id;
              return (
                <div
                  key={record.id}
                  className="rounded-2xl border border-slate-100 p-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-black text-slate-800">
                        {studentNameOf(record)}
                      </p>
                      <p className="text-xs text-slate-500">
                        Record #{record.id} ·{" "}
                        {dateOf(record) || "Date unavailable"}
                      </p>
                    </div>
                    {!editing && (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => beginEdit(record)}
                      >
                        Edit record
                      </Button>
                    )}
                  </div>
                  {editing && (
                    <div className="mt-3 grid gap-3 sm:grid-cols-3">
                      <label className="text-xs font-bold text-slate-600">
                        Attendance date
                        <input
                          type="date"
                          value={draftDate}
                          onChange={event => setDraftDate(event.target.value)}
                          className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-sm"
                        />
                      </label>
                      <label className="text-xs font-bold text-slate-600">
                        Status
                        <select
                          value={draftStatus}
                          onChange={event =>
                            setDraftStatus(
                              event.target.value as AttendanceStatus
                            )
                          }
                          className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-sm"
                        >
                          {["present", "absent", "late", "excused"].map(
                            status => (
                              <option key={status} value={status}>
                                {status[0].toUpperCase() + status.slice(1)}
                              </option>
                            )
                          )}
                        </select>
                      </label>
                      <label className="text-xs font-bold text-slate-600">
                        Reason or remarks
                        <input
                          value={draftReason}
                          onChange={event => setDraftReason(event.target.value)}
                          maxLength={240}
                          className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-sm"
                        />
                      </label>
                      <div className="flex gap-2 sm:col-span-3">
                        <Button
                          type="button"
                          disabled={update.isPending || !draftDate}
                          onClick={() =>
                            token &&
                            update.mutate({
                              token,
                              recordId: record.id,
                              attendanceDate: draftDate,
                              status: draftStatus,
                              reason: draftReason || undefined,
                            })
                          }
                        >
                          {update.isPending ? "Saving…" : "Save correction"}
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          disabled={update.isPending}
                          onClick={() => setEditingId(null)}
                        >
                          Cancel
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
        {notice && (
          <p
            className="mt-4 rounded-xl bg-emerald-50 p-3 text-sm font-semibold text-emerald-800"
            role="status"
          >
            {notice}
          </p>
        )}
      </CardContent>
    </Card>
  );
}

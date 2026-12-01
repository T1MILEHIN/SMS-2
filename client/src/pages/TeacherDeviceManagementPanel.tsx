import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { usePortalSession } from "@/contexts/PortalContext";
import { trpc } from "@/lib/trpc";
import { useState } from "react";

export default function TeacherDeviceManagementPanel() {
  const { token } = usePortalSession();
  const devices = trpc.portal.listTeacherAttendanceDevices.useQuery(
    { token: token ?? "" },
    { enabled: Boolean(token) }
  );
  const audit = trpc.portal.listTeacherDeviceAudit.useQuery(
    { token: token ?? "" },
    { enabled: Boolean(token) }
  );
  const [deviceKeyByTeacher, setDeviceKeyByTeacher] = useState<
    Record<string, string>
  >({});
  const unbind = trpc.portal.unbindTeacherAttendanceDevice.useMutation({
    onSuccess: () => {
      void devices.refetch();
      void audit.refetch();
    },
  });
  const rebind = trpc.portal.rebindTeacherAttendanceDevice.useMutation({
    onSuccess: () => {
      void devices.refetch();
      void audit.refetch();
    },
  });
  const createKey = () =>
    window.crypto?.randomUUID?.() ??
    `${Date.now()}-${Math.random()}-${Math.random()}`;

  return (
    <section
      className="mb-6 rounded-[24px] border border-emerald-100 bg-emerald-50/60 p-5 sm:p-6"
      aria-labelledby="teacher-device-management-title"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[.18em] text-emerald-700">
            Attendance security
          </p>
          <h3
            id="teacher-device-management-title"
            className="mt-2 text-xl font-black text-[var(--school-primary)]"
          >
            Teacher attendance devices
          </h3>
          <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-600">
            View active device bindings, unbind a replaced phone, and register a
            new device key for the teacher. Device secrets are never displayed.
          </p>
        </div>
        <span className="rounded-full bg-white px-3 py-1 text-xs font-black text-emerald-800">
          {devices.data?.length ?? 0} active
        </span>
      </div>
      {devices.isLoading ? (
        <Skeleton className="mt-5 h-32 rounded-2xl" />
      ) : devices.isError ? (
        <p
          className="mt-5 rounded-2xl bg-white p-4 text-sm text-red-700"
          role="alert"
        >
          Devices could not be loaded. {devices.error.message}
        </p>
      ) : (
        <div className="mt-5 overflow-x-auto rounded-2xl bg-white">
          <table className="w-full min-w-[780px] text-left text-xs">
            <caption className="sr-only">
              Active teacher attendance devices
            </caption>
            <thead>
              <tr className="border-b border-slate-100 text-[10px] uppercase tracking-wide text-slate-500">
                <th className="p-3">Teacher</th>
                <th className="p-3">Contact</th>
                <th className="p-3">Enrolled</th>
                <th className="p-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {devices.data?.map(device => (
                <tr
                  key={device.id}
                  className="border-b border-slate-50 align-top last:border-0"
                >
                  <td className="p-3">
                    <p className="font-bold text-slate-800">
                      {device.teacherName}
                    </p>
                    <p className="mt-1 text-slate-500">
                      @{device.teacherUsername}
                    </p>
                  </td>
                  <td className="p-3 text-slate-600">
                    {device.teacherPhone ||
                      device.teacherEmail ||
                      "No contact saved"}
                  </td>
                  <td className="p-3 text-slate-600">
                    {new Date(device.enrolledAt).toLocaleString()}
                  </td>
                  <td className="p-3">
                    <div className="flex flex-wrap gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          if (
                            window.confirm(
                              `Unbind the attendance device for ${device.teacherName}?`
                            )
                          )
                            unbind.mutate({
                              token: token ?? "",
                              deviceId: device.id,
                            });
                        }}
                        disabled={unbind.isPending}
                      >
                        Unbind
                      </Button>
                      <input
                        value={
                          deviceKeyByTeacher[String(device.teacherUserId)] ?? ""
                        }
                        onChange={event =>
                          setDeviceKeyByTeacher(current => ({
                            ...current,
                            [String(device.teacherUserId)]: event.target.value,
                          }))
                        }
                        className="h-9 min-w-52 rounded-lg border border-slate-200 px-2 text-xs"
                        placeholder="New device key"
                        aria-label={`New device key for ${device.teacherName}`}
                      />
                      <Button
                        size="sm"
                        onClick={() => {
                          const key =
                            deviceKeyByTeacher[String(device.teacherUserId)] ||
                            createKey();
                          setDeviceKeyByTeacher(current => ({
                            ...current,
                            [String(device.teacherUserId)]: key,
                          }));
                          rebind.mutate({
                            token: token ?? "",
                            teacherUserId: device.teacherUserId ?? 0,
                            deviceKey: key,
                          });
                        }}
                        disabled={rebind.isPending || !device.teacherUserId}
                      >
                        Re-bind
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!devices.data?.length && (
            <p className="p-4 text-sm text-slate-500">
              No teacher attendance devices are currently enrolled.
            </p>
          )}
        </div>
      )}
      <div className="mt-5 rounded-2xl bg-white p-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="font-black text-slate-800">Replacement history</p>
            <p className="mt-1 text-xs text-slate-500">
              Enrollment, re-bind, and unbind actions with the authorizing
              identity.
            </p>
          </div>
          <span className="text-xs font-bold text-slate-400">Last 100</span>
        </div>
        {audit.isLoading ? (
          <Skeleton className="mt-3 h-16 rounded-xl" />
        ) : (
          <div className="mt-3 space-y-2">
            {audit.data?.map(event => (
              <div
                key={event.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 p-3"
              >
                <div>
                  <p className="font-bold text-slate-800">
                    {event.eventType
                      .replace("attendance.teacher_device_", "")
                      .replaceAll("_", " ")}
                  </p>
                  <p className="text-xs text-slate-500">
                    {event.actorName} (@{event.actorUsername})
                  </p>
                </div>
                <time className="text-xs text-slate-500">
                  {new Date(event.createdAt).toLocaleString()}
                </time>
              </div>
            ))}
          </div>
        )}
        {!audit.isLoading && !audit.data?.length && (
          <p className="mt-3 text-sm text-slate-500">
            No device lifecycle events have been recorded yet.
          </p>
        )}
      </div>
      {(unbind.error || rebind.error) && (
        <p className="mt-3 text-sm font-semibold text-red-700" role="alert">
          {unbind.error?.message ?? rebind.error?.message}
        </p>
      )}
    </section>
  );
}

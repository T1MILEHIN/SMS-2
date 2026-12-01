import { BellRing, Pause, Play, Sparkles } from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { usePortalSession } from "@/contexts/PortalContext";
import { trpc } from "@/lib/trpc";

function audienceMatches(audience: string, role: string) {
  const normalized = audience.toLowerCase().replace(/[_-]/g, " ");
  return (
    normalized === "all" ||
    normalized === "everyone" ||
    normalized.includes(role.replace("_", " ")) ||
    (role === "student" && normalized.includes("student")) ||
    (role === "parent" && normalized.includes("parent"))
  );
}

export default function NotificationMarquee() {
  const { token, user } = usePortalSession();
  const [paused, setPaused] = useState(false);
  const notifications = trpc.portal.listRecords.useQuery(
    {
      token: token ?? "",
      module: "communication",
      recordType: "Notification",
      limit: 8,
    },
    { enabled: Boolean(token && user) }
  );
  const attendanceAlerts = trpc.portal.listRecords.useQuery(
    {
      token: token ?? "",
      module: "communication",
      recordType: "AttendanceRiskAlert",
      limit: 8,
    },
    {
      enabled: Boolean(
        token &&
          user &&
          ["admin", "super_admin", "teacher", "staff"].includes(user.role)
      ),
    }
  );
  const visible = useMemo(
    () =>
      [...(notifications.data ?? []), ...(attendanceAlerts.data ?? [])]
        .filter(
          item =>
            (item.status === "active" || item.status === "unread") &&
            audienceMatches(item.audience, user?.role ?? "")
        )
        .slice(0, 5),
    [attendanceAlerts.data, notifications.data, user?.role]
  );
  if (!user || !visible.length) return null;
  const items = [...visible, ...visible];
  return (
    <section
      className="notification-marquee border-b border-emerald-950/10 bg-[var(--school-primary)] text-white"
      aria-label="School notifications"
    >
      <div className="flex min-h-10 items-center gap-3 px-4 py-2 lg:px-8">
        <div className="flex shrink-0 items-center gap-2 rounded-full bg-white/12 px-3 py-1.5 text-[10px] font-black uppercase tracking-[.15em] text-amber-100">
          <BellRing className="h-3.5 w-3.5" />
          Notices
        </div>
        <div className="min-w-0 flex-1 overflow-hidden" aria-live="polite">
          <div
            className={`notification-marquee-track flex min-w-max items-center gap-8 ${paused ? "is-paused" : ""}`}
          >
            {items.map((item, index) => {
              const payload = item.payload as {
                category?: unknown;
                parentPhone?: unknown;
              } | null;
              const parentPhone =
                typeof payload?.parentPhone === "string"
                  ? payload.parentPhone
                  : "";
              return (
                <div
                  key={`${item.id}-${index}`}
                  className="inline-flex max-w-[min(78vw,700px)] items-center gap-2 text-xs font-semibold text-white/90"
                >
                  <button
                    type="button"
                    className="group inline-flex min-w-0 items-center gap-2 text-left transition hover:text-amber-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200"
                    onClick={() => {
                      window.location.href = "/portal/communication";
                    }}
                  >
                    <Sparkles className="h-3.5 w-3.5 shrink-0 text-amber-200 transition-transform group-hover:scale-110" />
                    <span className="truncate">{item.title}</span>
                    <span className="shrink-0 rounded-full bg-white/12 px-2 py-0.5 text-[9px] font-black uppercase tracking-wide text-amber-100">
                      {item.recordType === "AttendanceRiskAlert"
                        ? "attendance follow-up"
                        : String(payload?.category ?? "general")}
                    </span>
                  </button>
                  {parentPhone && (
                    <a
                      href={`tel:${parentPhone.replace(/[^+\\d]/g, "")}`}
                      className="shrink-0 rounded-full bg-amber-300 px-2 py-1 text-[9px] font-black uppercase tracking-wide text-emerald-950 transition hover:bg-amber-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                    >
                      Call parent
                    </a>
                  )}
                </div>
              );
            })}
          </div>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="shrink-0 rounded-full px-2 text-white hover:bg-white/12 hover:text-amber-100"
          onClick={() => setPaused(value => !value)}
          aria-label={
            paused
              ? "Resume notification marquee"
              : "Pause notification marquee"
          }
          aria-pressed={paused}
        >
          {paused ? (
            <Play className="h-3.5 w-3.5" />
          ) : (
            <Pause className="h-3.5 w-3.5" />
          )}
          <span className="sr-only">{paused ? "Resume" : "Pause"}</span>
        </Button>
      </div>
    </section>
  );
}

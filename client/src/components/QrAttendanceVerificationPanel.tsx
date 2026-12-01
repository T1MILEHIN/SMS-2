import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { usePortalSession } from "@/contexts/PortalContext";
import { trpc } from "@/lib/trpc";
import { useLocation } from "wouter";

const distanceBetween = (
  aLat: number,
  aLng: number,
  bLat: number,
  bLng: number
) => {
  const radians = (value: number) => (value * Math.PI) / 180;
  const earthRadius = 6371000;
  const dLat = radians(bLat - aLat);
  const dLng = radians(bLng - aLng);
  const value =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(radians(aLat)) * Math.cos(radians(bLat)) * Math.sin(dLng / 2) ** 2;
  return Math.round(
    earthRadius * 2 * Math.atan2(Math.sqrt(value), Math.sqrt(1 - value))
  );
};

export default function QrAttendanceVerificationPanel() {
  const [, navigate] = useLocation();
  const { token, user } = usePortalSession();
  const [qrData, setQrData] = useState("");
  const [historyPage, setHistoryPage] = useState(1);
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [notice, setNotice] = useState("");
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraError, setCameraError] = useState("");
  const [position, setPosition] = useState<GeolocationPosition | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const history = trpc.portal.listStudentQrAttendanceHistory.useQuery(
    { token: token ?? "", page: historyPage, pageSize: 8 },
    {
      enabled: Boolean(
        token && ["teacher", "admin", "super_admin"].includes(user?.role ?? "")
      ),
    }
  );
  const mark = trpc.portal.markStudentQrAttendance.useMutation({
    onSuccess: result => {
      setNotice(
        `${result.studentName} marked Present and verified by QR${result.distanceMeters === null ? "" : ` at ${result.distanceMeters}m from school`}.`
      );
      setQrData("");
      void history.refetch();
    },
    onError: error => setNotice(error.message),
  });
  const geofence = trpc.portal.attendanceGeofenceStatus.useQuery(
    { token: token ?? "" },
    {
      enabled: Boolean(
        token && ["teacher", "admin", "super_admin"].includes(user?.role ?? "")
      ),
    }
  );
  useEffect(
    () => () => {
      streamRef.current?.getTracks().forEach(track => track.stop());
    },
    []
  );
  useEffect(() => {
    if (cameraOpen && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
      void videoRef.current.play();
    }
  }, [cameraOpen]);
  useEffect(() => {
    if (!cameraOpen || !videoRef.current || !streamRef.current) return;
    const video = videoRef.current;
    let stopped = false;
    const detector =
      "BarcodeDetector" in window
        ? new (
            window as Window & {
              BarcodeDetector: new (options?: { formats: string[] }) => {
                detect: (
                  source: HTMLVideoElement
                ) => Promise<Array<{ rawValue?: string }>>;
              };
            }
          ).BarcodeDetector({ formats: ["qr_code"] })
        : null;
    const scan = async () => {
      if (stopped || !detector || video.readyState < 2) {
        if (!stopped) window.setTimeout(scan, 250);
        return;
      }
      try {
        const codes = await detector.detect(video);
        const value = codes[0]?.rawValue;
        if (value) {
          setQrData(value);
          setNotice("QR code captured. Review it, then verify attendance.");
          setCameraOpen(false);
          streamRef.current?.getTracks().forEach(track => track.stop());
          streamRef.current = null;
          return;
        }
      } catch {
        /* Continue scanning until the camera closes. */
      }
      if (!stopped) window.setTimeout(scan, 250);
    };
    void scan();
    return () => {
      stopped = true;
    };
  }, [cameraOpen]);
  if (!["teacher", "admin", "super_admin"].includes(user?.role ?? ""))
    return null;
  const startCamera = async () => {
    setCameraError("");
    if (
      !("mediaDevices" in navigator) ||
      !navigator.mediaDevices?.getUserMedia
    ) {
      setCameraError(
        "Camera scanning is unavailable in this browser. Use the manual QR fallback below."
      );
      return;
    }
    if (!("BarcodeDetector" in window)) {
      setCameraError(
        "This browser can open the camera but does not expose native QR detection. Paste the scanned QR value below instead."
      );
      return;
    }
    try {
      streamRef.current = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" } },
        audio: false,
      });
      setCameraOpen(true);
    } catch {
      setCameraError(
        "Camera permission was denied or unavailable. In your browser site settings, allow Camera for this portal, reload the page, then try again. You can also paste the QR value manually."
      );
    }
  };
  const locate = () => {
    if (!navigator.geolocation) {
      setNotice(
        "Geolocation is unavailable; QR verification can continue without a location check."
      );
      return;
    }
    navigator.geolocation.getCurrentPosition(
      setPosition,
      () =>
        setNotice(
          "Location permission was unavailable; QR verification can continue without a location check."
        ),
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 60000 }
    );
  };
  const submit = () => {
    if (!token || !qrData.trim()) return;
    mark.mutate({
      token,
      qrData: qrData.trim(),
      attendanceDate: date,
      latitude: position?.coords.latitude,
      longitude: position?.coords.longitude,
      accuracyMeters: position?.coords.accuracy,
    });
  };
  const locationLabel = !position
    ? "Location not checked"
    : geofence.data?.latitude == null || geofence.data.longitude == null
      ? "School geofence is not configured"
      : (() => {
          const distance = distanceBetween(
            position.coords.latitude,
            position.coords.longitude,
            geofence.data.latitude,
            geofence.data.longitude
          );
          return distance <= geofence.data.radiusMeters
            ? `Within school geofence · ${distance}m / ${geofence.data.radiusMeters}m`
            : `Outside school geofence · ${distance}m / ${geofence.data.radiusMeters}m`;
        })();
  const locationGood = Boolean(
    position &&
      geofence.data?.latitude != null &&
      geofence.data.longitude != null &&
      distanceBetween(
        position.coords.latitude,
        position.coords.longitude,
        geofence.data.latitude,
        geofence.data.longitude
      ) <= geofence.data.radiusMeters
  );
  return (
    <Card
      className="mb-6 border-0 bg-white shadow-sm"
      aria-labelledby="qr-attendance-title"
    >
      <CardHeader className="border-b border-slate-100">
        <CardTitle id="qr-attendance-title" className="text-xl">
          QR attendance verification
        </CardTitle>
        <p className="text-sm text-slate-500">
          Scan a student attendance QR code from the device camera, or use the
          manual fallback. Location status is shown before submission.
        </p>
      </CardHeader>
      <CardContent className="grid gap-3 p-4 sm:grid-cols-[1fr_180px_auto] sm:items-end sm:p-6">
        <div className="flex flex-wrap gap-2 sm:col-span-3">
          <Button
            type="button"
            variant="outline"
            onClick={startCamera}
            disabled={cameraOpen || mark.isPending}
          >
            Open camera scanner
          </Button>
          <Button type="button" variant="outline" onClick={locate}>
            Check current location
          </Button>
          <span
            className={`inline-flex items-center rounded-full px-3 py-2 text-xs font-bold ${locationGood ? "bg-emerald-100 text-emerald-800" : position && geofence.data?.latitude != null ? "bg-red-100 text-red-800" : "bg-slate-100 text-slate-700"}`}
            role="status"
          >
            {locationGood ? "Geofence match" : locationLabel}
          </span>
        </div>
        {geofence.data?.latitude == null || geofence.data?.longitude == null ? (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-950 sm:col-span-3" role="status">
            <p className="font-bold">School geofence is not configured.</p>
            <p className="mt-1 leading-5">QR verification can still record attendance, but location verification is unavailable until the administrator saves the school latitude and longitude.</p>
            {["super_admin", "admin"].includes(user?.role ?? "") ? (
              <button type="button" className="mt-2 font-black text-emerald-800 underline underline-offset-2" onClick={() => navigate("/portal/work/pages/legacy-app-admin-brand-settings")}>
                Open school identity and location settings
              </button>
            ) : (
              <p className="mt-1 font-semibold">Ask a school administrator to configure the school location.</p>
            )}
          </div>
        ) : null}
        <p className="text-xs text-slate-500 sm:col-span-3">
          Camera tip: use HTTPS, allow camera access when prompted, keep the QR
          code inside the frame, and use the manual fallback if the device
          browser cannot detect QR codes.
        </p>
        {cameraOpen && (
          <div className="relative overflow-hidden rounded-2xl bg-slate-950 p-2 sm:col-span-3">
            <video
              ref={videoRef}
              muted
              playsInline
              className="mx-auto aspect-video max-h-72 w-full rounded-xl object-cover"
              aria-label="Camera QR scanner preview"
            />
            <p className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-black/70 px-3 py-1 text-xs font-bold text-white">
              Point the camera at the student QR code
            </p>
            <Button
              type="button"
              variant="secondary"
              className="absolute right-4 top-4"
              onClick={() => {
                setCameraOpen(false);
                streamRef.current?.getTracks().forEach(track => track.stop());
                streamRef.current = null;
              }}
            >
              Close
            </Button>
          </div>
        )}
        {cameraError && (
          <p
            className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800 sm:col-span-3"
            role="alert"
          >
            {cameraError}
          </p>
        )}
        <label className="text-xs font-bold text-slate-600">
          Scanned QR data
          <textarea
            value={qrData}
            onChange={event => setQrData(event.target.value)}
            rows={3}
            placeholder="Camera result or pasted STUDENT_ATTENDANCE JSON"
            aria-label="Scanned student attendance QR data"
            className="mt-1 block min-h-20 w-full rounded-xl border border-slate-200 bg-white p-3 text-xs"
          />
        </label>
        <label className="text-xs font-bold text-slate-600">
          Attendance date
          <input
            type="date"
            value={date}
            onChange={event => setDate(event.target.value)}
            className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
          />
        </label>
        <Button
          type="button"
          disabled={mark.isPending || !qrData.trim() || !date}
          onClick={submit}
        >
          {mark.isPending ? "Verifying…" : "Verify & mark present"}
        </Button>
        {notice && (
          <p
            className={`rounded-xl p-3 text-sm font-semibold sm:col-span-3 ${notice.toLowerCase().includes("invalid") || notice.toLowerCase().includes("already") || notice.toLowerCase().includes("error") || notice.toLowerCase().includes("outside") ? "bg-red-50 text-red-700" : "bg-emerald-50 text-emerald-800"}`}
            role="status"
          >
            {notice}
          </p>
        )}
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 sm:col-span-3">
          <p className="text-xs font-black uppercase tracking-wide text-slate-600">
            Recent QR scans
          </p>
          {history.isLoading ? (
            <p className="mt-2 text-xs text-slate-500">Loading scan history…</p>
          ) : history.data?.items.length ? (
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              {history.data.items.map(row => (
                <div
                  key={row.id}
                  className="flex items-center justify-between gap-3 rounded-lg bg-white px-3 py-2 text-xs"
                >
                  <span className="truncate font-semibold">
                    {row.studentName} · {row.attendanceDate}
                  </span>
                  <span
                    className={
                      row.locationVerified
                        ? "text-emerald-700"
                        : "text-slate-500"
                    }
                  >
                    {row.locationVerified ? "Geofence verified" : "QR only"}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-2 text-xs text-slate-500">
              No QR scans recorded yet.
            </p>
          )}
          {history.data && history.data.total > 0 && (
            <div className="mt-3 flex items-center justify-between gap-2">
              <span className="text-xs text-slate-500">
                Page {historyPage} of{" "}
                {Math.max(
                  1,
                  Math.ceil(history.data.total / history.data.pageSize)
                )}
              </span>
              <div className="flex gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={historyPage <= 1}
                  onClick={() => setHistoryPage(page => page - 1)}
                >
                  Previous
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={
                    historyPage >=
                    Math.ceil(history.data.total / history.data.pageSize)
                  }
                  onClick={() => setHistoryPage(page => page + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

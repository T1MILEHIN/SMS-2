import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { usePortalSession } from "@/contexts/PortalContext";
import { trpc } from "@/lib/trpc";

export default function StudentAttendanceQrCard() {
  const { token, user } = usePortalSession();
  const [image, setImage] = useState("");
  const qr = trpc.portal.getStudentAttendanceQrPayload.useQuery(
    { token: token ?? "" },
    { enabled: Boolean(token && user?.role === "student") }
  );
  useEffect(() => {
    if (qr.data?.payload)
      void QRCode.toDataURL(qr.data.payload, {
        width: 220,
        margin: 2,
        errorCorrectionLevel: "H",
      }).then(setImage);
  }, [qr.data?.payload]);
  if (user?.role !== "student") return null;
  return (
    <Card
      className="mb-6 border-0 bg-white shadow-sm"
      aria-labelledby="student-attendance-qr-title"
    >
      <CardHeader className="border-b border-slate-100">
        <CardTitle id="student-attendance-qr-title" className="text-xl">
          My attendance QR
        </CardTitle>
        <p className="text-sm text-slate-500">
          Show this code to an authorized attendance marker. The code is
          school-specific and signed against your student profile.
        </p>
      </CardHeader>
      <CardContent className="flex flex-col items-center gap-3 p-5">
        {qr.isLoading ? (
          <p className="text-sm text-slate-500">
            Generating your attendance code…
          </p>
        ) : qr.isError ? (
          <p
            className="rounded-xl bg-red-50 p-3 text-sm text-red-700"
            role="alert"
          >
            The attendance QR could not be generated. {qr.error.message}
          </p>
        ) : image ? (
          <>
            <img
              src={image}
              alt={`Attendance QR for ${qr.data?.studentName ?? "student"}`}
              className="h-56 w-56 rounded-xl border border-slate-200 p-2"
            />
            <p className="text-center text-xs text-slate-500">
              Keep this code private and show it only at school attendance
              check-in.
            </p>
          </>
        ) : null}
      </CardContent>
    </Card>
  );
}

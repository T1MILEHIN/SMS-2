import nodemailer from "nodemailer";

export type AttendanceEmailPayload = {
  to: string;
  parentName: string;
  studentName: string;
  schoolName: string;
  attendanceDate: string;
  status: "present" | "absent" | "late" | "excused";
  reason?: string;
  verifiedByQr?: boolean;
  distanceMeters?: number | null;
};

export function smtpIsConfigured() {
  return Boolean(
    process.env.SMTP_HOST &&
    process.env.SMTP_USER &&
    process.env.SMTP_PASS
  );
}

export async function sendAttendanceEmail(payload: AttendanceEmailPayload) {
  if (!smtpIsConfigured()) {
    return { sent: false, reason: "smtp_not_configured" as const };
  }

  const port = Number(process.env.SMTP_PORT ?? "587");
  const secure = (process.env.SMTP_SECURE ?? "false").toLowerCase() === "true";
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  const subject = `${payload.schoolName}: ${payload.studentName} — ${payload.status} ${payload.attendanceDate}`;
  const verification = payload.verifiedByQr
    ? `\nVerified by: School attendance QR code${payload.distanceMeters != null ? ` (${payload.distanceMeters} m from school)` : ""}.`
    : "";
  const reason = payload.reason?.trim() ? `\nReason: ${payload.reason.trim()}` : "";
  const text = `Dear ${payload.parentName},\n\n${payload.studentName} was marked ${payload.status} for ${payload.attendanceDate}.${reason}${verification}\n\nRegards,\n${payload.schoolName}`;

  await transporter.sendMail({
    from: process.env.SMTP_FROM ?? process.env.SMTP_USER,
    to: payload.to,
    subject,
    text,
  });
  return { sent: true as const, reason: null };
}

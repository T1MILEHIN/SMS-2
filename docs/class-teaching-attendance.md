# Class Teaching Attendance

The academic workspace now includes **Class Teaching Attendance** for lesson delivery accountability. A teacher can record the date, class, subject, period number, allotted minutes, taught minutes, teaching status, and an optional note. The supported statuses are completed, shortened, missed, and substituted.

The server prevents duplicate records for the same teacher, class, date, and period. Teachers can see their own records; administrators can review school-wide records for a selected date. The dashboard reports allotted minutes, taught minutes, completed periods, exception periods, and a completion percentage calculated from taught minutes against allotted minutes.

The workflow is available under the Academics workspace. Historical attendance and teaching records are append-only from this feature; corrections should be handled through the existing administrative review and audit workflows.

## Separate student attendance timing and follow-up alerts

Teacher attendance continues to use the existing geofenced teacher schedule, including its own clock-in window and closing time. Student attendance now has a separate administrator-controlled opening time, timezone, and lateness threshold. The automated follow-up service does not read the teacher schedule.

After the student attendance opening time plus the configured one-hour follow-up interval, students without a present, late, absent, or excused record for the local school date generate a duplicate-safe `AttendanceRiskAlert`. The alert is delivered to all active administrators and the active class teacher assigned to the student’s class. For authorized staff, the alert includes the available parent name, phone number, email, and a direct `Call parent` action. Each student/date combination uses a stable alert key so retries do not create duplicate notices.

The callback is available at `/api/scheduled/attendance-alerts` and is designed for the platform’s HTTP heartbeat scheduler. It must be scheduled only after the site has been deployed, because the production callback URL must be reachable by the scheduler.

## Device-bound teacher phone attendance

The teacher phone attendance alternative now requires an enrolled browser device key for the teacher account before clock-in or clock-out can proceed. The browser stores a per-device key locally, while the server stores only its SHA-256 digest in the existing school-scoped portal-record system. Every location attendance request sends the key and is rejected when it does not match the active enrollment. The geofence, teacher-specific time window, duplicate attendance protections, and student QR-only rule remain unchanged. An authorized school administrator can re-bind a teacher’s active device when the original phone is replaced.

## Administrator device management

Administrators can open **Teacher Attendance Devices** under Attendance to view active teacher bindings without exposing device keys, unbind a replaced device, and re-bind a teacher with a new key. The replacement history panel records enrollment, re-bind, and unbind events with the authorizing administrator and timestamp. External email and SMS delivery for successful re-binding is intentionally deferred until the school selects and configures a provider; the in-app records and audit events remain available.

## Student class-period attendance

The Attendance workspace now includes **Student Class-Period Attendance** for administrators and teachers. Staff select a class, date, teaching period, and subject, load the active student roster, then record each learner as present, late, absent, or excused. Saving the same student, class, date, period, and subject updates the existing record rather than creating a duplicate. Administrators and teachers can review saved records, while student-facing visibility remains limited to authorized personal records. This workflow is separate from teacher geofence attendance and the student daily lateness schedule.

## Parent email notifications

Every successful student attendance record, including QR check-ins, creates an in-app notification for linked parent accounts. When SMTP variables are configured, the system also sends the attendance confirmation or alert by email. Configure `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, and optional `SMTP_FROM` in the Node environment. Email delivery status is stored in `AttendanceNotificationDelivery` as `sent`, `queued`, or `failed`; missing SMTP or parent email addresses are recorded explicitly and do not block attendance saving.

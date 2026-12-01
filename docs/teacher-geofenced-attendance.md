# Teacher Geofenced Attendance Link

## Admin placement

The feature is available in **Admin → Academic Operations → Academics** beside the teaching attendance workflow. Administrators set the permitted radius in metres after saving the school latitude and longitude.

## Teacher workflow

Teachers use the **Teacher phone attendance link** panel as an alternative to scanning the teacher QR code. The browser requests high-accuracy location from the teacher's phone, and the server calculates the distance to the saved school coordinates using the Haversine formula. Attendance is accepted only when the distance is within the configured radius and the reported accuracy is usable.

The action is authenticated through the teacher's school session, records the method, distance, radius, accuracy, date, and audit event, and rejects a second geofenced mark for the same teacher and day. A teacher must grant browser location permission; the link itself is not treated as sufficient proof of presence.

## Student rule

This alternative is restricted to teacher accounts. Student attendance remains QR-only and no student-facing geofence action is rendered or authorized by the server.

## Limits and safety

Administrators may configure a radius from 25 to 2,000 metres. The school must have valid coordinates before the radius can be saved or a teacher can mark attendance. Out-of-radius, low-accuracy, missing-coordinate, unauthorized-role, and duplicate requests return clear errors. The implementation uses the existing MySQL record and settings contracts and requires no worker process, making it suitable for Fajiweb shared hosting.

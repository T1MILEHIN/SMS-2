# Academic Structure Administration

The new workflows are grouped under **Admin → Academic operations** at `/portal/academics`. They appear above the preserved academic workflow cards for administrators and super administrators; teacher, parent, student, and staff views retain their existing navigation and do not receive write controls.

| Workflow | Storage contract | Admin action |
|---|---|---|
| Academic year and term | Existing `portal_settings` row with key `academic_context` | Save the active academic year and First, Second, or Third Term |
| Departments | Existing `portal_records` rows with `recordType = Department`, `module = academics`, and `status = active` | Create Science, Arts, Commercial, or custom departments; duplicate active names are rejected |
| Class teachers | Existing `portal_records` rows with `recordType = ClassTeacherAssignment`, `module = academics`, and `status = active` | Assign an active teacher to a class; a replacement deactivates the prior active assignment for that class |

All writes require a `super_admin` or `admin` portal role, are scoped to the administrator’s school, and create an audit event. Existing Django model names and the React route registry remain unchanged. The implementation intentionally uses current MySQL-backed settings and record contracts to remain lightweight for Fajiweb shared hosting and avoid a destructive migration.

The panel provides loading, error, empty, validation, success, and responsive states. Class-teacher records include the selected department as payload metadata so later attendance, lesson-note, assessment, and communication workflows can use the same assignment context.

## Operational sequence

Set the academic year and term first. Create the departments that the school uses. Then assign each class to an active teacher and, where applicable, a department. Reassigning a class creates a new active assignment and marks the previous assignment as replaced; the audit timeline records the administrator who made the change.

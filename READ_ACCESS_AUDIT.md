# Portal Read-Access Audit

This audit records every current read-oriented portal procedure and the access boundary verified in `server/routers/portal.ts` and `server/portal.integration.test.ts`. It preserves the school portal rule that a user may only read data attached to the same school and intended for their role, relationship, ownership, or audience.

| Procedure | Caller | Scope rule | Validation evidence |
|---|---|---|---|
| `setupStatus` | Public | Returns only whether any portal account exists; it exposes no school, user, or record data. | Procedure review |
| `me` | Authenticated user | Resolves the caller from their session token and returns only that user plus their school branding. | Session authentication review |
| `dashboard` | Authenticated user | Uses `recordScopeFilters` for metrics, activity series, recent messages, and notifications. The filter applies school, role module, owner, linked-learner, and audience rules. | Multi-role dashboard integration assertions |
| `listUsers` | Super admin or admin | Restricts the result to the caller's `schoolId`. | Role guard review |
| `listFamilyRecords` | Parent | Requires active parent role and active parent-student links. Reuses parent record scope filters, then limits to linked learner identifiers. Teacher-only records are excluded. | Parent-family privacy integration assertions |
| `listRecords` | Authenticated user | Rejects unavailable modules with `FORBIDDEN`, then applies school, role module, ownership, audience, and linked-family filters. | Teacher, staff, parent, student, and admin integration assertions |
| `listPublishedMedia` | Authenticated user with `work` access | Requires the role to read the learning workspace; returns only published class-media records for the same school and their attached file metadata. | Parent, student, and staff media/file-metadata integration assertions |
| `verifyResultCheckerPin` | Public verification flow | Looks up only an available PIN and atomically marks it used. It returns a validity result and school identifier, never a student record or account. | Procedure review |

## Role Scope Summary

| Role | Permitted record modules | Personal / audience constraints |
|---|---|---|
| Super admin, admin | All modules | Same-school data only; administrative roles may review school-wide records. |
| Teacher | Teaching, assessment, timetable, communication, work, intelligence, operations, HR, analytics | Own records, teacher/class/school audience records; finance module is denied. |
| Parent | Family, learning, academic, attendance, results, finance, payments, communication, calendar, engagement, analytics, intelligence, approvals | Own requests; active linked learners' parent/class/school records; teacher-only learner records are excluded. |
| Student | Learning, academics, attendance, calendar, results, analytics, intelligence, finance, payments, communication, engagement | Own records; related records shared with student, parent, class, or school audiences; teacher-only records are excluded. |
| Staff | Operations, academics, attendance, communication, calendar, work, HR, approvals | Own records plus staff/school audience records; finance module is denied. |

## Verification Result

The MySQL integration suite creates an isolated temporary school without touching a configured school. It verifies teacher and staff finance denial, administrator finance visibility, linked-parent family privacy, student exclusion from teacher-confidential notes, parent/student/staff published-media reads, attached file metadata delivery, and scoped dashboard aggregates. The suite currently passes with **9 tests**.

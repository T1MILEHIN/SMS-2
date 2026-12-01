# Assignment and Examination Management

The Results & report cards workspace now includes a dedicated **Assignment & Examination Management** section. It reuses the existing `portalRecords` contract and preserves the established record types: `Assignment`, `ContinuousAssessment`, `MidTermTest`, `Exam`, `ExamQuestion`, and `AdminExamQuestions`.

Teachers, administrators, and super administrators can create school-scoped assessment records. Teacher-created publishable records are stored as `pending` for administrator vetting even when the form submits an initial draft status. Administrators can review records from the existing Approvals & review workspace, correct or mark content, approve it, return it for revision, and publish approved content to students.

Students receive only published records for publishable academic types. Parents continue to use the existing scoped results and report-card workflows; no model or data contract was renamed. Continuous assessment payloads continue to honor the school-wide one-CA or two-CA setting, so report-card calculations and visible components remain consistent with the administrator configuration.

The new panel provides a responsive creation form, assessment-type cards, recent activity, loading states, empty states, and error feedback. It uses the existing tRPC procedures and does not introduce resident workers, queues, or heavy dependencies, keeping the implementation suitable for Fajiweb shared hosting.

## Workflow states

| State | Meaning | Who can perform it |
| --- | --- | --- |
| `pending` | Submitted content awaits administrator review | Teacher submission or administrator workflow |
| `rejected` | Content was returned with reviewer feedback | Administrator |
| `approved` | Content passed review but is not yet visible to students | Administrator |
| `published` | Content is available to students through scoped reads | Administrator |

## Existing procedure contracts reused

The UI calls `listRecords` for the five assessment types, `createRecord` for new work, `updateRecordStatus` for approval and return decisions, `updateAcademicContent` for correction and marking, and `publishAcademicContent` for final release. These procedures retain the existing role and school-scope checks.

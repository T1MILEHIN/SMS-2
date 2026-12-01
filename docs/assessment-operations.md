# Assessment Operations

The Results & report cards workspace now includes lightweight assessment operations that preserve the existing `portalRecords` and `portalFiles` contracts. Existing record types remain unchanged: `Assignment`, `ContinuousAssessment`, `MidTermTest`, `Exam`, `ExamQuestion`, and `AdminExamQuestions`.

## Rich authoring

Teachers and administrators can capture learner instructions, subject and class, total marks, answer keys, marking rubrics, due dates, and optional attachments. Attachments are uploaded through the existing school-scoped file-storage procedure after the assessment record is created. Teacher-created publishable records still enter the existing administrator vetting flow.

## Assignment workflow

A published assignment can receive a class or individual submission through `AssignmentSubmission`. The service records the submitting learner, content, submission time, and whether it was late relative to the assignment due date. Teachers and administrators can grade the submission, record marks, calculate a percentage, attach rubric values, and send written feedback. Student scope checks prevent a student from submitting on behalf of another student.

## Examination logistics

Administrators can create an `ExamSchedule` with subject, class, scheduled date and time, duration, venue, and total marks. A school-scoped `ExamSeatingPlan` stores room and seat allocations and rejects duplicate room-seat pairs. Administrators can assign registered teachers to an `ExamInvigilation` duty with an explicit responsibility description.

## Reports

Administrators and teachers can download a CSV examination report containing student, marks obtained, total marks, percentage, grade, and remarks. The report is intentionally generated in memory and downloaded by the browser, avoiding a resident worker or heavy document-generation dependency on shared hosting. The CSV is suitable for printing or opening in a spreadsheet.

## Role summary

| Capability | Teacher | Administrator | Student |
| --- | --- | --- | --- |
| Create assessment | Yes | Yes | No |
| Submit assignment | Yes, when acting for a class workflow | Yes | Yes, own account only |
| Grade and provide feedback | Yes | Yes | No |
| Schedule examination | Yes | Yes | No |
| Seating and invigilation setup | No | Yes | No |
| View published learner content | Yes | Yes | Yes |
| Download examination report | Yes | Yes | No |

All new procedures enforce school ownership and role authorization, and all state changes are recorded in the existing audit-event stream.

# Curriculum Packs, Teaching Reports, and Timetable Import

## Admin placement

These workflows are available in **Admin → Academic Operations → Academics**. Existing preserved academic pages remain available below the new controls.

## Curriculum packs

A curriculum pack is a school-scoped reusable grouping of subjects from the subject catalogue. Administrators provide a pack name and a comma-separated subject list. The server trims values, removes duplicates, limits packs to 100 subjects, and stores the pack as a `CurriculumPack` record. Packs are additive and do not rename or delete the underlying subject records.

## Teaching attendance report

Administrators can filter teaching-period attendance by teacher, start date, and end date. The report displays date, teacher, class, subject, period, taught/allotted minutes, and status. The Print report action uses the browser print flow, allowing the administrator to save a PDF or print a paper report. Only records belonging to the administrator's school are returned.

## Timetable CSV import

The timetable upload accepts CSV columns `teacher`, `class_name`, `subject`, `day`, `period`, `start_time`, `end_time`, and optional `room`. Files are limited to 5 MB and the first 500 data rows are processed. Required-field failures and duplicate teacher/class/period combinations are reported per row. Valid entries are stored as school-scoped `TimetableEntry` records, and the import is protected by administrator authorization and an audit event.

## Shared-hosting considerations

Parsing is dependency-free, bounded, and performed inside the existing Node process. The workflow does not require workers, a queue, a browser automation service, or a long-running background process, making it suitable for Fajiweb Node.js Application Manager hosting.

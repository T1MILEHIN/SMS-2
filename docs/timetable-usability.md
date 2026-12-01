# Timetable Usability Enhancements

The timetable wizard now reads active registered teachers and active registered subjects from the school-scoped portal data. The selector uses native HTML datalist controls, keeping the interface lightweight and allowing an administrator to plan a subject before it is formally registered. Subject classification is displayed when a registered subject is selected.

Administrators can recalculate period times from the configured per-subject durations and break durations. The recalculation starts at the first period’s start time, applies each allocation’s duration in sequence, and carries configured breaks into the next period’s start. The generated preview continues to warn when a selected lesson duration exceeds a named period.

A saved timetable view is included in the wizard. It can be filtered by class, teacher, and day, and opens a browser print view containing only matching lesson rows. The view uses existing `TimetableEntry` records, is school-scoped, and does not require a resident worker, queue, or heavy scheduling library, which keeps it appropriate for Fajiweb shared hosting.

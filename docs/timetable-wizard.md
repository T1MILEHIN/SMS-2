# Timetable Setup Wizard

The administrator Academic workspace now includes a four-step timetable setup wizard. It collects the school’s operating days, named periods with start and end times, configurable recess/short-break/lesson-break/other rows, and lesson allocations containing teacher name, subject, class, weekly frequency, and lesson duration in minutes.

Generation is intentionally lightweight for shared hosting. The server creates an in-memory preview, prevents a teacher or class from occupying two generated slots on the same day and period, reports unmet weekly frequency, preserves break rows for review, and warns when a subject duration exceeds its selected period length. The administrator must review the generated preview before saving. Saving inserts only lesson rows as existing `TimetableEntry` records and retains the established timetable contract.

The wizard does not require a resident worker, external scheduler, or heavy optimization library. It is suitable for cPanel Node.js Manager deployments with limited memory. Schools with complex constraints can use the preview warnings and existing timetable conflict-detection workflow for a second review before publishing the schedule.

# Student Scholarship Management

Scholarship awards use the existing `portal_records` contract with `module = scholarships` and `recordType = Scholarship`; no existing model names were changed. Each record is linked to a school and an actual student account.

The administrator form captures scholarship type, sponsor category, external organisation name when applicable, coverage categories, start and end dates, tuition amount, amount covered, tuition percentage, and notes. Coverage can include tuition, uniform, textbooks, transport, boarding, meals, exams, or another school-defined item.

New records start as `pending`. School administrators can approve, reject, suspend, activate, or complete an award. Parents and students receive scoped read-only views; parents see linked wards only, while students see their own awards. Every creation and status change is school-scoped and written to the portal audit event stream.

The feature is grouped under **Scholarships** in the administrator, parent, and student navigation. Parents and students see only the award details permitted by their account scope; administrators retain the full setup and review controls.

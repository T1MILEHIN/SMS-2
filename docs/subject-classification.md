# Subject Classification

School subject registration now requires one of two classifications: **Core subject** or **Elective / Trade subject**. The existing subject record name and stable subject key remain unchanged; the classification is stored in the existing `portal_records.payload` object for each `Subject` record.

The administrator registration form presents an accessible classification selector alongside the searchable catalogue, learner level, and school section. The server validates the value as either `core` or `elective_trade`, persists it with the section and description, and records it in the academic audit event. Invalid classifications are rejected before a record is created.

Historical subject records remain intact. New academic consumers should read `payload.classification` and render `core` as “Core” and `elective_trade` as “Elective / Trade”. This preserves report, fee, timetable, and alias references that use the existing subject title or stable key.

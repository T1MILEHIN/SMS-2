# Mansaviour School Portal Release Audit

## Validation scope

This audit covers the React 19 client, Node.js/tRPC services, MySQL persistence, six portal roles, preserved route registry, academic approval lifecycle, finance/result-checker workflows, communications, media, admissions, HR/operations, and learning-intelligence workflows. Existing model and record-type names remain unchanged; new workflows use additive portal record types.

## Role-by-role dashboard evidence

| Role | Verified summaries | Verified actions and destinations | Verified states and access | Responsive/accessibility evidence |
|---|---|---|---|---|
| Super admin | School metrics, approvals, finance, activity and attendance charts | Admin delegation, brand settings, approval/publishing, exports, finance reconciliation, service health | Administrator-only mutations and scoped school records covered by integration tests | Shared authenticated layout, keyboard-reachable controls, mobile SheetTitle |
| Admin | Approval, operations, finance, people and communication summaries | Lesson-note and exam vetting, publishing, admissions review/export, HR cases, branding | Lower-level users cannot perform privileged actions; loading/error/empty feedback present in preserved workspaces | Shared responsive shell and semantic school-brand tokens |
| Teacher | Classes, attendance, gradebook, work, timetable, media and intelligence summaries | Attendance, academic submissions, media publishing, learning signals, resonance and potential analysis | Teacher cannot read administrator finance workspaces; approved-only academic visibility enforced | Touch-safe sidebar/drawer, dense tables use overflow-safe wrappers |
| Parent | Linked wards, results, attendance, finance, notices and engagement summaries | Ward records, notices, result-checker access, communication, meetings, loud-alert opt-in | Family reads are restricted to active linked wards and permitted audiences | Mobile navigation, readable cards/forms, announcement detail states |
| Student | Work, academics, attendance, calendar, results and intelligence summaries | Study/workspace records, approved academic content, attendance and learning views | Student receives only approved/published content and permitted linked records | Responsive shared workspace and accessible controls |
| Staff | Operations, calendar, communication and HR summaries | Leave requests, operations cases, communications and service workflows | Staff access excludes finance and restricted teacher/private records | Responsive shared workspace and keyboard-reachable controls |

## Interaction and service evidence

The integration suite validates administrator delegation, role privacy, academic correction and publication, CA-aware report cards, invoices and receipts, result-checker PIN generation and verification, media publishing and file metadata, notification rules, payroll creation, service health, learning decay signals, invoice reconciliation, leave requests, safeguarding and compliance cases, admissions export, school export, latent-potential analysis, and teacher-student resonance. The client suite validates announcement filters/pagination helpers, protected-route behavior, dashboard enhancement wiring, loud-alert controls, and responsive navigation contracts.

## Semantic palette and decision-signal evidence

The authenticated root now derives semantic CSS variables from `buildSchoolPalette`, covering monochromatic, analogous, complementary, triadic, and polyadic relationships. Stable variables include primary, accent, surface, muted surface, text, muted text, success, warning, danger, and five chart colors. Invalid custom colors fall back to safe defaults, and the palette generator has deterministic unit coverage.

The overview now includes a live decision-signals panel backed by the dashboard’s scoped 500-record activity window. It reports approval queue records, teaching workload records, family engagement records, and learning-intelligence records. Each signal has a text count, an accessible label, a non-color text fallback, and a restrained progress treatment. Existing activity, attendance, and fee charts remain available with summaries and screen-reader descriptions.

## Responsive evidence

The public login and unauthenticated `/portal` fallback were visually checked at 320px, 375px, 768px, 1024px, and 1280px. The authenticated and preserved workspaces use the same breakpointed shell, mobile Sheet navigation with an accessible title and description, `min-w-0` content constraints, overflow-safe dense content, and responsive grid utilities. Protected routes correctly redirect to the unauthenticated entry point when no session cookie is present; authenticated dashboard visual review is performed after local sign-in because it requires a session.

## Release commands

```bash
pnpm check
pnpm test -- --run
pnpm build
```

The current validation result is **7 test files and 28 tests passing**, with TypeScript checks and the production build passing. The only build notice is the expected bundle-size advisory from the existing single-page client bundle; the deployment remains Node.js-compatible and avoids heavyweight server workers.

## Dashboard enhancement release

The current enhancement release adds a role-scoped task inbox and decision center, Teacher Today guidance, parent family action-plan messaging, administrator approval bulk actions with confirmation and audit events, timetable conflict detection for teacher/class/room collisions, persisted fee installment plans with total validation, transparent attendance-risk thresholds, staff document expiry and HR exception queues, and printable management reports with bounded CSV output.

The controls are integrated into the preserved portal workspaces rather than creating disconnected pages. New procedures are covered by the integration suite, and the release currently passes TypeScript checking, 8 Vitest files with 31 tests, production build, page-parity, role-navigation, and model-contract audits. Public login screenshots were verified at desktop and 375px mobile widths; protected routes intentionally redirect to the login screen when no session cookie is present.

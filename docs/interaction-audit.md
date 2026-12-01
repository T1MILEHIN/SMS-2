# Dashboard Interaction Audit

The portal uses one role-aware navigation registry and one authenticated workspace renderer. This makes the interaction surface auditable without duplicating six separate dashboard implementations. Every navigation entry resolves to a preserved module workspace, the overview actions resolve to the same module destinations, and record forms persist through the portal router.

| Role | Navigation and quick actions | Primary forms/actions checked | State handling checked |
|---|---|---|---|
| Super admin | Approvals, operations, finance, people, communications, settings, analytics | Admin delegation, brand palette, academic review/publish, invoice/receipt/reconciliation, school export, service health | Auth redirect, loading, mutation errors, success status, empty lists |
| Admin | Approvals, operations, finance, people, communications, settings, analytics | Academic vetting, admissions review/export, HR/compliance cases, finance workflows, brand settings | Permission errors, approval failures, empty queues, persisted success messages |
| Teacher | Classes, attendance, assessments, gradebook, timetable, media, communications, workload, revision, analytics | Attendance, lesson notes, exam questions, class media, learning signals, latent potential, resonance | Draft/pending/approved visibility, loading/error states, no finance access |
| Parent | Children, attendance, results, PIN/result checker, fees, communication, meetings, notifications, engagement, services, analytics | Linked-ward records, notice search/filter/detail, loud-alert opt-in, result-checker verification, family communication | Linked-ward privacy, unread/read notices, empty family state, query failure feedback |
| Student | Timetable, attendance, tasks, assignments, study plans, portfolio, revision packs, finance, results, learning materials, analytics | Approved academic reads, work records, attendance and study workflows | Published-only visibility, protected route redirect, empty and loading states |
| Staff | Operations, communication, calendar, HR, approvals | Leave requests, compliance cases, safeguarding incidents, operational records | Restricted finance reads, validation feedback, open/pending status handling |

## Evidence commands

```bash
pnpm check
pnpm test -- --run
pnpm build
```

The current suite contains seven test files and 28 passing tests. It includes role privacy assertions, administrator delegation, academic review and publishing, CA-aware report cards, invoice and receipt transitions, result-checker PIN validation, media/file reads, learning signals, reconciliation, leave, safeguarding/compliance, school export, UI helper behavior, responsive navigation contracts, and protected-route behavior.

The implementation inventory is generated in `docs/interaction-inventory.md`. It records all explicit navigation destinations, labelled controls, and client mutation hooks. No dashboard placeholder text or “coming soon” handler was introduced; preserved workflows use durable record creation and existing authenticated mutations, while concrete finance, HR, admissions, export, and intelligence actions are available through the portal router.

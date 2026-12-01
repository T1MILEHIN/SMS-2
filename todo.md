# Project TODO

- [x] Employ real-data graphs and charts only when they materially improve decisions for attendance, achievement, finance, HR, engagement, approvals, operations, and learning intelligence; pair each with a text summary and appropriate non-chart fallback.
- [x] Define and apply cohesive, accessible monochromatic, analogous, complementary, triadic, and polyadic palette families with stable semantic roles for surfaces, typography, actions, status, alerts, and charts.
- [x] Audit color blending, saturation restraint, contrast, and cross-page consistency across selected school palette modes.
- [x] Replace any non-professional legacy presentation patterns with the new educator design system while preserving and regression-testing every route, role, mutation, approval transition, and persisted data behavior.
- [x] Establish and apply a distinctive creative-direction system for the portal, including brand signature, editorial typography, composition, surfaces, icon treatment, motion, and role-appropriate visual emphasis.
- [x] Research and document an educator-dashboard design system grounded in hierarchy, rhythm, contrast, unity, emphasis, accessibility, and responsive usability.
- [x] Implement school-configurable monochromatic, analogous, complementary, triadic, and polyadic color relationships as semantic design tokens rather than arbitrary page-level colors.
- [x] Apply the researched design system consistently to navigation, dashboards, charts, forms, status states, and preserved page workspaces without changing functionality.
- [x] Apply new UX/UI patterns only behind preserved routes, role rules, data contracts, forms, actions, approval states, and workflow behavior; verify no functional regression during visual redesign.
- [x] Add role-appropriate charts for attendance, academic progress, fee collection, workload, engagement, approvals, and learning signals using real portal data.
- [x] Provide chart loading, empty, error, responsive, keyboard-readable, and text-summary states so every visualization remains usable without relying on color alone.
- [x] Apply a consistent educator-centered visual system across the React portal, including typography, spacing, color hierarchy, cards, data density, and clear action priority.
- [x] Improve responsive Admin, Teacher, Parent, Student, and Staff navigation with touch-safe mobile controls and readable small-screen layouts.
- [x] Audit WCAG-oriented contrast, focus states, labels, feedback states, reduced-motion behavior, and keyboard access across portal controls.
- [x] Refine dashboards and preserved-page workspaces with purposeful empty states, status treatment, summaries, micro-interactions, and role-specific information hierarchy.
- [x] Replace render-phase protected-route redirects with effect-based navigation.
- [x] Enforce role- and audience-scoped MySQL reads for parent, student, teacher, staff, and administrator records.
- [x] Wire parent-student links into the parent React dashboard and family pages with scoped ward records.
- [x] Add tests for protected-route redirects, role/module read scopes, and rendered family privacy.
- [x] Complete every listed React/Node feature, validation step, and Fajiweb deployment artifact before preparing the final user delivery.
- [x] Produce and satisfy a one-for-one registry covering every legacy page and every newly added page; no page may be omitted from the React route map and final audit.
- [x] Produce a source-of-truth inventory of Django models, URL routes, templates, role navigation, management commands, and media workflows.
- [x] Document Django management commands and their cron/runtime purpose for Node equivalents.
- [x] Document legacy media workflows, upload endpoints, access rules, and storage requirements for videos, charts, images, documents, and ID-card assets.
- [x] Write the complete legacy route inventory with named route, URL path, purpose, and intended role scope.
- [x] Run and save a page-parity route audit proving every registry entry resolves and is reachable by an intended role.
- [x] Document concrete legacy media upload/read endpoints, visibility rules, and storage behaviors for class media, student documents, and ID-card assets.
- [x] Replace the provisional SQLite data layer with a fresh MySQL schema and migration workflow without importing Django records.
- [x] Remove SQLite-specific runtime and deployment artifacts after MySQL conversion is verified.
- [x] Create Fajiweb Node.js Application Manager startup, MySQL environment, writable-storage, and cron deployment support.
- [x] Define concrete MySQL tables or a documented identifier mapping for each legacy Django model contract without destructive changes to the original project.
- [x] Omit Django data import/export tooling by explicit user decision; the MySQL portal starts with fresh records.
- [x] Enforce route-level role-based access control for super admin, school admin, teacher, parent, student, and staff roles.
- [x] Complete the application of primary, accent, and selected colour-scheme settings across all logged-in surfaces.
- [x] Add a role-authenticated runtime branding verification beyond static source checks.
- [x] Replace remaining fixed brand hex values in preserved-page workspaces and overview components with shared brand tokens.
- [x] Build grouped Admin navigation for academic operations, school operations, learning intelligence, finance, HR/payroll, administration tools, approvals, and brand settings.
- [x] Audit and expose Teacher navigation for classes, attendance, assessments, gradebook, timetable, media, communications, workload, revision packs, and analytics.
- [x] Audit and expose Parent navigation for children, attendance, results, result-checker PIN purchases, fees, communication, meetings, notifications, engagement, services, and analytics.
- [x] Audit and expose Student navigation for timetable, attendance, tasks, assignments, study plans, portfolio, revision packs, finance, results, learning materials, and analytics.
- [x] Implement concrete MySQL-backed academic and attendance domain services beyond generic records.
- [x] Implement concrete parent-linking, notification, loud alert, meeting, engagement, and delegate services.
- [x] Implement concrete finance, invoice, receipt, result-checker PIN, reconciliation, and payment-matching services.
- [x] Implement concrete HR/payroll, leave, compliance, incident, safeguarding, and audit services.
- [x] Implement concrete admissions review, owner-alert, approval, and school-export workflows.
- [x] Implement real media upload, storage, publishing, and published parent/student read services.
- [x] Implement resource-light learning analytics, study recommendation, decay, latent-potential, and resonance processing services.
- [x] Implement concrete permission-profile, notification-rule, and service-health services.
- [x] Replace background-worker assumptions with cron-compatible scheduled Node scripts suitable for Fajiweb shared hosting.
- [x] Add comprehensive tests for role access, payment/result-checker flows, responsive navigation, and all concrete domain services.
- [x] Audit every interactive control, route, mutation, loading state, error state, and empty state across all pages.
- [x] Produce Fajiweb Node.js deployment files, environment template, cron commands, database migration procedure, and rollback/cutover runbook.
- [x] Package the completed React/Node project and a migration guide without deleting or altering the original Django archive.
- [x] Refine the authenticated sidebar, contextual header, and mobile navigation with active-state clarity, school identity prominence, and touch-safe educator workflows.
- [x] Refine the overview, module, and preserved-page workspaces with semantic brand tokens, role-aware action hierarchy, decision summaries, and resilient empty and error states.
- [x] Add a guided module empty state, parent-family query failure feedback, and clear error feedback for branding and approval actions in preserved-page workspaces.
- [x] Verify and remediate responsive behavior for public, authenticated, and preserved-page portal surfaces at 320px, 375px, 768px, 1024px, 1280px, and wide-desktop viewports, including navigation, charts, forms, tables, actions, and no-horizontal-overflow safeguards.
- [x] Fix the mobile portal navigation dialog so it supplies an accessible dialog title and does not emit the Radix screen-reader accessibility error.
- [x] Audit all read-oriented portal procedures, including published media and file metadata, for consistent module, audience, owner, and linked-family scope enforcement.
- [x] Add multi-role integration coverage for scoped dashboard, record, family, media, and file reads across parent, student, teacher, staff, and administrator accounts.
- [x] Apply module- and audience-scoped filtering to linked-family records and complete a procedure-by-procedure read-access checklist for all portal queries.
- [x] Add explicit file-metadata and multi-role dashboard/record/family/media read tests for the completed access-control matrix.
- [x] Verify and complete secure super-admin creation of additional administrators with assigned roles and permission profiles, while blocking lower-level privilege escalation.
- [x] Verify that school administrators can save brand palette settings and that the persisted brand applies consistently to every authenticated dashboard surface.
- [x] Complete the remaining release-critical checks in one accelerated validation and packaging pass; defer non-blocking refinements to a documented follow-up backlog.
- [x] Use an expedited release path: avoid repeated checks, retain the current verified functionality, and deliver the latest validated package and deployment guidance.
- [x] Complete final build, archive refresh, checkpoint, and delivery handoff for the current validated portal state.

Here is a concise pre-build plan: preserve the current code and configuration, run the final production build and required checks once, refresh the Fajiweb archive, save a checkpoint, and deliver the preview and package paths.

The current release state includes: React 19 and Node/Express with MySQL persistence; 161 mapped portal routes; role-based dashboards for super admin, admin, teacher, parent, student, and staff; school-wide branding controls; secure administrator delegation with permission profiles; responsive public and admissions screens; accessible mobile dialog; scoped family/media/file reads; and 11 passing integration tests.
- [x] Complete a dashboard-by-dashboard audit and implementation pass for super admin, admin, teacher, parent, student, and staff, including functional actions, real-data summaries, loading/error/empty states, responsive behavior, and accessible controls.
- [x] Add role-specific dashboard sections and actionable summaries for super admin, admin, teacher, parent, student, and staff without removing the shared overview, charts, family privacy, or preserved route workspace.
- [x] Extend dashboard integration coverage so each role receives only permitted dashboard data and actions, with explicit parent-family privacy assertions.
- [x] Audit and complete every dashboard link, button, form, approval action, navigation control, loading state, error state, and empty state for super admin, admin, teacher, parent, student, and staff, with a real destination or persisted workflow for each.
- [x] Verify and complete the Teacher Lesson Note Analyzer page, grouping, functional actions, persistence, role protection, responsive layout, loading/error/empty states, and integration coverage.
- [x] Move the Lesson Note Analyzer responsibility to Admin Academic Operations/Approvals and implement teacher-note review, correction, editing, marking, approval, return, and approved-use visibility using the existing GeneratedLessonNote contract.
- [x] Add Admin vetting for exam questions: teacher submissions remain draft/pending, Admin can correct/edit/mark/approve/return them, and students can read only approved exam questions.
- [x] Add Admin Academic Publishing controls for vetted lesson notes, assignments, continuous assessments, mid-term tests, and exams, with published-only student visibility and tests for draft/returned/approved/published states.
- [x] Add an Admin academic setting for one CA or two CAs per term and apply it to assessment entry, grading, report cards, and academic publishing workflows without renaming existing models.
- [x] Ensure report cards render and calculate only the configured CA structure: one CA shows one component, two CAs show CA1 and CA2, and unused CA fields are excluded from totals and student views.
- [x] Render the configured CA structure in student and parent report-card views so one CA shows only one CA component and two CAs show CA1 and CA2, with unused components hidden from the visible card and calculations.
- [x] Implement Admin correction/edit/mark support for ExamQuestion and AdminExamQuestions, with matching UI and integration tests.
- [x] Add explicit integration coverage for returned/rejected academic-content states alongside pending, approved, and published.
- [x] Apply the one-CA/two-CA setting to actual assessment-entry and academic publishing workflows, not only stored payload labels.
- [x] Implement report-card calculation and rendering logic for student and parent views so unused CA components are omitted from totals and visible output.
- [x] Add a dedicated parent family-page view that renders scoped linked-ward records outside the dashboard summary and verify its route wiring.
- [x] Add explicit automated coverage for protected-route redirect behavior alongside existing role, read-scope, and family-privacy tests.
- [x] Add near-real-time dashboard announcement alerts with unread state, polling refresh, accessible notification panel, and clear empty/error states.
- [x] Add student-record table filtering and sorting with responsive controls, stable ordering, and no-data feedback.
- [x] Improve login loading feedback with a visible animation and clear incorrect-credential error messaging.
- [x] Add Remember Me persistence behavior and a clear Forgot Password recovery link/state to the login page.
- [x] Add announcement mark-all-as-read persistence and clickable full-detail announcement viewing with accessible states.
- [x] Add smooth announcement-card hover and detail-expansion transitions respecting reduced-motion preferences.
- [x] Add keyword search to the dashboard announcements panel with clear no-match feedback.
- [x] Add CSV export for the filtered and sorted student-record dataset with a safe browser download action.
- [x] Gate announcement hover and expansion motion behind prefers-reduced-motion so requested reduced-motion users receive minimal animation.
- [x] Generate and integrate a warm classroom teacher-and-students login background with a dark green overlay and responsive mobile crop.
- [x] Replace the login background with a brighter, clearly visible classroom scene and explicitly exclude head coverings from visible girls or students; retune overlay opacity after visual review.
- [x] Diagnose and fix the root-page tRPC request receiving HTML instead of JSON, then add regression coverage for API content-type and root/portal loading behavior.
- [x] Add announcement category/tag filtering for urgent, general, and available notice tags with no-match feedback.
- [x] Add an accessible dashboard profile dropdown with account-settings navigation and logout.
- [x] Add pagination controls to the student-record table while preserving filtering, sorting, CSV export, and responsive behavior.
- [x] Add explicit available announcement category/tag support and category-only no-match feedback.
- [x] Move student pagination state above conditional returns and reset/clamp pages when filters, sorting, or result counts change.
- [x] Add focused tests for announcement category filtering and student pagination behavior.
- [x] Add UI-level coverage for the rendered announcement category filter, including available and category-only no-match feedback.
- [x] Add UI-level coverage for rendered student pagination, including page navigation and filter/sort page clamping behavior.
- [x] Add account settings editing for contact details and custom profile-picture upload with safe stored metadata.
- [x] Add an Add New Student modal above student records with validated quick-entry fields and persisted creation.
- [x] Add a dark-mode toggle inside the dashboard profile dropdown and persist the viewing preference.
- [x] Implement a true school-export workflow beyond admissions CSV and add integration coverage for it.
- [x] Add automated tests for responsive navigation behavior and explicit payment/result-checker verification paths.
- [x] Run and document breakpoint checks at 768px, 1024px, and wide desktop, including preserved-page routes, tables, charts, forms, and overflow assertions.
- [x] Produce a role-by-role dashboard audit checklist with evidence for summaries, actions, loading/error/empty states, responsiveness, and accessibility.
- [x] Run and document an exhaustive dashboard interaction audit covering every link, button, form, approval action, and state for all roles.
- [x] Implement and verify semantic palette generation/application for all supported brand schemes across surfaces, status colors, and charts.
- [x] Add concrete chart coverage and UI state handling for approvals, engagement, workload, and learning-intelligence views.
- [x] Create verifiable automated/audit coverage for global WCAG checks, all page interactions, and full-route regression.

## Requested dashboard enhancement release

- [x] Add a role-based task inbox and decision center with prioritized, scoped actions and direct destinations.
- [x] Add the Teacher Today view with daily schedule, attendance, pending marking, lesson resources, and priority actions.
- [x] Add the parent family action plan with per-ward attendance, assignments, fees, results, notices, and next steps.
- [x] Add administrator approval bulk actions with safe selection, confirmation, audit events, and partial-failure feedback.
- [x] Add timetable conflict detection with teacher, class, room, and period collision explanations.
- [x] Add fee installment planning with persisted schedules, due-date summaries, and parent-facing status.
- [x] Add attendance-risk alerts using transparent thresholds, role-scoped visibility, and actionable follow-up links.
- [x] Add staff document expiry and HR exception queues with due dates, statuses, and administrator workflows.
- [x] Add printable management reports and audit timelines using lightweight browser/server rendering and existing records.
- [x] Add tests, responsive verification, documentation, and a refreshed Fajiweb package for the enhancement release.

## UX, visualization, and global search release

- [x] Add loading skeletons and reduced-motion-safe transitions when switching role-based views, including Teacher Today and parent family action plans.
- [x] Add interactive attendance-risk charts with accessible text summaries and bounded live data.
- [x] Add interactive fee-installment charts with status, due-date, and amount summaries.
- [x] Add a role-scoped global search bar for tasks, students, and staff with filters, pagination, and direct destinations.
- [x] Add regression tests, responsive/accessibility checks, documentation, and a refreshed checkpoint for this release.

## Approval, chart export, and search productivity release

- [x] Add inline approve and reject actions to role-based task inbox items with permission checks, confirmation, feedback, and audit persistence.
- [x] Add attendance-risk chart export as PNG image and print/PDF-friendly output using the existing live chart data.
- [x] Add fee-installment chart export as PNG image and print/PDF-friendly output using the existing live chart data.
- [x] Add a global-search keyboard shortcut, focus management, and persisted recent-search dropdown with safe query limits.
- [x] Add regression tests, responsive/accessibility checks, documentation, and a refreshed checkpoint for this release.

## Chart CSV, saved-filter, and reviewer-note release

- [x] Add CSV downloads for attendance-risk and fee-installment chart datasets with safe escaping and bounded live data.
- [x] Add role-specific saved global-search filters with create, apply, rename, and delete behavior persisted per user.
- [x] Add accessible reviewer-note and reason modal flows for inline approve/reject actions with audit-safe payloads.
- [x] Add regression tests, responsive/accessibility checks, documentation, and a refreshed checkpoint for this release.

## Reviewer history and PNG export release

- [x] Add a predefined common-rejection-reason list to the reviewer modal with quick selection and custom-note support.
- [x] Display role-scoped reviewer reason and note history on detailed approval workspaces.
- [x] Add browser-native PNG export for attendance-risk and fee-installment charts alongside SVG and CSV.
- [x] Add regression tests, responsive/accessibility checks, documentation, and a refreshed checkpoint for this release.

## Custom reasons, export toasts, and reviewer filters release

- [x] Add administrator-customizable common rejection reasons with persisted school settings and safe defaults.
- [x] Add small export-format confirmation toasts for PNG, SVG, CSV, and print/PDF chart actions.
- [x] Add reviewer identity names and date/status filters to role-scoped approval history.
- [x] Add regression tests, responsive/accessibility checks, documentation, and a refreshed checkpoint for this release.

## Unified sign-in and multi-role account release

- [x] Deferred by user: unified SSO and passwordless sign-in states remain out of scope for this release.
- [x] Deferred by user: external SSO and magic-link backend activation remains out of scope until provider credentials are supplied.
- [x] Support accounts with multiple authorized roles through a post-login role/workspace chooser and in-session role switching.
- [x] Preserve role-specific permissions, school scope, audit events, and safe default workspace behavior for multi-role accounts.
- [x] Completed local-auth, multi-role, accessibility, responsive, regression, and deployment coverage; external-provider coverage is deferred by user choice.

## Authorized roles and workspace switcher release

- [x] Add an authorized-role resolver that validates requested active roles against the user’s school membership and preserves legacy single-role accounts.
- [x] Add session-aware active-role validation for protected portal requests, rejecting unauthorized role escalation server-side.
- [x] Add a profile-menu workspace switcher with current, available, switching, unavailable, error, and keyboard-accessible states.
- [x] Add regression coverage for role privacy, direct URL protection, session switching, single-role compatibility, and responsive menu behavior.
- [x] Document the multi-role session contract and save a recoverable checkpoint.
- [x] Deferred by user: activate Google SSO, Microsoft SSO, and passwordless magic-link delivery after provider credentials are supplied; keep configurable UI states documented without secrets.

## Active-role welcome and restoration release

- [x] Add role-specific dashboard welcome banners with common-task shortcuts and direct destinations.
- [x] Restore the last active role on next login only after server-side authorization validation.
- [x] Add a visible active-role badge to the main navigation header with direct workspace-switcher access.
- [x] Add regression tests, responsive/accessibility checks, documentation, and a refreshed checkpoint for this release.

## Role metrics and multi-role management release

- [x] Add dynamic pending-task and unread-notification counts to role-specific welcome banners with loading and empty states.
- [x] Add administrator UI to list users and assign, activate, deactivate, and revoke secondary roles with audit feedback.
- [x] Add a post-login multi-role chooser driven by server-authorized roles, with safe default and error states.
- [x] Add regression tests for counts, role management permissions, revoked-role denial, chooser behavior, responsive layout, and accessibility.
- [x] Document the role-management flow and save a recoverable checkpoint.

## Academic structure administration release

- [x] Add school academic-year and term management, including active-context selection.
- [x] Add department management for Science, Arts, Commercial, and custom departments.
- [x] Add class-teacher assignment and reassignment workflows with duplicate/conflict validation.
- [x] Group the new workflows under Admin Academic Operations and School Structure settings.
- [x] Add schema migration, server authorization, audit feedback, responsive UI, and regression tests.
- [x] Document the exact admin placement and save a recoverable checkpoint.

## School profile and location release

- [x] Add school logo, address, email, phone, latitude, and longitude persistence without renaming existing models.
- [x] Add an Admin school profile form with logo upload and contact/location fields.
- [x] Add browser geolocation detection with explicit administrator confirmation and manual coordinate fallback.
- [x] Propagate saved school identity and logo across admin, teacher, parent, and student dashboard shells.
- [x] Add security, persistence, responsive, accessibility, and regression validation plus documentation.

## School lookup schema mismatch fix

- [x] Diagnose and fix the portal_schools latitude/longitude query failure on the root page.
- [x] Verify the live MySQL schema, migration application, and school ID lookup behavior.
- [x] Add regression coverage for school reads and root-page API responses, then checkpoint the fix.

## Teacher profile and documents release

- [x] Add teacher account number, profile image, email, phone, qualification, and result/document metadata without renaming existing models.
- [x] Add secure teacher profile update and document upload/read procedures using existing storage contracts.
- [x] Add Admin People & Roles teacher-management UI with responsive profile and document workflows.
- [x] Add file type/size validation, privacy controls, audit events, accessibility, and regression tests.
- [x] Document the teacher profile placement and save a recoverable checkpoint.

## Teacher profile schema mismatch fix

- [x] Diagnose and fix the portal_users account_number and qualification query failure.
- [x] Apply and verify the live teacher-profile migration without changing existing records.
- [x] Rerun authenticated session, root-page, and regression checks, then checkpoint the fix.

## Map, teacher import, and school logo release

- [x] Add interactive map preview for detected school latitude and longitude.
- [x] Add administrator CSV teacher import with qualification fields, validation, row feedback, and safe school scoping.
- [x] Add direct school-logo image upload with file validation and storage-backed persistence.
- [x] Add accessibility, responsive, security, regression, and build validation plus documentation.

## Department tuition scope rule

- [x] Restrict department-specific tuition to SSS One, SSS Two, and SSS Three.
- [x] Prevent JSS1, JSS2, and JSS3 from receiving department-based tuition; retain class/school-level fee handling.
- [x] Add Admin UI guidance and server-side class-band validation for department tuition.
- [x] Add regression tests, documentation, and a recoverable checkpoint for the rule.

## School sections and subject catalogue release

- [x] Add configurable Nursery, Primary, and College section selection per school.
- [x] Allow schools to operate with any valid section combination, including single-section schools.
- [x] Add subject registration across enabled sections with duplicate and disabled-section validation.
- [x] Connect section choices to class and academic workflows and document the Admin placement.
- [x] Add schema, permission, accessibility, responsive, regression, and build validation plus checkpoint.

## Multi-template report cards release

- [x] Allow multiple report-card templates per school and per enabled section combination.
- [x] Add section-aware template assignment and safe selection without renaming existing models or breaking existing report records.
- [x] Add Admin template management UI with active/inactive controls and clear combination guidance.
- [x] Add permissions, regression, accessibility, responsive, documentation, and build validation.

## Searchable subject catalogue release

- [x] Add a 50-plus subject catalogue grouped by Creche, Kindergarten, Nursery, Primary, JSS, and SSS.
- [x] Replace free-text subject entry with searchable subject selection and level filtering.
- [x] Map catalogue levels to enabled school sections and preserve duplicate validation.
- [x] Add accessibility, responsive, regression, documentation, and build validation plus checkpoint.

## Standardized academic term selection release

- [x] Create a shared First Term, Second Term, and Third Term option contract.
- [x] Replace editable academic term fields with accessible dropdowns across relevant portal workflows.
- [x] Preserve stored term values and connect selections to academic, fee, timetable, and report-card workflows.
- [x] Add regression, responsive, accessibility, documentation, and build validation plus checkpoint.

## Master academic naming release

- [x] Add school-scoped subject aliases and class display-name settings with stable internal identifiers.
- [x] Add Admin master Academic Naming & Catalogue workspace with searchable subject and class mappings.
- [x] Apply aliases to new academic forms, reports, tuition, and navigation while preserving historical records.
- [x] Add authorization, persistence, accessibility, responsive, regression, documentation, and build validation plus checkpoint.

## Academic advancement controls release

- [x] Add administrator-only Advance to Next Term and Advance to Next Session procedures.
- [x] Require explicit confirmation and preserve historical records and prior academic context.
- [x] Add clear Admin academic controls with safe disabled and error states.
- [x] Add authorization, audit, accessibility, responsive, regression, documentation, and build validation plus checkpoint.

## Class teaching attendance release

- [x] Add timetable-linked teaching-period attendance records for teacher, class, subject, date, period, and teaching status.
- [x] Add teacher daily teaching log entry and correction workflow with duplicate-period protection.
- [x] Add Admin allotted-versus-completed period dashboard with missed, shortened, substituted, and unrecorded exceptions.
- [x] Add permissions, responsive/accessibility, audit, regression, documentation, and build validation plus checkpoint.

## Optional student identifiers release

- [x] Add nullable, non-unique LIN and NIN fields to student records without changing existing model names.
- [x] Add optional LIN and NIN inputs to student creation and update forms.
- [x] Include identifiers in authorized student views and CSV export without exposing them to unrelated roles.
- [x] Add privacy, validation, regression, responsive, accessibility, documentation, and build validation plus checkpoint.

## Context-aware academic advancement fix

- [x] Disable the next-term button when the configured active term cannot advance or is already at the correct boundary state.
- [x] Disable the next-session button when the active session is already correct or cannot be advanced safely.
- [x] Enforce the same eligibility rules server-side and show explanatory disabled-state feedback.
- [x] Add regression, accessibility, responsive, documentation, and build validation plus checkpoint.

## Curriculum packs, teaching reports, and timetable import release

- [x] Add school-scoped curriculum packs that group catalogue subjects for faster setup.
- [x] Add printable teaching-attendance reports with teacher and date-range filters.
- [x] Add bounded CSV timetable upload with preview, row validation, and conflict detection.
- [x] Preserve existing models and routes, then add authorization, accessibility, responsive, regression, documentation, and build validation plus checkpoint.

## Teacher geofenced attendance-link release

- [x] Add administrator-configured attendance radius tied to the saved school latitude and longitude.
- [x] Add an expiring, school-scoped teacher attendance link that requires browser geolocation and works only inside the configured radius.
- [x] Keep student attendance QR-only and prevent the teacher link from being used by student accounts.
- [x] Add location accuracy, replay/expiry, permission, audit, privacy, responsive, accessibility, regression, documentation, and build validation plus checkpoint.

## Teacher attendance time-window release

- [x] Add school-configured morning clock-in and closing clock-out times.
- [x] Reject duplicate morning clock-ins with the exact message “Morning attendance already taken.”
- [x] Keep clock-out unavailable until the configured closing time, then allow one clock-out per teacher per day.
- [x] Add school timezone handling, authorization, audit, responsive/accessibility, regression, documentation, and build validation plus checkpoint.

- [x] Add teacher clock-in and clock-out actions with school-configured timezone, morning window, closing-time gate, duplicate protection, geofence validation, and administrator schedule controls.
- [x] Add regression coverage for attendance-window UI labels, duplicate-morning messaging, clock-out prerequisites, closing-time gating, and persisted settings.

## Scholarship management release

- [x] Add school-scoped scholarship records linked to students without renaming existing models.
- [x] Capture scholarship type, sponsor/external organisation, coverage categories, duration, tuition amount, amount covered, and status with validation.
- [x] Add administrator scholarship creation and approval controls plus parent/student read-only visibility.
- [x] Add grouped responsive Scholarships navigation, UI states, regression tests, documentation, and checkpoint.

## Configurable other-fees release

- [x] Add school-scoped other-fee definitions without renaming existing models or finance contracts.
- [x] Support selectable standard fees including Uniform, Textbooks, Notebooks, PTA payment, Friday wear, and Cardigan, plus custom fee names.
- [x] Support notebook type, leaves, piece count, unit price, applicability, active status, and student-facing payable summaries.
- [x] Add administrator setup UI, role-scoped student/parent reads, regression tests, documentation, and checkpoint.

## Subject classification release

- [x] Add Core versus Elective/Trade classification to registered school subjects without renaming existing models.
- [x] Persist and validate subject classification across registration, catalogue selection, and academic displays.
- [x] Add accessible registration controls, regression tests, documentation, and checkpoint.

## Parent directory release

- [x] Add an authorized school-scoped parent directory using existing parent and child-link models.
- [x] Display first name, last name, phone, email, home address, and child or children in a responsive table.
- [x] Add grouped navigation, loading/empty/error states, regression tests, documentation, and checkpoint.

## Parent directory productivity enhancement

- [x] Add parent-directory search and sortable columns with clear empty states.
- [x] Add CSV export for the filtered parent directory.
- [x] Add administrator contact and home-address editing with authorization and audit.
- [x] Add row-level parent communication actions with functional routes or persisted workflow, tests, documentation, and checkpoint.

## Shared-hosting parent communications release

- [x] Add in-app notification delivery and optional direct email/SMS adapters without requiring a resident worker process.
- [x] Add class, section, and relationship filters to the parent directory.
- [x] Add printable filtered contact sheets and bounded bulk parent communication.
- [x] Add provider configuration guidance, tests, documentation, and checkpoint.

## Timetable setup wizard release

- [x] Add a multi-step timetable setup wizard for teachers, subjects, classes, periods, and weekly subject frequency.
- [x] Support configurable school days, recess, short break, lesson break, and other break periods.
- [x] Generate a lightweight conflict-checked timetable preview with review-before-save behavior.
- [x] Add administrator navigation, responsive states, regression tests, documentation, and checkpoint.

- [x] Support configurable lesson duration per subject and use it when calculating generated timetable slots and break placement.

## Timetable usability enhancement

- [x] Recalculate period times automatically from subject durations and configured breaks.
- [x] Source timetable teacher and subject dropdowns from registered school records.
- [x] Add printable timetable views filtered by class, teacher, and day with regression tests, documentation, and checkpoint.

## Timetable editing and resource release

- [x] Add drag-and-drop or keyboard-accessible timetable editing with immediate conflict warnings.
- [x] Add class-specific and teacher-specific CSV and print/PDF-friendly timetable exports.
- [x] Add room/resource allocation and school-scoped teacher, class, room, and resource double-booking detection.
- [x] Add regression tests, documentation, shared-hosting audit, and checkpoint.

## Sidebar grouped sub-pages release

- [x] Convert every role sidebar top-level workspace into an expandable dropdown group.
- [x] Route each existing function to a separate functional sub-page without renaming legacy routes or models.
- [x] Add responsive accordion states, breadcrumbs, back navigation, and preserved role/permission behavior.
- [x] Audit all groups and links, add navigation regression coverage and documentation, then checkpoint.

## Sidebar personalization release

- [x] Persist sidebar group and module expand/collapse state per authenticated user across reloads.
- [x] Add authorized page favorites with pin, unpin, and top-of-sidebar navigation.
- [x] Add fast sidebar search across authorized modules and preserved sub-pages.
- [x] Add accessible responsive states, regression tests, documentation, and checkpoint.

## Sidebar navigation productivity release

- [x] Add Ctrl+K/Cmd+K focus shortcut for sidebar search with accessible help text.
- [x] Track and display a bounded user-scoped Recently Visited page section below Favorites.
- [x] Add drag-and-drop favorite reordering with persisted order and keyboard-safe pin controls.
- [x] Add regression tests, documentation, and checkpoint.

## Sidebar accessibility polish release

- [x] Add meaningful hover effects and tooltips to sidebar groups, modules, sub-pages, favorites, and recent pages.
- [x] Add an accessible Clear recent history action to the Recently Visited section.
- [x] Add keyboard controls and announcements for moving pinned favorites up or down.
- [x] Add regression tests, documentation, and checkpoint.

## Sidebar preference and accessibility release

- [x] Add persisted settings for tooltip display timing and disabling sidebar animations.
- [x] Add quick pin actions beside recently visited pages.
- [x] Add visible drag-handle icons to pinned favorites.
- [x] Add screen-reader announcements for favorite reorder actions, tests, documentation, and checkpoint.

## Curriculum and scheme-of-work release

- [x] Add school-scoped curriculum/scheme-of-work entries for each registered subject, class, and term.
- [x] Support weekly topics, objectives, activities, resources, assessment guidance, and coverage status with validation.
- [x] Compare submitted lesson notes against the applicable term/class/subject curriculum and surface alignment warnings before approval.
- [x] Add grouped administrator curriculum UI, lesson-note alignment view, role protection, tests, documentation, and checkpoint.
- [x] Add a dedicated, grouped Assignment & Examination Management workspace that reuses Assignment, ContinuousAssessment, MidTermTest, Exam, ExamQuestion, and AdminExamQuestions contracts, with role-aware create, vet, correct, approve, publish, and student-view flows.
- [x] Add richer assessment authoring fields for instructions, marks, attachments, answer keys, and rubrics while preserving existing assessment record types.
- [x] Add class-wide assignment submission, grading, late-submission handling, and teacher feedback workflows using school-scoped records.
- [x] Add examination scheduling, seating plans, invigilation assignments, attendance/status tracking, and printable examination reports.
- [x] Add regression tests, responsive UI coverage, and documentation for the assessment and examination enhancements.
- [x] Add optional TRCN certificate selection and upload to teacher creation and teacher profile management; certificate fields must not be required constraints.
- [x] Add student address, parent email address, and optional student profile-picture upload to the Add Student workflow.
- [x] Add optional teacher profile-picture upload to the Add Teacher workflow and preserve existing teacher document behavior.
- [x] Add lightweight XLSX downloads beside every existing CSV export while preserving CSV behavior and shared-hosting compatibility.
- [x] Add lightweight PDF export beside the existing CSV and XLSX export options using browser print-ready documents without server-side PDF workers.
- [x] Add optional school stamp and school signature fields to school information/settings, with upload support and no required constraints.
- [x] Add session start and end dates and term start and end dates to academic settings with chronological validation.
- [x] Add school account details for bank name, account name, account number, and account purpose with school-scoped create, edit, and delete actions.
- [x] Display school account details read-only on parent, teacher, and student dashboards while keeping management actions administrator-only.
- [x] Make Add New Notification include message, target, and status with functional activate, deactivate, edit, and delete actions.
- [x] Add notification target-audience choices for teachers only, students only, parents only, students and parents, and everyone, with stored audience values and recipient filtering.
- [x] Add result-checker enable/disable setting and configurable permitted usage count.
- [x] Generate scratch cards with term, session, serial number, and PIN, then provide a view-uploaded-PINs list and print action for administrators.
- [x] Organize Admin Admission Management into Admission Requests, Accept Admission, and Reject Admission sub-pages with functional decision actions and audited rejection reasons.
- [x] Support multiple school bank accounts with administrator edit/delete controls while enforcing unique account purposes within each school.
- [x] Add bulk accept/reject actions for multiple admission requests with selection and confirmation.
- [x] Add candidate name and application-date search/filter controls to Admission Management.
- [x] Add scratch-card PIN print preview so administrators can inspect the layout before printing.

- [x] Add a school-scoped book list tied to the active academic session and term, with administrator management and authorized dashboard visibility.
- [x] Allow optional textbook/book image uploads and display stored image references in the active-session and active-term book list.
- [x] Add an accessible, branded marquee notification strip to the header of each target dashboard, with pause controls, status styling, and reduced-motion fallback.
- [x] Notify all administrators and the assigned class teacher when a student remains unmarked one hour after attendance opens, include authorized parent contact details, and prevent duplicate alerts per student/date.
- [x] Keep teacher lateness settings separate from student attendance opening, lateness, and one-hour parent-follow-up thresholds.
- [x] Fix the teacher-account creation insert failure on `/portal/people` and add regression coverage for optional teacher profile fields.
- [x] Add secure password reset and account recovery for administrators and teachers.
- [x] Add duplicate-email warning feedback when creating new portal people.
- [x] Add debounced inline username availability feedback to the user creation form.
- [x] Verify teacher phone attendance link end-to-end, including geofence, time window, duplicate protections, role access, and setup prerequisites.
- [x] Bind the teacher phone attendance link to the teacher’s enrolled device, reject other devices, and provide authorized administrator re-binding.
- [x] External email and SMS notifications for successful attendance-device re-binding intentionally deferred at the user’s request.
- [x] Record auditable teacher-device replacement history with authorizing administrator and timestamps.
- [x] Add an administrator table for enrolled teacher devices with secure unbind and rebind controls.
- [x] External email/SMS provider configuration intentionally deferred at the user’s request; in-app audit readiness remains available.
- [x] Enable administrators to generate fee invoices for any student and record payments with status tracking and authorized parent/student visibility.
- [x] Add student class-period attendance recording and reporting with teacher/admin controls, duplicate protection, and authorized family visibility.
- [x] Review demo2.schulup.com/App and related YouTube material, then identify non-duplicative, feasible feature additions for this portal.
- [x] Review all publicly available Schulup videos, catalog demonstrated modules, and compare them against the current portal before recommending additions.
- [x] Export student attendance records filtered by class, subject, and date range.
- [x] Generate and download printable student fee statements as PDFs from invoice and receipt records.
- [x] Implement idempotent online payment reconciliation for fee invoices.
- [x] Add downloadable payment receipts and branded school-logo headers to fee statements.
- [x] Add a dedicated student receipt history section for past payments.
- [x] Add administrator finance summary totals for collected fees and pending payments.
- [x] Add unique receipt numbering and receipt verification for downloaded receipts.
- [x] Add reconciliation filters by payment date, channel, and status.
- [x] Add server-side pagination to very large finance invoice and receipt histories.
- [x] Add XLSX export for filtered reconciliation results.
- [x] Add PDF export for filtered reconciliation results.
- [x] Add finance pagination and export regression coverage.
- [x] Add animated loading skeleton rows to paginated finance history tables.
- [x] Apply server-side date-range and transaction-type filters to paginated finance history.
- [x] Add progress/loading feedback while generating large XLSX and PDF reconciliation exports.
- [x] Add regression coverage for finance UX loading, filters, and export feedback.
- [x] Add student-facing CBT exam selection and approved-exam availability workspace.
- [x] Add timed CBT question navigation, answer capture, and submission flow.
- [x] Add CBT result and submission-status feedback view for students.
- [x] Test teacher question approval through student exam availability and submission.
- [x] Add local CBT answer caching and resume-after-disconnect behavior.
- [x] Match available CBT exams to each student’s registered class.
- [x] Add teacher/admin CBT attempt review queue and manual marking for written answers.
- [x] Add regression coverage for CBT resume, class matching, and manual marking.
- [x] Add server-signed CBT draft synchronization for multi-device recovery.
- [x] Enforce question-level maximum-mark validation during manual marking.
- [x] Add CBT attempt filters by class, subject, date, and review status.
- [x] Add regression coverage for signed drafts, mark limits, and attempt filters.
- [x] Add a visual connection-loss warning and reconnection guidance during CBT exams.
- [x] Add server-side pagination to the CBT attempt review queue.
- [x] Add validated bulk marking for multiple written CBT answers.
- [x] Add regression coverage for CBT connection warnings, review pagination, and bulk marking.
- [x] Add a detailed CBT attempt view with full question text, student answer, and maximum marks.
- [x] Add reviewer queue sorting by oldest pending attempt.
- [x] Add per-answer bulk feedback templates for common grading comments.
- [x] Add regression coverage for CBT attempt detail, sorting, and feedback templates.
- [x] Add balanced reviewer assignment for pending CBT attempts.
- [x] Add detailed examination marking report exports in PDF and CSV.
- [x] Add reviewer-owned custom feedback template management and reuse.
- [x] Add regression coverage for reviewer assignment, reports, and templates.
- [x] Add XLSX examination marking report exports alongside CSV and PDF.
- [x] Add edit and delete controls for custom feedback templates.
- [x] Add school-wide shared feedback template support with permissions.
- [x] Add a dedicated teacher queue showing only assigned CBT attempts.
- [x] Add regression coverage for XLSX reports, template management, and assigned queues.
- [x] Expand XLSX marking reports with answer-level scores and reviewer feedback.
- [x] Display assigned reviewer names and workload counts on admin attempt rows.
- [x] Add visible edit and delete controls for custom feedback templates.
- [x] Add regression coverage for report detail, reviewer workload, and template controls.
- [x] Add reviewed/pending status filtering to CBT XLSX marking report exports.
- [x] Add regression coverage for status-filtered XLSX reports.
- [x] Add teacher-authorized reset-exam procedure for mistakenly submitted CBT attempts.
- [x] Add confirmation and reset controls to the teacher dashboard review view.
- [x] Record reset actions in the CBT audit history and allow a safe student retake.
- [x] Add regression coverage for authorization, reset state, and audit behavior.
- [x] Change teacher CBT reset action into an administrator approval request.
- [x] Add an administrator queue to approve or reject pending reset requests.
- [x] Show pending, approved, and rejected reset status in teacher and admin dashboards.
- [x] Preserve reset audit history and enable retake only after approval.
- [x] Add regression coverage for teacher request and admin decision paths.
- [x] Verify subject teachers can create assignments, CA, mid-term tests, exams, and projects.
- [x] Ensure all teacher-created assessment types remain pending until administrator approval and publication/activation.
- [x] Confirm students cannot see or use assessment content before administrator publication.
- [x] Add regression coverage for teacher creation and administrator approval gating across all assessment types.
- [x] Allow teachers to type CBT questions manually with answer options, marks, and answer keys.
- [x] Add CSV and XLSX bulk question upload with preview and row validation.
- [x] Prevent invalid or duplicate imported questions from being created.
- [x] Keep typed and imported questions pending until administrator approval and publication.
- [x] Add regression coverage for manual entry, CSV/XLSX import, and student visibility gating.
- [x] Add class-teacher broadsheet upload keyed by the existing admission_no field.
- [x] Support broadsheet CSV and XLSX parsing with preview and row-level validation.
- [x] Restrict uploads to students in the class teacher's assigned class.
- [x] Populate or update class report-card records only after upload confirmation.
- [x] Add duplicate, unknown-admission_no, and invalid-score reporting.
- [x] Add regression coverage for broadsheet matching and report-card population.
- [x] Allow class teachers to view report cards for students in their assigned class.
- [x] Enforce school and assigned-class scoping on teacher report-card reads.
- [x] Add a clear teacher report-card view with student and term details.
- [x] Add regression coverage proving teachers cannot view another class's report cards.

- [x] Add downloadable CSV and XLSX templates for CBT question uploads.
- [x] Add a class-teacher student directory with school/class-scoped search and filtering.
- [x] Add CSV, XLSX, and PDF export actions to the class-teacher student directory.
- [x] Notify administrators in-app when new assessments enter pending approval.
- [x] Add regression coverage for question templates, student directory scoping/exports, and pending-assessment notifications.

- [x] Add a preview modal for uploaded broadsheet rows before applying report-card updates.
- [x] Add a mark-as-read action to administrator pending-assessment notifications.
- [x] Add direct approval-page links from pending-assessment notifications.
- [x] Add a downloadable admission_no-based CSV/XLSX broadsheet template.
- [x] Add regression coverage for broadsheet preview, notification actions/links, and template downloads.

- [x] Add a school setting for the allowed number of answer options per question.
- [x] Enforce the configured option count in manual authoring, CSV/XLSX imports, and CBT question validation/display.
- [x] Add administrator settings UI and regression tests for configurable question options.

- [x] Add a live administrator preview showing a sample question with the selected number of answer options.
- [x] Warn administrators when decreasing the option limit and explain possible effects on existing questions.
- [x] Add regression coverage for preview rendering and decrease-warning behavior.

- [x] Add an administrator impact report listing existing questions affected by a proposed lower option limit.
- [x] Automatically flag and highlight existing questions that exceed the proposed option limit.
- [x] Add desktop/mobile view toggle controls to the administrator question preview.
- [x] Add regression coverage for the impact report, affected-question highlighting, and preview view toggle.

- [x] Add administrator bulk edit actions to trim or reassign excess options on flagged questions.
- [x] Add subject and difficulty filters plus sorting to the flagged-question impact report.
- [x] Add CSV export for the filtered flagged-question impact report.
- [x] Add regression coverage for bulk repairs, filtering, sorting, and CSV export wiring.

- [x] Add PDF and XLSX exports for the filtered question-option impact report.
- [x] Add repair before/after preview data and administrator confirmation before bulk changes.
- [x] Add individual question trim/reassign preview before confirmation.
- [x] Add an undo action for the latest bulk repair with safe audit logging.
- [x] Add regression coverage for formatted exports, confirmation previews, individual previews, and undo.

- [x] Add school-branded headers and school metadata to PDF impact-report exports.
- [x] Add a time-limited undo history allowing administrators to revert multiple recent bulk repairs.
- [x] Warn when a trim repair would remove the current correct answer.
- [x] Add regression coverage for branded PDF metadata, timed multi-repair undo, and correct-answer warnings.

- [x] Notify affected teachers when an administrator bulk-repairs their questions.
- [x] Allow administrators to manually select a replacement correct answer during repair preview.
- [x] Add an administrator repair audit-history screen with actor, questions, action, and timestamp.
- [x] Add regression coverage for repair notifications, answer reassignment, and audit history.

- [x] Add teacher mark-as-read controls and an unread repair-alert count badge.
- [x] Make teacher repair alerts open the modified question review workspace directly.
- [x] Add actor, action-type, and date-range filters to administrator repair audit history.
- [x] Add regression coverage for alert read state, badge, deep links, and audit filters.

- [x] Add teacher mark-as-read controls and an unread repair-alert count badge.
- [x] Make teacher repair alerts open the modified question review workspace directly.
- [x] Add actor, action-type, and date-range filters to administrator repair audit history.
- [x] Add regression coverage for alert read state, badge, deep links, and audit filters.

- [x] Add a parent family action centre with prioritized child-specific tasks and quick actions.
- [x] Add parent attendance-risk alerts with scoped supporting details.
- [x] Add parent academic progress charts with text summaries and responsive fallbacks.
- [x] Add parent finance summary with payment history and downloadable receipts.
- [x] Add a parent communication inbox with search, read state, and message actions.
- [x] Add a parent calendar for exams, fees, meetings, events, and deadlines.
- [x] Add regression coverage for all six parent-dashboard areas and validate the full release.

- [x] Add a persistent parent child switcher with selected-child dashboard filtering.
- [x] Add configurable attendance-risk thresholds for administrators.
- [x] Add parent notification alert preferences and apply them to parent alerts.
- [x] Add parent calendar filters and monthly family schedule PDF download.
- [x] Add regression coverage and full validation for the parent enhancements.

- [x] Add child profile summaries with class, section, house, and profile image.
- [x] Apply configured attendance thresholds to parent risk labels and automated notifications.
- [x] Add calendar recurrence options for recurring school events.
- [x] Add ICS download support for filtered parent calendar schedules.
- [x] Add regression coverage and full validation for the child profile, risk, and calendar enhancements.

- [x] Fix protected root-page queries that run before authentication is established.
- [x] Ensure signed-out users see the login page without a Please sign in API error.
- [x] Add regression coverage for signed-out root loading and authenticated portal loading.

- [x] Fix the repeated signed-out root-page unauthorized query error.
- [x] Ensure portal.me is never requested without a valid session token.
- [x] Add regression coverage for clean signed-out root loading and authenticated session loading.

- [x] Add parent academic subject deep dive with term scores, CA/exam breakdown, and teacher comments.
- [x] Add parent assignments and learning centre with deadlines and submission status.
- [x] Add parent attendance absence explanation workflow with supporting-note upload.
- [x] Add regression coverage and full validation for the three parent workflows.

- [x] Add teacher/admin review workflow for submitted absence explanations.
- [x] Show absence-explanation approval status badges on the parent dashboard.
- [x] Allow parents to upload assignment submissions from the learning centre.
- [x] Show corresponding teacher feedback for parent assignment submissions.
- [x] Add term and subject filters to the parent academic deep-dive panel.
- [x] Add regression coverage and full validation for these parent workflows.

- [x] Notify parents in-app when absence explanations are approved or rejected.
- [x] Add assignment resubmission support with complete timestamped submission history.
- [x] Add PDF export for the filtered parent academic deep-dive report.
- [x] Add regression coverage and full validation for these parent enhancements.

- [x] Add teacher-side assignment resubmission review with comparison against earlier attempts.
- [x] Add branded parent academic XLSX export alongside the existing PDF export.
- [x] Add regression coverage and complete validation for the new assignment review and XLSX export flows.

- [x] Add teacher/admin review filters for assignment, class, learner, status, and date range.
- [x] Add side-by-side changed-text highlighting between assignment attempts.
- [x] Add teacher/admin XLSX exports for submission history and grading outcomes.
- [x] Add regression coverage and complete validation for the review enhancements.

- [x] Replace free-form assignment review class and learner filters with registered-record dropdown selectors.
- [x] Add server-side pagination for assignment submission history review.
- [x] Add teacher/admin XLSX column selection and branded workbook headers.
- [x] Add regression coverage and complete validation for the review enhancements.

- [x] Add server-backed search endpoints for registered class and learner dropdowns.
- [x] Add generation date and school-logo branding to teacher XLSX exports.
- [x] Add a review queue summary dashboard for pending, late, and graded submissions.
- [x] Add regression coverage and complete validation for the review search, exports, and summary dashboard.

- [x] Correct sidebar grouping so every top-level group is an expandable dropdown tag containing its sub-pages.
- [x] Preserve and verify grouped navigation permissions, persistence, favorites, recents, search, keyboard controls, responsiveness, and accessibility.
- [x] Add regression coverage and complete validation for the sidebar grouping correction.

- [x] Expose every registered inner page as a nested expandable sub-page dropdown in the sidebar.
- [x] Preserve nested authorization, active-route states, persistence, favorites, recents, search, keyboard controls, responsiveness, and accessibility.
- [x] Add regression coverage and complete validation for nested sidebar navigation.

- [x] Reorder inner pages in every sidebar group by school workflow priority, with setup/create before details, management, review, reporting, and support.
- [x] Preserve all existing route destinations, role filters, nested dropdown behavior, and responsive navigation while reordering.
- [x] Add regression coverage and complete validation for cross-group sidebar ordering.

- [x] Add administrator drag-and-drop sidebar navigation ordering in Settings with persistent storage.
- [x] Add visual numbered workflow badges beside setup pages in the sidebar.
- [x] Add recommended-next-step prompts to setup-page workspaces.
- [x] Add regression coverage and complete validation for sidebar customization and workflow guidance.

- [x] Divide Results and Report Cards into clear nested sidebar sub-page categories for setup, entry, review, publishing, and reports.
- [x] Preserve every existing Results and Report Cards route, role filter, workflow order, and nested dropdown behavior.
- [x] Add regression coverage and complete validation for the Results and Report Cards sidebar subdivision.

- [x] Apply nested workflow category grouping to Finance and Academic Operations sidebar sections.
- [x] Add role-scoped pending-count badges for review and publishing queues in the sidebar.
- [x] Add a quick searchable filter for authorized sidebar sub-pages.
- [x] Add regression coverage and complete validation for the category, badge, and search enhancements.

- [x] Add Ctrl/Cmd+K focus shortcut and clear button for sidebar search.
- [x] Add role-scoped pending counts beside individual review and publishing categories.
- [x] Add accessible Expand all and Collapse all controls at the top of the sidebar.
- [x] Add regression coverage and complete validation for the new sidebar controls.

- [x] Add configurable live refresh indicator and polling interval for queue badges.
- [x] Add pending counts beside individual review and publishing workflow pages.
- [x] Add a mobile-friendly floating shortcut for opening sidebar search.
- [x] Add regression coverage and complete validation for live badges and mobile search.

- [x] Pulse sidebar notification badges when pending counts increase during live refresh.
- [x] Show a compact urgent pending-queue summary popup from the mobile floating search button.
- [x] Add mark-as-read dismissal for current sidebar notification counts until new items arrive.
- [x] Add regression coverage and complete validation for badge pulse, popup, and dismissal behavior.

- [x] Add configurable urgency rules and priority sorting for mobile urgent queues.
- [x] Add a subtle toast when live refresh detects new urgent items.
- [x] Add individual queue-entry dismissal without clearing the entire category.
- [x] Add regression coverage and complete validation for urgency, toast, and per-entry dismissal.

- [x] Add configurable per-category urgency thresholds and due-date rules.
- [x] Add restore-dismissed-items action in the mobile urgent queue popup.
- [x] Add direct deep links to the exact record behind each urgent queue entry.
- [x] Add regression coverage and complete validation for urgency rules, restore, and deep links.

- [x] Add a dedicated record-focused workspace that opens the exact item from deep-link parameters.
- [x] Add customizable priority levels for each urgent-queue category and apply them to sorting/display.
- [x] Add a school-scoped audit trail for queue notification dismiss and restore actions.
- [x] Add regression coverage and complete validation for record focus, priorities, and queue audit events.

- [x] Audit all dashboard and nested sub-page buttons, especially Lesson Note Analyzer, for working routes, mutations, permissions, and feedback states.
- [x] Add regression coverage for confirmed button and workflow action behavior, and document any remaining gaps.

- [x] Verify whether Lesson Note Analyzer genuinely analyzes submitted lesson-note content versus only checking curriculum alignment and workflow status.
- [x] Document the confirmed analysis behavior and any remaining implementation gap.

- [x] Add an explicit Analyze button for selected lesson notes that processes the submitted content and returns a full curriculum-alignment and review response.
- [x] Add regression coverage and complete validation for the selected lesson-note analysis workflow.

- [x] Extend Lesson Note Analyzer to verify content correctness and identify factual, structural, clarity, completeness, contradiction, and unsupported-content errors
- [x] Display correctness status, detected errors, and required corrections in the lesson-note review workspace
- [x] Add regression coverage for correctness/error analysis output and validate the full Analyze workflow
- [x] Compare analyzed lesson notes against the latest school-configured lesson-note writing format, including required sections, order, and field completeness

- [x] Add school-specific lesson-note required sections and ordering settings in Admin
- [x] Require reviewer acknowledgment of corrections and analysis findings before lesson-note approval
- [x] Persist immutable lesson-note versions and provide teacher/admin version history and comparison

- [x] Add side-by-side lesson-note version selection and diff highlighting
- [x] Scope lesson-note format templates by school section, subject, and class level
- [x] Add reviewer signature and approval timestamp to printable lesson-note reports
- [x] Add regression coverage and validate the lesson-note accountability refinements

- [x] Add simultaneous original, corrected, and approved lesson-note comparison with visual highlighting
- [x] Add template duplication and preview actions to Admin lesson-note format settings
- [x] Add cryptographic verification code and QR code to printable lesson-note reports
- [x] Add regression coverage and validate the comparison, template, and report-verification workflow

- [x] Add a public report-verification page and public verification procedure for lesson-note codes
- [x] Render a real QR code on printable reports that encodes the public verification URL
- [x] Add an independent corrected-versus-approved diff highlighting view
- [x] Add regression coverage and validate public verification, QR output, and three-way diffing

- [x] Add CBT anti-malpractice monitoring, event audit, and review workflows
- [x] Add entrance-exam scheduling, candidate assignment, attendance, and result workflow
- [x] Add a structured e-learning library with class, subject, term, and curriculum organization
- [x] Add fee-reminder delivery tracking with queued, sent, failed, retry, and history states
- [x] Add inventory and asset management for textbooks, uniforms, equipment, and issue/return history
- [x] Add regression coverage and validate all five feature areas

- [x] Add dedicated anti-malpractice and fee-delivery status-transition controls with audit persistence
- [x] Add S3-backed file attachments to e-learning and inventory records
- [x] Add school-scoped candidate/student directory selectors for entrance exams and inventory issue/return transactions
- [x] Add regression coverage and validate all workflow refinements
- [x] Defer external fee-delivery provider integration pending provider selection; retain existing fee-reminder status tracking
- [x] Add candidate-specific entrance-exam attendance and scoring screens
- [x] Add attachment type/size limits and upload progress indicators for e-learning and inventory

- [x] Add printable entrance-exam result reports with school branding and candidate details
- [x] Add configurable score-based admission decision rules and decision audit history
- [x] Add resumable chunked uploads for large e-learning video files
- [x] Add admin-only secure fee-provider credential configuration and masked management
- [x] Add regression coverage and validate reporting, decisions, uploads, and credential settings

- [x] Add branded PDF entrance-exam reports with customizable school logo
- [x] Persist resumable upload progress and add cancel/resume controls for large e-learning files
- [x] Connect selected fee-delivery provider secrets and add a controlled test-reminder flow
- [x] Add regression coverage and validate report branding, resumable uploads, and provider testing

- [x] Add a school-logo upload selector to entrance-report settings and persist the selected logo for printed reports
- [x] Add a visual resumable e-learning upload progress bar with estimated time remaining
- [x] Add regression coverage and validate logo selection and upload timing feedback

- [x] Diagnose and fix incorrect-username-or-password failures in the portal login flow
- [x] Preserve secure password hashing, username normalization, and session creation behavior
- [x] Add regression coverage for successful login, invalid credentials, and session lookup

- [x] Convert every listed teacher-dashboard feature into a visible clickable button/card with a direct authorized destination
- [x] Add grouped visual action sections, icons, pending badges, and mobile-safe button layout for all teacher features
- [x] Add regression coverage and validate every teacher action destination and interaction state

- [x] Fix the teacher dashboard Mark attendance button destination and attendance register workflow
- [x] Verify teacher attendance authorization and persistence for present, absent, late, and excused states
- [x] Add regression coverage for the Mark attendance button and teacher attendance save flow

- [x] Fix the teacher attendance register query so its limit does not exceed the server maximum of 100
- [x] Preserve access to larger student registers through supported pagination or controlled page sizing
- [x] Add regression coverage and validate /portal/attendance after the query-limit fix

- [x] Fix teacher authorization for the /portal/attendance workspace
- [x] Preserve role-scoped access while allowing teacher attendance register queries and saves
- [x] Add regression coverage for teacher attendance workspace routing and authorization

- [x] Fix attendance records not displaying in the teacher attendance workspace
- [x] Preserve school- and role-scoped attendance retrieval while showing the student register
- [x] Add regression coverage for attendance record display and empty-state handling

- [x] Add a Mark All Present button to the teacher attendance register
- [x] Add responsive attendance student search and status filter controls
- [x] Add regression coverage for bulk marking and filtered attendance rows

- [x] Add class and section dropdown filters to the teacher attendance register
- [x] Add confirmation dialog protection before Mark All Present bulk updates
- [x] Add regression coverage for class/section filters and bulk confirmation

- [x] Scope attendance class dropdowns to classes assigned to the current teacher
- [x] Add a confirmed bulk-save mutation for marked-present attendance rows
- [x] Add filtered attendance CSV and PDF export actions
- [x] Add regression coverage for assignment scoping, bulk save, and exports

- [x] Add brief reasons when marking students absent or late
- [x] Add selected-class summary counts for present, absent, and late students
- [x] Prevent duplicate attendance submissions for the same teacher/date/student
- [x] Add regression coverage for reasons, summary counts, and duplicate protection

- [x] Add administrator-only editing for past student attendance records
- [x] Add a school setting toggle for mandatory absent/late reasons
- [x] Enforce the mandatory reason setting on individual and bulk attendance saves
- [x] Add teacher-visible badges for more than 3 consecutive absent days
- [x] Add regression coverage for admin edits, mandatory reasons, and absence badges

- [x] Inventory the attached project(2).zip for models, routes, templates, and feature workflows
- [x] Compare zip-derived capabilities against the current React/Node portal
- [x] Implement verified missing zip-derived features while preserving existing model names and access rules
- [x] Add regression coverage and validation for zip-derived changes

- [x] Use project(2).zip attendance models, forms, views, routes, and templates as the active implementation reference
- [x] Migrate verified archive attendance behavior into the current React/Node attendance workflow without renaming models
- [x] Document any archive attendance behavior that remains intentionally deferred

- [x] Add automatic parent email/SMS absence notification workflow with delivery status tracking
- [x] Migrate archive-referenced QR attendance verification rules
- [x] Migrate archive-referenced geolocation attendance verification rules
- [x] Continue archive-derived finance workflow migration
- [x] Continue archive-derived inventory workflow migration
- [x] Add regression coverage and validation for these migrations

- [x] Defer email/SMS provider secret configuration and delivery activation for user-managed setup

- [x] Add a camera-based QR scanner with manual fallback for student attendance
- [x] Add live geofence match status feedback to attendance
- [x] Add finance summary cards for recent transactions
- [x] Add inventory low-stock and recent-transaction summary cards
- [x] Add regression coverage and validation for these enhancements

- [x] Add camera permission guidance and QR scan history
- [x] Add admin-configurable student geofence radius setting
- [x] Add inventory-specific minimum-stock configuration
- [x] Add finance dashboard date filters
- [x] Add regression coverage and validation for these refinements

- [x] Add server-backed pagination controls to QR scan history
- [x] Add editing for existing inventory minimum-stock thresholds
- [x] Add CSV, XLSX, and PDF finance exports honoring selected dates
- [x] Add regression coverage and validation for these refinements

- [x] Add guarded bulk editing for multiple inventory minimum-stock thresholds
- [x] Add branded school metadata to finance CSV, XLSX, and PDF exports
- [x] Add regression coverage and validation for bulk inventory and branded finance exports

- [x] Add bulk inventory threshold preview confirmation modal
- [x] Embed stored school logo image in XLSX and PDF finance exports
- [x] Add inventory search and category filters that scope bulk selection
- [x] Add regression coverage and validation for these enhancements

- [x] Add immediate bulk inventory update toast with a time-limited undo action
- [x] Add finance export preview modal with logo size and layout review
- [x] Add inventory autocomplete suggestions and current-stock status filtering
- [x] Add regression coverage and validation for these enhancements

- [x] Add finance preview zoom controls and logo-size adjustment slider
- [x] Add administrator history log for inventory threshold changes
- [x] Enrich inventory autocomplete suggestions with thumbnails and stock counts
- [x] Add regression coverage and validation for these refinements

- [x] Add CSV and PDF exports for inventory threshold history
- [x] Add configurable maximum logo sizes for finance CSV, XLSX, and PDF formats
- [x] Apply logo limits in finance preview and generated documents
- [x] Add regression coverage and validation for these export controls

- [x] Add date-range and user filters to inventory threshold history and exports
- [x] Add configurable custom footer text to finance export settings and documents
- [x] Add CSV/PDF generation progress bars and success toast notifications
- [x] Add regression coverage and validation for these export refinements

- [x] Add server-side pagination to the filtered inventory threshold history table and exports
- [x] Add custom footer rows to finance XLSX exports
- [x] Add export error toasts and retry actions for blocked popups or failed logo retrieval

- [x] Add school-scoped Media Library metadata and folder models without renaming existing models
- [x] Implement S3-backed media upload, validation, listing, metadata editing, download references, and deletion procedures
- [x] Build Media Library UI with folders, search, filters, previews, metadata, downloads, delete controls, and upload progress
- [x] Add role-aware access and grouped sidebar navigation for Media Library pages
- [x] Add regression tests, run validation, and save a checkpoint for the Media Library

- [x] Add administrator Assign Class Roster form for teacher, session, term, class, section, and assignment role
- [x] Add administrator Add Student to Class form for student, session, term, class, section, and house placement
- [x] Add teacher-facing searchable class roster with authorized access and quick actions
- [x] Add roster exports and regression coverage, then validate and save a checkpoint

- [x] Replace roster class and section text fields with selectors sourced from registered academic records
- [x] Add CSV/XLSX bulk student placement import with validation preview and controlled save
- [x] Add administrator roster history filtered by academic year and term
- [x] Add regression tests, validate, and save a roster enhancement checkpoint

- [x] Enhance View School Details with branded identity, contact, location, and result-checker sections
- [x] Add academic configuration and bank-account summaries with clear empty states
- [x] Add regression tests, validate, and save a View School Details checkpoint

- [x] Fix /portal/people API query requests that send limit values greater than 100
- [x] Add regression coverage for people-query limit normalization and validate the page

- [x] Trace and fix every remaining /portal/people query that sends limit above 100
- [x] Add a regression guard covering all People-page listRecords callers

- [x] Restore Add People form for teacher, student, parent, and staff roles
- [x] Add role-specific fields, school-scoped validation, duplicate feedback, and success states
- [x] Add regression coverage, validate the People page, and save a checkpoint

- [x] Add optional picture upload controls to relevant people, school, inventory, book, admission, and learning-material forms
- [x] Add shared image validation, preview, replacement, removal, and school-scoped storage behavior
- [x] Add regression tests, validate picture uploads, and save a checkpoint

- [x] Remove duplicate Lesson Note Analysis labels and distinguish submission from review/analysis workflows
- [x] Add regression coverage and validate the revised lesson-note navigation

- [ ] Organize the project into a clear download-ready folder structure without publishing it
- [ ] Create a sanitized downloadable archive excluding generated files, secrets, and local dependencies
- [ ] Verify the archive contents and document how to run the project locally

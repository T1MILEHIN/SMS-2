# React and Node Page-Parity Contract

## Scope

The legacy Django project contains **138 HTML templates** across the `app`, `administration`, `myauth`, and `finance` applications. Every template is represented in the generated React registry at `client/src/lib/pageRegistry.ts`. The registry is generated from `legacy_template_inventory.txt` by `scripts/build-page-registry.mjs`; it must never be manually reduced.

The migration evidence bundle also contains `legacy_model_inventory.txt`, covering the verified legacy model classes, and the source audit recorded **239 named Django routes**. These source files remain available in this project as the authoritative parity baseline while the original Django archive remains untouched.

Each preserved page has a grouped route in the form:

```text
/portal/<module>/pages/<legacy-page-id>
```

The route opens a persistent Node.js workspace, lists prior entries, validates new input, saves the entry through the `portal.createRecord` procedure, and emits an audit event. The record retains the original workflow vocabulary through `recordType`, including names such as `TimetableEntry`, `GeneratedLessonNote`, `ResultCheckerPin`, `PayrollRun`, `SensitiveApproval`, and `SchoolBrandSettings`.

## Grouping contract

| React group | Covers legacy workflow areas |
|---|---|
| Academic operations | Schools, classes, subjects, teachers, students, lesson notes, assignments, examinations, questions, score entry, report cards, and ID cards |
| Attendance and calendar | Student and staff attendance, location checks, penalties, routines, timetables, schedules, events, RSVPs, and calendar views |
| Finance | Fee plans, payments, receipts, debts, bank details, payment confirmations, result-checker settings, PINs, purchases, and reconciliations |
| Communication and family engagement | Parents, messages, notices, notifications, meetings, support, consent, family services, and ward engagement |
| School operations | Inventory, suppliers, purchase orders, transport, hostel, library, documents, locations, and service health |
| Learning intelligence | Analytics settings, synaptic maps, performance prediction, cognitive profiles, latent potential, decay alerts, and teacher-student resonance |
| HR, payroll, and approvals | Staff compliance, leave, salary structures, payroll, public admissions, audit logs, permission profiles, sensitive approvals, and owner alerts |

## Media migration contract

| Legacy capability | Node/MySQL equivalent |
|---|---|
| School logo | `portal_schools.logo_url`, shown by the shared dashboard shell |
| Teacher lesson documents | `portal_files` linked to a `GeneratedLessonNote` or learning record |
| Class videos, charts, images, and documents | `portal_files` linked to `ClassMediaAsset` records with class/audience payload rules |
| Student documents and portfolios | `portal_files` linked to `StudentDocument` or `StudentPortfolioItem` records |
| Student ID-card photos | `portal_files` linked to `StudentProfile`/`Student ID Card` records |

File bytes are not stored in MySQL. The database stores metadata, access scope, object key, and URL. Fajiweb-local uploads require a writable path outside the public application root; cloud object storage can be enabled later without changing record contracts.

### Verified Django media routes and access rules

| Django route | Legacy behavior | Node/MySQL preservation rule |
|---|---|---|
| `teacher_media_library` — `/teacher/media/` | A logged-in teacher creates and lists `ClassMediaAsset` records for their own school, classes, and subjects. The supported asset kinds include class videos, charts, images, and documents. | Teacher and administrator roles create `ClassMediaAsset` records and attach `portal_files`; `owner_user_id`, school, class, subject, asset kind, and audience are saved in the record payload. |
| `teacher_media_action` — `/teacher/media/<asset_id>/action/` | The same uploading teacher can change a media item’s publish or review state. | The record owner or an administrator updates status through the Node status mutation; every action emits `portal_events`. |
| Parent and Student learning portals | Parents and students query `ClassMediaAsset` only for their child/student class and only where `is_published=True`. | Node reads only records with `status=published`, matching school/class audience data, and a related parent/student identity. |
| `admin_lesson_notes` — `/portal/admin/tools/lesson-notes/` | Administrators manage generated lesson notes while teacher lesson documents are scoped to the relevant teacher/class. | `GeneratedLessonNote` and `LessonDocument` page records are stored with owner, class, subject, and audience metadata. |
| `save_id_card_data` — `/api/save-id-card-data/` | School-linked administrators save ID-card data, including a student photo workflow. | The Node ID-card page stores `Student ID Card` metadata plus a linked `portal_files` image; only the school administrator, an assigned teacher, or the student record owner can read it. |
| Django `MEDIA_URL` fallback | Development routes serve `MEDIA_ROOT`; Cloudinary may be configured in production. | Fajiweb uses a private writable upload directory or object storage. Uploaded items are served through authenticated Node download routes or signed object URLs rather than executable public paths. |

## Scheduled-work migration contract

| Django command | Node/Fajiweb equivalent |
|---|---|
| `process_fee_reminders` | Fajiweb cPanel cron invoking the Node maintenance runner for overdue fee records |
| `process_notification_rules` | Fajiweb cPanel cron invoking deterministic notification-rule delivery |
| `prune_cognitive_events` | Fajiweb cPanel cron invoking retention cleanup of learning analytics events |
| `cleanup_duplicate_terms`, `create_terms_for_classes`, `fix_exam_term` | Administrator-triggered academic maintenance action with audit record |
| `generate_qr_codes` | Administrator-triggered document/ID action with stored file metadata |
| `mark_absent_students`, `mark_absent_teachers` | Daily attendance maintenance action with approval/audit support |

The production Node app will not use in-process timers, Celery, Redis, or a permanently running worker. Fajiweb cron jobs will invoke short, idempotent Node commands.

## Completion gate

The final audit must confirm all of the following before delivery: registry template count is 138; every non-layout registry entry resolves to a React route; every route renders without a client or server error; every route exposes a real persisted or read-only role-appropriate workflow; no legacy group is omitted from the relevant Admin, Teacher, Parent, Student, or Staff navigation.

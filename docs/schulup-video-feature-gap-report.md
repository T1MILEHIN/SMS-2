# Schulup Video Feature-Gap Report

**Prepared:** 22 August 2026  
**Scope:** Public SCHULUP YouTube channel listing, official product page, public Google Play listing, and comparison with the current Mansaviour School Portal workspace.

## Executive summary

The official SCHULUP YouTube channel currently reports **46 videos**. Its publicly accessible listing exposed 23 distinct video entries across the latest and oldest views; several entries repeat the same demonstrations across sort orders. The visible catalog covers timetable creation, student period attendance, offline CBT, broad portal tours, lesson notes, report-card publishing and score locking, teacher recruitment/assignment, online lessons, student transfer, parent communication, CBT question editing and quiz creation, payroll, and online assignments [1].

The current portal already contains most of the same operational areas: role-based dashboards, student period attendance in the active workspace, timetable generation and conflict checks, lesson-note and assessment approvals, report-card controls, teacher management, parent communication, payroll/HR, CBT/assessment workflows, finance records, admissions, notifications, device-bound teacher attendance, and analytics. The clearest non-duplicative opportunity from the Schulup material is **offline CBT with reliable synchronization**, followed by stronger transfer history, per-student fee ledger detail, multilingual labels, and operational reminders.

## Public video catalog reviewed

| Demonstrated theme | Representative public videos | Assessment against the current portal |
|---|---|---|
| Timetable creation | [How to create TimeTable on Schulup](https://www.youtube.com/watch?v=uzlrOCobBy8) | Already covered by timetable wizard, duration recalculation, printable views, drag/drop conflict checks, and resource double-booking detection. |
| Student period attendance | [Student Period Attendance](https://www.youtube.com/watch?v=uODPf202fGQ) | Present in the current workspace as student class-period attendance with roster marking, status values, duplicate-safe updates, and saved-record review. |
| Offline CBT | [Schulup Offline CBT Mode](https://www.youtube.com/watch?v=eQN-Yj52ZdE) | The strongest gap candidate. The current portal has CBT/assessment workflows, but an offline-first attempt, local answer cache, and sync conflict policy should be verified or added. |
| Portal and administration overview | [Schulup Demo Tour](https://www.youtube.com/watch?v=CbtM8yYP7cU), [Schulup Portal Walkthrough](https://www.youtube.com/watch?v=NaFlkwQNIMw), [Schulup New Demo](https://www.youtube.com/watch?v=AWWg_Gr6BVw), [Schulup Demo Video](https://www.youtube.com/watch?v=vPQsfX3oe0s) | Broad capabilities are already represented in the migrated role workspaces. The remaining value is usability polish and cross-module consistency rather than new standalone pages. |
| Lesson notes and online lessons | [Lesson Note for teachers](https://www.youtube.com/watch?v=R33QeDAKSUU), [Online Lesson on SCHULUP](https://www.youtube.com/watch?v=yQiuGO3RECk) | Lesson-note vetting, publishing, class media, and learning workspaces are already represented. A lightweight lesson completion/read receipt would be a useful enhancement if needed. |
| Report computation and publishing | [How to do Report card setting, Publish report and Lock scores](https://www.youtube.com/watch?v=jnvGjEMULJA), [Computation of Result 4 JoachcareAcademy](https://www.youtube.com/watch?v=6Ycwulz2Wzs), [Computation of Results 4 Pre-schoolers](https://www.youtube.com/watch?v=EDp7_RWs0Uk) | Already covered by configurable report-card templates, CA-count settings, result publishing, score locking, and report exports. |
| Teacher recruitment and assignment | [How to Recruit, Assign and delete a teacher on Schulup](https://www.youtube.com/watch?v=LDO8PMh5OgY) | Already covered by people management, teacher profiles, delegated administrators, role permissions, and device administration. |
| Assignments and quiz/CBT authoring | [Schulup Video on Assignment Module](https://www.youtube.com/watch?v=rXLhKoaThWU), [How to send Assignment withSchulup](https://www.youtube.com/watch?v=WrLM18K9gDc), [How to Create Quiz (CBT) on Schulup](https://www.youtube.com/watch?v=xoJHRK_l81E), [How to Edit question on CBT](https://www.youtube.com/watch?v=8Wf-679ifTI), [How to add math sign on Quiz](https://www.youtube.com/watch?v=4pOAZRcQXEA) | Already covered by assignments, richer assessment fields, exam vetting, publishing, grading, attachments, rubrics, and CBT question workflows. Math equation entry could be added only if teachers need a specialized editor. |
| Parent communication | [Daily Communication and Reporting to Parent](https://www.youtube.com/watch?v=3a3GUC8sIJE) | Already covered by targeted notifications, parent directory actions, marquee alerts, and communication records. Provider-backed SMS/email remains a separate deferred integration. |
| Student transfer | [STUDENT TRANSFER ON SCHULUP](https://www.youtube.com/watch?v=zSRhsCySfkE) | A practical gap candidate if the current portal lacks a complete transfer case workflow with approval, destination history, document checklist, and transcript export. |
| Payroll | [How to Setup Payroll on Schulup](https://www.youtube.com/watch?v=c_NuvpJxcBw) | HR/payroll is already represented. A payroll-period lock and payslip download would be incremental improvements. |

## Product-page corroboration

SCHULUP’s official product page groups its offer into fees, attendance, admissions, parent portal, CBT, reports, analytics, timetable maker, HR/payroll, and student performance. It specifically advertises online and bank-payment tracking, automated overdue reminders, per-student fee breakdowns, bursary reports, offline CBT, and real-time dashboards [2]. The current portal already has finance, admissions, parent, CBT, reports, analytics, timetable, HR/payroll, scholarships, other fees, result checking, and multi-format export surfaces. The two items that deserve a direct gap check are **offline CBT synchronization** and whether finance needs a more explicit **per-student ledger view** after invoice generation.

The public Google Play listing additionally describes student attendance/grade visibility, digital assignment submission, instant notifications, study materials, exam schedules/results, homework deadlines, parent attendance monitoring, parent-teacher communication, report-card access, offline support, and multi-language support [3]. Most of the education and communication workflows are already present in this portal; multi-language UI and offline capability are the clearest platform-level additions indicated by the listing.

## Recommended additions, prioritized

| Priority | Addition | Why it is worth adding | Shared-hosting-friendly implementation |
|---|---|---|---|
| 1 | Offline CBT attempt and sync | It is the most distinct capability repeatedly positioned by SCHULUP and valuable for unreliable connectivity. | Cache exam metadata and answers in IndexedDB, sign attempts locally, and sync small batches when connectivity returns. Avoid background workers and large server-side jobs. |
| 2 | Student transfer case management | A complete transfer lifecycle reduces record mistakes when learners move between classes, sections, or schools. | Store a transfer case as portal records with approval status, effective date, destination, checklist, audit trail, and transcript export. |
| 3 | Student finance ledger | The earlier invoice work should be strengthened into a per-student statement showing invoices, receipts, part-payments, waivers, scholarships, and balance. | Reuse existing finance records and browser-side CSV/XLSX/PDF exports; query by student and active term. |
| 4 | Multilingual interface labels | The public app listing claims multi-language support, which can improve accessibility for families and staff. | Add a small translation dictionary for navigation, statuses, and common actions; persist the selected language per user. Do not translate database model names or stored contracts. |
| 5 | Homework and deadline digest | The app listing highlights homework and upcoming deadlines. | Derive a lightweight digest from existing assignments, exams, and published learning records; display it in parent/student dashboards without a queue worker. |
| 6 | Offline-ready resource downloads | Study materials are advertised publicly and the portal already supports class media/book images. | Add authorized download metadata and a small “available offline” list; keep large bytes in object storage, not MySQL. |

## What should not be copied as new pages

The videos do not justify creating duplicate timetable, period-attendance, assignment, CBT, payroll, lesson-note, report-card, parent-communication, or teacher-management pages. Those capabilities are already represented in the current portal and should instead receive consistency checks, clearer empty states, and cross-dashboard linking. This avoids navigation bloat and respects the project requirement to preserve existing behavior while keeping shared-hosting resource use low.

## Research limitations

The supplied demo endpoint at `https://demo2.schulup.com/App` returned an HTTP response failure in the research browser. The video review therefore used the official channel’s public listing and accessible metadata, plus the official product page and Google Play listing. Video titles and public descriptions establish the demonstrated topic, but they do not prove every internal implementation detail. Any feature selected for development should be confirmed against the school’s operational needs before implementation.

## References

[1]: https://www.youtube.com/channel/UC8HtstYYK9T0pDZew6OlaVA/videos "SCHULUP official YouTube channel videos"
[2]: https://start.schulup.com/ "SCHULUP official product page"
[3]: https://play.google.com/store/apps/details?id=com.schulup.app&hl=en_US "Schulup Google Play listing"

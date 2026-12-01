# Admission management

Admin Admission Management is grouped into three expandable sub-pages. **Admission Requests** displays candidate forms already submitted to the school. **Accept Admission** shows pending requests and records an approved decision. **Reject Admission** shows pending requests and records a rejected decision with a reviewer reason.

All three pages reuse the existing `PublicAdmissionSubmission` record contract. Decisions are school-scoped and go through the existing status-update and audit-event path. The request page also offers direct accept and reject actions so administrators can work quickly without leaving the review queue.

Rejection reasons are stored in the review history. The workflow uses ordinary database-backed requests and does not require resident workers, making it suitable for shared hosting.

# Optional TRCN Certificate for Teachers

The People & Roles workspace now supports TRCN certificate information during **Add teacher** and later from the teacher profile. The certificate type, certificate number, and file are all optional. A teacher account can be created and saved when none of these fields is supplied.

When provided, the administrator can select the certificate type, enter the optional TRCN number, and upload a PDF, JPG, PNG, DOC, or DOCX file up to 10 MB. The file uses the existing school-scoped teacher-document storage flow and is recorded as a `TeacherDocument` without renaming any existing user or document models. The certificate metadata is stored in the document payload for later review.

The same controls are available when updating an existing teacher profile. Teacher self-service remains limited to the teacher’s own profile, while administrators can manage teachers within their school. Upload authorization, file-size checks, MIME validation, school ownership, and audit events remain enforced server-side.

| Field | Required? | Behavior |
| --- | --- | --- |
| TRCN certificate type | No | Select a supplied TRCN certificate category or leave “TRCN certificate not supplied”. |
| TRCN certificate number | No | Optional identifier stored with the certificate document. |
| TRCN certificate file | No | Optional secure upload; accepted PDF, JPG, PNG, DOC, or DOCX up to 10 MB. |

The feature is intentionally implemented with the existing `portalUsers`, `portalRecords`, and `portalFiles` contracts so it remains compatible with the MySQL deployment and lightweight shared-hosting target.

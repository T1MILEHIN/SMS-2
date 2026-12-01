# Teacher Profile and Documents

Teacher records are managed under **Admin → People & Roles** in the **Teacher profiles & documents** panel. Administrators and super administrators can select any active teacher in their school. A teacher sees only their own profile and may update only their own permitted details.

| Detail | Storage | Access |
|---|---|---|
| Email and phone | Existing `portal_users.email` and `portal_users.phone` | School administrators and the teacher themself |
| Account number | Additive nullable `portal_users.account_number` | School administrators and the teacher themself |
| Qualification | Additive nullable `portal_users.qualification` | School administrators and the teacher themself |
| Profile image | Existing `portal_users.profile_url`, updated by an uploaded image titled `Profile image` | School administrators and authenticated school users through the normal profile shell |
| Results and supporting documents | Existing `portal_records` plus `portal_files`, using `TeacherDocument` and private school-scoped records | The teacher themself and school administrators |

Uploads accept PDF, JPG, PNG, DOC, and DOCX files up to 10 MB. Bytes are stored through the existing S3 storage helper; MySQL stores only file metadata and the storage reference. Every profile update and document upload creates an audit event. Documents are school-scoped and are not exposed to parents or students by the teacher-directory query.

The server rejects cross-school teacher IDs, inactive/non-teacher targets, and teacher attempts to edit or upload to another teacher’s profile. The existing model names remain unchanged; only additive columns and the existing generic file/record contracts are used.

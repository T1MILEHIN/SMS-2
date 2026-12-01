# Student and teacher profile fields

The Add Student workflow now accepts an optional home address, an optional parent email address, and an optional student profile picture. Address and parent email are stored in the existing school-scoped Student record payload. The picture is uploaded to object storage and only its URL is retained in the record payload; no image bytes are stored in MySQL.

The Add Teacher workflow now accepts an optional teacher profile picture. The image uses the existing teacher document upload path and is then assigned to the teacher profile URL. TRCN selection and certificate upload remain optional and independent of the profile-picture field.

Images are limited to PNG, JPEG, or WebP and are capped at 5 MB for student profile pictures. Administrator authorization and school scoping are enforced server-side. Existing required fields, model names, and older records remain compatible.

## Account recovery and identity checks

Administrators and teachers can begin recovery from the login page by submitting their username and account email. The server responds generically for non-matching identities, while a matching active eligible account receives a one-time token valid for 30 minutes. The token is stored only as a SHA-256 digest, invalidated after use, and all existing sessions for the account are revoked after the password changes.

The administrator account-creation form now checks normalized usernames as the user types and shows whether the username is available. A valid duplicate email produces a non-blocking warning so the administrator can confirm the address before creating the account. The final server-side uniqueness check remains authoritative.

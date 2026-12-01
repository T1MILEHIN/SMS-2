# Parent Communications for Shared Hosting

The parent directory now uses an execution model suitable for constrained cPanel Node.js hosting. Saved messages create school-scoped `ParentCommunication` records and unread `ParentPortalNotification` records immediately during the request. No resident queue worker, WebSocket server, or always-on process is required.

Bulk in-app notifications are deliberately bounded to a maximum of 100 active parent recipients per request. The server verifies every recipient belongs to the current school and records one audit event with requested and delivered counts. The existing dashboard polling can surface unread notifications on the next refresh.

The directory supports client-side class, section, and relationship filters, in addition to keyword search. The print action opens a lightweight browser print view for the currently filtered contacts. CSV export remains available for the filtered rows. Row-level `mailto:` and `sms:` links use the administrator’s configured email or phone application as a shared-hosting-friendly fallback; server-side provider delivery can be added later through an email/SMS provider credential without changing the stored communication contract.

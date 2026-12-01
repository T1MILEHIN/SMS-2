# Notification management

The **Add New Notification** workspace is available to authorized administrators under Communication. Each notification stores a message, an explicit target audience, and a lifecycle status.

Supported target audiences are **Teachers only**, **Students only**, **Parents only**, **Students and parents**, and **Everyone**. The selected audience is stored with the existing school-scoped `NotificationRule` record so the notification remains compatible with the portal’s established record contract.

Administrators can activate or deactivate a notification, edit its message, target, and status, or soft-delete it. Delete changes the record status to `deleted` rather than removing database history. All lifecycle procedures verify both administrator authorization and school ownership.

The implementation uses ordinary tRPC requests and school records, with no resident worker or external queue, keeping it appropriate for Fajiweb shared hosting. Delivery clients should use the stored audience value when building role-specific notification feeds.

# Map, School Logo, and Teacher Import

Admin school branding remains under **Admin → Work → Admin Brand Settings**. The form now accepts a direct PNG, JPEG, or WebP logo upload up to 5 MB. The uploaded image is stored through the existing storage helper and its reference is persisted to the school record; the URL field is retained as a read-only display value after upload.

When latitude and longitude are present, the settings form shows an interactive OpenStreetMap preview with the marker coordinates and an external full-map link. Browser detection fills the coordinates but does not save them automatically; an administrator must review the point and submit the form. Manual coordinate entry remains available for browsers without location support or when permission is denied.

Bulk teacher import is available under **Admin → People & Roles**. The CSV header must contain `name,username`; optional columns are `email,phone,account_number,qualification`. The server processes at most 500 rows and 5 MB, rejects invalid emails and duplicate usernames, scopes new teacher accounts to the administrator’s school, and returns imported/skipped row messages. New accounts receive a temporary password based on the username and must be changed through the normal account-security flow.

All three workflows are administrator-only, record audit events, retain existing model names, and use lightweight browser APIs and existing storage/database contracts suitable for shared hosting.

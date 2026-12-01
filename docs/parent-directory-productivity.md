# Parent Directory Productivity Tools

The administrator Parent directory now supports client-side keyword search across parent names, phone, email, home address, and linked child names. Column headers provide ascending and descending sorting for first name, last name, phone, email, and home address. CSV export contains the currently filtered set, including all requested contact columns and semicolon-separated child names.

Administrators can edit a parent’s full name, phone, email address, and home address through the inline editor. The server checks the parent belongs to the administrator’s school and records the update in the audit stream. Existing parent-child links are not changed.

Each parent row also has a Message action. Messages are stored as school-scoped `ParentCommunication` records with the recipient, subject, body, sender, and timestamp, and an audit event is created. This keeps the workflow compatible with the portal’s existing communication and notification infrastructure while avoiding direct unaudited client-side delivery.

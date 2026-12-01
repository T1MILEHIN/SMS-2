# School settings and account details

## Academic session and term dates

Administrators can configure the active academic year and term together with optional session and term starting and ending dates. Date values use the browser date control and are stored inside the existing school-scoped `academic_context` setting. A start date cannot be later than its matching end date. Existing records remain unchanged when the active context is advanced.

## School account details

School administrators can create, edit, and deactivate multiple school account records. Each record stores the bank name, account name, account number, and account purpose in the existing school-scoped `portalRecords` contract using the `SchoolAccount` record type. Active accounts may have different banks, names, and numbers, but their purposes must be distinct within the school; purpose matching is case-insensitive. Deletion is implemented as a soft delete so historical audit events remain available and no destructive database operation is required.

Parents, teachers, and students receive read-only account details on the shared dashboard overview. The edit and delete controls are rendered and authorized only for `admin` and `super_admin` users. Every query and mutation is restricted to the authenticated user’s school, preventing cross-school account disclosure or modification.

The implementation is lightweight for shared hosting: account details use ordinary indexed school records, no resident worker is required, and the dashboard uses the existing tRPC request pattern.

## Optional school identity assets

School stamp and signature image URLs are nullable branding fields. Uploading either asset is optional and uses the existing object-storage pattern. Existing school creation and dashboard behavior remains valid when either asset is absent.

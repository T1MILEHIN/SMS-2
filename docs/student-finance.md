# Student Finance: Invoices and Payments

Administrators can generate a fee invoice for any active student by selecting the student, entering a description, amount, and optional due date. The invoice stores the existing finance record type and now links to the selected student through `relatedUserId` and a typed payload reference. This preserves compatibility with existing finance records while making the invoice addressable by student.

Administrators can record a full manual receipt against an invoice. The invoice changes to `paid` when the receipt reaches the invoice amount and to `part_paid` for a smaller receipt. Administrators can review all invoices or filter by student; students and parents see only invoices linked to the student account or to a parent’s active child links. The UI uses browser-side rendering and existing tRPC/portal records, keeping the workflow suitable for shared hosting.

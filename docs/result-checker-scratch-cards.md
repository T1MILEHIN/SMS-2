# Scratch-card result checker

Authorized administrators can enable or disable the result checker from the Admin Result Checker page. The same settings include a permitted usage count from 1 to 20 for each generated PIN.

Generated cards are associated with a term and session and receive a unique serial number and PIN. The administrator can open **View uploaded PINs** to display school-scoped cards with serial number, PIN, term, session, status, and remaining uses. **Print PINs** opens a browser print-ready report that administrators can save as PDF or print on paper.

PIN verification preserves the legacy verification contract while tracking remaining uses. A card is marked `part_used` while uses remain and `used` when the allowance is exhausted. Generation is blocked while the school result checker is disabled. Existing legacy callers that omit term or session receive compatibility defaults, while the new UI requires those fields.

The feature uses normal database-backed records and browser print behavior. It does not require a resident worker or server-side PDF engine, which keeps it lightweight for shared hosting.

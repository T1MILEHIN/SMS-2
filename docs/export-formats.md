# Multi-format exports

Portal data exports now support **CSV**, **XLSX**, and **PDF-ready printing** wherever the portal exposes a data export. Existing CSV behavior remains available. XLSX files are generated in the browser with the already-installed SheetJS package, so no spreadsheet conversion worker or persistent server process is required.

PDF output uses a print-ready browser window. Selecting the PDF option opens a formatted table or chart and invokes the browser print dialog; users choose **Save to PDF** as the destination. This keeps memory and CPU usage low on Fajiweb shared hosting while producing a standards-compatible PDF from the user’s browser.

The updated export surfaces include parent directory, timetable views, student records, attendance-risk data, fee-installment data, examination reports, management reports, and chart print views. CSV and XLSX exports preserve the current filtered dataset. PDF print views use the same filtered or selected records where the export surface provides a table.

The implementation deliberately avoids a server-side PDF process and does not store generated files. This reduces deployment overhead and avoids long-running workers. Very large exports should continue to be filtered or paginated before download to keep browser memory usage predictable.

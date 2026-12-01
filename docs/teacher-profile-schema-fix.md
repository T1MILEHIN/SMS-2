# Teacher Profile Schema Fix

The authenticated portal error occurred because the application schema began selecting the newly added nullable `portal_users.account_number` and `portal_users.qualification` columns before those columns existed in the live MySQL database.

The generated migration `drizzle/migrations/0006_puzzling_toro.sql` was reviewed and applied successfully. It contains only these non-destructive operations:

```sql
ALTER TABLE `portal_users` ADD `account_number` varchar(80);
ALTER TABLE `portal_users` ADD `qualification` text;
```

Existing user records were preserved. Existing `email`, `phone`, and `profile_url` columns were not changed. The application type-check and full Vitest suite pass after the migration.

For Fajiweb deployment, apply all generated Drizzle migrations before starting the Node application whenever the deployed code selects newly added columns. Do not manually remove or rename existing portal model fields.

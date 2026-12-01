# Fajiweb Deployment Handoff

## Application shape

This release is a React 19 frontend with a Node.js/tRPC backend, Drizzle ORM, and MySQL persistence. It is designed for Fajiweb Node.js Application Manager and uses bounded queries, server-side pagination, lightweight polling, browser print/CSV output, and cron-compatible maintenance commands rather than worker clusters.

## Required environment values

Configure the following values in Fajiweb’s Node.js Application Manager. Do not commit them to the archive.

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | MySQL connection string for the portal database |
| `JWT_SECRET` | Session signing secret; use a long random production value |
| `BUILT_IN_FORGE_API_URL` and `BUILT_IN_FORGE_API_KEY` | Server-side platform services used by the portal |
| `VITE_FRONTEND_FORGE_API_URL` and `VITE_FRONTEND_FORGE_API_KEY` | Browser-safe platform service access where enabled |
| `S3_*` storage values | Profile pictures and uploaded learning media; use the Fajiweb-compatible S3 endpoint, bucket, region, access key, and secret |
| `OWNER_NAME` and `OWNER_OPEN_ID` | Project owner metadata where required by the platform |

The production process must run `pnpm build` during deployment and `pnpm start` from the generated `dist/index.js`. Use the port supplied by the hosting environment; the application does not hardcode a production port.

## Database setup

Create the MySQL database and user first, then configure `DATABASE_URL` and run `pnpm migrate:fajiweb`. This applies the migration files through the project’s MySQL migration script. Existing model and record-type names must remain unchanged when importing or mapping legacy data.

## Maintenance and reminders

The lightweight maintenance entry point is `pnpm maintenance -- all`. Configure it through Fajiweb cron at the required interval for expiry cleanup, reminder processing, and routine checks. The application’s in-app notification polling remains bounded and should not be replaced with a persistent worker process on shared hosting.

## Release verification

Before switching traffic, verify login and password recovery, each of the six roles, school branding, profile pictures, academic approval and publishing, one/two CA report cards, parent ward privacy, result-checker PINs, fee receipts and installment plans, attendance-risk alerts, timetable conflict detection, HR expiry queues, CSV exports, browser printing, and the role-based task inbox.

The current release evidence is in `docs/release-audit.md`, `docs/interaction-audit.md`, `docs/interaction-inventory.md`, and `docs/enhancement-contracts.md`. Validation currently passes with TypeScript checking, 8 Vitest files containing 31 tests, and a production build. The build emits a chunk-size warning because the existing dashboard bundle is large; this is a performance optimization opportunity, not a build failure.

## Shared-hosting safeguards

Keep list queries paginated or bounded, avoid loading full school datasets into the browser, use indexed MySQL filters for high-volume records, and prefer CSV downloads generated from bounded server results. Back up the MySQL database and S3 objects independently before migration or destructive maintenance. Use the Fajiweb dashboard Publish/deploy flow after reviewing this handoff and the final checkpoint.

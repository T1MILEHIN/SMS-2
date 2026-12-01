# Mansaviour School Portal — React and Node.js

This project is the fresh-start React 19, Node.js, Express, tRPC, Drizzle, and MySQL rewrite of the school portal. It keeps the original Django archive unchanged and does not import its existing records, as requested.

## What is included

The portal contains **138 preserved Django templates** and **23 supplemental role-specific React service pages**. The generated registry, `PAGE_PARITY.md`, `PAGE_PARITY_AUDIT.md`, `ROLE_NAVIGATION_AUDIT.md`, and `MODEL_CONTRACT_MAP.md` document that coverage. Each page is grouped under a role-aware module, protected by route-level role checks, and provides a MySQL-backed entry/list/action workflow through tRPC.

Core application data is stored in MySQL. `portal_schools`, `portal_users`, `school_memberships`, `portal_sessions`, `portal_events`, `portal_records`, `portal_files`, and `portal_settings` form the relational foundation. Every preserved Django model name remains represented exactly as a `portal_records.record_type` contract; see `MODEL_CONTRACT_MAP.md`.

## Local development

Set `PORTAL_DATABASE_URL` to a fresh MySQL database URL, apply the reviewed SQL migration, then run:

```bash
pnpm install
pnpm dev
```

Open `/` to create the first school super-admin account. The public admissions form is available at `/admission`.

## Validation

```bash
pnpm check
pnpm test
pnpm build
pnpm audit:pages
pnpm audit:models
```

## Fajiweb

Read `FAJIWEB_NODE_DEPLOYMENT.md`. The cPanel Node.js Application Manager startup file is `app.js`. Copy `.env.fajiweb.node.example` into cPanel environment variables, run `pnpm build`, run `pnpm migrate:fajiweb`, and restart the Node app. Use cPanel cron with `scripts/maintenance.mjs`; do not use Celery, Redis, PM2, or a development watcher on shared hosting.

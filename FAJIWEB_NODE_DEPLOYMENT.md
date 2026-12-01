# Fajiweb Node.js and MySQL Deployment

## Upload and build

Create a new MySQL database and database user in Fajiweb cPanel, then grant that user full privileges on the new database. Upload this project outside `public_html` where possible. In **Setup Node.js App** or **Node.js Application Manager**, select a supported Node.js version, set the application root to the project folder, set the application URL, and use `app.js` as the startup file.

Copy `.env.fajiweb.node.example` to the cPanel environment-variable interface. Set `PORTAL_DATABASE_URL` with the new MySQL database credentials; do not commit that value to the project. Run the following commands in the cPanel terminal after the first upload and after every code update:

```bash
cd /home/CPANEL_USER/school_portal_react_node
corepack enable
pnpm install --frozen-lockfile
pnpm build
node scripts/apply-mysql-migrations.mjs
```

Restart the application from the Node.js Application Manager after the build. The startup file imports `dist/index.js`, which uses the host-provided `PORT`; do not run `pnpm dev`, a development watcher, PM2, Celery, Redis, or a second web server in production.

## MySQL and file storage

This migration starts with a fresh MySQL database and deliberately does not import the former Django records. The migration runner records each applied SQL file in `__portal_migrations`, making repeated runs safe. Back up the MySQL database with cPanel before applying a new migration.

Store uploaded files in a directory that is writable by the Node application but outside the application source and public web root. Save only metadata and a storage key/URL in `portal_files`. If Fajiweb storage limits make local files unsuitable, move the file object to cloud storage without changing portal-record data.

## Cron jobs

Create short cPanel cron jobs using the Node binary shown in your Application Manager. Replace the placeholders with your actual paths.

```bash
# Every 15 minutes: expired sessions and notification rules
*/15 * * * * /home/CPANEL_USER/nodevenv/school_portal_react_node/NODE_VERSION/bin/node /home/CPANEL_USER/school_portal_react_node/scripts/maintenance.mjs sessions >/dev/null 2>&1
*/15 * * * * /home/CPANEL_USER/nodevenv/school_portal_react_node/NODE_VERSION/bin/node /home/CPANEL_USER/school_portal_react_node/scripts/maintenance.mjs notifications >/dev/null 2>&1

# Daily at 07:05: fee reminders and cognitive-event retention
5 7 * * * /home/CPANEL_USER/nodevenv/school_portal_react_node/NODE_VERSION/bin/node /home/CPANEL_USER/school_portal_react_node/scripts/maintenance.mjs fee-reminders >/dev/null 2>&1
20 7 * * * /home/CPANEL_USER/nodevenv/school_portal_react_node/NODE_VERSION/bin/node /home/CPANEL_USER/school_portal_react_node/scripts/maintenance.mjs prune-analytics >/dev/null 2>&1
```

## 500 and 503 checks

If the site returns **500**, check the Node.js Application Manager error log first, then confirm `PORTAL_DATABASE_URL`, `JWT_SECRET`, database privileges, and that `pnpm build` completed. If it returns **503**, restart the Node application, check memory/process limits, and ensure there is only one Node application process. Avoid large local uploads, heavy in-request reports, and long-running cron tasks; every maintenance task in this project is short and idempotent.

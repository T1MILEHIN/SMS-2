# Mansaviour School Portal

A multi-school portal built with React, TypeScript, Vite, Express, tRPC, Drizzle ORM, and MySQL. The application includes role-based workspaces for school administrators, teachers, students, parents, and staff.

## Requirements

- Node.js 20 or newer
- pnpm 10 (Corepack is recommended)
- MySQL 8 or a compatible MySQL server

## Get started locally

1. Clone the repository and enter the project directory.

   ```bash
   git clone <repository-url>
   cd school_portal_react_node
   ```

2. Enable pnpm with Corepack and install the locked dependencies.

   ```bash
   corepack enable
   pnpm install --frozen-lockfile
   ```

3. Create a MySQL database and a database user with permission to create and update tables in that database.

   ```sql
   CREATE DATABASE school_portal CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   CREATE USER 'school_portal_user'@'localhost' IDENTIFIED BY 'replace-with-a-strong-password';
   GRANT ALL PRIVILEGES ON school_portal.* TO 'school_portal_user'@'localhost';
   FLUSH PRIVILEGES;
   ```

4. Create your local environment file from the safe template and set the database URL.

   ```bash
   cp .env.example .env
   ```

   Set `PORTAL_DATABASE_URL` in `.env`, for example:

   ```dotenv
   PORTAL_DATABASE_URL=mysql://school_portal_user:your-password@localhost:3306/school_portal
   ```

   URL-encode special characters in the database password. Keep real `.env` files and credentials out of Git.

5. Apply the checked-in SQL migrations, then start the development server.

   ```bash
   pnpm migrate:fajiweb
   pnpm dev
   ```

   Open the URL printed by the server (normally `http://localhost:3000`). The application runs the React client and API together. The port can be changed with `PORT`; if it is occupied, the server searches the next available ports.

## First school setup

Open the site and follow the on-screen school registration flow to create the first school and administrator account. In the administrator Academic workspace, the setup guide walks through the recommended order:

1. Set the academic session (for example, `2026/2027`) and active term.
2. Create classes and arms, such as `JSS 1 A` and `JSS 1 B`.
3. Add teacher accounts.
4. Enrol students into the right class and arm.
5. Assign class teachers, then configure departments, subjects, and schemes of work.

The academic calendar supports First, Second, and Third Term. Use the in-app term and session controls to advance the active context; historical records are retained.

## Environment variables

Copy `.env.example` to `.env`. The only required local setting is:

| Variable | Required | Purpose |
| --- | --- | --- |
| `PORTAL_DATABASE_URL` | Yes | MySQL connection used by the portal and migration scripts. `DATABASE_URL` is accepted as a fallback. |
| `PORT` | No | Preferred HTTP port; defaults to `3000`. |
| `JWT_SECRET` | Production | Strong, unique session-signing secret. Do not use a sample value in production. |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` | No | Outbound email delivery. Configure a complete SMTP account to enable email notifications. |
| `OAUTH_SERVER_URL`, `VITE_APP_ID`, `OWNER_OPEN_ID` | Integration-specific | OAuth/platform sign-in settings when using the connected authentication provider. |
| `BUILT_IN_FORGE_API_URL`, `BUILT_IN_FORGE_API_KEY` | Feature-specific | Server-side connected services such as map, storage, and AI features. |
| `VITE_FRONTEND_FORGE_API_URL`, `VITE_FRONTEND_FORGE_API_KEY` | Feature-specific | Browser-facing integration settings. Anything prefixed `VITE_` is included in client assets; use only credentials intended to be public. |

Use your hosting provider's environment-variable manager in production. Never put production secrets in source code, screenshots, issues, or a committed environment file.

## Useful commands

| Command | Description |
| --- | --- |
| `pnpm dev` | Start the development server with reload. |
| `pnpm check` | Run the TypeScript compiler without emitting files. |
| `pnpm test` | Run the Vitest suite. |
| `pnpm build` | Build the browser app and production Node server into `dist/`. |
| `pnpm start` | Start the production server after a build. |
| `pnpm migrate:fajiweb` | Apply pending checked-in MySQL migrations. |
| `pnpm maintenance` | Run all maintenance jobs. |
| `pnpm audit:pages` | Check page parity, role navigation, and branding. |
| `pnpm audit:models` | Rebuild the model contract map. |

## Production build

```bash
pnpm install --frozen-lockfile
pnpm migrate:fajiweb
pnpm build
pnpm start
```

Configure `PORTAL_DATABASE_URL`, `JWT_SECRET`, and any required integration settings in the hosting environment before starting. Deployments must preserve the `drizzle/migrations` SQL files. Back up the database before applying migrations to an existing production database.

For cPanel/Fajiweb-specific setup and scheduled maintenance, see [FAJIWEB_NODE_DEPLOYMENT.md](FAJIWEB_NODE_DEPLOYMENT.md).

## Repository notes

- `client/` contains the React application.
- `server/` contains the Express/tRPC API and server-side integrations.
- `shared/` contains types and utilities shared across client and server.
- `drizzle/` contains the schema and versioned SQL migrations.
- `scripts/` contains migration, maintenance, and audit tools.
- `docs/` contains feature, deployment, and workflow documentation.

Do not commit `.env` files, database dumps, uploaded files, build output, dependency folders, logs, or private keys. The `.gitignore` excludes these local artifacts while allowing `.env.example` to be committed.

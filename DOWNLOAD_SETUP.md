# Mansaviour School Portal — Download Package

This package contains the React 19, Node.js, tRPC, Drizzle, and MySQL school portal source code. It is arranged into standard application folders: `client/` for the React interface, `server/` for Node and tRPC procedures, `drizzle/` for database schema and migrations, `shared/` for shared types, `scripts/` for maintenance utilities, and `docs/` for feature documentation.

## Local setup

1. Install Node.js 22 or later and pnpm.
2. Run `pnpm install` from the project root.
3. Create a local `.env` file using `.env.fajiweb.node.example` as a reference. Do not commit secrets.
4. Configure the MySQL `DATABASE_URL` and required application authentication/storage variables.
5. Start the development server with `pnpm run dev`.
6. Run validation with `pnpm exec tsc --noEmit` and `pnpm test -- --run`.

The archive excludes `node_modules`, `.git`, runtime logs, local environment files, generated build output, temporary files, and Manus project metadata. It does not publish or deploy the portal.

## Main folders

| Folder | Purpose |
|---|---|
| `client/` | React pages, components, styles, and browser entry points |
| `server/` | Express/tRPC server, routers, database helpers, and tests |
| `drizzle/` | MySQL schema, relations, and migration configuration |
| `shared/` | Shared constants and TypeScript types |
| `scripts/` | Maintenance, audit, and migration utilities |
| `docs/` | Feature, workflow, and deployment documentation |
| `patches/` | Package compatibility patches |

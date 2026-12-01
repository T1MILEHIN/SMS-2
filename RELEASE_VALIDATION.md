# Release Validation

The current React/Node/MySQL portal was validated as a Fajiweb-compatible source package on 21 August 2026.

## Final validation pass

| Area | Result |
|---|---|
| TypeScript | `pnpm check` passed |
| Integration suite | 14 tests passed across 2 files |
| Production build | `pnpm build` passed; only the existing Vite chunk-size advisory remains |
| Page parity | 138 preserved Django templates plus 23 supplemental pages; audit passed |
| Role navigation | Teacher, parent, and student grouped navigation audit passed |
| Branding | Static brand binding audit passed |
| ZIP integrity | `unzip -tq` passed |
| Archive SHA-256 | `ffcff2f22ca9ec3d8e6ada18252be84163988fad48e0e54925d663ce836e4204` |

## Academic release coverage

Admin review supports correction, marking, approval, return, and publication for lesson notes and both exam-question record contracts. Students receive only published academic content. The school setting for one CA or two CAs is persisted on assessment-entry and publication payloads, and report-card views expose only configured CA components while calculating totals accordingly.

## Fajiweb handoff

Upload and extract `mansaviour-school-portal-fajiweb-latest.zip` into the Node.js Application Manager directory. Install production dependencies with `pnpm install --prod`, configure MySQL and the variables listed in `.env.fajiweb.node.example`, apply the documented schema/migration SQL, set the Node startup entry to the application server, and configure the supplied cron-compatible commands. Keep the checkpoint version available for rollback before cutover.

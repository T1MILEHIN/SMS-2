# Sidebar Preferences and Accessibility

The expanded sidebar exposes a per-user Tooltip display timing setting with Instant, Short, Medium, and Long options. The selected delay is passed to the shared tooltip provider and persisted in browser storage under the authenticated user’s preference key. A No motion checkbox disables transitions and animations across the sidebar subtree for users who prefer a simpler experience.

Recently Visited entries include a direct pin or unpin action, so a user can promote a page without reopening its parent module. Pinned favorite rows display a visible grip icon and remain draggable. They also accept `Alt+Arrow Up` and `Alt+Arrow Down` when focused.

Keyboard movement updates an `aria-live="polite"` status region with a concise movement announcement. Movement is bounded at the first and last favorite, and the persisted favorite order remains user-scoped. These controls do not require database changes, background workers, or long-running services, which keeps the implementation suitable for shared hosting.

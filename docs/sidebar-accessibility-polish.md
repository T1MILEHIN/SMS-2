# Sidebar Accessibility Polish

Sidebar groups, modules, preserved sub-pages, favorites, and recent pages now use visible transition-based hover states to clarify the current interactive target. Existing sidebar tooltip props continue to provide descriptions in collapsed mode and on dense page entries; favorite and recent entries also retain page summaries as tooltip content.

The Recently Visited section includes a keyboard-reachable Clear action. Clearing removes the current user’s recent page identifiers from React state and persisted browser storage without affecting favorites, routes, or authorization.

Pinned favorite rows remain draggable. They can also be focused and reordered with `Alt+Arrow Up` and `Alt+Arrow Down`. The movement is bounded by the first and last pinned item and persists in the same user-scoped storage used for favorite ordering. Drag-and-drop is therefore an enhancement rather than the only ordering method.

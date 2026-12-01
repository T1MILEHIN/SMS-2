# Sidebar History and Favorites

The authenticated sidebar supports `Ctrl+K` on Windows/Linux and `Cmd+K` on macOS. The shortcut prevents the browser default action and focuses the accessible page-search input. The field includes a title hint describing both key combinations.

When a user opens an authorized preserved page, its page identifier is placed at the front of a user-scoped Recently Visited list. The list removes duplicates and is bounded to the eight most recent pages. It is displayed directly below Favorites and only contains pages still authorized for the current role.

Pinned pages remain in a user-scoped Favorites list. Favorite rows are draggable; dropping one row onto another moves it before the target and persists the order in local storage. The list remains bounded to 20 pages. Pin and unpin controls remain keyboard reachable, while drag-and-drop is an enhancement rather than the only way to manage favorites.

All three features are client-side and use the existing authorized page registry, so they require no background worker, additional database migration, or persistent server process. This keeps them suitable for Fajiweb shared hosting.

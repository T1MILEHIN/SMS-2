# Sidebar Personalization

The sidebar now persists each authenticated user’s group expansion and module expansion state in browser local storage. Keys are scoped by the current portal user identifier, so one user’s navigation preferences do not overwrite another user’s preferences on the same browser.

Users can pin authorized preserved pages with the star control. Pinned pages appear in a Favorites section near the top of the sidebar and can be opened directly. The list is bounded to the most recent 20 pins to keep the navigation fast and compact. Unpinning removes the page from the Favorites section without changing the underlying page or permissions.

The Search pages field matches authorized module labels, page titles, and page summaries. Search results automatically expose matching modules and pages, while the existing role-filtered page registry remains the source of truth. No server worker, extra database table, or heavy client dependency is required, which keeps this enhancement suitable for shared hosting.

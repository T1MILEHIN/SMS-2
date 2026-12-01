# Sidebar Grouped Sub-Pages

The authenticated sidebar now uses two navigation levels. The first level contains role-appropriate workspace groups such as Administration, Academic Operations, Finance, and School Operations. Each group can be expanded or collapsed independently. The second level contains the existing module workspaces, and each module expands to show its authorized preserved pages from the page registry.

Selecting a module still opens `/portal/<module>` for compatibility. Selecting a child page opens `/portal/<module>/pages/<page-id>`, which renders the existing functional page workspace without requiring the user to scroll through unrelated module panels. Existing role checks, page registry entries, route guards, and model/data contracts are unchanged.

The sidebar uses native buttons, visible active states, nested scroll containment for large page lists, tooltips in collapsed mode, and touch-safe spacing. The same role-filtered registry is used for navigation and route authorization, so unauthorized child pages are not exposed in the menu.

# React Page-Parity Audit

- Preserved legacy Django templates: **138**
- Supplemental React service pages: **37**
- Interactive page routes required: **173**
- Dynamic route pattern: `/portal/<module>/pages/<legacy-page-id>`
- Audit status: **PASSED**

All non-layout legacy pages have a registry entry, a dynamic React route, and an intended role’s reachable navigation module.

## Layout templates

- `app/base.html` is a shared layout represented by the React application shell rather than a standalone business page.
- `app/role-page.html` is a shared layout represented by the React application shell rather than a standalone business page.

# Academic Term Dropdowns

Academic term entry uses one shared controlled option set: **First Term**, **Second Term**, and **Third Term**. The options are defined in `client/src/lib/termOptions.ts` and reused by the Admin academic context and department-tuition forms.

The stored values remain unchanged, so existing academic, fee, timetable, and report-card records continue to use their current term names. The controlled selectors prevent spelling variations and make term filtering and reporting consistent across the portal.

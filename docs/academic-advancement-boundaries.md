# Academic Advancement Boundaries

The Admin Academic Structure panel now prevents accidental advancement at invalid points in the academic cycle.

| Active context | Advance to next term | Advance to next session |
|---|---|---|
| First Term | Enabled; moves to Second Term | Disabled |
| Second Term | Enabled; moves to Third Term | Disabled |
| Third Term | Disabled; use session advancement | Enabled when the year is in `YYYY/YYYY` format |

The controls use native disabled button states and explanatory tooltips/text. The server repeats the same checks, so a direct request cannot bypass the UI. Advancing changes only the active academic context and records an audit event; prior academic records remain unchanged.

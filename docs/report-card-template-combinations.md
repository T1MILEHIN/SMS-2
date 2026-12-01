# Report-Card Template Combinations

Administrators can create multiple report-card templates for a school. Each template may target one or more enabled school sections: Nursery, Primary, or College. A school may therefore use separate templates for each section, one template across several sections, or multiple active templates for the same section when its workflow requires alternatives.

Templates are stored as existing `ReportCardTemplate` portal records. Their section combination is retained in the record payload, and their status can be switched between active and inactive without deleting historical records. Only super administrators and administrators can create or change templates. The server checks that every selected section is enabled for the school before creation.

The interface is available in **Admin → Settings → Report-card templates**. Existing report-card records are not rewritten by template administration. Future report-card workflows can select an active template by the learner’s enabled section and the school’s own business rule.

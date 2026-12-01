# Searchable Subject Catalogue

The Admin academic workspace now provides a searchable catalogue containing more than 50 subjects. Subjects are grouped by **Creche, Kindergarten, Nursery, Primary, JSS, and SSS** levels. An administrator first selects the learner level, searches by keyword, and then selects the subject from the filtered list.

The level maps to the existing school sections as follows: Creche, Kindergarten, and Nursery use Nursery; Primary uses Primary; and JSS and SSS use College. Registration remains blocked when the mapped school section is disabled. Duplicate active subjects remain rejected by the school-scoped server procedure.

The catalogue is intentionally a lightweight local TypeScript data module, so it does not require a new dependency or a server-side search service. Existing subject records and model names are preserved.

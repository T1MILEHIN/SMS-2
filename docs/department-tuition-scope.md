# Department Tuition Scope

Department-specific tuition is available only for **SSS One, SSS Two, and SSS Three**. The Admin finance workspace exposes Science, Arts, and Commercial department choices together with these three senior-secondary class choices.

JSS1, JSS2, and JSS3 are deliberately excluded from department tuition. Their fees must remain class-level or school-level fee records. The server validates the class band for both the dedicated department-tuition procedure and generic finance record creation when a department field is supplied, so a client cannot bypass the rule by sending a junior-secondary class.

Each accepted tuition record retains the department, class, academic year, term, amount in kobo, and a `senior_secondary_department` scope marker. Accepted changes create an audit event. The implementation adds no replacement model names and uses the existing school-scoped portal record contract.

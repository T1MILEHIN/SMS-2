# Lesson Note Analyzer

The admin academic review workspace provides an explicit **Analyze** action for records using the existing `GeneratedLessonNote` model name. The action invokes the server-side `analyzeLessonNote` procedure and sends the submitted lesson-note content, subject, class, term, registered curriculum scheme entries, and the applicable lesson-note format to the built-in `gpt-5-mini` model.

The structured response now covers curriculum alignment, summary, strengths, gaps, recommendations, lesson structure, language and clarity, confidence, content correctness, internal-consistency and unsupported-content errors, verification notes, recommended corrections, and format compliance.

Format compliance uses `requiredSections` from the submitted note payload when a school-specific format has been configured. When that field is not present, the analyzer uses the documented standard school lesson-note format as a safe fallback and explicitly tells the reviewer which format source was used. It reports missing sections, incorrect order, incomplete fields, and other format errors instead of treating the note as compliant.

The admin response panel shows content status, format status, curriculum alignment, the summary, the format source, detected content errors, format errors, missing sections, order issues, corrections, and verification notes. A note can therefore be corrected, marked, returned, approved, and later published only after the reviewer has considered both its academic content and its required structure.

The analyzer does not silently invent curriculum evidence. If the lesson note or registered curriculum does not provide enough evidence for a conclusion, the model is instructed to return an insufficient-evidence state and explain what the reviewer must verify manually.

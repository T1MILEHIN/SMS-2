# Timetable Editing and Resources

The timetable workspace now supports lightweight drag-and-drop editing of saved lessons. An administrator can drag one saved lesson onto another lesson’s day and period target. The server revalidates the move in the school scope before updating the existing `TimetableEntry` record. Keyboard-accessible buttons remain available for the same saved lesson targets, and an error message explains why a move was blocked.

Timetable entries can carry an optional room and a comma-separated list of resources, such as a laboratory, projector, or microscope. Before a move is persisted, the server checks the target day and period for teacher, class, room, and resource collisions. Duplicate resources are rejected with a conflict response, protecting against double-booking.

The current class, teacher, and day filters drive both the print-ready view and CSV export. The implementation uses browser-native drag events, existing portal records, bounded queries, and no resident worker or heavy scheduling dependency, keeping it suitable for Fajiweb shared hosting. Browser print can be saved as PDF through the host browser’s standard print dialog.

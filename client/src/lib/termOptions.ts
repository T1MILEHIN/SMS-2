export const ACADEMIC_TERMS = ["First Term", "Second Term", "Third Term"] as const;
export type AcademicTerm = (typeof ACADEMIC_TERMS)[number];

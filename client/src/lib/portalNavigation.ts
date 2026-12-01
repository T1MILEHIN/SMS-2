import {
  Activity,
  BadgeDollarSign,
  BellRing,
  BookOpenCheck,
  BriefcaseBusiness,
  CalendarDays,
  ChartNoAxesCombined,
  ClipboardCheck,
  ClipboardList,
  GraduationCap,
  Landmark,
  HandCoins,
  LayoutDashboard,
  Mail,
  ShieldCheck,
  Sparkles,
  UsersRound,
  type LucideIcon,
} from "lucide-react";

export type PortalRole = "super_admin" | "admin" | "teacher" | "parent" | "student" | "staff";

export type NavigationItem = {
  id: string;
  label: string;
  description: string;
  icon: LucideIcon;
};

export type NavigationGroup = {
  label: string;
  items: NavigationItem[];
};

const items: Record<string, NavigationItem> = {
  dashboard: { id: "dashboard", label: "Overview", description: "Live school pulse and priority work", icon: LayoutDashboard },
  academics: { id: "academics", label: "Academic operations", description: "Classes, subjects, timetable, lesson notes and assessments", icon: GraduationCap },
  attendance: { id: "attendance", label: "Attendance", description: "Daily registers, absence follow-up and location-aware records", icon: ClipboardCheck },
  results: { id: "results", label: "Results & report cards", description: "Gradebook, published results, examiner checks and report-card controls", icon: BookOpenCheck },
  finance: { id: "finance", label: "Finance", description: "Fee plans, statements, payments, reconciliations and result-checker PINs", icon: Landmark },
  people: { id: "people", label: "People & roles", description: "Students, parents, staff, delegated access and permission profiles", icon: UsersRound },
  communication: { id: "communication", label: "Communication", description: "Messages, announcements, notifications and parent meetings", icon: Mail },
  operations: { id: "operations", label: "School operations", description: "Inventory, transport, documents, calendar and service health", icon: ClipboardList },
  intelligence: { id: "intelligence", label: "Learning intelligence", description: "Analytics, synaptic maps, support alerts and study recommendations", icon: Sparkles },
  approvals: { id: "approvals", label: "Approvals & review", description: "Sensitive actions, admissions, requests, compliance and audit trails", icon: ShieldCheck },
  hr: { id: "hr", label: "HR & payroll", description: "Staff profiles, leave, salary structures, payroll runs and compliance", icon: BriefcaseBusiness },
  calendar: { id: "calendar", label: "Calendar & timetable", description: "School events, meetings, RSVPs and daily schedule", icon: CalendarDays },
  engagement: { id: "engagement", label: "Family engagement", description: "Ward alerts, consent, services, support and parent participation", icon: BellRing },
  analytics: { id: "analytics", label: "My progress", description: "Personal goals, study plan, activity and performance trends", icon: ChartNoAxesCombined },
  payments: { id: "payments", label: "Payments & PINs", description: "Fee statement, receipt history and result-checker PIN purchase", icon: BadgeDollarSign },
  scholarships: { id: "scholarships", label: "Scholarships", description: "Student awards, sponsors, coverage and renewal dates", icon: HandCoins },
  work: { id: "work", label: "My workspace", description: "Materials, tasks, revision packs, learner portfolio and class tools", icon: Activity },
};

const pick = (...ids: string[]) => ids.map(id => items[id]);

export const navigationByRole: Record<PortalRole, NavigationGroup[]> = {
  super_admin: [
    { label: "School command", items: pick("dashboard", "people", "academics", "attendance", "results", "finance", "scholarships") },
    { label: "Operations", items: pick("operations", "work", "communication", "engagement", "calendar", "hr") },
    { label: "Assurance", items: pick("intelligence", "approvals", "analytics", "payments") },
  ],
  admin: [
    { label: "Administration", items: pick("dashboard", "people", "academics", "attendance", "results", "finance", "scholarships") },
    { label: "School operations", items: pick("operations", "work", "communication", "engagement", "calendar") },
    { label: "Learning & review", items: pick("intelligence", "analytics", "approvals", "hr", "payments") },
  ],
  teacher: [
    { label: "Teaching workspace", items: pick("dashboard", "work", "academics", "attendance", "calendar") },
    { label: "Assessment & learners", items: pick("results", "intelligence", "communication", "operations") },
    { label: "Planning & workload", items: pick("hr", "analytics") },
  ],
  parent: [
    { label: "My family", items: pick("dashboard", "people", "work", "academics", "engagement", "attendance", "results") },
    { label: "School services", items: pick("finance", "payments", "scholarships", "communication", "calendar", "operations") },
    { label: "Support & insight", items: pick("analytics", "intelligence", "approvals") },
  ],
  student: [
    { label: "Learning", items: pick("dashboard", "work", "academics", "attendance", "calendar") },
    { label: "Growth", items: pick("results", "analytics", "intelligence") },
    { label: "School services", items: pick("finance", "payments", "scholarships", "communication", "engagement") },
  ],
  staff: [
    { label: "School workspace", items: pick("dashboard", "operations", "academics", "attendance", "communication", "calendar") },
    { label: "My work", items: pick("work", "hr", "approvals") },
  ],
};

export function allModuleItems(role: PortalRole) {
  return navigationByRole[role].flatMap(group => group.items);
}

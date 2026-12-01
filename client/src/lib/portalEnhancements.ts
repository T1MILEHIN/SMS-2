export type AnnouncementCategory = "all" | "urgent" | "general" | "available";

export function announcementCategoryMatches(category: AnnouncementCategory, payload: unknown) {
  const value = typeof payload === "object" && payload ? payload as { category?: unknown; tags?: unknown } : {};
  const actual = String(value.category ?? (Array.isArray(value.tags) && value.tags.length ? value.tags[0] : "general")).toLowerCase();
  return category === "all" || actual === category || (category === "available" && actual === "open");
}

export function announcementEmptyState(search: string, category: AnnouncementCategory) {
  return search.trim() || category !== "all" ? "No announcements match the selected search or category." : "No new announcements right now.";
}

export function paginateRecords<T>(records: T[], page: number, pageSize: number) {
  const safeSize = Math.max(1, pageSize);
  const pageCount = Math.max(1, Math.ceil(records.length / safeSize));
  const safePage = Math.min(Math.max(1, page), pageCount);
  return { pageCount, page: safePage, records: records.slice((safePage - 1) * safeSize, safePage * safeSize) };
}

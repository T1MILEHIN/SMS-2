import { Button } from "@/components/ui/button";
import type { AnnouncementCategory } from "@/lib/portalEnhancements";

export function AnnouncementCategorySelect({
  value,
  onChange,
}: {
  value: AnnouncementCategory;
  onChange: (value: AnnouncementCategory) => void;
}) {
  return (
    <select
      value={value}
      onChange={event => onChange(event.target.value as AnnouncementCategory)}
      aria-label="Filter announcements by category"
      className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm"
    >
      <option value="all">All categories</option>
      <option value="urgent">Urgent</option>
      <option value="general">General</option>
      <option value="available">Available</option>
    </select>
  );
}

export function StudentPaginationControls({
  page,
  pageCount,
  onPageChange,
}: {
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 p-2">
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={page === 1}
        onClick={() => onPageChange(Math.max(1, page - 1))}
      >
        Previous
      </Button>
      <span className="text-xs font-semibold text-slate-600" aria-live="polite">
        Page {page} of {pageCount}
      </span>
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={page === pageCount}
        onClick={() => onPageChange(Math.min(pageCount, page + 1))}
      >
        Next
      </Button>
    </div>
  );
}

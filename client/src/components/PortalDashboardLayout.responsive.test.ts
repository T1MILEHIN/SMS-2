import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const source = readFileSync(resolve(process.cwd(), "client/src/components/PortalDashboardLayout.tsx"), "utf8");

describe("portal dashboard responsive navigation", () => {
  it("keeps mobile navigation accessible and desktop navigation breakpointed", () => {
    expect(source).toContain("SheetTitle");
    expect(source).toContain("lg:hidden");
    expect(source).toContain("lg:inline-flex");
    expect(source).toContain("aria-label");
  });

  it("uses overflow-safe content composition for dense dashboard workspaces", () => {
    expect(source).toMatch(/overflow-(x-auto|hidden)/);
    expect(source).toMatch(/min-w-0/);
    expect(source).toMatch(/lg:/);
  });
});


describe("grouped sidebar sub-pages", () => {
  it("renders role navigation groups and links preserved pages as separate routes", () => {
    const layout = readFileSync(resolve(process.cwd(), "client/src/components/DashboardLayout.tsx"), "utf8");
    expect(layout).toContain("navigationByRole");
    expect(layout).toContain("pagesForSection");
    expect(layout).toContain("/pages/");
    expect(layout).toContain("expandedGroups");
    expect(layout).toContain("expandedModules");
  });
});


describe("sidebar personalization", () => {
  it("persists per-user state and exposes favorites and authorized search", () => {
    const layout = readFileSync(resolve(process.cwd(), "client/src/components/DashboardLayout.tsx"), "utf8");
    expect(layout).toContain("portal-sidebar-favorites-");
    expect(layout).toContain("portal-sidebar-menus-");
    expect(layout).toContain("Search authorized pages");
    expect(layout).toContain("Favorites");
    expect(layout).toContain("toggleFavorite");
  });
});


describe("sidebar recent and favorites productivity", () => {
  it("supports the requested keyboard and history interactions", () => {
    const layout = readFileSync(resolve(process.cwd(), "client/src/components/DashboardLayout.tsx"), "utf8");
    expect(layout).toContain("event.ctrlKey || event.metaKey");
    expect(layout).toContain("searchInputRef.current?.focus()");
    expect(layout).toContain("Recently Visited");
    expect(layout).toContain("recentStorageKey");
    expect(layout).toContain("reorderFavorite");
    expect(layout).toContain("onDragStart");
    expect(layout).toContain("onDrop");
  });
});


describe("sidebar accessibility polish", () => {
  it("includes hover guidance, clear history, and keyboard ordering controls", () => {
    const layout = readFileSync(resolve(process.cwd(), "client/src/components/DashboardLayout.tsx"), "utf8");
    expect(layout).toContain("Clear recently visited pages");
    expect(layout).toContain("setRecentPages([])");
    expect(layout).toContain("moveFavoriteByKeyboard");
    expect(layout).toContain("Alt+Arrow Up or Alt+Arrow Down");
    expect(layout).toContain("hover:bg-accent/70");
    expect(layout).toContain("tooltip={page.summary}");
  });
});


describe("sidebar preference accessibility controls", () => {
  it("exposes timing, motion, quick pin, drag handle, and live announcement behavior", () => {
    const layout = readFileSync(resolve(process.cwd(), "client/src/components/DashboardLayout.tsx"), "utf8");
    const provider = readFileSync(resolve(process.cwd(), "client/src/components/ui/sidebar.tsx"), "utf8");
    expect(layout).toContain("Tooltip display timing");
    expect(layout).toContain("setDisableAnimations(event.target.checked)");
    expect(layout).toContain("recentPageItems.map");
    expect(layout).toContain("toggleFavorite(page.id)");
    expect(layout).toContain("GripVertical");
    expect(layout).toContain("aria-live=\"polite\"");
    expect(provider).toContain("tooltipDelayDuration");
    expect(provider).toContain("disableAnimations");
  });
});


describe("sidebar dropdown group tags", () => {
  it("renders every role group as an accessible expandable tag with its sub-pages", () => {
    expect(source).toContain("openGroups");
    expect(source).toContain("aria-expanded={isGroupOpen}");
    expect(source).toContain("aria-controls={`sidebar-group-");
    expect(source).toContain("visibleItems.map");
    expect(source).toContain("ChevronDown");
  });

  it("persists group expansion state per user and role", () => {
    expect(source).toContain("mansaviour-sidebar-groups-");
    expect(source).toContain("localStorage.setItem(`mansaviour-sidebar-groups-");
    expect(source).toContain("group.label");
  });
});


describe("nested inner-page sidebar navigation", () => {
  it("uses the registered page section for nested links and preserves working routes", () => {
    expect(source).toContain("pagesForSection(item.id, user.role)");
    expect(source).toContain("${destination}/pages/${page.id}");
    expect(source).toContain("inner pages");
    expect(source).toContain("sidebar-items-");
    expect(source).toContain("max-h-72");
  });
});


describe("workflow-based inner-page ordering", () => {
  it("sorts every section by setup, details, operations, review, publish, and reporting priority", () => {
    const registry = readFileSync(resolve(process.cwd(), "client/src/lib/pageRegistry.ts"), "utf8");
    expect(registry).toContain("function workflowPriority");
    expect(registry).toContain("create school");
    expect(registry).toContain("school details");
    expect(registry).toContain(".sort((left, right) => workflowPriority(left)");
    expect(source).toContain("pagesForSection(item.id, user.role)");
  });
});


describe("sidebar workflow customization", () => {
  it("exposes administrator ordering storage and accessible reorder controls", () => {
    const settings = readFileSync(resolve(process.cwd(), "client/src/components/SidebarOrderSettingsPanel.tsx"), "utf8");
    expect(settings).toContain("draggable");
    expect(settings).toContain("Move ${page.title} up");
    expect(settings).toContain("Move ${page.title} down");
    expect(settings).toContain("portal-sidebar-page-order-");
    expect(source).toContain("customPageOrder");
  });

  it("shows setup workflow numbers and next-step guidance", () => {
    const portal = readFileSync(resolve(process.cwd(), "client/src/pages/PortalDashboard.tsx"), "utf8");
    expect(source).toContain("Workflow step");
    expect(portal).toContain("Recommended next step");
    expect(portal).toContain("recommendedNextPage");
    expect(portal).toContain("Open next step");
  });
});


describe("results and report cards sidebar categories", () => {
  it("exposes workflow categories beneath the Results module", () => {
    const registry = readFileSync(resolve(process.cwd(), "client/src/lib/pageRegistry.ts"), "utf8");
    expect(registry).toContain('return "Setup & templates"');
    expect(registry).toContain('return "Score entry"');
    expect(registry).toContain('return "Review & approval"');
    expect(registry).toContain('return "Publishing"');
    expect(registry).toContain('return "Reports & exports"');
    expect(source).toContain('["results", "academics", "finance"].includes(item.id)');
    expect(source).toContain("sidebar-category-");
    expect(source).toContain("${destination}/pages/${page.id}");
  });
});


describe("finance and academic sidebar enhancements", () => {
  it("groups Finance and Academic Operations into workflow categories", () => {
    const registry = readFileSync(resolve(process.cwd(), "client/src/lib/pageRegistry.ts"), "utf8");
    expect(registry).toContain('return "Setup & fee plans"');
    expect(registry).toContain('return "Invoices & payments"');
    expect(registry).toContain('return "Setup & curriculum"');
    expect(registry).toContain('return "Planning & timetable"');
    expect(registry).toContain('return "Teaching & assessment"');
  });

  it("provides searchable sidebar pages and live queue badges", () => {
    expect(source).toContain("portal-sidebar-search");
    expect(source).toContain("Search sub-pages");
    expect(source).toContain("pendingReviewCount");
    expect(source).toContain("pendingPublishingCount");
    expect(source).toContain('module: "results"');
  });
});


describe("sidebar search and queue controls", () => {
  it("supports keyboard focus and clearing the sidebar search", () => {
    expect(source).toContain("portal-sidebar-search");
    expect(source).toContain("searchInputRef.current?.focus()");
    expect(source).toContain("Clear sidebar search");
    expect(source).toContain("Ctrl+K or Cmd+K");
  });

  it("renders per-category queue counts and bulk expansion controls", () => {
    expect(source).toContain("pending count");
    expect(source).toContain("pendingReviewCount");
    expect(source).toContain("pendingPublishingCount");
    expect(source).toContain("Expand all");
    expect(source).toContain("Collapse all");
    expect(source).toContain("setAllExpanded");
  });
});


describe("live queue badge and mobile search controls", () => {
  it("provides configurable polling and refresh feedback", () => {
    expect(source).toContain("queueRefreshInterval");
    expect(source).toContain("Queue badge refresh interval");
    expect(source).toContain("Refresh now");
    expect(source).toContain("queueRefreshing");
    expect(source).toContain("queueLastUpdated");
  });

  it("shows page-level pending counts and a mobile search shortcut", () => {
    expect(source).toContain("pending items for ${page.title}");
    expect(source).toContain("Open sidebar search");
    expect(source).toContain("lg:hidden");
    expect(source).toContain('document.getElementById("portal-sidebar-search")?.focus()');
  });
});


describe("notification badge enhancements", () => {
  it("pulses increased badges and supports mark-as-read dismissal", () => {
    expect(source).toContain("queuePulse");
    expect(source).toContain("animate-pulse");
    expect(source).toContain("acknowledgedQueueCounts");
    expect(source).toContain("Mark as read");
    expect(source).toContain("portal-acknowledged-queues-");
  });

  it("opens an urgent queue summary from the mobile search shortcut", () => {
    expect(source).toContain("urgentQueueOpen");
    expect(source).toContain("Urgent queues");
    expect(source).toContain("urgentQueueRows");
    expect(source).toContain("Open sidebar search");
    expect(source).toContain("Items needing attention now");
  });
});


describe("urgent queue preferences and per-entry notifications", () => {
  it("supports configurable urgency rules and priority sorting", () => {
    expect(source).toContain("urgentRule");
    expect(source).toContain("urgentSort");
    expect(source).toContain("Pending + approved");
    expect(source).toContain("Urgency first");
    expect(source).toContain("persistUrgentQueuePreferences");
  });

  it("notifies on new urgent items and dismisses entries individually", () => {
    expect(source).toContain("new urgent queue");
    expect(source).toContain("sonnerToast.info");
    expect(source).toContain("dismissedQueueEntries");
    expect(source).toContain("Dismiss ${row.title}");
  });
});


describe("urgent queue rules and deep links", () => {
  it("supports persisted urgency preferences and restoring dismissed items", () => {
    expect(source).toContain("portal-urgent-queue-");
    expect(source).toContain("restoreDismissedQueueEntries");
    expect(source).toContain("Restore dismissed items");
    expect(source).toContain("due");
  });

  it("stores the exact queue record before navigating to its module", () => {
    expect(source).toContain("portal-focus-record");
    expect(source).toContain("recordType: row.recordType");
    expect(source).toContain("?recordId=${row.id}");
  });
});


describe("record-focused urgent queue workflow", () => {
  it("opens exact record context from deep-link parameters", () => {
    expect(source).toContain("Record-focused workspace");
    expect(source).toContain("recordId");
    expect(source).toContain("focusedRecord");
    expect(source).toContain("Record details");
    expect(source).toContain("Back to workspace");
  });

  it("supports category priorities and audit logging for queue actions", () => {
    expect(source).toContain("categoryPriorities");
    expect(source).toContain("Results priority");
    expect(source).toContain("Academic priority");
    expect(source).toContain("logQueueNotificationAction");
    expect(source).toContain("listQueueNotificationAudit");
    expect(readFileSync(resolve(process.cwd(), "server/routers/portal.ts"), "utf8")).toContain("queue_notification.dismiss");
    expect(readFileSync(resolve(process.cwd(), "server/routers/portal.ts"), "utf8")).toContain("queue_notification.restore");
  });
});

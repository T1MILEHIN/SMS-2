import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { allModuleItems, navigationByRole } from "@/lib/portalNavigation";
import { pageCategory, pagesForSection } from "@/lib/pageRegistry";
import { buildSchoolPalette } from "@/lib/schoolPalette";
import { usePortalSession } from "@/contexts/PortalContext";
import { useTheme } from "@/contexts/ThemeContext";
import NotificationMarquee from "@/components/NotificationMarquee";
import { trpc } from "@/lib/trpc";
import { Bell, ChevronDown, ChevronRight, LogOut, Menu, PanelLeftClose, PanelLeftOpen, School2, Search, Settings, Sparkles, UserCircle } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation } from "wouter";
import { toast as sonnerToast } from "sonner";

function SidebarContent({ collapsed, onNavigate }: { collapsed: boolean; onNavigate?: () => void }) {
  const [location, navigate] = useLocation();
  const { user, school, token } = usePortalSession();
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({});
  const [openItems, setOpenItems] = useState<Record<string, boolean>>({});
  const [customPageOrder, setCustomPageOrder] = useState<string[]>([]);
  const [sidebarSearch, setSidebarSearch] = useState("");
  const [queueRefreshInterval, setQueueRefreshInterval] = useState(60000);
  const [acknowledgedQueueCounts, setAcknowledgedQueueCounts] = useState({ review: 0, publishing: 0 });
  const [queuePulse, setQueuePulse] = useState(false);
  const previousQueueCounts = useRef({ review: 0, publishing: 0 });
  const queueEnabled = Boolean(token && ["admin", "super_admin"].includes(user?.role ?? ""));
  const queueRecords = trpc.portal.listRecords.useQuery({ token: token ?? "", module: "results", limit: 100 }, { enabled: queueEnabled, refetchInterval: queueRefreshInterval });
  const academicQueueRecords = trpc.portal.listRecords.useQuery({ token: token ?? "", module: "academics", limit: 100 }, { enabled: queueEnabled, refetchInterval: queueRefreshInterval });
  const queueRows = [...(queueRecords.data ?? []), ...(academicQueueRecords.data ?? [])];
  const pendingReviewCount = queueRows.filter(row => row.status === "pending").length;
  const pendingPublishingCount = queueRows.filter(row => row.status === "approved").length;
  const queueLastUpdated = queueRecords.dataUpdatedAt > academicQueueRecords.dataUpdatedAt ? queueRecords.dataUpdatedAt : academicQueueRecords.dataUpdatedAt;
  const queueRefreshing = queueRecords.isFetching || academicQueueRecords.isFetching;
  const visibleReviewCount = pendingReviewCount > acknowledgedQueueCounts.review ? pendingReviewCount : 0;
  const visiblePublishingCount = pendingPublishingCount > acknowledgedQueueCounts.publishing ? pendingPublishingCount : 0;
  useEffect(() => { if (pendingReviewCount > previousQueueCounts.current.review || pendingPublishingCount > previousQueueCounts.current.publishing) { setQueuePulse(true); const timer = window.setTimeout(() => setQueuePulse(false), 1800); previousQueueCounts.current = { review: pendingReviewCount, publishing: pendingPublishingCount }; return () => window.clearTimeout(timer); } previousQueueCounts.current = { review: pendingReviewCount, publishing: pendingPublishingCount }; }, [pendingReviewCount, pendingPublishingCount]);
  useEffect(() => { if (!user) return; try { const stored = JSON.parse(localStorage.getItem(`portal-acknowledged-queues-${user.id}-${user.role}`) ?? "{}") as Partial<{ review: number; publishing: number }>; setAcknowledgedQueueCounts({ review: stored.review ?? 0, publishing: stored.publishing ?? 0 }); } catch { setAcknowledgedQueueCounts({ review: 0, publishing: 0 }); } }, [user?.id, user?.role]);
  const markQueuesRead = () => { if (!user) return; const next = { review: pendingReviewCount, publishing: pendingPublishingCount }; setAcknowledgedQueueCounts(next); localStorage.setItem(`portal-acknowledged-queues-${user.id}-${user.role}`, JSON.stringify(next)); };
  const normalizedSidebarSearch = sidebarSearch.trim().toLowerCase();
  const searchInputRef = useRef<HTMLInputElement>(null);
  useEffect(() => { const onShortcut = (event: KeyboardEvent) => { if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") { event.preventDefault(); searchInputRef.current?.focus(); } }; window.addEventListener("keydown", onShortcut); return () => window.removeEventListener("keydown", onShortcut); }, []);
  useEffect(() => { if (!user) return; try { const storedGroups = localStorage.getItem(`mansaviour-sidebar-groups-${user.id}-${user.role}`); const storedItems = localStorage.getItem(`mansaviour-sidebar-items-${user.id}-${user.role}`);       const storedOrder = localStorage.getItem(`portal-sidebar-page-order-${user.id}-${user.role}`); const storedRefresh = Number(localStorage.getItem(`portal-queue-refresh-${user.id}-${user.role}`) ?? 60000); if ([0, 30000, 60000, 120000, 300000].includes(storedRefresh)) setQueueRefreshInterval(storedRefresh); if (storedGroups) setOpenGroups(JSON.parse(storedGroups) as Record<string, boolean>); if (storedItems) setOpenItems(JSON.parse(storedItems) as Record<string, boolean>); if (storedOrder) setCustomPageOrder(JSON.parse(storedOrder) as string[]); } catch { setOpenGroups({}); setOpenItems({}); setCustomPageOrder([]); } }, [user?.id, user?.role]);
  const toggleGroup = (label: string) => { if (!user) return; setOpenGroups(current => { const next = { ...current, [label]: !current[label] }; try { localStorage.setItem(`mansaviour-sidebar-groups-${user.id}-${user.role}`, JSON.stringify(next)); } catch { /* storage may be unavailable */ } return next; }); };
  const toggleItem = (id: string) => { if (!user) return; setOpenItems(current => { const next = { ...current, [id]: !current[id] }; try { localStorage.setItem(`mansaviour-sidebar-items-${user.id}-${user.role}`, JSON.stringify(next)); } catch { /* storage may be unavailable */ } return next; }); };
  if (!user) return null;
  const groups = navigationByRole[user.role];
  const setAllExpanded = (expanded: boolean) => { const groupState = Object.fromEntries(groups.map(group => [group.label, expanded])); const itemIds = groups.flatMap(group => group.items.filter(item => item.id !== "dashboard").map(item => item.id)); const categoryIds = groups.flatMap(group => group.items.filter(item => ["results", "academics", "finance"].includes(item.id)).flatMap(item => pagesForSection(item.id, user.role).map(page => `${item.id}-${pageCategory(page)}`))); const itemState = Object.fromEntries([...itemIds, ...categoryIds].map(id => [id, expanded])); setOpenGroups(groupState); setOpenItems(itemState); try { localStorage.setItem(`mansaviour-sidebar-groups-${user.id}-${user.role}`, JSON.stringify(groupState)); localStorage.setItem(`mansaviour-sidebar-items-${user.id}-${user.role}`, JSON.stringify(itemState)); } catch { /* storage may be unavailable */ } };

  return (
    <div className="flex h-full w-full min-w-0 max-w-full flex-col overflow-hidden text-emerald-50" style={{ backgroundColor: school?.primaryColor ?? "var(--school-primary)" }}>
      <div className="flex h-[5.35rem] items-center gap-3 border-b border-white/10 px-4">
        <div className="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-2xl font-black text-[var(--school-primary)] shadow-[0_8px_22px_rgba(230,180,81,.25)]" style={{ backgroundColor: school?.accentColor ?? "var(--school-accent)" }}>
          {school?.logoUrl ? <img src={school.logoUrl} alt={`${school.name} logo`} className="h-full w-full object-cover" /> : school?.name?.slice(0, 1).toUpperCase() ?? <School2 className="h-5 w-5" />}
        </div>
        {!collapsed && (
          <div className="min-w-0">
            <p className="truncate text-[10px] font-bold uppercase tracking-[0.18em] text-amber-100/75">School portal</p>
            <p className="truncate text-[15px] font-extrabold tracking-tight text-white">{school?.name ?? "Mansaviour"}</p>
          </div>
        )}
      </div>
      <ScrollArea className="min-h-0 min-w-0 w-full max-w-full flex-1 overflow-hidden py-4">
        {!collapsed && (
          <div className="min-w-0 max-w-full space-y-3 px-3 pb-4">
            <label htmlFor="portal-sidebar-search" className="sr-only">Search sidebar pages</label>
            <div className="flex min-w-0 max-w-full items-center gap-2 rounded-xl border border-white/15 bg-black/15 px-3 transition focus-within:border-amber-200/60 focus-within:ring-2 focus-within:ring-amber-200/20">
              <Search className="h-4 w-4 shrink-0 text-emerald-100/60" />
              <input
                ref={searchInputRef}
                id="portal-sidebar-search"
                value={sidebarSearch}
                onChange={event => setSidebarSearch(event.target.value)}
                placeholder="Search navigation…"
                title="Search pages (Ctrl+K or Cmd+K)"
                className="h-10 min-w-0 flex-1 bg-transparent text-sm text-white outline-none placeholder:text-emerald-100/50"
              />
              {sidebarSearch && (
                <button
                  type="button"
                  onClick={() => { setSidebarSearch(""); searchInputRef.current?.focus(); }}
                  aria-label="Clear sidebar search"
                  className="rounded-md px-1.5 py-1 text-sm text-emerald-100/70 hover:bg-white/10 hover:text-white"
                >×</button>
              )}
              <kbd className="hidden rounded border border-white/15 px-1.5 py-0.5 text-[9px] text-emerald-100/50 xl:inline">Ctrl/⌘ K</kbd>
            </div>

            <details className="group min-w-0 max-w-full rounded-xl border border-white/10 bg-black/10">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-emerald-100/75 hover:bg-white/5 [&::-webkit-details-marker]:hidden">
                Navigation options
                <ChevronDown className="h-3.5 w-3.5 transition-transform group-open:rotate-180" />
              </summary>
              <div className="min-w-0 space-y-3 overflow-hidden border-t border-white/10 px-3 py-3">
                {queueEnabled && (
                  <>
                    <label className="flex min-w-0 flex-wrap items-center justify-between gap-2 text-[11px] text-emerald-100/70">
                      Queue refresh
                      <select
                        aria-label="Queue badge refresh interval"
                        value={queueRefreshInterval}
                        onChange={event => {
                          const value = Number(event.target.value);
                          setQueueRefreshInterval(value);
                          localStorage.setItem(`portal-queue-refresh-${user.id}-${user.role}`, String(value));
                        }}
                        className="max-w-full rounded-md border border-white/15 bg-[#0b5147] px-2 py-1.5 text-[11px] text-white"
                      >
                        <option value={30000}>30 seconds</option>
                        <option value={60000}>1 minute</option>
                        <option value={120000}>2 minutes</option>
                        <option value={300000}>5 minutes</option>
                        <option value={0}>Manual</option>
                      </select>
                    </label>
                    <div className="flex min-w-0 flex-wrap items-center justify-between gap-2 text-[10px] text-emerald-100/55" role="status" aria-live="polite">
                      <span className="min-w-0">{queueRefreshing ? "Refreshing…" : queueLastUpdated ? `Updated ${new Date(queueLastUpdated).toLocaleTimeString()}` : "Queue not loaded"}</span>
                      <div className="flex min-w-0 flex-wrap gap-2">
                        <button type="button" onClick={markQueuesRead} className="font-semibold hover:text-white">Mark read</button>
                        <button type="button" onClick={() => { void queueRecords.refetch(); void academicQueueRecords.refetch(); }} className="font-semibold text-amber-200 hover:text-white">Refresh</button>
                      </div>
                    </div>
                  </>
                )}
                <div className="grid min-w-0 grid-cols-2 gap-2">
                  <button type="button" onClick={() => setAllExpanded(true)} className="min-w-0 whitespace-normal rounded-lg border border-white/15 px-2 py-2 text-[10px] font-bold text-emerald-100/75 transition hover:bg-white/10 hover:text-white">Expand all</button>
                  <button type="button" onClick={() => setAllExpanded(false)} className="min-w-0 whitespace-normal rounded-lg border border-white/15 px-2 py-2 text-[10px] font-bold text-emerald-100/75 transition hover:bg-white/10 hover:text-white">Collapse all</button>
                </div>
              </div>
            </details>
          </div>
        )}
        <nav className="min-w-0 max-w-full space-y-5 overflow-hidden px-3" aria-label="Portal navigation">
          {groups.map(group => {
            const isGroupOpen = collapsed || normalizedSidebarSearch.length > 0 || (openGroups[group.label] ?? true);
            const visibleItems = group.items.filter(item => { const itemPages = item.id === "dashboard" ? [] : pagesForSection(item.id, user.role); return !normalizedSidebarSearch || item.label.toLowerCase().includes(normalizedSidebarSearch) || item.description.toLowerCase().includes(normalizedSidebarSearch) || itemPages.some(page => page.title.toLowerCase().includes(normalizedSidebarSearch) || page.summary.toLowerCase().includes(normalizedSidebarSearch)); });
            if (!visibleItems.length) return null;
            return <div key={group.label}>
              {!collapsed && (
                <button
                  type="button"
                  onClick={() => toggleGroup(group.label)}
                  aria-expanded={isGroupOpen}
                  aria-controls={`sidebar-group-${group.label.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}`}
                  className="mb-2 flex w-full min-w-0 items-center gap-2 rounded-lg px-2 py-2 text-left text-[10px] font-bold uppercase tracking-[0.16em] text-emerald-100/55 transition hover:text-emerald-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
                >
                  <span className="min-w-0 flex-1 break-words leading-4">{group.label}</span>
                  <ChevronDown className={`h-3.5 w-3.5 shrink-0 transition-transform ${isGroupOpen ? "rotate-0" : "-rotate-90"}`} aria-hidden="true" />
                </button>
              )}
              <div id={`sidebar-group-${group.label.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}`} className={`space-y-1 ${isGroupOpen ? "" : "hidden"}`}>
                {visibleItems.map(item => {
                  const destination = item.id === "dashboard" ? "/portal" : `/portal/${item.id}`;
                  const allChildPages = (item.id === "dashboard" ? [] : pagesForSection(item.id, user.role)).slice().sort((left, right) => {
                    const leftIndex = customPageOrder.indexOf(left.id);
                    const rightIndex = customPageOrder.indexOf(right.id);
                    return (leftIndex < 0 ? Number.MAX_SAFE_INTEGER : leftIndex) - (rightIndex < 0 ? Number.MAX_SAFE_INTEGER : rightIndex) || left.order - right.order;
                  });
                  const childPages = allChildPages.filter(page =>
                    !normalizedSidebarSearch ||
                    page.title.toLowerCase().includes(normalizedSidebarSearch) ||
                    page.summary.toLowerCase().includes(normalizedSidebarSearch)
                  );
                  const isActive = item.id === "dashboard" ? location === "/portal" : location === destination || location.startsWith(`${destination}/`);
                  const setupPages = allChildPages.filter(page => /create|add|register|setup|configure|generate|school details/i.test(page.title));
                  const isItemOpen = !collapsed && (normalizedSidebarSearch.length > 0 || (openItems[item.id] ?? isActive));
                  const itemId = `sidebar-item-${item.id}`;
                  const pagePendingCount = (page: { recordType: string; title: string }) => queueRows.filter(row => (row.recordType === page.recordType || row.title.toLowerCase().includes(page.title.toLowerCase().split(" ")[0])) && (row.status === "pending" || row.status === "approved")).length;
                  const childGroups = ["results", "academics", "finance"].includes(item.id) ? Object.entries(childPages.reduce<Record<string, typeof childPages>>((groups, page) => { const category = pageCategory(page); (groups[category] ??= []).push(page); return groups; }, {})) : [];
                  return <div key={item.id}>
                    <div className="flex w-full min-w-0 max-w-full items-center gap-1">
                      <Tooltip delayDuration={150}>
                        <TooltipTrigger asChild>
                          <button onClick={() => { navigate(destination); onNavigate?.(); }} aria-current={isActive && !location.includes("/pages/") ? "page" : undefined} className={`group flex w-full min-w-0 flex-1 items-center gap-3 overflow-hidden rounded-xl px-3 py-2.5 text-left text-sm font-semibold transition duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 ${isActive && !location.includes("/pages/") ? "bg-white/15 text-white shadow-[inset_3px_0_0_var(--school-accent)]" : "text-emerald-50/74 hover:bg-white/10 hover:text-white"}`}>
                            <item.icon className="h-4 w-4 shrink-0 transition-transform duration-150 group-hover:scale-110" style={{ color: isActive ? "#fff" : school?.accentColor ?? "var(--school-accent)" }} />
                            {!collapsed && <span className="flex min-w-0 flex-1 items-center gap-2 truncate"><span className="truncate">{item.label}</span>{item.id === "results" && visibleReviewCount > 0 && <span className={`rounded-full bg-amber-300 px-1.5 py-0.5 text-[9px] font-black text-emerald-950 ${queuePulse ? "animate-pulse" : ""}`} aria-label={`${visibleReviewCount} pending review items`}>{visibleReviewCount}</span>}{item.id === "academics" && visiblePublishingCount > 0 && <span className={`rounded-full bg-sky-200 px-1.5 py-0.5 text-[9px] font-black text-sky-950 ${queuePulse ? "animate-pulse" : ""}`} aria-label={`${visiblePublishingCount} pending publishing items`}>{visiblePublishingCount}</span>}</span>}
                          </button>
                        </TooltipTrigger>
                        {collapsed && <TooltipContent side="right">{item.label}</TooltipContent>}
                      </Tooltip>
                      {!collapsed && childPages.length > 0 && <button type="button" onClick={() => toggleItem(item.id)} aria-expanded={isItemOpen} aria-controls={itemId} aria-label={`${isItemOpen ? "Collapse" : "Expand"} ${item.label} inner pages`} className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-emerald-100/70 hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300">{isItemOpen ? <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" /> : <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />}</button>}
                    </div>
                    {childPages.length > 0 && isItemOpen && <div id={itemId} className="ml-4 w-[calc(100%_-_1rem)] min-w-0 max-w-[calc(100%_-_1rem)] max-h-72 space-y-2 overflow-x-hidden overflow-y-auto border-l border-white/15 pl-2">
                      {childPages.map(page => {
                        const childDestination = `${destination}/pages/${page.id}`;
                        const childActive = location === childDestination;
                        const setupStep = setupPages.findIndex(setupPage => setupPage.id === page.id) + 1;
                        const pendingCount = pagePendingCount(page);
                        return <button type="button" key={page.id} onClick={() => { navigate(childDestination); onNavigate?.(); }} aria-current={childActive ? "page" : undefined} title={page.summary} className={`flex w-full min-w-0 items-center gap-1 overflow-hidden rounded-lg px-2 py-2 text-left text-xs font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 ${childActive ? "bg-white/15 text-white" : "text-emerald-50/70 hover:bg-white/10 hover:text-white"}`}>
                          {setupStep > 0 && <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-amber-300 text-[10px] font-black text-emerald-950" aria-label={`Workflow step ${setupStep}`}>{setupStep}</span>}
                          <span className="min-w-0 flex-1 truncate">{page.title}</span>
                          {pendingCount > 0 && <span className="shrink-0 rounded-full bg-amber-300 px-1.5 py-0.5 text-[9px] font-black text-emerald-950" aria-label={`${pendingCount} pending items for ${page.title}`}>{pendingCount}</span>}
                        </button>;
                      })}
                    </div>}
                  </div>;
                })}
              </div>
            </div>;
          })}
        </nav>
      </ScrollArea>
      <div className="border-t border-emerald-900/70 p-3">
        <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-black/10 p-2.5">
          <Avatar className="h-9 w-9 border border-emerald-700">
            <AvatarFallback className="bg-emerald-800 text-xs font-bold text-amber-100">{user.name.slice(0, 2).toUpperCase()}</AvatarFallback>
          </Avatar>
          {!collapsed && <div className="min-w-0"><p className="truncate text-sm font-bold">{user.name}</p><p className="mt-0.5 truncate text-[10px] font-bold uppercase tracking-[0.14em] text-emerald-100/60">{user.role.replace("_", " ")}</p></div>}
        </div>
      </div>
    </div>
  );
}

export default function PortalDashboardLayout({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const { user, school, token, clearSession } = usePortalSession();
  const { theme, toggleTheme } = useTheme();
  const [location, navigate] = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [urgentQueueOpen, setUrgentQueueOpen] = useState(false);
  const [urgentRule, setUrgentRule] = useState<"pending_only" | "pending_and_approved">("pending_only");
  const [urgencyThresholds, setUrgencyThresholds] = useState({ results: 0, academics: 3 });
  const [categoryPriorities, setCategoryPriorities] = useState({ results: 2, academics: 1 });
  const [urgentSort, setUrgentSort] = useState<"urgent_first" | "newest_first">("urgent_first");
  const [dismissedQueueEntries, setDismissedQueueEntries] = useState<Record<string, boolean>>({});
  const previousUrgentIds = useRef<string[]>([]);
  const queueToastInitialized = useRef(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchKind, setSearchKind] = useState<"all" | "tasks" | "students" | "staff">("all");
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [savedFilters, setSavedFilters] = useState<Array<{ name: string; query: string; kind: "all" | "tasks" | "students" | "staff" }>>([]);
  const [showRoleChooser, setShowRoleChooser] = useState(false);
  const focusParams = useMemo(() => { const params = new URLSearchParams(window.location.search); const recordId = Number(params.get("recordId") ?? 0); const module = params.get("module") ?? location.split("?")[0].split("/")[2] ?? "results"; return { recordId: Number.isInteger(recordId) && recordId > 0 ? recordId : null, module }; }, [location]);
  const focusedRecords = trpc.portal.listRecords.useQuery({ token: token ?? "", module: focusParams.module, limit: 100 }, { enabled: Boolean(token && focusParams.recordId) });
  const focusedRecord = useMemo(() => (focusedRecords.data ?? []).find(record => record.id === focusParams.recordId) ?? null, [focusedRecords.data, focusParams.recordId]);
  const queueAuditHistory = trpc.portal.listQueueNotificationAudit.useQuery({ token: token ?? "", limit: 8 }, { enabled: Boolean(token && ["admin", "super_admin"].includes(user?.role ?? "")) });
  const searchRef = useRef<HTMLInputElement>(null);
  useEffect(() => { if (!user) return; try { setRecentSearches(JSON.parse(localStorage.getItem(`mansaviour-recent-searches-${user.id}`) ?? "[]") as string[]); setSavedFilters(JSON.parse(localStorage.getItem(`mansaviour-saved-filters-${user.id}-${user.role}`) ?? "[]") as Array<{ name: string; query: string; kind: "all" | "tasks" | "students" | "staff" }>); } catch { setRecentSearches([]); setSavedFilters([]); } }, [user?.id, user?.role]);
  useEffect(() => { const handler = (event: KeyboardEvent) => { if (event.key === "/" && !["INPUT", "TEXTAREA", "SELECT"].includes((event.target as HTMLElement)?.tagName ?? "")) { event.preventDefault(); searchRef.current?.focus(); setSearchOpen(true); } }; window.addEventListener("keydown", handler); return () => window.removeEventListener("keydown", handler); }, []);
  const rememberSearch = (value: string) => { const clean = value.trim(); if (!clean) return; const next = [clean, ...recentSearches.filter(item => item.toLowerCase() !== clean.toLowerCase())].slice(0, 6); setRecentSearches(next); if (user) localStorage.setItem(`mansaviour-recent-searches-${user.id}`, JSON.stringify(next)); };
  const saveCurrentFilter = () => { const query = searchQuery.trim(); if (!user || !query) return; const name = window.prompt("Name this saved search", `${searchKind} · ${query}`)?.trim(); if (!name) return; const next = [{ name, query, kind: searchKind }, ...savedFilters.filter(item => item.name.toLowerCase() !== name.toLowerCase())].slice(0, 8); setSavedFilters(next); localStorage.setItem(`mansaviour-saved-filters-${user.id}-${user.role}`, JSON.stringify(next)); };
  const deleteSavedFilter = (name: string) => { if (!user) return; const next = savedFilters.filter(item => item.name !== name); setSavedFilters(next); localStorage.setItem(`mansaviour-saved-filters-${user.id}-${user.role}`, JSON.stringify(next)); };
  const searchInput = useMemo(() => ({ token: token ?? "", query: searchQuery.trim(), kind: searchKind, limit: 12 }), [token, searchQuery, searchKind]);
  const globalSearch = trpc.portal.globalSearch.useQuery(searchInput, { enabled: Boolean(token && searchInput.query.length >= 2) });
  const mobileQueueEnabled = Boolean(token && ["admin", "super_admin"].includes(user?.role ?? ""));
  const mobileResultsQueue = trpc.portal.listRecords.useQuery({ token: token ?? "", module: "results", limit: 20 }, { enabled: mobileQueueEnabled, refetchInterval: 60000 });
  const mobileAcademicsQueue = trpc.portal.listRecords.useQuery({ token: token ?? "", module: "academics", limit: 20 }, { enabled: mobileQueueEnabled, refetchInterval: 60000 });
  const allMobileQueueRows = useMemo(() => [...(mobileResultsQueue.data ?? []), ...(mobileAcademicsQueue.data ?? [])], [mobileResultsQueue.data, mobileAcademicsQueue.data]);
  const urgentQueueRows = useMemo(() => allMobileQueueRows.filter(row => { const statusMatches = urgentRule === "pending_only" ? row.status === "pending" : row.status === "pending" || row.status === "approved"; if (!statusMatches) return false; const module = row.module === "academics" ? "academics" : "results"; const dueAt = (row as typeof row & { dueAt?: unknown }).dueAt; if (!dueAt) return true; const daysUntilDue = (new Date(String(dueAt)).getTime() - Date.now()) / 86400000; return daysUntilDue <= urgencyThresholds[module]; }).filter(row => !dismissedQueueEntries[String(row.id)]).sort((left, right) => urgentSort === "urgent_first" ? (categoryPriorities[right.module === "academics" ? "academics" : "results"] - categoryPriorities[left.module === "academics" ? "academics" : "results"]) || Number(right.status === "pending") - Number(left.status === "pending") || String(left.title).localeCompare(String(right.title)) : String(right.id).localeCompare(String(left.id))).slice(0, 5), [allMobileQueueRows, dismissedQueueEntries, urgentRule, urgentSort, urgencyThresholds, categoryPriorities]);
  useEffect(() => { if (!user) return; try { const stored = JSON.parse(localStorage.getItem(`portal-urgent-queue-${user.id}-${user.role}`) ?? "{}") as Partial<{ rule: typeof urgentRule; sort: typeof urgentSort; thresholds: typeof urgencyThresholds; priorities: typeof categoryPriorities; dismissed: Record<string, boolean> }>; if (stored.rule) setUrgentRule(stored.rule); if (stored.sort) setUrgentSort(stored.sort); if (stored.thresholds) setUrgencyThresholds({ results: stored.thresholds.results ?? 0, academics: stored.thresholds.academics ?? 3 }); if (stored.priorities) setCategoryPriorities({ results: stored.priorities.results ?? 2, academics: stored.priorities.academics ?? 1 }); if (stored.dismissed) setDismissedQueueEntries(stored.dismissed); } catch { /* storage may be unavailable */ } }, [user?.id, user?.role]);
  useEffect(() => { const ids = urgentQueueRows.map(row => String(row.id)); if (!queueToastInitialized.current) { previousUrgentIds.current = ids; queueToastInitialized.current = true; return; } const newCount = ids.filter(id => !previousUrgentIds.current.includes(id)).length; if (newCount > 0) sonnerToast.info(`${newCount} new urgent queue ${newCount === 1 ? "item" : "items"}`, { description: "Open the mobile queue summary to review it." }); previousUrgentIds.current = ids; }, [urgentQueueRows]);
  const persistUrgentQueuePreferences = (next: { rule: typeof urgentRule; sort: typeof urgentSort; thresholds: typeof urgencyThresholds; priorities: typeof categoryPriorities; dismissed: Record<string, boolean> }) => { if (!user) return; localStorage.setItem(`portal-urgent-queue-${user.id}-${user.role}`, JSON.stringify(next)); };
  const restoreDismissedQueueEntries = () => { setDismissedQueueEntries({}); persistUrgentQueuePreferences({ rule: urgentRule, sort: urgentSort, thresholds: urgencyThresholds, priorities: categoryPriorities, dismissed: {} }); queueAudit.mutate({ token: token ?? "", action: "restore", module: "results", recordType: "portalRecord" }); };
  const workspaceRoles = trpc.portal.availableWorkspaceRoles.useQuery({ token: token ?? "" }, { enabled: Boolean(token) });
  useEffect(() => { if (!token || workspaceRoles.isLoading || workspaceRoles.isError || !workspaceRoles.data) return; try { const chooserKey = `mansaviour-role-chooser-${token}`; setShowRoleChooser(workspaceRoles.data.authorizedRoles.length > 1 && sessionStorage.getItem(chooserKey) !== "complete"); } catch { setShowRoleChooser(workspaceRoles.data.authorizedRoles.length > 1); } }, [token, workspaceRoles.data, workspaceRoles.isError, workspaceRoles.isLoading]);
  const utils = trpc.useUtils();
  const queueAudit = trpc.portal.logQueueNotificationAction.useMutation({ onSuccess: () => { void utils.portal.listQueueNotificationAudit.invalidate({ token: token ?? "", limit: 8 }); } });
  const switchWorkspace = trpc.portal.switchWorkspaceRole.useMutation({ onSuccess: result => { localStorage.setItem(`mansaviour-active-workspace-${user?.id}`, result.activeRole); if (token) try { sessionStorage.setItem(`mansaviour-role-chooser-${token}`, "complete"); } catch { /* session storage may be unavailable */ } setShowRoleChooser(false); void utils.portal.me.invalidate({ token: token ?? undefined }); navigate("/portal"); } });

  if (!user) return null;
  const palette = buildSchoolPalette((school?.brandScheme as Parameters<typeof buildSchoolPalette>[0]) ?? "monochromatic", school?.primaryColor ?? undefined, school?.accentColor ?? undefined);
  return (
    <div className={`brand-shell min-h-screen bg-[var(--school-surface)] text-[var(--school-text)] brand-${school?.brandScheme ?? "monochromatic"}`} style={{ "--school-primary": palette.primary, "--school-accent": palette.accent, "--school-surface": palette.surface, "--school-surface-muted": palette.surfaceMuted, "--school-text": palette.text, "--school-text-muted": palette.textMuted, "--school-success": palette.success, "--school-warning": palette.warning, "--school-danger": palette.danger, "--school-chart-1": palette.chart[0], "--school-chart-2": palette.chart[1], "--school-chart-3": palette.chart[2], "--school-chart-4": palette.chart[3], "--school-chart-5": palette.chart[4] } as React.CSSProperties}>
      <aside className={`fixed inset-y-0 left-0 z-40 hidden h-screen min-h-0 overflow-hidden transition-[width] duration-200 lg:block ${collapsed ? "w-[76px]" : "w-[340px]"}`}>
        <SidebarContent collapsed={collapsed} />
      </aside>
      <div className={`min-h-screen min-w-0 w-full transition-[margin] duration-200 ${collapsed ? "lg:ml-[76px] lg:w-[calc(100%-76px)]" : "lg:ml-[340px] lg:w-[calc(100%-340px)]"}`}>
        <header className="brand-header sticky top-0 z-30 flex h-20 items-center justify-between border-b border-emerald-950/8 bg-white/90 px-4 backdrop-blur lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <Button variant="ghost" size="icon" className="hidden rounded-xl text-[var(--school-primary)] lg:inline-flex" onClick={() => setCollapsed(value => !value)} aria-label="Toggle navigation">
              {collapsed ? <PanelLeftOpen className="h-5 w-5" /> : <PanelLeftClose className="h-5 w-5" />}
            </Button>
            <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
              <SheetTrigger asChild><Button variant="ghost" size="icon" className="rounded-xl text-[var(--school-primary)] lg:hidden" aria-label="Open navigation"><Menu className="h-5 w-5" /></Button></SheetTrigger>
              <SheetContent side="left" className="w-[min(340px,90vw)] overflow-hidden border-0 p-0"><SheetTitle className="sr-only">School portal navigation</SheetTitle><SheetDescription className="sr-only">Use these links to open the available school portal workspaces.</SheetDescription><SidebarContent collapsed={false} onNavigate={() => setDrawerOpen(false)} /></SheetContent>
            </Sheet>
            <div className="min-w-0"><p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--school-primary)]/65">{user.role.replace("_", " ")} workspace</p><h1 className="truncate text-lg font-extrabold tracking-tight text-[var(--school-primary)]">{school?.name ?? "School portal"}</h1></div>
          </div>
          <div className="flex items-center gap-2">
            <div className="relative hidden min-w-0 md:block"><div className="flex h-10 w-[min(34vw,360px)] items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 shadow-sm"><Search className="h-4 w-4 shrink-0 text-slate-400" /><input ref={searchRef} value={searchQuery} onFocus={() => setSearchOpen(true)} onChange={event => { setSearchQuery(event.target.value); setSearchOpen(true); }} onKeyDown={event => { if (event.key === "Escape") setSearchOpen(false); if (event.key === "Enter") rememberSearch(searchQuery); }} className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-slate-400" placeholder="Search tasks, students, staff…" aria-label="Search tasks, students, or staff" /><select value={searchKind} onChange={event => setSearchKind(event.target.value as typeof searchKind)} className="max-w-24 bg-transparent text-[11px] font-bold text-slate-500 outline-none" aria-label="Search category"><option value="all">All</option><option value="tasks">Tasks</option><option value="students">Students</option><option value="staff">Staff</option></select></div>{searchOpen && <div className="absolute right-0 top-12 z-50 w-[min(80vw,420px)] rounded-2xl border border-slate-100 bg-white p-2 shadow-xl">{savedFilters.length > 0 && <div className="border-b border-slate-100 p-2"><div className="flex items-center justify-between"><p className="text-[10px] font-black uppercase tracking-wide text-slate-400">Saved for {user.role.replace("_", " ")}</p><button type="button" className="text-[10px] font-bold text-[var(--school-primary)]" onClick={saveCurrentFilter} disabled={searchQuery.trim().length < 2}>Save current</button></div><div className="mt-1 space-y-1">{savedFilters.map(filter => <div key={filter.name} className="flex items-center gap-1"><button type="button" onClick={() => { setSearchQuery(filter.query); setSearchKind(filter.kind); }} className="min-w-0 flex-1 truncate rounded-lg px-2 py-1.5 text-left text-sm text-slate-600 hover:bg-emerald-50">{filter.name}</button><button type="button" onClick={() => deleteSavedFilter(filter.name)} className="px-1 text-xs text-slate-400 hover:text-red-600" aria-label={`Delete saved filter ${filter.name}`}>×</button></div>)}</div></div>}{savedFilters.length === 0 && searchQuery.trim().length >= 2 && <button type="button" onClick={saveCurrentFilter} className="mb-1 w-full rounded-lg bg-emerald-50 px-3 py-2 text-left text-xs font-bold text-[var(--school-primary)]">Save this search filter</button>}{searchQuery.trim().length < 2 && recentSearches.length ? <div className="p-2"><p className="px-2 py-1 text-[10px] font-black uppercase tracking-wide text-slate-400">Recent searches</p>{recentSearches.map(item => <button key={item} type="button" onClick={() => { setSearchQuery(item); setSearchKind("all"); }} className="block w-full rounded-lg px-2 py-2 text-left text-sm text-slate-600 hover:bg-emerald-50">{item}</button>)}</div> : searchQuery.trim().length < 2 ? <p className="p-3 text-sm text-slate-500">Type at least 2 characters to search.</p> : globalSearch.isLoading ? <div className="space-y-2 p-3"><div className="h-3 animate-pulse rounded bg-slate-100" /><div className="h-3 w-3/4 animate-pulse rounded bg-slate-100" /></div> : globalSearch.data?.results.length ? <div className="space-y-1">{globalSearch.data.results.map(result => <button key={result.id} type="button" onClick={() => { navigate(result.destination); setSearchOpen(false); }} className="flex w-full items-start justify-between gap-3 rounded-xl p-3 text-left transition hover:bg-emerald-50"><span className="min-w-0"><span className="block truncate text-sm font-bold text-slate-800">{result.title}</span><span className="text-xs text-slate-500">{result.recordType} · {result.module}</span></span><span className="shrink-0 text-[10px] font-black uppercase text-[var(--school-primary)]">{result.status}</span></button>)}</div> : <p className="p-3 text-sm text-slate-500">No matching records in your permitted school view.</p>}</div>}</div>
            <Button variant="ghost" size="icon" className="rounded-xl text-[var(--school-primary)] md:hidden" aria-label="Open global search" onClick={() => setSearchOpen(value => !value)}><Search className="h-5 w-5" /></Button>{searchOpen && <div className="fixed inset-x-4 top-24 z-50 rounded-2xl border border-slate-100 bg-white p-3 shadow-2xl md:hidden"><div className="flex items-center gap-2 rounded-xl border border-slate-200 px-3"><Search className="h-4 w-4 text-slate-400" /><input ref={searchRef} autoFocus value={searchQuery} onChange={event => setSearchQuery(event.target.value)} className="h-11 min-w-0 flex-1 bg-transparent text-sm outline-none" placeholder="Search tasks, students, staff…" aria-label="Search tasks, students, or staff" /></div><div className="mt-2 flex gap-2">{(["all", "tasks", "students", "staff"] as const).map(kind => <button key={kind} type="button" onClick={() => setSearchKind(kind)} className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${searchKind === kind ? "bg-[var(--school-primary)] text-white" : "bg-slate-100 text-slate-600"}`}>{kind}</button>)}</div>{(searchQuery.trim().length >= 2 || recentSearches.length > 0) && (searchQuery.trim().length < 2 && recentSearches.length ? <div className="mt-2"><p className="px-2 py-1 text-[10px] font-black uppercase tracking-wide text-slate-400">Recent searches</p>{recentSearches.map(item => <button key={item} type="button" onClick={() => setSearchQuery(item)} className="block w-full rounded-lg px-2 py-2 text-left text-sm text-slate-600 hover:bg-emerald-50">{item}</button>)}</div> : globalSearch.isLoading ? <div className="mt-3 space-y-2"><div className="h-3 animate-pulse rounded bg-slate-100" /><div className="h-3 w-3/4 animate-pulse rounded bg-slate-100" /></div> : globalSearch.data?.results.length ? <div className="mt-2 space-y-1">{globalSearch.data.results.map(result => <button key={result.id} type="button" onClick={() => { navigate(result.destination); setSearchOpen(false); }} className="block w-full rounded-xl p-3 text-left hover:bg-emerald-50"><span className="block truncate text-sm font-bold text-slate-800">{result.title}</span><span className="text-xs text-slate-500">{result.recordType} · {result.module}</span></button>)}</div> : <p className="mt-3 text-sm text-slate-500">No matching records in your permitted school view.</p>)}</div>}
            <Button variant="ghost" size="icon" className="relative rounded-xl text-[var(--school-primary)]" aria-label="Open communication notifications" onClick={() => navigate("/portal/communication")}><Bell className="h-5 w-5" /><span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-[var(--school-accent)]" /></Button>
            <DropdownMenu><DropdownMenuTrigger asChild><Button variant="ghost" className="h-10 gap-2 rounded-xl px-2 text-[var(--school-primary)]" aria-label="Open profile menu"><span className="grid h-8 w-8 place-items-center overflow-hidden rounded-full bg-[var(--school-primary)]/10">{user.profileUrl ? <img src={user.profileUrl} alt="" className="h-full w-full object-cover" /> : <UserCircle className="h-5 w-5" />}</span><span className="hidden max-w-28 truncate text-sm font-semibold sm:inline">{user.name}</span><span className="hidden rounded-full bg-[var(--school-accent)]/15 px-2 py-1 text-[10px] font-black capitalize text-[var(--school-primary)] md:inline" title="Active workspace">{user.role.replaceAll("_", " ")}</span></Button></DropdownMenuTrigger><DropdownMenuContent align="end" className="w-56"><DropdownMenuLabel><p>{user.name}</p><p className="mt-1 text-xs font-normal text-slate-500">{user.role.replace("_", " ")}</p></DropdownMenuLabel><DropdownMenuSeparator /><div className="px-2 py-2"><p className="text-[10px] font-black uppercase tracking-wide text-slate-400">Workspace</p>{workspaceRoles.isLoading ? <div className="mt-2 h-8 animate-pulse rounded-lg bg-slate-100" aria-label="Loading workspaces" /> : workspaceRoles.isError ? <p className="mt-1 text-xs text-red-600" role="alert">Workspaces unavailable. Your current access remains active.</p> : <div className="mt-1 space-y-1">{workspaceRoles.data?.authorizedRoles.map(role => <button key={role} type="button" disabled={role === user.role || switchWorkspace.isPending} onClick={() => switchWorkspace.mutate({ token: token ?? "", requestedRole: role })} className={`flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-left text-xs capitalize transition ${role === user.role ? "bg-emerald-50 font-bold text-[var(--school-primary)]" : "text-slate-600 hover:bg-emerald-50"}`} aria-current={role === user.role ? "page" : undefined}><span>{role.replaceAll("_", " ")}</span>{role === user.role ? <span className="text-[10px]">Current</span> : switchWorkspace.isPending ? <span className="text-[10px]">Switching…</span> : null}</button>)}{!workspaceRoles.data?.authorizedRoles.length && <p className="text-xs text-slate-500">No alternate workspaces are assigned.</p>}</div>}{switchWorkspace.error && <p className="mt-1 text-xs text-red-600" role="alert">{switchWorkspace.error.message}</p>}</div><DropdownMenuItem onClick={() => navigate("/portal/settings")}><Settings className="mr-2 h-4 w-4" />Account settings</DropdownMenuItem><DropdownMenuItem onSelect={event => { event.preventDefault(); toggleTheme?.(); }}><span className="mr-2 inline-flex h-4 w-4 items-center justify-center rounded-full border border-current">{theme === "dark" ? "☾" : "☀"}</span>{theme === "dark" ? "Use light mode" : "Use dark mode"}</DropdownMenuItem><DropdownMenuItem onClick={() => { clearSession(); navigate("/"); }}><LogOut className="mr-2 h-4 w-4" />Log out</DropdownMenuItem></DropdownMenuContent></DropdownMenu>
          </div>
        </header>
        <NotificationMarquee />
        <main className="mx-auto w-full max-w-[1600px] p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
      {focusParams.recordId && <section className="fixed inset-4 z-[65] overflow-auto rounded-3xl border border-emerald-100 bg-white p-5 shadow-2xl sm:inset-10 lg:inset-24" role="dialog" aria-modal="true" aria-labelledby="focused-record-title"><div className="flex items-start justify-between gap-4"><div><p className="text-[10px] font-black uppercase tracking-[0.18em] text-[var(--school-primary)]">Record-focused workspace</p><h2 id="focused-record-title" className="mt-1 text-xl font-black text-slate-900">{focusedRecord?.title ?? (focusedRecords.isLoading ? "Opening record…" : "Record unavailable")}</h2><p className="mt-1 text-xs text-slate-500">Record ID {focusParams.recordId} · {focusParams.module}</p></div><button type="button" onClick={() => navigate(`/portal/${focusParams.module}`)} className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50">Back to workspace</button></div>{focusedRecords.isLoading ? <div className="mt-6 space-y-3"><div className="h-5 w-1/3 animate-pulse rounded bg-slate-100" /><div className="h-28 animate-pulse rounded-2xl bg-slate-100" /></div> : focusedRecord ? <div className="mt-6 grid gap-4 lg:grid-cols-[1fr_1.4fr]"><div className="rounded-2xl border border-slate-100 bg-slate-50 p-4"><p className="text-[10px] font-black uppercase tracking-wider text-slate-400">Record status</p><p className="mt-2 text-lg font-black capitalize text-slate-900">{focusedRecord.status}</p><p className="mt-4 text-xs font-bold text-slate-500">Type</p><p className="mt-1 text-sm text-slate-700">{focusedRecord.recordType}</p><p className="mt-4 text-xs font-bold text-slate-500">Updated</p><p className="mt-1 text-sm text-slate-700">{focusedRecord.updatedAt ? new Date(focusedRecord.updatedAt).toLocaleString() : "—"}</p></div><div className="rounded-2xl border border-slate-100 bg-white p-4"><p className="text-[10px] font-black uppercase tracking-wider text-slate-400">Record details</p><pre className="mt-3 max-h-[55vh] overflow-auto whitespace-pre-wrap break-words rounded-xl bg-slate-950 p-4 text-xs leading-5 text-emerald-100">{JSON.stringify(focusedRecord.payload ?? {}, null, 2)}</pre></div></div> : <p className="mt-6 rounded-2xl bg-amber-50 p-4 text-sm text-amber-900">This record is no longer available in your permitted school view.</p>}</section>}
      {urgentQueueOpen && <div className="fixed inset-x-4 bottom-20 z-[60] rounded-2xl border border-emerald-100 bg-white p-4 shadow-2xl lg:hidden" role="dialog" aria-modal="false" aria-labelledby="urgent-queue-title"><div className="flex items-center justify-between gap-3"><div><h2 id="urgent-queue-title" className="text-sm font-black text-slate-900">Urgent queues</h2><p className="mt-0.5 text-xs text-slate-500">{urgentQueueRows.length ? "Items needing attention now" : "No urgent pending queues"}</p></div><button type="button" onClick={() => setUrgentQueueOpen(false)} aria-label="Close urgent queues" className="rounded-lg px-2 py-1 text-slate-400 hover:bg-slate-100">×</button></div><div className="mt-3 grid grid-cols-2 gap-2"><label className="text-[10px] font-bold text-slate-500">Urgency<select value={urgentRule} onChange={event => { const value = event.target.value as typeof urgentRule; setUrgentRule(value); persistUrgentQueuePreferences({ rule: value, sort: urgentSort, thresholds: urgencyThresholds, priorities: categoryPriorities, dismissed: dismissedQueueEntries }); }} className="mt-1 w-full rounded-lg border border-slate-200 px-2 py-1.5 text-xs text-slate-700"><option value="pending_only">Pending only</option><option value="pending_and_approved">Pending + approved</option></select></label><label className="text-[10px] font-bold text-slate-500">Sort by<select value={urgentSort} onChange={event => { const value = event.target.value as typeof urgentSort; setUrgentSort(value); persistUrgentQueuePreferences({ rule: urgentRule, sort: value, thresholds: urgencyThresholds, priorities: categoryPriorities, dismissed: dismissedQueueEntries }); }} className="mt-1 w-full rounded-lg border border-slate-200 px-2 py-1.5 text-xs text-slate-700"><option value="urgent_first">Urgency first</option><option value="newest_first">Newest first</option></select></label></div><div className="mt-2 grid grid-cols-2 gap-2"><label className="text-[10px] font-bold text-slate-500">Results due within<select value={urgencyThresholds.results} onChange={event => { const next = { ...urgencyThresholds, results: Number(event.target.value) }; setUrgencyThresholds(next); persistUrgentQueuePreferences({ rule: urgentRule, sort: urgentSort, thresholds: next, priorities: categoryPriorities, dismissed: dismissedQueueEntries }); }} className="mt-1 w-full rounded-lg border border-slate-200 px-2 py-1.5 text-xs text-slate-700"><option value={0}>Today</option><option value={3}>3 days</option><option value={7}>7 days</option></select></label><label className="text-[10px] font-bold text-slate-500">Academic due within<select value={urgencyThresholds.academics} onChange={event => { const next = { ...urgencyThresholds, academics: Number(event.target.value) }; setUrgencyThresholds(next); persistUrgentQueuePreferences({ rule: urgentRule, sort: urgentSort, thresholds: next, priorities: categoryPriorities, dismissed: dismissedQueueEntries }); }} className="mt-1 w-full rounded-lg border border-slate-200 px-2 py-1.5 text-xs text-slate-700"><option value={0}>Today</option><option value={3}>3 days</option><option value={7}>7 days</option></select></label></div><div className="mt-2 grid grid-cols-2 gap-2"><label className="text-[10px] font-bold text-slate-500">Results priority<select value={categoryPriorities.results} onChange={event => { const next = { ...categoryPriorities, results: Number(event.target.value) }; setCategoryPriorities(next); persistUrgentQueuePreferences({ rule: urgentRule, sort: urgentSort, thresholds: urgencyThresholds, priorities: next, dismissed: dismissedQueueEntries }); }} className="mt-1 w-full rounded-lg border border-slate-200 px-2 py-1.5 text-xs text-slate-700"><option value={1}>Normal</option><option value={2}>High</option><option value={3}>Critical</option></select></label><label className="text-[10px] font-bold text-slate-500">Academic priority<select value={categoryPriorities.academics} onChange={event => { const next = { ...categoryPriorities, academics: Number(event.target.value) }; setCategoryPriorities(next); persistUrgentQueuePreferences({ rule: urgentRule, sort: urgentSort, thresholds: urgencyThresholds, priorities: next, dismissed: dismissedQueueEntries }); }} className="mt-1 w-full rounded-lg border border-slate-200 px-2 py-1.5 text-xs text-slate-700"><option value={1}>Normal</option><option value={2}>High</option><option value={3}>Critical</option></select></label></div>{urgentQueueRows.length > 0 && <div className="mt-3 space-y-1.5">{urgentQueueRows.map(row => <div key={row.id} className="flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-2"><button type="button" onClick={() => { localStorage.setItem("portal-focus-record", JSON.stringify({ id: row.id, module: row.module, recordType: row.recordType })); navigate(`/portal/${row.module}?recordId=${row.id}`); setUrgentQueueOpen(false); }} className="flex min-w-0 flex-1 items-center justify-between gap-3 text-left hover:text-[var(--school-primary)]"><span className="min-w-0 truncate text-xs font-bold text-slate-700">{row.title}</span><span className="shrink-0 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-black capitalize text-amber-800">{row.status}</span></button><button type="button" onClick={() => { const next = { ...dismissedQueueEntries, [String(row.id)]: true }; setDismissedQueueEntries(next); persistUrgentQueuePreferences({ rule: urgentRule, sort: urgentSort, thresholds: urgencyThresholds, priorities: categoryPriorities, dismissed: next }); queueAudit.mutate({ token: token ?? "", action: "dismiss", recordId: row.id, module: row.module, recordType: row.recordType }); }} aria-label={`Dismiss ${row.title}`} className="rounded-md px-1.5 text-sm text-slate-400 hover:bg-white hover:text-slate-700">×</button></div>)}</div>}{Object.keys(dismissedQueueEntries).length > 0 && <button type="button" onClick={restoreDismissedQueueEntries} className="mt-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50">Restore dismissed items</button>}{queueAuditHistory.data?.length ? <div className="mt-3 border-t border-slate-100 pt-3"><p className="text-[10px] font-black uppercase tracking-wide text-slate-400">Recent queue audit</p><div className="mt-2 space-y-1">{queueAuditHistory.data.slice(0, 3).map(item => <p key={item.id} className="text-[11px] text-slate-500">{item.action === "restore" ? "Restored" : "Dismissed"} record {item.recordId ?? "queue"} · {item.actorName} · {new Date(item.createdAt).toLocaleString()}</p>)}</div></div> : null}</div>}
      <button type="button" className="fixed bottom-5 right-5 z-40 grid h-12 w-12 place-items-center rounded-full bg-[var(--school-primary)] text-white shadow-xl ring-4 ring-white/70 lg:hidden" aria-label="Open sidebar search" title="Open sidebar search" onClick={() => { setUrgentQueueOpen(value => !value); setDrawerOpen(true); window.setTimeout(() => document.getElementById("portal-sidebar-search")?.focus(), 150); }}><Search className="h-5 w-5" /></button>
      {showRoleChooser && workspaceRoles.data?.authorizedRoles.length ? <div className="fixed inset-0 z-[70] grid place-items-center bg-slate-950/55 p-4 backdrop-blur-sm" role="presentation"><section role="dialog" aria-modal="true" aria-labelledby="role-chooser-title" aria-describedby="role-chooser-description" className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl sm:p-8"><p className="text-[10px] font-black uppercase tracking-[0.18em] text-[var(--school-primary)]">Workspace access</p><h2 id="role-chooser-title" className="mt-2 text-2xl font-black tracking-tight text-slate-900">Choose how you want to work today</h2><p id="role-chooser-description" className="mt-2 text-sm leading-6 text-slate-600">This account has more than one authorized workspace. Choose one to personalize your dashboard and navigation. You can switch again from your profile menu.</p><div className="mt-5 grid gap-3 sm:grid-cols-2">{workspaceRoles.data.authorizedRoles.map(role => <button key={role} type="button" disabled={switchWorkspace.isPending} onClick={() => switchWorkspace.mutate({ token: token ?? "", requestedRole: role })} className="group rounded-2xl border border-slate-200 bg-slate-50 p-4 text-left transition hover:-translate-y-0.5 hover:border-[var(--school-primary)] hover:bg-emerald-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--school-primary)]"><span className="block text-base font-black capitalize text-slate-900">{role.replaceAll("_", " ")}</span><span className="mt-1 block text-xs leading-5 text-slate-500">Open the {role.replaceAll("_", " ")} tools and records.</span><span className="mt-3 block text-xs font-black text-[var(--school-primary)]">{switchWorkspace.isPending ? "Opening workspace…" : "Continue"}</span></button>)}</div>{switchWorkspace.error && <p className="mt-4 text-sm font-semibold text-red-700" role="alert">{switchWorkspace.error.message}</p>}</section></div> : null}
    </div>
  );
}

export function ModuleTrail({ moduleId }: { moduleId?: string }) {
  const { user } = usePortalSession();
  const current = moduleId && user ? allModuleItems(user.role).find(item => item.id === moduleId) : null;
  return <div className="mb-6 flex items-center gap-2 text-xs font-semibold text-slate-500"><Sparkles className="h-3.5 w-3.5 text-[var(--school-accent)]" /><span>School portal</span><ChevronRight className="h-3.5 w-3.5" /><span className="text-[var(--school-primary)]">{current?.label ?? "Overview"}</span></div>;
}

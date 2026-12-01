import { useAuth } from "@/_core/hooks/useAuth";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import { startLogin } from "@/const";
import { useIsMobile } from "@/hooks/useMobile";
import { ChevronDown, ChevronRight, GripVertical, LayoutDashboard, LogOut, PanelLeft, Search, Star } from "lucide-react";
import { navigationByRole } from "@/lib/portalNavigation";
import { pagesForSection } from "@/lib/pageRegistry";
import { CSSProperties, useEffect, useRef, useState } from "react";
import { useLocation } from "wouter";
import { DashboardLayoutSkeleton } from './DashboardLayoutSkeleton';
import { Button } from "./ui/button";

const SIDEBAR_WIDTH_KEY = "sidebar-width";
const DEFAULT_WIDTH = 280;
const MIN_WIDTH = 200;
const MAX_WIDTH = 480;

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [sidebarWidth, setSidebarWidth] = useState(() => {
    const saved = localStorage.getItem(SIDEBAR_WIDTH_KEY);
    return saved ? parseInt(saved, 10) : DEFAULT_WIDTH;
  });
  const { loading, user } = useAuth();
  const [sidebarTooltipDelay, setSidebarTooltipDelay] = useState(0);
  const [disableSidebarAnimations, setDisableSidebarAnimations] = useState(false);
  const sidebarPreferencesKey = user?.id ? "portal-sidebar-preferences-" + user.id : "";

  useEffect(() => {
    if (!user?.id) return;
    try {
      const saved = localStorage.getItem(sidebarPreferencesKey);
      if (saved) {
        const preferences = JSON.parse(saved) as { tooltipDelay?: number; disableAnimations?: boolean };
        setSidebarTooltipDelay([0, 300, 700, 1200].includes(preferences.tooltipDelay ?? 0) ? preferences.tooltipDelay ?? 0 : 0);
        setDisableSidebarAnimations(Boolean(preferences.disableAnimations));
      }
    } catch {
      setSidebarTooltipDelay(0);
      setDisableSidebarAnimations(false);
    }
  }, [user?.id]);

  useEffect(() => {
    if (user?.id) localStorage.setItem(sidebarPreferencesKey, JSON.stringify({ tooltipDelay: sidebarTooltipDelay, disableAnimations: disableSidebarAnimations }));
  }, [sidebarTooltipDelay, disableSidebarAnimations, user?.id]);

  useEffect(() => {
    localStorage.setItem(SIDEBAR_WIDTH_KEY, sidebarWidth.toString());
  }, [sidebarWidth]);

  if (loading) {
    return <DashboardLayoutSkeleton />
  }

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="flex flex-col items-center gap-8 p-8 max-w-md w-full">
          <div className="flex flex-col items-center gap-6">
            <h1 className="text-2xl font-semibold tracking-tight text-center">
              Sign in to continue
            </h1>
            <p className="text-sm text-muted-foreground text-center max-w-sm">
              Access to this dashboard requires authentication. Continue to launch the login flow.
            </p>
          </div>
          <Button
            onClick={() => startLogin()}
            size="lg"
            className="w-full shadow-lg hover:shadow-xl transition-all"
          >
            Sign in
          </Button>
        </div>
      </div>
    );
  }

  return (
    <SidebarProvider
      style={
        {
          "--sidebar-width": `${sidebarWidth}px`,
        } as CSSProperties
      }
      tooltipDelayDuration={sidebarTooltipDelay}
      disableAnimations={disableSidebarAnimations}
    >
      <DashboardLayoutContent setSidebarWidth={setSidebarWidth} tooltipDelay={sidebarTooltipDelay} setTooltipDelay={setSidebarTooltipDelay} disableAnimations={disableSidebarAnimations} setDisableAnimations={setDisableSidebarAnimations}>
        {children}
      </DashboardLayoutContent>
    </SidebarProvider>
  );
}

type DashboardLayoutContentProps = {
  children: React.ReactNode;
  setSidebarWidth: (width: number) => void;
  tooltipDelay: number;
  setTooltipDelay: (delay: number) => void;
  disableAnimations: boolean;
  setDisableAnimations: (disabled: boolean) => void;
};

function DashboardLayoutContent({
  children,
  setSidebarWidth,
  tooltipDelay,
  setTooltipDelay,
  disableAnimations,
  setDisableAnimations,
}: DashboardLayoutContentProps) {
  const { user, logout } = useAuth();
  const [location, setLocation] = useLocation();
  const { state, toggleSidebar } = useSidebar();
  const isCollapsed = state === "collapsed";
  const [isResizing, setIsResizing] = useState(false);
  const sidebarRef = useRef<HTMLDivElement>(null);
  const navGroups = user ? navigationByRole[user.role as keyof typeof navigationByRole] ?? [] : [];
  const activeMenuItem = navGroups.flatMap(group => group.items).find(item => location === "/portal" + (item.id === "dashboard" ? "" : "/" + item.id));
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>(() => Object.fromEntries(navGroups.map(group => [group.label, true])));
  const [expandedModules, setExpandedModules] = useState<Record<string, boolean>>({});
  const [sidebarSearch, setSidebarSearch] = useState("");
  const [favoritePages, setFavoritePages] = useState<string[]>([]);
  const [recentPages, setRecentPages] = useState<string[]>([]);
  const [favoritesReady, setFavoritesReady] = useState(false);
  const [reorderAnnouncement, setReorderAnnouncement] = useState("");
  const searchInputRef = useRef<HTMLInputElement>(null);
  const userKey = user?.id ? String(user.id) : "anonymous";
  const favoriteStorageKey = "portal-sidebar-favorites-" + userKey;
  const menuStorageKey = "portal-sidebar-menus-" + userKey;
  const recentStorageKey = "portal-sidebar-recent-" + userKey;
  const authorizedPages = navGroups.flatMap(group => group.items.filter(item => item.id !== "dashboard").flatMap(item => pagesForSection(item.id, (user?.role ?? "admin") as "super_admin" | "admin" | "teacher" | "parent" | "student" | "staff")));
  const favoritePageItems = favoritePages.map(id => authorizedPages.find(page => page.id === id)).filter((page): page is typeof authorizedPages[number] => Boolean(page));
  const recentPageItems = recentPages.map(id => authorizedPages.find(page => page.id === id)).filter((page): page is typeof authorizedPages[number] => Boolean(page));
  const normalizedSidebarSearch = sidebarSearch.trim().toLowerCase();
  const isPageMatch = (page: { title: string; summary: string }) => !normalizedSidebarSearch || page.title.toLowerCase().includes(normalizedSidebarSearch) || page.summary.toLowerCase().includes(normalizedSidebarSearch);
  const toggleFavorite = (pageId: string) => setFavoritePages(current => current.includes(pageId) ? current.filter(id => id !== pageId) : [...current, pageId].slice(-20));
  const reorderFavorite = (draggedId: string, targetId: string) => setFavoritePages(current => { const next = current.filter(id => id !== draggedId); const targetIndex = next.indexOf(targetId); next.splice(targetIndex < 0 ? next.length : targetIndex, 0, draggedId); return next; });
  const moveFavoriteByKeyboard = (pageId: string, direction: -1 | 1) => setFavoritePages(current => { const index = current.indexOf(pageId); const target = index + direction; if (index < 0 || target < 0 || target >= current.length) return current; const next = [...current]; [next[index], next[target]] = [next[target], next[index]]; const title = authorizedPages.find(page => page.id === pageId)?.title ?? "Favorite"; setReorderAnnouncement(title + " moved " + (direction < 0 ? "up" : "down")); return next; });
  const isFavorite = (pageId: string) => favoritePages.includes(pageId);
  const isMobile = useIsMobile();

  useEffect(() => {
    if (isCollapsed) {
      setIsResizing(false);
    }
  }, [isCollapsed]);
  useEffect(() => {
    setExpandedGroups(current => Object.fromEntries(navGroups.map(group => [group.label, current[group.label] ?? true])));
  }, [user?.role]);
  useEffect(() => {
    if (!user?.id) return;
    try {
      const storedMenus = localStorage.getItem(menuStorageKey);
      const storedFavorites = localStorage.getItem(favoriteStorageKey);
      const storedRecent = localStorage.getItem(recentStorageKey);
      if (storedMenus) setExpandedGroups(JSON.parse(storedMenus));
      if (storedFavorites) setFavoritePages(JSON.parse(storedFavorites));
      if (storedRecent) setRecentPages(JSON.parse(storedRecent));
    } catch {
      setExpandedGroups(Object.fromEntries(navGroups.map(group => [group.label, true])));
      setFavoritePages([]);
      setRecentPages([]);
    }
    setFavoritesReady(true);
  }, [user?.id]);
  useEffect(() => {
    if (favoritesReady && user?.id) { localStorage.setItem(favoriteStorageKey, JSON.stringify(favoritePages)); localStorage.setItem(recentStorageKey, JSON.stringify(recentPages)); }
  }, [favoritePages, recentPages, favoritesReady, user?.id]);
  useEffect(() => {
    const onShortcut = (event: KeyboardEvent) => { if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") { event.preventDefault(); searchInputRef.current?.focus(); } };
    window.addEventListener("keydown", onShortcut);
    return () => window.removeEventListener("keydown", onShortcut);
  }, []);
  useEffect(() => {
    const match = location.match(/\/pages\/([^/]+)$/);
    if (!match || !authorizedPages.some(page => page.id === match[1])) return;
    setRecentPages(current => [match[1], ...current.filter(id => id !== match[1])].slice(0, 8));
  }, [location, user?.id, authorizedPages.length]);
  useEffect(() => {
    if (user?.id) localStorage.setItem(menuStorageKey, JSON.stringify(expandedGroups));
  }, [expandedGroups, user?.id]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isResizing) return;

      const sidebarLeft = sidebarRef.current?.getBoundingClientRect().left ?? 0;
      const newWidth = e.clientX - sidebarLeft;
      if (newWidth >= MIN_WIDTH && newWidth <= MAX_WIDTH) {
        setSidebarWidth(newWidth);
      }
    };

    const handleMouseUp = () => {
      setIsResizing(false);
    };

    if (isResizing) {
      document.addEventListener("mousemove", handleMouseMove);
      document.addEventListener("mouseup", handleMouseUp);
      document.body.style.cursor = "col-resize";
      document.body.style.userSelect = "none";
    }

    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
    };
  }, [isResizing, setSidebarWidth]);

  return (
    <>
      <div className="relative" ref={sidebarRef}>
        <Sidebar
          collapsible="icon"
          className="border-r-0"
          disableTransition={isResizing}
        >
          <SidebarHeader className="h-16 justify-center">
            <div className="flex items-center gap-3 px-2 transition-all w-full">
              <button
                onClick={toggleSidebar}
                className="h-8 w-8 flex items-center justify-center hover:bg-accent rounded-lg transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring shrink-0"
                aria-label="Toggle navigation"
              >
                <PanelLeft className="h-4 w-4 text-muted-foreground" />
              </button>
              {!isCollapsed ? (
                <div className="flex items-center gap-2 min-w-0">
                  <span className="font-semibold tracking-tight truncate">
                    Navigation
                  </span>
                </div>
              ) : null}
            </div>
          </SidebarHeader>

          <SidebarContent className="gap-0">
            {!isCollapsed && <div className="px-2 pb-2"><label className="sr-only" htmlFor="sidebar-page-search">Search authorized pages</label><div className="relative"><Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><input id="sidebar-page-search" ref={searchInputRef} value={sidebarSearch} onChange={event => setSidebarSearch(event.target.value)} placeholder="Search pages" title="Search pages (Ctrl+K or Cmd+K)" className="h-9 w-full rounded-xl border border-border bg-background pl-9 pr-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring" /></div><div className="mt-2 grid grid-cols-[1fr_auto] items-center gap-2"><label className="flex items-center gap-2 text-[11px] text-muted-foreground"><span>Tooltip delay</span><select aria-label="Tooltip display timing" value={tooltipDelay} onChange={event => setTooltipDelay(Number(event.target.value))} className="h-7 rounded-md border border-border bg-background px-1.5 text-[11px] text-foreground"><option value={0}>Instant</option><option value={300}>Short</option><option value={700}>Medium</option><option value={1200}>Long</option></select></label><label className="flex items-center gap-1.5 text-[11px] text-muted-foreground"><input type="checkbox" checked={disableAnimations} onChange={event => setDisableAnimations(event.target.checked)} />No motion</label></div></div>}
            <SidebarMenu className="gap-2 px-2 py-2"><div aria-live="polite" className="sr-only">{reorderAnnouncement}</div>
              {!isCollapsed && (favoritePageItems.length || recentPageItems.length) ? <div className="space-y-2 border-b border-border pb-2">{favoritePageItems.length ? <div className="space-y-1"><p className="px-2 text-[10px] font-black uppercase tracking-[.12em] text-muted-foreground">Favorites</p>{favoritePageItems.map(page => { const parent = navGroups.flatMap(group => group.items).find(item => pagesForSection(item.id, (user?.role ?? "admin") as "super_admin" | "admin" | "teacher" | "parent" | "student" | "staff").some(candidate => candidate.id === page.id)); if (!parent) return null; const childPath = "/portal/" + parent.id + "/pages/" + page.id; return <SidebarMenuItem key={"favorite-" + page.id} tabIndex={0} draggable onDragStart={event => { event.dataTransfer.setData("text/plain", page.id); }} onDragOver={event => event.preventDefault()} onDrop={event => { event.preventDefault(); const dragged = event.dataTransfer.getData("text/plain"); if (dragged) reorderFavorite(dragged, page.id); }} onKeyDown={event => { if (!event.altKey) return; if (event.key === "ArrowUp") { event.preventDefault(); moveFavoriteByKeyboard(page.id, -1); } if (event.key === "ArrowDown") { event.preventDefault(); moveFavoriteByKeyboard(page.id, 1); } }} title="Use Alt+Arrow Up or Alt+Arrow Down to reorder"><SidebarMenuButton type="button" isActive={location === childPath} onClick={() => setLocation(childPath)} tooltip={page.summary} className="h-8 text-xs font-bold transition-colors hover:bg-accent/70"><GripVertical aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-muted-foreground" /><Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" /><span className="truncate">{page.title}</span></SidebarMenuButton></SidebarMenuItem>; })}</div> : null}{recentPageItems.length ? <div className="space-y-1"><div className="flex items-center justify-between gap-2 px-2"><p className="text-[10px] font-black uppercase tracking-[.12em] text-muted-foreground">Recently Visited</p><button type="button" onClick={() => setRecentPages([])} className="rounded px-1.5 py-0.5 text-[10px] font-semibold text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring" title="Clear recently visited pages">Clear</button></div>{recentPageItems.map(page => { const parent = navGroups.flatMap(group => group.items).find(item => pagesForSection(item.id, (user?.role ?? "admin") as "super_admin" | "admin" | "teacher" | "parent" | "student" | "staff").some(candidate => candidate.id === page.id)); if (!parent) return null; const childPath = "/portal/" + parent.id + "/pages/" + page.id; return <SidebarMenuItem key={"recent-" + page.id}><div className="flex items-center gap-1"><SidebarMenuButton type="button" isActive={location === childPath} onClick={() => setLocation(childPath)} tooltip={page.summary} className="h-8 min-w-0 flex-1 text-xs transition-colors hover:bg-accent/70"><span className="truncate">{page.title}</span></SidebarMenuButton><button type="button" onClick={() => toggleFavorite(page.id)} className="grid h-7 w-7 shrink-0 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-amber-600 focus-visible:ring-2 focus-visible:ring-ring" aria-label={(isFavorite(page.id) ? "Unpin " : "Pin ") + page.title} title={(isFavorite(page.id) ? "Unpin " : "Pin ") + page.title}><Star className={"h-3.5 w-3.5 " + (isFavorite(page.id) ? "fill-amber-400 text-amber-500" : "")} /></button></div></SidebarMenuItem>; })}</div> : null}</div> : null}
              {navGroups.map(group => {
                const open = expandedGroups[group.label] ?? true;
                const groupItems = group.items.filter(item => { const childPages = item.id === "dashboard" ? [] : pagesForSection(item.id, (user?.role ?? "admin") as "super_admin" | "admin" | "teacher" | "parent" | "student" | "staff"); return !normalizedSidebarSearch || item.label.toLowerCase().includes(normalizedSidebarSearch) || isPageMatch({ title: item.label, summary: item.description }) || childPages.some(isPageMatch); });
                if (normalizedSidebarSearch && !groupItems.length) return null;
                return <div key={group.label} className="space-y-1">
                  <SidebarMenuItem>
                    <SidebarMenuButton type="button" onClick={() => setExpandedGroups(current => ({ ...current, [group.label]: !open }))} tooltip={group.label} className="h-9 font-black uppercase tracking-[.12em] text-[10px] text-muted-foreground hover:bg-accent/60">
                      {open ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}<span>{group.label}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  {open && <div className="ml-2 space-y-1 border-l border-border pl-2">{groupItems.map(item => { const path = item.id === "dashboard" ? "/portal" : "/portal/" + item.id; const isActive = location === path || location.startsWith(path + "/"); const childPages = item.id === "dashboard" ? [] : pagesForSection(item.id, (user?.role ?? "admin") as "super_admin" | "admin" | "teacher" | "parent" | "student" | "staff"); const visiblePages = normalizedSidebarSearch ? childPages.filter(isPageMatch) : childPages; const moduleOpen = (expandedModules[item.id] ?? isActive) || Boolean(normalizedSidebarSearch && visiblePages.length); return <div key={group.label + item.id}><div className="flex items-center gap-1"><SidebarMenuItem className="min-w-0 flex-1"><SidebarMenuButton type="button" isActive={isActive && !location.includes("/pages/")} onClick={() => { setExpandedModules(current => ({ ...current, [item.id]: !moduleOpen })); setLocation(path); }} tooltip={item.description} className="h-9 font-medium transition-colors hover:bg-accent/70"><item.icon className="h-4 w-4" /><span className="flex-1 truncate">{item.label}</span>{childPages.length ? (moduleOpen ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />) : null}</SidebarMenuButton></SidebarMenuItem></div>{moduleOpen && visiblePages.length ? <div className="ml-4 max-h-64 space-y-1 overflow-y-auto border-l border-border/70 pl-2">{visiblePages.map(page => { const childPath = "/portal/" + item.id + "/pages/" + page.id; const childActive = location === childPath; return <SidebarMenuItem key={page.id}><div className="flex items-center gap-1"><SidebarMenuButton type="button" isActive={childActive} onClick={() => setLocation(childPath)} tooltip={page.summary} className="h-8 min-w-0 flex-1 text-xs font-medium transition-colors hover:bg-accent/70"><span className="truncate">{page.title}</span></SidebarMenuButton><button type="button" onClick={() => toggleFavorite(page.id)} className="grid h-7 w-7 shrink-0 place-items-center rounded-lg text-muted-foreground hover:bg-accent hover:text-amber-600 focus-visible:ring-2 focus-visible:ring-ring" aria-label={(isFavorite(page.id) ? "Unpin " : "Pin ") + page.title}><Star className={"h-3.5 w-3.5 " + (isFavorite(page.id) ? "fill-amber-400 text-amber-500" : "")} /></button></div></SidebarMenuItem>; })}</div> : null}</div>; })}</div>}
                </div>;
              })}
            </SidebarMenu>
          </SidebarContent>

          <SidebarFooter className="p-3">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex items-center gap-3 rounded-lg px-1 py-1 hover:bg-accent/50 transition-colors w-full text-left group-data-[collapsible=icon]:justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  <Avatar className="h-9 w-9 border shrink-0">
                    <AvatarFallback className="text-xs font-medium">
                      {user?.name?.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0 group-data-[collapsible=icon]:hidden">
                    <p className="text-sm font-medium truncate leading-none">
                      {user?.name || "-"}
                    </p>
                    <p className="text-xs text-muted-foreground truncate mt-1.5">
                      {user?.email || "-"}
                    </p>
                  </div>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem
                  onClick={logout}
                  className="cursor-pointer text-destructive focus:text-destructive"
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Sign out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarFooter>
        </Sidebar>
        <div
          className={`absolute top-0 right-0 w-1 h-full cursor-col-resize hover:bg-primary/20 transition-colors ${isCollapsed ? "hidden" : ""}`}
          onMouseDown={() => {
            if (isCollapsed) return;
            setIsResizing(true);
          }}
          style={{ zIndex: 50 }}
        />
      </div>

      <SidebarInset>
        {isMobile && (
          <div className="flex border-b h-14 items-center justify-between bg-background/95 px-2 backdrop-blur supports-[backdrop-filter]:backdrop-blur sticky top-0 z-40">
            <div className="flex items-center gap-2">
              <SidebarTrigger className="h-9 w-9 rounded-lg bg-background" />
              <div className="flex items-center gap-3">
                <div className="flex flex-col gap-1">
                  <span className="tracking-tight text-foreground">
                    {activeMenuItem?.label ?? "Menu"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
        <main className="flex-1 p-4">{children}</main>
      </SidebarInset>
    </>
  );
}

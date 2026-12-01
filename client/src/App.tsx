import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { PortalProvider, usePortalSession } from "@/contexts/PortalContext";
import { allModuleItems } from "@/lib/portalNavigation";
import { legacyPageById } from "@/lib/pageRegistry";
import { portalRedirectTarget } from "@/lib/protectedRoute";
import Home from "@/pages/Home";
import PublicAdmission from "@/pages/PublicAdmission";
import VerifyReport from "@/pages/VerifyReport";
import NotFound from "@/pages/NotFound";
import PortalDashboard from "@/pages/PortalDashboard";
import { Route, Switch, useLocation } from "wouter";
import { useEffect } from "react";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";

function ProtectedPortal({
  moduleId,
  pageId,
}: {
  moduleId?: string;
  pageId?: string;
}) {
  const { user, loading } = usePortalSession();
  const [, navigate] = useLocation();
  const activeUser = user ?? null;
  const allowedModules = new Set(
    activeUser ? allModuleItems(activeUser.role).map(item => item.id) : []
  );
  const requestedPage = pageId ? (legacyPageById(pageId) ?? null) : null;
  const redirectTo = portalRedirectTarget({
    loading,
    user: activeUser,
    moduleId,
    allowedModules,
    requestedPage,
  });
  useEffect(() => {
    if (redirectTo) navigate(redirectTo);
  }, [navigate, redirectTo]);
  if (loading)
    return (
      <div className="grid min-h-screen place-items-center bg-[#f4f7f6] text-sm font-semibold text-[#0f5c4b]">
        Opening your school workspace…
      </div>
    );
  if (redirectTo || !activeUser) return null;
  return <PortalDashboard moduleId={moduleId} pageId={pageId} />;
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/admission" component={PublicAdmission} />
      <Route path="/verify-report" component={VerifyReport} />
      <Route path="/portal" component={() => <ProtectedPortal />} />
      <Route path="/portal/:section/pages/:pageId">
        {params => (
          <ProtectedPortal moduleId={params.section} pageId={params.pageId} />
        )}
      </Route>
      <Route path="/portal/:section">
        {params => <ProtectedPortal moduleId={params.section} />}
      </Route>
      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light" switchable>
        <TooltipProvider>
          <PortalProvider>
            <Router />
          </PortalProvider>
          <Toaster />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;

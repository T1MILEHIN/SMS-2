type PortalUser = { role: string } | null;
type RequestedPage = { roles: string[]; section: string } | null;

export function portalRedirectTarget({ loading, user, moduleId, allowedModules, requestedPage }: { loading: boolean; user: PortalUser; moduleId?: string; allowedModules: Set<string>; requestedPage: RequestedPage }) {
  if (loading) return null;
  if (!user) return "/";
  const unauthorizedModule = Boolean(moduleId && !allowedModules.has(moduleId));
  const unauthorizedPage = Boolean(requestedPage && (!requestedPage.roles.includes(user.role) || !allowedModules.has(requestedPage.section)));
  return unauthorizedModule || unauthorizedPage ? "/portal" : null;
}

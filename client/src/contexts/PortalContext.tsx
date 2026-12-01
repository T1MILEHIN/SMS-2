import { trpc } from "@/lib/trpc";
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { PortalRole } from "@/lib/portalNavigation";

const TOKEN_KEY = "mansaviour-portal-session";
const SESSION_TOKEN_KEY = "mansaviour-portal-session-temporary";

type PortalIdentity = {
  id: number;
  username: string;
  name: string;
  email: string | null;
  phone: string | null;
  profileUrl: string | null;
  role: PortalRole;
  schoolId: number | null;
  active: boolean;
};

type PortalSession = {
  token: string | null;
  user: PortalIdentity | null;
  school: { id: number; name: string; logoUrl: string | null; stampUrl: string | null; signatureUrl: string | null; address: string | null; email: string | null; phone: string | null; latitude: string | null; longitude: string | null; primaryColor: string; accentColor: string; brandScheme: string } | null;
  loading: boolean;
  setSession: (token: string, user: PortalIdentity, school?: PortalSession["school"], remember?: boolean) => void;
  clearSession: () => void;
};

const PortalContext = createContext<PortalSession | null>(null);

export function PortalProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(TOKEN_KEY) ?? sessionStorage.getItem(SESSION_TOKEN_KEY));
  const query = trpc.portal.me.useQuery({ token: token ?? undefined }, { enabled: Boolean(token), retry: false });
  useEffect(() => {
    if (!query.error || !token) return;
    const unauthorized = query.error.message.toLowerCase().includes("sign in") || query.error.message.toLowerCase().includes("session") || query.error.message.toLowerCase().includes("unauthorized");
    if (!unauthorized) return;
    localStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(SESSION_TOKEN_KEY);
    setToken(null);
  }, [query.error, token]);

  const value = useMemo<PortalSession>(() => {
    const current = query.data;
    return {
      token,
      user: current?.user ?? null,
      school: current?.school ?? null,
      loading: Boolean(token) && query.isLoading,
      setSession: (nextToken, user, school = null, remember = true) => {
        localStorage.removeItem(TOKEN_KEY);
        sessionStorage.removeItem(SESSION_TOKEN_KEY);
        (remember ? localStorage : sessionStorage).setItem(remember ? TOKEN_KEY : SESSION_TOKEN_KEY, nextToken);
        setToken(nextToken);
        void user;
        void school;
      },
      clearSession: () => {
        localStorage.removeItem(TOKEN_KEY);
        sessionStorage.removeItem(SESSION_TOKEN_KEY);
        setToken(null);
      },
    };
  }, [query.data, query.isLoading, token]);

  return <PortalContext.Provider value={value}>{children}</PortalContext.Provider>;
}

export function usePortalSession() {
  const context = useContext(PortalContext);
  if (!context) throw new Error("usePortalSession must be used inside PortalProvider");
  return context;
}

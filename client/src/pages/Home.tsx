import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { usePortalSession } from "@/contexts/PortalContext";
import { trpc } from "@/lib/trpc";
import {
  ArrowRight,
  GraduationCap,
  LoaderCircle,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { FormEvent, useState } from "react";
import type { PortalRole } from "@/lib/portalNavigation";
import { useLocation } from "wouter";

export default function Home() {
  const [, navigate] = useLocation();
  const { setSession } = usePortalSession();
  const status = trpc.portal.setupStatus.useQuery();
  const [error, setError] = useState<string | null>(null);
  const [schoolName, setSchoolName] = useState("");
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [forgotPassword, setForgotPassword] = useState(false);
  const [recoveryUsername, setRecoveryUsername] = useState("");
  const [recoveryEmail, setRecoveryEmail] = useState("");
  const [recoveryToken, setRecoveryToken] = useState("");
  const [recoveryNewPassword, setRecoveryNewPassword] = useState("");
  const [recoveryMessage, setRecoveryMessage] = useState<string | null>(null);
  const [lastActiveRole] = useState<PortalRole | null>(
    () =>
      (localStorage.getItem(
        "mansaviour-last-active-role"
      ) as PortalRole | null) ?? null
  );
  const bootstrap = trpc.portal.bootstrap.useMutation();
  const login = trpc.portal.login.useMutation();
  const requestPasswordReset = trpc.portal.requestPasswordReset.useMutation();
  const resetPassword = trpc.portal.resetPassword.useMutation();
  const isConfigured = status.data?.configured;
  const busy = bootstrap.isPending || login.isPending;

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    try {
      const result = isConfigured
        ? await login.mutateAsync({
            username,
            password,
            requestedRole: lastActiveRole ?? undefined,
          })
        : await bootstrap.mutateAsync({
            schoolName,
            fullName,
            username,
            password,
          });
      setSession(result.token, result.user, undefined, rememberMe);
      localStorage.setItem("mansaviour-last-active-role", result.user.role);
      navigate("/portal");
    } catch (cause) {
      const message =
        cause instanceof Error
          ? cause.message
          : "We could not complete that action. Please try again.";
      setError(
        message.toLowerCase().includes("incorrect") ||
          message.toLowerCase().includes("password")
          ? "Incorrect username or password. Check your credentials and try again."
          : message
      );
    }
  }

  async function submitRecovery(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setRecoveryMessage(null);
    try {
      if (!recoveryToken) {
        const result = await requestPasswordReset.mutateAsync({
          username: recoveryUsername,
          email: recoveryEmail,
        });
        setRecoveryMessage(
          result.recoveryToken
            ? "Recovery request accepted. Enter the one-time recovery token below to choose a new password."
            : "If the account details match an active administrator or teacher account, recovery instructions are now available to your school’s configured recovery channel."
        );
        if (result.recoveryToken) setRecoveryToken(result.recoveryToken);
      } else {
        await resetPassword.mutateAsync({
          recoveryToken,
          newPassword: recoveryNewPassword,
        });
        setRecoveryMessage(
          "Password updated. Return to sign in with your new password."
        );
        setRecoveryToken("");
        setRecoveryNewPassword("");
      }
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "We could not complete password recovery. Please try again."
      );
    }
  }

  return (
    <div className="min-h-screen overflow-hidden bg-[#073b35] text-white">
      <div
        className="pointer-events-none absolute inset-0 bg-cover bg-[position:68%_center] opacity-45 sm:bg-center"
        style={{
          backgroundImage:
            "url('/manus-storage/classroom-login-background-bright_901c1d93.jpg')",
        }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-0 bg-[#073b35]/65"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-0 [background:radial-gradient(circle_at_10%_10%,rgba(230,180,81,.16),transparent_28%),radial-gradient(circle_at_88%_88%,rgba(42,151,126,.24),transparent_30%)]"
        aria-hidden="true"
      />
      <main className="relative mx-auto grid min-h-screen max-w-7xl items-center gap-12 px-5 py-12 lg:grid-cols-[1.15fr_.85fr] lg:px-10">
        <section className="max-w-2xl">
          <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-amber-200/20 bg-amber-200/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-amber-200">
            <Sparkles className="h-3.5 w-3.5" /> Connected school operations
          </div>
          <h1 className="max-w-xl text-4xl font-black leading-[.98] tracking-[-.045em] sm:text-6xl">
            One calm command centre for every school day.
          </h1>
          <p className="mt-6 max-w-xl text-base leading-7 text-emerald-50/78 sm:text-lg">
            A modern school portal for teaching, family engagement, finance,
            approvals and learning intelligence—designed for educators, not
            technical teams.
          </p>
          <div className="mt-10 grid gap-3 sm:grid-cols-3">
            {[
              { icon: GraduationCap, text: "Academic focus" },
              { icon: ShieldCheck, text: "Approval first" },
              { icon: Sparkles, text: "Actionable insight" },
            ].map(({ icon: Icon, text }) => (
              <div
                key={text}
                className="rounded-2xl border border-emerald-100/10 bg-white/7 p-4 text-sm font-semibold text-emerald-50"
              >
                <Icon className="mb-3 h-5 w-5 text-amber-300" />
                {text}
              </div>
            ))}
          </div>
          <button
            onClick={() => navigate("/admission")}
            className="mt-7 inline-flex items-center text-sm font-bold text-amber-200 transition hover:text-white"
          >
            Public admission enquiry <ArrowRight className="ml-2 h-4 w-4" />
          </button>
        </section>
        <section className="rounded-[28px] border border-white/10 bg-white p-6 text-slate-900 shadow-2xl shadow-black/20 sm:p-8">
          <p className="text-xs font-bold uppercase tracking-[0.17em] text-[#0f5c4b]">
            {isConfigured ? "Welcome back" : "First-time setup"}
          </p>
          <h2 className="mt-2 text-2xl font-black tracking-tight text-[#12302b]">
            {isConfigured
              ? "Sign in to your school portal"
              : "Create the school workspace"}
          </h2>
          <p className="mt-2 text-sm leading-6 text-slate-500">
            {isConfigured
              ? "Use the local portal account created by your school administrator."
              : "Create the first super-admin account. You can add staff, teachers, parents and students afterward."}
          </p>
          {status.isError && (
            <p role="alert" className="mt-3 rounded-xl bg-amber-50 px-3 py-2 text-sm font-medium text-amber-900">
              The setup-status check could not reach the database. Configure `PORTAL_DATABASE_URL`, apply the migrations, and restart the server. You can still submit this form to retry workspace creation.
            </p>
          )}
          <form
            className="mt-7 space-y-4"
            onSubmit={forgotPassword ? submitRecovery : submit}
          >
            {isConfigured && (
              <div className="flex items-center justify-between gap-3 text-sm">
                <label className="flex items-center gap-2 text-slate-600">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={event => setRememberMe(event.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 accent-[#0f5c4b]"
                  />
                  Remember me
                </label>
                <button
                  type="button"
                  className="font-semibold text-[#0f5c4b] underline-offset-4 hover:underline"
                  onClick={() => {
                    setForgotPassword(value => !value);
                    setError(null);
                    setRecoveryMessage(null);
                  }}
                >
                  Forgot password?
                </button>
              </div>
            )}
            {forgotPassword && (
              <div className="rounded-2xl border border-amber-100 bg-amber-50/70 p-4">
                <p className="text-sm font-bold text-amber-950">
                  Administrator and teacher account recovery
                </p>
                <p className="mt-1 text-xs leading-5 text-amber-900">
                  Use the username and email address on the account. Recovery
                  tokens expire after 30 minutes and can be used once.
                </p>
                <div className="mt-3 space-y-3">
                  {!recoveryToken ? (
                    <>
                      <Input
                        value={recoveryUsername}
                        onChange={event =>
                          setRecoveryUsername(event.target.value)
                        }
                        placeholder="Username"
                        autoComplete="username"
                        required
                        aria-label="Recovery username"
                      />
                      <Input
                        value={recoveryEmail}
                        onChange={event => setRecoveryEmail(event.target.value)}
                        type="email"
                        placeholder="Account email address"
                        required
                        aria-label="Recovery email address"
                      />
                      <Button
                        type="submit"
                        disabled={requestPasswordReset.isPending}
                        className="w-full rounded-xl bg-[#0f5c4b]"
                      >
                        {requestPasswordReset.isPending
                          ? "Requesting recovery…"
                          : "Request recovery token"}
                      </Button>
                    </>
                  ) : (
                    <>
                      <Input
                        value={recoveryToken}
                        onChange={event => setRecoveryToken(event.target.value)}
                        placeholder="One-time recovery token"
                        required
                        aria-label="Recovery token"
                      />
                      <Input
                        value={recoveryNewPassword}
                        onChange={event =>
                          setRecoveryNewPassword(event.target.value)
                        }
                        type="password"
                        minLength={8}
                        placeholder="New password"
                        autoComplete="new-password"
                        required
                        aria-label="New password"
                      />
                      <Button
                        type="submit"
                        disabled={resetPassword.isPending}
                        className="w-full rounded-xl bg-[#0f5c4b]"
                      >
                        {resetPassword.isPending
                          ? "Updating password…"
                          : "Set new password"}
                      </Button>
                    </>
                  )}
                  {recoveryMessage && (
                    <p
                      className="text-xs leading-5 text-amber-900"
                      role="status"
                    >
                      {recoveryMessage}
                    </p>
                  )}
                </div>
              </div>
            )}
            {!isConfigured && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="school">School name</Label>
                  <Input
                    id="school"
                    value={schoolName}
                    onChange={event => setSchoolName(event.target.value)}
                    placeholder="Mansaviour School"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="name">Your full name</Label>
                  <Input
                    id="name"
                    value={fullName}
                    onChange={event => setFullName(event.target.value)}
                    placeholder="School administrator"
                    required
                  />
                </div>
              </>
            )}
            <div className="space-y-2">
              <Label htmlFor="username">Username</Label>
              <Input
                id="username"
                value={username}
                onChange={event => {
                  setUsername(event.target.value);
                  if (error) setError(null);
                }}
                placeholder="e.g. schooladmin"
                autoComplete="username"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={event => {
                  setPassword(event.target.value);
                  if (error) setError(null);
                }}
                placeholder="At least 8 characters"
                autoComplete={
                  isConfigured ? "current-password" : "new-password"
                }
                minLength={8}
                required
              />
            </div>
            {error && (
              <p
                role="alert"
                className="rounded-xl bg-red-50 px-3 py-2 text-sm font-medium text-red-700"
              >
                {error}
              </p>
            )}
            <Button
              type="submit"
              disabled={busy}
              aria-busy={busy}
              className="h-12 w-full rounded-xl bg-[#0f5c4b] text-sm font-bold hover:bg-[#0a473b]"
            >
              {busy ? (
                <>
                  <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
                  {status.isLoading
                    ? "Checking school setup…"
                    : "Signing you in…"}
                </>
              ) : (
                <>
                  {isConfigured ? "Sign in" : "Create secure workspace"}
                  <ArrowRight className="ml-2 h-4 w-4" />
                </>
              )}
            </Button>
          </form>
        </section>
      </main>
    </div>
  );
}

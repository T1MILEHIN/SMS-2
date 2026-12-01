import { trpc } from "@/lib/trpc";
import { usePortalSession } from "@/contexts/PortalContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  MapPin,
  Mail,
  Phone,
  Landmark,
  Palette,
  ShieldCheck,
} from "lucide-react";
export default function SchoolDetailsPanel() {
  const { token, user } = usePortalSession();
  const details = trpc.portal.getSchoolDetails.useQuery(
    { token: token ?? "" },
    { enabled: Boolean(token && user) }
  );
  if (details.isLoading)
    return (
      <div className="mt-5 grid gap-4">
        <div className="h-40 animate-pulse rounded-3xl bg-slate-100" />
        <div className="h-48 animate-pulse rounded-3xl bg-slate-100" />
      </div>
    );
  if (details.isError || !details.data)
    return (
      <p
        className="mt-5 rounded-2xl bg-rose-50 p-5 text-sm font-semibold text-rose-700"
        role="alert"
      >
        School details could not be loaded. Please refresh or open School
        Settings.
      </p>
    );
  const { school, accounts, academic } = details.data;
  const academicLabels = Array.from(
    new Set(academic.map(row => row.title).filter(Boolean))
  ).slice(0, 12);
  return (
    <section
      className="mt-5 space-y-4"
      aria-labelledby="school-details-heading"
    >
      <div className="overflow-hidden rounded-3xl bg-[var(--school-primary)] p-6 text-white shadow-sm sm:p-8">
        <div className="flex flex-wrap items-center gap-5">
          {school.logoUrl ? (
            <img
              src={school.logoUrl}
              alt={`${school.name} logo`}
              className="h-20 w-20 rounded-2xl bg-white object-contain p-2"
            />
          ) : (
            <div className="grid h-20 w-20 place-items-center rounded-2xl bg-white/15 text-3xl font-black">
              {school.name.slice(0, 1)}
            </div>
          )}
          <div>
            <p className="text-[10px] font-black uppercase tracking-[.2em] text-amber-200">
              School profile
            </p>
            <h2
              id="school-details-heading"
              className="mt-2 text-3xl font-black"
            >
              {school.name}
            </h2>
            <p className="mt-1 text-sm text-white/75">
              School code: {school.code}
            </p>
          </div>
        </div>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <MapPin className="h-4 w-4 text-emerald-700" />
              Contact and location
            </CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 text-sm">
            <p>
              <strong>Address:</strong> {school.address || "Not configured"}
            </p>
            <p className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-slate-400" />
              {school.phone || "Phone not configured"}
            </p>
            <p className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-slate-400" />
              {school.email || "Email not configured"}
            </p>
            <p>
              <strong>Coordinates:</strong>{" "}
              {school.latitude && school.longitude
                ? `${school.latitude}, ${school.longitude}`
                : "Not configured"}
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                school.latitude &&
                school.longitude &&
                window.open(
                  `https://www.google.com/maps?q=${school.latitude},${school.longitude}`,
                  "_blank",
                  "noopener,noreferrer"
                )
              }
            >
              Open location map
            </Button>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Palette className="h-4 w-4 text-amber-600" />
              Branding and verification
            </CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 text-sm">
            <p>
              <strong>Brand scheme:</strong> {school.brandScheme}
            </p>
            <p>
              <strong>Primary color:</strong>{" "}
              <span
                className="inline-block h-4 w-4 rounded align-middle"
                style={{ backgroundColor: school.primaryColor }}
              />{" "}
              {school.primaryColor}
            </p>
            <p>
              <strong>Accent color:</strong> {school.accentColor}
            </p>
            <p>
              <strong>Result checker:</strong>{" "}
              <span
                className={
                  school.resultCheckerEnabled
                    ? "font-bold text-emerald-700"
                    : "font-bold text-slate-500"
                }
              >
                {school.resultCheckerEnabled ? "Enabled" : "Disabled"}
              </span>
            </p>
            <div className="flex flex-wrap gap-2">
              {school.stampUrl && (
                <a
                  className="text-xs font-bold text-emerald-700 underline"
                  href={school.stampUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  View school stamp
                </a>
              )}
              {school.signatureUrl && (
                <a
                  className="text-xs font-bold text-emerald-700 underline"
                  href={school.signatureUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  View signature
                </a>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <ShieldCheck className="h-4 w-4 text-emerald-700" />
              Academic configuration
            </CardTitle>
          </CardHeader>
          <CardContent>
            {academicLabels.length ? (
              <div className="flex flex-wrap gap-2">
                {academicLabels.map(label => (
                  <span
                    key={label}
                    className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800"
                  >
                    {label}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-500">
                No academic configuration records have been registered yet.
              </p>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Landmark className="h-4 w-4 text-sky-700" />
              School bank accounts
            </CardTitle>
          </CardHeader>
          <CardContent>
            {accounts.length ? (
              <div className="space-y-2">
                {accounts.map(account => (
                  <div
                    key={account.id}
                    className="rounded-xl bg-slate-50 p-3 text-sm"
                  >
                    <p className="font-bold">
                      {account.bankName} · {account.accountPurpose}
                    </p>
                    <p className="text-xs text-slate-600">
                      {account.accountName} · {account.accountNumber}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-500">
                No school bank accounts have been configured.
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </section>
  );
}

import { useState } from "react";
import { CheckCircle2, FileCheck2, ShieldCheck, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { trpc } from "@/lib/trpc";

export default function VerifyReport() {
  const initialCode =
    typeof window === "undefined"
      ? ""
      : (new URLSearchParams(window.location.search).get("code") ?? "");
  const [code, setCode] = useState(initialCode);
  const [submittedCode, setSubmittedCode] = useState(
    initialCode.trim().toLowerCase()
  );
  const result = trpc.portal.verifyLessonNoteReport.useQuery(
    { verificationCode: submittedCode },
    { enabled: /^[a-f0-9]{32}$/i.test(submittedCode) }
  );
  const report = result.data?.verified ? result.data.report : null;
  return (
    <main className="min-h-screen bg-[#f4f7f6] px-4 py-10 text-slate-900">
      <div className="mx-auto max-w-2xl">
        <div className="mb-8 flex items-center gap-3">
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-emerald-700 text-white">
            <ShieldCheck size={26} />
          </div>
          <div>
            <p className="text-xs font-black uppercase tracking-[0.2em] text-emerald-700">
              Public verification
            </p>
            <h1 className="text-2xl font-black tracking-tight">
              Verify a school report
            </h1>
          </div>
        </div>
        <Card className="border-0 shadow-xl">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileCheck2 size={20} className="text-emerald-700" />
              Lesson-note authenticity check
            </CardTitle>
            <p className="text-sm leading-6 text-slate-500">
              Enter the 32-character verification code printed on the approved
              lesson-note report.
            </p>
          </CardHeader>
          <CardContent>
            <form
              className="flex flex-col gap-3 sm:flex-row"
              onSubmit={event => {
                event.preventDefault();
                setSubmittedCode(code.trim().toLowerCase());
              }}
            >
              <Input
                value={code}
                onChange={event => setCode(event.target.value)}
                placeholder="Paste verification code"
                aria-label="Report verification code"
                maxLength={32}
                className="font-mono"
              />
              <Button
                type="submit"
                disabled={!/^[a-f0-9]{32}$/i.test(code.trim())}
              >
                Verify report
              </Button>
            </form>
            {result.isFetching && (
              <p className="mt-4 text-sm text-slate-500">
                Checking the report record…
              </p>
            )}
            {submittedCode &&
              !result.isFetching &&
              result.data?.verified === false && (
                <div className="mt-5 flex items-start gap-3 rounded-xl bg-rose-50 p-4 text-rose-900">
                  <XCircle className="mt-0.5 shrink-0" size={20} />
                  <p className="text-sm font-semibold">{result.data.message}</p>
                </div>
              )}
            {report && (
              <div className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5">
                <div className="flex items-center gap-2 text-emerald-800">
                  <CheckCircle2 size={21} />
                  <p className="font-black">Verified approved lesson note</p>
                </div>
                {report.school?.logoUrl && (
                  <img
                    src={report.school.logoUrl}
                    alt={report.school.name ?? "School logo"}
                    className="mt-4 h-14 max-w-[180px] object-contain"
                  />
                )}
                <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="font-bold text-slate-500">School</dt>
                    <dd>{report.school?.name ?? "—"}</dd>
                  </div>
                  <div>
                    <dt className="font-bold text-slate-500">Report</dt>
                    <dd>{report.title}</dd>
                  </div>
                  <div>
                    <dt className="font-bold text-slate-500">
                      Subject / class
                    </dt>
                    <dd>
                      {report.subjectName || "—"} · {report.className || "—"}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-bold text-slate-500">Term / topic</dt>
                    <dd>
                      {report.term || "—"} · {report.topic || "—"}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-bold text-slate-500">Reviewer</dt>
                    <dd>{report.reviewerName || "—"}</dd>
                  </div>
                  <div>
                    <dt className="font-bold text-slate-500">Approved</dt>
                    <dd>
                      {report.approvalTimestamp
                        ? new Date(report.approvalTimestamp).toLocaleString()
                        : "—"}
                    </dd>
                  </div>
                </dl>
                <p className="mt-4 break-all rounded-lg bg-white px-3 py-2 font-mono text-xs text-slate-600">
                  {report.verificationCode}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </main>
  );
}

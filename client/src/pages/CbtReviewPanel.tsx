import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { usePortalSession } from "@/contexts/PortalContext";
import { trpc } from "@/lib/trpc";
import * as XLSX from "xlsx";
import { useState } from "react";

const feedbackOptions = [
  "Good work. Keep it up.",
  "Please show more working and explanation.",
  "Review the lesson and try again.",
  "Excellent response and clear reasoning.",
];

export default function CbtReviewPanel() {
  const { token, user } = usePortalSession();
  const canReview =
    user?.role === "admin" ||
    user?.role === "super_admin" ||
    user?.role === "teacher";
  const [page, setPage] = useState(1);
  const [assignedOnly, setAssignedOnly] = useState(user?.role === "teacher");
  const [sort, setSort] = useState<"newest" | "oldest_pending">("newest");
  const [className, setClassName] = useState("");
  const [subjectName, setSubjectName] = useState("");
  const [dateStart, setDateStart] = useState("");
  const [dateEnd, setDateEnd] = useState("");
  const [status, setStatus] = useState("");
  const [selected, setSelected] = useState<Record<string, boolean>>({});
  const [bulkMarks, setBulkMarks] = useState("");
  const [bulkFeedback, setBulkFeedback] = useState("");
  const [templateTitle, setTemplateTitle] = useState("");
  const [templateText, setTemplateText] = useState("");
  const [reportExamId, setReportExamId] = useState<number | null>(null);
  const [reportStatus, setReportStatus] = useState<
    "all" | "reviewed" | "pending"
  >("all");
  const attempts = trpc.portal.listCbtReviewAttempts.useQuery(
    {
      token: token ?? "",
      page,
      pageSize: 10,
      sort,
      assignedOnly,
      className: className || undefined,
      subjectName: subjectName || undefined,
      dateStart: dateStart || undefined,
      dateEnd: dateEnd || undefined,
      status: status || undefined,
    },
    { enabled: Boolean(token && canReview) }
  );
  const reviewers = trpc.portal.listCbtReviewers.useQuery(
    { token: token ?? "" },
    {
      enabled: Boolean(
        token && (user?.role === "admin" || user?.role === "super_admin")
      ),
    }
  );
  const templates = trpc.portal.listCbtFeedbackTemplates.useQuery(
    { token: token ?? "" },
    { enabled: Boolean(token && canReview) }
  );
  const report = trpc.portal.getCbtMarkingReport.useQuery(
    { token: token ?? "", examId: reportExamId ?? 0 },
    { enabled: Boolean(token && reportExamId) }
  );
  const mark = trpc.portal.markCbtWrittenAnswer.useMutation({
    onSuccess: () => void attempts.refetch(),
  });
  const assign = trpc.portal.assignPendingCbtAttempts.useMutation({
    onSuccess: () => void attempts.refetch(),
  });
  const createTemplate = trpc.portal.createCbtFeedbackTemplate.useMutation({
    onSuccess: () => {
      setTemplateTitle("");
      setTemplateText("");
      void templates.refetch();
    },
  });
  const updateTemplate = trpc.portal.updateCbtFeedbackTemplate.useMutation({
    onSuccess: () => void templates.refetch(),
  });
  const deleteTemplate = trpc.portal.deleteCbtFeedbackTemplate.useMutation({
    onSuccess: () => void templates.refetch(),
  });
  const requestReset = trpc.portal.requestCbtAttemptReset.useMutation({
    onSuccess: () => void attempts.refetch(),
  });
  const resetRequests = trpc.portal.listCbtResetRequests.useQuery(
    { token: token ?? "" },
    {
      enabled: Boolean(
        token && (user?.role === "admin" || user?.role === "super_admin")
      ),
    }
  );
  const decideReset = trpc.portal.decideCbtResetRequest.useMutation({
    onSuccess: () => void resetRequests.refetch(),
  });
  const items = attempts.data?.items ?? [];
  if (!canReview) return null;
  const selectedKeys = Object.keys(selected).filter(key => selected[key]);
  const bulkMark = async () => {
    if (!token || !bulkMarks) return;
    for (const key of selectedKeys) {
      const [attemptId, questionId] = key.split(":").map(Number);
      await mark.mutateAsync({
        token,
        attemptId,
        questionId,
        marks: Number(bulkMarks),
        feedback: bulkFeedback,
      });
    }
    setSelected({});
    setBulkMarks("");
  };
  const downloadXlsx = () => {
    if (!report.data) return;
    const rows = report.data
      .filter(
        row =>
          reportStatus === "all" ||
          (reportStatus === "reviewed"
            ? row.status === "reviewed"
            : row.status !== "reviewed")
      )
      .flatMap(row =>
        row.answers.map(answer => ({
          Attempt: row.attemptId,
          Student: row.studentId ?? "",
          Status: row.status,
          Question: answer.questionText,
          Answer: answer.studentAnswer,
          MaximumMarks: answer.maxMarks,
          QuestionScore: answer.questionScore,
          ReviewerFeedback: answer.reviewerFeedback,
        }))
      );
    const sheet = XLSX.utils.json_to_sheet(rows);
    const book = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(book, sheet, "Answer marking");
    XLSX.writeFile(book, `cbt-marking-report-${reportExamId}.xlsx`);
  };
  return (
    <section
      className="mt-6 rounded-[24px] border border-amber-100 bg-amber-50/50 p-5 sm:p-7"
      aria-labelledby="cbt-review-title"
    >
      <h2 id="cbt-review-title" className="text-2xl font-black text-slate-900">
        CBT attempts & written-answer marking
      </h2>
      <p className="mt-1 text-sm text-slate-600">
        Review approved submissions, balance workloads, and record validated
        marks.
      </p>
      <div className="mt-5 grid gap-2 sm:grid-cols-2 lg:grid-cols-6">
        <Input
          placeholder="Class"
          value={className}
          onChange={e => {
            setClassName(e.target.value);
            setPage(1);
          }}
        />
        <Input
          placeholder="Subject"
          value={subjectName}
          onChange={e => {
            setSubjectName(e.target.value);
            setPage(1);
          }}
        />
        <Input
          type="date"
          value={dateStart}
          onChange={e => {
            setDateStart(e.target.value);
            setPage(1);
          }}
          aria-label="Start date"
        />
        <Input
          type="date"
          value={dateEnd}
          onChange={e => {
            setDateEnd(e.target.value);
            setPage(1);
          }}
          aria-label="End date"
        />
        <select
          value={sort}
          onChange={e => {
            setSort(e.target.value as "newest" | "oldest_pending");
            setPage(1);
          }}
          className="h-10 rounded-md border bg-white px-3 text-sm"
        >
          <option value="newest">Newest first</option>
          <option value="oldest_pending">Oldest pending first</option>
        </select>
        <select
          value={status}
          onChange={e => {
            setStatus(e.target.value);
            setPage(1);
          }}
          className="h-10 rounded-md border bg-white px-3 text-sm"
        >
          <option value="">All statuses</option>
          <option value="submitted">Submitted</option>
          <option value="reviewed">Reviewed</option>
        </select>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-3 rounded-xl bg-white p-3">
        <label className="flex items-center gap-2 text-sm font-bold">
          <input
            type="checkbox"
            checked={assignedOnly}
            onChange={e => {
              setAssignedOnly(e.target.checked);
              setPage(1);
            }}
          />{" "}
          Assigned reviewer queue
        </label>
        {user?.role === "admin" || user?.role === "super_admin" ? (
          <>
            <select
              multiple
              value={[]}
              onChange={e => {
                const ids = Array.from(e.target.selectedOptions).map(option =>
                  Number(option.value)
                );
                if (token && ids.length)
                  assign.mutate({ token, reviewerIds: ids });
              }}
              className="min-h-12 rounded-md border p-2 text-sm"
              aria-label="Assign pending attempts"
            >
              {reviewers.data?.map(reviewer => (
                <option key={reviewer.id} value={reviewer.id}>
                  {reviewer.name} ({reviewer.role})
                </option>
              ))}
            </select>
            <span className="text-xs text-slate-500">
              Select reviewers to distribute pending attempts.
            </span>
          </>
        ) : null}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2 rounded-xl bg-white p-3">
        <Input
          placeholder="New template name"
          value={templateTitle}
          onChange={e => setTemplateTitle(e.target.value)}
        />
        <Input
          placeholder="New template text"
          value={templateText}
          onChange={e => setTemplateText(e.target.value)}
        />
        <Button
          size="sm"
          disabled={!templateTitle || !templateText}
          onClick={() =>
            token &&
            createTemplate.mutate({
              token,
              title: templateTitle,
              text: templateText,
              shared: false,
            })
          }
        >
          Save template
        </Button>
        {templates.data?.map(template => (
          <span
            key={template.id}
            className="rounded-full bg-slate-100 px-2 py-1 text-xs"
          >
            <b>{template.title}</b>{" "}
            <button
              type="button"
              className="ml-1 text-sky-700"
              onClick={() => {
                const title = window.prompt("Template name", template.title);
                const text = window.prompt("Template text", template.text);
                if (token && title && text)
                  updateTemplate.mutate({
                    token,
                    templateId: template.id,
                    title,
                    text,
                    shared: true,
                  });
              }}
            >
              Edit
            </button>{" "}
            <button
              type="button"
              className="ml-1 text-red-700"
              onClick={() => {
                if (token && window.confirm("Delete template?"))
                  deleteTemplate.mutate({ token, templateId: template.id });
              }}
            >
              Delete
            </button>
          </span>
        ))}
      </div>
      {(user?.role === "admin" || user?.role === "super_admin") &&
      resetRequests.data?.length ? (
        <div className="mt-3 rounded-xl bg-white p-3">
          <p className="font-bold text-slate-900">
            Pending exam reset approvals
          </p>
          {resetRequests.data.map(request => (
            <div
              key={request.id}
              className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-amber-50 p-2 text-sm"
            >
              <span>
                {request.title} · Attempt #{request.attemptId} ·{" "}
                {request.reason}
              </span>
              <span className="flex gap-2">
                <Button
                  size="sm"
                  onClick={() =>
                    token &&
                    decideReset.mutate({
                      token,
                      requestId: request.id,
                      decision: "approve",
                    })
                  }
                >
                  Approve reset
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    token &&
                    decideReset.mutate({
                      token,
                      requestId: request.id,
                      decision: "reject",
                    })
                  }
                >
                  Reject
                </Button>
              </span>
            </div>
          ))}
        </div>
      ) : null}
      <div className="mt-3 flex flex-wrap items-center gap-2 rounded-xl bg-white p-3">
        <select
          value={reportExamId ?? ""}
          onChange={e => setReportExamId(Number(e.target.value) || null)}
          className="h-10 rounded-md border bg-white px-3 text-sm"
        >
          <option value="">Select exam report</option>
          {Array.from(
            new Map(items.map(item => [item.examId, item.title]))
          ).map(([id, title]) => (
            <option key={id} value={id}>
              {title}
            </option>
          ))}
        </select>
        <select
          value={reportStatus}
          onChange={e =>
            setReportStatus(e.target.value as "all" | "reviewed" | "pending")
          }
          className="h-10 rounded-md border bg-white px-3 text-sm"
          aria-label="XLSX report status filter"
        >
          <option value="all">All attempts</option>
          <option value="reviewed">Reviewed only</option>
          <option value="pending">Pending only</option>
        </select>
        <Button
          size="sm"
          variant="outline"
          disabled={!report.data}
          onClick={downloadXlsx}
        >
          Download XLSX
        </Button>
        <Button
          size="sm"
          variant="outline"
          disabled={!report.data}
          onClick={() => {
            const win = window.open("", "_blank");
            if (win && report.data) {
              win.document.write(
                `<h1>CBT marking report</h1><pre>${report.data.map(row => `${row.title} | Attempt ${row.attemptId} | ${row.score}/${row.totalMarks} | ${row.status}`).join("\n")}</pre>`
              );
              win.print();
            }
          }}
        >
          Print / PDF
        </Button>
      </div>
      {selectedKeys.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-2 rounded-xl bg-white p-3">
          <Input
            className="w-28"
            type="number"
            min="0"
            step="0.5"
            placeholder="Marks"
            value={bulkMarks}
            onChange={e => setBulkMarks(e.target.value)}
          />
          <select
            value={bulkFeedback}
            onChange={e => setBulkFeedback(e.target.value)}
            className="h-10 rounded-md border bg-white px-3 text-sm"
          >
            <option value="">Feedback template</option>
            {templates.data?.map(template => (
              <option key={template.id} value={template.text}>
                {template.title}
              </option>
            ))}
            {feedbackOptions.map(option => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          <Button
            size="sm"
            disabled={mark.isPending || !bulkMarks}
            onClick={() => void bulkMark()}
          >
            {mark.isPending ? "Saving…" : "Mark selected"}
          </Button>
        </div>
      )}
      {attempts.isLoading ? (
        <Skeleton className="mt-5 h-28 rounded-2xl" />
      ) : attempts.error ? (
        <p className="mt-5 text-sm text-red-700" role="alert">
          {attempts.error.message}
        </p>
      ) : items.length ? (
        <div className="mt-5 space-y-4">
          {items.map(attempt => (
            <article
              key={attempt.id}
              className="rounded-2xl border border-white bg-white p-4 shadow-sm"
            >
              <div className="flex flex-wrap justify-between gap-3">
                <div>
                  <h3 className="font-black text-slate-900">{attempt.title}</h3>
                  <p className="text-xs text-slate-500">
                    Attempt #{attempt.id} · {attempt.className} ·{" "}
                    {attempt.subjectName} ·{" "}
                    {new Date(attempt.submittedAt).toLocaleString()}
                  </p>
                  <p className="text-xs font-bold text-sky-700">
                    Assigned reviewer: {attempt.assignedReviewerName} ·
                    Workload: {attempt.assignedReviewerWorkload}
                  </p>
                </div>
                <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-black">
                  {attempt.score}/{attempt.totalMarks} · {attempt.percentage}%
                </span>
                {user?.role === "teacher" && attempt.status !== "reset" && (
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={requestReset.isPending}
                    onClick={() => {
                      if (
                        token &&
                        window.confirm(
                          "Reset this exam attempt so the student can retake it?"
                        )
                      )
                        requestReset.mutate({
                          token,
                          attemptId: attempt.id,
                          reason: "Student mistakenly submitted",
                        });
                    }}
                  >
                    Request reset
                  </Button>
                )}
              </div>
              <div className="mt-4 grid gap-3">
                {attempt.answers.map(answer => {
                  const key = `${attempt.id}:${answer.questionId}`;
                  return (
                    <div
                      key={answer.questionId}
                      className="rounded-xl bg-slate-50 p-3"
                    >
                      <label className="flex items-center gap-2 text-xs font-bold">
                        <input
                          type="checkbox"
                          checked={Boolean(selected[key])}
                          onChange={e =>
                            setSelected(current => ({
                              ...current,
                              [key]: e.target.checked,
                            }))
                          }
                        />{" "}
                        Select question {answer.questionId}
                      </label>
                      <p className="mt-2 font-bold text-slate-900">
                        {answer.questionText}
                      </p>
                      <p className="mt-1 text-sm text-slate-700">
                        Student answer: {answer.answer}
                      </p>
                      <p className="mt-1 text-xs font-bold text-amber-700">
                        Maximum marks: {answer.maxMarks}
                      </p>
                    </div>
                  );
                })}
              </div>
            </article>
          ))}
        </div>
      ) : (
        <p className="mt-5 rounded-2xl bg-white p-4 text-sm text-slate-600">
          No CBT attempts match these filters.
        </p>
      )}
      <div className="mt-5 flex items-center justify-between">
        <Button
          variant="outline"
          size="sm"
          disabled={page <= 1}
          onClick={() => setPage(value => value - 1)}
        >
          Previous
        </Button>
        <span className="text-xs font-bold text-slate-500">
          Page {attempts.data?.page ?? page} of {attempts.data?.totalPages ?? 1}
        </span>
        <Button
          variant="outline"
          size="sm"
          disabled={page >= (attempts.data?.totalPages ?? 1)}
          onClick={() => setPage(value => value + 1)}
        >
          Next
        </Button>
      </div>
    </section>
  );
}

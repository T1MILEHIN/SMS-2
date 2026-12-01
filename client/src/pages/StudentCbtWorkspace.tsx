import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { usePortalSession } from "@/contexts/PortalContext";
import { trpc } from "@/lib/trpc";
import { CheckCircle2, Clock3, Send, ShieldCheck, WifiOff } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

const formatTime = (seconds: number) =>
  `${Math.floor(seconds / 60)
    .toString()
    .padStart(2, "0")}:${(seconds % 60).toString().padStart(2, "0")}`;

export default function StudentCbtWorkspace() {
  const { token } = usePortalSession();
  const exams = trpc.portal.listStudentCbtExams.useQuery(
    { token: token ?? "" },
    { enabled: Boolean(token) }
  );
  const results = trpc.portal.listStudentCbtResults.useQuery(
    { token: token ?? "" },
    { enabled: Boolean(token) }
  );
  const [selectedExamId, setSelectedExamId] = useState<number | null>(null);
  const exam = trpc.portal.getStudentCbtExam.useQuery(
    { token: token ?? "", examId: selectedExamId ?? 0 },
    { enabled: Boolean(token && selectedExamId) }
  );
  const serverDraft = trpc.portal.getStudentCbtDraft.useQuery(
    { token: token ?? "", examId: selectedExamId ?? 0 },
    { enabled: Boolean(token && selectedExamId) }
  );
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [questionIndex, setQuestionIndex] = useState(0);
  const [remainingSeconds, setRemainingSeconds] = useState(0);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState<{
    status: string;
    score: number;
    totalMarks: number;
    percentage: number;
  } | null>(null);
  const cacheKey = selectedExamId ? `portal-cbt-draft-${selectedExamId}` : "";
  const submit = trpc.portal.submitStudentCbt.useMutation({
    onSuccess: response => {
      setSubmitted(response);
      if (cacheKey) localStorage.removeItem(cacheKey);
      void results.refetch();
    },
  });
  const syncDraft = trpc.portal.saveStudentCbtDraft.useMutation();
  const questions = exam.data?.questions ?? [];
  const currentQuestion = questions[questionIndex];
  const answeredCount = useMemo(
    () => Object.values(answers).filter(Boolean).length,
    [answers]
  );
  const [resumeAvailable, setResumeAvailable] = useState(false);
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator === "undefined" ? true : navigator.onLine
  );

  useEffect(() => {
    const online = () => setIsOnline(true);
    const offline = () => setIsOnline(false);
    window.addEventListener("online", online);
    window.addEventListener("offline", offline);
    return () => {
      window.removeEventListener("online", online);
      window.removeEventListener("offline", offline);
    };
  }, []);
  useEffect(() => {
    if (!exam.data || submitted) return;
    const cached = cacheKey ? localStorage.getItem(cacheKey) : null;
    const server = serverDraft.data;
    if (!cached && server) {
      setAnswers(
        Object.fromEntries(
          (server.answers as Array<{ questionId: number; answer: string }>).map(
            answer => [answer.questionId, answer.answer]
          )
        )
      );
      setQuestionIndex(server.questionIndex);
      setStartedAt(Date.now());
      setRemainingSeconds(server.remainingSeconds);
      setResumeAvailable(true);
      return;
    }
    if (cached) {
      try {
        const draft = JSON.parse(cached) as {
          answers?: Record<number, string>;
          questionIndex?: number;
          startedAt?: number;
          remainingSeconds?: number;
        };
        setAnswers(draft.answers ?? {});
        setQuestionIndex(draft.questionIndex ?? 0);
        setStartedAt(draft.startedAt ?? Date.now());
        setRemainingSeconds(
          draft.remainingSeconds ?? exam.data.durationMinutes * 60
        );
        setResumeAvailable(true);
        return;
      } catch {
        localStorage.removeItem(cacheKey);
      }
    }
    setRemainingSeconds(exam.data.durationMinutes * 60);
    setStartedAt(Date.now());
    setAnswers({});
    setQuestionIndex(0);
    setResumeAvailable(false);
  }, [exam.data, submitted, cacheKey, serverDraft.data]);
  useEffect(() => {
    if (!cacheKey || !startedAt || submitted) return;
    localStorage.setItem(
      cacheKey,
      JSON.stringify({ answers, questionIndex, startedAt, remainingSeconds })
    );
    if (token && selectedExamId) {
      const timer = window.setTimeout(
        () =>
          syncDraft.mutate({
            token,
            examId: selectedExamId,
            answers: Object.entries(answers).map(([questionId, answer]) => ({
              questionId: Number(questionId),
              answer,
            })),
            questionIndex,
            remainingSeconds,
          }),
        700
      );
      return () => window.clearTimeout(timer);
    }
  }, [
    answers,
    questionIndex,
    startedAt,
    remainingSeconds,
    submitted,
    cacheKey,
    token,
    selectedExamId,
  ]);
  useEffect(() => {
    if (!startedAt || submitted || remainingSeconds <= 0) return;
    const timer = window.setInterval(
      () => setRemainingSeconds(value => Math.max(0, value - 1)),
      1000
    );
    return () => window.clearInterval(timer);
  }, [startedAt, submitted, remainingSeconds]);
  useEffect(() => {
    if (
      startedAt &&
      remainingSeconds === 0 &&
      !submitted &&
      questions.length &&
      !submit.isPending
    )
      submit.mutate({
        token: token ?? "",
        examId: selectedExamId!,
        answers: Object.entries(answers).map(([questionId, answer]) => ({
          questionId: Number(questionId),
          answer,
        })),
        elapsedSeconds: Math.floor((Date.now() - startedAt) / 1000),
      });
  }, [
    remainingSeconds,
    startedAt,
    submitted,
    questions.length,
    submit,
    token,
    selectedExamId,
    answers,
  ]);

  const submitExam = () => {
    if (!token || !selectedExamId || !startedAt || submit.isPending) return;
    if (cacheKey) localStorage.removeItem(cacheKey);
    submit.mutate({
      token,
      examId: selectedExamId,
      answers: Object.entries(answers).map(([questionId, answer]) => ({
        questionId: Number(questionId),
        answer,
      })),
      elapsedSeconds: Math.floor((Date.now() - startedAt) / 1000),
    });
  };
  return (
    <section
      className="rounded-[24px] border border-sky-100 bg-white p-5 shadow-sm sm:p-7"
      aria-labelledby="student-cbt-title"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[.18em] text-sky-700">
            Assessment & examinations
          </p>
          <h2
            id="student-cbt-title"
            className="mt-2 text-2xl font-black text-slate-900"
          >
            CBT examination centre
          </h2>
          <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-600">
            Only examinations published after school approval appear here. Your
            answers are saved in this session and submitted for scoring when you
            finish.
          </p>
        </div>
        <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-2 text-xs font-black text-emerald-800">
          <ShieldCheck className="h-4 w-4" /> Approved content only
        </span>
      </div>
      {!selectedExamId && (
        <div className="mt-6 grid gap-4 lg:grid-cols-[1.15fr_.85fr]">
          <div className="rounded-2xl bg-sky-50/70 p-4">
            <h3 className="font-black text-slate-900">
              Available examinations
            </h3>
            {exams.isLoading ? (
              <Skeleton className="mt-3 h-24 rounded-xl" />
            ) : exams.error ? (
              <p className="mt-3 text-sm text-red-700" role="alert">
                {exams.error.message}
              </p>
            ) : exams.data?.length ? (
              <div className="mt-3 grid gap-3">
                {exams.data.map(item => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedExamId(item.id)}
                    className="rounded-2xl border border-white bg-white p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-black text-slate-900">
                          {item.title}
                        </p>
                        <p className="mt-1 text-xs font-semibold text-slate-500">
                          {item.subjectName} · {item.className}
                        </p>
                      </div>
                      <span className="rounded-full bg-sky-100 px-2 py-1 text-[10px] font-black text-sky-800">
                        {item.questionCount} questions
                      </span>
                    </div>
                    <p className="mt-3 flex items-center gap-2 text-xs font-bold text-slate-600">
                      <Clock3 className="h-4 w-4" /> {item.durationMinutes}{" "}
                      minutes · {item.totalMarks} marks
                    </p>
                  </button>
                ))}
              </div>
            ) : (
              <p className="mt-3 text-sm leading-6 text-slate-600">
                No approved CBT examinations are currently available. Your
                teacher’s questions must be approved and published by an
                administrator first.
              </p>
            )}
          </div>
          <div className="rounded-2xl border border-slate-100 p-4">
            <h3 className="font-black text-slate-900">My CBT status</h3>
            {results.isLoading ? (
              <Skeleton className="mt-3 h-20 rounded-xl" />
            ) : results.data?.length ? (
              <div className="mt-3 space-y-2">
                {results.data.slice(0, 6).map(result => (
                  <div key={result.id} className="rounded-xl bg-slate-50 p-3">
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-bold text-slate-800">{result.title}</p>
                      <span className="rounded-full bg-emerald-100 px-2 py-1 text-[10px] font-black uppercase text-emerald-800">
                        {result.status}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      {result.score}/{result.totalMarks} marks ·{" "}
                      {result.percentage}% ·{" "}
                      {new Date(result.submittedAt).toLocaleString()}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-3 text-sm leading-6 text-slate-600">
                No submitted CBT attempts yet.
              </p>
            )}
          </div>
        </div>
      )}
      {selectedExamId && exam.isLoading && (
        <Skeleton className="mt-6 h-72 rounded-2xl" />
      )}
      {selectedExamId && exam.error && (
        <p className="mt-6 text-sm text-red-700" role="alert">
          {exam.error.message}
        </p>
      )}
      {selectedExamId && exam.data && !submitted && (
        <div className="mt-6">
          {!isOnline && (
            <div
              className="mb-4 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-900"
              role="alert"
            >
              <WifiOff className="mt-0.5 h-5 w-5 shrink-0" />
              <div>
                <p className="font-black">Connection lost</p>
                <p>
                  Your answers continue saving locally. Reconnect immediately;
                  server synchronization will resume automatically when you are
                  back online.
                </p>
              </div>
            </div>
          )}
          {resumeAvailable && (
            <div
              className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900"
              role="status"
            >
              A saved draft was found for this exam. Your answers and remaining
              time have been restored so you can continue after a connection
              interruption.
            </div>
          )}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-slate-900 p-4 text-white">
            <div>
              <p className="font-black">{exam.data.title}</p>
              <p className="text-xs text-slate-300">
                {exam.data.subjectName} · {answeredCount}/{questions.length}{" "}
                answered
              </p>
            </div>
            <div
              className={`flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-black ${remainingSeconds <= 60 ? "bg-red-500" : "bg-white/10"}`}
            >
              <Clock3 className="h-4 w-4" /> {formatTime(remainingSeconds)}
            </div>
          </div>
          <div className="mt-4 h-2 rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-sky-600 transition-[width]"
              style={{
                width: `${questions.length ? ((questionIndex + 1) / questions.length) * 100 : 0}%`,
              }}
            />
          </div>
          {currentQuestion && (
            <div className="mt-5 rounded-2xl border border-slate-100 p-5">
              <div className="flex items-start justify-between gap-3">
                <p className="text-sm font-black text-slate-500">
                  Question {questionIndex + 1} of {questions.length}
                </p>
                <span className="rounded-full bg-amber-50 px-2 py-1 text-xs font-black text-amber-800">
                  {currentQuestion.marks} mark
                  {currentQuestion.marks === 1 ? "" : "s"}
                </span>
              </div>
              <h3 className="mt-4 text-lg font-black leading-7 text-slate-900">
                {currentQuestion.question}
              </h3>
              <div className="mt-5 grid gap-3">
                {currentQuestion.options.length ? (
                  currentQuestion.options.map(option => (
                    <label
                      key={option}
                      className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 text-sm font-semibold transition ${answers[currentQuestion.id] === option ? "border-sky-500 bg-sky-50" : "border-slate-200 hover:bg-slate-50"}`}
                    >
                      <input
                        type="radio"
                        name={`question-${currentQuestion.id}`}
                        checked={answers[currentQuestion.id] === option}
                        onChange={() =>
                          setAnswers(current => ({
                            ...current,
                            [currentQuestion.id]: option,
                          }))
                        }
                      />
                      {option}
                    </label>
                  ))
                ) : (
                  <textarea
                    value={answers[currentQuestion.id] ?? ""}
                    onChange={event =>
                      setAnswers(current => ({
                        ...current,
                        [currentQuestion.id]: event.target.value,
                      }))
                    }
                    className="min-h-32 rounded-xl border border-slate-200 p-3 text-sm"
                    placeholder="Type your answer"
                    aria-label={`Answer for question ${questionIndex + 1}`}
                  />
                )}
              </div>
              <div className="mt-6 flex flex-wrap justify-between gap-2">
                <Button
                  variant="outline"
                  onClick={() =>
                    setQuestionIndex(index => Math.max(0, index - 1))
                  }
                  disabled={questionIndex === 0}
                >
                  Previous
                </Button>
                <div className="flex gap-2">
                  {questionIndex < questions.length - 1 ? (
                    <Button
                      onClick={() =>
                        setQuestionIndex(index =>
                          Math.min(questions.length - 1, index + 1)
                        )
                      }
                    >
                      Next question
                    </Button>
                  ) : (
                    <Button
                      onClick={submitExam}
                      disabled={submit.isPending}
                      className="bg-emerald-600 hover:bg-emerald-700"
                    >
                      <Send className="mr-2 h-4 w-4" />
                      {submit.isPending ? "Submitting…" : "Submit examination"}
                    </Button>
                  )}
                </div>
              </div>
            </div>
          )}
          <Button
            variant="ghost"
            className="mt-3"
            onClick={() => {
              setSelectedExamId(null);
              setStartedAt(null);
            }}
          >
            Exit without submitting
          </Button>
        </div>
      )}
      {submitted && (
        <div className="mt-6 rounded-2xl border border-emerald-100 bg-emerald-50 p-6">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-1 h-6 w-6 text-emerald-700" />
            <div>
              <p className="text-xs font-black uppercase tracking-wide text-emerald-700">
                Submission received
              </p>
              <h3 className="mt-1 text-2xl font-black text-emerald-950">
                {submitted.percentage}% · {submitted.score}/
                {submitted.totalMarks}
              </h3>
              <p className="mt-2 text-sm leading-6 text-emerald-900">
                Your CBT attempt has been submitted successfully. The displayed
                score reflects automatically marked questions; any manually
                reviewed responses may be updated by the school.
              </p>
            </div>
          </div>
          <Button
            className="mt-5"
            onClick={() => {
              setSubmitted(null);
              setSelectedExamId(null);
              setStartedAt(null);
              void exams.refetch();
            }}
          >
            Return to examinations
          </Button>
        </div>
      )}
      {submit.error && (
        <p className="mt-3 text-sm text-red-700" role="alert">
          {submit.error.message}
        </p>
      )}
    </section>
  );
}

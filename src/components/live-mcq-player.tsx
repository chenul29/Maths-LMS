"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  RotateCcw,
  Send,
  XCircle,
} from "lucide-react";
import type { LivePaper, McqQuestion } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useLanguage } from "@/lib/i18n";

const OPTION_LETTERS = ["A", "B", "C", "D"];

function formatTimer(totalSeconds: number) {
  const safe = Math.max(0, totalSeconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function LiveMcqPlayer({
  paper,
  questions,
}: {
  paper: LivePaper;
  questions: McqQuestion[];
}) {
  const { t } = useLanguage();
  const [started, setStarted] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [secondsLeft, setSecondsLeft] = useState(paper.time_limit_minutes * 60);

  useEffect(() => {
    if (!started || submitted) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setSubmitted(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [started, submitted]);

  const score = useMemo(() => {
    return questions.reduce((acc, q) => {
      return acc + (answers[q.id] === q.correct_option ? 1 : 0);
    }, 0);
  }, [answers, questions]);

  const percentage =
    questions.length > 0 ? Math.round((score / questions.length) * 100) : 0;

  const answeredCount = Object.keys(answers).length;
  const currentQ = questions[currentIdx];

  function selectOption(questionId: string, optionIdx: number) {
    if (submitted) return;
    setAnswers((prev) => ({ ...prev, [questionId]: optionIdx }));
  }

  function handleRetry() {
    setAnswers({});
    setCurrentIdx(0);
    setSubmitted(false);
    setSecondsLeft(paper.time_limit_minutes * 60);
    setStarted(true);
  }

  if (questions.length === 0) {
    return (
      <Card className="animate-scale-in mx-auto max-w-2xl p-8 text-center">
        <h1 className="text-xl font-extrabold text-white">{paper.title_si}</h1>
        <p className="mt-2 text-sm text-slate-400">
          {t.mcq.emptyMessage}
        </p>
        <Button asChild variant="outline" className="mt-6">
          <Link href="/#papers">
            <ArrowLeft className="h-4 w-4" />
            {t.mcq.backToPapers}
          </Link>
        </Button>
      </Card>
    );
  }

  if (!started) {
    return (
      <Card className="animate-scale-in mx-auto max-w-2xl border-sky-400/20 bg-gradient-to-b from-[#102040] to-[#0b152a] p-6 text-center shadow-2xl shadow-black/45 sm:p-10">
        <Badge tone="gold" className="mb-3">
          Live MCQ Paper
        </Badge>
        <h1 className="text-2xl font-extrabold text-white sm:text-3xl">
          {paper.title_si}
        </h1>
        {paper.description_si && (
          <p className="mx-auto mt-2 max-w-lg text-sm text-slate-400 sm:text-base">
            {paper.description_si}
          </p>
        )}

        <div className="mx-auto mt-6 grid max-w-sm grid-cols-2 gap-3">
          <div className="rounded-2xl border border-white/10 bg-[#081226]/80 p-4">
            <p className="text-2xl font-extrabold text-sky-300">
              {questions.length}
            </p>
            <p className="text-xs font-semibold text-slate-400">
              {t.mcq.totalQuestions}
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-[#081226]/80 p-4">
            <p className="text-2xl font-extrabold text-amber-300">
              {paper.time_limit_minutes}
            </p>
            <p className="text-xs font-semibold text-slate-400">
              {t.mcq.timeMinutes}
            </p>
          </div>
        </div>

        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <Button size="lg" variant="accent" onClick={() => setStarted(true)}>
            {t.mcq.startQuiz}
            <ArrowRight className="h-4 w-4" />
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/#papers">
              <ArrowLeft className="h-4 w-4" />
              {t.mcq.goBack}
            </Link>
          </Button>
        </div>
      </Card>
    );
  }

  if (submitted) {
    const gradeLabel =
      percentage >= 75
        ? t.mcq.gradeA
        : percentage >= 65
        ? t.mcq.gradeB
        : percentage >= 50
        ? t.mcq.gradeC
        : t.mcq.gradePractice;

    return (
      <div className="animate-fade-up mx-auto max-w-3xl space-y-6">
        <Card className="relative overflow-hidden border-sky-400/30 bg-gradient-to-br from-[#0e224b] via-[#133270] to-[#0a1a3b] p-6 text-center text-white shadow-2xl sm:p-8">
          <div className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-amber-400/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-12 -left-12 h-44 w-44 rounded-full bg-sky-400/20 blur-3xl" />

          <div className="relative">
            <Award className="mx-auto mb-2 h-11 w-11 text-amber-300" />
            <p className="text-xs font-semibold uppercase tracking-wider text-sky-200">
              {t.mcq.resultsSummary}
            </p>
            <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">
              {gradeLabel}
            </h1>
            <p className="mt-3 text-4xl font-extrabold text-amber-300">
              {score} / {questions.length}
              <span className="ml-2 text-xl font-bold text-sky-200">
                ({percentage}%)
              </span>
            </p>

            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Button variant="accent" onClick={handleRetry}>
                <RotateCcw className="h-4 w-4" />
                {t.mcq.retry}
              </Button>
              <Button asChild variant="outline">
                <Link href="/#papers">
                  <ArrowLeft className="h-4 w-4" />
                  {t.mcq.goToPapers}
                </Link>
              </Button>
            </div>
          </div>
        </Card>

        <div className="space-y-4">
          <h2 className="text-lg font-extrabold text-white">
            {t.mcq.answerReview}
          </h2>
          {questions.map((q, idx) => {
            const picked = answers[q.id];
            const isCorrect = picked === q.correct_option;
            return (
              <Card
                key={q.id}
                className={`border p-5 ${
                  isCorrect
                    ? "border-emerald-400/30 bg-emerald-500/[0.06]"
                    : "border-rose-400/30 bg-rose-500/[0.06]"
                }`}
              >
                <div className="flex items-start gap-2.5">
                  {isCorrect ? (
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
                  ) : (
                    <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-slate-100 sm:text-base">
                      {idx + 1}. {q.question_text}
                    </p>
                    <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {q.options.map((opt, oIdx) => {
                        const isAnswer = oIdx === q.correct_option;
                        const isUserPick = oIdx === picked;
                        let style =
                          "border-white/10 bg-[#0b152a] text-slate-300";
                        if (isAnswer) {
                          style =
                            "border-emerald-400/60 bg-emerald-400/15 font-bold text-emerald-200";
                        } else if (isUserPick && !isAnswer) {
                          style =
                            "border-rose-400/60 bg-rose-500/15 font-semibold text-rose-200";
                        }
                        return (
                          <div
                            key={oIdx}
                            className={`rounded-xl border px-3 py-2 text-sm ${style}`}
                          >
                            <span className="mr-1.5 font-extrabold">
                              {OPTION_LETTERS[oIdx]}.
                            </span>
                            {opt}
                          </div>
                        );
                      })}
                    </div>
                    {q.explanation_si && (
                      <p className="mt-3 rounded-xl border border-white/10 bg-[#081226]/80 px-3 py-2 text-xs leading-relaxed text-slate-300">
                        <strong className="text-sky-300">{t.mcq.solutionLabel}</strong>{" "}
                        {q.explanation_si}
                      </p>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in mx-auto max-w-3xl space-y-5">
      {/* Top Status Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4 shadow-lg shadow-black/25">
        <div>
          <p className="text-xs font-semibold text-slate-400">
            {paper.title_si}
          </p>
          <p className="text-sm font-extrabold text-white">
            {t.mcq.questionProgress(currentIdx + 1, questions.length)}{" "}
            <span className="font-medium text-sky-300">
              {t.mcq.answeredCount(answeredCount)}
            </span>
          </p>
        </div>

        <div
          className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 font-mono text-sm font-extrabold ${
            secondsLeft <= 60
              ? "animate-pulse border-rose-400/50 bg-rose-500/15 text-rose-300"
              : "border-sky-400/30 bg-sky-400/10 text-sky-200"
          }`}
        >
          <Clock className="h-4 w-4" />
          {formatTimer(secondsLeft)}
        </div>
      </div>

      {/* Question Pills */}
      <div className="flex flex-wrap gap-2">
        {questions.map((q, idx) => {
          const isCurrent = idx === currentIdx;
          const isAnswered = answers[q.id] !== undefined;
          return (
            <button
              key={q.id}
              type="button"
              onClick={() => setCurrentIdx(idx)}
              className={`h-9 w-9 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                isCurrent
                  ? "bg-gradient-to-br from-blue-500 to-sky-400 text-[#060c1a] shadow-md shadow-sky-500/30"
                  : isAnswered
                  ? "border border-amber-400/45 bg-amber-400/15 text-amber-300"
                  : "border border-border bg-card text-slate-400 hover:border-sky-400/40 hover:text-white"
              }`}
            >
              {idx + 1}
            </button>
          );
        })}
      </div>

      {/* Active Question Card */}
      <Card
        key={currentQ.id}
        className="animate-fade-up border-sky-400/20 bg-gradient-to-b from-[#10203e] to-[#0c162b] p-6 shadow-xl shadow-black/35 sm:p-8"
      >
        <p className="text-lg font-extrabold leading-relaxed text-white sm:text-xl">
          {currentIdx + 1}. {currentQ.question_text}
        </p>

        <div className="mt-5 space-y-3">
          {currentQ.options.map((opt, oIdx) => {
            const selected = answers[currentQ.id] === oIdx;
            return (
              <button
                key={oIdx}
                type="button"
                onClick={() => selectOption(currentQ.id, oIdx)}
                className={`flex w-full items-center gap-3 rounded-2xl border p-4 text-left text-sm font-semibold transition-all duration-200 cursor-pointer sm:text-base ${
                  selected
                    ? "border-amber-400/70 bg-amber-400/12 text-white ring-2 ring-amber-400/25 shadow-md shadow-amber-500/10"
                    : "border-white/10 bg-[#0a1326] text-slate-200 hover:border-sky-400/45 hover:bg-[#11203d]"
                }`}
              >
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-xs font-extrabold transition ${
                    selected
                      ? "bg-amber-400 text-[#071124]"
                      : "bg-[#162749] text-sky-300"
                  }`}
                >
                  {OPTION_LETTERS[oIdx]}
                </span>
                <span>{opt}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-7 flex flex-wrap items-center justify-between gap-3">
          <Button
            variant="outline"
            disabled={currentIdx === 0}
            onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
          >
            <ArrowLeft className="h-4 w-4" />
            {t.mcq.prevQuestion}
          </Button>

          {currentIdx < questions.length - 1 ? (
            <Button
              variant="default"
              onClick={() =>
                setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))
              }
            >
              {t.mcq.nextQuestion}
              <ArrowRight className="h-4 w-4" />
            </Button>
          ) : (
            <Button variant="accent" onClick={() => setSubmitted(true)}>
              <Send className="h-4 w-4" />
              {t.mcq.submitAnswers}
            </Button>
          )}
        </div>
      </Card>

      {answeredCount === questions.length && currentIdx < questions.length - 1 && (
        <div className="animate-fade-up text-center">
          <Button variant="accent" size="lg" onClick={() => setSubmitted(true)}>
            <Send className="h-4 w-4" />
            {t.mcq.allDoneSubmit}
          </Button>
        </div>
      )}
    </div>
  );
}

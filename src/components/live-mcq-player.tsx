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
      <Card className="mx-auto max-w-2xl p-8 text-center">
        <h1 className="text-xl font-extrabold text-primary">{paper.title_si}</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          මෙම සජීවී ප්‍රශ්න පත්‍රයට තවමත් ප්‍රශ්න එක් කර නොමැත.
        </p>
        <Button asChild variant="outline" className="mt-6">
          <Link href="/#papers">
            <ArrowLeft className="h-4 w-4" />
            ප්‍රශ්න පත්‍ර වෙත ආපසු යන්න
          </Link>
        </Button>
      </Card>
    );
  }

  if (!started) {
    return (
      <Card className="mx-auto max-w-2xl border-primary/15 bg-white p-6 text-center shadow-lg sm:p-10">
        <Badge tone="orange" className="mb-3">
          Live MCQ Paper
        </Badge>
        <h1 className="text-2xl font-extrabold text-primary sm:text-3xl">
          {paper.title_si}
        </h1>
        {paper.description_si && (
          <p className="mx-auto mt-2 max-w-lg text-sm text-muted-foreground sm:text-base">
            {paper.description_si}
          </p>
        )}

        <div className="mx-auto mt-6 grid max-w-sm grid-cols-2 gap-3">
          <div className="rounded-2xl border border-border bg-secondary/50 p-4">
            <p className="text-2xl font-extrabold text-primary">
              {questions.length}
            </p>
            <p className="text-xs font-semibold text-muted-foreground">
              මුළු ප්‍රශ්න ගණන
            </p>
          </div>
          <div className="rounded-2xl border border-border bg-secondary/50 p-4">
            <p className="text-2xl font-extrabold text-accent">
              {paper.time_limit_minutes}
            </p>
            <p className="text-xs font-semibold text-muted-foreground">
              කාලය (මිනිත්තු)
            </p>
          </div>
        </div>

        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <Button size="lg" variant="accent" onClick={() => setStarted(true)}>
            පරීක්ෂණය ආරම්භ කරන්න
            <ArrowRight className="h-4 w-4" />
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/#papers">
              <ArrowLeft className="h-4 w-4" />
              ආපසු යන්න
            </Link>
          </Button>
        </div>
      </Card>
    );
  }

  if (submitted) {
    const gradeLabel =
      percentage >= 75
        ? "විශිෂ්ටයි! (A)"
        : percentage >= 65
        ? "ඉතා හොඳයි! (B)"
        : percentage >= 50
        ? "හොඳයි! (C)"
        : "තව පුහුණු වෙමු";

    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <Card className="overflow-hidden border-primary/15 bg-gradient-to-br from-primary via-[#9a1b1b] to-accent p-6 text-center text-white shadow-xl sm:p-8">
          <Award className="mx-auto mb-2 h-10 w-10 text-orange-200" />
          <p className="text-xs font-semibold uppercase tracking-wider text-orange-100">
            ප්‍රතිඵල සාරාංශය
          </p>
          <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">
            {gradeLabel}
          </h1>
          <p className="mt-3 text-4xl font-extrabold">
            {score} / {questions.length}
            <span className="ml-2 text-xl font-bold text-orange-100">
              ({percentage}%)
            </span>
          </p>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button variant="secondary" onClick={handleRetry}>
              <RotateCcw className="h-4 w-4" />
              නැවත උත්සාහ කරන්න
            </Button>
            <Button
              asChild
              variant="outline"
              className="border-white/40 bg-white/10 text-white hover:bg-white/20"
            >
              <Link href="/#papers">
                <ArrowLeft className="h-4 w-4" />
                ප්‍රශ්න පත්‍ර වෙත යන්න
              </Link>
            </Button>
          </div>
        </Card>

        <div className="space-y-4">
          <h2 className="text-lg font-extrabold text-primary">
            පිළිතුරු සමාලෝචනය
          </h2>
          {questions.map((q, idx) => {
            const picked = answers[q.id];
            const isCorrect = picked === q.correct_option;
            return (
              <Card
                key={q.id}
                className={`border p-5 ${
                  isCorrect ? "border-emerald-200 bg-emerald-50/40" : "border-red-200 bg-red-50/40"
                }`}
              >
                <div className="flex items-start gap-2.5">
                  {isCorrect ? (
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                  ) : (
                    <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-foreground sm:text-base">
                      {idx + 1}. {q.question_text}
                    </p>
                    <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {q.options.map((opt, oIdx) => {
                        const isAnswer = oIdx === q.correct_option;
                        const isUserPick = oIdx === picked;
                        let style = "border-border bg-white text-foreground/80";
                        if (isAnswer) {
                          style =
                            "border-emerald-400 bg-emerald-100 font-bold text-emerald-900";
                        } else if (isUserPick && !isAnswer) {
                          style =
                            "border-red-400 bg-red-100 font-semibold text-red-900";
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
                      <p className="mt-3 rounded-xl bg-white/80 px-3 py-2 text-xs leading-relaxed text-muted-foreground">
                        <strong className="text-primary">විසඳුම:</strong>{" "}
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
    <div className="mx-auto max-w-3xl space-y-5">
      {/* Top Status Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-white p-4 shadow-xs">
        <div>
          <p className="text-xs font-semibold text-muted-foreground">
            {paper.title_si}
          </p>
          <p className="text-sm font-extrabold text-primary">
            ප්‍රශ්නය {currentIdx + 1} / {questions.length}{" "}
            <span className="font-medium text-muted-foreground">
              (පිළිතුරු {answeredCount})
            </span>
          </p>
        </div>

        <div
          className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-extrabold ${
            secondsLeft <= 60
              ? "bg-red-100 text-red-700"
              : "bg-secondary text-primary"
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
              className={`h-9 w-9 rounded-xl text-xs font-extrabold transition cursor-pointer ${
                isCurrent
                  ? "bg-primary text-white shadow-sm"
                  : isAnswered
                  ? "bg-accent/20 text-accent ring-1 ring-accent/40"
                  : "border border-border bg-white text-muted-foreground hover:bg-secondary/60"
              }`}
            >
              {idx + 1}
            </button>
          );
        })}
      </div>

      {/* Active Question Card */}
      <Card className="border-primary/15 bg-white p-6 shadow-md sm:p-8">
        <p className="text-lg font-extrabold leading-relaxed text-foreground sm:text-xl">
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
                className={`flex w-full items-center gap-3 rounded-2xl border p-4 text-left text-sm font-semibold transition cursor-pointer sm:text-base ${
                  selected
                    ? "border-accent bg-accent/10 text-primary ring-2 ring-accent/30"
                    : "border-border bg-white text-foreground hover:border-accent/50 hover:bg-secondary/40"
                }`}
              >
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-xs font-extrabold ${
                    selected
                      ? "bg-accent text-white"
                      : "bg-secondary text-primary"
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
            පෙර ප්‍රශ්නය
          </Button>

          {currentIdx < questions.length - 1 ? (
            <Button
              variant="default"
              onClick={() =>
                setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))
              }
            >
              ඊළඟ ප්‍රශ්නය
              <ArrowRight className="h-4 w-4" />
            </Button>
          ) : (
            <Button variant="accent" onClick={() => setSubmitted(true)}>
              <Send className="h-4 w-4" />
              පිළිතුරු යවන්න
            </Button>
          )}
        </div>
      </Card>

      {answeredCount === questions.length && currentIdx < questions.length - 1 && (
        <div className="text-center">
          <Button variant="accent" size="lg" onClick={() => setSubmitted(true)}>
            <Send className="h-4 w-4" />
            සියලු ප්‍රශ්න අවසන් — පිළිතුරු යවන්න
          </Button>
        </div>
      )}
    </div>
  );
}

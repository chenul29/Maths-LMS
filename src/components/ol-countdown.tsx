"use client";

import { useEffect, useState } from "react";
import { CalendarDays, Flame, Target } from "lucide-react";
import { SITE_CONFIG } from "@/lib/site-config";
import type { OlYear } from "@/lib/types";

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  expired: boolean;
}

function calcTimeLeft(targetIso: string): TimeLeft {
  const diff = new Date(targetIso).getTime() - Date.now();
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, expired: true };
  }
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { days, hours, minutes, seconds, expired: false };
}

function pad(n: number) {
  return String(n).padStart(2, "0");
}

export function OlCountdown({ olYear }: { olYear: OlYear }) {
  const target =
    SITE_CONFIG.olExamDates[olYear] ?? SITE_CONFIG.olExamDates["2026"];
  const [timeLeft, setTimeLeft] = useState<TimeLeft | null>(null);

  useEffect(() => {
    setTimeLeft(calcTimeLeft(target.iso));
    const timer = setInterval(() => {
      setTimeLeft(calcTimeLeft(target.iso));
    }, 1000);
    return () => clearInterval(timer);
  }, [target.iso]);

  const boxes = [
    { label: "දින", value: timeLeft ? String(timeLeft.days) : "--" },
    { label: "පැය", value: timeLeft ? pad(timeLeft.hours) : "--" },
    { label: "මිනිත්තු", value: timeLeft ? pad(timeLeft.minutes) : "--" },
    { label: "තත්පර", value: timeLeft ? pad(timeLeft.seconds) : "--" },
  ];

  const urgencyNote =
    timeLeft && !timeLeft.expired
      ? timeLeft.days <= 60
        ? "අවසාන කාලසීමාව! දිනපතා පසුගිය විභාග ප්‍රශ්න පත්‍ර පුහුණු වන්න."
        : "දිනපතා සුළු වේලාවක් හෝ ගණිතය පුහුණු වෙමින් A+ ඉලක්කයට යමු!"
      : "ඔබේ විභාග සූදානමට සුබ පැතුම්!";

  return (
    <div className="animate-fade-up relative overflow-hidden rounded-3xl border border-sky-400/25 bg-gradient-to-br from-[#0e2046] via-[#122e66] to-[#0a1836] p-5 text-white shadow-xl shadow-black/40 sm:p-6">
      <div className="animate-pulse-glow pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-sky-400/20 blur-3xl" />
      <div className="animate-pulse-glow delay-300 pointer-events-none absolute -bottom-10 -left-10 h-40 w-40 rounded-full bg-amber-400/15 blur-3xl" />

      <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/30 bg-sky-400/12 px-3 py-1 text-xs font-semibold text-sky-200 backdrop-blur-xs">
            <Target className="h-3.5 w-3.5 text-amber-300" />
            {olYear} O/L ගණිතය විභාගයට ඉතිරි කාලය
          </div>
          <p className="flex items-center gap-1.5 text-xs text-slate-300">
            <CalendarDays className="h-3.5 w-3.5 text-sky-400" />
            ඉලක්කගත දිනය: <span className="font-bold text-white">{target.label_si}</span>
          </p>
          <p className="flex items-center gap-1.5 pt-1 text-xs font-medium text-amber-200/95">
            <Flame className="h-3.5 w-3.5 shrink-0 text-amber-400" />
            {urgencyNote}
          </p>
        </div>

        {timeLeft?.expired ? (
          <div className="rounded-2xl border border-amber-400/30 bg-amber-400/10 px-5 py-3 text-center backdrop-blur-xs">
            <p className="text-lg font-extrabold text-amber-300">විභාග දිනය උදා වී ඇත!</p>
            <p className="text-xs text-slate-200">ඔබට විශිෂ්ට ජයග්‍රහණයක්!</p>
          </div>
        ) : (
          <div className="grid grid-cols-4 gap-2 sm:gap-3">
            {boxes.map((box) => (
              <div
                key={box.label}
                className="min-w-[64px] rounded-2xl border border-white/15 bg-[#071124]/65 px-2.5 py-2.5 text-center backdrop-blur-md transition hover:border-sky-400/45 sm:min-w-[80px] sm:px-3 sm:py-3"
              >
                <p className="font-mono text-2xl font-extrabold leading-none tracking-tight text-amber-300 sm:text-3xl">
                  {box.value}
                </p>
                <p className="mt-1.5 text-[10px] font-semibold uppercase tracking-wide text-sky-200/85 sm:text-[11px]">
                  {box.label}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

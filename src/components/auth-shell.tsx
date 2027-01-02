"use client";

import Link from "next/link";
import { ArrowLeft, BookOpenCheck } from "lucide-react";
import { LanguageToggle } from "@/components/language-toggle";
import { SITE_CONFIG } from "@/lib/site-config";
import { useLanguage } from "@/lib/i18n";

export function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  const { t } = useLanguage();

  return (
    <div className="relative min-h-screen overflow-hidden bg-background px-4 py-6 sm:py-12">
      {/* Background coordinate grid & ambient orbs */}
      <div className="hero-math-grid pointer-events-none absolute inset-0 opacity-70" />
      <div className="animate-pulse-glow pointer-events-none absolute -left-24 top-10 h-80 w-80 rounded-full bg-blue-600/20 blur-3xl" />
      <div className="animate-pulse-glow delay-300 pointer-events-none absolute -right-24 bottom-10 h-80 w-80 rounded-full bg-sky-400/15 blur-3xl" />
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-400/5 blur-3xl" />

      <div className="relative mx-auto max-w-md">
        <div className="animate-fade-in mb-6 flex items-center justify-between gap-2">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-300 transition hover:text-sky-300"
          >
            <ArrowLeft className="h-4 w-4" />
            {t.nav.backToHome}
          </Link>
          <div className="flex items-center gap-2.5">
            <LanguageToggle />
            <Link href="/" className="group hidden items-center gap-2 sm:flex">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-[#2563eb] via-[#38bdf8] to-[#f59e0b] text-[#060c1a] shadow-md shadow-sky-500/20 transition group-hover:scale-105">
                <BookOpenCheck className="h-4 w-4 stroke-[2.3]" />
              </span>
              <span className="text-sm font-extrabold text-white">
                {SITE_CONFIG.brandName}
              </span>
            </Link>
          </div>
        </div>

        <div className="animate-scale-in glass-panel rounded-3xl p-6 shadow-2xl shadow-black/50 sm:p-8">
          <div className="mb-6 text-center">
            <h1 className="text-2xl font-extrabold tracking-tight text-white">
              {title}
            </h1>
            <p className="mt-1.5 text-sm text-slate-400">{subtitle}</p>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}

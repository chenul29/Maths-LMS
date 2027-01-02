"use client";

import Link from "next/link";
import { ArrowRight, BookOpenCheck, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LanguageToggle } from "@/components/language-toggle";
import { SITE_CONFIG } from "@/lib/site-config";
import { useLanguage } from "@/lib/i18n";

export function SiteHeader() {
  const { t } = useLanguage();

  const navItems = [
    { href: "/#quick-learn", label: t.nav.quickLearn },
    { href: "/#centers", label: t.nav.centers },
    { href: "/#about", label: t.nav.about },
    { href: "/#papers", label: t.nav.papers },
    { href: "/#contact", label: t.nav.contact },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#060c1a]/82 backdrop-blur-xl transition-colors">
      <div className="mx-auto flex h-18 max-w-6xl items-center justify-between gap-2 px-3 sm:gap-4 sm:px-6">
        <Link href="/" className="group flex min-w-0 shrink items-center gap-2 sm:gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#2563eb] via-[#38bdf8] to-[#f59e0b] text-[#060c1a] shadow-md shadow-sky-500/25 transition-transform duration-200 group-hover:scale-105 group-hover:-rotate-3 sm:h-10 sm:w-10">
            <BookOpenCheck className="h-4.5 w-4.5 stroke-[2.3] sm:h-5 sm:w-5" />
          </span>
          <div className="min-w-0 leading-tight">
            <p className="truncate text-sm font-extrabold tracking-tight text-white transition-colors group-hover:text-sky-300 sm:text-base">
              {SITE_CONFIG.brandName}
            </p>
            <p className="hidden truncate text-[11px] font-medium text-slate-400 sm:block">
              {SITE_CONFIG.brandTagline}
            </p>
          </div>
        </Link>

        <nav className="hidden items-center gap-6 text-sm font-semibold text-slate-300 lg:flex xl:gap-7">
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="relative whitespace-nowrap py-1 transition-colors hover:text-sky-300 after:absolute after:bottom-0 after:left-0 after:h-[2px] after:w-0 after:rounded-full after:bg-gradient-to-r after:from-sky-400 after:to-amber-400 after:transition-all after:duration-200 hover:after:w-full"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <LanguageToggle />
          <Button
            asChild
            variant="ghost"
            size="sm"
            className="hidden rounded-xl text-slate-200 hover:text-amber-300 xl:inline-flex"
          >
            <Link href="/register">
              <UserPlus className="h-3.5 w-3.5" />
              <span>{t.nav.register}</span>
            </Link>
          </Button>
          <Button asChild variant="default" size="sm" className="rounded-xl px-3 sm:px-4">
            <Link href="/login">
              <span className="whitespace-nowrap text-xs sm:text-sm">{t.nav.studentLogin}</span>
              <ArrowRight className="hidden h-3.5 w-3.5 sm:block" />
            </Link>
          </Button>
        </div>
      </div>
    </header>
  );
}

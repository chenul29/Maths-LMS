"use client";

import Link from "next/link";
import { ArrowRight, BookOpenCheck, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SITE_CONFIG } from "@/lib/site-config";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#060c1a]/82 backdrop-blur-xl transition-colors">
      <div className="mx-auto flex h-18 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="group flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#2563eb] via-[#38bdf8] to-[#f59e0b] text-[#060c1a] shadow-md shadow-sky-500/25 transition-transform duration-200 group-hover:scale-105 group-hover:-rotate-3">
            <BookOpenCheck className="h-5 w-5 stroke-[2.3]" />
          </span>
          <div className="leading-tight">
            <p className="text-sm font-extrabold tracking-tight text-white transition-colors group-hover:text-sky-300 sm:text-base">
              {SITE_CONFIG.brandName}
            </p>
            <p className="text-[11px] font-medium text-slate-400">
              {SITE_CONFIG.brandTagline}
            </p>
          </div>
        </Link>

        <nav className="hidden items-center gap-7 text-sm font-semibold text-slate-300 md:flex">
          {[
            { href: "/#quick-learn", label: "ක්ෂණික ඉගෙනුම්" },
            { href: "/#centers", label: "මධ්‍යස්ථාන" },
            { href: "/#about", label: "ගුරුතුමා" },
            { href: "/#papers", label: "ප්‍රශ්න පත්‍ර" },
            { href: "/#contact", label: "සම්බන්ධ වන්න" },
          ].map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="relative py-1 transition-colors hover:text-sky-300 after:absolute after:bottom-0 after:left-0 after:h-[2px] after:w-0 after:rounded-full after:bg-gradient-to-r after:from-sky-400 after:to-amber-400 after:transition-all after:duration-200 hover:after:w-full"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Button
            asChild
            variant="ghost"
            size="sm"
            className="hidden rounded-xl text-slate-200 hover:text-amber-300 lg:inline-flex"
          >
            <Link href="/register">
              <UserPlus className="h-3.5 w-3.5" />
              <span>ලියාපදිංචි වන්න</span>
            </Link>
          </Button>
          <Button asChild variant="default" size="sm" className="rounded-xl px-4">
            <Link href="/login">
              <span>ශිෂ්‍ය පිවිසුම</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
        </div>
      </div>
    </header>
  );
}

"use client";

import Link from "next/link";
import { BookOpenCheck, LogIn, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SITE_CONFIG } from "@/lib/site-config";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-[#fff9f4]/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-accent text-white shadow-xs">
            <BookOpenCheck className="h-5 w-5" />
          </span>
          <div className="leading-tight">
            <p className="text-sm font-extrabold text-primary sm:text-base">
              {SITE_CONFIG.brandName}
            </p>
            <p className="text-[11px] font-medium text-muted-foreground">
              {SITE_CONFIG.brandTagline}
            </p>
          </div>
        </Link>

        <nav className="hidden items-center gap-6 text-sm font-semibold text-foreground/80 md:flex">
          <a href="/#quick-learn" className="transition hover:text-accent">
            ක්ෂණික ඉගෙනුම්
          </a>
          <a href="/#papers" className="transition hover:text-accent">
            ප්‍රශ්න පත්‍ර
          </a>
          <a href="/#about" className="transition hover:text-accent">
            ගුරුතුමා
          </a>
          <a href="/#contact" className="transition hover:text-accent">
            සම්බන්ධ වන්න
          </a>
        </nav>

        <div className="flex items-center gap-2">
          <Button asChild variant="outline" size="sm" className="rounded-xl">
            <Link href="/login">
              <LogIn className="h-3.5 w-3.5" />
              <span>පිවිසෙන්න</span>
            </Link>
          </Button>
          <Button
            asChild
            variant="accent"
            size="sm"
            className="hidden rounded-xl sm:inline-flex"
          >
            <Link href="/register">
              <UserPlus className="h-3.5 w-3.5" />
              <span>ලියාපදිංචි වන්න</span>
            </Link>
          </Button>
        </div>
      </div>
    </header>
  );
}

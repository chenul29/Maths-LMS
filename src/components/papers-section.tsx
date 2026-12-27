"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  ExternalLink,
  FileCheck2,
  FileText,
  HelpCircle,
  PlayCircle,
  Sparkles,
} from "lucide-react";
import type { LivePaperWithCount, Paper, PaperCategory } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const PAPER_CATEGORY_LABELS: Record<PaperCategory | "all", string> = {
  all: "සියල්ල",
  past_paper: "පසුගිය විභාග",
  model_paper: "ආදර්ශ පත්‍ර",
  term_paper: "වාර විභාග",
  tutorial: "නිබන්ධන",
};

const GRADE_BADGE_LABEL: Record<Paper["grade"], string> = {
  all: "සියලු ශ්‍රේණි",
  "11": "11 ශ්‍රේණිය (O/L)",
  "10": "10 ශ්‍රේණිය",
  "9": "9 ශ්‍රේණිය",
};

export function PapersSection({
  papers,
  livePapers,
}: {
  papers: Paper[];
  livePapers: LivePaperWithCount[];
}) {
  const [activeTab, setActiveTab] = useState<"download" | "live">("download");
  const [categoryFilter, setCategoryFilter] = useState<PaperCategory | "all">(
    "all"
  );
  const [yearFilter, setYearFilter] = useState<string>("all");

  const availableYears = useMemo(() => {
    const base =
      categoryFilter === "all"
        ? papers
        : papers.filter((p) => p.category === categoryFilter);
    const years = Array.from(
      new Set(base.map((p) => p.year).filter((y): y is string => Boolean(y)))
    );
    return years.sort((a, b) => Number(b) - Number(a));
  }, [papers, categoryFilter]);

  const filteredPapers = useMemo(() => {
    const byCategory =
      categoryFilter === "all"
        ? papers
        : papers.filter((p) => p.category === categoryFilter);
    const byYear =
      yearFilter === "all"
        ? byCategory
        : byCategory.filter((p) => p.year === yearFilter);
    return [...byYear].sort((a, b) => {
      const ya = a.year ? Number(a.year) : 0;
      const yb = b.year ? Number(b.year) : 0;
      if (yb !== ya) return yb - ya;
      return (b.created_at || "").localeCompare(a.created_at || "");
    });
  }, [papers, categoryFilter, yearFilter]);

  const hasPastPaperCredits = useMemo(
    () =>
      filteredPapers.some(
        (p) => p.category === "past_paper" && p.source_name
      ),
    [filteredPapers]
  );

  const trackRef = useRef<HTMLDivElement | null>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const [activeSlide, setActiveSlide] = useState(0);

  const updateScrollState = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 8);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 8);
    const firstCard = el.firstElementChild as HTMLElement | null;
    if (firstCard) {
      const step = firstCard.offsetWidth + 16; // gap-4
      const idx = Math.round(el.scrollLeft / step);
      setActiveSlide(Math.max(0, Math.min(idx, filteredPapers.length - 1)));
    }
  }, [filteredPapers.length]);

  useEffect(() => {
    const el = trackRef.current;
    if (el) {
      el.scrollTo({ left: 0, behavior: "auto" });
    }
    const id = requestAnimationFrame(updateScrollState);
    window.addEventListener("resize", updateScrollState);
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener("resize", updateScrollState);
    };
  }, [categoryFilter, yearFilter, activeTab, filteredPapers.length, updateScrollState]);

  const scrollCarousel = (direction: "prev" | "next") => {
    const el = trackRef.current;
    if (!el) return;
    const distance = Math.max(el.clientWidth * 0.85, 280);
    el.scrollBy({
      left: direction === "next" ? distance : -distance,
      behavior: "smooth",
    });
  };

  return (
    <div>
      {/* Main Switcher Tabs */}
      <div className="mb-6 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setActiveTab("download")}
          className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold transition cursor-pointer ${
            activeTab === "download"
              ? "bg-primary text-white shadow-sm"
              : "border border-border bg-white text-foreground hover:bg-secondary/70"
          }`}
        >
          <Download className="h-4 w-4" />
          ප්‍රශ්න පත්‍ර බාගත කිරීම ({papers.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("live")}
          className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold transition cursor-pointer ${
            activeTab === "live"
              ? "bg-accent text-white shadow-sm"
              : "border border-border bg-white text-foreground hover:bg-secondary/70"
          }`}
        >
          <Sparkles className="h-4 w-4" />
          සජීවී MCQ පත්‍ර ({livePapers.length})
        </button>
      </div>

      {activeTab === "download" ? (
        <>
          {/* Category Filters */}
          <div className="mb-3 flex gap-2 overflow-x-auto pb-1">
            {(
              ["all", "past_paper", "model_paper", "term_paper", "tutorial"] as const
            ).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setCategoryFilter(cat);
                  setYearFilter("all");
                }}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  categoryFilter === cat
                    ? "bg-accent/15 text-accent ring-1 ring-accent/40"
                    : "border border-border bg-white text-muted-foreground hover:text-foreground"
                }`}
              >
                {PAPER_CATEGORY_LABELS[cat]}
              </button>
            ))}
          </div>

          {/* Year Filter Chips */}
          {availableYears.length > 1 && (
            <div className="mb-5 flex items-center gap-1.5 overflow-x-auto pb-1">
              <span className="shrink-0 pr-1 text-[11px] font-bold text-muted-foreground">
                වර්ෂය:
              </span>
              <button
                type="button"
                onClick={() => setYearFilter("all")}
                className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-bold transition cursor-pointer ${
                  yearFilter === "all"
                    ? "bg-primary text-white"
                    : "border border-border bg-white text-muted-foreground hover:text-foreground"
                }`}
              >
                සියල්ල
              </button>
              {availableYears.map((yr) => (
                <button
                  key={yr}
                  type="button"
                  onClick={() => setYearFilter(yr)}
                  className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-bold transition cursor-pointer ${
                    yearFilter === yr
                      ? "bg-primary text-white"
                      : "border border-border bg-white text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {yr}
                </button>
              ))}
            </div>
          )}

          {filteredPapers.length === 0 ? (
            <Card className="p-8 text-center text-sm text-muted-foreground">
              මෙම වර්ගයේ ප්‍රශ්න පත්‍ර තවමත් එක් කර නොමැත.
            </Card>
          ) : (
            <div className="relative">
              {/* Carousel Header Controls */}
              {filteredPapers.length > 1 && (
                <div className="mb-3 flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-muted-foreground">
                    ප්‍රශ්න පත්‍ර{" "}
                    <span className="font-bold text-foreground">
                      {activeSlide + 1} / {filteredPapers.length}
                    </span>
                    <span className="ml-2 hidden text-[11px] font-normal sm:inline">
                      ← පසෙකට ස්වයිප් කරන්න හෝ ඊතල භාවිතා කරන්න →
                    </span>
                  </p>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => scrollCarousel("prev")}
                      disabled={!canScrollLeft}
                      aria-label="පෙර ප්‍රශ්න පත්‍ර"
                      className="flex h-9 w-9 items-center justify-center rounded-full border border-border bg-white text-foreground shadow-xs transition hover:border-primary hover:text-primary disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
                    >
                      <ChevronLeft className="h-4.5 w-4.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => scrollCarousel("next")}
                      disabled={!canScrollRight}
                      aria-label="ඊළඟ ප්‍රශ්න පත්‍ර"
                      className="flex h-9 w-9 items-center justify-center rounded-full border border-border bg-white text-foreground shadow-xs transition hover:border-primary hover:text-primary disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
                    >
                      <ChevronRight className="h-4.5 w-4.5" />
                    </button>
                  </div>
                </div>
              )}

              {/* Carousel Track */}
              <div
                ref={trackRef}
                onScroll={updateScrollState}
                className="-mx-1 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth px-1 pb-3 pt-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              >
                {filteredPapers.map((paper) => (
                  <Card
                    key={paper.id}
                    className="flex w-[86%] shrink-0 snap-start flex-col justify-between border-border bg-white p-5 transition hover:border-accent/40 hover:shadow-md sm:w-[calc(50%-8px)] lg:w-[calc(33.333%-11px)]"
                  >
                    <div>
                      <div className="mb-3 flex flex-wrap items-center gap-2">
                        <Badge tone="orange">
                          {PAPER_CATEGORY_LABELS[paper.category]}
                        </Badge>
                        <Badge tone="red">{GRADE_BADGE_LABEL[paper.grade]}</Badge>
                        {paper.year && (
                          <span className="rounded-full bg-muted px-2.5 py-0.5 text-[11px] font-bold text-muted-foreground">
                            {paper.year}
                          </span>
                        )}
                      </div>

                      <div className="flex items-start gap-2.5">
                        <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                          <FileText className="h-4.5 w-4.5" />
                        </span>
                        <div className="min-w-0">
                          <h3 className="text-base font-bold leading-snug text-foreground">
                            {paper.title_si}
                          </h3>
                          {paper.description_si && (
                            <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                              {paper.description_si}
                            </p>
                          )}
                        </div>
                      </div>

                      {paper.source_name && (
                        <p className="mt-3 flex items-center gap-1 text-[11px] text-muted-foreground">
                          <span>මූලාශ්‍රය:</span>
                          {paper.source_url ? (
                            <a
                              href={paper.source_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-0.5 font-semibold text-primary underline-offset-2 hover:text-accent hover:underline"
                            >
                              {paper.source_name}
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          ) : (
                            <span className="font-semibold text-foreground/80">
                              {paper.source_name}
                            </span>
                          )}
                        </p>
                      )}
                    </div>

                    <div className="mt-5 flex flex-wrap gap-2">
                      <Button asChild size="sm" variant="default" className="flex-1">
                        <a
                          href={paper.file_url}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <Download className="h-4 w-4" />
                          බාගත කරන්න
                        </a>
                      </Button>
                      {paper.answer_url && (
                        <Button asChild size="sm" variant="outline">
                          <a
                            href={paper.answer_url}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <FileCheck2 className="h-4 w-4 text-emerald-700" />
                            පිළිතුරු
                          </a>
                        </Button>
                      )}
                    </div>
                  </Card>
                ))}
              </div>

              {/* Pagination Dots */}
              {filteredPapers.length > 1 && (
                <div className="mt-2 flex items-center justify-center gap-1.5">
                  {filteredPapers.map((paper, idx) => (
                    <button
                      key={paper.id}
                      type="button"
                      aria-label={`පත්‍රය ${idx + 1}`}
                      onClick={() => {
                        const el = trackRef.current;
                        const child = el?.children[idx] as HTMLElement | undefined;
                        if (el && child) {
                          el.scrollTo({
                            left: child.offsetLeft - 4,
                            behavior: "smooth",
                          });
                        }
                      }}
                      className={`h-2 rounded-full transition-all cursor-pointer ${
                        idx === activeSlide
                          ? "w-6 bg-primary"
                          : "w-2 bg-border hover:bg-muted-foreground/50"
                      }`}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {hasPastPaperCredits && (
            <div className="mt-6 rounded-2xl border border-border/80 bg-white/80 px-4 py-3 text-center text-xs leading-relaxed text-muted-foreground">
              පසුගිය විභාග ප්‍රශ්න පත්‍ර හා ලකුණු ලබා දෙන පටිපාටිවල මුල් හිමිකම{" "}
              <span className="font-semibold text-foreground">
                ශ්‍රී ලංකා විභාග දෙපාර්තමේන්තුව (Department of Examinations, Sri Lanka)
              </span>{" "}
              සතුය. බාගත කිරීමේ සබැඳි සපයා දෙනු ලබන්නේ{" "}
              <a
                href="https://pastpapers.wiki/o-l-mathematics-past-papers-and-answers-in-sinhala-medium-new/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-primary underline underline-offset-2 hover:text-accent"
              >
                Past Papers WiKi
              </a>{" "}
              වෙබ් අඩවියට ස්තූතිපූර්වකවය.
            </div>
          )}
        </>
      ) : (
        <>
          {livePapers.length === 0 ? (
            <Card className="p-8 text-center text-sm text-muted-foreground">
              සජීවී MCQ ප්‍රශ්න පත්‍ර තවමත් එක් කර නොමැත.
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {livePapers.map((lp) => (
                <Card
                  key={lp.id}
                  className="flex flex-col justify-between border-accent/25 bg-gradient-to-br from-white via-[#fffaf5] to-[#ffedd5]/50 p-5 transition hover:border-accent hover:shadow-md"
                >
                  <div>
                    <div className="mb-3 flex flex-wrap items-center gap-2">
                      <Badge tone="orange">Live MCQ</Badge>
                      <Badge tone="red">{GRADE_BADGE_LABEL[lp.grade]}</Badge>
                    </div>

                    <h3 className="text-lg font-extrabold leading-snug text-primary">
                      {lp.title_si}
                    </h3>
                    {lp.description_si && (
                      <p className="mt-1.5 line-clamp-2 text-sm text-muted-foreground">
                        {lp.description_si}
                      </p>
                    )}

                    <div className="mt-4 flex items-center gap-4 text-xs font-semibold text-foreground/80">
                      <span className="inline-flex items-center gap-1">
                        <HelpCircle className="h-4 w-4 text-accent" />
                        ප්‍රශ්න {lp.question_count}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-4 w-4 text-primary" />
                        මිනිත්තු {lp.time_limit_minutes}
                      </span>
                    </div>
                  </div>

                  <div className="mt-5">
                    {lp.question_count === 0 ? (
                      <Button variant="accent" className="w-full" disabled>
                        <PlayCircle className="h-4 w-4" />
                        ප්‍රශ්න තවමත් එක් කර නැත
                      </Button>
                    ) : (
                      <Button asChild variant="accent" className="w-full">
                        <Link href={`/papers/${lp.id}`}>
                          <PlayCircle className="h-4 w-4" />
                          දැන් ආරම්භ කරන්න
                          <ArrowRight className="h-4 w-4" />
                        </Link>
                      </Button>
                    )}
                  </div>
                </Card>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

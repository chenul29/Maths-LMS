"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Clock,
  Download,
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

  const filteredPapers = useMemo(() => {
    if (categoryFilter === "all") return papers;
    return papers.filter((p) => p.category === categoryFilter);
  }, [papers, categoryFilter]);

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
          <div className="mb-5 flex gap-2 overflow-x-auto pb-1">
            {(
              ["all", "past_paper", "model_paper", "term_paper", "tutorial"] as const
            ).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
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

          {filteredPapers.length === 0 ? (
            <Card className="p-8 text-center text-sm text-muted-foreground">
              මෙම වර්ගයේ ප්‍රශ්න පත්‍ර තවමත් එක් කර නොමැත.
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filteredPapers.map((paper) => (
                <Card
                  key={paper.id}
                  className="flex flex-col justify-between border-border bg-white p-5 transition hover:border-accent/40 hover:shadow-md"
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

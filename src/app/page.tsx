import Link from "next/link";
import {
  ArrowRight,
  Phone,
  Mail,
  MapPin,
  Clock,
  MessageCircle,
  PlayCircle,
  Sparkles,
  GraduationCap,
  Award,
  Youtube,
  Facebook,
  FileText,
} from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { QuickLearnGrid } from "@/components/quick-learn-grid";
import { PapersSection } from "@/components/papers-section";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { SITE_CONFIG } from "@/lib/site-config";
import {
  DEMO_LESSONS,
  DEMO_LIVE_PAPERS,
  DEMO_MCQ_QUESTIONS,
  DEMO_PAPERS,
} from "@/lib/demo-data";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Lesson, LivePaper, LivePaperWithCount, Paper } from "@/lib/types";

export const dynamic = "force-dynamic";

async function getQuickLearnLessons(): Promise<Lesson[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return DEMO_LESSONS.filter((l) => l.is_quick_learn);
  }

  const { data, error } = await supabase
    .from("lessons")
    .select("*")
    .eq("is_quick_learn", true)
    .eq("is_published", true)
    .order("sort_order", { ascending: true })
    .limit(6);

  if (error || !data || data.length === 0) {
    return DEMO_LESSONS.filter((l) => l.is_quick_learn);
  }

  return data as Lesson[];
}

async function getPapersData(): Promise<{
  papers: Paper[];
  livePapers: LivePaperWithCount[];
}> {
  const demoLiveWithCounts: LivePaperWithCount[] = DEMO_LIVE_PAPERS.map(
    (lp) => ({
      ...lp,
      question_count: DEMO_MCQ_QUESTIONS.filter(
        (q) => q.live_paper_id === lp.id
      ).length,
    })
  );

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return { papers: DEMO_PAPERS, livePapers: demoLiveWithCounts };
  }

  const [papersRes, liveRes, qRes] = await Promise.all([
    supabase
      .from("papers")
      .select("*")
      .eq("is_published", true)
      .order("created_at", { ascending: false }),
    supabase
      .from("live_papers")
      .select("*")
      .eq("is_published", true)
      .order("created_at", { ascending: false }),
    supabase.from("mcq_questions").select("live_paper_id"),
  ]);

  const papers =
    !papersRes.error && papersRes.data && papersRes.data.length > 0
      ? (papersRes.data as Paper[])
      : DEMO_PAPERS;

  let livePapers: LivePaperWithCount[];
  if (!liveRes.error && liveRes.data && liveRes.data.length > 0) {
    const countMap = new Map<string, number>();
    for (const row of qRes.data ?? []) {
      const id = (row as { live_paper_id: string }).live_paper_id;
      countMap.set(id, (countMap.get(id) ?? 0) + 1);
    }
    livePapers = (liveRes.data as LivePaper[]).map((lp) => ({
      ...lp,
      question_count: countMap.get(lp.id) ?? 0,
    }));
  } else {
    livePapers = demoLiveWithCounts;
  }

  return { papers, livePapers };
}

export default async function HomePage() {
  const [quickLearnLessons, { papers, livePapers }] = await Promise.all([
    getQuickLearnLessons(),
    getPapersData(),
  ]);

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />

      <main>
        {/* 1. HERO SECTION — Clean, Modernistic, Mobile-First */}
        <section className="relative overflow-hidden pb-14 pt-8 sm:pb-20 sm:pt-14">
          {/* Soft warm ambient shapes */}
          <div className="pointer-events-none absolute -right-24 -top-20 h-72 w-72 rounded-full bg-accent/15 blur-3xl" />
          <div className="pointer-events-none absolute -left-24 top-32 h-72 w-72 rounded-full bg-primary/10 blur-3xl" />

          <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-8">
            {/* Left Copy */}
            <div className="order-2 flex flex-col items-start lg:order-1 lg:col-span-6">
              <Badge tone="orange" className="mb-4 px-3.5 py-1.5 text-xs">
                <Sparkles className="h-3.5 w-3.5" />
                {SITE_CONFIG.hero.badge}
              </Badge>

              <h1 className="text-3xl font-extrabold leading-[1.22] tracking-tight text-foreground sm:text-5xl lg:text-[3.35rem]">
                {SITE_CONFIG.hero.headlineStart}{" "}
                <span className="bg-gradient-to-r from-primary via-[#b91c1c] to-accent bg-clip-text text-transparent">
                  {SITE_CONFIG.hero.headlineHighlight}
                </span>
              </h1>

              <p className="mt-4 max-w-lg text-base leading-relaxed text-muted-foreground sm:text-lg">
                {SITE_CONFIG.hero.description}
              </p>

              <div className="mt-7 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
                <Button asChild size="lg" variant="default" className="w-full sm:w-auto">
                  <Link href="/register">
                    නොමිලේ ලියාපදිංචි වන්න
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline" className="w-full sm:w-auto">
                  <a href="#quick-learn">
                    <PlayCircle className="h-4 w-4 text-accent" />
                    ක්ෂණිකව ඉගෙන ගන්න
                  </a>
                </Button>
              </div>

              <p className="mt-4 text-sm text-muted-foreground">
                දැනටමත් ගිණුමක් තිබේද?{" "}
                <Link
                  href="/login"
                  className="font-bold text-primary underline-offset-4 hover:text-accent hover:underline"
                >
                  මෙතැනින් පිවිසෙන්න
                </Link>
              </p>
            </div>

            {/* Right Modernistic Portrait Frame */}
            <div className="order-1 flex justify-center lg:order-2 lg:col-span-6 lg:justify-end">
              <div className="relative w-full max-w-[330px] sm:max-w-[390px]">
                {/* Dot pattern accent */}
                <div className="hero-dot-grid absolute -left-5 -top-5 h-32 w-32 rounded-3xl" />
                {/* Rotated gradient architectural backing */}
                <div className="absolute -bottom-3 -right-3 h-[88%] w-[88%] rotate-3 rounded-[2.2rem] bg-gradient-to-br from-primary via-[#9a1b1b] to-accent shadow-xl" />
                {/* Orange corner ring */}
                <div className="absolute -right-4 top-8 h-16 w-16 rounded-2xl border-4 border-accent/70" />

                {/* Main portrait card */}
                <div className="relative overflow-hidden rounded-[2rem] border-4 border-white bg-[#fff5ec] shadow-2xl">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/hero-teacher.jpeg"
                    alt={SITE_CONFIG.teacherName}
                    className="aspect-[4/4.6] w-full object-cover object-top"
                  />
                  {/* Subtle bottom gradient caption */}
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#3a0909]/85 via-[#3a0909]/35 to-transparent p-4 pt-12 text-white">
                    <p className="text-base font-bold sm:text-lg">
                      {SITE_CONFIG.teacherName}
                    </p>
                    <p className="text-xs text-orange-100">
                      O/L ගණිතය · 9, 10, 11 ශ්‍රේණි
                    </p>
                  </div>
                </div>

                {/* Minimal floating badge */}
                <div className="glass-chip absolute -left-4 bottom-16 flex items-center gap-2 rounded-2xl border border-white/80 px-3.5 py-2 shadow-lg sm:-left-8">
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-accent/15 text-accent">
                    <GraduationCap className="h-4 w-4" />
                  </span>
                  <div className="leading-tight">
                    <p className="text-xs font-extrabold text-primary">
                      2026 / 27 / 28
                    </p>
                    <p className="text-[10px] font-medium text-muted-foreground">
                      O/L පන්ති
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. QUICK LEARN SECTION (YouTube Videos) */}
        <section
          id="quick-learn"
          className="scroll-mt-20 border-t border-border/70 bg-white/75 py-14 sm:py-20"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <Badge tone="red" className="mb-2">
                  <Youtube className="h-3.5 w-3.5" />
                  Quick Learn
                </Badge>
                <h2 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
                  ක්ෂණික ඉගෙනුම් වීඩියෝ
                </h2>
                <p className="mt-1 text-sm text-muted-foreground sm:text-base">
                  වැදගත් O/L ගණිත කොටස් ඉක්මනින් හා පැහැදිලිව නරඹන්න.
                </p>
              </div>
              <Link
                href="/register"
                className="inline-flex items-center gap-1 text-sm font-bold text-accent hover:text-primary"
              >
                සියලුම පාඩම් බලන්න
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <QuickLearnGrid lessons={quickLearnLessons} />
          </div>
        </section>

        {/* 2.5. PAPERS, PAST PAPERS & LIVE MCQ SECTION */}
        <section
          id="papers"
          className="scroll-mt-20 border-t border-border/70 bg-gradient-to-b from-[#fffaf5] to-background py-14 sm:py-20"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mb-8">
              <Badge tone="orange" className="mb-2">
                <FileText className="h-3.5 w-3.5" />
                Papers & Live MCQ
              </Badge>
              <h2 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
                ප්‍රශ්න පත්‍ර, පසුගිය විභාග හා සජීවී MCQ
              </h2>
              <p className="mt-1 text-sm text-muted-foreground sm:text-base">
                පසුගිය විභාග හා ආදර්ශ ප්‍රශ්න පත්‍ර බාගත කරන්න, නැතහොත් සජීවීව MCQ පරීක්ෂණ සිදු කරන්න.
              </p>
            </div>

            <PapersSection papers={papers} livePapers={livePapers} />
          </div>
        </section>

        {/* 3. ABOUT SIR SECTION */}
        <section id="about" className="scroll-mt-20 py-14 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <Card className="overflow-hidden border-primary/15 bg-gradient-to-br from-white via-[#fffaf5] to-[#ffedd5]/60 p-6 sm:p-10">
              <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-12">
                <div className="md:col-span-4">
                  <div className="relative mx-auto max-w-[230px]">
                    <div className="absolute -inset-2 rounded-[1.75rem] bg-gradient-to-tr from-primary/20 to-accent/30 blur-md" />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/about-teacher.jpeg"
                      alt={SITE_CONFIG.teacherName}
                      className="relative aspect-square w-full rounded-[1.5rem] border-4 border-white object-cover object-[center_20%] shadow-lg"
                    />
                  </div>
                </div>

                <div className="md:col-span-8">
                  <Badge tone="orange" className="mb-3">
                    <Award className="h-3.5 w-3.5" />
                    ගුරුතුමා පිළිබඳව
                  </Badge>
                  <h2 className="text-2xl font-extrabold text-primary sm:text-3xl">
                    {SITE_CONFIG.teacherName}
                  </h2>
                  <p className="mt-1 text-sm font-semibold text-accent">
                    {SITE_CONFIG.teacherTitle}
                  </p>
                  <p className="mt-4 text-base leading-relaxed text-foreground/85">
                    {SITE_CONFIG.teacherBio}
                  </p>

                  <div className="mt-6 grid grid-cols-3 gap-3 sm:gap-4">
                    {SITE_CONFIG.teacherHighlights.map((item) => (
                      <div
                        key={item.label}
                        className="rounded-2xl border border-border bg-white/90 p-3 text-center shadow-xs sm:p-4"
                      >
                        <p className="text-xl font-extrabold text-primary sm:text-2xl">
                          {item.value}
                        </p>
                        <p className="mt-0.5 text-[11px] font-semibold text-muted-foreground sm:text-xs">
                          {item.label}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </section>

        {/* 4. CONTACT SECTION */}
        <section
          id="contact"
          className="scroll-mt-20 border-t border-border/70 bg-gradient-to-b from-primary to-[#4f0d0d] py-14 text-white sm:py-20"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mb-8 max-w-xl">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-orange-100">
                සම්බන්ධ වන්න
              </span>
              <h2 className="mt-3 text-2xl font-extrabold sm:text-3xl">
                වැඩි විස්තර සඳහා අප අමතන්න
              </h2>
              <p className="mt-1.5 text-sm text-orange-100/90 sm:text-base">
                පන්ති හෝ LMS ගිණුම සම්බන්ධ ඕනෑම ගැටලුවක් සඳහා පහත තොරතුරු හරහා සම්බන්ධ වන්න.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <a
                href={SITE_CONFIG.contact.phoneHref}
                className="flex items-start gap-3.5 rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-xs transition hover:bg-white/15"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent text-white">
                  <Phone className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-xs font-semibold text-orange-200">
                    දුරකථන අංකය
                  </p>
                  <p className="mt-0.5 text-base font-bold">
                    {SITE_CONFIG.contact.phone}
                  </p>
                </div>
              </a>

              <a
                href={SITE_CONFIG.contact.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start gap-3.5 rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-xs transition hover:bg-white/15"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent text-white">
                  <MessageCircle className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-xs font-semibold text-orange-200">
                    WhatsApp
                  </p>
                  <p className="mt-0.5 text-base font-bold">පණිවිඩයක් එවන්න</p>
                </div>
              </a>

              <a
                href={`mailto:${SITE_CONFIG.contact.email}`}
                className="flex items-start gap-3.5 rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-xs transition hover:bg-white/15"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent text-white">
                  <Mail className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-orange-200">
                    විද්‍යුත් තැපෑල
                  </p>
                  <p className="mt-0.5 truncate text-sm font-bold">
                    {SITE_CONFIG.contact.email}
                  </p>
                </div>
              </a>

              <div className="flex items-start gap-3.5 rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-xs">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent text-white">
                  <MapPin className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-xs font-semibold text-orange-200">
                    ස්ථානය
                  </p>
                  <p className="mt-0.5 text-sm font-bold">
                    {SITE_CONFIG.contact.location}
                  </p>
                  <p className="mt-1 inline-flex items-center gap-1 text-[11px] text-orange-100/80">
                    <Clock className="h-3 w-3" />
                    {SITE_CONFIG.contact.hours}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-white/15 pt-6 text-xs text-orange-100/80 sm:flex-row">
              <p>
                © {new Date().getFullYear()} {SITE_CONFIG.brandName}. සියලුම හිමිකම් ඇවිරිණි.
              </p>
              <div className="flex items-center gap-4">
                <a
                  href={SITE_CONFIG.contact.youtube}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:text-white"
                >
                  <Youtube className="h-4 w-4" />
                  YouTube
                </a>
                <a
                  href={SITE_CONFIG.contact.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:text-white"
                >
                  <Facebook className="h-4 w-4" />
                  Facebook
                </a>
                <Link href="/admin" className="hover:text-white">
                  ගුරු පිවිසුම
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

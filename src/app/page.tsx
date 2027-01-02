import Link from "next/link";
import {
  ArrowRight,
  Phone,
  Mail,
  MapPin,
  Clock,
  MessageCircle,
  PlayCircle,
  GraduationCap,
  Award,
  Youtube,
  Facebook,
  FileText,
  Check,
  Users,
  Trophy,
  LogIn,
} from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { QuickLearnGrid } from "@/components/quick-learn-grid";
import { CentersSection } from "@/components/centers-section";
import { PapersSection } from "@/components/papers-section";
import { ConnectSection } from "@/components/connect-section";
import { Reveal } from "@/components/reveal";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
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
        {/* 1. HERO SECTION — Reference-Inspired Creative Dark Navy Layout */}
        <section className="relative overflow-hidden pb-16 pt-10 sm:pb-24 sm:pt-14">
          {/* Architectural coordinate grid */}
          <div className="hero-math-grid pointer-events-none absolute inset-0 opacity-80" />

          {/* Glowing ambient navy / sky / gold orbs */}
          <div className="animate-pulse-glow pointer-events-none absolute -right-28 -top-24 h-96 w-96 rounded-full bg-sky-500/20 blur-3xl" />
          <div className="animate-pulse-glow delay-300 pointer-events-none absolute -left-24 top-28 h-80 w-80 rounded-full bg-blue-600/20 blur-3xl" />
          <div className="animate-pulse-glow delay-500 pointer-events-none absolute bottom-0 left-1/3 h-64 w-64 rounded-full bg-amber-400/10 blur-3xl" />

          {/* Top-left concentric rotated diamonds (reference geometric accent) */}
          <svg
            aria-hidden="true"
            viewBox="0 0 180 180"
            className="animate-float-slow pointer-events-none absolute -left-6 top-6 hidden h-40 w-40 text-sky-400/30 sm:block lg:left-6 lg:top-8 lg:h-44 lg:w-44"
            fill="none"
          >
            <g transform="translate(90 90) rotate(45)">
              <rect x="-60" y="-60" width="120" height="120" stroke="currentColor" strokeWidth="1.2" />
              <rect x="-46" y="-46" width="92" height="92" stroke="currentColor" strokeWidth="1.1" opacity="0.85" />
              <rect x="-32" y="-32" width="64" height="64" stroke="#38bdf8" strokeWidth="1.1" opacity="0.7" />
              <rect x="-19" y="-19" width="38" height="38" stroke="#fbbf24" strokeWidth="1.2" opacity="0.65" />
              <rect x="-7" y="-7" width="14" height="14" stroke="currentColor" strokeWidth="1.2" />
            </g>
          </svg>

          {/* Subtle floating maths symbols */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 hidden overflow-hidden font-serif font-bold text-sky-300/15 lg:block"
          >
            <span className="animate-float-symbol delay-200 absolute left-[44%] top-[12%] text-4xl text-amber-300/20">
              π
            </span>
            <span className="animate-float-symbol delay-400 absolute left-[48%] bottom-[14%] text-3xl">
              √x
            </span>
            <span className="animate-float-symbol delay-300 absolute right-[5%] top-[14%] text-4xl text-sky-300/18">
              ∑
            </span>
          </div>

          <div className="relative mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-6">
            {/* Left Copy — Clean Reference Hierarchy */}
            <div className="order-2 flex flex-col items-start lg:order-1 lg:col-span-6">
              <div className="animate-fade-up mb-4 flex items-center gap-2.5">
                <span className="h-[2px] w-7 rounded-full bg-gradient-to-r from-amber-400 to-sky-400" />
                <span className="text-xs font-extrabold uppercase tracking-[0.14em] text-amber-300 sm:text-[13px]">
                  {SITE_CONFIG.hero.badge}
                </span>
              </div>

              <h1 className="animate-fade-up delay-75 text-4xl font-extrabold leading-[1.15] tracking-tight text-white sm:text-5xl lg:text-[3.55rem]">
                <span className="block">{SITE_CONFIG.hero.headlineStart}</span>
                <span className="text-gradient-navy mt-1 block text-[0.72em] font-extrabold uppercase tracking-[0.04em] sm:text-[0.68em]">
                  {SITE_CONFIG.hero.headlineHighlight}
                </span>
              </h1>

              <p className="animate-fade-up delay-150 mt-4 max-w-lg text-base leading-relaxed text-slate-300 sm:text-lg">
                {SITE_CONFIG.hero.description}
              </p>

              {/* Checklist with soft organic wave rings behind (like reference) */}
              <div className="animate-fade-up delay-200 relative mt-6 w-full max-w-lg">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 220 200"
                  className="pointer-events-none absolute -left-8 -top-5 h-44 w-44 text-sky-400/18"
                  fill="none"
                >
                  <path
                    d="M110 22c42-4 76 18 82 58 6 42-18 84-62 96-46 12-90-14-100-56-10-44 18-92 80-98Z"
                    stroke="currentColor"
                    strokeWidth="1.2"
                  />
                  <path
                    d="M110 38c34-3 62 14 66 47 5 34-15 68-50 78-37 10-73-12-81-45-8-36 14-75 65-80Z"
                    stroke="currentColor"
                    strokeWidth="1.1"
                    opacity="0.75"
                  />
                  <path
                    d="M110 54c26-2 48 11 51 36 4 26-12 52-38 60-29 8-56-9-62-35-6-28 11-57 49-61Z"
                    stroke="#fbbf24"
                    strokeWidth="1.1"
                    opacity="0.55"
                  />
                </svg>

                <ul className="relative space-y-2.5 text-sm font-medium text-slate-200 sm:text-[15px]">
                  {[
                    "සරලව හා තර්කානුකූලව A+ ඉලක්කයට මඟ පෙන්වීම",
                    "පසුගිය විභාග, ආදර්ශ පත්‍ර හා සජීවී MCQ පරීක්ෂණ",
                    "Quick Learn වීඩියෝ පාඩම් නොමිලේ නරඹන්න",
                    "9, 10, 11 ශ්‍රේණි · 2026 / 27 / 28 O/L පන්ති",
                  ].map((point) => (
                    <li key={point} className="flex items-start gap-2.5">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-sky-400/40 bg-sky-400/15 text-sky-300">
                        <Check className="h-3 w-3 stroke-[3]" />
                      </span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Dual Side-by-Side Reference CTAs */}
              <div className="animate-fade-up delay-300 mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
                <Button asChild size="lg" variant="accent" className="w-full sm:w-auto">
                  <Link href="/register">
                    ලියාපදිංචි වන්න
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="default" className="w-full sm:w-auto">
                  <Link href="/login">
                    <LogIn className="h-4 w-4" />
                    ශිෂ්‍ය පිවිසුම
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </div>

              <a
                href="#quick-learn"
                className="animate-fade-up delay-400 group mt-5 inline-flex items-center gap-2 text-sm font-semibold text-slate-300 transition hover:text-sky-300"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full border border-sky-400/35 bg-sky-400/10 text-sky-300 transition group-hover:scale-105 group-hover:border-amber-400/50 group-hover:text-amber-300">
                  <PlayCircle className="h-4 w-4" />
                </span>
                <span>ක්ෂණිකව නොමිලේ ඉගෙන ගන්න</span>
              </a>
            </div>

            {/* Right Creative Cutout Composition — Background Removed, Borderless */}
            <div className="animate-scale-in delay-150 order-1 flex justify-center lg:order-2 lg:col-span-6 lg:justify-end">
              <div className="relative w-full max-w-[360px] sm:max-w-[440px] lg:max-w-[490px]">
                {/* Circular radial dot matrix tucked softly behind lower-right */}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 120 120"
                  className="animate-pulse-glow pointer-events-none absolute bottom-6 -right-3 h-28 w-28 text-sky-400/45 sm:-right-8 sm:h-32 sm:w-32"
                  fill="currentColor"
                >
                  {[
                    { r: 10, n: 6 },
                    { r: 22, n: 10 },
                    { r: 34, n: 14 },
                    { r: 46, n: 18 },
                  ].map((ring) =>
                    Array.from({ length: ring.n }).map((_, i) => {
                      const angle = (i / ring.n) * Math.PI * 2;
                      const cx = 60 + Math.cos(angle) * ring.r;
                      const cy = 60 + Math.sin(angle) * ring.r;
                      return (
                        <circle
                          key={`${ring.r}-${i}`}
                          cx={cx.toFixed(1)}
                          cy={cy.toFixed(1)}
                          r="1.9"
                        />
                      );
                    })
                  )}
                </svg>

                {/* Soft glowing studio halo behind cutout silhouette */}
                <div
                  aria-hidden="true"
                  className="animate-pulse-glow pointer-events-none absolute inset-x-6 bottom-10 top-12 rounded-full bg-gradient-to-tr from-blue-600/35 via-sky-400/22 to-amber-400/18 blur-3xl"
                />

                {/* Subtle secondary cool rim glow behind head & shoulders */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute right-6 top-6 h-56 w-56 rounded-full bg-sky-400/15 blur-3xl"
                />

                {/* Subtle gold accent dot floating near top-right */}
                <span
                  aria-hidden="true"
                  className="animate-float-slow pointer-events-none absolute right-6 top-10 h-3 w-3 rounded-full bg-amber-300 shadow-[0_0_16px_rgba(251,191,36,0.85)]"
                />

                {/* Borderless Background-Removed Hero Portrait */}
                <div className="group relative">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/hero-teacher-cutout.webp"
                    alt={SITE_CONFIG.teacherName}
                    width={941}
                    height={1337}
                    className="hero-cutout-mask relative z-10 mx-auto h-auto w-full select-none object-contain drop-shadow-[0_24px_42px_rgba(2,8,23,0.75)] transition duration-700 group-hover:scale-[1.02]"
                  />

                  {/* Subtle borderless teacher name caption anchored into faded base */}
                  <div className="pointer-events-none relative z-20 -mt-12 text-center sm:-mt-14">
                    <p className="text-base font-extrabold tracking-tight text-white drop-shadow-[0_2px_12px_rgba(6,12,26,0.95)] sm:text-lg">
                      {SITE_CONFIG.teacherName}
                    </p>
                    <p className="mt-0.5 text-[11px] font-semibold tracking-wide text-sky-300 drop-shadow-[0_2px_10px_rgba(6,12,26,0.95)]">
                      {SITE_CONFIG.teacherTitle}
                    </p>
                  </div>
                </div>

                {/* Floating Stat Chip 1 — Upper Left (sits in open space above laptop) */}
                <div className="glass-chip animate-float-slow absolute left-0 top-[24%] z-20 flex items-center gap-3 rounded-2xl px-3.5 py-2.5 shadow-2xl shadow-black/60 sm:-left-6 sm:px-4 sm:py-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 via-sky-400 to-cyan-300 text-[#060c1a] shadow-md shadow-sky-400/35">
                    <Users className="h-4.5 w-4.5 stroke-[2.3]" />
                  </span>
                  <div className="leading-tight">
                    <p className="text-lg font-extrabold tracking-tight text-white sm:text-xl">
                      1,000+
                    </p>
                    <p className="text-[10px] font-semibold text-slate-300 sm:text-[11px]">
                      සිසුන් පිරිස
                    </p>
                  </div>
                </div>

                {/* Floating Stat Chip 2 — Lower Right */}
                <div className="glass-chip animate-float-reverse absolute -right-1 bottom-[24%] z-20 flex items-center gap-3 rounded-2xl px-3.5 py-2.5 shadow-2xl shadow-black/60 sm:-right-7 sm:px-4 sm:py-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-amber-300 via-amber-400 to-orange-400 text-[#060c1a] shadow-md shadow-amber-400/35">
                    <Trophy className="h-4.5 w-4.5 stroke-[2.3]" />
                  </span>
                  <div className="leading-tight">
                    <p className="text-lg font-extrabold tracking-tight text-amber-300 sm:text-xl">
                      5+
                    </p>
                    <p className="text-[10px] font-semibold text-slate-300 sm:text-[11px]">
                      වසර පළපුරුද්ද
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
          className="relative scroll-mt-20 border-t border-white/[0.07] bg-[#0a1326]/70 py-16 sm:py-22"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <Reveal>
              <div className="mb-9 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <Badge tone="sky" className="mb-2.5">
                    <Youtube className="h-3.5 w-3.5" />
                    Quick Learn
                  </Badge>
                  <h2 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                    ක්ෂණික ඉගෙනුම් වීඩියෝ
                  </h2>
                  <p className="mt-1.5 text-sm text-slate-400 sm:text-base">
                    වැදගත් O/L ගණිත කොටස් ඉක්මනින් හා පැහැදිලිව නරඹන්න.
                  </p>
                </div>
                <Link
                  href="/register"
                  className="group inline-flex items-center gap-1.5 text-sm font-bold text-amber-300 transition hover:text-sky-300"
                >
                  සියලුම පාඩම් බලන්න
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </div>
            </Reveal>

            <QuickLearnGrid lessons={quickLearnLessons} />
          </div>
        </section>

        {/* 2.2. CLASS CENTERS SECTION (Methwin, Siyas, Online) */}
        <CentersSection
          centers={SITE_CONFIG.centers}
          whatsappBase={SITE_CONFIG.contact.whatsapp}
        />

        {/* 3. ABOUT SIR SECTION — Reference-Inspired Editorial Layout */}
        <section
          id="about"
          className="relative scroll-mt-20 overflow-hidden border-t border-white/[0.07] bg-gradient-to-b from-background via-[#081226] to-[#0b1630] py-20 sm:py-28"
        >
          {/* Ambient accents */}
          <div className="pointer-events-none absolute -left-24 top-1/4 h-72 w-72 rounded-full bg-blue-600/12 blur-3xl" />
          <div className="pointer-events-none absolute -right-24 bottom-10 h-80 w-80 rounded-full bg-sky-400/10 blur-3xl" />

          {/* Subtle rotated diamond outline accent */}
          <svg
            aria-hidden="true"
            viewBox="0 0 120 120"
            className="animate-float-slow pointer-events-none absolute right-[44%] top-12 hidden h-20 w-20 text-sky-400/20 lg:block"
            fill="none"
          >
            <g transform="translate(60 60) rotate(45)">
              <rect x="-32" y="-32" width="64" height="64" stroke="currentColor" strokeWidth="1.2" />
              <rect x="-18" y="-18" width="36" height="36" stroke="#fbbf24" strokeWidth="1.1" opacity="0.7" />
            </g>
          </svg>

          <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
            <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-14">
              {/* Left Column — Expressive Editorial Bio (matches second reference) */}
              <Reveal direction="left" className="order-2 lg:order-1 lg:col-span-7">
                <Badge tone="gold" className="mb-4">
                  <Award className="h-3.5 w-3.5" />
                  ගුරුතුමා පිළිබඳව
                </Badge>

                <h2 className="text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl lg:text-[2.75rem]">
                  ගුරුවරයා ගැන,
                </h2>
                <p className="mt-2 text-xl font-extrabold tracking-tight text-sky-300 sm:text-2xl">
                  {SITE_CONFIG.teacherNameSi}
                </p>
                <p className="mt-1 inline-flex items-center gap-2 text-sm font-semibold text-amber-300/95">
                  <GraduationCap className="h-4 w-4" />
                  {SITE_CONFIG.teacherTitle}
                </p>

                <div className="mt-6 space-y-4 text-base leading-[1.85] text-slate-300 sm:text-[1.06rem]">
                  {SITE_CONFIG.teacherBioParagraphs.map((paragraph, idx) => (
                    <p key={idx} className={idx === 0 ? "text-slate-100" : "text-slate-300"}>
                      {paragraph}
                    </p>
                  ))}
                </div>

                {/* Teacher Highlights Strip */}
                <div className="mt-8 grid grid-cols-3 gap-3 sm:max-w-lg sm:gap-4">
                  {SITE_CONFIG.teacherHighlights.map((item) => (
                    <div
                      key={item.label}
                      className="card-hover-lift rounded-2xl border border-white/[0.1] bg-[#0e1931]/85 p-3.5 text-center backdrop-blur-xs sm:p-4"
                    >
                      <p className="text-xl font-extrabold text-amber-300 sm:text-2xl">
                        {item.value}
                      </p>
                      <p className="mt-0.5 text-[11px] font-semibold text-slate-400 sm:text-xs">
                        {item.label}
                      </p>
                    </div>
                  ))}
                </div>
              </Reveal>

              {/* Right Column — Tall Rounded Editorial Portrait (matches second reference) */}
              <Reveal direction="right" delay={120} className="order-1 flex justify-center lg:order-2 lg:col-span-5 lg:justify-end">
                <div className="relative w-full max-w-[340px] sm:max-w-[380px]">
                  {/* Cyan dot grid accent tucked behind portrait */}
                  <div
                    aria-hidden="true"
                    className="hero-dot-grid animate-pulse-glow pointer-events-none absolute -bottom-5 -left-5 h-32 w-32 rounded-3xl opacity-80"
                  />

                  {/* Subtle glowing halo behind frame */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -inset-3 rounded-[2.4rem] bg-gradient-to-br from-blue-600/25 via-sky-400/15 to-amber-400/20 blur-2xl"
                  />

                  {/* Crisp offset hairline backing card */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-3.5 top-4 bottom-[-12px] left-4 rounded-[2rem] border border-sky-400/25 bg-[#0e1b35]/50"
                  />

                  {/* Tall editorial portrait */}
                  <div className="group relative overflow-hidden rounded-[2rem] border border-white/15 bg-[#0f1c36] shadow-2xl shadow-black/70">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/about-teacher.jpeg"
                      alt={SITE_CONFIG.teacherName}
                      className="aspect-[3/3.9] w-full object-cover object-top transition duration-700 group-hover:scale-[1.03]"
                    />
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#060c1a]/90 via-[#060c1a]/30 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 flex items-center justify-between p-5">
                      <div>
                        <p className="text-sm font-extrabold text-white">
                          {SITE_CONFIG.teacherNameSi}
                        </p>
                        <p className="text-[11px] font-medium text-sky-300">
                          {SITE_CONFIG.contact.location}
                        </p>
                      </div>
                      <span className="rounded-full border border-amber-400/40 bg-amber-400/15 px-3 py-1 text-[11px] font-bold text-amber-200 backdrop-blur-md">
                        O/L ගණිතය
                      </span>
                    </div>
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        {/* 3.5. CONNECT WITH US SECTION — Social Channels & Batch Groups */}
        <ConnectSection
          teacherNameSi={SITE_CONFIG.teacherNameSi}
          teacherTitle={SITE_CONFIG.teacherTitle}
          socialLinks={SITE_CONFIG.socialLinks}
          groups={SITE_CONFIG.communityGroups}
          whatsappBase={SITE_CONFIG.contact.whatsapp}
        />

        {/* 4. PAPERS, PAST PAPERS & LIVE MCQ SECTION */}
        <section
          id="papers"
          className="relative scroll-mt-20 border-t border-white/[0.07] bg-gradient-to-b from-[#0b1630] via-[#09142b] to-[#0b1630] py-16 sm:py-22"
        >
          <div className="pointer-events-none absolute right-0 top-10 h-72 w-72 rounded-full bg-blue-600/10 blur-3xl" />
          <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
            <Reveal>
              <div className="mb-9">
                <Badge tone="gold" className="mb-2.5">
                  <FileText className="h-3.5 w-3.5" />
                  Papers & Live MCQ
                </Badge>
                <h2 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                  ප්‍රශ්න පත්‍ර, පසුගිය විභාග හා සජීවී MCQ
                </h2>
                <p className="mt-1.5 text-sm text-slate-400 sm:text-base">
                  පසුගිය විභාග හා ආදර්ශ ප්‍රශ්න පත්‍ර බාගත කරන්න, නැතහොත් සජීවීව MCQ පරීක්ෂණ සිදු කරන්න.
                </p>
              </div>
            </Reveal>

            <Reveal delay={100}>
              <PapersSection papers={papers} livePapers={livePapers} />
            </Reveal>
          </div>
        </section>

        {/* 5. CONTACT & FOOTER SECTION */}
        <section
          id="contact"
          className="relative scroll-mt-20 overflow-hidden border-t border-sky-400/15 bg-gradient-to-b from-[#0b1630] via-[#070f22] to-[#040812] py-16 text-white sm:py-22"
        >
          <div className="pointer-events-none absolute left-1/4 top-0 h-56 w-56 rounded-full bg-blue-600/15 blur-3xl" />
          <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
            <Reveal>
              <div className="mb-9 max-w-xl">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/25 bg-sky-400/10 px-3.5 py-1 text-xs font-semibold text-sky-300">
                  සම්බන්ධ වන්න
                </span>
                <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                  වැඩි විස්තර සඳහා අප අමතන්න
                </h2>
                <p className="mt-1.5 text-sm text-slate-400 sm:text-base">
                  පන්ති හෝ LMS ගිණුම සම්බන්ධ ඕනෑම ගැටලුවක් සඳහා පහත තොරතුරු හරහා සම්බන්ධ වන්න.
                </p>
              </div>
            </Reveal>

            <Reveal delay={100}>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <a
                  href={SITE_CONFIG.contact.phoneHref}
                  className="card-hover-lift group flex items-start gap-3.5 rounded-2xl border border-white/[0.09] bg-[#0e1a33]/80 p-4 backdrop-blur-xs"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-sky-400 text-[#060c1a] shadow-md shadow-sky-500/20 transition group-hover:scale-105">
                    <Phone className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold text-sky-300">
                      දුරකථන අංකය
                    </p>
                    <p className="mt-0.5 text-base font-bold text-white">
                      {SITE_CONFIG.contact.phone}
                    </p>
                  </div>
                </a>

                <a
                  href={SITE_CONFIG.contact.whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="card-hover-lift group flex items-start gap-3.5 rounded-2xl border border-white/[0.09] bg-[#0e1a33]/80 p-4 backdrop-blur-xs"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-teal-500 text-[#051412] shadow-md shadow-emerald-500/20 transition group-hover:scale-105">
                    <MessageCircle className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold text-emerald-300">
                      WhatsApp
                    </p>
                    <p className="mt-0.5 text-base font-bold text-white">
                      පණිවිඩයක් එවන්න
                    </p>
                  </div>
                </a>

                <a
                  href={`mailto:${SITE_CONFIG.contact.email}`}
                  className="card-hover-lift group flex items-start gap-3.5 rounded-2xl border border-white/[0.09] bg-[#0e1a33]/80 p-4 backdrop-blur-xs"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-amber-500 text-[#071124] shadow-md shadow-amber-500/20 transition group-hover:scale-105">
                    <Mail className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-amber-300">
                      විද්‍යුත් තැපෑල
                    </p>
                    <p className="mt-0.5 truncate text-sm font-bold text-white">
                      {SITE_CONFIG.contact.email}
                    </p>
                  </div>
                </a>

                <div className="flex items-start gap-3.5 rounded-2xl border border-white/[0.09] bg-[#0e1a33]/80 p-4 backdrop-blur-xs">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-400 to-blue-500 text-[#060c1a] shadow-md shadow-indigo-500/20">
                    <MapPin className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold text-indigo-300">
                      ස්ථානය
                    </p>
                    <p className="mt-0.5 text-sm font-bold text-white">
                      {SITE_CONFIG.contact.location}
                    </p>
                    <p className="mt-1 inline-flex items-center gap-1 text-[11px] text-slate-400">
                      <Clock className="h-3 w-3" />
                      {SITE_CONFIG.contact.hours}
                    </p>
                  </div>
                </div>
              </div>
            </Reveal>

            <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/[0.08] pt-6 text-xs text-slate-400 sm:flex-row">
              <p>
                © {new Date().getFullYear()} {SITE_CONFIG.brandName}. සියලුම හිමිකම් ඇවිරිණි.
              </p>
              <div className="flex items-center gap-5">
                <a
                  href={SITE_CONFIG.contact.youtube}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 transition hover:text-sky-300"
                >
                  <Youtube className="h-4 w-4" />
                  YouTube
                </a>
                <a
                  href={SITE_CONFIG.contact.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 transition hover:text-sky-300"
                >
                  <Facebook className="h-4 w-4" />
                  Facebook
                </a>
                <Link href="/admin" className="transition hover:text-amber-300">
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

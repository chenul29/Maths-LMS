"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Award,
  BarChart3,
  BookOpenCheck,
  Calendar,
  CheckCircle2,
  ChevronRight,
  CreditCard,
  ExternalLink,
  FileText,
  Home,
  LogOut,
  Menu,
  MessageCircle,
  Play,
  Search,
  ShieldCheck,
  Video,
  X,
  Youtube,
} from "lucide-react";
import type {
  ClassPayment,
  ClassTestMark,
  Lesson,
  Profile,
  Unit,
  YouTubeChannelVideo,
} from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { OlCountdown } from "@/components/ol-countdown";
import { ClassTestMarksCard } from "@/components/class-test-marks-card";
import { ClassPaymentsCard } from "@/components/class-payments-card";
import { getYouTubeEmbedUrl } from "@/lib/youtube";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { SITE_CONFIG } from "@/lib/site-config";

interface StudentDashboardClientProps {
  profile: Profile;
  units: Unit[];
  lessons: Lesson[];
  youtubeVideos: YouTubeChannelVideo[];
  isLiveYouTubeFeed: boolean;
  classTestMarks: ClassTestMark[];
  classPayments?: ClassPayment[];
  initialCompletedIds: string[];
  isDemoMode: boolean;
}

type DashboardSection = "home" | "lessons" | "marks" | "payments";

interface ActiveVideoModal {
  id: string;
  title: string;
  description?: string | null;
  url: string;
  pdfUrl?: string | null;
  isLmsLesson: boolean;
  topic?: string;
}

const SECTION_TITLES: Record<
  DashboardSection,
  { title: string; subtitle: string }
> = {
  home: {
    title: "මුල් පිටුව",
    subtitle: "ඔබගේ පන්ති ප්‍රගතිය, ලකුණු සහ ගෙවීම් එකම තැනකින්",
  },
  lessons: {
    title: "වීඩියෝ පාඩම්",
    subtitle: "YouTube පාඩම් සහ පන්ති වීඩියෝ මාතෘකා අනුව නරඹන්න",
  },
  marks: {
    title: "පන්ති ලකුණු",
    subtitle: "පන්ති පරීක්ෂණ ප්‍රතිඵල සහ ප්‍රගති විශ්ලේෂණය",
  },
  payments: {
    title: "පන්ති ගාස්තු",
    subtitle: "මාසික ගෙවීම් තත්ත්වය සහ රිසිට්පත් විස්තර",
  },
};

function formatDate(iso: string): string {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleDateString("si-LK", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return iso.slice(0, 10);
  }
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "S";
  if (parts.length === 1) return parts[0].slice(0, 1).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function StudentDashboardClient({
  profile,
  lessons,
  youtubeVideos,
  isLiveYouTubeFeed,
  classTestMarks,
  classPayments = [],
  initialCompletedIds,
  isDemoMode,
}: StudentDashboardClientProps) {
  const router = useRouter();
  const [activeSection, setActiveSection] = useState<DashboardSection>("home");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [topicFilter, setTopicFilter] = useState<string>("all");
  const [videoSearch, setVideoSearch] = useState("");
  const [activeVideo, setActiveVideo] = useState<ActiveVideoModal | null>(null);
  const [completedIds, setCompletedIds] = useState<string[]>(initialCompletedIds);

  const avgMark = useMemo(() => {
    if (classTestMarks.length === 0) return 0;
    const sum = classTestMarks.reduce(
      (acc, m) => acc + (m.max_marks > 0 ? (m.marks / m.max_marks) * 100 : 0),
      0
    );
    return Math.round(sum / classTestMarks.length);
  }, [classTestMarks]);

  const progressPct = useMemo(() => {
    if (lessons.length === 0) return 0;
    return Math.min(100, Math.round((completedIds.length / lessons.length) * 100));
  }, [completedIds.length, lessons.length]);

  const paymentSummary = useMemo(() => {
    const paid = classPayments.filter((p) => p.status === "paid").length;
    const unpaid = classPayments.filter((p) => p.status === "unpaid").length;
    const pending = classPayments.filter((p) => p.status === "pending").length;
    return { paid, unpaid, pending, total: classPayments.length };
  }, [classPayments]);

  const youtubeTopics = useMemo(() => {
    const topics = Array.from(new Set(youtubeVideos.map((v) => v.topic)));
    return ["all", ...topics];
  }, [youtubeVideos]);

  const filteredYouTubeVideos = useMemo(() => {
    const q = videoSearch.trim().toLowerCase();
    return youtubeVideos.filter((v) => {
      const topicOk = topicFilter === "all" || v.topic === topicFilter;
      const searchOk =
        !q ||
        v.title.toLowerCase().includes(q) ||
        v.topic.toLowerCase().includes(q) ||
        v.description.toLowerCase().includes(q);
      return topicOk && searchOk;
    });
  }, [youtubeVideos, topicFilter, videoSearch]);

  const embedUrl = activeVideo ? getYouTubeEmbedUrl(activeVideo.url) : null;

  function navigateTo(section: DashboardSection) {
    setActiveSection(section);
    setMobileMenuOpen(false);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  async function toggleComplete(lessonId: string) {
    const alreadyDone = completedIds.includes(lessonId);

    setCompletedIds((prev) =>
      alreadyDone ? prev.filter((id) => id !== lessonId) : [...prev, lessonId]
    );

    if (!isDemoMode) {
      const supabase = createSupabaseBrowserClient();
      if (supabase) {
        if (alreadyDone) {
          await supabase
            .from("lesson_progress")
            .delete()
            .eq("user_id", profile.id)
            .eq("lesson_id", lessonId);
        } else {
          await supabase
            .from("lesson_progress")
            .upsert({ user_id: profile.id, lesson_id: lessonId });
        }
      }
    }
  }

  async function handleLogout() {
    const supabase = createSupabaseBrowserClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    router.push("/");
    router.refresh();
  }

  const navItems: {
    id: DashboardSection;
    label: string;
    Icon: typeof Home;
    badgeCount?: number;
    badgeTone?: "rose" | "amber";
  }[] = [
    { id: "home", label: "මුල් පිටුව", Icon: Home },
    { id: "lessons", label: "වීඩියෝ පාඩම්", Icon: Youtube },
    { id: "marks", label: "පන්ති ලකුණු", Icon: BarChart3 },
    {
      id: "payments",
      label: "පන්ති ගාස්තු",
      Icon: CreditCard,
      badgeCount:
        paymentSummary.unpaid > 0
          ? paymentSummary.unpaid
          : paymentSummary.pending > 0
          ? paymentSummary.pending
          : undefined,
      badgeTone: paymentSummary.unpaid > 0 ? "rose" : "amber",
    },
  ];

  const sectionMeta = SECTION_TITLES[activeSection];

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#081124] border-r border-white/[0.08]">
      {/* Brand */}
      <div className="flex h-16 items-center justify-between border-b border-white/[0.07] px-5">
        <Link href="/" className="group flex items-center gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#2563eb] via-[#38bdf8] to-[#f59e0b] text-[#060c1a] shadow-md shadow-sky-500/20 transition group-hover:scale-105">
            <BookOpenCheck className="h-5 w-5 stroke-[2.3]" />
          </span>
          <div className="leading-tight">
            <p className="text-sm font-extrabold tracking-tight text-white">
              {SITE_CONFIG.brandName}
            </p>
            <p className="text-[11px] font-medium text-slate-400">
              ශිෂ්‍ය පුවරුව
            </p>
          </div>
        </Link>

        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-slate-300 transition hover:bg-white/10 hover:text-white lg:hidden cursor-pointer"
          aria-label="මෙනුව වසන්න"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Compact Student Profile Card */}
      <div className="mx-3.5 mt-4 rounded-2xl border border-white/[0.08] bg-[#0c1830] p-3">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-sky-400 to-blue-600 text-sm font-extrabold text-[#061224] shadow-md shadow-sky-500/20">
            {getInitials(profile.full_name)}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-extrabold text-white">
              {profile.full_name}
            </p>
            <p className="text-[11px] font-semibold text-amber-300">
              {profile.ol_year} O/L කණ්ඩායම
            </p>
          </div>
        </div>
      </div>

      {/* Primary Sidebar Navigation */}
      <nav className="mt-5 flex-1 space-y-1 overflow-y-auto px-3.5" aria-label="Student Dashboard Navigation">
        <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
          මෙනුව
        </p>

        {navItems.map(({ id, label, Icon, badgeCount, badgeTone }) => {
          const active = activeSection === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => navigateTo(id)}
              className={`group relative flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-bold transition-all cursor-pointer ${
                active
                  ? "bg-gradient-to-r from-sky-500/20 to-blue-500/10 text-white shadow-inner ring-1 ring-sky-400/30"
                  : "text-slate-400 hover:bg-white/[0.05] hover:text-slate-100"
              }`}
            >
              {active && (
                <span
                  aria-hidden="true"
                  className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-gradient-to-b from-sky-400 to-amber-400"
                />
              )}
              <Icon
                className={`h-4.5 w-4.5 shrink-0 transition ${
                  active ? "text-sky-300" : "text-slate-400 group-hover:text-sky-300"
                }`}
              />
              <span className="flex-1 text-left">{label}</span>
              {badgeCount !== undefined && badgeCount > 0 && (
                <span
                  className={`inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[10px] font-extrabold ${
                    badgeTone === "rose"
                      ? "bg-rose-500/20 text-rose-300 ring-1 ring-rose-400/30"
                      : "bg-amber-400/20 text-amber-300 ring-1 ring-amber-400/30"
                  }`}
                >
                  {badgeCount}
                </span>
              )}
            </button>
          );
        })}

        <div className="my-4 border-t border-white/[0.07]" />

        <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
          වෙනත් සබැඳි
        </p>

        <Link
          href="/#papers"
          className="group flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-400 transition hover:bg-white/[0.05] hover:text-slate-100"
        >
          <FileText className="h-4.5 w-4.5 shrink-0 text-slate-400 group-hover:text-amber-300" />
          <span className="flex-1">ප්‍රශ්න පත්‍ර</span>
          <ExternalLink className="h-3.5 w-3.5 opacity-60" />
        </Link>

        <a
          href={SITE_CONFIG.contact.whatsapp}
          target="_blank"
          rel="noopener noreferrer"
          className="group flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-400 transition hover:bg-emerald-500/[0.08] hover:text-emerald-300"
        >
          <MessageCircle className="h-4.5 w-4.5 shrink-0 text-emerald-400" />
          <span className="flex-1">ගුරුතුමා අමතන්න</span>
          <ExternalLink className="h-3.5 w-3.5 opacity-60" />
        </a>

        {profile.role === "admin" && (
          <Link
            href="/admin"
            className="group flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-amber-300/90 transition hover:bg-amber-400/10 hover:text-amber-200"
          >
            <ShieldCheck className="h-4.5 w-4.5 shrink-0" />
            <span className="flex-1">Admin Panel</span>
          </Link>
        )}
      </nav>

      {/* Bottom Footer Actions */}
      <div className="space-y-1.5 border-t border-white/[0.07] p-3.5">
        <Link
          href="/"
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-2 text-xs font-bold text-slate-300 transition hover:border-sky-400/35 hover:text-white"
        >
          <Home className="h-3.5 w-3.5" />
          ප්‍රධාන වෙබ් අඩවියට
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-500/20 bg-rose-500/[0.07] px-3 py-2 text-xs font-bold text-rose-300 transition hover:bg-rose-500/15 hover:text-rose-200 cursor-pointer"
        >
          <LogOut className="h-3.5 w-3.5" />
          ඉවත් වන්න
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      {/* Desktop Fixed Left Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 lg:block">
        {sidebarContent}
      </aside>

      {/* Mobile Slide-over Drawer Sidebar */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-[#030712]/75 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative h-full w-72 max-w-[85vw] shadow-2xl shadow-black/70">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex min-h-screen flex-col lg:pl-64">
        {/* Clean Minimal Top Bar */}
        <header className="sticky top-0 z-20 border-b border-white/[0.08] bg-[#060c1a]/88 backdrop-blur-xl">
          <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-slate-200 transition hover:border-sky-400/40 hover:bg-sky-400/10 lg:hidden cursor-pointer"
                aria-label="මෙනුව විවෘත කරන්න"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="min-w-0">
                <h1 className="truncate text-base font-extrabold tracking-tight text-white sm:text-lg">
                  {sectionMeta.title}
                </h1>
                <p className="hidden truncate text-xs text-slate-400 sm:block">
                  {sectionMeta.subtitle}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <span className="hidden rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1 text-xs font-bold text-amber-300 sm:inline-flex">
                {profile.ol_year} O/L
              </span>
              <a
                href={SITE_CONFIG.contact.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 text-xs font-bold text-emerald-300 transition hover:bg-emerald-400/20"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">උදව්</span>
              </a>
            </div>
          </div>
        </header>

        {/* Active View Body */}
        <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 px-4 py-6 pb-14 sm:px-6 lg:px-8">
          {isDemoMode && (
            <div className="rounded-2xl border border-amber-400/25 bg-amber-400/10 px-4 py-3 text-xs leading-relaxed text-amber-200">
              <strong>Demo පෙරදසුන:</strong> Supabase සම්බන්ධ කළ පසු ඔබේ සැබෑ ගිණුම්, පාඩම්, ලකුණු හා පන්ති ගාස්තු මෙහි දිස්වනු ඇත.
            </div>
          )}

          {/* =================== HOME (SIMPLE & CLEAN) =================== */}
          {activeSection === "home" && (
            <div key="section-home" className="animate-fade-up space-y-6">
              {/* Simple Welcome Banner */}
              <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-sky-300">
                    ආයුබෝවන්,
                  </p>
                  <h2 className="mt-0.5 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                    {profile.full_name}
                  </h2>
                </div>
                <p className="text-xs text-slate-400">
                  අදත් ගණිතය සරලව හා තර්කානුකූලව පුහුණු වෙමු.
                </p>
              </div>

              {/* O/L Exam Countdown */}
              <OlCountdown olYear={profile.ol_year} />

              {/* 3 Simple Key Stat Cards */}
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3 sm:gap-4">
                <button
                  type="button"
                  onClick={() => navigateTo("lessons")}
                  className="card-hover-lift group rounded-2xl border border-border bg-card/90 p-5 text-left cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-xs font-semibold text-slate-400">
                      <CheckCircle2 className="h-4 w-4 text-sky-400" />
                      පාඩම් ප්‍රගතිය
                    </span>
                    <ChevronRight className="h-4 w-4 text-slate-500 transition group-hover:translate-x-0.5 group-hover:text-sky-300" />
                  </div>
                  <p className="mt-2 text-2xl font-extrabold text-white">
                    {progressPct}%
                  </p>
                  <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.08]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-sky-400 to-blue-500 transition-all duration-500"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                  <p className="mt-1.5 text-[11px] text-slate-400">
                    {completedIds.length} / {lessons.length} පාඩම් අවසන්
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => navigateTo("marks")}
                  className="card-hover-lift group rounded-2xl border border-border bg-card/90 p-5 text-left cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-xs font-semibold text-slate-400">
                      <Award className="h-4 w-4 text-amber-400" />
                      සාමාන්‍ය ලකුණු
                    </span>
                    <ChevronRight className="h-4 w-4 text-slate-500 transition group-hover:translate-x-0.5 group-hover:text-amber-300" />
                  </div>
                  <p className="mt-2 text-2xl font-extrabold text-amber-300">
                    {avgMark}%
                  </p>
                  <p className="mt-2 text-[11px] text-slate-400">
                    පරීක්ෂණ {classTestMarks.length}ක් පදනම්ව
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => navigateTo("payments")}
                  className="card-hover-lift group rounded-2xl border border-border bg-card/90 p-5 text-left cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-xs font-semibold text-slate-400">
                      <CreditCard className="h-4 w-4 text-emerald-400" />
                      පන්ති ගාස්තු
                    </span>
                    <ChevronRight className="h-4 w-4 text-slate-500 transition group-hover:translate-x-0.5 group-hover:text-emerald-300" />
                  </div>
                  <p className="mt-2 text-2xl font-extrabold text-white">
                    {paymentSummary.paid}
                    <span className="text-sm font-semibold text-slate-400">
                      {" "}
                      / {paymentSummary.total || 12} මාස
                    </span>
                  </p>
                  <p
                    className={`mt-2 text-[11px] font-bold ${
                      paymentSummary.unpaid > 0
                        ? "text-rose-300"
                        : paymentSummary.pending > 0
                        ? "text-amber-300"
                        : "text-emerald-300"
                    }`}
                  >
                    {paymentSummary.unpaid > 0
                      ? `මාස ${paymentSummary.unpaid}ක් ගෙවීමට ඇත`
                      : paymentSummary.pending > 0
                      ? `මාස ${paymentSummary.pending}ක් තහවුරු වෙමින්`
                      : "සියලුම ගෙවීම් යාවත්කාලීනයි"}
                  </p>
                </button>
              </div>

              {/* Balanced 2-Column Home Overview */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="space-y-6 lg:col-span-7">
                  {/* Compact Monthly Payment Status */}
                  <ClassPaymentsCard
                    payments={classPayments}
                    student={profile}
                    compact={true}
                    onViewAll={() => navigateTo("payments")}
                    isDemoMode={isDemoMode}
                  />

                  {/* Compact Marks Progress Chart */}
                  <ClassTestMarksCard
                    marks={classTestMarks}
                    compact={true}
                    onViewAll={() => navigateTo("marks")}
                  />
                </div>

                {/* Right Column: Latest Videos + Quick Links */}
                <div className="space-y-5 lg:col-span-5">
                  <Card className="border-border bg-card/90 p-5">
                    <div className="mb-3.5 flex items-center justify-between">
                      <h2 className="flex items-center gap-2 text-sm font-extrabold text-white sm:text-base">
                        <Youtube className="h-4.5 w-4.5 text-rose-400" />
                        නවතම වීඩියෝ පාඩම්
                      </h2>
                      <button
                        type="button"
                        onClick={() => navigateTo("lessons")}
                        className="text-xs font-bold text-sky-300 transition hover:text-amber-300 cursor-pointer"
                      >
                        සියල්ල →
                      </button>
                    </div>
                    <div className="space-y-2.5">
                      {youtubeVideos.slice(0, 3).map((v) => (
                        <button
                          key={v.id}
                          type="button"
                          onClick={() =>
                            setActiveVideo({
                              id: v.id,
                              title: v.title,
                              description: v.description,
                              url: v.url,
                              isLmsLesson: false,
                              topic: v.topic,
                            })
                          }
                          className="group flex w-full items-center gap-3 rounded-xl p-1.5 text-left transition hover:bg-white/[0.05] cursor-pointer"
                        >
                          <div className="relative h-14 w-24 shrink-0 overflow-hidden rounded-lg border border-white/10 bg-black">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={v.thumbnail}
                              alt={v.title}
                              className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <Badge tone="gold" className="mb-1 px-2 py-0 text-[10px]">
                              {v.topic}
                            </Badge>
                            <p className="line-clamp-1 text-xs font-bold text-slate-100 group-hover:text-sky-300">
                              {v.title}
                            </p>
                            <p className="text-[10px] text-slate-400">
                              {formatDate(v.published_at)}
                            </p>
                          </div>
                        </button>
                      ))}
                    </div>
                  </Card>

                  <Card className="border-border bg-card/90 p-5">
                    <h2 className="mb-3 text-sm font-extrabold text-white">
                      ඉක්මන් ප්‍රවේශය
                    </h2>
                    <div className="space-y-2.5">
                      <Link
                        href="/#papers"
                        className="flex items-center justify-between rounded-2xl border border-white/[0.08] bg-[#0a1428] p-3.5 transition hover:border-sky-400/40 hover:bg-[#101e3b]"
                      >
                        <div className="flex items-center gap-3">
                          <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-sky-400/20 bg-sky-400/12 text-sky-300">
                            <FileText className="h-4.5 w-4.5" />
                          </span>
                          <div>
                            <p className="text-sm font-bold text-slate-100">
                              පසුගිය විභාග ප්‍රශ්න පත්‍ර
                            </p>
                            <p className="text-[11px] text-slate-400">
                              2016 – 2026 O/L පත්‍ර බාගත කරන්න
                            </p>
                          </div>
                        </div>
                        <ExternalLink className="h-4 w-4 text-slate-400" />
                      </Link>

                      <button
                        type="button"
                        onClick={() => navigateTo("payments")}
                        className="flex w-full items-center justify-between rounded-2xl border border-white/[0.08] bg-[#0a1428] p-3.5 text-left transition hover:border-emerald-400/40 hover:bg-[#101e3b] cursor-pointer"
                      >
                        <div className="flex items-center gap-3">
                          <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-400/20 bg-emerald-400/12 text-emerald-300">
                            <CreditCard className="h-4.5 w-4.5" />
                          </span>
                          <div>
                            <p className="text-sm font-bold text-slate-100">
                              මාසික පන්ති ගාස්තු බලන්න
                            </p>
                            <p className="text-[11px] text-slate-400">
                              ගෙවූ සහ ගෙවීමට ඇති මාස පරීක්ෂා කරන්න
                            </p>
                          </div>
                        </div>
                        <ChevronRight className="h-4 w-4 text-slate-400" />
                      </button>

                      <a
                        href={SITE_CONFIG.contact.youtube}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between rounded-2xl border border-white/[0.08] bg-[#0a1428] p-3.5 transition hover:border-amber-400/40 hover:bg-[#101e3b]"
                      >
                        <div className="flex items-center gap-3">
                          <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-rose-400/25 bg-rose-500/12 text-rose-400">
                            <Video className="h-4.5 w-4.5" />
                          </span>
                          <div>
                            <p className="text-sm font-bold text-slate-100">
                              YouTube නාලිකාව
                            </p>
                            <p className="text-[11px] text-slate-400">
                              @AkilaWimalaweera
                            </p>
                          </div>
                        </div>
                        <ExternalLink className="h-4 w-4 text-slate-400" />
                      </a>
                    </div>
                  </Card>
                </div>
              </div>
            </div>
          )}

          {/* =================== LESSONS & YOUTUBE =================== */}
          {activeSection === "lessons" && (
            <div key="section-lessons" className="animate-fade-up space-y-6">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <Badge tone="sky" className="mb-1.5">
                    <Youtube className="h-3.5 w-3.5" />
                    {isLiveYouTubeFeed ? "YouTube නාලිකාව (සජීවී)" : "YouTube වීඩියෝ"}
                  </Badge>
                  <h2 className="text-xl font-extrabold text-white">
                    මාතෘකා අනුව වීඩියෝ පාඩම්
                  </h2>
                </div>

                <div className="relative w-full sm:w-64">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={videoSearch}
                    onChange={(e) => setVideoSearch(e.target.value)}
                    placeholder="වීඩියෝ සොයන්න..."
                    className="h-10 w-full rounded-full border border-input bg-[#0a1326] pl-9 pr-4 text-sm text-foreground placeholder:text-slate-500 outline-none transition focus:border-sky-400/70 focus:ring-2 focus:ring-sky-400/20"
                  />
                </div>
              </div>

              <div className="flex gap-2 overflow-x-auto pb-1">
                {youtubeTopics.map((topic) => {
                  const active = topicFilter === topic;
                  return (
                    <button
                      key={topic}
                      type="button"
                      onClick={() => setTopicFilter(topic)}
                      className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                        active
                          ? "bg-gradient-to-r from-amber-400 to-amber-500 text-[#071124] shadow-sm shadow-amber-500/25"
                          : "border border-border bg-card text-slate-300 hover:border-sky-400/40 hover:text-white"
                      }`}
                    >
                      {topic === "all"
                        ? `සියලු මාතෘකා (${youtubeVideos.length})`
                        : topic}
                    </button>
                  );
                })}
              </div>

              {filteredYouTubeVideos.length === 0 ? (
                <Card className="p-8 text-center text-sm text-muted-foreground">
                  ගැළපෙන වීඩියෝ හමු නොවීය. වෙනත් මාතෘකාවක් හෝ වචනයක් උත්සාහ කරන්න.
                </Card>
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {filteredYouTubeVideos.map((video) => (
                    <Card
                      key={video.id}
                      className="card-hover-lift flex flex-col overflow-hidden border-border bg-card/90"
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setActiveVideo({
                            id: video.id,
                            title: video.title,
                            description: video.description,
                            url: video.url,
                            isLmsLesson: false,
                            topic: video.topic,
                          })
                        }
                        className="group relative block aspect-video w-full overflow-hidden bg-black cursor-pointer"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={video.thumbnail}
                          alt={video.title}
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-[#060c1a]/25 transition group-hover:bg-[#060c1a]/40" />
                        <span className="absolute bottom-2.5 left-2.5 flex h-10 w-10 items-center justify-center rounded-full bg-rose-600 text-white shadow-lg shadow-rose-600/40 transition group-hover:scale-110">
                          <Play className="ml-0.5 h-4 w-4 fill-current" />
                        </span>
                      </button>

                      <div className="flex flex-1 flex-col justify-between p-4">
                        <div>
                          <div className="mb-2 flex items-center justify-between gap-2">
                            <Badge tone="gold">{video.topic}</Badge>
                            <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                              <Calendar className="h-3 w-3" />
                              {formatDate(video.published_at)}
                            </span>
                          </div>
                          <h3 className="line-clamp-2 text-sm font-bold leading-snug text-slate-100">
                            {video.title}
                          </h3>
                          {video.description && (
                            <p className="mt-1 line-clamp-2 text-xs text-slate-400">
                              {video.description}
                            </p>
                          )}
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* =================== CLASS TEST MARKS =================== */}
          {activeSection === "marks" && (
            <div key="section-marks" className="animate-fade-up space-y-4">
              <ClassTestMarksCard marks={classTestMarks} compact={false} />
            </div>
          )}

          {/* =================== CLASS PAYMENTS =================== */}
          {activeSection === "payments" && (
            <div key="section-payments" className="animate-fade-up space-y-4">
              <ClassPaymentsCard
                payments={classPayments}
                student={profile}
                compact={false}
                isDemoMode={isDemoMode}
              />
            </div>
          )}
        </main>
      </div>

      {/* Video Player Modal */}
      <Dialog
        open={Boolean(activeVideo)}
        onOpenChange={(open) => {
          if (!open) setActiveVideo(null);
        }}
      >
        <DialogContent
          title={activeVideo?.title}
          description={activeVideo?.description ?? undefined}
        >
          {embedUrl ? (
            <div className="aspect-video w-full overflow-hidden rounded-xl border border-white/10 bg-black">
              <iframe
                src={embedUrl}
                title={activeVideo?.title ?? "Video Player"}
                className="h-full w-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          ) : (
            <div className="rounded-xl border border-border bg-muted p-6 text-center text-sm text-muted-foreground">
              වීඩියෝ සබැඳිය පූරණය කළ නොහැක.
            </div>
          )}

          {activeVideo && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              {activeVideo.isLmsLesson ? (
                <Button
                  variant={
                    completedIds.includes(activeVideo.id)
                      ? "secondary"
                      : "accent"
                  }
                  size="sm"
                  onClick={() => toggleComplete(activeVideo.id)}
                >
                  <CheckCircle2 className="h-4 w-4" />
                  {completedIds.includes(activeVideo.id)
                    ? "පාඩම අවසන් කළා"
                    : "අවසන් කළා ලෙස සලකුණු කරන්න"}
                </Button>
              ) : (
                <Button asChild variant="outline" size="sm">
                  <a
                    href={activeVideo.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Youtube className="h-4 w-4 text-rose-400" />
                    YouTube හි නරඹන්න
                  </a>
                </Button>
              )}

              {activeVideo.pdfUrl && (
                <Button asChild variant="outline" size="sm">
                  <a
                    href={activeVideo.pdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <FileText className="h-4 w-4" />
                    PDF සටහන බාගන්න
                  </a>
                </Button>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

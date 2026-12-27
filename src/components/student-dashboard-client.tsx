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
  Circle,
  Clock,
  ExternalLink,
  FileText,
  LayoutDashboard,
  LogOut,
  MessageCircle,
  Play,
  Search,
  ShieldCheck,
  Sparkles,
  Video,
  Youtube,
} from "lucide-react";
import type {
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
import { getYouTubeEmbedUrl, getYouTubeThumbnailUrl } from "@/lib/youtube";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { SITE_CONFIG } from "@/lib/site-config";

interface StudentDashboardClientProps {
  profile: Profile;
  units: Unit[];
  lessons: Lesson[];
  youtubeVideos: YouTubeChannelVideo[];
  isLiveYouTubeFeed: boolean;
  classTestMarks: ClassTestMark[];
  initialCompletedIds: string[];
  isDemoMode: boolean;
}

type DashboardTab = "overview" | "videos" | "marks";

interface ActiveVideoModal {
  id: string;
  title: string;
  description?: string | null;
  url: string;
  pdfUrl?: string | null;
  isLmsLesson: boolean;
  topic?: string;
}

const GRADE_FILTERS: { value: "all" | "11" | "10" | "9"; label: string }[] = [
  { value: "all", label: "සියල්ල" },
  { value: "11", label: "11 ශ්‍රේණිය (O/L)" },
  { value: "10", label: "10 ශ්‍රේණිය" },
  { value: "9", label: "9 ශ්‍රේණිය" },
];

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

export function StudentDashboardClient({
  profile,
  units,
  lessons,
  youtubeVideos,
  isLiveYouTubeFeed,
  classTestMarks,
  initialCompletedIds,
  isDemoMode,
}: StudentDashboardClientProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<DashboardTab>("overview");
  const [gradeFilter, setGradeFilter] = useState<"all" | "11" | "10" | "9">(
    "all"
  );
  const [topicFilter, setTopicFilter] = useState<string>("all");
  const [videoSearch, setVideoSearch] = useState("");
  const [activeVideo, setActiveVideo] = useState<ActiveVideoModal | null>(null);
  const [completedIds, setCompletedIds] = useState<string[]>(
    initialCompletedIds
  );
  const [busyLessonId, setBusyLessonId] = useState<string | null>(null);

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

  const filteredUnits = useMemo(() => {
    if (gradeFilter === "all") return units;
    return units.filter((u) => u.grade === gradeFilter);
  }, [units, gradeFilter]);

  const lessonsByUnit = useMemo(() => {
    const map = new Map<string, Lesson[]>();
    for (const lesson of lessons) {
      const key = lesson.unit_id ?? "unassigned";
      const list = map.get(key) ?? [];
      list.push(lesson);
      map.set(key, list);
    }
    return map;
  }, [lessons]);

  const embedUrl = activeVideo ? getYouTubeEmbedUrl(activeVideo.url) : null;

  async function toggleComplete(lessonId: string) {
    const alreadyDone = completedIds.includes(lessonId);
    setBusyLessonId(lessonId);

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

    setBusyLessonId(null);
  }

  async function handleLogout() {
    const supabase = createSupabaseBrowserClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    router.push("/");
    router.refresh();
  }

  const tabs: { id: DashboardTab; label: string; icon: React.ReactNode }[] = [
    {
      id: "overview",
      label: "දළ විශ්ලේෂණය",
      icon: <LayoutDashboard className="h-4 w-4" />,
    },
    {
      id: "videos",
      label: "වීඩියෝ & YouTube",
      icon: <Youtube className="h-4 w-4" />,
    },
    {
      id: "marks",
      label: "පන්ති ලකුණු",
      icon: <BarChart3 className="h-4 w-4" />,
    },
  ];

  return (
    <div className="min-h-screen bg-background pb-16">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-border bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-accent text-white shadow-xs">
              <BookOpenCheck className="h-5 w-5" />
            </span>
            <div className="leading-tight">
              <p className="text-sm font-extrabold text-primary">
                {SITE_CONFIG.brandName}
              </p>
              <p className="text-[11px] font-medium text-muted-foreground">
                ශිෂ්‍ය පුවරුව · {profile.ol_year} O/L
              </p>
            </div>
          </Link>

          <div className="flex items-center gap-2">
            <Button asChild variant="secondary" size="sm">
              <Link href="/#papers">
                <FileText className="h-4 w-4" />
                <span className="hidden sm:inline">ප්‍රශ්න පත්‍ර</span>
              </Link>
            </Button>
            {profile.role === "admin" && (
              <Button asChild variant="secondary" size="sm">
                <Link href="/admin">
                  <ShieldCheck className="h-4 w-4" />
                  <span className="hidden sm:inline">Admin</span>
                </Link>
              </Button>
            )}
            <Button variant="outline" size="sm" onClick={handleLogout}>
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">ඉවත් වන්න</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 pt-6 sm:px-6">
        {/* Welcome Heading */}
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold text-accent">
              {profile.ol_year} O/L කණ්ඩායම
            </p>
            <h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
              ආයුබෝවන්, {profile.full_name}
            </h1>
          </div>
          <a
            href={SITE_CONFIG.contact.whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex w-fit items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1.5 text-xs font-bold text-emerald-800 transition hover:bg-emerald-100"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            ගුරුතුමා සමඟ සම්බන්ධ වන්න
          </a>
        </div>

        {isDemoMode && (
          <div className="rounded-2xl border border-amber-300 bg-amber-50 p-3.5 text-xs leading-relaxed text-amber-900">
            <strong>Demo පෙරදසුන:</strong> Supabase සම්බන්ධ කළ පසු ඔබේ සැබෑ ගිණුම්, පාඩම් හා පන්ති ලකුණු මෙහි දිස්වනු ඇත.
          </div>
        )}

        {/* O/L Exam Countdown Timer */}
        <OlCountdown olYear={profile.ol_year} />

        {/* Interactive Dashboard Tabs */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2.5 text-sm font-bold transition cursor-pointer ${
                  active
                    ? "bg-primary text-white shadow-sm"
                    : "border border-border bg-white text-foreground hover:bg-secondary/70"
                }`}
              >
                {tab.icon}
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* =================== TAB 1: OVERVIEW =================== */}
        {activeTab === "overview" && (
          <div className="space-y-6">
            {/* Smart Quick Stats Row */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
              <Card className="border-border bg-white p-4">
                <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  පාඩම් ප්‍රගතිය
                </div>
                <p className="mt-2 text-2xl font-extrabold text-foreground">
                  {progressPct}%
                </p>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-primary to-accent transition-all"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </Card>

              <Card className="border-border bg-white p-4">
                <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
                  <Award className="h-4 w-4 text-accent" />
                  සාමාන්‍ය ලකුණු
                </div>
                <p className="mt-2 text-2xl font-extrabold text-primary">
                  {avgMark}%
                </p>
                <p className="mt-1 text-[11px] text-muted-foreground">
                  පරීක්ෂණ {classTestMarks.length}ක් පදනම්ව
                </p>
              </Card>

              <Card className="border-border bg-white p-4">
                <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
                  <Youtube className="h-4 w-4 text-red-600" />
                  YouTube වීඩියෝ
                </div>
                <p className="mt-2 text-2xl font-extrabold text-foreground">
                  {youtubeVideos.length}
                </p>
                <p className="mt-1 text-[11px] text-muted-foreground">
                  {isLiveYouTubeFeed ? "සජීවී නාලිකා යාවත්කාලීනය" : "පාඩම් එකතුව"}
                </p>
              </Card>

              <Card className="border-border bg-white p-4">
                <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
                  <Video className="h-4 w-4 text-primary" />
                  අවසන් කළ පාඩම්
                </div>
                <p className="mt-2 text-2xl font-extrabold text-foreground">
                  {completedIds.length}
                  <span className="text-sm font-semibold text-muted-foreground">
                    {" "}
                    / {lessons.length}
                  </span>
                </p>
                <p className="mt-1 text-[11px] text-muted-foreground">
                  දිගටම ඉදිරියට යන්න!
                </p>
              </Card>
            </div>

            {/* Two-column smart overview */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <ClassTestMarksCard
                  marks={classTestMarks}
                  compact={true}
                  onViewAll={() => setActiveTab("marks")}
                />
              </div>

              {/* Quick Actions Panel */}
              <div className="space-y-4 lg:col-span-5">
                <Card className="border-border bg-white p-5">
                  <h2 className="mb-3 flex items-center gap-2 text-base font-extrabold text-foreground">
                    <Sparkles className="h-4.5 w-4.5 text-accent" />
                    ඉක්මන් ප්‍රවේශය
                  </h2>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-1">
                    <Link
                      href="/#papers"
                      className="flex items-center justify-between rounded-2xl border border-border bg-[#fffaf5] p-3.5 transition hover:border-accent/50 hover:shadow-xs"
                    >
                      <div className="flex items-center gap-3">
                        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                          <FileText className="h-4.5 w-4.5" />
                        </span>
                        <div>
                          <p className="text-sm font-bold text-foreground">
                            පසුගිය විභාග ප්‍රශ්න පත්‍ර
                          </p>
                          <p className="text-[11px] text-muted-foreground">
                            2016 – 2026 O/L පත්‍ර බාගත කරන්න
                          </p>
                        </div>
                      </div>
                      <ExternalLink className="h-4 w-4 text-muted-foreground" />
                    </Link>

                    <button
                      type="button"
                      onClick={() => setActiveTab("videos")}
                      className="flex items-center justify-between rounded-2xl border border-border bg-[#fffaf5] p-3.5 text-left transition hover:border-accent/50 hover:shadow-xs cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-red-100 text-red-600">
                          <Youtube className="h-4.5 w-4.5" />
                        </span>
                        <div>
                          <p className="text-sm font-bold text-foreground">
                            YouTube වීඩියෝ පුස්තකාලය
                          </p>
                          <p className="text-[11px] text-muted-foreground">
                            මාතෘකා අනුව නවතම පාඩම් නරඹන්න
                          </p>
                        </div>
                      </div>
                      <Play className="h-4 w-4 text-muted-foreground" />
                    </button>

                    <a
                      href={SITE_CONFIG.contact.youtube}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between rounded-2xl border border-border bg-[#fffaf5] p-3.5 transition hover:border-accent/50 hover:shadow-xs"
                    >
                      <div className="flex items-center gap-3">
                        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent/15 text-accent">
                          <Sparkles className="h-4.5 w-4.5" />
                        </span>
                        <div>
                          <p className="text-sm font-bold text-foreground">
                            Akila Wimalaweera නාලිකාව
                          </p>
                          <p className="text-[11px] text-muted-foreground">
                            Subscribe කර නව වීඩියෝ ලබාගන්න
                          </p>
                        </div>
                      </div>
                      <ExternalLink className="h-4 w-4 text-muted-foreground" />
                    </a>
                  </div>
                </Card>

                {/* Latest 3 YouTube Videos Mini List */}
                <Card className="border-border bg-white p-5">
                  <div className="mb-3 flex items-center justify-between">
                    <h2 className="text-sm font-extrabold text-foreground">
                      නවතම YouTube වීඩියෝ
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab("videos")}
                      className="text-xs font-bold text-primary hover:text-accent cursor-pointer"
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
                        className="group flex w-full items-center gap-3 rounded-xl p-1.5 text-left transition hover:bg-[#fffaf5] cursor-pointer"
                      >
                        <div className="relative h-14 w-24 shrink-0 overflow-hidden rounded-lg bg-black">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={v.thumbnail}
                            alt={v.title}
                            className="h-full w-full object-cover transition group-hover:scale-105"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <Badge tone="orange" className="mb-1 px-2 py-0 text-[10px]">
                            {v.topic}
                          </Badge>
                          <p className="line-clamp-1 text-xs font-bold text-foreground">
                            {v.title}
                          </p>
                          <p className="text-[10px] text-muted-foreground">
                            {formatDate(v.published_at)}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                </Card>
              </div>
            </div>
          </div>
        )}

        {/* =================== TAB 2: YOUTUBE & LESSONS =================== */}
        {activeTab === "videos" && (
          <div className="space-y-8">
            {/* YouTube Channel Section */}
            <section className="space-y-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <Badge tone="red" className="mb-1.5">
                    <Youtube className="h-3.5 w-3.5" />
                    {isLiveYouTubeFeed ? "YouTube නාලිකාව (සජීවී)" : "YouTube වීඩියෝ"}
                  </Badge>
                  <h2 className="text-xl font-extrabold text-foreground">
                    Akila Wimalaweera — මාතෘකා අනුව වීඩියෝ
                  </h2>
                </div>

                {/* Search Box */}
                <div className="relative w-full sm:w-64">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <input
                    type="text"
                    value={videoSearch}
                    onChange={(e) => setVideoSearch(e.target.value)}
                    placeholder="වීඩියෝ සොයන්න..."
                    className="h-10 w-full rounded-full border border-border bg-white pl-9 pr-4 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
                  />
                </div>
              </div>

              {/* Topic Filter Chips */}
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
                          ? "bg-accent text-white shadow-xs"
                          : "border border-border bg-white text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {topic === "all" ? `සියලු මාතෘකා (${youtubeVideos.length})` : topic}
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
                      className="flex flex-col overflow-hidden border-border bg-white transition hover:border-accent/50 hover:shadow-md"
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
                          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-black/20 transition group-hover:bg-black/35" />
                        <span className="absolute left-1/2 top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-red-600 text-white shadow-lg transition group-hover:scale-110">
                          <Play className="ml-0.5 h-5 w-5 fill-current" />
                        </span>
                      </button>

                      <div className="flex flex-1 flex-col justify-between p-4">
                        <div>
                          <div className="mb-2 flex items-center justify-between gap-2">
                            <Badge tone="orange">{video.topic}</Badge>
                            <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                              <Calendar className="h-3 w-3" />
                              {formatDate(video.published_at)}
                            </span>
                          </div>
                          <h3 className="line-clamp-2 text-sm font-bold leading-snug text-foreground">
                            {video.title}
                          </h3>
                          {video.description && (
                            <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                              {video.description}
                            </p>
                          )}
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </section>

            {/* Structured LMS Units & Lessons */}
            <section className="space-y-4 border-t border-border/70 pt-6">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <h2 className="text-xl font-extrabold text-primary">
                  විෂය ඒකක අනුව පාඩම්
                </h2>
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {GRADE_FILTERS.map((f) => {
                    const active = gradeFilter === f.value;
                    return (
                      <button
                        key={f.value}
                        type="button"
                        onClick={() => setGradeFilter(f.value)}
                        className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                          active
                            ? "bg-primary text-white shadow-xs"
                            : "border border-border bg-white text-foreground hover:bg-secondary/60"
                        }`}
                      >
                        {f.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {filteredUnits.length === 0 ? (
                <Card className="p-8 text-center text-sm text-muted-foreground">
                  මෙම ශ්‍රේණියට තවමත් පාඩම් එක් කර නොමැත.
                </Card>
              ) : (
                <div className="space-y-6">
                  {filteredUnits.map((unit) => {
                    const unitLessons = lessonsByUnit.get(unit.id) ?? [];
                    return (
                      <div key={unit.id} className="space-y-3">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge tone="orange">{unit.grade} ශ්‍රේණිය</Badge>
                          <h3 className="text-base font-extrabold text-primary sm:text-lg">
                            {unit.title_si}
                          </h3>
                        </div>

                        {unitLessons.length === 0 ? (
                          <Card className="p-4 text-sm text-muted-foreground">
                            මෙම ඒකකයට තවමත් වීඩියෝ පාඩම් එක් කර නොමැත.
                          </Card>
                        ) : (
                          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            {unitLessons.map((lesson) => {
                              const thumb = getYouTubeThumbnailUrl(lesson.youtube_url);
                              const isDone = completedIds.includes(lesson.id);

                              return (
                                <Card
                                  key={lesson.id}
                                  className="overflow-hidden border-border bg-white transition hover:border-accent/50 hover:shadow-md"
                                >
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setActiveVideo({
                                        id: lesson.id,
                                        title: lesson.title_si,
                                        description: lesson.description_si,
                                        url: lesson.youtube_url,
                                        pdfUrl: lesson.pdf_url,
                                        isLmsLesson: true,
                                      })
                                    }
                                    className="group relative block aspect-video w-full overflow-hidden bg-gradient-to-br from-primary to-accent cursor-pointer"
                                  >
                                    {thumb && (
                                      // eslint-disable-next-line @next/next/no-img-element
                                      <img
                                        src={thumb}
                                        alt={lesson.title_si}
                                        className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                                      />
                                    )}
                                    <div className="absolute inset-0 bg-black/25 transition group-hover:bg-black/35" />
                                    <span className="absolute left-1/2 top-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-accent text-white shadow-lg transition group-hover:scale-110">
                                      <Play className="ml-0.5 h-5 w-5 fill-current" />
                                    </span>
                                    {lesson.duration_label && (
                                      <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-md bg-black/80 px-2 py-0.5 text-xs font-semibold text-white">
                                        <Clock className="h-3 w-3" />
                                        {lesson.duration_label}
                                      </span>
                                    )}
                                  </button>

                                  <div className="p-4">
                                    <h4 className="line-clamp-2 text-sm font-bold text-foreground">
                                      {lesson.title_si}
                                    </h4>
                                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                                      <button
                                        type="button"
                                        disabled={busyLessonId === lesson.id}
                                        onClick={() => toggleComplete(lesson.id)}
                                        className={`inline-flex items-center gap-1.5 text-xs font-semibold transition cursor-pointer ${
                                          isDone
                                            ? "text-emerald-700"
                                            : "text-muted-foreground hover:text-primary"
                                        }`}
                                      >
                                        {isDone ? (
                                          <CheckCircle2 className="h-4 w-4" />
                                        ) : (
                                          <Circle className="h-4 w-4" />
                                        )}
                                        {isDone ? "අවසන් කළා" : "අවසන් ලෙස සලකුණු කරන්න"}
                                      </button>

                                      {lesson.pdf_url && (
                                        <a
                                          href={lesson.pdf_url}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="inline-flex items-center gap-1 rounded-lg bg-secondary px-2.5 py-1 text-xs font-semibold text-primary hover:bg-[#fed7aa]"
                                        >
                                          <FileText className="h-3.5 w-3.5" />
                                          PDF
                                        </a>
                                      )}
                                    </div>
                                  </div>
                                </Card>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        )}

        {/* =================== TAB 3: CLASS TEST MARKS =================== */}
        {activeTab === "marks" && (
          <div className="space-y-4">
            <ClassTestMarksCard marks={classTestMarks} compact={false} />
          </div>
        )}
      </main>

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
            <div className="aspect-video w-full overflow-hidden rounded-xl bg-black">
              <iframe
                src={embedUrl}
                title={activeVideo?.title ?? "Video Player"}
                className="h-full w-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          ) : (
            <div className="rounded-xl bg-muted p-6 text-center text-sm text-muted-foreground">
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
                    <Youtube className="h-4 w-4 text-red-600" />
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

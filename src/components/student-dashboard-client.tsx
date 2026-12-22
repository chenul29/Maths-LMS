"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BookOpenCheck,
  CheckCircle2,
  Circle,
  Clock,
  FileText,
  LogOut,
  Play,
  ShieldCheck,
  Video,
} from "lucide-react";
import type { Lesson, Profile, Unit } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { getYouTubeEmbedUrl, getYouTubeThumbnailUrl } from "@/lib/youtube";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { SITE_CONFIG } from "@/lib/site-config";

interface StudentDashboardClientProps {
  profile: Profile;
  units: Unit[];
  lessons: Lesson[];
  initialCompletedIds: string[];
  isDemoMode: boolean;
}

const GRADE_FILTERS: { value: "all" | "11" | "10" | "9"; label: string }[] = [
  { value: "all", label: "සියල්ල" },
  { value: "11", label: "11 ශ්‍රේණිය (O/L)" },
  { value: "10", label: "10 ශ්‍රේණිය" },
  { value: "9", label: "9 ශ්‍රේණිය" },
];

export function StudentDashboardClient({
  profile,
  units,
  lessons,
  initialCompletedIds,
  isDemoMode,
}: StudentDashboardClientProps) {
  const router = useRouter();
  const [gradeFilter, setGradeFilter] = useState<"all" | "11" | "10" | "9">(
    "all"
  );
  const [activeLesson, setActiveLesson] = useState<Lesson | null>(null);
  const [completedIds, setCompletedIds] = useState<string[]>(
    initialCompletedIds
  );
  const [busyLessonId, setBusyLessonId] = useState<string | null>(null);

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

  const embedUrl = activeLesson
    ? getYouTubeEmbedUrl(activeLesson.youtube_url)
    : null;

  async function toggleComplete(lessonId: string) {
    const alreadyDone = completedIds.includes(lessonId);
    setBusyLessonId(lessonId);

    // Optimistic update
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

  return (
    <div className="min-h-screen bg-background pb-16">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-border bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-accent text-white">
              <BookOpenCheck className="h-5 w-5" />
            </span>
            <div className="leading-tight">
              <p className="text-sm font-extrabold text-primary">
                {SITE_CONFIG.brandName}
              </p>
              <p className="text-[11px] font-medium text-muted-foreground">
                ශිෂ්‍ය පුවරුව
              </p>
            </div>
          </Link>

          <div className="flex items-center gap-2">
            <Button asChild variant="secondary" size="sm">
              <Link href="/#papers">
                <FileText className="h-4 w-4" />
                <span className="hidden sm:inline">ප්‍රශ්න පත්‍ර & MCQ</span>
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

      <main className="mx-auto max-w-5xl px-4 pt-6">
        {/* Welcome Banner */}
        <div className="mb-6 rounded-3xl bg-gradient-to-r from-primary via-[#9a1b1b] to-accent p-5 text-white shadow-lg sm:p-7">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <span className="inline-flex rounded-full bg-white/20 px-3 py-1 text-xs font-semibold">
                {profile.ol_year} O/L කණ්ඩායම
              </span>
              <h1 className="mt-2.5 text-2xl font-extrabold sm:text-3xl">
                ආයුබෝවන්, {profile.full_name}
              </h1>
              <p className="mt-1 text-sm text-orange-100">
                ඔබේ ශ්‍රේණිය තෝරා අද දින වීඩියෝ පාඩම් නරඹන්න.
              </p>
            </div>

            <div className="flex gap-3">
              <div className="rounded-2xl bg-white/15 px-4 py-3 text-center backdrop-blur-xs">
                <p className="text-xl font-extrabold">{lessons.length}</p>
                <p className="text-[11px] text-orange-100">මුළු පාඩම්</p>
              </div>
              <div className="rounded-2xl bg-white/15 px-4 py-3 text-center backdrop-blur-xs">
                <p className="text-xl font-extrabold">{completedIds.length}</p>
                <p className="text-[11px] text-orange-100">අවසන් කළ</p>
              </div>
            </div>
          </div>
        </div>

        {isDemoMode && (
          <div className="mb-5 rounded-2xl border border-amber-300 bg-amber-50 p-3.5 text-xs leading-relaxed text-amber-900">
            <strong>Demo පෙරදසුන:</strong> Supabase API යතුරු සම්බන්ධ කළ පසු ඔබේ සැබෑ ගිණුම් හා පාඩම් මෙහි දිස්වනු ඇත.
          </div>
        )}

        {/* Grade Filter Pills */}
        <div className="mb-6 flex gap-2 overflow-x-auto pb-1">
          {GRADE_FILTERS.map((f) => {
            const active = gradeFilter === f.value;
            return (
              <button
                key={f.value}
                type="button"
                onClick={() => setGradeFilter(f.value)}
                className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition cursor-pointer ${
                  active
                    ? "bg-primary text-white shadow-sm"
                    : "border border-border bg-white text-foreground hover:bg-secondary/60"
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>

        {/* Units & Video Lessons */}
        {filteredUnits.length === 0 ? (
          <Card className="p-10 text-center">
            <Video className="mx-auto mb-3 h-10 w-10 text-muted-foreground/60" />
            <p className="text-base font-bold text-foreground">
              තවමත් පාඩම් එක් කර නොමැත
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              වෙනත් ශ්‍රේණියක් තෝරන්න හෝ පසුව නැවත පරීක්ෂා කරන්න.
            </p>
          </Card>
        ) : (
          <div className="space-y-6">
            {filteredUnits.map((unit) => {
              const unitLessons = lessonsByUnit.get(unit.id) ?? [];
              return (
                <section key={unit.id} className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <Badge tone="orange">{unit.grade} ශ්‍රේණිය</Badge>
                        <h2 className="text-lg font-extrabold text-primary sm:text-xl">
                          {unit.title_si}
                        </h2>
                      </div>
                      {unit.description_si && (
                        <p className="mt-1 text-sm text-muted-foreground">
                          {unit.description_si}
                        </p>
                      )}
                    </div>
                  </div>

                  {unitLessons.length === 0 ? (
                    <Card className="p-5 text-sm text-muted-foreground">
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
                            className="overflow-hidden border-border transition hover:border-accent/50 hover:shadow-md"
                          >
                            <button
                              type="button"
                              onClick={() => setActiveLesson(lesson)}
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
                              <span className="absolute left-1/2 top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-accent text-white shadow-lg transition group-hover:scale-110">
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
                              <h3 className="line-clamp-2 text-sm font-bold text-foreground sm:text-base">
                                {lesson.title_si}
                              </h3>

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
                </section>
              );
            })}
          </div>
        )}
      </main>

      {/* Video Player Modal */}
      <Dialog
        open={Boolean(activeLesson)}
        onOpenChange={(open) => {
          if (!open) setActiveLesson(null);
        }}
      >
        <DialogContent
          title={activeLesson?.title_si}
          description={activeLesson?.description_si ?? undefined}
        >
          {embedUrl ? (
            <div className="aspect-video w-full overflow-hidden rounded-xl bg-black">
              <iframe
                src={embedUrl}
                title={activeLesson?.title_si ?? "Lesson Video"}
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

          {activeLesson && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <Button
                variant={
                  completedIds.includes(activeLesson.id) ? "secondary" : "accent"
                }
                size="sm"
                onClick={() => toggleComplete(activeLesson.id)}
              >
                <CheckCircle2 className="h-4 w-4" />
                {completedIds.includes(activeLesson.id)
                  ? "පාඩම අවසන් කළා"
                  : "අවසන් කළා ලෙස සලකුණු කරන්න"}
              </Button>

              {activeLesson.pdf_url && (
                <Button asChild variant="outline" size="sm">
                  <a
                    href={activeLesson.pdf_url}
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

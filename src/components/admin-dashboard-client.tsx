"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BarChart3,
  BookOpenCheck,
  FolderPlus,
  LayoutDashboard,
  LogOut,
  Plus,
  Trash2,
  Users,
  Video,
  CheckCircle2,
  XCircle,
  ExternalLink,
  FileText,
  Sparkles,
  HelpCircle,
  Download,
  Clock,
} from "lucide-react";
import type {
  ClassTestMark,
  GradeFilter,
  Lesson,
  LivePaper,
  McqQuestion,
  Paper,
  PaperCategory,
  Profile,
  Unit,
} from "@/lib/types";
import { StudentMarksDialog } from "@/components/student-marks-dialog";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { GRADE_OPTIONS, formatMobileDisplay } from "@/lib/auth-helpers";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { SITE_CONFIG } from "@/lib/site-config";

type AdminTab = "overview" | "lessons" | "units" | "papers" | "live_mcq" | "students";

const PAPER_CATEGORY_OPTIONS: { value: PaperCategory; label: string }[] = [
  { value: "past_paper", label: "පසුගිය විභාග (Past Paper)" },
  { value: "model_paper", label: "ආදර්ශ පත්‍ර (Model Paper)" },
  { value: "term_paper", label: "වාර විභාග (Term Paper)" },
  { value: "tutorial", label: "නිබන්ධන (Tutorial)" },
];

const OPTION_LETTERS = ["A", "B", "C", "D"];

interface AdminDashboardClientProps {
  initialUnits: Unit[];
  initialLessons: Lesson[];
  initialStudents: Profile[];
  initialPapers: Paper[];
  initialLivePapers: LivePaper[];
  initialQuestions: McqQuestion[];
  initialMarks: ClassTestMark[];
  isDemoMode: boolean;
}

export function AdminDashboardClient({
  initialUnits,
  initialLessons,
  initialStudents,
  initialPapers,
  initialLivePapers,
  initialQuestions,
  initialMarks,
  isDemoMode,
}: AdminDashboardClientProps) {
  const router = useRouter();
  const [tab, setTab] = useState<AdminTab>("overview");
  const [units, setUnits] = useState<Unit[]>(initialUnits);
  const [lessons, setLessons] = useState<Lesson[]>(initialLessons);
  const [students, setStudents] = useState<Profile[]>(initialStudents);
  const [papers, setPapers] = useState<Paper[]>(initialPapers);
  const [livePapers, setLivePapers] = useState<LivePaper[]>(initialLivePapers);
  const [questions, setQuestions] = useState<McqQuestion[]>(initialQuestions);
  const [allMarks, setAllMarks] = useState<ClassTestMark[]>(initialMarks);
  const [selectedStudent, setSelectedStudent] = useState<Profile | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Add Paper form
  const [paperTitle, setPaperTitle] = useState("");
  const [paperCategory, setPaperCategory] = useState<PaperCategory>("past_paper");
  const [paperGrade, setPaperGrade] = useState<GradeFilter>("11");
  const [paperYear, setPaperYear] = useState("2026");
  const [paperFileUrl, setPaperFileUrl] = useState("");
  const [paperAnswerUrl, setPaperAnswerUrl] = useState("");
  const [paperDesc, setPaperDesc] = useState("");

  // Live MCQ Paper form
  const [lpTitle, setLpTitle] = useState("");
  const [lpGrade, setLpGrade] = useState<GradeFilter>("11");
  const [lpTimeLimit, setLpTimeLimit] = useState("20");
  const [lpDesc, setLpDesc] = useState("");
  const [selectedLivePaperId, setSelectedLivePaperId] = useState<string>(
    initialLivePapers[0]?.id ?? ""
  );

  // Add MCQ Question form
  const [qText, setQText] = useState("");
  const [qOpt0, setQOpt0] = useState("");
  const [qOpt1, setQOpt1] = useState("");
  const [qOpt2, setQOpt2] = useState("");
  const [qOpt3, setQOpt3] = useState("");
  const [qCorrect, setQCorrect] = useState<number>(0);
  const [qExplanation, setQExplanation] = useState("");

  // Add Unit form
  const [unitGrade, setUnitGrade] = useState<"9" | "10" | "11">("11");
  const [unitTitle, setUnitTitle] = useState("");
  const [unitDesc, setUnitDesc] = useState("");

  // Add Lesson form
  const [lessonUnitId, setLessonUnitId] = useState(
    initialUnits[0]?.id ?? ""
  );
  const [lessonTitle, setLessonTitle] = useState("");
  const [lessonDesc, setLessonDesc] = useState("");
  const [lessonYoutube, setLessonYoutube] = useState("");
  const [lessonPdf, setLessonPdf] = useState("");
  const [lessonDuration, setLessonDuration] = useState("");
  const [lessonQuickLearn, setLessonQuickLearn] = useState(false);

  // Student filter
  const [studentYearFilter, setStudentYearFilter] = useState<string>("all");

  function flash(msg: string) {
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(null), 3500);
  }

  async function handleLogout() {
    const supabase = createSupabaseBrowserClient();
    if (supabase) await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  }

  async function handleAddUnit(e: React.FormEvent) {
    e.preventDefault();
    if (!unitTitle.trim()) return;
    setBusy(true);

    try {
      if (isDemoMode) {
        const fake: Unit = {
          id: `demo-unit-${Date.now()}`,
          grade: unitGrade,
          title_si: unitTitle.trim(),
          description_si: unitDesc.trim() || null,
          sort_order: units.length + 1,
          is_published: true,
          created_at: new Date().toISOString(),
        };
        setUnits((prev) => [...prev, fake]);
        setLessonUnitId(fake.id);
        setUnitTitle("");
        setUnitDesc("");
        flash("ඒකකය එක් කරන ලදී (Demo).");
        return;
      }

      const supabase = createSupabaseBrowserClient();
      if (!supabase) return;

      const { data, error } = await supabase
        .from("units")
        .insert({
          grade: unitGrade,
          title_si: unitTitle.trim(),
          description_si: unitDesc.trim() || null,
          sort_order: units.length + 1,
          is_published: true,
        })
        .select()
        .single();

      if (!error && data) {
        setUnits((prev) => [...prev, data as Unit]);
        setLessonUnitId((data as Unit).id);
        setUnitTitle("");
        setUnitDesc("");
        flash("නව ඒකකය සාර්ථකව එක් කරන ලදී.");
      }
    } finally {
      setBusy(false);
    }
  }

  async function handleDeleteUnit(id: string) {
    if (!isDemoMode) {
      const supabase = createSupabaseBrowserClient();
      if (!supabase) return;
      const { error } = await supabase.from("units").delete().eq("id", id);
      if (error) return;
    }
    setUnits((prev) => prev.filter((u) => u.id !== id));
    flash("ඒකකය ඉවත් කරන ලදී.");
  }

  async function handleAddLesson(e: React.FormEvent) {
    e.preventDefault();
    if (!lessonTitle.trim() || !lessonYoutube.trim()) return;
    setBusy(true);

    try {
      if (isDemoMode) {
        const fake: Lesson = {
          id: `demo-lesson-${Date.now()}`,
          unit_id: lessonUnitId || null,
          title_si: lessonTitle.trim(),
          description_si: lessonDesc.trim() || null,
          youtube_url: lessonYoutube.trim(),
          pdf_url: lessonPdf.trim() || null,
          duration_label: lessonDuration.trim() || null,
          is_quick_learn: lessonQuickLearn,
          is_published: true,
          sort_order: lessons.length + 1,
          created_at: new Date().toISOString(),
        };
        setLessons((prev) => [fake, ...prev]);
        setLessonTitle("");
        setLessonDesc("");
        setLessonYoutube("");
        setLessonPdf("");
        setLessonDuration("");
        setLessonQuickLearn(false);
        flash("වීඩියෝ පාඩම එක් කරන ලදී (Demo).");
        return;
      }

      const supabase = createSupabaseBrowserClient();
      if (!supabase) return;

      const { data, error } = await supabase
        .from("lessons")
        .insert({
          unit_id: lessonUnitId || null,
          title_si: lessonTitle.trim(),
          description_si: lessonDesc.trim() || null,
          youtube_url: lessonYoutube.trim(),
          pdf_url: lessonPdf.trim() || null,
          duration_label: lessonDuration.trim() || null,
          is_quick_learn: lessonQuickLearn,
          is_published: true,
          sort_order: lessons.length + 1,
        })
        .select()
        .single();

      if (!error && data) {
        setLessons((prev) => [data as Lesson, ...prev]);
        setLessonTitle("");
        setLessonDesc("");
        setLessonYoutube("");
        setLessonPdf("");
        setLessonDuration("");
        setLessonQuickLearn(false);
        flash("වීඩියෝ පාඩම සාර්ථකව එක් කරන ලදී.");
      }
    } finally {
      setBusy(false);
    }
  }

  async function handleToggleQuickLearn(lesson: Lesson) {
    const nextVal = !lesson.is_quick_learn;
    if (!isDemoMode) {
      const supabase = createSupabaseBrowserClient();
      if (!supabase) return;
      const { error } = await supabase
        .from("lessons")
        .update({ is_quick_learn: nextVal })
        .eq("id", lesson.id);
      if (error) return;
    }
    setLessons((prev) =>
      prev.map((l) =>
        l.id === lesson.id ? { ...l, is_quick_learn: nextVal } : l
      )
    );
  }

  async function handleDeleteLesson(id: string) {
    if (!isDemoMode) {
      const supabase = createSupabaseBrowserClient();
      if (!supabase) return;
      const { error } = await supabase.from("lessons").delete().eq("id", id);
      if (error) return;
    }
    setLessons((prev) => prev.filter((l) => l.id !== id));
    flash("වීඩියෝ පාඩම ඉවත් කරන ලදී.");
  }

  async function handleToggleStudentActive(student: Profile) {
    const nextActive = !student.is_active;
    if (!isDemoMode) {
      const supabase = createSupabaseBrowserClient();
      if (!supabase) return;
      const { error } = await supabase
        .from("profiles")
        .update({ is_active: nextActive })
        .eq("id", student.id);
      if (error) return;
    }
    setStudents((prev) =>
      prev.map((s) =>
        s.id === student.id ? { ...s, is_active: nextActive } : s
      )
    );
    flash(nextActive ? "ශිෂ්‍ය ගිණුම සක්‍රීය කළා." : "ශිෂ්‍ය ගිණුම අක්‍රීය කළා.");
  }

  async function handleAddPaper(e: React.FormEvent) {
    e.preventDefault();
    if (!paperTitle.trim() || !paperFileUrl.trim()) return;
    setBusy(true);
    try {
      if (isDemoMode) {
        const fake: Paper = {
          id: `demo-paper-${Date.now()}`,
          title_si: paperTitle.trim(),
          description_si: paperDesc.trim() || null,
          category: paperCategory,
          grade: paperGrade,
          year: paperYear.trim() || null,
          file_url: paperFileUrl.trim(),
          answer_url: paperAnswerUrl.trim() || null,
          is_published: true,
          created_at: new Date().toISOString(),
        };
        setPapers((prev) => [fake, ...prev]);
        setPaperTitle("");
        setPaperFileUrl("");
        setPaperAnswerUrl("");
        setPaperDesc("");
        flash("ප්‍රශ්න පත්‍රය එක් කරන ලදී (Demo).");
        return;
      }

      const supabase = createSupabaseBrowserClient();
      if (!supabase) return;
      const { data, error } = await supabase
        .from("papers")
        .insert({
          title_si: paperTitle.trim(),
          description_si: paperDesc.trim() || null,
          category: paperCategory,
          grade: paperGrade,
          year: paperYear.trim() || null,
          file_url: paperFileUrl.trim(),
          answer_url: paperAnswerUrl.trim() || null,
          is_published: true,
        })
        .select()
        .single();

      if (error) {
        flash(`දෝෂයකි: ${error.message}`);
        return;
      }
      if (data) {
        setPapers((prev) => [data as Paper, ...prev]);
        setPaperTitle("");
        setPaperFileUrl("");
        setPaperAnswerUrl("");
        setPaperDesc("");
        flash("ප්‍රශ්න පත්‍රය සාර්ථකව එක් කරන ලදී.");
      }
    } finally {
      setBusy(false);
    }
  }

  async function handleDeletePaper(id: string) {
    if (!isDemoMode) {
      const supabase = createSupabaseBrowserClient();
      if (!supabase) return;
      const { error } = await supabase.from("papers").delete().eq("id", id);
      if (error) {
        flash(`දෝෂයකි: ${error.message}`);
        return;
      }
    }
    setPapers((prev) => prev.filter((p) => p.id !== id));
    flash("ප්‍රශ්න පත්‍රය ඉවත් කරන ලදී.");
  }

  async function handleAddLivePaper(e: React.FormEvent) {
    e.preventDefault();
    if (!lpTitle.trim()) return;
    setBusy(true);
    const limit = Math.max(1, Number(lpTimeLimit) || 20);
    try {
      if (isDemoMode) {
        const fake: LivePaper = {
          id: `demo-lp-${Date.now()}`,
          title_si: lpTitle.trim(),
          description_si: lpDesc.trim() || null,
          grade: lpGrade,
          time_limit_minutes: limit,
          is_published: true,
          created_at: new Date().toISOString(),
        };
        setLivePapers((prev) => [fake, ...prev]);
        setSelectedLivePaperId(fake.id);
        setLpTitle("");
        setLpDesc("");
        flash("සජීවී MCQ පත්‍රය එක් කරන ලදී (Demo).");
        return;
      }

      const supabase = createSupabaseBrowserClient();
      if (!supabase) return;
      const { data, error } = await supabase
        .from("live_papers")
        .insert({
          title_si: lpTitle.trim(),
          description_si: lpDesc.trim() || null,
          grade: lpGrade,
          time_limit_minutes: limit,
          is_published: true,
        })
        .select()
        .single();

      if (error) {
        flash(`දෝෂයකි: ${error.message}`);
        return;
      }
      if (data) {
        const created = data as LivePaper;
        setLivePapers((prev) => [created, ...prev]);
        setSelectedLivePaperId(created.id);
        setLpTitle("");
        setLpDesc("");
        flash("සජීවී MCQ පත්‍රය සාර්ථකව සාදන ලදී.");
      }
    } finally {
      setBusy(false);
    }
  }

  async function handleDeleteLivePaper(id: string) {
    if (!isDemoMode) {
      const supabase = createSupabaseBrowserClient();
      if (!supabase) return;
      const { error } = await supabase.from("live_papers").delete().eq("id", id);
      if (error) {
        flash(`දෝෂයකි: ${error.message}`);
        return;
      }
    }
    setLivePapers((prev) => {
      const next = prev.filter((lp) => lp.id !== id);
      if (selectedLivePaperId === id) {
        setSelectedLivePaperId(next[0]?.id ?? "");
      }
      return next;
    });
    setQuestions((prev) => prev.filter((q) => q.live_paper_id !== id));
    flash("සජීවී MCQ පත්‍රය ඉවත් කරන ලදී.");
  }

  async function handleAddQuestion(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedLivePaperId || !qText.trim()) return;
    const options = [qOpt0.trim(), qOpt1.trim(), qOpt2.trim(), qOpt3.trim()];
    if (options.some((o) => !o)) {
      flash("කරුණාකර පිළිතුරු විකල්ප 4ම පුරවන්න.");
      return;
    }

    setBusy(true);
    const existingCount = questions.filter(
      (q) => q.live_paper_id === selectedLivePaperId
    ).length;

    try {
      if (isDemoMode) {
        const fake: McqQuestion = {
          id: `demo-q-${Date.now()}`,
          live_paper_id: selectedLivePaperId,
          question_text: qText.trim(),
          options,
          correct_option: qCorrect,
          explanation_si: qExplanation.trim() || null,
          sort_order: existingCount + 1,
          created_at: new Date().toISOString(),
        };
        setQuestions((prev) => [...prev, fake]);
        setQText("");
        setQOpt0("");
        setQOpt1("");
        setQOpt2("");
        setQOpt3("");
        setQCorrect(0);
        setQExplanation("");
        flash("MCQ ප්‍රශ්නය එක් කරන ලදී (Demo).");
        return;
      }

      const supabase = createSupabaseBrowserClient();
      if (!supabase) return;
      const { data, error } = await supabase
        .from("mcq_questions")
        .insert({
          live_paper_id: selectedLivePaperId,
          question_text: qText.trim(),
          options,
          correct_option: qCorrect,
          explanation_si: qExplanation.trim() || null,
          sort_order: existingCount + 1,
        })
        .select()
        .single();

      if (error) {
        flash(`දෝෂයකි: ${error.message}`);
        return;
      }
      if (data) {
        setQuestions((prev) => [...prev, data as McqQuestion]);
        setQText("");
        setQOpt0("");
        setQOpt1("");
        setQOpt2("");
        setQOpt3("");
        setQCorrect(0);
        setQExplanation("");
        flash("MCQ ප්‍රශ්නය සාර්ථකව එක් කරන ලදී.");
      }
    } finally {
      setBusy(false);
    }
  }

  async function handleDeleteQuestion(id: string) {
    if (!isDemoMode) {
      const supabase = createSupabaseBrowserClient();
      if (!supabase) return;
      const { error } = await supabase
        .from("mcq_questions")
        .delete()
        .eq("id", id);
      if (error) {
        flash(`දෝෂයකි: ${error.message}`);
        return;
      }
    }
    setQuestions((prev) => prev.filter((q) => q.id !== id));
    flash("ප්‍රශ්නය ඉවත් කරන ලදී.");
  }

  const visibleStudents =
    studentYearFilter === "all"
      ? students
      : students.filter((s) => s.ol_year === studentYearFilter);

  const quickLearnCount = lessons.filter((l) => l.is_quick_learn).length;

  return (
    <div className="min-h-screen bg-background pb-16">
      <header className="sticky top-0 z-30 border-b border-border bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-accent text-white">
              <BookOpenCheck className="h-5 w-5" />
            </span>
            <div className="leading-tight">
              <p className="text-sm font-extrabold text-primary">
                {SITE_CONFIG.brandName}
              </p>
              <p className="text-[11px] font-medium text-muted-foreground">
                ගුරු / Admin පුවරුව
              </p>
            </div>
          </Link>

          <div className="flex items-center gap-2">
            <Button asChild variant="secondary" size="sm">
              <Link href="/dashboard">ශිෂ්‍ය දසුන</Link>
            </Button>
            <Button variant="outline" size="sm" onClick={handleLogout}>
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">ඉවත් වන්න</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pt-6">
        {isDemoMode && (
          <div className="mb-4 rounded-2xl border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-900">
            <strong>Demo පෙරදසුන:</strong> Supabase API යතුරු සම්බන්ධ කළ පසු මෙම වෙනස්කම් සැබෑ දත්ත ගබඩාවේ සුරැකේ.
          </div>
        )}

        {statusMsg && (
          <div className="mb-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">
            <CheckCircle2 className="h-4 w-4" />
            {statusMsg}
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="mb-6 flex gap-2 overflow-x-auto pb-1">
          {[
            { id: "overview" as const, label: "දළ විශ්ලේෂණය", icon: LayoutDashboard },
            { id: "lessons" as const, label: "වීඩියෝ පාඩම්", icon: Video },
            { id: "units" as const, label: "ඒකක", icon: FolderPlus },
            { id: "papers" as const, label: "ප්‍රශ්න පත්‍ර", icon: FileText },
            { id: "live_mcq" as const, label: "සජීවී MCQ", icon: HelpCircle },
            { id: "students" as const, label: "සිසුන්", icon: Users },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold transition cursor-pointer ${
                  active
                    ? "bg-primary text-white shadow-sm"
                    : "border border-border bg-white text-foreground hover:bg-secondary/60"
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </button>
            );
          })}
        </div>

        {/* OVERVIEW TAB */}
        {tab === "overview" && (
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <Card className="p-5">
              <p className="text-xs font-semibold text-muted-foreground">
                ලියාපදිංචි සිසුන්
              </p>
              <p className="mt-2 text-3xl font-extrabold text-primary">
                {students.length}
              </p>
            </Card>
            <Card className="p-5">
              <p className="text-xs font-semibold text-muted-foreground">
                මුළු වීඩියෝ පාඩම්
              </p>
              <p className="mt-2 text-3xl font-extrabold text-accent">
                {lessons.length}
              </p>
            </Card>
            <Card className="p-5">
              <p className="text-xs font-semibold text-muted-foreground">
                ඒකක ගණන
              </p>
              <p className="mt-2 text-3xl font-extrabold text-primary">
                {units.length}
              </p>
            </Card>
            <Card className="p-5">
              <p className="text-xs font-semibold text-muted-foreground">
                Quick Learn වීඩියෝ
              </p>
              <p className="mt-2 text-3xl font-extrabold text-accent">
                {quickLearnCount}
              </p>
            </Card>
            <Card className="p-5">
              <p className="text-xs font-semibold text-muted-foreground">
                ප්‍රශ්න පත්‍ර (PDF)
              </p>
              <p className="mt-2 text-3xl font-extrabold text-primary">
                {papers.length}
              </p>
            </Card>
            <Card className="p-5">
              <p className="text-xs font-semibold text-muted-foreground">
                සජීවී MCQ පත්‍ර
              </p>
              <p className="mt-2 text-3xl font-extrabold text-accent">
                {livePapers.length}
              </p>
            </Card>
            <Card className="p-5">
              <p className="text-xs font-semibold text-muted-foreground">
                මුළු MCQ ප්‍රශ්න
              </p>
              <p className="mt-2 text-3xl font-extrabold text-primary">
                {questions.length}
              </p>
            </Card>
          </div>
        )}

        {/* LESSONS TAB */}
        {tab === "lessons" && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <Card className="p-5 lg:col-span-5">
              <h2 className="mb-4 text-lg font-extrabold text-primary">
                නව වීඩියෝ පාඩමක් එක් කරන්න
              </h2>
              <form onSubmit={handleAddLesson} className="space-y-3.5">
                <div className="space-y-1">
                  <Label htmlFor="lessonTitle">පාඩමේ මාතෘකාව</Label>
                  <Input
                    id="lessonTitle"
                    placeholder="උදා: ත්‍රිකෝණමිතිය 1 කොටස"
                    value={lessonTitle}
                    onChange={(e) => setLessonTitle(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-1">
                  <Label htmlFor="lessonUnit">ඒකකය</Label>
                  <select
                    id="lessonUnit"
                    value={lessonUnitId}
                    onChange={(e) => setLessonUnitId(e.target.value)}
                    className="flex h-12 w-full rounded-xl border border-input bg-white px-4 text-sm text-foreground"
                  >
                    <option value="">ඒකකයක් තෝරන්න (විකල්ප)</option>
                    {units.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.grade} ශ්‍රේණිය — {u.title_si}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <Label htmlFor="lessonYoutube">YouTube සබැඳිය (URL)</Label>
                  <Input
                    id="lessonYoutube"
                    placeholder="https://www.youtube.com/watch?v=..."
                    value={lessonYoutube}
                    onChange={(e) => setLessonYoutube(e.target.value)}
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label htmlFor="lessonDuration">කාලය</Label>
                    <Input
                      id="lessonDuration"
                      placeholder="12:30"
                      value={lessonDuration}
                      onChange={(e) => setLessonDuration(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="lessonPdf">PDF සබැඳිය (විකල්ප)</Label>
                    <Input
                      id="lessonPdf"
                      placeholder="https://..."
                      value={lessonPdf}
                      onChange={(e) => setLessonPdf(e.target.value)}
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <Label htmlFor="lessonDesc">කෙටි විස්තරය</Label>
                  <Textarea
                    id="lessonDesc"
                    placeholder="පාඩම පිළිබඳ කෙටි විස්තරයක්..."
                    value={lessonDesc}
                    onChange={(e) => setLessonDesc(e.target.value)}
                  />
                </div>

                <label className="flex items-center gap-2.5 rounded-xl bg-secondary/60 p-3 text-sm font-semibold text-primary cursor-pointer">
                  <input
                    type="checkbox"
                    checked={lessonQuickLearn}
                    onChange={(e) => setLessonQuickLearn(e.target.checked)}
                    className="h-4 w-4 accent-[#ea580c]"
                  />
                  මුල් පිටුවේ Quick Learn කොටසේ පෙන්වන්න
                </label>

                <Button type="submit" variant="accent" className="w-full" disabled={busy}>
                  <Plus className="h-4 w-4" />
                  පාඩම එක් කරන්න
                </Button>
              </form>
            </Card>

            <div className="space-y-3 lg:col-span-7">
              {lessons.map((lesson) => (
                <Card key={lesson.id} className="p-4">
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-bold text-foreground sm:text-base">
                          {lesson.title_si}
                        </h3>
                        {lesson.is_quick_learn && (
                          <Badge tone="orange">
                            <Sparkles className="h-3 w-3" />
                            Quick Learn
                          </Badge>
                        )}
                      </div>
                      <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                        <a
                          href={lesson.youtube_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-semibold text-primary hover:text-accent"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                          YouTube
                        </a>
                        {lesson.pdf_url && (
                          <a
                            href={lesson.pdf_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-semibold text-accent"
                          >
                            <FileText className="h-3.5 w-3.5" />
                            PDF
                          </a>
                        )}
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <Button
                        variant={lesson.is_quick_learn ? "secondary" : "outline"}
                        size="sm"
                        onClick={() => handleToggleQuickLearn(lesson)}
                      >
                        {lesson.is_quick_learn ? "Quick ඉවත් කරන්න" : "Quick කරන්න"}
                      </Button>
                      <Button
                        variant="destructive"
                        size="icon"
                        onClick={() => handleDeleteLesson(lesson.id)}
                        aria-label="පාඩම මකන්න"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* UNITS TAB */}
        {tab === "units" && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <Card className="p-5 lg:col-span-5">
              <h2 className="mb-4 text-lg font-extrabold text-primary">
                නව ඒකකයක් එක් කරන්න
              </h2>
              <form onSubmit={handleAddUnit} className="space-y-3.5">
                <div className="space-y-1">
                  <Label htmlFor="unitGrade">ශ්‍රේණිය</Label>
                  <select
                    id="unitGrade"
                    value={unitGrade}
                    onChange={(e) =>
                      setUnitGrade(e.target.value as "9" | "10" | "11")
                    }
                    className="flex h-12 w-full rounded-xl border border-input bg-white px-4 text-sm text-foreground"
                  >
                    {GRADE_OPTIONS.map((g) => (
                      <option key={g.value} value={g.value}>
                        {g.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <Label htmlFor="unitTitle">ඒකකයේ නම</Label>
                  <Input
                    id="unitTitle"
                    placeholder="උදා: 3. ජ්‍යාමිතිය"
                    value={unitTitle}
                    onChange={(e) => setUnitTitle(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-1">
                  <Label htmlFor="unitDesc">කෙටි විස්තරය</Label>
                  <Textarea
                    id="unitDesc"
                    placeholder="විකල්ප..."
                    value={unitDesc}
                    onChange={(e) => setUnitDesc(e.target.value)}
                  />
                </div>

                <Button type="submit" className="w-full" disabled={busy}>
                  <FolderPlus className="h-4 w-4" />
                  ඒකකය එක් කරන්න
                </Button>
              </form>
            </Card>

            <div className="space-y-3 lg:col-span-7">
              {units.map((unit) => (
                <Card key={unit.id} className="flex items-center justify-between gap-3 p-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <Badge tone="orange">{unit.grade} ශ්‍රේණිය</Badge>
                      <h3 className="text-base font-bold text-foreground">
                        {unit.title_si}
                      </h3>
                    </div>
                    {unit.description_si && (
                      <p className="mt-1 text-xs text-muted-foreground">
                        {unit.description_si}
                      </p>
                    )}
                  </div>
                  <Button
                    variant="destructive"
                    size="icon"
                    onClick={() => handleDeleteUnit(unit.id)}
                    aria-label="ඒකකය මකන්න"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* PAPERS TAB */}
        {tab === "papers" && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <Card className="p-5 lg:col-span-5">
              <h2 className="mb-4 text-lg font-extrabold text-primary">
                නව ප්‍රශ්න පත්‍රයක් එක් කරන්න
              </h2>
              <form onSubmit={handleAddPaper} className="space-y-3.5">
                <div className="space-y-1">
                  <Label htmlFor="paperTitle">ප්‍රශ්න පත්‍රයේ මාතෘකාව</Label>
                  <Input
                    id="paperTitle"
                    placeholder="උදා: 2025 O/L ගණිතය පසුගිය විභාග පත්‍රය"
                    value={paperTitle}
                    onChange={(e) => setPaperTitle(e.target.value)}
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label htmlFor="paperCategory">වර්ගය</Label>
                    <select
                      id="paperCategory"
                      value={paperCategory}
                      onChange={(e) =>
                        setPaperCategory(e.target.value as PaperCategory)
                      }
                      className="flex h-12 w-full rounded-xl border border-input bg-white px-3 text-sm"
                    >
                      {PAPER_CATEGORY_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="paperGrade">ශ්‍රේණිය</Label>
                    <select
                      id="paperGrade"
                      value={paperGrade}
                      onChange={(e) =>
                        setPaperGrade(e.target.value as GradeFilter)
                      }
                      className="flex h-12 w-full rounded-xl border border-input bg-white px-3 text-sm"
                    >
                      <option value="11">11 ශ්‍රේණිය (O/L)</option>
                      <option value="10">10 ශ්‍රේණිය</option>
                      <option value="9">9 ශ්‍රේණිය</option>
                      <option value="all">සියලු ශ්‍රේණි</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <Label htmlFor="paperYear">වර්ෂය (විකල්ප)</Label>
                  <Input
                    id="paperYear"
                    placeholder="2026"
                    value={paperYear}
                    onChange={(e) => setPaperYear(e.target.value)}
                  />
                </div>

                <div className="space-y-1">
                  <Label htmlFor="paperFileUrl">PDF / Drive සබැඳිය (URL)</Label>
                  <Input
                    id="paperFileUrl"
                    placeholder="https://drive.google.com/..."
                    value={paperFileUrl}
                    onChange={(e) => setPaperFileUrl(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-1">
                  <Label htmlFor="paperAnswerUrl">
                    පිළිතුරු පත්‍ර PDF සබැඳිය (විකල්ප)
                  </Label>
                  <Input
                    id="paperAnswerUrl"
                    placeholder="https://..."
                    value={paperAnswerUrl}
                    onChange={(e) => setPaperAnswerUrl(e.target.value)}
                  />
                </div>

                <div className="space-y-1">
                  <Label htmlFor="paperDesc">කෙටි විස්තරය</Label>
                  <Textarea
                    id="paperDesc"
                    placeholder="ප්‍රශ්න පත්‍රය පිළිබඳ විස්තරයක්..."
                    value={paperDesc}
                    onChange={(e) => setPaperDesc(e.target.value)}
                  />
                </div>

                <Button type="submit" variant="accent" className="w-full" disabled={busy}>
                  <Plus className="h-4 w-4" />
                  ප්‍රශ්න පත්‍රය එක් කරන්න
                </Button>
              </form>
            </Card>

            <div className="space-y-3 lg:col-span-7">
              {papers.length === 0 ? (
                <Card className="p-8 text-center text-sm text-muted-foreground">
                  තවමත් ප්‍රශ්න පත්‍ර එක් කර නොමැත.
                </Card>
              ) : (
                papers.map((paper) => (
                  <Card key={paper.id} className="p-4">
                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge tone="orange">{paper.grade === "all" ? "සියලු ශ්‍රේණි" : `${paper.grade} ශ්‍රේණිය`}</Badge>
                          {paper.year && <Badge tone="red">{paper.year}</Badge>}
                          <h3 className="text-sm font-bold text-foreground sm:text-base">
                            {paper.title_si}
                          </h3>
                        </div>
                        <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                          <a
                            href={paper.file_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-semibold text-primary hover:text-accent"
                          >
                            <Download className="h-3.5 w-3.5" />
                            Paper PDF
                          </a>
                          {paper.answer_url && (
                            <a
                              href={paper.answer_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 font-semibold text-emerald-700"
                            >
                              <FileText className="h-3.5 w-3.5" />
                              Marking Scheme
                            </a>
                          )}
                        </div>
                      </div>
                      <Button
                        variant="destructive"
                        size="icon"
                        onClick={() => handleDeletePaper(paper.id)}
                        aria-label="ප්‍රශ්න පත්‍රය මකන්න"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </Card>
                ))
              )}
            </div>
          </div>
        )}

        {/* LIVE MCQ TAB */}
        {tab === "live_mcq" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* Create Live Paper */}
              <Card className="p-5 lg:col-span-5">
                <h2 className="mb-4 text-lg font-extrabold text-primary">
                  නව සජීවී MCQ පත්‍රයක් සාදන්න
                </h2>
                <form onSubmit={handleAddLivePaper} className="space-y-3.5">
                  <div className="space-y-1">
                    <Label htmlFor="lpTitle">MCQ පත්‍රයේ මාතෘකාව</Label>
                    <Input
                      id="lpTitle"
                      placeholder="උදා: Logical Maths Live MCQ 02"
                      value={lpTitle}
                      onChange={(e) => setLpTitle(e.target.value)}
                      required
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <Label htmlFor="lpGrade">ශ්‍රේණිය</Label>
                      <select
                        id="lpGrade"
                        value={lpGrade}
                        onChange={(e) =>
                          setLpGrade(e.target.value as GradeFilter)
                        }
                        className="flex h-12 w-full rounded-xl border border-input bg-white px-3 text-sm"
                      >
                        <option value="11">11 ශ්‍රේණිය (O/L)</option>
                        <option value="10">10 ශ්‍රේණිය</option>
                        <option value="9">9 ශ්‍රේණිය</option>
                        <option value="all">සියලු ශ්‍රේණි</option>
                      </select>
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="lpTime">කාලය (මිනිත්තු)</Label>
                      <Input
                        id="lpTime"
                        type="number"
                        min={1}
                        max={180}
                        value={lpTimeLimit}
                        onChange={(e) => setLpTimeLimit(e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="lpDesc">කෙටි විස්තරය</Label>
                    <Textarea
                      id="lpDesc"
                      placeholder="මෙම පරීක්ෂණය පිළිබඳ විස්තරය..."
                      value={lpDesc}
                      onChange={(e) => setLpDesc(e.target.value)}
                    />
                  </div>
                  <Button type="submit" className="w-full" disabled={busy}>
                    <Plus className="h-4 w-4" />
                    සජීවී පත්‍රය සාදන්න
                  </Button>
                </form>
              </Card>

              {/* List Live Papers */}
              <div className="space-y-3 lg:col-span-7">
                {livePapers.length === 0 ? (
                  <Card className="p-8 text-center text-sm text-muted-foreground">
                    තවමත් සජීවී MCQ පත්‍ර සාදා නොමැත.
                  </Card>
                ) : (
                  livePapers.map((lp) => {
                    const count = questions.filter(
                      (q) => q.live_paper_id === lp.id
                    ).length;
                    const isSelected = selectedLivePaperId === lp.id;
                    return (
                      <Card
                        key={lp.id}
                        className={`p-4 transition ${
                          isSelected ? "border-accent ring-2 ring-accent/25" : ""
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <Badge tone="orange">
                                {lp.grade === "all"
                                  ? "සියලු ශ්‍රේණි"
                                  : `${lp.grade} ශ්‍රේණිය`}
                              </Badge>
                              <h3 className="text-base font-bold text-foreground">
                                {lp.title_si}
                              </h3>
                            </div>
                            <p className="mt-1 inline-flex items-center gap-3 text-xs text-muted-foreground">
                              <span>ප්‍රශ්න {count}</span>
                              <span className="inline-flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                මිනිත්තු {lp.time_limit_minutes}
                              </span>
                              <Link
                                href={`/papers/${lp.id}`}
                                target="_blank"
                                className="inline-flex items-center gap-1 font-semibold text-primary hover:text-accent"
                              >
                                <ExternalLink className="h-3 w-3" />
                                විවෘත කරන්න
                              </Link>
                            </p>
                          </div>

                          <div className="flex items-center gap-2">
                            <Button
                              size="sm"
                              variant={isSelected ? "accent" : "outline"}
                              onClick={() => setSelectedLivePaperId(lp.id)}
                            >
                              {isSelected ? "තෝරා ඇත" : "ප්‍රශ්න එක් කරන්න"}
                            </Button>
                            <Button
                              variant="destructive"
                              size="icon"
                              onClick={() => handleDeleteLivePaper(lp.id)}
                              aria-label="සජීවී පත්‍රය මකන්න"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </Card>
                    );
                  })
                )}
              </div>
            </div>

            {/* Question Builder for Selected Live Paper */}
            {selectedLivePaperId && (
              <div className="grid grid-cols-1 gap-6 border-t border-border pt-6 lg:grid-cols-12">
                <Card className="p-5 lg:col-span-5">
                  <h2 className="mb-1 text-lg font-extrabold text-primary">
                    MCQ ප්‍රශ්නයක් එක් කරන්න
                  </h2>
                  <p className="mb-4 text-xs text-muted-foreground">
                    තෝරාගත් පත්‍රය:{" "}
                    <strong>
                      {
                        livePapers.find((p) => p.id === selectedLivePaperId)
                          ?.title_si
                      }
                    </strong>
                  </p>

                  <form onSubmit={handleAddQuestion} className="space-y-3.5">
                    <div className="space-y-1">
                      <Label htmlFor="qText">ප්‍රශ්නය</Label>
                      <Textarea
                        id="qText"
                        placeholder="උදා: 2x + 4 = 10 නම්, x හි අගය කීයද?"
                        value={qText}
                        onChange={(e) => setQText(e.target.value)}
                        required
                      />
                    </div>

                    {[
                      { label: "A", val: qOpt0, set: setQOpt0 },
                      { label: "B", val: qOpt1, set: setQOpt1 },
                      { label: "C", val: qOpt2, set: setQOpt2 },
                      { label: "D", val: qOpt3, set: setQOpt3 },
                    ].map((opt, idx) => (
                      <div key={opt.label} className="flex items-center gap-2">
                        <input
                          type="radio"
                          name="correctOption"
                          checked={qCorrect === idx}
                          onChange={() => setQCorrect(idx)}
                          className="h-4 w-4 accent-[#ea580c]"
                          title={`නිවැරදි පිළිතුර ${opt.label}`}
                        />
                        <Input
                          placeholder={`විකල්පය ${opt.label}`}
                          value={opt.val}
                          onChange={(e) => opt.set(e.target.value)}
                          required
                        />
                      </div>
                    ))}
                    <p className="text-[11px] text-muted-foreground">
                      නිවැරදි පිළිතුර ඉදිරියේ ඇති රවුම (radio button) තෝරන්න.
                    </p>

                    <div className="space-y-1">
                      <Label htmlFor="qExp">කෙටි විසඳුම (විකල්ප)</Label>
                      <Textarea
                        id="qExp"
                        placeholder="පිළිතුර ලැබුණු ආකාරය..."
                        value={qExplanation}
                        onChange={(e) => setQExplanation(e.target.value)}
                      />
                    </div>

                    <Button
                      type="submit"
                      variant="accent"
                      className="w-full"
                      disabled={busy}
                    >
                      <Plus className="h-4 w-4" />
                      ප්‍රශ්නය එක් කරන්න
                    </Button>
                  </form>
                </Card>

                <div className="space-y-3 lg:col-span-7">
                  <h3 className="text-base font-extrabold text-primary">
                    මෙම පත්‍රයේ ප්‍රශ්න (
                    {
                      questions.filter(
                        (q) => q.live_paper_id === selectedLivePaperId
                      ).length
                    }
                    )
                  </h3>
                  {questions.filter(
                    (q) => q.live_paper_id === selectedLivePaperId
                  ).length === 0 ? (
                    <Card className="p-8 text-center text-sm text-muted-foreground">
                      මෙම පත්‍රයට තවමත් ප්‍රශ්න එක් කර නොමැත.
                    </Card>
                  ) : (
                    questions
                      .filter((q) => q.live_paper_id === selectedLivePaperId)
                      .map((q, idx) => (
                        <Card key={q.id} className="p-4">
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0 flex-1">
                              <p className="text-sm font-bold text-foreground">
                                {idx + 1}. {q.question_text}
                              </p>
                              <div className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                                {q.options.map((opt, oIdx) => (
                                  <div
                                    key={oIdx}
                                    className={`rounded-lg border px-2.5 py-1.5 text-xs ${
                                      oIdx === q.correct_option
                                        ? "border-emerald-400 bg-emerald-50 font-bold text-emerald-900"
                                        : "border-border bg-white text-muted-foreground"
                                    }`}
                                  >
                                    {OPTION_LETTERS[oIdx]}. {opt}
                                  </div>
                                ))}
                              </div>
                              {q.explanation_si && (
                                <p className="mt-2 text-xs text-muted-foreground">
                                  <strong>විසඳුම:</strong> {q.explanation_si}
                                </p>
                              )}
                            </div>
                            <Button
                              variant="destructive"
                              size="icon"
                              onClick={() => handleDeleteQuestion(q.id)}
                              aria-label="ප්‍රශ්නය මකන්න"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </Card>
                      ))
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* STUDENTS TAB */}
        {tab === "students" && (
          <Card className="p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-extrabold text-primary">
                ලියාපදිංචි සිසුන් ({visibleStudents.length})
              </h2>
              <select
                value={studentYearFilter}
                onChange={(e) => setStudentYearFilter(e.target.value)}
                className="h-10 rounded-xl border border-input bg-white px-3 text-sm font-semibold"
              >
                <option value="all">සියලුම O/L වර්ෂ</option>
                <option value="2026">2026 O/L</option>
                <option value="2027">2027 O/L</option>
                <option value="2028">2028 O/L</option>
              </select>
            </div>

            {visibleStudents.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">
                තවමත් සිසුන් ලියාපදිංචි වී නොමැත.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-border text-xs font-bold text-muted-foreground">
                      <th className="py-2.5 pr-4">නම</th>
                      <th className="py-2.5 pr-4">දුරකථන අංකය</th>
                      <th className="py-2.5 pr-4">O/L වර්ෂය</th>
                      <th className="py-2.5 pr-4">තත්ත්වය</th>
                      <th className="py-2.5 text-right">ක්‍රියාව</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visibleStudents.map((student) => {
                      const studentMarksCount = allMarks.filter(
                        (m) => m.user_id === student.id
                      ).length;
                      return (
                        <tr
                          key={student.id}
                          onClick={() => setSelectedStudent(student)}
                          className="border-b border-border/60 transition last:border-0 hover:bg-[#fffaf5] cursor-pointer"
                        >
                          <td className="py-3 pr-4 font-semibold text-primary">
                            {student.full_name}
                            {studentMarksCount > 0 && (
                              <span className="ml-2 rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-bold text-primary">
                                පරීක්ෂණ {studentMarksCount}
                              </span>
                            )}
                          </td>
                          <td className="py-3 pr-4 text-muted-foreground">
                            {formatMobileDisplay(student.mobile_number)}
                          </td>
                          <td className="py-3 pr-4">
                            <Badge tone="orange">{student.ol_year}</Badge>
                          </td>
                          <td className="py-3 pr-4">
                            {student.is_active ? (
                              <Badge tone="success">
                                <CheckCircle2 className="h-3 w-3" />
                                සක්‍රීයයි
                              </Badge>
                            ) : (
                              <Badge tone="red">
                                <XCircle className="h-3 w-3" />
                                අක්‍රීයයි
                              </Badge>
                            )}
                          </td>
                          <td
                            className="py-3 text-right"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <div className="inline-flex items-center justify-end gap-2">
                              <Button
                                variant="secondary"
                                size="sm"
                                onClick={() => setSelectedStudent(student)}
                              >
                                <BarChart3 className="h-3.5 w-3.5" />
                                ලකුණු
                              </Button>
                              <Button
                                variant={student.is_active ? "outline" : "accent"}
                                size="sm"
                                onClick={() => handleToggleStudentActive(student)}
                              >
                                {student.is_active ? "අක්‍රීය කරන්න" : "සක්‍රීය කරන්න"}
                              </Button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        )}
      </main>

      <StudentMarksDialog
        student={selectedStudent}
        marks={
          selectedStudent
            ? allMarks.filter((m) => m.user_id === selectedStudent.id)
            : []
        }
        isDemoMode={isDemoMode}
        onClose={() => setSelectedStudent(null)}
        onMarkAdded={(mark) => setAllMarks((prev) => [mark, ...prev])}
        onMarkDeleted={(markId) =>
          setAllMarks((prev) => prev.filter((m) => m.id !== markId))
        }
      />
    </div>
  );
}

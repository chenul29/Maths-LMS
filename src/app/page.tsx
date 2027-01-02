import { HomePageClient } from "@/components/home-page-client";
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
    <HomePageClient
      quickLearnLessons={quickLearnLessons}
      papers={papers}
      livePapers={livePapers}
    />
  );
}

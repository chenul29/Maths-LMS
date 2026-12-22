import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { LiveMcqPlayer } from "@/components/live-mcq-player";
import { DEMO_LIVE_PAPERS, DEMO_MCQ_QUESTIONS } from "@/lib/demo-data";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { LivePaper, McqQuestion } from "@/lib/types";

export const dynamic = "force-dynamic";

async function getLivePaperAndQuestions(id: string): Promise<{
  paper: LivePaper | null;
  questions: McqQuestion[];
}> {
  const supabase = await createSupabaseServerClient();

  if (supabase) {
    const { data: paperData, error: paperErr } = await supabase
      .from("live_papers")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (!paperErr && paperData) {
      const { data: qData } = await supabase
        .from("mcq_questions")
        .select("*")
        .eq("live_paper_id", id)
        .order("sort_order", { ascending: true });

      return {
        paper: paperData as LivePaper,
        questions: (qData ?? []) as McqQuestion[],
      };
    }
  }

  // Fallback to demo data
  const demoPaper = DEMO_LIVE_PAPERS.find((p) => p.id === id) ?? null;
  if (!demoPaper) return { paper: null, questions: [] };
  const demoQuestions = DEMO_MCQ_QUESTIONS.filter(
    (q) => q.live_paper_id === id
  ).sort((a, b) => a.sort_order - b.sort_order);

  return { paper: demoPaper, questions: demoQuestions };
}

export default async function LivePaperPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { paper, questions } = await getLivePaperAndQuestions(id);

  if (!paper) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-5xl px-4 py-8 sm:py-12">
        <LiveMcqPlayer paper={paper} questions={questions} />
      </main>
    </div>
  );
}

import { AdminDashboardClient } from "@/components/admin-dashboard-client";
import { AdminLoginForm } from "@/components/admin-login-form";
import {
  DEMO_CLASS_PAYMENTS,
  DEMO_CLASS_TEST_MARKS,
  DEMO_LESSONS,
  DEMO_LIVE_PAPERS,
  DEMO_MCQ_QUESTIONS,
  DEMO_PAPERS,
  DEMO_UNITS,
} from "@/lib/demo-data";
import {
  createSupabaseServerClient,
  isSupabaseServerConfigured,
} from "@/lib/supabase/server";
import type {
  ClassPayment,
  ClassTestMark,
  Lesson,
  LivePaper,
  McqQuestion,
  Profile,
  Paper,
  Unit,
} from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  if (!isSupabaseServerConfigured()) {
    const demoStudents: Profile[] = [
      {
        id: "st-1",
        full_name: "කසුන් පෙරේරා",
        mobile_number: "0771234567",
        ol_year: "2026",
        role: "student",
        is_active: true,
        created_at: "2026-02-01T00:00:00Z",
      },
      {
        id: "st-2",
        full_name: "නිමේෂා සිල්වා",
        mobile_number: "0719876543",
        ol_year: "2027",
        role: "student",
        is_active: true,
        created_at: "2026-02-03T00:00:00Z",
      },
    ];

    return (
      <AdminDashboardClient
        initialUnits={DEMO_UNITS}
        initialLessons={DEMO_LESSONS}
        initialStudents={demoStudents}
        initialPapers={DEMO_PAPERS}
        initialLivePapers={DEMO_LIVE_PAPERS}
        initialQuestions={DEMO_MCQ_QUESTIONS}
        initialMarks={DEMO_CLASS_TEST_MARKS.map((m) => ({ ...m, user_id: "st-1" }))}
        initialPayments={DEMO_CLASS_PAYMENTS.map((p) => ({ ...p, user_id: "st-1" }))}
        isDemoMode={true}
      />
    );
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return <AdminLoginForm />;
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return <AdminLoginForm />;
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "admin") {
    return (
      <AdminLoginForm initialError="මෙම පිටුවට ප්‍රවේශ විය හැක්කේ Admin ගිණුම් සඳහා පමණි." />
    );
  }

  const [
    { data: units },
    { data: lessons },
    { data: students },
    papersRes,
    livePapersRes,
    questionsRes,
    marksRes,
    paymentsRes,
  ] = await Promise.all([
    supabase
      .from("units")
      .select("*")
      .order("grade", { ascending: false })
      .order("sort_order", { ascending: true }),
    supabase
      .from("lessons")
      .select("*")
      .order("created_at", { ascending: false }),
    supabase
      .from("profiles")
      .select("*")
      .eq("role", "student")
      .order("created_at", { ascending: false }),
    supabase
      .from("papers")
      .select("*")
      .order("created_at", { ascending: false }),
    supabase
      .from("live_papers")
      .select("*")
      .order("created_at", { ascending: false }),
    supabase
      .from("mcq_questions")
      .select("*")
      .order("sort_order", { ascending: true }),
    supabase
      .from("class_test_marks")
      .select("*")
      .order("test_date", { ascending: false }),
    supabase
      .from("class_payments")
      .select("*")
      .order("month_key", { ascending: true }),
  ]);

  return (
    <AdminDashboardClient
      initialUnits={(units ?? []) as Unit[]}
      initialLessons={(lessons ?? []) as Lesson[]}
      initialStudents={(students ?? []) as Profile[]}
      initialPapers={(!papersRes.error ? (papersRes.data ?? []) : []) as Paper[]}
      initialLivePapers={
        (!livePapersRes.error ? (livePapersRes.data ?? []) : []) as LivePaper[]
      }
      initialQuestions={
        (!questionsRes.error ? (questionsRes.data ?? []) : []) as McqQuestion[]
      }
      initialMarks={
        (!marksRes.error ? (marksRes.data ?? []) : []) as ClassTestMark[]
      }
      initialPayments={
        (!paymentsRes.error ? (paymentsRes.data ?? []) : []) as ClassPayment[]
      }
      isDemoMode={false}
    />
  );
}

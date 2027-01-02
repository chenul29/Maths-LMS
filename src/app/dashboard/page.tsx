import { redirect } from "next/navigation";
import { StudentDashboardClient } from "@/components/student-dashboard-client";
import {
  DEMO_CLASS_PAYMENTS,
  DEMO_CLASS_TEST_MARKS,
  DEMO_LESSONS,
  DEMO_UNITS,
} from "@/lib/demo-data";
import { fetchYouTubeChannelVideos } from "@/lib/youtube-feed";
import {
  createSupabaseServerClient,
  isSupabaseServerConfigured,
} from "@/lib/supabase/server";
import type {
  ClassPayment,
  ClassTestMark,
  Lesson,
  Profile,
  Unit,
} from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const youtubeFeedPromise = fetchYouTubeChannelVideos(15);

  if (!isSupabaseServerConfigured()) {
    const { videos, isLiveFeed } = await youtubeFeedPromise;
    const demoProfile: Profile = {
      id: "demo-student",
      full_name: "ආදර්ශ ශිෂ්‍යයා",
      mobile_number: "0771234567",
      ol_year: "2026",
      role: "student",
      is_active: true,
      created_at: new Date().toISOString(),
    };

    return (
      <StudentDashboardClient
        profile={demoProfile}
        units={DEMO_UNITS}
        lessons={DEMO_LESSONS}
        youtubeVideos={videos}
        isLiveYouTubeFeed={isLiveFeed}
        classTestMarks={DEMO_CLASS_TEST_MARKS}
        classPayments={DEMO_CLASS_PAYMENTS}
        initialCompletedIds={["demo-q1"]}
        isDemoMode={true}
      />
    );
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    redirect("/login");
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const [
    { data: profileData },
    { data: unitsData },
    { data: lessonsData },
    { data: progressData },
    marksResult,
    paymentsResult,
    youtubeResult,
  ] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).single(),
    supabase
      .from("units")
      .select("*")
      .eq("is_published", true)
      .order("grade", { ascending: false })
      .order("sort_order", { ascending: true }),
    supabase
      .from("lessons")
      .select("*")
      .eq("is_published", true)
      .order("sort_order", { ascending: true }),
    supabase
      .from("lesson_progress")
      .select("lesson_id")
      .eq("user_id", user.id),
    supabase
      .from("class_test_marks")
      .select("*")
      .eq("user_id", user.id)
      .order("test_date", { ascending: true }),
    supabase
      .from("class_payments")
      .select("*")
      .eq("user_id", user.id)
      .order("month_key", { ascending: true }),
    youtubeFeedPromise,
  ]);

  const profile: Profile = (profileData as Profile) ?? {
    id: user.id,
    full_name: user.user_metadata?.full_name ?? "ශිෂ්‍යයා",
    mobile_number: user.user_metadata?.mobile_number ?? "",
    ol_year: user.user_metadata?.ol_year ?? "2026",
    role: "student",
    is_active: true,
    created_at: new Date().toISOString(),
  };

  const completedIds = (progressData ?? []).map((p) => p.lesson_id as string);
  const classTestMarks =
    !marksResult.error && marksResult.data
      ? (marksResult.data as ClassTestMark[])
      : [];
  const classPayments =
    !paymentsResult.error && paymentsResult.data
      ? (paymentsResult.data as ClassPayment[])
      : [];

  return (
    <StudentDashboardClient
      profile={profile}
      units={(unitsData ?? []) as Unit[]}
      lessons={(lessonsData ?? []) as Lesson[]}
      youtubeVideos={youtubeResult.videos}
      isLiveYouTubeFeed={youtubeResult.isLiveFeed}
      classTestMarks={classTestMarks}
      classPayments={classPayments}
      initialCompletedIds={completedIds}
      isDemoMode={false}
    />
  );
}

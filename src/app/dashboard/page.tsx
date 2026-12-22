import { redirect } from "next/navigation";
import { StudentDashboardClient } from "@/components/student-dashboard-client";
import { DEMO_LESSONS, DEMO_UNITS } from "@/lib/demo-data";
import {
  createSupabaseServerClient,
  isSupabaseServerConfigured,
} from "@/lib/supabase/server";
import type { Lesson, Profile, Unit } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  if (!isSupabaseServerConfigured()) {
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

  const { data: profileData } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  const profile: Profile = (profileData as Profile) ?? {
    id: user.id,
    full_name: user.user_metadata?.full_name ?? "ශිෂ්‍යයා",
    mobile_number: user.user_metadata?.mobile_number ?? "",
    ol_year: user.user_metadata?.ol_year ?? "2026",
    role: "student",
    is_active: true,
    created_at: new Date().toISOString(),
  };

  const [{ data: unitsData }, { data: lessonsData }, { data: progressData }] =
    await Promise.all([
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
    ]);

  const completedIds = (progressData ?? []).map((p) => p.lesson_id as string);

  return (
    <StudentDashboardClient
      profile={profile}
      units={(unitsData ?? []) as Unit[]}
      lessons={(lessonsData ?? []) as Lesson[]}
      initialCompletedIds={completedIds}
      isDemoMode={false}
    />
  );
}

"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, AlertCircle, LogIn } from "lucide-react";
import { AuthShell } from "@/components/auth-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  isValidSriLankanMobile,
  mobileToAuthEmail,
  normalizeMobileNumber,
} from "@/lib/auth-helpers";
import {
  createSupabaseBrowserClient,
  isSupabaseConfigured,
} from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const supabaseReady = isSupabaseConfigured();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!isValidSriLankanMobile(mobile)) {
      setError("කරුණාකර නිවැරදි ජංගම දුරකථන අංකයක් ඇතුළත් කරන්න.");
      return;
    }

    if (!password) {
      setError("කරුණාකර ඔබගේ මුරපදය ඇතුළත් කරන්න.");
      return;
    }

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setError(
        "Supabase API යතුරු තවමත් සම්බන්ධ කර නොමැත. .env.local ගොනුවට Supabase URL සහ Anon Key එක් කරන්න."
      );
      return;
    }

    setLoading(true);
    try {
      const email = mobileToAuthEmail(mobile);
      const { data, error: signInError } =
        await supabase.auth.signInWithPassword({
          email,
          password,
        });

      if (signInError || !data.user) {
        setError("දුරකථන අංකය හෝ මුරපදය වැරදියි. කරුණාකර නැවත පරීක්ෂා කරන්න.");
        return;
      }

      const { data: profile } = await supabase
        .from("profiles")
        .select("role, is_active")
        .eq("id", data.user.id)
        .maybeSingle();

      // Backfill profiles & students if missing (e.g. trigger wasn't run on signup)
      if (!profile) {
        const meta = data.user.user_metadata ?? {};
        const fallbackRecord = {
          id: data.user.id,
          full_name: (meta.full_name as string | undefined)?.trim() || "ශිෂ්‍යයා",
          mobile_number:
            (meta.mobile_number as string | undefined) ||
            normalizeMobileNumber(mobile),
          ol_year: ["2026", "2027", "2028"].includes(meta.ol_year)
            ? (meta.ol_year as "2026" | "2027" | "2028")
            : "2026",
          is_active: true,
        };

        const [profileRes, studentRes] = await Promise.all([
          supabase
            .from("profiles")
            .upsert(
              { ...fallbackRecord, role: "student" },
              { onConflict: "id" }
            ),
          supabase
            .from("students")
            .upsert(fallbackRecord, { onConflict: "id" }),
        ]);

        if (profileRes.error || studentRes.error) {
          console.error("Failed to backfill student record on login:", {
            profiles: profileRes.error,
            students: studentRes.error,
          });
        }
      }

      if (profile && !profile.is_active) {
        await supabase.auth.signOut();
        setError("ඔබගේ ගිණුම තාවකාලිකව අක්‍රීය කර ඇත. කරුණාකර ගුරුතුමා අමතන්න.");
        return;
      }

      if (profile?.role === "admin") {
        router.push("/admin");
      } else {
        router.push("/dashboard");
      }
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      title="ශිෂ්‍ය පිවිසුම"
      subtitle="ඔබගේ ජංගම දුරකථන අංකය සහ මුරපදය යොදා පිවිසෙන්න"
    >
      {!supabaseReady && (
        <div className="mb-4 rounded-xl border border-amber-400/30 bg-amber-400/10 p-3 text-xs leading-relaxed text-amber-200">
          Supabase සම්බන්ධතාවය තවමත් සකසා නොමැත. API යතුරු එක් කළ පසු පිවිසුම සක්‍රීය වේ.
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="mobile">ජංගම දුරකථන අංකය</Label>
          <Input
            id="mobile"
            type="tel"
            inputMode="numeric"
            placeholder="0771234567"
            value={mobile}
            onChange={(e) => setMobile(e.target.value)}
            autoComplete="tel"
            required
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="password">මුරපදය</Label>
          <Input
            id="password"
            type="password"
            placeholder="ඔබගේ මුරපදය"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            required
          />
        </div>

        {error && (
          <div className="flex items-start gap-2 rounded-xl border border-rose-400/30 bg-rose-500/12 p-3 text-sm text-rose-200">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
            <span>{error}</span>
          </div>
        )}

        <Button
          type="submit"
          size="lg"
          variant="default"
          className="w-full"
          disabled={loading}
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              පිවිසෙමින්...
            </>
          ) : (
            <>
              <LogIn className="h-4 w-4" />
              පිවිසෙන්න
            </>
          )}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        තවමත් ගිණුමක් නැද්ද?{" "}
        <Link
          href="/register"
          className="font-bold text-amber-300 transition hover:text-sky-300"
        >
          ලියාපදිංචි වන්න
        </Link>
      </p>
    </AuthShell>
  );
}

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
import { useLanguage } from "@/lib/i18n";

export default function LoginPage() {
  const { t } = useLanguage();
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
      setError(t.auth.invalidMobile);
      return;
    }

    if (!password) {
      setError(t.auth.missingPassword);
      return;
    }

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setError(t.auth.supabaseMissingError);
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
        setError(t.auth.invalidCredentials);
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
        setError(t.auth.accountInactive);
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
      title={t.auth.loginTitle}
      subtitle={t.auth.loginSubtitle}
    >
      {!supabaseReady && (
        <div className="mb-4 rounded-xl border border-amber-400/30 bg-amber-400/10 p-3 text-xs leading-relaxed text-amber-200">
          {t.auth.supabaseMissingBanner}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="mobile">{t.auth.mobileLabel}</Label>
          <Input
            id="mobile"
            type="tel"
            inputMode="numeric"
            placeholder={t.auth.mobilePlaceholder}
            value={mobile}
            onChange={(e) => setMobile(e.target.value)}
            autoComplete="tel"
            required
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="password">{t.auth.passwordLabel}</Label>
          <Input
            id="password"
            type="password"
            placeholder={t.auth.passwordPlaceholder}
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
              {t.auth.loggingIn}
            </>
          ) : (
            <>
              <LogIn className="h-4 w-4" />
              {t.auth.loginBtn}
            </>
          )}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        {t.auth.noAccount}{" "}
        <Link
          href="/register"
          className="font-bold text-amber-300 transition hover:text-sky-300"
        >
          {t.auth.registerLink}
        </Link>
      </p>
    </AuthShell>
  );
}

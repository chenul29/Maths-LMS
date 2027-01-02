"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, AlertCircle, UserPlus, CheckCircle2 } from "lucide-react";
import { AuthShell } from "@/components/auth-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  OL_YEAR_OPTIONS,
  isValidSriLankanMobile,
  mobileToAuthEmail,
  normalizeMobileNumber,
} from "@/lib/auth-helpers";
import {
  createSupabaseBrowserClient,
  isSupabaseConfigured,
} from "@/lib/supabase/client";
import { useLanguage } from "@/lib/i18n";

export default function RegisterPage() {
  const { t } = useLanguage();
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [mobile, setMobile] = useState("");
  const [olYear, setOlYear] = useState<"2026" | "2027" | "2028">("2026");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const supabaseReady = isSupabaseConfigured();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (fullName.trim().length < 2) {
      setError(t.auth.invalidFullName);
      return;
    }

    if (!isValidSriLankanMobile(mobile)) {
      setError(t.auth.invalidMobileExample);
      return;
    }

    if (password.length < 6) {
      setError(t.auth.weakPassword);
      return;
    }

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setError(t.auth.supabaseMissingError);
      return;
    }

    setLoading(true);
    try {
      const normalizedMobile = normalizeMobileNumber(mobile);
      const email = mobileToAuthEmail(normalizedMobile);

      const { data, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName.trim(),
            mobile_number: normalizedMobile,
            ol_year: olYear,
          },
        },
      });

      if (signUpError) {
        const msg = signUpError.message.toLowerCase();
        if (msg.includes("already registered")) {
          setError(t.auth.alreadyRegistered);
        } else if (msg.includes("rate limit")) {
          setError(t.auth.rateLimit);
        } else {
          setError(`${t.auth.registerErrorPrefix}${signUpError.message}`);
        }
        return;
      }

      if (data.user && data.session) {
        const studentRecord = {
          id: data.user.id,
          full_name: fullName.trim(),
          mobile_number: normalizedMobile,
          ol_year: olYear,
          is_active: true,
        };

        // Save student account into both `profiles` and `students` tables
        const [profileRes, studentRes] = await Promise.all([
          supabase
            .from("profiles")
            .upsert(
              { ...studentRecord, role: "student" },
              { onConflict: "id" }
            ),
          supabase
            .from("students")
            .upsert(studentRecord, { onConflict: "id" }),
        ]);

        if (profileRes.error || studentRes.error) {
          const saveError = profileRes.error || studentRes.error;
          console.error("Failed to save student record:", {
            profiles: profileRes.error,
            students: studentRes.error,
          });
          setError(`${t.auth.saveRecordErrorPrefix}${saveError?.message}`);
          return;
        }
      }

      if (data.session) {
        router.push("/dashboard");
        router.refresh();
      } else {
        setSuccess(t.auth.registerSuccess);
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      title={t.auth.registerTitle}
      subtitle={t.auth.registerSubtitle}
    >
      {!supabaseReady && (
        <div className="mb-4 rounded-xl border border-amber-400/30 bg-amber-400/10 p-3 text-xs leading-relaxed text-amber-200">
          {t.auth.supabaseMissingBanner}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="fullName">{t.auth.fullNameLabel}</Label>
          <Input
            id="fullName"
            placeholder={t.auth.fullNamePlaceholder}
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            autoComplete="name"
            required
          />
        </div>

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
          <Label htmlFor="olYear">{t.auth.olYearLabel}</Label>
          <select
            id="olYear"
            value={olYear}
            onChange={(e) =>
              setOlYear(e.target.value as "2026" | "2027" | "2028")
            }
            className="flex h-12 w-full rounded-xl border border-input bg-[#0a1326] px-4 text-base text-foreground shadow-xs transition-all focus-visible:border-sky-400/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/20"
          >
            {OL_YEAR_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {t.auth.olYearLabels[opt.value as "2026" | "2027" | "2028"] ?? opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="password">{t.auth.passwordRegisterLabel}</Label>
          <Input
            id="password"
            type="password"
            placeholder={t.auth.passwordRegisterPlaceholder}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="new-password"
            required
          />
        </div>

        {error && (
          <div className="flex items-start gap-2 rounded-xl border border-rose-400/30 bg-rose-500/12 p-3 text-sm text-rose-200">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="flex items-start gap-2 rounded-xl border border-emerald-400/30 bg-emerald-500/12 p-3 text-sm text-emerald-200">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
            <span>{success}</span>
          </div>
        )}

        <Button
          type="submit"
          size="lg"
          variant="accent"
          className="w-full"
          disabled={loading}
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              {t.auth.registering}
            </>
          ) : (
            <>
              <UserPlus className="h-4 w-4" />
              {t.auth.registerBtn}
            </>
          )}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        {t.auth.hasAccount}{" "}
        <Link href="/login" className="font-bold text-sky-300 transition hover:text-amber-300">
          {t.auth.loginLink}
        </Link>
      </p>
    </AuthShell>
  );
}

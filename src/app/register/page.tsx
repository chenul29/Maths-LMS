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

export default function RegisterPage() {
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
      setError("කරුණාකර ඔබගේ සම්පූර්ණ නම ඇතුළත් කරන්න.");
      return;
    }

    if (!isValidSriLankanMobile(mobile)) {
      setError("කරුණාකර නිවැරදි ජංගම දුරකථන අංකයක් ඇතුළත් කරන්න (උදා: 0771234567).");
      return;
    }

    if (password.length < 6) {
      setError("මුරපදය අවම වශයෙන් අකුරු හෝ ඉලක්කම් 6ක් විය යුතුය.");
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
          setError("මෙම ජංගම දුරකථන අංකය දැනටමත් ලියාපදිංචි කර ඇත. කරුණාකර පිවිසෙන්න.");
        } else if (msg.includes("rate limit")) {
          setError(
            "විද්‍යුත් තැපැල් සීමාව (rate limit) ඉක්මවා ඇත. Supabase Auth → Providers → Email හි 'Confirm email' අක්‍රීය කරන්න."
          );
        } else {
          setError(
            `ලියාපදිංචි වීමේදී ගැටලුවක් ඇතිවිය: ${signUpError.message}`
          );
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
          setError(
            `ගිණුම සාදන ලද නමුත් දත්ත ගබඩාවට සුරැකීමේදී ගැටලුවක් ඇතිවිය: ${saveError?.message}`
          );
          return;
        }
      }

      if (data.session) {
        router.push("/dashboard");
        router.refresh();
      } else {
        setSuccess(
          "ඔබගේ ගිණුම සාර්ථකව සාදන ලදී! දැන් ජංගම දුරකථන අංකය සහ මුරපදය භාවිතා කර පිවිසෙන්න."
        );
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      title="ශිෂ්‍ය ලියාපදිංචිය"
      subtitle="නොමිලේ O/L ගණිත පාඩම් නැරඹීමට ඔබගේ ගිණුම සාදන්න"
    >
      {!supabaseReady && (
        <div className="mb-4 rounded-xl border border-amber-400/30 bg-amber-400/10 p-3 text-xs leading-relaxed text-amber-200">
          Supabase සම්බන්ධතාවය තවමත් සකසා නොමැත. API යතුරු එක් කළ පසු ලියාපදිංචිය සක්‍රීය වේ.
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="fullName">සම්පූර්ණ නම</Label>
          <Input
            id="fullName"
            placeholder="උදා: කසුන් පෙරේරා"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            autoComplete="name"
            required
          />
        </div>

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
          <Label htmlFor="olYear">O/L විභාග වර්ෂය</Label>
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
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="password">මුරපදය (අවම අකුරු 6)</Label>
          <Input
            id="password"
            type="password"
            placeholder="ඔබගේ මුරපදය සකසන්න"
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
              ලියාපදිංචි වෙමින්...
            </>
          ) : (
            <>
              <UserPlus className="h-4 w-4" />
              ගිණුම සාදන්න
            </>
          )}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        දැනටමත් ගිණුමක් තිබේද?{" "}
        <Link href="/login" className="font-bold text-sky-300 transition hover:text-amber-300">
          පිවිසෙන්න
        </Link>
      </p>
    </AuthShell>
  );
}

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Loader2, ShieldCheck } from "lucide-react";
import { AuthShell } from "@/components/auth-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { identifierToAuthEmail } from "@/lib/auth-helpers";
import {
  createSupabaseBrowserClient,
  isSupabaseConfigured,
} from "@/lib/supabase/client";

export function AdminLoginForm({ initialError }: { initialError?: string }) {
  const router = useRouter();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(initialError ?? null);

  const supabaseReady = isSupabaseConfigured();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setError(
        "Supabase API යතුරු තවමත් සම්බන්ධ කර නොමැත. .env.local ගොනුව සකසන්න."
      );
      return;
    }

    setLoading(true);
    try {
      const email = identifierToAuthEmail(identifier);
      const { data, error: signInError } =
        await supabase.auth.signInWithPassword({
          email,
          password,
        });

      if (signInError || !data.user) {
        setError("පිවිසුම් තොරතුරු වැරදියි. කරුණාකර නැවත උත්සාහ කරන්න.");
        return;
      }

      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", data.user.id)
        .single();

      if (profile?.role !== "admin") {
        await supabase.auth.signOut();
        setError("මෙම පිටුව ගුරු / පරිපාලක ගිණුම් සඳහා පමණි.");
        return;
      }

      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      title="ගුරු / Admin පිවිසුම"
      subtitle="දුරකථන අංකය හෝ Email ලිපිනය භාවිතා කර පිවිසෙන්න"
    >
      {!supabaseReady && (
        <div className="mb-4 rounded-xl border border-amber-400/30 bg-amber-400/10 p-3 text-xs leading-relaxed text-amber-200">
          Supabase API යතුරු සම්බන්ධ කර නොමැත. Demo පෙරදසුන බැලීමට{" "}
          <span className="font-bold text-amber-100">/dashboard</span> වෙත යන්න.
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="identifier">දුරකථන අංකය හෝ Email</Label>
          <Input
            id="identifier"
            placeholder="0771234567 හෝ admin@example.com"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            required
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="password">මුරපදය</Label>
          <Input
            id="password"
            type="password"
            placeholder="මුරපදය"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        {error && (
          <div className="flex items-start gap-2 rounded-xl border border-rose-400/30 bg-rose-500/12 p-3 text-sm text-rose-200">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
            <span>{error}</span>
          </div>
        )}

        <Button type="submit" size="lg" className="w-full" disabled={loading}>
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              පිවිසෙමින්...
            </>
          ) : (
            <>
              <ShieldCheck className="h-4 w-4" />
              Admin පුවරුවට පිවිසෙන්න
            </>
          )}
        </Button>
      </form>
    </AuthShell>
  );
}

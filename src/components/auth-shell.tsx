import Link from "next/link";
import { ArrowLeft, BookOpenCheck } from "lucide-react";
import { SITE_CONFIG } from "@/lib/site-config";

export function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-[#fff9f4] via-[#fff5ec] to-[#ffedd5]/60 px-4 py-6 sm:py-10">
      <div className="mx-auto max-w-md">
        <div className="mb-6 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:text-accent"
          >
            <ArrowLeft className="h-4 w-4" />
            මුල් පිටුවට
          </Link>
          <Link href="/" className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-accent text-white">
              <BookOpenCheck className="h-4 w-4" />
            </span>
            <span className="text-sm font-extrabold text-primary">
              {SITE_CONFIG.brandName}
            </span>
          </Link>
        </div>

        <div className="rounded-3xl border border-border bg-white p-6 shadow-xl shadow-primary/5 sm:p-8">
          <div className="mb-6 text-center">
            <h1 className="text-2xl font-extrabold text-primary">{title}</h1>
            <p className="mt-1.5 text-sm text-muted-foreground">{subtitle}</p>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}

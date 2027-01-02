"use client";

import { useLanguage, type Language } from "@/lib/i18n";

interface LanguageToggleProps {
  className?: string;
}

const OPTIONS: { value: Language; label: string; title: string }[] = [
  { value: "si", label: "සිං", title: "සිංහල" },
  { value: "en", label: "EN", title: "English" },
];

export function LanguageToggle({ className = "" }: LanguageToggleProps) {
  const { lang, setLang, t } = useLanguage();

  return (
    <div
      role="group"
      aria-label={t.nav.toggleAriaLabel}
      className={`inline-flex shrink-0 items-center rounded-xl border border-white/[0.12] bg-[#0b1428]/90 p-0.5 shadow-inner shadow-black/30 backdrop-blur-md ${className}`}
    >
      {OPTIONS.map((option) => {
        const isActive = lang === option.value;
        return (
          <button
            key={option.value}
            type="button"
            onClick={() => setLang(option.value)}
            aria-pressed={isActive}
            title={option.title}
            className={`relative rounded-[10px] px-2.5 py-1 text-[11px] font-extrabold tracking-wide transition-all duration-200 cursor-pointer sm:px-3 sm:py-1.5 sm:text-xs ${
              isActive
                ? "bg-gradient-to-r from-[#2563eb] to-[#38bdf8] text-[#060c1a] shadow-sm shadow-sky-400/35"
                : "text-slate-300 hover:bg-white/[0.06] hover:text-white"
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

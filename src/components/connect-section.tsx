"use client";

import { ArrowUpRight, MessageCircle, Radio, Send } from "lucide-react";
import type { CommunityGroupItem, SocialLinkItem } from "@/lib/site-config";
import { Badge } from "@/components/ui/badge";
import { Reveal } from "@/components/reveal";
import { useLanguage } from "@/lib/i18n";

function YouTubeIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
    </svg>
  );
}

function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
    </svg>
  );
}

function TikTokIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
    </svg>
  );
}

const SOCIAL_STYLES: Record<
  SocialLinkItem["id"],
  {
    card: string;
    iconWrap: string;
    Icon: typeof YouTubeIcon;
  }
> = {
  youtube: {
    card: "border-rose-500/25 bg-gradient-to-r from-rose-500/[0.11] via-rose-500/[0.06] to-[#0e1a33]/85 hover:border-rose-400/50 hover:shadow-[0_14px_34px_-16px_rgba(244,63,94,0.45)]",
    iconWrap: "bg-[#FF0000] text-white shadow-md shadow-rose-500/30",
    Icon: YouTubeIcon,
  },
  facebook: {
    card: "border-blue-500/25 bg-gradient-to-r from-blue-500/[0.12] via-blue-500/[0.06] to-[#0e1a33]/85 hover:border-blue-400/50 hover:shadow-[0_14px_34px_-16px_rgba(59,130,246,0.45)]",
    iconWrap: "bg-[#1877F2] text-white shadow-md shadow-blue-500/30",
    Icon: FacebookIcon,
  },
  tiktok: {
    card: "border-slate-300/20 bg-gradient-to-r from-cyan-400/[0.08] via-white/[0.04] to-[#0e1a33]/85 hover:border-cyan-300/45 hover:shadow-[0_14px_34px_-16px_rgba(34,211,238,0.35)]",
    iconWrap: "bg-[#090d16] text-white ring-1 ring-white/25 shadow-md shadow-black/40",
    Icon: TikTokIcon,
  },
};

export function ConnectSection({
  teacherNameSi,
  teacherTitle,
  socialLinks,
  groups,
  whatsappBase,
}: {
  teacherNameSi: string;
  teacherTitle: string;
  socialLinks: SocialLinkItem[];
  groups: CommunityGroupItem[];
  whatsappBase: string;
}) {
  const { t } = useLanguage();

  return (
    <section
      id="connect"
      className="relative scroll-mt-20 overflow-hidden border-t border-white/[0.07] bg-gradient-to-b from-[#0b1630] via-[#081226] to-[#0b1630] py-20 sm:py-26"
    >
      {/* Ambient glows */}
      <div className="pointer-events-none absolute -left-24 top-16 h-80 w-80 rounded-full bg-sky-500/10 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 bottom-12 h-80 w-80 rounded-full bg-amber-400/8 blur-3xl" />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Left Column — Enhanced Studio Portrait Card */}
          <Reveal direction="left" className="flex justify-center lg:col-span-5 lg:justify-start">
            <div className="relative w-full max-w-[350px] sm:max-w-[400px]">
              {/* Soft outer ambient glow */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-3 rounded-[2.4rem] bg-gradient-to-tr from-sky-500/20 via-blue-600/12 to-amber-400/14 blur-2xl"
              />

              {/* Architectural offset hairline frame */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-3 -left-3.5 right-4 top-4 rounded-[2rem] border border-sky-400/25 bg-[#0e1b35]/40"
              />

              {/* Tall studio dot-grid accent */}
              <div
                aria-hidden="true"
                className="hero-dot-grid pointer-events-none absolute -right-5 -top-5 h-28 w-28 rounded-3xl opacity-65"
              />

              {/* Main Studio Portrait */}
              <div className="group relative overflow-hidden rounded-[2rem] border border-white/15 bg-[#0d1830] shadow-2xl shadow-black/70">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/connect-teacher.webp"
                  alt={teacherNameSi}
                  width={900}
                  height={1200}
                  className="aspect-[3/4] w-full object-cover object-top transition duration-700 group-hover:scale-[1.03]"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#060c1a]/95 via-[#060c1a]/45 to-transparent" />

                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-5">
                  <div>
                    <p className="text-base font-extrabold tracking-tight text-white">
                      {teacherNameSi}
                    </p>
                    <p className="mt-0.5 text-[11px] font-medium text-sky-300">
                      {teacherTitle}
                    </p>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-500/15 px-3 py-1 text-[11px] font-bold text-emerald-300 backdrop-blur-md">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    {t.connect.activeStatus}
                  </span>
                </div>
              </div>
            </div>
          </Reveal>

          {/* Right Column — Social Channels + Batch Groups */}
          <Reveal direction="right" delay={100} className="lg:col-span-7">
            <Badge tone="sky" className="mb-3.5">
              <Radio className="h-3.5 w-3.5" />
              {t.connect.badge}
            </Badge>

            <h2 className="text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl">
              {t.connect.headingStart}
              <span className="text-gradient-navy">{t.connect.headingHighlight}</span>
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-400 sm:text-base">
              {t.connect.description}
            </p>

            {/* Stacked Social Media Bars */}
            <div className="mt-6 space-y-3">
              {socialLinks.map((social) => {
                const style = SOCIAL_STYLES[social.id];
                const Icon = style.Icon;
                const isExternal = Boolean(social.href);
                const content = (
                  <>
                    <span
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-105 ${style.iconWrap}`}
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <div className="min-w-0 flex-1 text-left">
                      <p className="text-base font-extrabold tracking-tight text-white">
                        {social.name}
                      </p>
                      <p className="truncate text-xs font-medium text-slate-400">
                        {social.handle}
                      </p>
                    </div>
                    {isExternal ? (
                      <ArrowUpRight className="h-5 w-5 shrink-0 text-slate-400 transition-all duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white" />
                    ) : (
                      <span className="shrink-0 rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-300">
                        {t.connect.comingSoon}
                      </span>
                    )}
                  </>
                );

                return isExternal ? (
                  <a
                    key={social.id}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`group flex w-full items-center gap-4 rounded-2xl border px-4 py-3.5 backdrop-blur-xs transition-all duration-300 hover:-translate-y-0.5 ${style.card}`}
                  >
                    {content}
                  </a>
                ) : (
                  <div
                    key={social.id}
                    className={`group flex w-full items-center gap-4 rounded-2xl border px-4 py-3.5 opacity-80 backdrop-blur-xs ${style.card}`}
                  >
                    {content}
                  </div>
                );
              })}
            </div>

            {/* Community Group */}
            <div className="mt-8">
              <div className="mb-3.5 flex items-center gap-3">
                <h3 className="text-sm font-extrabold tracking-tight text-white sm:text-base">
                  {t.connect.whatsappCommunityHeading}
                </h3>
                <span className="h-px flex-1 bg-gradient-to-r from-emerald-400/30 to-transparent" />
              </div>

              <div className={groups.length === 1 ? "grid grid-cols-1" : "grid grid-cols-1 gap-3 sm:grid-cols-2"}>
                {groups.map((group) => {
                  const isTelegram = group.platform === "telegram";
                  const fallbackHref = `${whatsappBase}?text=${encodeURIComponent(
                    t.connect.whatsappFallbackMessage(
                      group.title,
                      group.platform === "telegram" ? "Telegram" : "WhatsApp"
                    )
                  )}`;
                  const targetHref = group.href || fallbackHref;
                  const isFeatured = groups.length === 1;
                  const batchText = t.connect.groupBatch[group.id] ?? group.batch;

                  return (
                    <a
                      key={group.id}
                      href={targetHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`group flex items-center gap-4 rounded-2xl border backdrop-blur-xs transition-all duration-300 hover:-translate-y-0.5 ${
                        isFeatured ? "px-5 py-4.5 sm:px-6" : "px-4 py-3.5"
                      } ${
                        isTelegram
                          ? "border-sky-400/20 bg-sky-500/[0.07] hover:border-sky-400/50 hover:bg-sky-500/[0.12] hover:shadow-[0_12px_28px_-14px_rgba(56,189,248,0.45)]"
                          : "border-emerald-400/30 bg-gradient-to-r from-emerald-500/[0.14] via-emerald-500/[0.08] to-[#0e1a33]/85 hover:border-emerald-400/60 hover:shadow-[0_16px_36px_-16px_rgba(16,185,129,0.5)]"
                      }`}
                    >
                      <span
                        className={`flex shrink-0 items-center justify-center rounded-xl text-white shadow-md transition-transform duration-300 group-hover:scale-105 ${
                          isFeatured ? "h-12 w-12" : "h-10 w-10"
                        } ${
                          isTelegram
                            ? "bg-gradient-to-br from-[#37aee2] to-[#1e96c8] shadow-sky-500/30"
                            : "bg-gradient-to-br from-[#2ee370] to-[#1ea952] shadow-emerald-500/30"
                        }`}
                      >
                        {isTelegram ? (
                          <Send className="h-4.5 w-4.5 -translate-x-px translate-y-px" />
                        ) : (
                          <MessageCircle className={isFeatured ? "h-6 w-6" : "h-5 w-5"} />
                        )}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className={`font-extrabold text-white ${isFeatured ? "text-base sm:text-[17px]" : "truncate text-sm"}`}>
                          {group.title}
                        </p>
                        <p
                          className={`mt-0.5 text-xs font-medium leading-relaxed ${
                            isTelegram ? "text-sky-300/85" : "text-emerald-300/90"
                          }`}
                        >
                          {batchText}
                        </p>
                      </div>
                      {isFeatured ? (
                        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-emerald-400/40 bg-emerald-400/15 px-3.5 py-1.5 text-xs font-bold text-emerald-200 transition-colors group-hover:bg-emerald-400 group-hover:text-[#04130d]">
                          {t.connect.joinBtn}
                          <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                        </span>
                      ) : (
                        <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-400 transition-all duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white" />
                      )}
                    </a>
                  );
                })}
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

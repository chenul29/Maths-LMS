"use client";

import { useState } from "react";
import {
  ArrowRight,
  CalendarDays,
  Clock,
  ExternalLink,
  Globe,
  MapPin,
  MessageCircle,
  Phone,
  Sparkles,
} from "lucide-react";
import type { ClassCenter } from "@/lib/site-config";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Reveal } from "@/components/reveal";
import { useLanguage } from "@/lib/i18n";

export function CentersSection({
  centers,
  whatsappBase,
}: {
  centers: ClassCenter[];
  whatsappBase: string;
}) {
  const { t } = useLanguage();
  const [selectedCenter, setSelectedCenter] = useState<ClassCenter | null>(null);

  const getCenterName = (center: ClassCenter) =>
    t.centers.items[center.id]?.name ?? center.name;

  const getCenterSubtitle = (center: ClassCenter) =>
    t.centers.items[center.id]?.subtitle ?? center.subtitle;

  const getCenterNote = (center: ClassCenter) =>
    t.centers.items[center.id]?.note ?? center.note;

  const getSlotGrade = (center: ClassCenter, grade: string) =>
    t.centers.items[center.id]?.grades[grade] ?? grade;

  const getSlotDay = (center: ClassCenter, day: string) =>
    t.centers.items[center.id]?.days[day] ?? day;

  const getSlotTime = (center: ClassCenter, time: string) =>
    time === "වේලාව තහවුරු කර ගන්න"
      ? t.centers.items[center.id]?.timeConfirm ?? time
      : time;

  const whatsappHref = selectedCenter
    ? `${whatsappBase}?text=${encodeURIComponent(
        t.centers.whatsappMessage(getCenterName(selectedCenter))
      )}`
    : whatsappBase;

  return (
    <section
      id="centers"
      className="relative scroll-mt-20 overflow-hidden border-t border-white/[0.07] bg-gradient-to-b from-[#070f21] via-[#0a152c] to-[#070f21] py-16 sm:py-22"
    >
      {/* Subtle ambient glows */}
      <div className="pointer-events-none absolute left-1/4 top-10 h-64 w-64 rounded-full bg-sky-500/10 blur-3xl" />
      <div className="pointer-events-none absolute bottom-10 right-1/4 h-64 w-64 rounded-full bg-amber-400/8 blur-3xl" />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        <Reveal>
          <div className="mb-10 text-center">
            <Badge tone="sky" className="mb-3">
              <MapPin className="h-3.5 w-3.5" />
              {t.centers.badge}
            </Badge>
            <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              {t.centers.title}
            </h2>
            <p className="mx-auto mt-2 max-w-xl text-sm text-slate-400 sm:text-base">
              {t.centers.subtitle}
            </p>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {centers.map((center, idx) => (
            <Reveal key={center.id} delay={idx * 90}>
              <button
                type="button"
                onClick={() => setSelectedCenter(center)}
                className="card-hover-lift group relative flex h-full w-full flex-col items-center justify-between overflow-hidden rounded-3xl border border-white/[0.1] bg-gradient-to-b from-[#101f3d] to-[#0b152a] px-6 py-8 text-center shadow-xl shadow-black/35 cursor-pointer"
              >
                {/* Soft top highlight line on hover */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-10 top-0 h-[2px] rounded-full bg-gradient-to-r from-transparent via-sky-400/60 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                />

                <div className="flex flex-col items-center">
                  {/* Circular Logo Medallion (matches reference!) */}
                  {center.logo ? (
                    <div className="mb-5 flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-2 border-white/25 bg-white p-3 shadow-lg shadow-black/40 ring-4 ring-sky-400/10 transition-transform duration-300 group-hover:scale-105 group-hover:ring-sky-400/30">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={center.logo}
                        alt={center.logoAlt ?? center.name}
                        className="max-h-full max-w-full object-contain"
                      />
                    </div>
                  ) : (
                    <div className="mb-5 flex h-24 w-24 flex-col items-center justify-center rounded-full border-2 border-sky-400/40 bg-gradient-to-br from-[#13326b] via-[#1e40af] to-[#0e7490] text-white shadow-lg shadow-sky-500/25 ring-4 ring-sky-400/15 transition-transform duration-300 group-hover:scale-105 group-hover:ring-amber-400/30">
                      <Globe className="h-8 w-8 text-amber-300" />
                      <span className="mt-0.5 text-[10px] font-extrabold tracking-widest text-sky-100">
                        ONLINE
                      </span>
                    </div>
                  )}

                  <h3 className="text-lg font-extrabold tracking-tight text-white transition-colors group-hover:text-sky-300 sm:text-xl">
                    {getCenterName(center)}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-400">
                    {getCenterSubtitle(center)}
                  </p>
                </div>

                <span className="mt-6 inline-flex items-center gap-1.5 rounded-full border border-sky-400/25 bg-sky-400/10 px-4 py-1.5 text-xs font-bold text-sky-300 transition-all group-hover:border-amber-400/45 group-hover:bg-amber-400/15 group-hover:text-amber-200">
                  <CalendarDays className="h-3.5 w-3.5" />
                  {t.centers.ctaLabel}
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </button>
            </Reveal>
          ))}
        </div>
      </div>

      {/* Timetable & Location Dialog */}
      <Dialog
        open={Boolean(selectedCenter)}
        onOpenChange={(open) => {
          if (!open) setSelectedCenter(null);
        }}
      >
        <DialogContent
          className="max-w-xl"
          title={selectedCenter ? getCenterName(selectedCenter) : undefined}
          description={selectedCenter ? getCenterSubtitle(selectedCenter) : undefined}
        >
          {selectedCenter && (
            <div className="space-y-5">
              {/* Header Identity Strip */}
              <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-white/10 bg-[#091225] p-4">
                {selectedCenter.logo ? (
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-white/20 bg-white p-2 shadow-md">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={selectedCenter.logo}
                      alt={selectedCenter.logoAlt ?? selectedCenter.name}
                      className="max-h-full max-w-full object-contain"
                    />
                  </div>
                ) : (
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-sky-400/35 bg-gradient-to-br from-[#13326b] to-[#0e7490] text-amber-300 shadow-md">
                    <Globe className="h-8 w-8" />
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-300">
                    <MapPin className="h-3.5 w-3.5" />
                    {selectedCenter.isOnline ? t.centers.onlineLabel : t.centers.locationLabel}
                  </p>
                  <p className="mt-0.5 text-sm font-bold text-white sm:text-base">
                    {selectedCenter.locationLabel}
                  </p>
                  {selectedCenter.mapUrl && (
                    <a
                      href={selectedCenter.mapUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-sky-300 transition hover:text-amber-300"
                    >
                      {t.centers.openMaps}
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              </div>

              {/* Class Timetable */}
              <div>
                <h3 className="mb-3 flex items-center gap-2 text-sm font-extrabold text-white">
                  <Clock className="h-4 w-4 text-sky-400" />
                  {t.centers.timetableHeading}
                </h3>

                <div className="space-y-2.5">
                  {selectedCenter.timetable.map((slot, idx) => (
                    <div
                      key={`${slot.grade}-${idx}`}
                      className="flex flex-col justify-between gap-2 rounded-2xl border border-white/[0.09] bg-[#101e3b]/80 p-3.5 sm:flex-row sm:items-center"
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge tone="gold" className="px-2.5 py-0.5 text-[11px]">
                            {getSlotGrade(selectedCenter, slot.grade)}
                          </Badge>
                          <span className="text-xs font-semibold text-sky-300">
                            {slot.type}
                          </span>
                        </div>
                        <p className="mt-1.5 inline-flex items-center gap-1.5 text-sm font-bold text-white">
                          <CalendarDays className="h-3.5 w-3.5 text-amber-300" />
                          {getSlotDay(selectedCenter, slot.day)}
                        </p>
                      </div>

                      <div className="inline-flex items-center gap-1.5 rounded-xl border border-sky-400/20 bg-[#081226] px-3 py-1.5 text-xs font-semibold text-slate-200">
                        <Clock className="h-3.5 w-3.5 text-sky-400" />
                        {getSlotTime(selectedCenter, slot.time)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Helper Note */}
              <div className="flex items-start gap-2 rounded-2xl border border-sky-400/20 bg-sky-400/[0.06] p-3 text-xs leading-relaxed text-slate-300">
                <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-300" />
                <span>{getCenterNote(selectedCenter)}</span>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap gap-2.5 pt-1">
                <Button asChild variant="accent" size="sm" className="flex-1">
                  <a href={whatsappHref} target="_blank" rel="noopener noreferrer">
                    <MessageCircle className="h-4 w-4" />
                    {t.centers.whatsappBtn}
                  </a>
                </Button>
                <Button asChild variant="outline" size="sm">
                  <a href={selectedCenter.phoneHref}>
                    <Phone className="h-4 w-4 text-sky-400" />
                    {selectedCenter.phone}
                  </a>
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}

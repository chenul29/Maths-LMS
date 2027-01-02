"use client";

import { useState } from "react";
import { Play, Clock, ExternalLink } from "lucide-react";
import type { Lesson } from "@/lib/types";
import {
  getYouTubeEmbedUrl,
  getYouTubeThumbnailCandidates,
} from "@/lib/youtube";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Reveal } from "@/components/reveal";
import { useLanguage } from "@/lib/i18n";

function LessonThumbnail({
  youtubeUrl,
  alt,
}: {
  youtubeUrl: string;
  alt: string;
}) {
  const candidates = getYouTubeThumbnailCandidates(youtubeUrl);
  const [idx, setIdx] = useState(0);
  const src = candidates[idx];

  if (!src) return null;

  const advance = () => {
    setIdx((prev) => (prev + 1 < candidates.length ? prev + 1 : prev));
  };

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={advance}
      onLoad={(e) => {
        // YouTube returns a 120x90 grey placeholder when maxresdefault is missing.
        if (e.currentTarget.naturalWidth > 0 && e.currentTarget.naturalWidth <= 120) {
          advance();
        }
      }}
      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
    />
  );
}

export function QuickLearnGrid({ lessons }: { lessons: Lesson[] }) {
  const { t } = useLanguage();
  const [activeLesson, setActiveLesson] = useState<Lesson | null>(null);
  const embedUrl = activeLesson
    ? getYouTubeEmbedUrl(activeLesson.youtube_url)
    : null;

  return (
    <>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {lessons.map((lesson, idx) => (
          <Reveal key={lesson.id} delay={Math.min(idx * 80, 400)}>
            <button
              type="button"
              onClick={() => setActiveLesson(lesson)}
              className="card-hover-lift group flex h-full w-full flex-col overflow-hidden rounded-2xl border border-border bg-card/90 text-left shadow-lg shadow-black/25 cursor-pointer"
            >
              <div className="relative aspect-video w-full overflow-hidden bg-gradient-to-br from-[#0d1f44] via-[#132f63] to-[#0a1428]">
                <LessonThumbnail
                  youtubeUrl={lesson.youtube_url}
                  alt={lesson.title_si}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#060c1a]/55 via-transparent to-transparent transition-opacity duration-300 group-hover:bg-[#060c1a]/25" />
                <span className="absolute bottom-2.5 left-2.5 flex h-10 w-10 items-center justify-center rounded-full border border-amber-200/50 bg-gradient-to-br from-amber-400 to-amber-500 text-[#071124] shadow-lg shadow-amber-500/40 transition duration-300 group-hover:scale-110 group-hover:shadow-amber-400/70">
                  <Play className="ml-0.5 h-4 w-4 fill-current" />
                </span>
                {lesson.duration_label && (
                  <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 rounded-lg border border-white/10 bg-[#060c1a]/85 px-2.5 py-1 text-xs font-semibold text-sky-200 backdrop-blur-xs">
                    <Clock className="h-3 w-3 text-sky-400" />
                    {lesson.duration_label}
                  </span>
                )}
              </div>

              <div className="flex flex-1 flex-col p-4">
                <h3 className="text-base font-bold leading-snug text-slate-100 transition-colors group-hover:text-sky-300">
                  {lesson.title_si}
                </h3>
                {lesson.description_si && (
                  <p className="mt-1.5 line-clamp-2 text-sm text-slate-400">
                    {lesson.description_si}
                  </p>
                )}
              </div>
            </button>
          </Reveal>
        ))}
      </div>

      <Dialog
        open={Boolean(activeLesson)}
        onOpenChange={(open) => {
          if (!open) setActiveLesson(null);
        }}
      >
        <DialogContent
          title={activeLesson?.title_si}
          description={activeLesson?.description_si ?? undefined}
        >
          {embedUrl ? (
            <div className="aspect-video w-full overflow-hidden rounded-xl border border-white/10 bg-black shadow-inner">
              <iframe
                src={embedUrl}
                title={activeLesson?.title_si ?? "YouTube Video"}
                className="h-full w-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          ) : (
            <div className="rounded-xl border border-border bg-muted p-6 text-center text-sm text-muted-foreground">
              {t.quickLearn.embedError}
            </div>
          )}

          {activeLesson && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <a
                href={activeLesson.youtube_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-sky-300 transition hover:text-amber-300"
              >
                {t.quickLearn.openOnYoutube}
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

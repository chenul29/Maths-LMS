"use client";

import { useState } from "react";
import { Play, Clock, ExternalLink } from "lucide-react";
import type { Lesson } from "@/lib/types";
import {
  getYouTubeEmbedUrl,
  getYouTubeThumbnailUrl,
} from "@/lib/youtube";
import { Dialog, DialogContent } from "@/components/ui/dialog";

export function QuickLearnGrid({ lessons }: { lessons: Lesson[] }) {
  const [activeLesson, setActiveLesson] = useState<Lesson | null>(null);
  const embedUrl = activeLesson
    ? getYouTubeEmbedUrl(activeLesson.youtube_url)
    : null;

  return (
    <>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {lessons.map((lesson) => {
          const thumb = getYouTubeThumbnailUrl(lesson.youtube_url);
          return (
            <button
              key={lesson.id}
              type="button"
              onClick={() => setActiveLesson(lesson)}
              className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-white text-left shadow-xs transition duration-200 hover:-translate-y-0.5 hover:border-accent/50 hover:shadow-md cursor-pointer"
            >
              <div className="relative aspect-video w-full overflow-hidden bg-gradient-to-br from-primary to-accent">
                {thumb ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={thumb}
                    alt={lesson.title_si}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                ) : null}
                <div className="absolute inset-0 bg-gradient-to-t from-[#3b0c0c]/70 via-transparent to-transparent" />
                <span className="absolute left-1/2 top-1/2 flex h-13 w-13 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-accent text-white shadow-lg transition duration-200 group-hover:scale-110">
                  <Play className="ml-0.5 h-5 w-5 fill-current" />
                </span>
                {lesson.duration_label && (
                  <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 rounded-lg bg-[#2a0c0c]/85 px-2.5 py-1 text-xs font-semibold text-white">
                    <Clock className="h-3 w-3" />
                    {lesson.duration_label}
                  </span>
                )}
              </div>

              <div className="flex flex-1 flex-col p-4">
                <h3 className="text-base font-bold leading-snug text-foreground group-hover:text-primary">
                  {lesson.title_si}
                </h3>
                {lesson.description_si && (
                  <p className="mt-1.5 line-clamp-2 text-sm text-muted-foreground">
                    {lesson.description_si}
                  </p>
                )}
              </div>
            </button>
          );
        })}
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
            <div className="aspect-video w-full overflow-hidden rounded-xl bg-black">
              <iframe
                src={embedUrl}
                title={activeLesson?.title_si ?? "YouTube Video"}
                className="h-full w-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          ) : (
            <div className="rounded-xl bg-muted p-6 text-center text-sm text-muted-foreground">
              මෙම වීඩියෝ සබැඳිය පූරණය කළ නොහැක.
            </div>
          )}

          {activeLesson && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <a
                href={activeLesson.youtube_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:text-accent"
              >
                YouTube හි විවෘත කරන්න
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

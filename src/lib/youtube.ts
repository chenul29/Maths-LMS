/**
 * Extracts a YouTube video ID from common URL shapes:
 * - https://www.youtube.com/watch?v=VIDEO_ID
 * - https://youtu.be/VIDEO_ID
 * - https://www.youtube.com/embed/VIDEO_ID
 * - https://www.youtube.com/shorts/VIDEO_ID
 */
export function extractYouTubeId(url: string): string | null {
  if (!url) return null;
  const trimmed = url.trim();

  // Direct 11-char ID
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.replace(/^www\./, "");

    if (host === "youtu.be") {
      const id = parsed.pathname.split("/").filter(Boolean)[0];
      return id && /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
    }

    if (host === "youtube.com" || host === "m.youtube.com") {
      const v = parsed.searchParams.get("v");
      if (v && /^[a-zA-Z0-9_-]{11}$/.test(v)) return v;

      const parts = parsed.pathname.split("/").filter(Boolean);
      const markerIdx = parts.findIndex((p) =>
        ["embed", "shorts", "live", "v"].includes(p)
      );
      if (markerIdx !== -1 && parts[markerIdx + 1]) {
        const id = parts[markerIdx + 1];
        return /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
      }
    }
  } catch {
    return null;
  }

  return null;
}

export function getYouTubeEmbedUrl(url: string): string | null {
  const id = extractYouTubeId(url);
  if (!id) return null;
  return `https://www.youtube-nocookie.com/embed/${id}?rel=0&modestbranding=1`;
}

const LOCAL_THUMBNAIL_IDS = new Set([
  "vIzi7Wq6Qs8",
  "SG1R-MSgaXk",
  "hyZieLYv7Nc",
]);

export type YouTubeThumbnailQuality =
  | "maxresdefault"
  | "sddefault"
  | "hqdefault"
  | "mqdefault";

export function getYouTubeThumbnailUrl(
  url: string,
  quality: YouTubeThumbnailQuality = "maxresdefault"
): string | null {
  const id = extractYouTubeId(url);
  if (!id) return null;
  if (LOCAL_THUMBNAIL_IDS.has(id)) {
    return `/images/quick-learn/${id}.webp`;
  }
  return `https://i.ytimg.com/vi/${id}/${quality}.jpg`;
}

export function getYouTubeThumbnailCandidates(url: string): string[] {
  const id = extractYouTubeId(url);
  if (!id) return [];
  const candidates: string[] = [];
  if (LOCAL_THUMBNAIL_IDS.has(id)) {
    candidates.push(`/images/quick-learn/${id}.webp`);
  }
  candidates.push(
    `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`,
    `https://i.ytimg.com/vi/${id}/sddefault.jpg`,
    `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
    `https://img.youtube.com/vi/${id}/hqdefault.jpg`,
    `https://i.ytimg.com/vi/${id}/mqdefault.jpg`
  );
  return candidates;
}

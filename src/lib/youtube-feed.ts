import type { YouTubeChannelVideo } from "./types";
import { SITE_CONFIG } from "./site-config";
import { DEMO_LESSONS } from "./demo-data";
import { extractYouTubeId, getYouTubeThumbnailUrl } from "./youtube";

function decodeXmlEntities(text: string): string {
  return text
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x27;/g, "'")
    .trim();
}

export function inferVideoTopic(title: string, description = ""): string {
  const haystack = `${title} ${description}`.toLowerCase();

  if (haystack.includes("quiz") || haystack.includes("logical maths quiz")) {
    return "Logical Quiz";
  }
  if (
    haystack.includes("seminar") ||
    haystack.includes("සම්මන්ත්‍රණ") ||
    haystack.includes("රචනා")
  ) {
    return "සම්මන්ත්‍රණ";
  }
  if (
    haystack.includes("past paper") ||
    haystack.includes("පසුගිය") ||
    haystack.includes("paper")
  ) {
    return "ප්‍රශ්න පත්‍ර";
  }
  if (
    haystack.includes("geometry") ||
    haystack.includes("ජ්‍යාමිත") ||
    haystack.includes("circle") ||
    haystack.includes("වෘත්ත") ||
    haystack.includes("ත්‍රිකෝණ")
  ) {
    return "ජ්‍යාමිතිය";
  }
  if (
    haystack.includes("algebra") ||
    haystack.includes("වීජ") ||
    haystack.includes("සාධක") ||
    haystack.includes("සමීකරණ")
  ) {
    return "වීජ ගණිතය";
  }
  if (
    haystack.includes("graph") ||
    haystack.includes("ප්‍රස්ථාර") ||
    haystack.includes("වර්ගජ")
  ) {
    return "ප්‍රස්ථාර";
  }
  if (
    haystack.includes("trigon") ||
    haystack.includes("ත්‍රිකෝණමිති")
  ) {
    return "ත්‍රිකෝණමිතිය";
  }
  if (
    haystack.includes("revision") ||
    haystack.includes("පුනරීක්ෂණ") ||
    haystack.includes("short note")
  ) {
    return "පුනරීක්ෂණ";
  }
  return "ගණිත පාඩම්";
}

function getTagValue(block: string, tagName: string): string {
  const escaped = tagName.replace(":", "\\:");
  const re = new RegExp(`<${escaped}[^>]*>([\\s\\S]*?)</${escaped}>`, "i");
  const match = block.match(re);
  return match ? decodeXmlEntities(match[1]) : "";
}

function getFallbackVideos(): YouTubeChannelVideo[] {
  return DEMO_LESSONS.map((lesson) => {
    const vid = extractYouTubeId(lesson.youtube_url) ?? lesson.id;
    return {
      id: vid,
      title: lesson.title_si,
      description: lesson.description_si ?? "",
      url: lesson.youtube_url,
      thumbnail:
        getYouTubeThumbnailUrl(lesson.youtube_url) ??
        `https://img.youtube.com/vi/${vid}/hqdefault.jpg`,
      published_at: lesson.created_at,
      topic: inferVideoTopic(lesson.title_si, lesson.description_si ?? ""),
    };
  });
}

/**
 * Fetches latest videos directly from Akila Wimalaweera's public YouTube RSS feed.
 * Uses Next.js ISR caching (1 hour) and safely falls back to demo lessons on network failure.
 */
export async function fetchYouTubeChannelVideos(
  limit = 15
): Promise<{ videos: YouTubeChannelVideo[]; isLiveFeed: boolean }> {
  const channelId = SITE_CONFIG.contact.youtubeChannelId;
  const feedUrl = `https://www.youtube.com/feeds/videos.xml?channel_id=${channelId}`;

  try {
    const res = await fetch(feedUrl, {
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(5000),
    });

    if (!res.ok) {
      return { videos: getFallbackVideos(), isLiveFeed: false };
    }

    const xml = await res.text();
    const entryMatches = xml.match(/<entry>[\s\S]*?<\/entry>/g) ?? [];

    const videos: YouTubeChannelVideo[] = [];
    for (const entry of entryMatches.slice(0, limit)) {
      const id = getTagValue(entry, "yt:videoId");
      const rawTitle = getTagValue(entry, "title");
      const published = getTagValue(entry, "published");
      const description = getTagValue(entry, "media:description");

      if (!id || !rawTitle) continue;

      const cleanTitle = rawTitle
        .replace(/\s*\|\s*AKILA WIMALAWEERA\s*$/i, "")
        .trim();

      videos.push({
        id,
        title: cleanTitle || rawTitle,
        description: description.slice(0, 220),
        url: `https://www.youtube.com/watch?v=${id}`,
        thumbnail: `https://img.youtube.com/vi/${id}/hqdefault.jpg`,
        published_at: published,
        topic: inferVideoTopic(cleanTitle || rawTitle, description),
      });
    }

    if (videos.length === 0) {
      return { videos: getFallbackVideos(), isLiveFeed: false };
    }

    return { videos, isLiveFeed: true };
  } catch {
    return { videos: getFallbackVideos(), isLiveFeed: false };
  }
}

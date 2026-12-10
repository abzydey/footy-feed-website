import { useState } from "react";

import { Episode } from "../lib/api";
import { getYouTubeEmbedUrl, getYouTubeVideoId } from "../lib/youtube";
import { isNativeApp } from "../lib/platform";
import { SITE_URL } from "../lib/useDocumentMeta";
import { Skeleton } from "./ui/Skeleton";

export function formatDate(iso: string | null) {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

function PlayIcon({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 22 22" fill="none" className="shrink-0 translate-x-[1px]">
      <path d="M5 3.5L18 11L5 18.5V3.5Z" fill="white" />
    </svg>
  );
}

// Small thumbnails (mqdefault, 320x180 — YouTube makes one for every
// video, and it's plenty for a 104px-wide row). Served through our own
// domain (/yt/..., a rewrite in vercel.json to i.ytimg.com): on some iPhones
// the YouTube image host is blocked or stalls in Safari, which left these
// as black boxes (owner, 8 Dec 2026). The full-size 1280px images used
// before were also ~150KB each, a lot for a page of thirty on mobile data.
// If the video has no thumbnail at all, a branded placeholder shows instead
// of a black box.
const THUMB_QUALITIES = ["mqdefault", "hqdefault"] as const;

function VideoThumbnail({ url }: { url: string }) {
  const [qualityIndex, setQualityIndex] = useState(0);
  const videoId = getYouTubeVideoId(url);
  if (!videoId || qualityIndex >= THUMB_QUALITIES.length) {
    return <span className="absolute inset-0 bg-gradient-to-br from-brand-violet/45 to-surface-alt" />;
  }
  return (
    <img
      src={`${SITE_URL}/yt/${videoId}/${THUMB_QUALITIES[qualityIndex]}.jpg`}
      alt=""
      loading="lazy"
      decoding="async"
      className="w-full h-full object-cover"
      onError={() => setQualityIndex((i) => i + 1)}
    />
  );
}

// A compact row (small thumbnail + two-line title) rather than a full-width
// video-preview card, so several episodes fit on a phone screen at once —
// tapping one expands it in place to a full-width player, rather than every
// episode mounting a live YouTube player (or a large always-visible
// thumbnail) up front.
export function EpisodeCard({ episode }: { episode: Episode }) {
  const [playing, setPlaying] = useState(false);
  const embedUrl = getYouTubeEmbedUrl(episode.audioUrl);
  // In the app, play through fullset.au/yt-embed.html: YouTube won't play
  // an embed on the app's own built-in pages (Error 153, see that file).
  const videoId = getYouTubeVideoId(episode.audioUrl);
  const playerSrc =
    isNativeApp && videoId ? `${SITE_URL}/yt-embed.html?v=${videoId}` : `${embedUrl}?autoplay=1`;

  if (playing && embedUrl) {
    return (
      <article className="rounded-xl bg-surface border border-white/10 shadow-card overflow-hidden">
        <div className="aspect-video bg-black">
          <iframe
            src={playerSrc}
            title={episode.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="w-full h-full"
          />
        </div>
        <div className="px-3 py-2.5">
          <div className="text-[11px] text-slate-500 mb-0.5">
            {episode.podcast.name} · {formatDate(episode.publishedAt)}
          </div>
          <h3 className="font-display font-bold text-sm text-white leading-snug">{episode.title}</h3>
        </div>
      </article>
    );
  }

  const content = (
    <>
      <div className="relative w-[104px] h-[59px] shrink-0 rounded-lg overflow-hidden bg-black">
        {embedUrl && <VideoThumbnail url={episode.audioUrl} />}
        {embedUrl && (
          <span className="absolute inset-0 flex items-center justify-center bg-black/20">
            <span className="flex items-center justify-center h-7 w-7 rounded-full bg-brand-violet/90">
              <PlayIcon size={13} />
            </span>
          </span>
        )}
      </div>
      <div className="min-w-0 flex-1 py-0.5">
        <div className="text-[10.5px] text-slate-500 mb-1 truncate">
          {episode.podcast.name} · {formatDate(episode.publishedAt)}
        </div>
        <h3 className="font-display font-bold text-[13px] leading-snug text-white [text-wrap:pretty] line-clamp-2">
          {episode.title}
        </h3>
      </div>
    </>
  );

  const rowClass =
    "flex items-start gap-3 w-full text-left rounded-xl bg-surface border border-white/10 shadow-card p-2.5 hover:border-white/20 transition-colors duration-150";

  if (!embedUrl) {
    return (
      <a href={episode.audioUrl} target="_blank" rel="noreferrer" className={rowClass}>
        {content}
      </a>
    );
  }

  return (
    <button type="button" onClick={() => setPlaying(true)} className={rowClass} aria-label={`Play ${episode.title}`}>
      {content}
    </button>
  );
}

export function EpisodeCardSkeleton() {
  return (
    <div className="flex items-start gap-3 rounded-xl bg-surface border border-white/10 shadow-card p-2.5">
      <Skeleton className="w-[104px] h-[59px] shrink-0 rounded-lg" />
      <div className="flex-1 py-0.5 space-y-1.5">
        <Skeleton className="h-2.5 w-16" />
        <Skeleton className="h-3.5 w-full" />
        <Skeleton className="h-3.5 w-2/3" />
      </div>
    </div>
  );
}

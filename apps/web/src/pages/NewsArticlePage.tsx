import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";

import { api, EventItem } from "../lib/api";
import { renderArticleMarkdown } from "../lib/markdown";
import { SITE_URL, useDocumentMeta, useJsonLd } from "../lib/useDocumentMeta";
import ClubCanvas from "../components/ClubCanvas";
import SigningLink from "../components/SigningLink";
import ShareButton from "../components/ShareButton";
import { storyPath } from "../lib/share";
import { FeedSkeleton } from "../components/ui/Skeleton";

function formatPublishDate(iso: string) {
  return new Date(iso).toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
}

// The in-app reading page for a Full Set original article (isOriginalArticle:
// true, see schema.prisma) — EventCard.tsx routes "Read more" here instead of
// out to an external sourceUrl for these. useDocumentMeta below covers
// real users' browser tab/history and JS-executing crawlers (Googlebot); it
// deliberately can't cover link-preview bots (X, Slack, iMessage, ...),
// which read raw HTML and never run JS — that's handled server-side by
// apps/web/middleware.ts, which writes this page's tags (and the article
// text) into the HTML for every request.
export default function NewsArticlePage() {
  const { slug } = useParams<{ slug: string }>();
  const [article, setArticle] = useState<EventItem | null>(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!slug) return;
    setArticle(null);
    setNotFound(false);
    api
      .getArticle(slug)
      .then(setArticle)
      .catch(() => setNotFound(true));
  }, [slug]);

  useDocumentMeta({
    title: article?.headline ?? "Article",
    description: article?.body ?? "A Full Set original article.",
    // An article tagged to several clubs exists as several copies (-2, -3,
    // ...); all of them name the first one as canonical.
    path: article?.canonicalPath ?? (slug ? `/news/${slug}` : undefined),
    type: "article",
    noindex: notFound,
  });
  useJsonLd(
    useMemo(
      () =>
        article
          ? {
              "@context": "https://schema.org",
              "@type": "NewsArticle",
              headline: article.headline,
              description: article.body,
              datePublished: article.createdAt,
              image: [`${SITE_URL}/og-default.png`],
              mainEntityOfPage: `${SITE_URL}${article.canonicalPath ?? `/news/${article.slug}`}`,
              author: { "@type": "Organization", name: "Full Set", url: SITE_URL },
              publisher: { "@type": "Organization", name: "Full Set", logo: { "@type": "ImageObject", url: `${SITE_URL}/icon-512.png` } },
            }
          : null,
      [article]
    )
  );

  if (notFound) {
    return (
      <div className="max-w-2xl mx-auto p-4 pt-10 text-center">
        <p className="text-white/60 text-sm">This article doesn't exist, or has been taken down.</p>
        <Link to="/news" className="inline-block mt-3 text-brand-violet font-bold text-sm hover:text-white transition-colors duration-150">
          Back to News
        </Link>
      </div>
    );
  }

  if (!article) {
    return (
      <div key="loading" className="min-h-screen">
        <div className="h-[236px] bg-surface animate-pulse" />
        <div className="max-w-2xl mx-auto px-4 pt-4">
          <FeedSkeleton count={3} />
        </div>
      </div>
    );
  }

  return (
    <article>
      {/* The headline as a poster in the club's colours (Full Set's purple for
          a league story), then a plain page made for reading. */}
      <header className="force-dark relative overflow-hidden pt-12 pb-8 lg:pt-20 lg:pb-12 text-white">
        <ClubCanvas team={article.team} />
        <div className="relative max-w-2xl mx-auto px-4">
          <p className="text-[13.5px] font-semibold text-white/80">
            Full Set original
            {article.team && (
              <>
                {" · "}
                <Link to={`/teams/${article.team.slug}`} className="hover:text-white">
                  {article.team.name}
                </Link>
              </>
            )}
          </p>
          <h1 className="mt-3 font-display italic font-black text-[32px] sm:text-[44px] leading-[1.04] tracking-tight text-white [text-wrap:balance]">
            {article.headline}
          </h1>
        </div>
      </header>
      <div className="max-w-2xl mx-auto px-4 pt-4 pb-16">
        <div className="flex items-center justify-between gap-3 border-b border-white/[.08] pb-4 text-[13.5px] text-slate-400">
          <span>
            By Full Set, <time dateTime={article.createdAt}>{formatPublishDate(article.createdAt)}</time>
          </span>
          <ShareButton path={storyPath(article)} title={article.headline} label className="text-[13.5px]" />
        </div>

        <div className="mt-6">{renderArticleMarkdown(article.articleBody ?? "")}</div>
        {article.signing && <div className="mt-8"><SigningLink signing={article.signing} /></div>}

        {/* Photos attached to the story (addNews.ts "media"), e.g. our own
            social graphics: shown whole here, one under another, since the
            feed card's grid crops them to squares. Tap for the full image. */}
        {article.media && article.media.some((m) => m.type === "photo") && (
          <div className="mt-8 flex flex-col gap-4">
            {article.media
              .filter((m) => m.type === "photo")
              .map((m) => (
                <a key={m.url} href={m.url} target="_blank" rel="noreferrer" className="block">
                  <img
                    src={m.url}
                    alt=""
                    loading="lazy"
                    width={m.width ?? undefined}
                    height={m.height ?? undefined}
                    className="block w-full h-auto rounded-xl border border-white/[.08] bg-white/[.04]"
                  />
                </a>
              ))}
          </div>
        )}
      </div>
    </article>
  );
}

import { FormEvent, useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";

import { api, NewsSearchResult, PlayerSearchResult, Team } from "../lib/api";
import TeamBadge from "../components/TeamBadge";
import { Link } from "react-router-dom";
import { RowListSkeleton } from "../components/ui/Skeleton";
import { useDocumentMeta } from "../lib/useDocumentMeta";

function formatTime(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

// transcript/chapter results carry a startSeconds and show a timestamp
// instead; episode-level matches (no specific moment) show this label.
const KIND_LABEL: Record<"transcript" | "chapter" | "episode", string> = {
  transcript: "Transcript",
  chapter: "Chapter",
  episode: "Episode",
};

// Today every result happens to be a YouTube video, but tracked shows can
// also come from Spotify (see lib/podcastDiscovery.ts) — label by the
// actual destination rather than hardcoding "Watch" everywhere.
function linkLabel(url: string): string {
  return url.includes("youtube.com") || url.includes("youtu.be") ? "Watch" : "Listen";
}

export default function SearchPage() {
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get("q") ?? "");
  const [results, setResults] = useState<Awaited<ReturnType<typeof api.search>> | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [players, setPlayers] = useState<PlayerSearchResult[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [news, setNews] = useState<NewsSearchResult[]>([]);
  // Results update as you type (owner, 8 Dec 2026): players and clubs almost
  // straight away, what's been said a moment later. seq drops answers to an
  // older query that arrive after a newer one.
  const seq = useRef(0);
  const [typedSearch, setTypedSearch] = useState(false);

  useEffect(() => {
    api.listTeams().then(setTeams).catch(() => {});
  }, []);

  useEffect(() => {
    const term = query.trim();
    const id = ++seq.current;
    if (term.length < 2) {
      if (!term) {
        setPlayers([]);
        setNews([]);
        setResults(null);
      }
      return;
    }
    setTypedSearch(true);
    const quick = setTimeout(() => {
      api.searchPlayers(term).then((p) => id === seq.current && setPlayers(p)).catch(() => {});
      api.searchNews(term).then((n) => id === seq.current && setNews(n)).catch(() => {});
    }, 150);
    const full = setTimeout(() => {
      api.search(term).then((r) => id === seq.current && setResults(r)).catch(() => {});
    }, 450);
    return () => {
      clearTimeout(quick);
      clearTimeout(full);
    };
  }, [query]);

  const term = query.trim().toLowerCase();
  const clubs =
    term.length >= 2
      ? teams.filter((t) => [t.name, t.shortName, t.slug.replace(/-/g, " ")].some((n) => n.toLowerCase().includes(term))).slice(0, 4)
      : [];

  useDocumentMeta({
    title: "Search",
    description: "Search NRL players and contracts, and podcast transcripts, chapters and episodes on Full Set.",
    path: "/search",
    noindex: true,
  });

  async function runSearch(q: string) {
    if (!q.trim()) return;
    const id = ++seq.current;
    setLoading(true);
    setError(null);
    try {
      const [r, p, n] = await Promise.all([api.search(q), api.searchPlayers(q).catch(() => []), api.searchNews(q).catch(() => [])]);
      if (id !== seq.current) return;
      setResults(r);
      setPlayers(p);
      setNews(n);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Search failed");
    } finally {
      setLoading(false);
    }
  }

  // Arriving with ?q= (e.g. the Home page's "What's Been Said" teaser) runs
  // the search immediately, rather than landing on an empty box the query
  // was only ever pre-filled into. Intentionally only on first mount, not
  // whenever searchParams changes — a normal in-page search via the form
  // below shouldn't re-trigger this.
  useEffect(() => {
    const q = searchParams.get("q");
    if (q) runSearch(q);
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    await runSearch(query);
  }

  return (
    <div className="max-w-3xl mx-auto p-4">
      <h1 className="font-display italic font-black text-2xl sm:text-3xl tracking-tight text-white uppercase mb-1.5">
        Search
      </h1>
      <p className="text-slate-400 text-sm mb-4">
        Find any player's contract and club, our news, and what NRL podcasts, shows and clips have said about any player, team or topic.
      </p>
      <form onSubmit={handleSubmit} className="flex gap-2 mb-5">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          type="search"
          enterKeyHint="search"
          autoCapitalize="words"
          autoCorrect="off"
          placeholder="Search players, or what's been said, e.g. 'Harry Grant'"
          className="flex-1 bg-surface-alt border border-white/20 px-3 py-2 text-white placeholder:text-slate-500 focus:outline-none focus:border-brand-violet focus:ring-1 focus:ring-brand-violet/50 transition-colors duration-150"
        />
        <button
          type="submit"
          disabled={loading}
          className="bg-brand-violet hover:bg-brand-hover disabled:opacity-60 text-white font-bold px-4 py-2 transition-all duration-150 active:scale-[0.97]"
        >
          Search
        </button>
      </form>

      {error && <p className="text-red-400 text-sm">{error}</p>}
      {loading && !typedSearch && <RowListSkeleton count={3} />}
      {clubs.length > 0 && (
        <div className="mb-5">
          <h2 className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">Clubs</h2>
          <div className="border border-white/10 divide-y divide-white/10">
            {clubs.map((t) => (
              <Link key={t.id} to={`/teams/${t.slug}`} className="flex items-center gap-3 px-3 py-2.5 hover:bg-white/[.04]">
                <TeamBadge team={t} size="sm" />
                <span className="text-white font-bold truncate">{t.name}</span>
              </Link>
            ))}
          </div>
        </div>
      )}
      {players.length > 0 && (
        <div className="mb-5">
          <h2 className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">Players</h2>
          <div className="border border-white/10 divide-y divide-white/10">
            {players.map((p) => (
              <Link key={p.slug} to={`/players/${p.slug}`} className="flex items-center justify-between gap-3 px-3 py-2.5 hover:bg-white/[.04]">
                <span className="min-w-0">
                  <span className="block text-white font-bold truncate">{p.name}</span>
                  <span className="block text-[12px] text-slate-400 truncate">
                    {[p.position, p.team?.name, p.next?.team && `${p.next.team.shortName} from ${p.next.from}${p.next.reported ? "*" : ""}`]
                      .filter(Boolean)
                      .join(" · ")}
                  </span>
                </span>
                {p.contractUntil && <span className="shrink-0 text-[12.5px] text-slate-300">Contract to {p.contractUntil}</span>}
              </Link>
            ))}
          </div>
        </div>
      )}
      {news.length > 0 && (
        <div className="mb-5">
          <h2 className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">News</h2>
          <div className="border border-white/10 divide-y divide-white/10">
            {news.map((s) => (
              <Link
                key={s.id}
                to={s.isOriginalArticle && s.slug ? `/news/${s.slug}` : `/story/${s.id}`}
                className="block px-3 py-2.5 hover:bg-white/[.04]"
              >
                <span className="block text-white font-bold leading-snug">{s.headline}</span>
                <span className="block text-[12px] text-slate-400 mt-0.5">
                  {[s.sourceName, new Date(s.createdAt).toLocaleDateString("en-AU", { day: "numeric", month: "short" })].filter(Boolean).join(" · ")}
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}
      {results && results.length === 0 && players.length === 0 && clubs.length === 0 && news.length === 0 && <p className="text-slate-500 text-sm">No matches.</p>}

      <div>
        {results?.map((r, i) => (
          <article key={i} className="border-b border-white/10 py-5">
            <div className="flex justify-between text-xs text-slate-500 mb-1">
              <span className="font-bold text-brand-heliotrope uppercase tracking-wider">{r.podcast}</span>
              {r.startSeconds !== null ? (
                <span className="font-mono">{formatTime(r.startSeconds)}</span>
              ) : (
                <span className="uppercase tracking-wider">{KIND_LABEL[r.kind]}</span>
              )}
            </div>
            <div className="text-white font-display font-extrabold text-lg sm:text-xl leading-tight">
              {r.episodeTitle}
            </div>
            <p className="text-slate-300 text-sm leading-relaxed mt-1">"{r.snippet}"</p>
            <a
              href={r.url}
              target="_blank"
              rel="noreferrer"
              className="text-xs text-brand-heliotrope hover:text-white transition-colors duration-150 mt-2 inline-block"
            >
              {linkLabel(r.url)} →
            </a>
          </article>
        ))}
      </div>
    </div>
  );
}

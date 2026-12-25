import { Link, useParams } from "react-router-dom";

import GraphCard from "../components/GraphCard";
import ShareButton from "../components/ShareButton";
import { GRAPHS, graphDate, graphFile } from "../lib/graphs";
import { SITE_URL, useDocumentMeta } from "../lib/useDocumentMeta";
import NotFoundPage from "./NotFoundPage";

export default function GraphPage() {
  const { slug } = useParams();
  const g = GRAPHS.find((x) => x.slug === slug);
  return g ? <GraphView key={g.slug} g={g} /> : <NotFoundPage />;
}

function GraphView({ g }: { g: (typeof GRAPHS)[number] }) {
  useDocumentMeta({
    title: g.title,
    description: g.text,
    path: `/graphs/${g.slug}`,
    image: `${SITE_URL}/media/${g.slug}-share.jpg`,
    type: "article",
  });
  const media = "block mx-auto max-w-full h-auto max-h-[82vh] w-auto rounded-xl border border-white/10 shadow-card bg-surface";
  const more = GRAPHS.filter((x) => x.slug !== g.slug).slice(0, 3);

  return (
    <div className="max-w-2xl mx-auto p-4 space-y-5">
      <div className="pt-1 lg:pt-3">
        <Link to="/graphs" className="text-meta font-semibold text-brand-violet hover:text-brand-hover">
          Graphs and videos
        </Link>
        <h1 className="mt-1 font-display italic font-black text-3xl lg:text-4xl leading-[1.1] tracking-tight text-white">{g.title}</h1>
      </div>
      {g.seconds ? (
        <video
          src={graphFile(g, ".mp4")}
          poster={graphFile(g, ".webp")}
          width={g.width}
          height={g.height}
          controls
          playsInline
          preload="none"
          aria-label={g.title}
          className={media}
        />
      ) : (
        <img src={graphFile(g, ".webp")} alt={g.text} width={g.width} height={g.height} className={media} />
      )}
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm text-slate-400">{graphDate(g)}</p>
          <ShareButton path={`/graphs/${g.slug}`} title={g.title} label className="py-2" />
        </div>
        <p className="text-base leading-relaxed text-slate-300">{g.text}</p>
        {g.source && <p className="text-sm text-slate-400">Source: {g.source}</p>}
        {g.link && (
          <Link to={g.link[0]} className="inline-block pt-1 text-sm font-bold text-brand-violet hover:text-brand-hover">
            {g.link[1]}
          </Link>
        )}
      </div>
      <section className="space-y-3 pt-2">
        <h2 className="section-title">More graphs and videos</h2>
        <div className="grid grid-cols-3 gap-3">
          {more.map((x) => (
            <GraphCard key={x.slug} graph={x} />
          ))}
        </div>
      </section>
    </div>
  );
}

import { Link } from "react-router-dom";

import { Graph, graphDate, graphFile, graphLength } from "../lib/graphs";

export default function GraphCard({ graph: g, eager = false }: { graph: Graph; eager?: boolean }) {
  return (
    <Link to={`/graphs/${g.slug}`} className="group block min-w-0">
      <div className="relative overflow-hidden rounded-xl border border-white/10 shadow-card">
        <img
          src={graphFile(g, "-small.webp")}
          alt=""
          width={600}
          height={750}
          loading={eager ? "eager" : "lazy"}
          className="block w-full h-auto aspect-[4/5] object-cover bg-surface transition-transform duration-300 group-hover:scale-[1.02]"
        />
        {g.seconds && (
          <span className="force-dark absolute bottom-2 right-2 inline-flex items-center gap-1.5 rounded-full bg-black/75 px-2.5 py-1 text-xs font-bold text-white tabular-nums">
            <svg width="9" height="10" viewBox="0 0 9 10" fill="currentColor" aria-hidden="true">
              <path d="M0 0v10l9-5z" />
            </svg>
            <span className="sr-only">Video, </span>
            {graphLength(g.seconds)}
          </span>
        )}
      </div>
      <h3 className="card-title mt-2 leading-snug">{g.title}</h3>
      <p className="text-xs text-slate-400 mt-0.5">{graphDate(g)}</p>
    </Link>
  );
}

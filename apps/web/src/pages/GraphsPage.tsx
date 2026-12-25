import GraphCard from "../components/GraphCard";
import PageHero from "../components/ui/PageHero";
import { Graph, STILLS, VIDEOS } from "../lib/graphs";
import { useDocumentMeta } from "../lib/useDocumentMeta";

function Section({ title, graphs, eager }: { title: string; graphs: Graph[]; eager?: boolean }) {
  return (
    <section className="space-y-3">
      <h2 className="section-title">{title}</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-3 gap-y-5 lg:gap-x-5">
        {graphs.map((g) => (
          <GraphCard key={g.slug} graph={g} eager={eager} />
        ))}
      </div>
    </section>
  );
}

export default function GraphsPage() {
  useDocumentMeta({
    title: "NRL Graphs and Videos",
    description: "Full Set's own NRL graphs and videos: most wins, top 8 finishes, the 2027 draw and the week's signings.",
    path: "/graphs",
  });

  return (
    <div className="max-w-4xl mx-auto p-4 space-y-7">
      <PageHero title="Graphs and videos" subtitle="Made by Full Set. Tap one to open it, then share it with your mates." />
      <Section title="Videos" graphs={VIDEOS} eager />
      <Section title="Graphs" graphs={STILLS} />
    </div>
  );
}

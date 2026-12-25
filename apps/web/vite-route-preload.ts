import type { Plugin } from "vite";

// Every page but Home is its own file, which the browser used to discover
// only after downloading and running the main one. This writes a small map
// of route -> files into index.html, so the page's own files start loading
// straight away, alongside the main one. Longest prefix wins.
const ROUTES: Record<string, string> = {
  "/feed": "FeedPage",
  "/news": "GeneralNewsPage",
  "/news/": "NewsArticlePage",
  "/story/": "StoryPage",
  "/teams": "TeamsPage",
  "/teams/": "TeamPage",
  "/players": "PlayersPage",
  "/players/": "PlayerPage",
  "/compare": "ComparePage",
  "/best-19": "Best19Page",
  "/games": "GamesPage",
  "/games/": "GamePage",
  "/team-lists": "TeamListsPage",
  "/ladder": "LadderPage",
  "/signings": "SigningsPage",
  "/signings/": "SigningPage",
  "/free-agents": "FreeAgentsPage",
  "/injuries": "InjuriesPage",
  "/podcasts": "PodcastsPage",
  "/highlights": "HighlightsPage",
  "/graphs": "GraphsPage",
  "/graphs/": "GraphPage",
};

export function routePreload(): Plugin {
  return {
    name: "fullset-route-preload",
    apply: "build",
    transformIndexHtml: {
      order: "post",
      handler(html, { bundle }) {
        if (!bundle) return html;
        const chunks = Object.values(bundle).filter((c) => c.type === "chunk");
        const byFile = new Map(chunks.map((c) => [c.fileName, c]));
        const entry = chunks.find((c) => c.isEntry);
        const already = new Set<string>();
        const collect = (file: string, into: Set<string>) => {
          if (into.has(file) || already.has(file)) return into;
          into.add(file);
          byFile.get(file)?.imports.forEach((f) => collect(f, into));
          return into;
        };
        if (entry) collect(entry.fileName, new Set()).forEach((f) => already.add(f));
        const map: [string, string[]][] = [];
        for (const [route, page] of Object.entries(ROUTES)) {
          const chunk = chunks.find((c) => c.facadeModuleId?.endsWith(`/pages/${page}.tsx`));
          // Fail the build rather than quietly lose the speed-up.
          if (!chunk) throw new Error(`route preload: no file built for ${page}`);
          map.push([route, [...collect(chunk.fileName, new Set())]]);
        }
        map.sort((a, b) => b[0].length - a[0].length);
        const script = `<script>(function(){var p=location.pathname,m=${JSON.stringify(map)};for(var i=0;i<m.length;i++)if(p.indexOf(m[i][0])===0){m[i][1].forEach(function(f){var l=document.createElement("link");l.rel="modulepreload";l.crossOrigin="";l.href="/"+f;document.head.appendChild(l)});break}})()</script>`;
        return html.replace("</head>", () => `${script}\n</head>`);
      },
    },
  };
}

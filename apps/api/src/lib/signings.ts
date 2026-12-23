import { prisma } from "./prisma";

// A confirmed deal gets a poster at /signings/:id (web SigningPage). Reported
// deals, releases and retirements don't.
export const POSTER_KINDS = ["SIGNED", "RE_SIGNED", "UPGRADED"] as const;

// The poster for a story, if the story is a confirmed deal. A story has a row
// per club and the move links to one of them, so match on the headline too.
export async function signingForStory(event: { id: string; headline: string }) {
  const move = await prisma.transfer.findFirst({
    where: {
      reported: false,
      kind: { in: [...POSTER_KINDS] },
      toTeamId: { not: null },
      event: { OR: [{ id: event.id }, { headline: event.headline }] },
    },
    select: { id: true, player: true, toTeam: { select: { slug: true, shortName: true, name: true, primaryColor: true } } },
  });
  return move;
}

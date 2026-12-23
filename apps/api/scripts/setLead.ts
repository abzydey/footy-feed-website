import { prisma } from "../src/lib/prisma";
import { HOME_LEAD_KEY } from "../src/lib/homeLead";

// The big club-colour poster on Home. Off unless the owner asks for a story
// to lead ("make this the lead"); comes down by itself after a day.
//   npx tsx scripts/setLead.ts "<exact headline>" [hours, default 24] [club slug]
// The club sets the poster's colours: for a move, give the destination club.
// Without one it's the story's first-tagged club.
//   npx tsx scripts/setLead.ts off
async function main() {
  const [headline, hoursArg, club] = process.argv.slice(2);
  if (!headline) throw new Error('Usage: setLead.ts "<exact headline>" [hours] [club slug] | off');

  if (headline === "off") {
    await prisma.appSetting.deleteMany({ where: { key: HOME_LEAD_KEY } });
    console.log("Lead poster is off.");
    return;
  }

  const hours = hoursArg ? Number(hoursArg) : 24;
  if (!(hours > 0)) throw new Error(`Not a number of hours: ${hoursArg}`);
  // The first-published copy: its club is the story's main club.
  const story = await prisma.event.findFirst({
    where: { headline, type: { in: ["GENERAL_NEWS", "TRANSFER"] }, ...(club && { team: { slug: club } }) },
    orderBy: { createdAt: "asc" },
  });
  if (!story) throw new Error(`No published story ${club ? `under ${club} ` : ""}with the headline: ${headline}`);

  const until = new Date(Date.now() + hours * 60 * 60 * 1000).toISOString();
  const value = JSON.stringify({ id: story.id, until });
  await prisma.appSetting.upsert({ where: { key: HOME_LEAD_KEY }, create: { key: HOME_LEAD_KEY, value }, update: { value } });
  console.log(`Leading Home until ${until}: ${story.headline}`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());

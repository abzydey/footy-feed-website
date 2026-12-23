import { prisma } from "./prisma";

// AppSetting holding Home's lead poster: { id, until }. Set by
// scripts/setLead.ts; normally absent.
export const HOME_LEAD_KEY = "home.lead";

export async function getHomeLead(): Promise<{ id: string; until: string } | null> {
  const row = await prisma.appSetting.findUnique({ where: { key: HOME_LEAD_KEY } });
  if (!row) return null;
  try {
    const lead = JSON.parse(row.value) as { id: string; until: string };
    return new Date(lead.until).getTime() > Date.now() ? lead : null;
  } catch {
    return null;
  }
}

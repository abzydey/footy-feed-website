-- Live scores on iPhone Lock Screens: one row per card a fan has up
-- (lib/liveActivities.ts). Rows go at full time.
CREATE TABLE "live_activities" (
    "id" TEXT NOT NULL,
    "gameId" TEXT NOT NULL,
    "fcmToken" TEXT NOT NULL,
    "activityToken" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "live_activities_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "live_activities_activityToken_key" ON "live_activities"("activityToken");
CREATE INDEX "live_activities_gameId_idx" ON "live_activities"("gameId");
ALTER TABLE "live_activities" ADD CONSTRAINT "live_activities_gameId_fkey" FOREIGN KEY ("gameId") REFERENCES "games"("id") ON DELETE CASCADE ON UPDATE CASCADE;

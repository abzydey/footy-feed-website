-- Score alerts: off for everyone until a fan turns them on.
ALTER TABLE "subscribers" ADD COLUMN "score_alerts" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[];

-- One row per alert moment in a game, so it's only ever sent once.
CREATE TABLE "score_alerts_sent" (
    "id" TEXT NOT NULL,
    "game_id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "sent_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "score_alerts_sent_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "score_alerts_sent_game_id_key_key" ON "score_alerts_sent"("game_id", "key");
ALTER TABLE "score_alerts_sent" ADD CONSTRAINT "score_alerts_sent_game_id_fkey" FOREIGN KEY ("game_id") REFERENCES "games"("id") ON DELETE CASCADE ON UPDATE CASCADE;

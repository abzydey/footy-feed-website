-- CreateEnum
CREATE TYPE "SquadList" AS ENUM ('TOP_30', 'DEVELOPMENT');

-- CreateTable
CREATE TABLE "squad_players" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "aliases" TEXT[],
    "position" TEXT,
    "note" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "squad_players_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "squad_seasons" (
    "id" TEXT NOT NULL,
    "playerId" TEXT NOT NULL,
    "season" INTEGER NOT NULL,
    "teamId" TEXT NOT NULL,
    "list" "SquadList",
    "salary" INTEGER,
    "reported" BOOLEAN NOT NULL DEFAULT false,
    "note" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "squad_seasons_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "squad_players_slug_key" ON "squad_players"("slug");
CREATE INDEX "squad_players_name_idx" ON "squad_players"("name");
CREATE UNIQUE INDEX "squad_seasons_playerId_season_key" ON "squad_seasons"("playerId", "season");
CREATE INDEX "squad_seasons_teamId_season_idx" ON "squad_seasons"("teamId", "season");

-- AddForeignKey
ALTER TABLE "squad_seasons" ADD CONSTRAINT "squad_seasons_playerId_fkey" FOREIGN KEY ("playerId") REFERENCES "squad_players"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "squad_seasons" ADD CONSTRAINT "squad_seasons_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "teams"("id") ON DELETE CASCADE ON UPDATE CASCADE;

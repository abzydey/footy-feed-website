ALTER TABLE "squad_players" ADD COLUMN "otherPositions" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[];

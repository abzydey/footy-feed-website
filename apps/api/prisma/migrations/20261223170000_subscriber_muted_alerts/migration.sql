-- Which kinds of alert a fan has switched off (owner, 23 Dec 2026). Empty = all on.
ALTER TABLE "subscribers" ADD COLUMN "muted_alerts" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[];

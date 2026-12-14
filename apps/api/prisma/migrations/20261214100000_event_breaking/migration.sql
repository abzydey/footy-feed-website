-- Breaking news flag for alerts
ALTER TABLE "events" ADD COLUMN "breaking" BOOLEAN NOT NULL DEFAULT false;

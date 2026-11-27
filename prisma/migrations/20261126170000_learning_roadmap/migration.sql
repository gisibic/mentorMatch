-- Phase 10.1: add isolated roadmap tables; existing users/bookings stay untouched.
CREATE TABLE "learning_roadmaps" (
    "id" UUID NOT NULL,
    "mentee_id" UUID NOT NULL,
    "title" VARCHAR(180) NOT NULL,
    "overview" TEXT NOT NULL,
    "duration_weeks" INTEGER NOT NULL,
    "source" VARCHAR(24) NOT NULL,
    "profile_hash" VARCHAR(64) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "learning_roadmaps_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "roadmap_weeks" (
    "id" UUID NOT NULL,
    "roadmap_id" UUID NOT NULL,
    "week_number" INTEGER NOT NULL,
    "title" VARCHAR(160) NOT NULL,
    "objective" VARCHAR(500) NOT NULL,
    "activities" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "completed_at" TIMESTAMP(3),
    "booking_id" UUID,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "roadmap_weeks_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "learning_roadmaps_mentee_id_key" ON "learning_roadmaps"("mentee_id");
CREATE UNIQUE INDEX "roadmap_weeks_booking_id_key" ON "roadmap_weeks"("booking_id");
CREATE UNIQUE INDEX "roadmap_weeks_roadmap_id_week_number_key" ON "roadmap_weeks"("roadmap_id", "week_number");
CREATE INDEX "roadmap_weeks_roadmap_id_week_number_idx" ON "roadmap_weeks"("roadmap_id", "week_number");
ALTER TABLE "learning_roadmaps" ADD CONSTRAINT "learning_roadmaps_mentee_id_fkey" FOREIGN KEY ("mentee_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "roadmap_weeks" ADD CONSTRAINT "roadmap_weeks_roadmap_id_fkey" FOREIGN KEY ("roadmap_id") REFERENCES "learning_roadmaps"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "roadmap_weeks" ADD CONSTRAINT "roadmap_weeks_booking_id_fkey" FOREIGN KEY ("booking_id") REFERENCES "bookings"("id") ON DELETE SET NULL ON UPDATE CASCADE;

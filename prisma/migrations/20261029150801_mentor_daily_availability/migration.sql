-- CreateTable
CREATE TABLE "mentor_date_availabilities" (
    "id" UUID NOT NULL,
    "mentor_id" UUID NOT NULL,
    "date" VARCHAR(10) NOT NULL,
    "start_min" INTEGER NOT NULL,
    "end_min" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "mentor_date_availabilities_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "mentor_intakes" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "englishLevel" VARCHAR(5),
    "englishEvidence" VARCHAR(500),
    "educationLevel" VARCHAR(20),
    "institution" VARCHAR(160),
    "major" VARCHAR(160),
    "degreeNote" VARCHAR(500),
    "skills" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "focusAreas" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "teachingLevels" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "teachingStyles" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "introduction" TEXT NOT NULL,
    "submittedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "mentor_intakes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "mentee_intakes" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "targetLevel" VARCHAR(5) NOT NULL,
    "targetSkills" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "focusAreas" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "learningStyles" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "maxBudgetVnd" INTEGER,
    "detailGoal" TEXT NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "mentee_intakes_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "mentor_date_availabilities_mentor_id_date_idx" ON "mentor_date_availabilities"("mentor_id", "date");

-- CreateIndex
CREATE UNIQUE INDEX "mentor_date_availabilities_mentor_id_date_start_min_key" ON "mentor_date_availabilities"("mentor_id", "date", "start_min");

-- CreateIndex
CREATE UNIQUE INDEX "mentor_intakes_userId_key" ON "mentor_intakes"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "mentee_intakes_userId_key" ON "mentee_intakes"("userId");

-- AddForeignKey
ALTER TABLE "mentor_date_availabilities" ADD CONSTRAINT "mentor_date_availabilities_mentor_id_fkey" FOREIGN KEY ("mentor_id") REFERENCES "mentor_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "mentor_intakes" ADD CONSTRAINT "mentor_intakes_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "mentee_intakes" ADD CONSTRAINT "mentee_intakes_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

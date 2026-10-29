-- CreateEnum
CREATE TYPE "ConnectionRequestStatus" AS ENUM ('PENDING', 'ACCEPTED', 'REJECTED', 'CANCELLED');

-- CreateTable
CREATE TABLE "mentor_pricing" (
    "id" UUID NOT NULL,
    "mentor_id" UUID NOT NULL,
    "duration" INTEGER NOT NULL,
    "amount_vnd" INTEGER NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "mentor_pricing_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "connection_requests" (
    "id" UUID NOT NULL,
    "mentee_id" UUID NOT NULL,
    "mentor_id" UUID NOT NULL,
    "message" VARCHAR(500) NOT NULL,
    "status" "ConnectionRequestStatus" NOT NULL DEFAULT 'PENDING',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "connection_requests_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "mentor_pricing_amount_vnd_idx" ON "mentor_pricing"("amount_vnd");

-- CreateIndex
CREATE UNIQUE INDEX "mentor_pricing_mentor_id_duration_key" ON "mentor_pricing"("mentor_id", "duration");

-- CreateIndex
CREATE INDEX "connection_requests_mentee_id_status_idx" ON "connection_requests"("mentee_id", "status");

-- CreateIndex
CREATE INDEX "connection_requests_mentor_id_status_idx" ON "connection_requests"("mentor_id", "status");

-- AddForeignKey
ALTER TABLE "mentor_pricing" ADD CONSTRAINT "mentor_pricing_mentor_id_fkey" FOREIGN KEY ("mentor_id") REFERENCES "mentor_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "connection_requests" ADD CONSTRAINT "connection_requests_mentee_id_fkey" FOREIGN KEY ("mentee_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "connection_requests" ADD CONSTRAINT "connection_requests_mentor_id_fkey" FOREIGN KEY ("mentor_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

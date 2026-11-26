CREATE TABLE "pending_booking_intents" (
  "id" UUID NOT NULL,
  "connection_request_id" UUID NOT NULL,
  "mentee_id" UUID NOT NULL,
  "mentor_id" UUID NOT NULL,
  "sessions" JSONB NOT NULL,
  "status" VARCHAR(32) NOT NULL DEFAULT 'PENDING',
  "failure_reason" VARCHAR(500),
  "booking_ids" UUID[] NOT NULL DEFAULT ARRAY[]::UUID[],
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "pending_booking_intents_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "pending_booking_intents_connection_request_id_key" ON "pending_booking_intents"("connection_request_id");
CREATE INDEX "pending_booking_intents_mentee_id_mentor_id_idx" ON "pending_booking_intents"("mentee_id", "mentor_id");
ALTER TABLE "pending_booking_intents" ADD CONSTRAINT "pending_booking_intents_connection_request_id_fkey" FOREIGN KEY ("connection_request_id") REFERENCES "connection_requests"("id") ON DELETE CASCADE ON UPDATE CASCADE;

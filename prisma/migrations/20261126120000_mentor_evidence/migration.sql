CREATE TABLE "mentor_evidences" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "file_name" VARCHAR(255) NOT NULL,
    "mime_type" VARCHAR(80) NOT NULL,
    "content" BYTEA NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "mentor_evidences_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "mentor_evidences_user_id_key" ON "mentor_evidences"("user_id");
ALTER TABLE "mentor_evidences" ADD CONSTRAINT "mentor_evidences_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

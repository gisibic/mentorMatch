CREATE TYPE "PaymentTransactionStatus" AS ENUM ('PENDING', 'SUCCESS', 'FAILED', 'REVIEW');
CREATE TABLE "payment_transactions" (
  "id" UUID NOT NULL,
  "order_id" UUID NOT NULL,
  "txn_ref" VARCHAR(40) NOT NULL,
  "amount_vnd" INTEGER NOT NULL,
  "status" "PaymentTransactionStatus" NOT NULL DEFAULT 'PENDING',
  "payment_url" TEXT NOT NULL,
  "gateway_txn_no" VARCHAR(60),
  "response_code" VARCHAR(12),
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "expires_at" TIMESTAMP(3) NOT NULL,
  "completed_at" TIMESTAMP(3),
  CONSTRAINT "payment_transactions_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "payment_transactions_amount_positive" CHECK ("amount_vnd" > 0)
);
CREATE UNIQUE INDEX "payment_transactions_txn_ref_key" ON "payment_transactions"("txn_ref");
CREATE INDEX "payment_transactions_order_id_created_at_idx" ON "payment_transactions"("order_id", "created_at");
ALTER TABLE "payment_transactions" ADD CONSTRAINT "payment_transactions_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "payment_orders"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

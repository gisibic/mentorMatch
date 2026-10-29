-- DropForeignKey
ALTER TABLE "payment_orders" DROP CONSTRAINT "payment_orders_booking_id_fkey";

-- AlterTable
ALTER TABLE "payment_orders" ALTER COLUMN "booking_id" DROP NOT NULL;

-- CreateTable
CREATE TABLE "payment_order_items" (
    "id" UUID NOT NULL,
    "order_id" UUID NOT NULL,
    "booking_id" UUID NOT NULL,

    CONSTRAINT "payment_order_items_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "payment_order_items_booking_id_key" ON "payment_order_items"("booking_id");

-- CreateIndex
CREATE INDEX "payment_order_items_order_id_idx" ON "payment_order_items"("order_id");

-- AddForeignKey
ALTER TABLE "payment_orders" ADD CONSTRAINT "payment_orders_booking_id_fkey" FOREIGN KEY ("booking_id") REFERENCES "bookings"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payment_order_items" ADD CONSTRAINT "payment_order_items_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "payment_orders"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payment_order_items" ADD CONSTRAINT "payment_order_items_booking_id_fkey" FOREIGN KEY ("booking_id") REFERENCES "bookings"("id") ON DELETE CASCADE ON UPDATE CASCADE;

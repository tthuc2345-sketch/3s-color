-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "OrderStatus" ADD VALUE 'PROOFING' BEFORE 'PRINTING';
ALTER TYPE "OrderStatus" ADD VALUE 'FINISHING' BEFORE 'SHIPPING';

-- AlterEnum
ALTER TYPE "PaymentStatus" ADD VALUE 'PARTIAL' BEFORE 'PAID';

-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "Role" ADD VALUE 'SALES' BEFORE 'MANAGER';
ALTER TYPE "Role" ADD VALUE 'DESIGNER' BEFORE 'MANAGER';
ALTER TYPE "Role" ADD VALUE 'PRODUCTION' BEFORE 'MANAGER';
ALTER TYPE "Role" ADD VALUE 'ACCOUNTANT' BEFORE 'MANAGER';

-- AlterTable
ALTER TABLE "Order" ADD COLUMN     "assigneeId" TEXT,
ADD COLUMN     "dueDate" TIMESTAMP(3),
ADD COLUMN     "paidAmount" INTEGER NOT NULL DEFAULT 0;

-- CreateTable
CREATE TABLE "OrderPayment" (
    "id" TEXT NOT NULL,
    "orderId" TEXT NOT NULL,
    "amount" INTEGER NOT NULL,
    "method" "PaymentMethod" NOT NULL,
    "note" TEXT,
    "createdById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "OrderPayment_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "OrderPayment_orderId_idx" ON "OrderPayment"("orderId");

-- CreateIndex
CREATE INDEX "OrderPayment_createdAt_idx" ON "OrderPayment"("createdAt");

-- CreateIndex
CREATE INDEX "Order_status_idx" ON "Order"("status");

-- CreateIndex
CREATE INDEX "Order_dueDate_idx" ON "Order"("dueDate");

-- AddForeignKey
ALTER TABLE "Order" ADD CONSTRAINT "Order_assigneeId_fkey" FOREIGN KEY ("assigneeId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OrderPayment" ADD CONSTRAINT "OrderPayment_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OrderPayment" ADD CONSTRAINT "OrderPayment_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Dữ liệu cũ: đơn đã thanh toán => ghi nhận 1 lần thu đủ tiền
UPDATE "Order" SET "paidAmount" = "total" WHERE "paymentStatus" = 'PAID';
INSERT INTO "OrderPayment" ("id", "orderId", "amount", "method", "note", "createdAt")
SELECT 'pay_' || "id", "id", "total", "paymentMethod", 'Thanh toán (dữ liệu cũ)', "createdAt" FROM "Order" WHERE "paymentStatus" = 'PAID' AND "total" > 0;
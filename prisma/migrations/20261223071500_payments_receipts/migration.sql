-- AlterTable
ALTER TABLE "Gym" ADD COLUMN     "nextReceiptNo" INTEGER NOT NULL DEFAULT 1;

-- AlterTable
ALTER TABLE "Payment" ADD COLUMN     "createdByName" TEXT NOT NULL,
ADD COLUMN     "receiptNo" INTEGER NOT NULL,
ADD COLUMN     "reversalReason" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "Payment_gymId_receiptNo_key" ON "Payment"("gymId", "receiptNo");


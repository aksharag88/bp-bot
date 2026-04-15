/*
  Warnings:

  - A unique constraint covering the columns `[userId,sourceKey,sourceRow]` on the table `BPReading` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[userId,sourceKey,sourceRow]` on the table `DailyLog` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "BPReading" ADD COLUMN     "sourceKey" TEXT,
ADD COLUMN     "sourceRow" INTEGER;

-- AlterTable
ALTER TABLE "DailyLog" ADD COLUMN     "sourceKey" TEXT,
ADD COLUMN     "sourceRow" INTEGER;

-- CreateIndex
CREATE UNIQUE INDEX "BPReading_userId_sourceKey_sourceRow_key" ON "BPReading"("userId", "sourceKey", "sourceRow");

-- CreateIndex
CREATE UNIQUE INDEX "DailyLog_userId_sourceKey_sourceRow_key" ON "DailyLog"("userId", "sourceKey", "sourceRow");

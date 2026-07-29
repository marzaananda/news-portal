-- AlterTable
ALTER TABLE "User" ADD COLUMN     "upgradeRequestStatus" TEXT,
ADD COLUMN     "upgradeRequestedAt" TIMESTAMP(3);

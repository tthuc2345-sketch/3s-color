-- AlterTable
ALTER TABLE "Banner" ADD COLUMN     "badge" TEXT,
ADD COLUMN     "features" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "note" TEXT;

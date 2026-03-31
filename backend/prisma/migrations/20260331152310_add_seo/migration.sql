/*
  Warnings:

  - You are about to drop the `SeoMeta` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "SeoMeta" DROP CONSTRAINT "SeoMeta_articleId_fkey";

-- DropTable
DROP TABLE "SeoMeta";

-- CreateTable
CREATE TABLE "seo_meta" (
    "id" TEXT NOT NULL,
    "articleId" TEXT NOT NULL,
    "metaTitle" TEXT,
    "metaDescription" TEXT,
    "metaKeywords" TEXT,

    CONSTRAINT "seo_meta_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "seo_meta_articleId_key" ON "seo_meta"("articleId");

-- AddForeignKey
ALTER TABLE "seo_meta" ADD CONSTRAINT "seo_meta_articleId_fkey" FOREIGN KEY ("articleId") REFERENCES "Article"("id") ON DELETE CASCADE ON UPDATE CASCADE;

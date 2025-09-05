/*
  Warnings:

  - You are about to drop the column `userId` on the `Favorite` table. All the data in the column will be lost.
  - You are about to drop the column `userId` on the `WatchHistory` table. All the data in the column will be lost.
  - You are about to drop the `_CategoryToMovie` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `_CategoryToSerie` table. If the table is not empty, all the data it contains will be lost.
  - A unique constraint covering the columns `[profileId,movieId,serieId]` on the table `Favorite` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[profileId,movieId,episodeId]` on the table `WatchHistory` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `profileId` to the `Favorite` table without a default value. This is not possible if the table is not empty.
  - Added the required column `profileId` to the `WatchHistory` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "public"."Favorite" DROP CONSTRAINT "Favorite_userId_fkey";

-- DropForeignKey
ALTER TABLE "public"."WatchHistory" DROP CONSTRAINT "WatchHistory_userId_fkey";

-- DropForeignKey
ALTER TABLE "public"."_CategoryToMovie" DROP CONSTRAINT "_CategoryToMovie_A_fkey";

-- DropForeignKey
ALTER TABLE "public"."_CategoryToMovie" DROP CONSTRAINT "_CategoryToMovie_B_fkey";

-- DropForeignKey
ALTER TABLE "public"."_CategoryToSerie" DROP CONSTRAINT "_CategoryToSerie_A_fkey";

-- DropForeignKey
ALTER TABLE "public"."_CategoryToSerie" DROP CONSTRAINT "_CategoryToSerie_B_fkey";

-- DropIndex
DROP INDEX "public"."Favorite_userId_movieId_serieId_key";

-- DropIndex
DROP INDEX "public"."WatchHistory_userId_movieId_episodeId_key";

-- AlterTable
ALTER TABLE "public"."Favorite" DROP COLUMN "userId",
ADD COLUMN     "profileId" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "public"."WatchHistory" DROP COLUMN "userId",
ADD COLUMN     "profileId" TEXT NOT NULL;

-- DropTable
DROP TABLE "public"."_CategoryToMovie";

-- DropTable
DROP TABLE "public"."_CategoryToSerie";

-- CreateTable
CREATE TABLE "public"."CategoryOnMovie" (
    "movieId" TEXT NOT NULL,
    "categoryId" TEXT NOT NULL,

    CONSTRAINT "CategoryOnMovie_pkey" PRIMARY KEY ("categoryId","movieId")
);

-- CreateTable
CREATE TABLE "public"."CategoryOnSerie" (
    "seriesId" TEXT NOT NULL,
    "categoryId" TEXT NOT NULL,

    CONSTRAINT "CategoryOnSerie_pkey" PRIMARY KEY ("categoryId","seriesId")
);

-- CreateIndex
CREATE UNIQUE INDEX "Favorite_profileId_movieId_serieId_key" ON "public"."Favorite"("profileId", "movieId", "serieId");

-- CreateIndex
CREATE UNIQUE INDEX "WatchHistory_profileId_movieId_episodeId_key" ON "public"."WatchHistory"("profileId", "movieId", "episodeId");

-- AddForeignKey
ALTER TABLE "public"."CategoryOnMovie" ADD CONSTRAINT "CategoryOnMovie_movieId_fkey" FOREIGN KEY ("movieId") REFERENCES "public"."Movie"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."CategoryOnMovie" ADD CONSTRAINT "CategoryOnMovie_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "public"."Category"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."CategoryOnSerie" ADD CONSTRAINT "CategoryOnSerie_seriesId_fkey" FOREIGN KEY ("seriesId") REFERENCES "public"."Serie"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."CategoryOnSerie" ADD CONSTRAINT "CategoryOnSerie_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "public"."Category"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."WatchHistory" ADD CONSTRAINT "WatchHistory_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "public"."Profile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Favorite" ADD CONSTRAINT "Favorite_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "public"."Profile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

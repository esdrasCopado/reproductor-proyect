/*
  Warnings:

  - Changed the type of `releaseDate` on the `Serie` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- AlterTable
ALTER TABLE "public"."Serie" DROP COLUMN "releaseDate",
ADD COLUMN     "releaseDate" INTEGER NOT NULL;

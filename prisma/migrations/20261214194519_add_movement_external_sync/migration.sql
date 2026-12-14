/*
  Warnings:

  - A unique constraint covering the columns `[externalId]` on the table `Movement` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterEnum
ALTER TYPE "MovementSource" ADD VALUE 'EXCEL';

-- AlterTable
ALTER TABLE "Movement" ADD COLUMN     "externalId" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "Movement_externalId_key" ON "Movement"("externalId");

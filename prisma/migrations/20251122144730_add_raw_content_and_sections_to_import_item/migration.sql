-- AlterTable
ALTER TABLE "InstructionImportItem" ADD COLUMN "rawContent" TEXT;
ALTER TABLE "InstructionImportItem" ADD COLUMN "sections" JSONB;

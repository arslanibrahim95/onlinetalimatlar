-- CreateTable
CREATE TABLE "InstructionQuestion" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "instructionId" TEXT NOT NULL,
    "text" TEXT NOT NULL,
    "order" INTEGER NOT NULL,
    CONSTRAINT "InstructionQuestion_instructionId_fkey" FOREIGN KEY ("instructionId") REFERENCES "Instruction" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "InstructionOption" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "questionId" TEXT NOT NULL,
    "text" TEXT NOT NULL,
    "isCorrect" BOOLEAN NOT NULL DEFAULT false,
    CONSTRAINT "InstructionOption_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "InstructionQuestion" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "InstructionQuestion_instructionId_order_idx" ON "InstructionQuestion"("instructionId", "order");

-- CreateIndex
CREATE INDEX "InstructionOption_questionId_idx" ON "InstructionOption"("questionId");

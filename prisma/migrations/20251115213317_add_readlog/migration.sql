-- CreateTable
CREATE TABLE "ReadLog" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "instructionId" TEXT NOT NULL,
    "readerName" TEXT NOT NULL,
    "readerPhone" TEXT NOT NULL,
    "readerDepartment" TEXT,
    "readAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "verifiedAt" DATETIME,
    "ipAddress" TEXT,
    "userAgent" TEXT,
    "otpVerified" BOOLEAN NOT NULL DEFAULT false,
    "otpCode" TEXT,
    CONSTRAINT "ReadLog_instructionId_fkey" FOREIGN KEY ("instructionId") REFERENCES "Instruction" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "ReadLog_instructionId_readAt_idx" ON "ReadLog"("instructionId", "readAt");

-- CreateIndex
CREATE INDEX "ReadLog_readerPhone_verifiedAt_idx" ON "ReadLog"("readerPhone", "verifiedAt");

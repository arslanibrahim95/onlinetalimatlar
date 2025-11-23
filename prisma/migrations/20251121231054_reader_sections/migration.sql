-- CreateTable
CREATE TABLE "InstructionSection" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "instructionId" TEXT NOT NULL,
    "order" INTEGER NOT NULL,
    "title" TEXT,
    "content" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "InstructionSection_instructionId_fkey" FOREIGN KEY ("instructionId") REFERENCES "Instruction" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Instruction" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "code" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "rawContent" TEXT NOT NULL DEFAULT '',
    "version" TEXT NOT NULL DEFAULT '1.0',
    "status" TEXT NOT NULL DEFAULT 'DRAFT',
    "sourceFile" TEXT,
    "departments" JSONB NOT NULL DEFAULT [],
    "isMandatory" BOOLEAN NOT NULL DEFAULT false,
    "tenantId" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "publishedAt" DATETIME,
    CONSTRAINT "Instruction_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_Instruction" ("code", "createdAt", "departments", "id", "publishedAt", "rawContent", "sourceFile", "status", "tenantId", "title", "updatedAt", "version") SELECT "code", "createdAt", "departments", "id", "publishedAt", "rawContent", "sourceFile", "status", "tenantId", "title", "updatedAt", "version" FROM "Instruction";
DROP TABLE "Instruction";
ALTER TABLE "new_Instruction" RENAME TO "Instruction";
CREATE UNIQUE INDEX "Instruction_code_key" ON "Instruction"("code");
CREATE TABLE "new_ReadLog" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "instructionId" TEXT NOT NULL,
    "sectionId" TEXT,
    "userId" TEXT,
    "readerName" TEXT NOT NULL,
    "readerPhone" TEXT NOT NULL,
    "readerDepartment" TEXT,
    "readAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "verifiedAt" DATETIME,
    "ipAddress" TEXT,
    "userAgent" TEXT,
    "otpVerified" BOOLEAN NOT NULL DEFAULT false,
    "otpCode" TEXT,
    "completed" BOOLEAN NOT NULL DEFAULT false,
    "duration" INTEGER,
    CONSTRAINT "ReadLog_instructionId_fkey" FOREIGN KEY ("instructionId") REFERENCES "Instruction" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "ReadLog_sectionId_fkey" FOREIGN KEY ("sectionId") REFERENCES "InstructionSection" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_ReadLog" ("id", "instructionId", "ipAddress", "otpCode", "otpVerified", "readAt", "readerDepartment", "readerName", "readerPhone", "userAgent", "verifiedAt") SELECT "id", "instructionId", "ipAddress", "otpCode", "otpVerified", "readAt", "readerDepartment", "readerName", "readerPhone", "userAgent", "verifiedAt" FROM "ReadLog";
DROP TABLE "ReadLog";
ALTER TABLE "new_ReadLog" RENAME TO "ReadLog";
CREATE INDEX "ReadLog_instructionId_readAt_idx" ON "ReadLog"("instructionId", "readAt");
CREATE INDEX "ReadLog_readerPhone_verifiedAt_idx" ON "ReadLog"("readerPhone", "verifiedAt");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

-- CreateIndex
CREATE INDEX "InstructionSection_instructionId_order_idx" ON "InstructionSection"("instructionId", "order");


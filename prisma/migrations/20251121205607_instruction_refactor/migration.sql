-- DropTable
PRAGMA foreign_keys=off;
DROP TABLE "InstructionDepartment";
PRAGMA foreign_keys=on;

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Instruction" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "code" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "rawContent" TEXT NOT NULL DEFAULT '',
    "sections" JSONB NOT NULL DEFAULT [],
    "version" TEXT NOT NULL DEFAULT '1.0',
    "status" TEXT NOT NULL DEFAULT 'DRAFT',
    "sourceFile" TEXT,
    "departments" JSONB NOT NULL DEFAULT [],
    "tenantId" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "publishedAt" DATETIME,
    CONSTRAINT "Instruction_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_Instruction" ("code", "createdAt", "id", "tenantId", "title", "updatedAt") SELECT "code", "createdAt", "id", "tenantId", "title", "updatedAt" FROM "Instruction";
DROP TABLE "Instruction";
ALTER TABLE "new_Instruction" RENAME TO "Instruction";
CREATE UNIQUE INDEX "Instruction_code_key" ON "Instruction"("code");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;


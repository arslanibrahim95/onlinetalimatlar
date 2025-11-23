-- Create a temporary table with the new enum values
CREATE TABLE "User_new" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "role" TEXT NOT NULL CHECK ("role" IN ('ADMIN', 'SUPERVISOR', 'EDITOR', 'WORKER')) DEFAULT 'ADMIN',
    "themePreference" TEXT NOT NULL DEFAULT 'system',
    "tenantId" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "User_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- Copy data from the old table to the new table, mapping 'VIEWER' to 'WORKER'
INSERT INTO "User_new" ("id", "email", "password", "name", "role", "themePreference", "tenantId", "createdAt", "updatedAt")
SELECT "id", "email", "password", "name",
    CASE
        WHEN "role" = 'VIEWER' THEN 'WORKER'
        ELSE "role"
    END,
    "themePreference", "tenantId", "createdAt", "updatedAt"
FROM "User";

-- Drop the old table
DROP TABLE "User";

-- Rename the new table to the original name
ALTER TABLE "User_new" RENAME TO "User";

-- Create the unique index on the email column
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");
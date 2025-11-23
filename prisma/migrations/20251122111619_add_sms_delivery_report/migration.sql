-- CreateTable
CREATE TABLE "SmsDeliveryReport" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "reportCode" TEXT,
    "statusCode" TEXT,
    "description" TEXT NOT NULL,
    "recipientCount" INTEGER,
    "cost" REAL,
    "rawPayload" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

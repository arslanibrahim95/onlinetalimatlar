/*
  Warnings:

  - The primary key for the `SmsDeliveryReport` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `cost` on the `SmsDeliveryReport` table. All the data in the column will be lost.
  - You are about to drop the column `description` on the `SmsDeliveryReport` table. All the data in the column will be lost.
  - You are about to drop the column `recipientCount` on the `SmsDeliveryReport` table. All the data in the column will be lost.
  - You are about to drop the column `reportCode` on the `SmsDeliveryReport` table. All the data in the column will be lost.
  - You are about to drop the column `statusCode` on the `SmsDeliveryReport` table. All the data in the column will be lost.
  - You are about to alter the column `id` on the `SmsDeliveryReport` table. The data in that column could be lost. The data in that column will be cast from `String` to `Int`.
  - Added the required column `phone` to the `SmsDeliveryReport` table without a default value. This is not possible if the table is not empty.
  - Added the required column `result` to the `SmsDeliveryReport` table without a default value. This is not possible if the table is not empty.
  - Added the required column `resultDate` to the `SmsDeliveryReport` table without a default value. This is not possible if the table is not empty.
  - Added the required column `resultText` to the `SmsDeliveryReport` table without a default value. This is not possible if the table is not empty.
  - Added the required column `systemId` to the `SmsDeliveryReport` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "ReadLog" ADD COLUMN "smsCode" TEXT;
ALTER TABLE "ReadLog" ADD COLUMN "smsStatus" TEXT;
ALTER TABLE "ReadLog" ADD COLUMN "smsStatusUpdated" DATETIME;

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_SmsDeliveryReport" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "systemId" TEXT NOT NULL,
    "result" INTEGER NOT NULL,
    "resultText" TEXT NOT NULL,
    "resultDate" DATETIME NOT NULL,
    "phone" TEXT NOT NULL,
    "rawPayload" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
INSERT INTO "new_SmsDeliveryReport" ("createdAt", "id", "rawPayload") SELECT "createdAt", "id", "rawPayload" FROM "SmsDeliveryReport";
DROP TABLE "SmsDeliveryReport";
ALTER TABLE "new_SmsDeliveryReport" RENAME TO "SmsDeliveryReport";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

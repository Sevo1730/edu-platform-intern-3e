-- 1. Add columns as nullable FIRST
ALTER TABLE "rooms"
ADD COLUMN "startDate" TIMESTAMP,
ADD COLUMN "endDate" TIMESTAMP;

-- 2. Fill existing rows
UPDATE "rooms"
SET "startDate" = NOW(),
    "endDate" = NOW();

-- 3. Make them required
ALTER TABLE "rooms"
ALTER COLUMN "startDate" SET NOT NULL,
ALTER COLUMN "endDate" SET NOT NULL;
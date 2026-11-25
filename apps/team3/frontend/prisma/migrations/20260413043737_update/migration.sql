-- DropForeignKey
ALTER TABLE "recordings" DROP CONSTRAINT "recordings_booking_id_fkey";

-- AlterTable
ALTER TABLE "recordings" ADD COLUMN     "user" TEXT,
ALTER COLUMN "booking_id" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "recordings" ADD CONSTRAINT "recordings_booking_id_fkey" FOREIGN KEY ("booking_id") REFERENCES "bookings"("id") ON DELETE SET NULL ON UPDATE CASCADE;

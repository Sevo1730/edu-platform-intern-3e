-- Add department/job title field for auth onboarding
ALTER TABLE "User"
ADD COLUMN "department" TEXT;

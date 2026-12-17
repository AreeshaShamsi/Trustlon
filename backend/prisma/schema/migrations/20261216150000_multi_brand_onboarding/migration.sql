CREATE TYPE "BrandOnboardingStatus" AS ENUM ('DRAFT', 'SUBMITTED', 'APPROVED', 'REJECTED');

ALTER TYPE "VendorDocumentType" ADD VALUE 'TRADEMARK_CERTIFICATE';

DROP INDEX IF EXISTS "vendors_gstin_key";

ALTER TABLE "vendors"
  ADD COLUMN "category" VARCHAR(80),
  ADD COLUMN "onboarding_status" "BrandOnboardingStatus" NOT NULL DEFAULT 'DRAFT',
  ADD COLUMN "onboarding_step" INTEGER NOT NULL DEFAULT 1,
  ADD COLUMN "onboarding_rejection_reason" VARCHAR(500);

ALTER TABLE "vendor_kyc"
  ADD COLUMN "trademark_information" VARCHAR(500);

CREATE UNIQUE INDEX "vendors_display_name_key" ON "vendors"("display_name");
CREATE INDEX "vendors_owner_id_onboarding_status_idx" ON "vendors"("owner_id", "onboarding_status");
CREATE INDEX "vendors_onboarding_status_onboarding_submitted_at_idx" ON "vendors"("onboarding_status", "onboarding_submitted_at");

CREATE TABLE "brand_onboarding_history" (
  "id" UUID NOT NULL,
  "vendor_id" UUID NOT NULL,
  "status" "BrandOnboardingStatus" NOT NULL,
  "step" INTEGER NOT NULL,
  "remarks" VARCHAR(500),
  "changed_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "changed_by_id" UUID,
  CONSTRAINT "brand_onboarding_history_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "brand_onboarding_history_vendor_id_changed_at_idx" ON "brand_onboarding_history"("vendor_id", "changed_at");
CREATE INDEX "brand_onboarding_history_status_changed_at_idx" ON "brand_onboarding_history"("status", "changed_at");
ALTER TABLE "brand_onboarding_history" ADD CONSTRAINT "brand_onboarding_history_vendor_id_fkey" FOREIGN KEY ("vendor_id") REFERENCES "vendors"("id") ON DELETE CASCADE ON UPDATE CASCADE;

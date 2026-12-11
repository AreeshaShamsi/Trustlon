CREATE TYPE "VendorLegalEntityType" AS ENUM ('PRIVATE_LIMITED', 'PUBLIC_LIMITED', 'LLP', 'PARTNERSHIP_FIRM', 'PROPRIETORSHIP', 'HUF', 'AOP', 'BOI', 'TRUST');
CREATE TYPE "VendorBrandStatus" AS ENUM ('BRAND_OWNER', 'LICENSED_SELLER');
CREATE TYPE "VendorAddressType" AS ENUM ('REGISTERED');

ALTER TABLE "vendors"
  ADD COLUMN "legal_entity_type" "VendorLegalEntityType",
  ADD COLUMN "brand_status" "VendorBrandStatus",
  ADD COLUMN "brand_owner_name" VARCHAR(120),
  ADD COLUMN "onboarding_submitted_at" TIMESTAMP(3),
  ADD COLUMN "onboarding_completed_at" TIMESTAMP(3);

CREATE UNIQUE INDEX "vendors_gstin_key" ON "vendors"("gstin");

CREATE TABLE "vendor_addresses" (
  "id" UUID NOT NULL,
  "vendor_id" UUID NOT NULL,
  "address_type" "VendorAddressType" NOT NULL,
  "address_line" VARCHAR(240) NOT NULL,
  "city" VARCHAR(80) NOT NULL,
  "state" VARCHAR(60) NOT NULL,
  "pincode" CHAR(6) NOT NULL,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "vendor_addresses_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "vendor_addresses_vendor_id_address_type_key" ON "vendor_addresses"("vendor_id", "address_type");
CREATE INDEX "vendor_addresses_state_pincode_idx" ON "vendor_addresses"("state", "pincode");
ALTER TABLE "vendor_addresses" ADD CONSTRAINT "vendor_addresses_vendor_id_fkey" FOREIGN KEY ("vendor_id") REFERENCES "vendors"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE "seller_verifications" (
  "id" UUID NOT NULL,
  "target" VARCHAR(254) NOT NULL,
  "purpose" "OtpPurpose" NOT NULL,
  "token_hash" VARCHAR(64) NOT NULL,
  "expires_at" TIMESTAMP(3) NOT NULL,
  "consumed_at" TIMESTAMP(3),
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "seller_verifications_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "seller_verifications_token_hash_key" ON "seller_verifications"("token_hash");
CREATE INDEX "seller_verifications_target_purpose_expires_at_idx" ON "seller_verifications"("target", "purpose", "expires_at");

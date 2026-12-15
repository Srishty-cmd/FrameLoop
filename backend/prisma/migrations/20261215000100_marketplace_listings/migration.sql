CREATE TYPE "eyewear_category" AS ENUM (
  'RX_SPECTACLES', 'RX_SUNGLASSES', 'SUNGLASSES', 'OPTICAL_FRAME', 'FASHION'
);
CREATE TYPE "condition_grade" AS ENUM ('A', 'B', 'C', 'D');
CREATE TYPE "listing_mode" AS ENUM ('SALE', 'EXCHANGE', 'DONATION');
CREATE TYPE "listing_status" AS ENUM (
  'DRAFT', 'PENDING_REVIEW', 'PUBLISHED', 'RESERVED', 'CLOSED', 'REJECTED', 'REMOVED'
);

CREATE TABLE "listings" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "seller_id" UUID NOT NULL,
  "category" "eyewear_category" NOT NULL,
  "modes" "listing_mode"[] NOT NULL DEFAULT ARRAY[]::"listing_mode"[],
  "status" "listing_status" NOT NULL DEFAULT 'DRAFT',
  "title" TEXT NOT NULL,
  "description" TEXT NOT NULL,
  "brand" TEXT NOT NULL,
  "model" TEXT,
  "frame_shape" TEXT,
  "frame_size" TEXT,
  "lens_type" TEXT,
  "condition" "condition_grade" NOT NULL,
  "price_paise" INTEGER,
  "image_path" TEXT,
  "published_at" TIMESTAMPTZ(6),
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMPTZ(6) NOT NULL,
  CONSTRAINT "listings_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "listings_seller_id_fkey" FOREIGN KEY ("seller_id") REFERENCES "profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "listings_title_length" CHECK (char_length("title") BETWEEN 1 AND 120),
  CONSTRAINT "listings_description_length" CHECK (char_length("description") BETWEEN 1 AND 2000),
  CONSTRAINT "listings_brand_length" CHECK (char_length("brand") BETWEEN 1 AND 80),
  CONSTRAINT "listings_modes_not_empty" CHECK (cardinality("modes") >= 1),
  CONSTRAINT "listings_donation_exclusive" CHECK (
    NOT ("modes" @> ARRAY['DONATION']::"listing_mode"[]) OR cardinality("modes") = 1
  ),
  CONSTRAINT "listings_price_valid" CHECK (
    ("modes" @> ARRAY['DONATION']::"listing_mode"[] AND "price_paise" IS NULL)
    OR
    (NOT ("modes" @> ARRAY['DONATION']::"listing_mode"[]) AND "price_paise" IS NOT NULL AND "price_paise" >= 0)
  )
);

CREATE INDEX "listings_status_published_at_idx" ON "listings"("status", "published_at" DESC);
CREATE INDEX "listings_category_status_idx" ON "listings"("category", "status");
CREATE INDEX "listings_seller_id_idx" ON "listings"("seller_id");
CREATE INDEX "listings_price_paise_idx" ON "listings"("price_paise");

ALTER TABLE "listings" ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
    REVOKE ALL ON TABLE "listings" FROM anon;
  END IF;
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
    REVOKE ALL ON TABLE "listings" FROM authenticated;
  END IF;
END $$;

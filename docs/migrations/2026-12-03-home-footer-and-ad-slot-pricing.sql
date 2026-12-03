-- EAH — Homepage footer advertising placement + secure duration pricing.
-- Status: REVIEWED IN GIT ONLY — DO NOT APPLY TO THE connected EAH database.
-- Apply only after an isolated non-production Supabase database is available and pgTAP passes.

BEGIN;

-- Add the third requested homepage placement without modifying existing slots/prices.
ALTER TABLE public.ad_slots
  DROP CONSTRAINT IF EXISTS ad_slots_slot_type_check;

ALTER TABLE public.ad_slots
  ADD CONSTRAINT ad_slots_slot_type_check
  CHECK (
    slot_type = ANY (
      ARRAY[
        'home_banner'::text,
        'home_feed'::text,
        'home_footer'::text,
        'category_banner'::text,
        'trend_pin'::text,
        'sidebar'::text,
        'search_top'::text
      ]
    )
  );

INSERT INTO public.ad_slots (
  code,
  name_ar,
  description,
  slot_type,
  max_concurrent,
  base_price_egp,
  is_active,
  display_order
)
VALUES (
  'home_footer',
  'إعلان قبل الفوتر',
  'مساحة إعلانية مستقلة قبل فوتر الصفحة الرئيسية. السعر يحدده الأدمن بعد مراجعة السوق.',
  'home_footer',
  2,
  0,
  true,
  5
)
ON CONFLICT (code) DO NOTHING;

COMMENT ON COLUMN public.ad_slots.base_price_egp IS
  'Manually reviewed weekly base price in EGP. A value of 0 means not configured; it is not a free placement.';

-- The pricing table is intentionally server-managed. Active price rows are public;
-- inserts/updates/deletes are performed only by an authorized server action.
UPDATE public.ad_slot_pricing
SET is_active = true
WHERE is_active IS NULL;

ALTER TABLE public.ad_slot_pricing
  ALTER COLUMN slot_id SET NOT NULL,
  ALTER COLUMN is_active SET NOT NULL;

ALTER TABLE public.ad_slot_pricing
  ADD COLUMN IF NOT EXISTS reviewed_at timestamptz,
  ADD COLUMN IF NOT EXISTS reviewed_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS review_note text;

UPDATE public.ad_slot_pricing
SET reviewed_at = now()
WHERE reviewed_at IS NULL;

ALTER TABLE public.ad_slot_pricing
  ALTER COLUMN reviewed_at SET DEFAULT now(),
  ALTER COLUMN reviewed_at SET NOT NULL;

ALTER TABLE public.ad_slot_pricing
  DROP CONSTRAINT IF EXISTS ad_slot_pricing_duration_days_check,
  DROP CONSTRAINT IF EXISTS ad_slot_pricing_price_egp_check;

ALTER TABLE public.ad_slot_pricing
  ADD CONSTRAINT ad_slot_pricing_duration_days_check
    CHECK (duration_days BETWEEN 1 AND 365),
  ADD CONSTRAINT ad_slot_pricing_price_egp_check
    CHECK (price_egp > 0),
  ADD CONSTRAINT ad_slot_pricing_slot_duration_key
    UNIQUE (slot_id, duration_days);

ALTER TABLE public.ad_slot_pricing ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.ad_slot_pricing FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.ad_slot_pricing TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.ad_slot_pricing TO service_role;

DROP POLICY IF EXISTS ad_slot_pricing_public_read ON public.ad_slot_pricing;
CREATE POLICY ad_slot_pricing_public_read
  ON public.ad_slot_pricing
  FOR SELECT
  TO anon, authenticated
  USING (is_active = true);

COMMENT ON TABLE public.ad_slot_pricing IS
  'Publicly readable active ad slot rates by duration; all writes are restricted to authorized server-side service actions. Rates are manually reviewed and carry reviewer/time/note metadata.';

COMMIT;

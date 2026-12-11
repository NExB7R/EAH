BEGIN;

-- Support parent-row delete checks and the application's user/admin lookups.
-- Keep this migration additive: do not remove or rewrite existing indexes.
CREATE INDEX IF NOT EXISTS idx_business_subscriptions_approved_by
  ON public.business_subscriptions (approved_by);

CREATE INDEX IF NOT EXISTS idx_standing_events_admin_id
  ON public.standing_events (admin_id);

CREATE INDEX IF NOT EXISTS idx_standing_events_user_id
  ON public.standing_events (user_id);

COMMIT;

-- DISABLED BY OWNER POLICY (2026-12-19): DO NOT EXECUTE.
-- Synthetic Auth accounts, QA activities, fixture batches and seeded records are prohibited.
-- This registry is retained for historical audit only and must not be installed while the owner restriction is active.
-- EAH QA fixture registry.
-- Install only on a dedicated non-production Supabase QA project after its private backup is verified.
-- The primary EAH project is categorically forbidden as a QA target; no same-project exception exists.

BEGIN;

CREATE TABLE IF NOT EXISTS public.eah_qa_fixture_batches (
  id uuid PRIMARY KEY,
  batch_code text NOT NULL UNIQUE CHECK (batch_code ~ '^[a-f0-9]{8}$'),
  status text NOT NULL DEFAULT 'seeding'
    CHECK (status IN ('seeding', 'ready', 'cleaning', 'cleanup_failed', 'cleaned')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  cleaned_at timestamptz,
  summary jsonb NOT NULL DEFAULT '{}'::jsonb
);

CREATE TABLE IF NOT EXISTS public.eah_qa_fixture_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  batch_id uuid NOT NULL REFERENCES public.eah_qa_fixture_batches(id) ON DELETE CASCADE,
  sequence_no integer NOT NULL CHECK (sequence_no > 0),
  fixture_key text NOT NULL,
  table_name text NOT NULL CHECK (table_name IN (
    'auth.users',
    'profiles',
    'user_roles',
    'businesses',
    'business_branches',
    'business_locations',
    'business_contact_methods',
    'business_media',
    'business_subscriptions',
    'merchant_order_settings',
    'offers',
    'business_menu_items',
    'order_requests',
    'business_reviews',
    'business_comments',
    'comment_likes',
    'comment_thread_follows',
    'favorites',
    'business_follows',
    'notifications',
    'audit_logs',
    'points_log',
    'referrals',
    'customer_order_stats',
    'user_preferences',
    'business_activities',
    'page_view_events',
    'business_insights',
    'business_change_requests',
    'moderation_queue',
    'area_requests',
    'reports',
    'merchant_applications',
    'verification_requests',
    'customer_locations',
    'chats',
    'ads',
    'announcements',
    'order_reactions',
    'promo_posts',
    'business_features',
    'storage_object',
    'order_counters'
  )),
  record_key jsonb NOT NULL CHECK (jsonb_typeof(record_key) = 'object'),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (batch_id, sequence_no)
);

CREATE INDEX IF NOT EXISTS eah_qa_fixture_records_batch_order_idx
  ON public.eah_qa_fixture_records (batch_id, sequence_no DESC);

ALTER TABLE public.eah_qa_fixture_batches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.eah_qa_fixture_records ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.eah_qa_fixture_batches FROM PUBLIC, anon, authenticated;
REVOKE ALL ON public.eah_qa_fixture_records FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.eah_qa_fixture_batches TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.eah_qa_fixture_records TO service_role;

COMMIT;

-- Read-only verification on the dedicated non-production QA project only:
-- SELECT tablename, rowsecurity FROM pg_tables
-- WHERE schemaname = 'public' AND tablename LIKE 'eah_qa_fixture_%'
-- ORDER BY tablename;

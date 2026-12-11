-- Restrict merchant order settings to their owner/admin and server-only operations.
BEGIN;

DROP POLICY IF EXISTS mos_select_authenticated
  ON public.merchant_order_settings;

ALTER POLICY mos_select_own
  ON public.merchant_order_settings
  TO authenticated;

ALTER POLICY mos_update_own
  ON public.merchant_order_settings
  TO authenticated;

ALTER POLICY mos_insert_admin
  ON public.merchant_order_settings
  TO authenticated;

REVOKE ALL PRIVILEGES
  ON TABLE public.merchant_order_settings
  FROM PUBLIC, anon, authenticated, service_role;

GRANT SELECT
  ON TABLE public.merchant_order_settings
  TO authenticated;

GRANT UPDATE (offline_mode, offline_until, delivery_eta_minutes, updated_at)
  ON TABLE public.merchant_order_settings
  TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE
  ON TABLE public.merchant_order_settings
  TO service_role;

COMMIT;

-- These helpers exist solely for the business_media AFTER trigger.
-- Trigger execution does not require browser RPC exposure.
BEGIN;
REVOKE ALL PRIVILEGES
  ON FUNCTION private.refresh_business_media_image_column(uuid, text)
  FROM PUBLIC, anon, authenticated;
REVOKE ALL PRIVILEGES
  ON FUNCTION private.sync_business_media_image_columns()
  FROM PUBLIC, anon, authenticated;
COMMIT;

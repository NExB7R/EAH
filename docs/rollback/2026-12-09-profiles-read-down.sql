-- EAH-004 rollback — يعيد profiles_authenticated_read (السياسة القديمة المفتوحة)
-- ⚠️ تحذير: هذا يعيد الثغرة الأمنية. استخدمه فقط للتشخيص الطارئ.
-- الاستخدام: Supabase SQL Editor → Run

BEGIN;

DROP POLICY IF EXISTS profiles_self_read ON public.profiles;

CREATE POLICY profiles_authenticated_read
  ON public.profiles
  FOR SELECT
  TO authenticated
  USING (true);

COMMIT;

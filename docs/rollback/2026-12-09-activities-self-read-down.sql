-- EAH-008 rollback — يعيد activities_select_public
BEGIN;
DROP POLICY IF EXISTS activities_select_self ON public.business_activities;
CREATE POLICY activities_select_public ON public.business_activities
FOR SELECT USING (true);
COMMIT;

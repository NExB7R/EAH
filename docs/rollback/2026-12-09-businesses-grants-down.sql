-- EAH-007 rollback — يستعيد table-level SELECT (يعيد التسريب)
BEGIN;
GRANT SELECT ON public.businesses TO authenticated;
GRANT SELECT ON public.businesses TO anon;
COMMIT;

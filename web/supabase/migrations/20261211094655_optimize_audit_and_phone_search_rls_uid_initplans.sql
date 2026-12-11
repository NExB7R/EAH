-- Evaluate caller identity once per statement in audit and phone-search RLS policies.
BEGIN;

ALTER POLICY "audit: admins read all"
  ON public.audit_events
  USING (
    EXISTS (
      SELECT 1
      FROM public.user_roles
      WHERE user_roles.user_id = (SELECT auth.uid())
        AND user_roles.role = 'super_admin'::public.app_role
    )
  );

ALTER POLICY "audit: user reads own"
  ON public.audit_events
  USING (user_id = (SELECT auth.uid()));

ALTER POLICY "phone_search_log: admins read all"
  ON public.phone_search_log
  USING (
    EXISTS (
      SELECT 1
      FROM public.user_roles
      WHERE user_roles.user_id = (SELECT auth.uid())
        AND user_roles.role = 'super_admin'::public.app_role
    )
  );

ALTER POLICY "phone_search_log: user reads own"
  ON public.phone_search_log
  USING (searcher_id = (SELECT auth.uid()));

COMMIT;

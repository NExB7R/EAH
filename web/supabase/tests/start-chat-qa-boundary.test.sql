-- LEGACY — DO NOT EXECUTE: this test attempts or creates application-row data, even inside a rollback transaction.
-- LEGACY FIXTURE-WRITING TEST: excluded from the automatic read-only RLS suite.
-- It inserts a synthetic published business to test start_chat behavior inside a rollback transaction.
-- Use security-boundary-catalog.test.sql for function-definition/ACL checks; runtime behavior remains unverified.
-- Behavioural regression: SECURITY DEFINER chat creation must reject a published QA fixture.
-- Run only against a dedicated non-production QA database; never target the primary EAH project.
BEGIN;
SELECT plan(2);

DO $$
DECLARE
  v_business_id uuid := gen_random_uuid();
BEGIN
  INSERT INTO public.businesses (id, name, slug, business_type, source, is_published)
  VALUES (
    v_business_id,
    'EAH start-chat QA sentinel',
    'qa-test-start-chat-' || replace(v_business_id::text, '-', ''),
    'misc',
    'admin',
    true
  );

  PERFORM set_config('test.eah_start_chat_qa_business_id', v_business_id::text, true);
END
$$;

SET LOCAL ROLE authenticated;
SET LOCAL request.jwt.claims = '{"sub":"00000000-0000-0000-0000-000000000111","role":"authenticated"}';

SELECT is(
  public.start_chat(current_setting('test.eah_start_chat_qa_business_id')::uuid, 'QA sentinel message')->>'reason',
  'business_not_found',
  'authenticated visitors cannot open chats to a published QA fixture by guessing its ID'
);

RESET ROLE;

SELECT is(
  (SELECT count(*)::integer
   FROM public.chats
   WHERE business_id = current_setting('test.eah_start_chat_qa_business_id')::uuid),
  0,
  'the rejected QA chat request creates no chat record'
);

SELECT * FROM finish();
ROLLBACK;

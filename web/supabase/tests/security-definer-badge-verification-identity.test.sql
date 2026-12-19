-- DEFERRED — DO NOT EXECUTE: invokes SECURITY DEFINER RPCs with sentinel identities; review every function body and side effect before any execution.
-- Regression coverage for target-identity checks in badge and verification SECURITY DEFINER RPCs.
-- All calls use sentinel UUIDs and the enclosing transaction is rolled back.
BEGIN;
SELECT plan(24);

SELECT is(has_function_privilege('authenticated','public.check_reviewer_badges(uuid)','EXECUTE'), true, 'reviewer badge check remains available to a signed-in user');
SELECT is(has_function_privilege('authenticated','public.check_social_badges(uuid)','EXECUTE'), true, 'social badge check remains available to a signed-in user');
SELECT is(has_function_privilege('authenticated','public.check_streak_badges(uuid)','EXECUTE'), true, 'streak badge check remains available to a signed-in user');
SELECT is(has_function_privilege('authenticated','public.check_verification_eligibility(uuid)','EXECUTE'), true, 'verification eligibility remains available to a signed-in user');

-- An authenticated JWT without a subject is rejected; no NULL fall-through.
SET LOCAL ROLE authenticated;
SET LOCAL request.jwt.claims = '{"role":"authenticated"}';
SELECT throws_ok($$SELECT public.check_reviewer_badges('00000000-0000-0000-0000-000000000222'::uuid)$$, '42501', 'Authentication required', 'reviewer badge RPC rejects missing auth.uid');
SELECT throws_ok($$SELECT public.check_social_badges('00000000-0000-0000-0000-000000000222'::uuid)$$, '42501', 'Authentication required', 'social badge RPC rejects missing auth.uid');
SELECT throws_ok($$SELECT public.check_streak_badges('00000000-0000-0000-0000-000000000222'::uuid)$$, '42501', 'Authentication required', 'streak badge RPC rejects missing auth.uid');
SELECT throws_ok($$SELECT public.check_verification_eligibility('00000000-0000-0000-0000-000000000222'::uuid)$$, '42501', 'Authentication required', 'verification eligibility rejects missing auth.uid');
RESET ROLE;

-- A regular authenticated account cannot inspect or award badges for another account.
SET LOCAL ROLE authenticated;
SET LOCAL request.jwt.claims = '{"sub":"00000000-0000-0000-0000-000000000111","role":"authenticated"}';
SELECT throws_ok($$SELECT public.check_reviewer_badges('00000000-0000-0000-0000-000000000222'::uuid)$$, '42501', 'Forbidden', 'reviewer badge RPC rejects cross-account target');
SELECT throws_ok($$SELECT public.check_social_badges('00000000-0000-0000-0000-000000000222'::uuid)$$, '42501', 'Forbidden', 'social badge RPC rejects cross-account target');
SELECT throws_ok($$SELECT public.check_streak_badges('00000000-0000-0000-0000-000000000222'::uuid)$$, '42501', 'Forbidden', 'streak badge RPC rejects cross-account target');
SELECT throws_ok($$SELECT public.check_verification_eligibility('00000000-0000-0000-0000-000000000222'::uuid)$$, '42501', 'verification_eligibility_forbidden', 'verification eligibility rejects cross-account target');

-- Self-target remains valid; UUIDs are absent so no badge or profile data is modified.
SELECT lives_ok($$SELECT public.check_reviewer_badges('00000000-0000-0000-0000-000000000111'::uuid)$$, 'reviewer badge RPC accepts the caller self target');
SELECT lives_ok($$SELECT public.check_social_badges('00000000-0000-0000-0000-000000000111'::uuid)$$, 'social badge RPC accepts the caller self target');
SELECT lives_ok($$SELECT public.check_streak_badges('00000000-0000-0000-0000-000000000111'::uuid)$$, 'streak badge RPC accepts the caller self target');
SELECT lives_ok($$SELECT public.check_verification_eligibility('00000000-0000-0000-0000-000000000111'::uuid)$$, 'verification eligibility accepts the caller self target');
RESET ROLE;

-- The real super-admin can inspect another account through the intended admin path.
SELECT set_config('request.jwt.claims', jsonb_build_object(
  'sub',(SELECT user_id::text FROM public.user_roles WHERE role::text='super_admin' LIMIT 1),
  'role','authenticated'
)::text,true);
SET LOCAL ROLE authenticated;
SELECT lives_ok($$SELECT public.check_reviewer_badges('00000000-0000-0000-0000-000000000222'::uuid)$$, 'super-admin may review another account badge state');
SELECT lives_ok($$SELECT public.check_social_badges('00000000-0000-0000-0000-000000000222'::uuid)$$, 'super-admin may review another account social badge state');
SELECT lives_ok($$SELECT public.check_streak_badges('00000000-0000-0000-0000-000000000222'::uuid)$$, 'super-admin may review another account streak badge state');
SELECT lives_ok($$SELECT public.check_verification_eligibility('00000000-0000-0000-0000-000000000222'::uuid)$$, 'super-admin may inspect another account verification eligibility');
RESET ROLE;

-- Trusted service workflows retain explicit cross-account access.
SET LOCAL ROLE service_role;
SET LOCAL request.jwt.claims = '{"role":"service_role"}';
SELECT lives_ok($$SELECT public.check_reviewer_badges('00000000-0000-0000-0000-000000000222'::uuid)$$, 'service_role retains reviewer badge maintenance');
SELECT lives_ok($$SELECT public.check_social_badges('00000000-0000-0000-0000-000000000222'::uuid)$$, 'service_role retains social badge maintenance');
SELECT lives_ok($$SELECT public.check_streak_badges('00000000-0000-0000-0000-000000000222'::uuid)$$, 'service_role retains streak badge maintenance');
SELECT lives_ok($$SELECT public.check_verification_eligibility('00000000-0000-0000-0000-000000000222'::uuid)$$, 'service_role retains verification eligibility inspection');
RESET ROLE;

SELECT * FROM finish();
ROLLBACK;

-- get_my_referral_summary writes a lazily generated referral code when needed.
-- A STABLE function cannot perform this UPDATE; keep the SQL volatility contract
-- aligned with the function body while preserving its current authorization logic.
BEGIN;

ALTER FUNCTION public.get_my_referral_summary() VOLATILE;

COMMIT;

-- Bound the authenticated merchant report RPC to the same maximum window as analytics.
-- Apply only after the full migration baseline is reconciled on dedicated QA.
CREATE OR REPLACE FUNCTION public.merchant_business_report(
  p_business_id uuid,
  p_days integer DEFAULT 7
)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'public', 'private', 'pg_temp'
AS $function$
DECLARE
  v_user uuid := auth.uid();
  v_allowed boolean;
  v_result jsonb;
  v_days integer := greatest(1, least(coalesce(p_days, 7), 365));
BEGIN
  v_allowed :=
    private.is_admin(v_user)
    OR EXISTS (
      SELECT 1
      FROM public.businesses AS b
      WHERE b.id = p_business_id
        AND b.owner_profile_id = v_user
    );

  IF NOT v_allowed THEN
    RAISE EXCEPTION 'business_report_forbidden';
  END IF;

  SELECT jsonb_build_object(
    'business', (
      SELECT to_jsonb(b)
      FROM public.businesses AS b
      WHERE b.id = p_business_id
    ),
    'period_days', v_days,
    'views', (
      SELECT count(*)
      FROM public.page_view_events AS e
      WHERE e.business_id = p_business_id
        AND e.occurred_at >= now() - make_interval(days => v_days)
    ),
    'unique_visitors', (
      SELECT count(DISTINCT e.visitor_id)
      FROM public.page_view_events AS e
      WHERE e.business_id = p_business_id
        AND e.occurred_at >= now() - make_interval(days => v_days)
    ),
    'live_now', (
      SELECT count(DISTINCT l.visitor_id)
      FROM public.live_page_sessions AS l
      WHERE l.business_id = p_business_id
        AND l.last_seen_at >= now() - interval '2 minutes'
    ),
    'daily', coalesce((
      SELECT jsonb_agg(x ORDER BY x.day_key)
      FROM (
        SELECT
          date_trunc('day', e.occurred_at)::date AS day_key,
          count(*) AS views,
          count(DISTINCT e.visitor_id) AS unique_visitors
        FROM public.page_view_events AS e
        WHERE e.business_id = p_business_id
          AND e.occurred_at >= current_date - (v_days - 1)
        GROUP BY 1
      ) AS x
    ), '[]'::jsonb),
    'referrers', coalesce((
      SELECT jsonb_agg(x ORDER BY x.views DESC)
      FROM (
        SELECT
          coalesce(nullif(e.referrer, ''), 'direct') AS referrer,
          count(*) AS views
        FROM public.page_view_events AS e
        WHERE e.business_id = p_business_id
          AND e.occurred_at >= now() - make_interval(days => v_days)
        GROUP BY 1
        LIMIT 10
      ) AS x
    ), '[]'::jsonb),
    'devices', coalesce((
      SELECT jsonb_agg(x ORDER BY x.views DESC)
      FROM (
        SELECT
          coalesce(e.device_type, 'unknown') AS device,
          count(*) AS views
        FROM public.page_view_events AS e
        WHERE e.business_id = p_business_id
          AND e.occurred_at >= now() - make_interval(days => v_days)
        GROUP BY 1
      ) AS x
    ), '[]'::jsonb),
    'ads', coalesce((
      SELECT jsonb_build_object(
        'impressions', count(*) FILTER (WHERE e.event_type = 'impression'),
        'clicks', count(*) FILTER (WHERE e.event_type = 'click'),
        'ctr', coalesce(
          round(
            100.0 * count(*) FILTER (WHERE e.event_type = 'click')
            / nullif(count(*) FILTER (WHERE e.event_type = 'impression'), 0),
            2
          ),
          0
        )
      )
      FROM public.ad_events AS e
      JOIN public.ad_campaigns AS c ON c.id = e.campaign_id
      WHERE c.business_id = p_business_id
        AND e.occurred_at >= now() - make_interval(days => v_days)
    ), '{}'::jsonb)
  )
  INTO v_result;

  RETURN v_result;
END;
$function$;

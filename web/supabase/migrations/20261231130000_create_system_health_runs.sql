-- Durable, data-minimized history for administrator health-check runs.
-- This table is append-only for the application service role. Browser roles
-- receive no table privileges and there are deliberately no RLS policies.

BEGIN;

CREATE TABLE public.system_health_runs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  source text NOT NULL CHECK (source IN ('manual', 'scheduled', 'assistant')),
  status text NOT NULL CHECK (status IN ('ok', 'warning', 'error')),
  started_at timestamptz NOT NULL,
  completed_at timestamptz NOT NULL,
  duration_ms integer NOT NULL CHECK (duration_ms >= 0 AND duration_ms <= 600000),
  code_revision text NULL CHECK (code_revision IS NULL OR code_revision ~ '^[0-9a-f]{7,40}
  total_checks integer NOT NULL CHECK (total_checks >= 0 AND total_checks <= 50),
  ok_count integer NOT NULL CHECK (ok_count >= 0),
  warning_count integer NOT NULL CHECK (warning_count >= 0),
  error_count integer NOT NULL CHECK (error_count >= 0),
  check_results jsonb NOT NULL DEFAULT '[]'::jsonb
    CHECK (jsonb_typeof(check_results) = 'array')
    CHECK (jsonb_array_length(check_results) <= 50),
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT system_health_runs_time_order
    CHECK (completed_at >= started_at),
  CONSTRAINT system_health_runs_count_total
    CHECK (total_checks = ok_count + warning_count + error_count),
  CONSTRAINT system_health_runs_status_summary
    CHECK (
      (error_count > 0 AND status = 'error')
      OR (error_count = 0 AND warning_count > 0 AND status = 'warning')
      OR (error_count = 0 AND warning_count = 0 AND status = 'ok')
    )
);

CREATE INDEX system_health_runs_completed_at_idx
  ON public.system_health_runs (completed_at DESC);

ALTER TABLE public.system_health_runs
  ENABLE ROW LEVEL SECURITY;

REVOKE ALL PRIVILEGES
  ON TABLE public.system_health_runs
  FROM PUBLIC, anon, authenticated, service_role;

GRANT SELECT, INSERT
  ON TABLE public.system_health_runs
  TO service_role;

COMMENT ON TABLE public.system_health_runs IS
  'Append-only, data-minimized administrator health-check history. Stores check IDs and statuses only; never stores raw details, PII or credentials.';

COMMIT;
),
  total_checks integer NOT NULL CHECK (total_checks >= 0 AND total_checks <= 50),
  ok_count integer NOT NULL CHECK (ok_count >= 0),
  warning_count integer NOT NULL CHECK (warning_count >= 0),
  error_count integer NOT NULL CHECK (error_count >= 0),
  check_results jsonb NOT NULL DEFAULT '[]'::jsonb
    CHECK (jsonb_typeof(check_results) = 'array')
    CHECK (jsonb_array_length(check_results) <= 50),
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT system_health_runs_time_order
    CHECK (completed_at >= started_at),
  CONSTRAINT system_health_runs_count_total
    CHECK (total_checks = ok_count + warning_count + error_count),
  CONSTRAINT system_health_runs_status_summary
    CHECK (
      (error_count > 0 AND status = 'error')
      OR (error_count = 0 AND warning_count > 0 AND status = 'warning')
      OR (error_count = 0 AND warning_count = 0 AND status = 'ok')
    )
);

CREATE INDEX system_health_runs_completed_at_idx
  ON public.system_health_runs (completed_at DESC);

ALTER TABLE public.system_health_runs
  ENABLE ROW LEVEL SECURITY;

REVOKE ALL PRIVILEGES
  ON TABLE public.system_health_runs
  FROM PUBLIC, anon, authenticated, service_role;

GRANT SELECT, INSERT
  ON TABLE public.system_health_runs
  TO service_role;

COMMENT ON TABLE public.system_health_runs IS
  'Append-only, data-minimized administrator health-check history. Stores check IDs and statuses only; never stores raw details, PII or credentials.';

COMMIT;

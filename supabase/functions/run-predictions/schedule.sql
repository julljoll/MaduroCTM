-- =========================================================================
-- Cron Job en Supabase para ejecutar la Edge Function cada 15 minutos
-- =========================================================================

-- Asegurar extensión pg_cron y pg_net
CREATE EXTENSION IF NOT EXISTS pg_cron;
CREATE EXTENSION IF NOT EXISTS pg_net;

-- Programar ejecución cada 15 minutos
SELECT cron.schedule(
  'ejecutar-predicciones-quibor-15m',
  '*/15 * * * *',
  $$
  SELECT net.http_post(
    url := 'https://<PROJECT_REF>.supabase.co/functions/v1/run-predictions',
    headers := '{"Content-Type": "application/json", "Authorization": "Bearer <SERVICE_ROLE_KEY>"}'::jsonb,
    body := '{}'::jsonb
  ) AS request_id;
  $$
);

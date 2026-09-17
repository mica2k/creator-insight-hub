ALTER TABLE public.social_connections
  ADD COLUMN IF NOT EXISTS client_id uuid REFERENCES public.clients(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS last_synced_at timestamptz;

CREATE UNIQUE INDEX IF NOT EXISTS content_items_client_platform_external_idx
  ON public.content_items (client_id, platform, external_id)
  WHERE external_id IS NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS metric_snapshots_client_platform_date_idx
  ON public.metric_snapshots (client_id, platform, snapshot_date);
CREATE TABLE public.guests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id uuid NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
  name text NOT NULL,
  role_title text,
  company text,
  email text,
  avatar_url text,
  linkedin_url text,
  status text NOT NULL DEFAULT 'contacted',
  scheduled_at timestamp with time zone,
  notes text,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.guests TO authenticated;
GRANT ALL ON public.guests TO service_role;
ALTER TABLE public.guests ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage guests" ON public.guests FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Clients view own guests" ON public.guests FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.user_clients uc WHERE uc.client_id = guests.client_id AND uc.user_id = auth.uid()));
CREATE TRIGGER trg_guests_updated BEFORE UPDATE ON public.guests
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TABLE public.episodes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id uuid NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
  guest_id uuid REFERENCES public.guests(id) ON DELETE SET NULL,
  source text NOT NULL DEFAULT 'manual',
  external_id text,
  season integer,
  episode_number integer,
  title text NOT NULL,
  description text,
  audio_url text,
  page_url text,
  image_url text,
  duration_sec integer,
  status text NOT NULL DEFAULT 'editing',
  published_at timestamp with time zone,
  listens bigint NOT NULL DEFAULT 0,
  tags text[] NOT NULL DEFAULT '{}'::text[],
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.episodes TO authenticated;
GRANT ALL ON public.episodes TO service_role;
ALTER TABLE public.episodes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage episodes" ON public.episodes FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Clients view own episodes" ON public.episodes FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.user_clients uc WHERE uc.client_id = episodes.client_id AND uc.user_id = auth.uid()));
CREATE TRIGGER trg_episodes_updated BEFORE UPDATE ON public.episodes
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE UNIQUE INDEX episodes_client_source_external_idx ON public.episodes (client_id, source, external_id) WHERE external_id IS NOT NULL;

CREATE TABLE public.clips (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id uuid NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
  episode_id uuid REFERENCES public.episodes(id) ON DELETE SET NULL,
  title text NOT NULL,
  platform text NOT NULL DEFAULT 'youtube',
  url text,
  thumbnail_url text,
  status text NOT NULL DEFAULT 'draft',
  published_at timestamp with time zone,
  views bigint NOT NULL DEFAULT 0,
  likes bigint NOT NULL DEFAULT 0,
  comments bigint NOT NULL DEFAULT 0,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.clips TO authenticated;
GRANT ALL ON public.clips TO service_role;
ALTER TABLE public.clips ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage clips" ON public.clips FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Clients view own clips" ON public.clips FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.user_clients uc WHERE uc.client_id = clips.client_id AND uc.user_id = auth.uid()));
CREATE TRIGGER trg_clips_updated BEFORE UPDATE ON public.clips
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TABLE public.episode_metrics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id uuid NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
  episode_id uuid REFERENCES public.episodes(id) ON DELETE CASCADE,
  platform text NOT NULL DEFAULT 'all',
  metric_date date NOT NULL,
  listens bigint NOT NULL DEFAULT 0,
  unique_listeners bigint NOT NULL DEFAULT 0,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.episode_metrics TO authenticated;
GRANT ALL ON public.episode_metrics TO service_role;
ALTER TABLE public.episode_metrics ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage episode metrics" ON public.episode_metrics FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Clients view own episode metrics" ON public.episode_metrics FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.user_clients uc WHERE uc.client_id = episode_metrics.client_id AND uc.user_id = auth.uid()));
CREATE TRIGGER trg_episode_metrics_updated BEFORE UPDATE ON public.episode_metrics
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE UNIQUE INDEX episode_metrics_unique_idx ON public.episode_metrics (client_id, episode_id, platform, metric_date);
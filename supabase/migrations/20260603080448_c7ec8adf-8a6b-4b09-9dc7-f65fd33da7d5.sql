-- course_sessions
CREATE TABLE public.course_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL,
  starts_at timestamptz NOT NULL,
  duration_minutes integer NOT NULL DEFAULT 60,
  meet_url text,
  location_note text,
  capacity integer,
  is_published boolean NOT NULL DEFAULT false,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_course_sessions_product ON public.course_sessions(product_id);
CREATE INDEX idx_course_sessions_starts_at ON public.course_sessions(starts_at);

GRANT SELECT ON public.course_sessions TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.course_sessions TO authenticated;
GRANT ALL ON public.course_sessions TO service_role;

ALTER TABLE public.course_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public reads published sessions of visible products"
ON public.course_sessions FOR SELECT
USING (
  (is_published = true AND EXISTS (
    SELECT 1 FROM products p
    WHERE p.id = course_sessions.product_id AND p.is_visible = true
  ))
  OR has_role(auth.uid(), 'admin'::app_role)
);

CREATE POLICY "Admins insert sessions" ON public.course_sessions
FOR INSERT TO authenticated WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins update sessions" ON public.course_sessions
FOR UPDATE TO authenticated USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins delete sessions" ON public.course_sessions
FOR DELETE TO authenticated USING (has_role(auth.uid(), 'admin'::app_role));

CREATE TRIGGER trg_course_sessions_updated_at
BEFORE UPDATE ON public.course_sessions
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- course_registrations
CREATE TABLE public.course_registrations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid NOT NULL REFERENCES public.course_sessions(id) ON DELETE CASCADE,
  name text NOT NULL,
  email text NOT NULL,
  phone text,
  user_id uuid,
  status text NOT NULL DEFAULT 'confirmed',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_course_registrations_session ON public.course_registrations(session_id);
CREATE INDEX idx_course_registrations_email ON public.course_registrations(lower(email));

GRANT SELECT, INSERT ON public.course_registrations TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.course_registrations TO authenticated;
GRANT ALL ON public.course_registrations TO service_role;

ALTER TABLE public.course_registrations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can register"
ON public.course_registrations FOR INSERT
TO anon, authenticated
WITH CHECK (
  length(trim(name)) BETWEEN 1 AND 200
  AND length(trim(email)) BETWEEN 3 AND 320
  AND email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'
  AND (phone IS NULL OR length(phone) <= 40)
  AND status = 'confirmed'
);

CREATE POLICY "Admins view registrations" ON public.course_registrations
FOR SELECT TO authenticated USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Users view own registrations" ON public.course_registrations
FOR SELECT TO authenticated
USING (user_id = auth.uid());

CREATE POLICY "Admins update registrations" ON public.course_registrations
FOR UPDATE TO authenticated USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins delete registrations" ON public.course_registrations
FOR DELETE TO authenticated USING (has_role(auth.uid(), 'admin'::app_role));

-- Restrict meet_url exposure: only admins can read the base table directly.
-- Public listing happens through a view that omits meet_url.
DROP POLICY IF EXISTS "Public reads published sessions of visible products" ON public.course_sessions;

CREATE POLICY "Admins read sessions"
ON public.course_sessions FOR SELECT
TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role));

-- Public view exposes safe columns only (no meet_url).
CREATE OR REPLACE VIEW public.course_sessions_public
WITH (security_invoker = true) AS
SELECT
  s.id,
  s.product_id,
  s.starts_at,
  s.duration_minutes,
  s.location_note,
  s.capacity,
  s.is_published,
  s.sort_order,
  s.created_at,
  s.updated_at
FROM public.course_sessions s
JOIN public.products p ON p.id = s.product_id
WHERE s.is_published = true AND p.is_visible = true;

GRANT SELECT ON public.course_sessions_public TO anon, authenticated;

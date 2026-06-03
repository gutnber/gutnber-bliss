DROP POLICY "Anyone can register" ON public.course_registrations;

CREATE POLICY "Anyone can register"
ON public.course_registrations
FOR INSERT
WITH CHECK (
  length(TRIM(BOTH FROM name)) >= 1 AND length(TRIM(BOTH FROM name)) <= 200
  AND length(TRIM(BOTH FROM email)) >= 3 AND length(TRIM(BOTH FROM email)) <= 320
  AND email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'
  AND (phone IS NULL OR length(phone) <= 40)
  AND status = 'confirmed'
  AND EXISTS (
    SELECT 1 FROM public.course_sessions
    WHERE id = session_id AND is_published = true
  )
);

CREATE POLICY "Public can read published sessions"
ON public.course_sessions
FOR SELECT
USING (is_published = true);

GRANT SELECT ON public.course_sessions TO anon, authenticated;
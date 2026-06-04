
-- Allow signed-in users to insert their own registration
CREATE POLICY "Users can register themselves"
  ON public.course_registrations
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

-- Allow signed-in users to read published sessions of visible courses
-- (admin client still works; this is a fallback when service_role isn't loaded)
CREATE POLICY "Authenticated reads published sessions"
  ON public.course_sessions
  FOR SELECT
  TO authenticated
  USING (
    is_published = true
    AND EXISTS (
      SELECT 1 FROM public.products p
      WHERE p.id = course_sessions.product_id
        AND p.is_visible = true
    )
  );

-- Public can read published sessions for visible courses
CREATE POLICY "Public reads published sessions of visible courses"
  ON public.course_sessions
  FOR SELECT
  TO anon, authenticated
  USING (
    is_published = true
    AND EXISTS (
      SELECT 1 FROM public.products p
      WHERE p.id = course_sessions.product_id
        AND p.is_visible = true
    )
  );
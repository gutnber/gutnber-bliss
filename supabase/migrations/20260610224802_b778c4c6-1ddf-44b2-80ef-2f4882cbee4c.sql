
-- 1) course_interests: bind email column to the authenticated user's verified email.
DROP POLICY IF EXISTS "Users manage their own interests" ON public.course_interests;

CREATE POLICY "Users insert their own interests"
ON public.course_interests FOR INSERT
TO authenticated
WITH CHECK (
  auth.uid() = user_id
  AND lower(email) = lower((SELECT u.email FROM auth.users u WHERE u.id = auth.uid()))
);

CREATE POLICY "Users update their own interests"
ON public.course_interests FOR UPDATE
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (
  auth.uid() = user_id
  AND lower(email) = lower((SELECT u.email FROM auth.users u WHERE u.id = auth.uid()))
);

CREATE POLICY "Users view their own interests"
ON public.course_interests FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Users delete their own interests"
ON public.course_interests FOR DELETE
TO authenticated
USING (auth.uid() = user_id);

-- 2) course_registrations: restrict direct INSERTs to published sessions.
DROP POLICY IF EXISTS "Users can register themselves" ON public.course_registrations;

CREATE POLICY "Users can register themselves"
ON public.course_registrations FOR INSERT
TO authenticated
WITH CHECK (
  user_id = auth.uid()
  AND EXISTS (
    SELECT 1 FROM public.course_sessions s
    WHERE s.id = session_id
      AND s.is_published = true
  )
);

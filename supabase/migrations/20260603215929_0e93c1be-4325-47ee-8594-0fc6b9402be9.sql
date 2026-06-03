
-- 1. Ensure course_sessions_public view runs with caller's RLS, not owner's
ALTER VIEW public.course_sessions_public SET (security_invoker = true);

-- 2. Tighten leads anonymous insert policy to prevent CRM field tampering
DROP POLICY IF EXISTS "Anyone can submit a lead" ON public.leads;

CREATE POLICY "Anyone can submit a lead"
ON public.leads
FOR INSERT
TO anon, authenticated
WITH CHECK (
  length(TRIM(BOTH FROM name)) BETWEEN 1 AND 200
  AND length(TRIM(BOTH FROM email)) BETWEEN 3 AND 320
  AND email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'
  AND length(TRIM(BOTH FROM message)) BETWEEN 1 AND 5000
  AND status = 'new'
  AND stage = 'new'
  AND assigned_to IS NULL
  AND tags = '{}'::text[]
  AND source = 'contact_form'
  AND next_action_at IS NULL
);

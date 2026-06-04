
CREATE TABLE public.course_interests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (product_id, user_id)
);

GRANT SELECT, INSERT, DELETE ON public.course_interests TO authenticated;
GRANT ALL ON public.course_interests TO service_role;

ALTER TABLE public.course_interests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage their own interests"
ON public.course_interests
FOR ALL
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can view all interests"
ON public.course_interests
FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete any interest"
ON public.course_interests
FOR DELETE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

CREATE INDEX idx_course_interests_user ON public.course_interests(user_id);
CREATE INDEX idx_course_interests_product ON public.course_interests(product_id);

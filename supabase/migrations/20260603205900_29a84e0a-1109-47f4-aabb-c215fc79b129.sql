-- 1. Move content_url to separate admin-only table
CREATE TABLE public.product_content (
  product_id uuid PRIMARY KEY REFERENCES public.products(id) ON DELETE CASCADE,
  content_url text,
  updated_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO public.product_content (product_id, content_url)
SELECT id, content_url FROM public.products WHERE content_url IS NOT NULL;

ALTER TABLE public.products DROP COLUMN content_url;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.product_content TO authenticated;
GRANT ALL ON public.product_content TO service_role;

ALTER TABLE public.product_content ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins manage product content" ON public.product_content
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE TRIGGER product_content_updated_at
  BEFORE UPDATE ON public.product_content
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 2. Remove public SELECT on course_sessions (meet_url leak). Public view course_sessions_public is used by the UI.
DROP POLICY IF EXISTS "Public can read published sessions" ON public.course_sessions;

-- 3. Drop the unused public INSERT policy on course_registrations (all writes go via supabaseAdmin server fn).
DROP POLICY IF EXISTS "Anyone can register" ON public.course_registrations;

-- 4. Lock down customers writes: only admin/service_role may INSERT/UPDATE/DELETE. App writes via supabaseAdmin.
CREATE POLICY "Admins manage customers"
  ON public.customers
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- 5. Lock down subscriptions writes: admin-only via Supabase client (server fns use supabaseAdmin which bypasses RLS).
CREATE POLICY "Admins manage subscriptions"
  ON public.subscriptions
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));
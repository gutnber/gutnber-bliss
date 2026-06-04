CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_name text;
BEGIN
  v_name := COALESCE(
    NEW.raw_user_meta_data->>'display_name',
    NEW.raw_user_meta_data->>'full_name',
    NEW.raw_user_meta_data->>'name',
    split_part(NEW.email, '@', 1)
  );

  INSERT INTO public.profiles (user_id, display_name)
  VALUES (NEW.id, v_name);

  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'user');

  IF lower(NEW.email) = 'ayuda@gutnber.com' THEN
    INSERT INTO public.user_roles (user_id, role)
    VALUES (NEW.id, 'admin')
    ON CONFLICT (user_id, role) DO NOTHING;
  END IF;

  -- Link any guest checkout customer rows to this new user
  UPDATE public.customers
  SET user_id = NEW.id
  WHERE lower(email) = lower(NEW.email) AND user_id IS NULL;

  -- Track every new signup as a lead so admins see new accounts in /admin/leads
  -- Skip if a lead with the same email already exists (e.g. from contact form)
  INSERT INTO public.leads (name, email, source, status, stage, message)
  SELECT
    v_name,
    lower(NEW.email),
    'signup',
    'new',
    'new',
    'Nueva cuenta creada en el sitio'
  WHERE NOT EXISTS (
    SELECT 1 FROM public.leads WHERE lower(email) = lower(NEW.email)
  );

  RETURN NEW;
END;
$function$;

-- Ensure the auth trigger exists (idempotent)
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
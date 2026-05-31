UPDATE auth.users SET email_confirmed_at = now() WHERE email = 'ayuda@gutnber.com' AND email_confirmed_at IS NULL;

INSERT INTO public.user_roles (user_id, role)
SELECT id, 'admin'::public.app_role FROM auth.users WHERE email = 'ayuda@gutnber.com'
ON CONFLICT (user_id, role) DO NOTHING;

INSERT INTO public.profiles (user_id, display_name)
SELECT id, 'Henry Gutierrez' FROM auth.users WHERE email = 'ayuda@gutnber.com'
  AND NOT EXISTS (SELECT 1 FROM public.profiles WHERE user_id = auth.users.id);
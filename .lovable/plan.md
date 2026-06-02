# Checkout sin cuenta (guest checkout)

Permitir que cualquier visitante pague directamente con solo su correo. Tras el pago, se crea automáticamente la cuenta en Supabase y se le envía un correo para definir contraseña.

## Cambios

### 1. `src/lib/billing.functions.ts` — nueva función pública
- Agregar `createGuestCheckoutSession` SIN `requireSupabaseAuth`.
- Input (Zod): `{ variantId: uuid, email: email }`.
- Lógica:
  - Buscar `customers` por email. Si existe → reutiliza `stripe_customer_id`.
  - Si no existe → crea Stripe customer + fila en `customers` (con `user_id = null`).
  - Construye `line_items` con `stripe_price_id` o `price_data` (igual que `createCheckoutSession`).
  - `metadata`: `{ variant_id, product_id, guest_email }` (sin `supabase_user_id`).
  - Devuelve `{ url }`.

### 2. `src/routes/precios.tsx` — quitar requisito de login
- Si hay `user` → usar `createCheckoutSession` (igual que hoy).
- Si NO hay `user` → abrir un `Dialog` pidiendo solo el correo, llamar `createGuestCheckoutSession`, redirigir a Stripe.

### 3. `src/routes/servicios.tsx` — botón "Comprar" directo (opcional, mismo patrón)
- El botón "Ver planes y comprar" sigue llevando a `/precios` (sin cambios).

### 4. `src/routes/api/public/stripe-webhook.ts` — auto-provisión de cuenta
- En `checkout.session.completed`:
  - Si `session.metadata.guest_email` existe y `customers.user_id IS NULL` para ese email:
    - Llamar `supabaseAdmin.auth.admin.inviteUserByEmail(email)` → envía correo para definir contraseña.
    - Cuando el usuario complete el registro, el trigger `handle_new_user` ya creará su `profile` y rol.
  - Vincular `customers.user_id` al nuevo `auth.users.id` cuando exista.
- Mantener el `upsert` actual de customers.

### 5. Migración SQL — vincular customers existentes al crearse cuenta
Actualizar `handle_new_user()` para añadir:
```sql
UPDATE public.customers
SET user_id = NEW.id
WHERE email = NEW.email AND user_id IS NULL;
```
Así, si el usuario invitado define su contraseña después del pago, su `customers` y `subscriptions` quedan ligados automáticamente.

### 6. `src/routes/cuenta.tsx` — mensaje para visitantes
- En `?status=success` sin sesión, mostrar: "Pago confirmado. Te enviamos un correo a **{email}** para activar tu cuenta y ver tus servicios."

## Detalles técnicos
- No se requieren secretos nuevos (Stripe + Supabase admin ya configurados).
- `inviteUserByEmail` envía el correo con el template estándar de Supabase Auth.
- No se rompe el flujo de usuarios autenticados.

## Pregunta
¿Quieres que el correo de activación use el template estándar de Supabase, o prefieres uno personalizado con Resend (más trabajo, mejor branding)?

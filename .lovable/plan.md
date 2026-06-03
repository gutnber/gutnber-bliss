## Problema

En `/cursos`, el botón "Acceder" de cada curso es un `<Link to="/contacto">`. No llama a Stripe — por eso al hacer clic no pasa nada relacionado al pago.

`/precios` sí tiene el flujo correcto (server fn `createCheckoutSession` / `createGuestCheckoutSession`, modal de invitado, redirección a Stripe). Hay que replicarlo en cursos.

## Cambios

Editar **solo** `src/routes/cursos.tsx`:

1. Reusar la misma lógica de checkout que `precios.tsx`:
   - `useServerFn(createCheckoutSession)` y `useServerFn(createGuestCheckoutSession)`
   - Estados: `loadingId`, `guestProduct`, `guestEmail`, `checkoutUrl`, `redirecting`
   - Funciones `goToStripe`, `handleBuy`, `submitGuestCheckout`
   - Mismo `<Dialog>` para invitados (correo + "Ir a pagar" + estado "Redirigiendo a Stripe…")

2. Reemplazar el botón actual según el tipo de variante del curso:
   - Variante con `price_mxn > 0` y `billing_period` de pago (`monthly`, `annual`, `one_time`, etc.) → botón "Comprar curso" que dispara `handleBuy(curso)`
   - Variante `free` → mantener `<Link to="/contacto">` o "Acceder gratis" (sin Stripe)
   - Variante `quote` → `<Link to="/contacto">Cotizar</Link>`

3. No tocar la consulta de productos ni el diseño visual de la tarjeta.

## Resultado

Al hacer clic en un curso de pago, si el usuario está autenticado se abre Stripe Checkout; si no, aparece el modal pidiendo el correo y luego redirige a Stripe — exactamente como en `/precios`.

## Notas técnicas

- El backend ya soporta cursos: `createCheckoutSession` / `createGuestCheckoutSession` reciben un `variantId` cualquiera (no distingue `plan` vs `course`). No requiere cambios en server functions ni en la base de datos.
- Cada curso debe tener al menos una `product_variants` con `stripe_price_id` configurado en el panel admin para que el cobro funcione.

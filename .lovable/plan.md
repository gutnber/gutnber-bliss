## Diagnóstico

Confirmado en logs/código:

1. **Bug crítico — auto-enroll no lleva a /cuenta.** En `src/routes/cursos.tsx` (líneas 128-131), después de OAuth de Google el `useEffect` ejecuta `enrollFlow(target)` (que hace `navigate({ to: "/cuenta" })`) pero en `.finally()` se sobrescribe con `navigate({ to: "/cursos", search: {}, replace: true })`. Resultado: el usuario vuelve a `/cursos` con los mismos botones de "Registrarme / Avísame". Esto es exactamente lo que el usuario reporta.

2. **Paid-course + login pierde la intención de compra.** En `handleBuy`, si el usuario no está logueado, lo mandamos a `/login?redirect=/cursos`. Al volver no se reanuda el checkout — el usuario se queda mirando los botones otra vez. Igual que cursos, debería usar `?enroll=<id>&buy=1` o similar para reanudar.

3. **`/cuenta` después de checkout.** El return URL del Stripe checkout va a `/cuenta?status=success`. Si el webhook todavía no terminó, no aparece la suscripción y solo se ve el toast. Falta refetch periódico (poll corto) tras `status=success`.

4. **Botones inconsistentes para curso de pago con próxima sesión.** Hoy si un curso es de pago y hay `nextSession`, se muestra "Registrarme" (gratis vía `enrollFlow`), saltándose el cobro. Debe ir a checkout siempre que sea `isPaid`.

5. **Roles/UI:** la navbar enseña "Mi cuenta" correctamente — eso confirma que el OAuth sí completa. El problema es 100% el redirect post-OAuth.

## Cambios

### `src/routes/cursos.tsx`
- Reescribir el efecto de auto-enroll: limpiar el search param **antes** de llamar a `enrollFlow`, y dejar que `enrollFlow` haga la navegación a `/cuenta`. Quitar el `.finally(navigate(/cursos))`.
- Soportar también `?buy=1` (o reusar `enroll` para flujo de pago): si el curso es `isPaid`, en lugar de `register/interest` lanzar `startCheckout(variantId, productId)`.
- En `handleBuy` sin sesión: redirigir a `signInWithOAuth` con `redirectTo=/cursos?enroll=<id>&buy=1` (igual patrón que `enrollFlow`), no a `/login`.
- Para curso de pago + `nextSession`: el botón debe llamar a `handleBuy` (checkout), no a `enrollFlow`.
- Mostrar toast de "Procesando tu registro…" mientras se ejecuta el auto-enroll para que el usuario vea feedback.

### `src/routes/login.tsx`
- Aceptar `redirect` que contenga query string completa (ya lo hace), pero verificar que al volver desde Google OAuth el `redirectTo` propague correctamente — actualmente `handleGoogle` ya lo hace, no cambia.

### `src/routes/cuenta.tsx`
- Cuando `status=success` y el usuario está logueado: hacer `refetchInterval: 3000` en `useQuery(["my-subscriptions"])` durante 30s o hasta que aparezca al menos una sub `active/trialing`, y luego parar el polling. Mismo para `["my-course-registrations"]` por si la compra creó un registro automático.
- Invalidar `["my-course-interests"]` después de un `register` exitoso (cuando un usuario que tenía interés acaba comprando/registrándose, su interés debe cancelarse o quedar marcado — añadir `cancelInterest` automático en `registerForSession` server fn cuando coincide product/user).

### `src/lib/sessions.functions.ts`
- En `registerForSession`: si el caller está autenticado (opcional middleware), borrar `course_interests` para ese `(product_id, user_id)` tras un registro exitoso.

## Detalles técnicos

```text
Flujo cursos (curso gratis / sin fecha):
[Click "Registrarme"] 
  → si !user: OAuth Google con redirectTo=/cursos?enroll=<id>
  → al volver: efecto detecta enroll → limpia param → ejecuta enrollFlow → navigate(/cuenta)

Flujo cursos (curso de pago):
[Click "Comprar curso"]
  → si !user: OAuth Google con redirectTo=/cursos?enroll=<id>&buy=1
  → al volver: efecto detecta enroll+buy → startCheckout(variantId) → Stripe → /cuenta?status=success

/cuenta?status=success:
  poll subs cada 3s hasta ver active/trialing o 30s
```

No se modifican: Stripe webhook, tabla `subscriptions`, panel admin, `leads`, `contact`, `chat`.
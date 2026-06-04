## Diagnóstico

Después de mirar la base de datos y el código:

1. **No hay sesiones de curso publicadas** en `course_sessions` (la tabla está vacía). Por eso ambos cursos muestran "Avísame cuando haya fecha" en lugar de "Registrarme gratis". El curso "Comprame un cafe" muestra "Comprar curso" (es de pago).
2. **`course_interests` y `course_registrations` están vacíos** — al hacer login con Google volviste a `/cursos`, pero el auto‑enroll falla en silencio (los errores en `enrollFlow` solo se muestran con `toast.error`, y si la query de cursos no terminó de cargar cuando regresas, el efecto ya se "consumió" sin disparar nada útil).
3. **El admin panel no muestra usuarios nuevos** — simplemente no existe esa vista. Solo hay Contactos (leads), Productos, Secciones, Bloques y Suscripciones.
4. **No hay correo cuando alguien se registra** — ni a ti como admin (registro de curso, interés, suscripción, nuevo usuario), ni notificación de "alguien nuevo creó cuenta".

## Plan

### 1. Hacer que "Registrarme / Avísame / Comprar" SIEMPRE haga algo visible

`src/routes/cursos.tsx`
- Persistir la intención en `sessionStorage` antes de OAuth (`pending_enroll = {productId, intentBuy}`), así no depende del query string que Google a veces pierde.
- En el `useEffect` de auto‑enroll: esperar a que `courses` Y `sessions` estén cargados antes de disparar, mostrar toast de progreso, y si falla, mostrar `toast.error` con el mensaje real (hoy se traga el error y limpia la URL).
- Loggear `console.error` en el `catch` para tener rastro en Network/Console.

### 2. Notificar por correo a admin en cada acción

Crear `src/lib/emails/notify-admin.server.ts` que envíe a `CONTACT_NOTIFY_TO` usando el mismo cliente Resend ya configurado.

Disparar desde:
- `src/lib/sessions.functions.ts` → `registerForSession` (nuevo registro en sesión)
- `src/lib/sessions.functions.ts` → `registerInterest` (nuevo interés en curso)
- `src/lib/billing.functions.ts` → al confirmar suscripción en el webhook de Stripe
- **Nuevo usuario registrado**: agregar `INSERT` opcional en `public.leads` con `source='signup'` dentro del trigger `handle_new_user`, y disparar la notificación desde un server route público `/api/public/notify-new-user` llamado por un Supabase Auth Hook (o más simple: usar `pg_net` desde el trigger para hacer POST al server route).

  **Opción simple recomendada**: en `handle_new_user`, insertar también una fila en `leads` (`source='signup'`, `name=display_name`, `email=NEW.email`). Así aparece en `/admin/leads` automáticamente y, si quieres correo, podemos agregar después un Edge Function llamado por `pg_net`.

### 3. Vista de Usuarios en admin

Crear `src/routes/admin.users.tsx` que liste perfiles (`profiles` + email desde `auth.users` vía un server function con `supabaseAdmin`), con columnas: nombre, email, rol, fecha de alta, # cursos registrados, # intereses, # suscripciones activas.

Agregar tarjeta "Usuarios" en `src/routes/admin.index.tsx` y enlace en el sidebar de `src/routes/admin.tsx`.

Crear `src/lib/admin-users.functions.ts` con:
- `listAllUsers` (admin only, paginado)
- middleware que verifica `has_role(userId, 'admin')`

### 4. Asegurar que /cuenta refleje los datos al instante

`src/routes/cuenta.tsx`
- Tras volver de OAuth/registro, invalidar `["my-course-registrations"]` y `["my-course-interests"]` al montar.
- Mostrar el email del usuario y un mensaje "Hola, {nombre}" para que se vea que la cuenta sí existe aunque no haya registros aún.

### 5. (Bonus opcional, mismo turno)

Crear al menos una `course_session` de prueba para el curso Hermes desde el admin de catálogo, o agregar un botón rápido en `/admin/catalog` para "Agregar próxima sesión" — para que los usuarios vean "Registrarme gratis" en lugar de solo "Avísame".

## Archivos a tocar

- `src/routes/cursos.tsx` — persistir intent en sessionStorage, esperar a sessions, mostrar errores
- `src/lib/sessions.functions.ts` — notificar admin
- `src/lib/billing.functions.ts` — notificar admin en activación de sub
- `src/lib/emails/notify-admin.server.ts` — **nuevo**
- `src/lib/admin-users.functions.ts` — **nuevo**
- `src/routes/admin.users.tsx` — **nuevo**
- `src/routes/admin.index.tsx` — nueva tarjeta Usuarios
- `src/routes/admin.tsx` — nuevo link en sidebar
- `src/routes/cuenta.tsx` — saludo + invalidación al montar
- Migración SQL: extender `handle_new_user` para insertar fila en `leads` con `source='signup'`

¿Le doy? Si prefieres dejar el bonus (#5) para después, dímelo y empiezo con 1‑4.
## Objetivo

Cuando un usuario haga clic en "Registrarme" en un curso:

1. Si no está logueado → flujo de Google OAuth.
2. Al volver, registrarlo automáticamente (sin formulario de nombre/correo/teléfono).
3. Llevarlo a **Mi cuenta**, donde verá el curso listado:
   - Si hay sesión próxima → tarjeta normal con fecha y Meet link (ya existe).
   - Si **no** hay sesión programada → tarjeta con "Fechas próximamente · Te avisaremos por correo".

## Cambios

### 1. Base de datos — nueva tabla `course_interests`

`course_registrations.session_id` es NOT NULL, así que para "interés sin fecha" creamos una tabla separada:

```text
course_interests
  id uuid pk
  product_id uuid -> products(id) on delete cascade
  user_id uuid -> auth.users(id) on delete cascade
  email text
  created_at timestamptz
  unique (product_id, user_id)
```

RLS:
- `select`/`insert`/`delete` propios: `user_id = auth.uid()`
- admins gestionan todo vía `has_role`
- GRANT a `authenticated` y `service_role`

### 2. Server functions (`src/lib/sessions.functions.ts`)

- `registerInterest({ productId })` — protegida con `requireSupabaseAuth`; upsert en `course_interests` con `user_id` y `email` del JWT. Envía correo "te avisaremos" al usuario y notificación interna a `ayuda@gutnber.com`.
- Ampliar `listMyCourseRegistrations` (o añadir `listMyCourses`) para devolver también los `course_interests` del usuario con el producto asociado.

### 3. Flujo en `/cursos` (`src/routes/cursos.tsx`)

Reemplazar el diálogo de registro por un "un clic":

- Botón "Registrarme":
  - Sin sesión → `signInWithOAuth('google', { redirectTo: /cursos?enroll=<courseId> })`.
  - Con sesión:
    - Si el curso tiene **una** próxima fecha y tenemos nombre+email → `registerForSession` directo (ya existe).
    - Si tiene varias fechas → mini selector de fecha (solo `<select>`, sin pedir datos personales, los tomamos del perfil Google).
    - Si **no** hay fechas → `registerInterest({ productId })`.
  - Tras éxito en cualquier caso → `navigate({ to: "/cuenta" })` con toast de confirmación.
- Manejar `?enroll=<courseId>` al cargar la página: si el usuario ya está logueado, ejecutar la misma lógica automáticamente y limpiar el search param.
- Eliminar todo el Dialog actual de nombre/correo/teléfono (el formulario se mantiene únicamente como fallback admin si hace falta; por defecto se elimina).

### 4. Mi cuenta (`src/routes/cuenta.tsx`)

- Sección "Mis cursos" ahora muestra dos grupos (o una sola lista combinada):
  - Registros con fecha (actual `RegistrationRow`).
  - Intereses sin fecha: tarjeta con título del curso, badge "Próximamente" y texto "Te avisaremos por correo cuando abramos fechas". Botón secundario "Cancelar interés" (delete).

### 5. Login (`src/routes/login.tsx`)

Verificar que el redirect tras OAuth respete el `redirect` search param y propague a `/cursos?enroll=...` cuando aplique. Si no, ajustar para pasar `redirectTo` completo a Supabase.

## Notas técnicas

- Google OAuth debe estar habilitado en Supabase Auth → Providers (ya en uso).
- Para `course_interests`, GRANT explícito a `authenticated` (el template no concede por defecto).
- Email de aviso reutiliza `send-session-confirmation.server.ts` con plantilla "interés registrado" o se añade `send-interest-confirmation.server.ts`.

## Lo que NO cambia

- Pagos / Stripe / suscripciones.
- Lógica de sesiones existentes ni el panel admin de cursos.
- Tabla `leads` (esa sigue siendo para el formulario de contacto).

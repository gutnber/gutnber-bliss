## Plan: Registro a sesiones de curso (Google Meet + email)

Agregar al sitio un sistema de inscripción a sesiones de curso con fechas administrables, generación de link de Google Meet y email automático de confirmación.

### 1. Base de datos (Supabase)

**`course_sessions`** — sesiones agendadas de un curso
- `product_id` (FK lógica a `products`, tipo course)
- `starts_at` (timestamptz), `duration_minutes` (int, default 60)
- `meet_url` (text, nullable — para pegar link manual o auto-generado)
- `location_note` (text, ej. "Vía Google Meet · Se envía link al registrarte")
- `capacity` (int, nullable = ilimitado)
- `is_published` (bool), `sort_order`
- RLS: público lee solo `is_published=true`; admin CRUD

**`course_registrations`** — inscritos a cada sesión
- `session_id` (FK), `name`, `email`, `phone` (nullable)
- `user_id` (nullable, se enlaza si el visitante tiene cuenta)
- `status` (`confirmed` | `cancelled`)
- RLS: cualquiera puede insertar (con validación de longitud/email); solo admin lee; el dueño del email puede leer sus propios registros si está logueado

### 2. Admin (`/admin/catalog`)
- En la tarjeta de cada producto tipo `course`, agregar un acordeón "Sesiones" con:
  - Lista de sesiones existentes (fecha, hora, cupo, registrados, link Meet)
  - Botón "+ Nueva sesión" → form con fecha, hora, duración, cupo, Meet URL (pegado a mano por ahora), nota de ubicación
  - Editar / eliminar / publicar / despublicar
  - Botón "Ver inscritos" → tabla simple con nombre, email, teléfono, fecha de registro

### 3. Public (`/cursos`)
- En cada tarjeta de curso, mostrar la próxima sesión publicada (fecha grande tipo "JUE 12 JUN · 18:00")
- Reemplazar/agregar botón **"Registrarme gratis"** que abre un modal:
  - Selector de sesión (si hay más de una próxima)
  - Inputs: nombre, email, teléfono (opcional)
  - Validación con Zod (longitud, formato email)
  - Al enviar: muestra confirmación con la fecha y avisa que recibirán el link de Meet por correo
- Si el curso no tiene sesiones publicadas, se mantiene el comportamiento actual (Comprar / Acceder)

### 4. Server functions (`createServerFn`)
- `listUpcomingSessions(productId)` — público, lee sesiones futuras publicadas
- `registerForSession({ sessionId, name, email, phone })` — público, valida con Zod, inserta en `course_registrations`, dispara email
- `listSessionRegistrations(sessionId)` — admin
- CRUD admin de sesiones (`createSession`, `updateSession`, `deleteSession`)

### 5. Email de confirmación (Resend, ya conectado)
- Plantilla HTML simple con branding Gutnber:
  - "Confirmado: {título del curso}"
  - Fecha, hora (zona horaria), duración
  - Link de Google Meet (clickeable)
  - Adjunto **.ics** generado al vuelo para que el usuario lo agregue a su calendario
- Se envía desde una server function al confirmar el registro
- Usa `RESEND_API_KEY` (ya está como connector secret) vía connector gateway

### 6. Google Meet
- **Fase 1 (incluida en este plan):** el admin pega el link de Meet manualmente al crear la sesión. Funciona ya, sin OAuth.
- **Fase 2 (opcional, después):** conectar Google Calendar connector y auto-crear el evento + Meet al publicar la sesión. Requiere que tú apruebes la conexión Google con scope `calendar.events`. Si quieres ahorrarte pegar el link cada vez, lo agendamos como siguiente paso.

### Lo que NO incluye este plan
- **Brevo CRM / automatizaciones / recordatorios:** lo dejo para una segunda iteración. Cuando esté el registro funcionando, podemos conectar Brevo y mandar los inscritos a una lista + automation con recordatorio 24h antes y follow-up post-sesión. Esto requiere conectar Brevo (te lo pedimos cuando lleguemos ahí) y son ~1-2 server functions extra.
- Cancelación por parte del usuario desde un link (se puede sumar después).

### Archivos a tocar
- Nueva migración Supabase (tablas + RLS + grants)
- `src/lib/catalog-api.ts` — tipos y queries de sessions/registrations
- `src/lib/sessions.functions.ts` (nuevo) — server functions de registro + envío email
- `src/lib/sessions.server.ts` (nuevo) — helper de Resend + generación .ics
- `src/components/admin/ProductCatalog.tsx` — panel de sesiones por curso
- `src/routes/cursos.tsx` — UI de próxima sesión + modal de registro

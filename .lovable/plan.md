Voy a dejar el backend usando la service role correcta sin exponerla en código.

Plan:
1. Actualizar el secreto runtime `SERVICE_ROLE_KEY` con la clave que compartiste.
2. Si la plataforma lo permite, también actualizar `SUPABASE_SERVICE_ROLE_KEY`; si está reservado, mantener el fallback actual a `SERVICE_ROLE_KEY`.
3. Reiniciar/verificar el flujo de registro de cursos en `/cursos` para confirmar que el insert en `course_registrations` ya no cae por RLS.
4. Si sigue fallando, revisar logs del server function para distinguir entre secreto no cargado, usuario no autenticado o política RLS.

Nota de seguridad: no guardaré la clave en archivos ni la volveré a imprimir; quedará solo como secreto runtime.
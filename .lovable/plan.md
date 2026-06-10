Detecté la causa: la conexión actual llamada **Gutnber Resend** sigue viendo en Resend solo el dominio verificado **inma.mx**, no **gutnber.com**. Por eso Resend rechaza cualquier envío desde `ayuda@gutnber.com`, aunque el dominio esté verificado en otro panel/cuenta de Resend.

Plan:
1. Reconectar de nuevo el conector de Resend, asegurándose de iniciar sesión en la cuenta/workspace de Resend donde aparece `gutnber.com` como **Verified**.
2. Validar inmediatamente la conexión consultando los dominios visibles por esa API key; debe aparecer `gutnber.com` con estado `verified`.
3. Ejecutar el botón **Enviar prueba** en `/admin` para confirmar que Resend responde OK.
4. Si aún aparece solo `inma.mx`, la conexión quedó enlazada otra vez a la cuenta equivocada; entonces hay que crear/seleccionar una API key en Resend perteneciente al workspace correcto de `gutnber.com`.

No propongo cambios de código todavía: el error viene de la credencial/conexión, no del formulario.
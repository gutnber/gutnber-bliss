## Plan

1. **Eliminar la nueva pestaña en `/precios`**
   - Quitar `prepareCheckoutWindow()` y la lógica que abre `about:blank` / `_blank`.
   - El botón **Ir a pagar** ya no intentará abrir una pestaña nueva.

2. **Usar el modal actual como paso de email y estado de pago**
   - Mantener el modal para pedir correo cuando el usuario no ha iniciado sesión.
   - Al recibir la URL de Stripe, mostrar dentro del mismo modal un estado claro de “Redirigiendo a Stripe…”.

3. **Redirigir en la misma ventana**
   - Cuando el backend devuelva la URL de Stripe, hacer `window.location.assign(url)` para salir del preview/página actual hacia Stripe Checkout.
   - Esto evita la pestaña en blanco y el bloqueo de popups.

4. **Fallback si el navegador bloquea o tarda**
   - Si por cualquier motivo no navega automáticamente, dejar visible un botón/enlace **Continuar a Stripe** en el modal usando la misma URL.

## Resultado esperado

Flujo: elegir plan → modal pide correo → clic en **Ir a pagar** → la misma ventana navega a Stripe Checkout real, sin abrir `about:blank` ni pestañas nuevas.
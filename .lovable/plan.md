## Objetivo

Convertir los 8 servicios listados en `/servicios` en productos comprables vía Stripe. Actualmente solo existen 3 planes (Identidad $1,200, Redes $1,800, Suite Mayor $3,500) y 2 cursos. Los servicios no tienen "Comprar" — solo botones a `/precios` o `/contacto`.

## Investigación de precios (MXN, mercado mexicano 2025)

Pricing recomendado tipo "tier medio accesible" para Ensenada BC. Cada servicio tendrá variantes Básico / Pro y, donde aplica, opción "Cotización a medida":

| # | Servicio | Esquema | Básico | Pro |
|---|----------|---------|--------|-----|
| 1 | Webmaster / Mantenimiento | Mensual | $1,500 | $3,500 |
| 2 | Social Media (FB + IG) | Mensual | $4,500 | $9,500 |
| 3 | Identidad Corporativa | Pago único | $4,500 | $12,000 |
| 4 | Video + AI Media (Reels) | Mensual | $5,500 | $12,000 |
| 5 | AI Agent / Chatbot | Pago único setup | $8,500 | $18,000 |
| 6 | AI Voice + Auto Dialer | Setup único + Cotización mes | $12,000 | Cotización |
| 7 | CRM Integrations (GHL/n8n/Airtable) | Pago único | $6,500 | $15,000 |
| 8 | Print Production (tarjetas + lona) | Pago único | $1,500 | $3,500 |

Extras incluidos para redondear catálogo:
- Diseño y desarrollo web one-time: Básico $8,500 / Pro $22,000
- Gestión Google/Meta Ads: $4,500/mes Básico, $9,500/mes Pro (no incluye inversión publicitaria)

Todas las variantes con `is_default` en la Básica. La Pro queda como segunda variante visible.

## Implementación

### 1. Migración SQL — crear productos y variantes
Una sola migración con `INSERT` en `products`, `product_variants` y `product_features`:
- 10 productos nuevos con `type = 'addon'` (los planes mensuales actuales conservan `type='plan'`; estos son servicios sueltos).
- `slug` derivado del título (webmaster-mantenimiento, social-media-management, etc.).
- `sort_order` continuo después de los planes existentes.
- 2 variantes por producto (Básico default + Pro), excepto AI Voice que lleva Básico + Cotización.
- 3–5 features por producto, derivadas de los `useCases` y descripción ya escritos en `src/routes/servicios.tsx`.
- `stripe_price_id` queda NULL — se llena después desde el admin (`/admin/catalog`) con un Price real de Stripe, igual que ya pasa con los planes.

### 2. Mostrar y vender desde `/servicios`
Editar `src/routes/servicios.tsx`:
- Cargar productos visibles con `listVisibleProductsByTypes(['addon'])` vía `useQuery`.
- Mapear cada servicio del array `services` a su producto por slug.
- Reemplazar el botón "Ver planes y comprar" por:
  - "Comprar Básico — $X MXN" → llama `createCheckoutSession({ variantId })` (mismo patrón que `precios.tsx`).
  - "Versión Pro — $Y MXN" como segundo botón.
  - "Cotización a medida" se conserva apuntando a `/contacto` para servicios que no tienen variante automática (o como tercera opción siempre).
- Mantener loader/spinner igual que `precios.tsx`.
- Si un producto no tiene `stripe_price_id`, el backend ya devuelve error de Stripe; manejarlo mostrando toast "Disponible por cotización" y enviando a `/contacto`.

### 3. Admin
No requiere cambios — `/admin/catalog` ya permite editar productos `addon`, ajustar precios y pegar el `stripe_price_id` cuando se creen los Prices en el dashboard de Stripe.

## Siguiente paso manual del usuario

Después de aplicar el plan:
1. Entrar a Stripe → crear un Product + Price (MXN) por cada variante.
2. En `/admin/catalog`, pegar el `price_id` de Stripe en cada variante.
3. Listo: los botones de `/servicios` cobrarán de verdad.

## Notas técnicas

- No se toca el flujo de checkout (`createCheckoutSession` ya soporta `one_time` y `monthly`).
- No se modifica `/precios` — los 3 planes principales siguen ahí.
- Tipos: `type='addon'` ya existe en el enum `ProductType` (`catalog-api.ts`), así que no hay cambio de schema.
- RLS / grants ya configurados para `products`, `product_variants`, `product_features`.

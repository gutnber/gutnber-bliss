
# Plan de entrega

Trabajo dividido en 4 bloques. Cada bloque se puede revisar/aprobar por separado al implementarlo, pero el plan completo va aquí para que veas el alcance.

---

## 1) Logo — llave derecha en gris oscuro, consistente en todos lados

**Qué cambia**
- Editar los dos SVG inline (`gutnber-mark.inline.svg` y `gutnber-wordmark.inline.svg`) para que las **llaves de cierre `}`** usen un color separado en vez de `currentColor`.
- Agregar un token CSS nuevo en `src/styles.css`: `--brace-right: oklch(0.35 0 0)` (gris oscuro). En dark mode se ajusta a `oklch(0.55 0 0)` para conservar contraste.
- En `BraceMark.tsx`: pasar `style={{ "--brace-right": "var(--brace-right)" }}` y los paths derechos del SVG referencian `var(--brace-right)`.
- Identificar los paths del bracket derecho:
  - Mark (`gutnber-mark.inline.svg`): el path con `transform="translate(130,6)"` (la mitad derecha de la "G/llave").
  - Wordmark: el último glyph derecho de la palabra (la "r" de cierre o la llave final, según el diseño tipográfico — confirmaré visualmente al implementar inspeccionando el SVG path-by-path).
- La sustitución se aplica en **tres puntos automáticos**: Navbar (top-left), Hero (`index.tsx` línea 135-136) y Footer. No hace falta tocar los componentes — todos usan `<BraceMark>` / `<BraceWordmark>`.

**Resultado**: la llave izquierda queda en el foreground actual (negro), la derecha en gris oscuro, idéntico en navbar, hero y footer.

---

## 2) Siete Disciplinas — accordion con micro-videos generados con Remotion

**Generación de videos (skill `video-creator`)**
- Crear un proyecto Remotion bajo `remotion/` con **7 composiciones** (una por disciplina), cada una 6 s @ 30fps, 1280×720, MP4 sin audio, ~1-2 MB cada una. Estilo coherente con la marca: paleta marker/foreground, halftone, llaves animadas, tipografía existente (Instrument Serif + sans).
- Las 7 disciplinas se leen de `homepage_blocks` (block_type `service`) — actualmente son los que se muestran en sección 002. Cada video ilustra el concepto con un motivo abstracto (no logos de terceros):
  1. Identidad Corporativa → llaves construyéndose path-by-path
  2. Redes Sociales → grid de cards apareciendo en stagger
  3. CRM & Automatización → pipeline kanban con tarjetas moviéndose
  4. AI Voice & Agents → waveform reactivo + nodos
  5. Webmaster → wireframe → render
  6. Video + IA → frames apilados con scrubber
  7. Estrategia → flecha/diagrama isométrico
- Render con el script `scripts/render-remotion.mjs` documentado en la skill, output a `public/discipline-videos/01.mp4` … `07.mp4` para que TanStack los sirva estáticamente.
- QA: extraer 3 frames de cada MP4 con `ffmpeg` e inspeccionar.

**UI accordion con autoplay hover**
- Reemplazar el `<ol>` actual en la sección "002 — SERVICES" de `src/routes/index.tsx` por un componente `<DisciplinesAccordion>` nuevo.
- Cada item: header con número + título + chevron; al **hover (desktop)** o **tap (mobile)** se expande y reproduce su MP4 (`<video muted playsInline preload="metadata">`). Al salir, se colapsa y pausa.
- Solo un item abierto a la vez. Animación de altura con framer-motion (`AnimatePresence`).
- Cuando el video acaba: `loop` para que siga si el cursor sigue ahí.
- En `admin/blocks` agregar un campo `video_url` opcional para que puedas reemplazar por video propio sin tocar código.

**Migración mínima**: `ALTER TABLE homepage_blocks ADD COLUMN video_url text NULL;`

---

## 3) Stripe (BYOK) con suscripciones — checkout + portal + webhook

**Secretos requeridos (te pediré agregarlos)**
- `STRIPE_SECRET_KEY` (sk_live_… o sk_test_…)
- `STRIPE_WEBHOOK_SECRET` (whsec_…)
- `VITE_STRIPE_PUBLISHABLE_KEY` (pk_…) — pública, va al cliente

**Schema (migración)**
```
ALTER TABLE products        ADD COLUMN stripe_product_id text;
ALTER TABLE product_variants ADD COLUMN stripe_price_id text; -- ya existe, lo usaremos
CREATE TABLE customers (
  id uuid PK, user_id uuid REFERENCES auth.users,
  stripe_customer_id text UNIQUE, email text, created_at timestamptz
);
CREATE TABLE subscriptions (
  id uuid PK, customer_id uuid FK, product_id uuid FK, variant_id uuid FK,
  stripe_subscription_id text UNIQUE, status text,
  current_period_start/end timestamptz, cancel_at_period_end bool,
  created_at, updated_at
);
+ GRANTS + RLS (cada usuario ve lo suyo; admin ve todo).
```

**Server functions (`src/lib/billing.functions.ts`)**
- `createCheckoutSession({variantId})` — crea Stripe Checkout en modo `subscription` o `payment` según `billing_period`. Devuelve URL.
- `createBillingPortalSession()` — abre el portal para que el cliente gestione su suscripción.
- `adminListSubscriptions()`, `adminCancelSubscription(id, { atPeriodEnd })`, `adminUpdateSubscription(id, {newVariantId})`, `adminGrantSubscription({userId, variantId, trialDays})` — solo admin.

**Webhook**: `src/routes/api/public/stripe-webhook.ts` con verificación de firma (`stripe.webhooks.constructEvent`). Procesa:
- `customer.subscription.created/updated/deleted`
- `invoice.payment_succeeded/failed`
- `checkout.session.completed`
Inserta/actualiza filas en `subscriptions`/`customers` con `supabaseAdmin`.

**UI**
- Botones "Elegir plan" en `/precios` y home llaman `createCheckoutSession` y redirigen a Stripe.
- Página nueva `/cuenta` (bajo `_authenticated`): muestra suscripción activa + botón "Administrar pago" (portal).
- En `/admin/catalog`: campo `stripe_price_id` editable por variante + botón "Sincronizar con Stripe" (crea/actualiza producto+precio vía server fn `syncVariantToStripe`).

---

## 4) CRM ampliado en `/admin`

**Schema (migración)**
```
ALTER TABLE leads
  ADD COLUMN stage text DEFAULT 'new',          -- new|contacted|proposal|won|lost
  ADD COLUMN assigned_to uuid REFERENCES auth.users,
  ADD COLUMN next_action_at timestamptz,
  ADD COLUMN tags text[] DEFAULT '{}';

CREATE TABLE lead_notes (
  id uuid PK, lead_id uuid FK, author_id uuid FK,
  body text, created_at timestamptz
);
+ RLS admin-only + GRANTS.
```

**Server functions (`src/lib/crm.functions.ts`)**
- `createLeadManual(input)` — admin agrega contacto desde formulario.
- `updateLead(id, patch)`, `addLeadNote(leadId, body)`, `listLeadNotes(leadId)`.
- `setLeadStage(id, stage)`, `assignLead(id, userId)`, `updateLeadTags(id, tags[])`.

**UI nueva en `/admin/leads`**
- Tabs: **Lista** | **Kanban** (5 columnas drag-to-drop con `@dnd-kit`).
- Botón "+ Nuevo contacto" → dialog con form (nombre/email/teléfono/empresa/notas/tag/etapa/assigned_to/next_action).
- Click en una fila/tarjeta → drawer lateral: edición inline, timeline de notas (add note), tags editables (combobox multi), assignee select, next-action datepicker.
- Filtros: por etapa, tag, asignado, búsqueda full-text.

**Integración con suscripciones (cierra el círculo con bloque 3)**
- En el drawer del lead, si el email coincide con un `customers.email` → tab "Suscripción" muestra plan activo, status, próximo cobro y botones admin (cancelar / cambiar plan / otorgar suscripción gratis con trial).

---

## Detalles técnicos

- Stack: TanStack Start + `createServerFn` (sin Edge Functions nuevas), Supabase con RLS, `supabaseAdmin` solo en handlers verificados.
- Stripe SDK: `bun add stripe @stripe/stripe-js`.
- Dependencias UI nuevas: ya tenemos `@dnd-kit/*` (en uso para admin/catalog), `framer-motion`, `lucide-react`.
- Migraciones: 3 archivos separados (videos, billing, crm) para reversibilidad clara.
- SEO/perf: videos con `preload="metadata"`, `playsInline`, sin audio, dimensiones fijas para evitar layout shift.

---

## Orden de ejecución sugerido

1. **Logo** (rápido, alto impacto visual) — sin migraciones.
2. **CRM** (migración + UI) — bloque grande pero autocontenido.
3. **Stripe** (migración + secrets + UI + webhook) — depende de que tú agregues los 3 secretos.
4. **Videos Remotion + accordion** (más pesado en cómputo; los 7 renders tardan varios minutos) — se puede hacer en paralelo con #3 si quieres.

Confírmame si vamos con todo, o si prefieres iniciar solo con bloque 1+2 y dejar Stripe/videos para después.

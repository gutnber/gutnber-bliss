
# Gutnber — Full Build Plan

This is a large 3-phase build: public marketing site → admin/CRM dashboard → dynamic CMS catalog. I'll deliver it in phases so each is verifiable before moving on.

## Important stack adjustments (heads up)

Your brief specifies a stack we need to adapt to this template:

- **React Router → TanStack Router.** This project is TanStack Start (file-based routing in `src/routes/`). I'll use TanStack Router's `Link`/route guards instead of React Router. Same UX, different imports.
- **`/pages` and `/components/*.jsx` → `src/routes/` and `src/components/*.tsx`.** TanStack convention + TypeScript (project is strict TS).
- **Supabase → Lovable Cloud.** Same Supabase under the hood, no separate account needed. I'll enable it in Phase 2.
- **Stripe → Lovable's built-in seamless Stripe (Paddle/Stripe Payments).** No BYOK key needed; I'll run the payment-provider recommender before enabling. If you specifically want bring-your-own-key Stripe with your existing account, tell me and I'll use that instead.
- **Server-side logic → TanStack `createServerFn` + server routes**, not Supabase Edge Functions. Stripe webhooks land at `/api/public/stripe-webhook`.
- **Data fetching → TanStack Query** (already wired). No SWR.

Everything else from your brief stands: Framer Motion, @dnd-kit, teal palette, Spanish-first copy, mobile-first.

## Clarifying questions I'll ask after you approve the plan shape

Before/while building I'll need answers on:

1. **Stripe**: seamless built-in (recommended) vs. your own Stripe account keys?
2. **Currency on Stripe**: confirm MXN as the Stripe currency for all plans.
3. **Calendly URL** for the Contacto embed (placeholder otherwise).
4. **Real founder photo** for Nosotros, or AI-generated placeholder?
5. **WhatsApp number** confirmation: `+52 646 160 2827`?
6. **First admin user**: which email should be auto-promoted to `role='admin'` on first signup?

I'll prompt for these at the relevant phase rather than blocking now.

---

## Phase 1 — Public marketing site (static content first)

Goal: Ship the full public site with hardcoded copy from your brief. Phase 3 swaps it to dynamic CMS reads.

### Design system (`src/styles.css`)
- Tokens (oklch) for: `--primary` (teal #1D9E75), `--background` (off-white #F9F7F4), `--foreground` / dark surface (navy #0A1628), `--accent` (gold #C9A84C).
- Typography: Inter via Google Fonts; large confident display sizes for headlines.
- Subtle artisan texture (noise/paper) as a CSS background utility for warm sections.

### Routes (`src/routes/`)
- `index.tsx` — Landing (hero, trust bar, services overview, pricing, founder, testimonials placeholder, footer)
- `precios.tsx` — 3 plan cards + addon menu
- `servicios.tsx` — Full service breakdown
- `nosotros.tsx` — Founder story
- `contacto.tsx` — Form + WhatsApp + Calendly placeholder + contact info
- Each route gets its own `head()` meta (title, description, og:*).

### Components (`src/components/`)
`Navbar`, `HeroSection`, `TrustBar`, `PricingCard`, `ServiceCard`, `AddonCard`, `FounderSection`, `ContactForm`, `WhatsAppButton` (fixed bottom-right), `Footer` (with "Hecho en Ensenada, BC").

### Animations
Framer Motion: hero entrance, section reveal on scroll, card hover lift. Restrained — no fade-in on every element.

### Validation
- Build passes, every route renders, mobile breakpoint clean, Lighthouse-ish SEO sanity (one H1/route, alt text, meta).

---

## Phase 2 — Lovable Cloud + Auth + Admin/Client portals + Stripe

### Enable Lovable Cloud
Then create the full schema in one migration with GRANTs + RLS:

**Tables**: `profiles`, `clients`, `subscriptions`, `client_phases`, `tasks`, `messages`, `files`, `activity_log`.

**Roles**: separate `user_roles` table + `app_role` enum (`admin`, `client`) + `has_role()` SECURITY DEFINER function (per template rules — never store role on profiles). I'll diverge slightly from your spec here for security; `profiles.role` would enable privilege escalation.

**RLS** (using `has_role`):
- `profiles`: self read/write; admin read all
- `clients`, `subscriptions`, `client_phases`, `tasks`, `files`, `activity_log`: admin full CRUD; clients read rows linked to their own client record
- `messages`: admin all; client only their thread

**Storage bucket**: `gutnber-files` (private), structured `{client_id}/{filename}`.

**Trigger**: `handle_new_user()` → auto-create `profiles` row on signup.

### Auth
- Email/password + Google (via Lovable broker + `configure_social_auth`).
- `/auth` page: login + signup tabs.
- `/auth/reset-password` page (required by template auth rules).
- `_authenticated` pathless layout route guards `/admin/*` and `/portal/*`.
- Post-login redirect: admin → `/admin`, client → `/portal`. Done via `has_role` check inside `_authenticated.tsx`.

### Stripe (seamless, pending your answer to Q1)
- Run `recommend_payment_provider` → enable `payments` (likely Stripe given service-business model).
- Create 3 products + variants via `batch_create_product` after enabling.
- `createServerFn` `createCheckoutSession({ variantId })` returns Stripe session URL.
- Webhook at `src/routes/api/public/stripe-webhook.ts`: verify signature, on `checkout.session.completed` + `invoice.paid` upsert into `subscriptions` and link to `clients`.

### Admin Dashboard (`/admin`)
- Sidebar layout (shadcn `Sidebar`, collapsible to icon rail on mobile).
- `/admin` home: 4 metric cards (active clients, MRR, pending tasks, unread messages), client list + urgent tasks (left), phase tracker + messages panel for selected client (right).
- `/admin/clients/$id` with 4 tabs:
  - **Resumen** — info card, Stripe status, edit modal, quick actions
  - **Fases y Tareas** — horizontal phase stepper + kanban (Todo / En Proceso / Bloqueado / Listo) with `@dnd-kit/core` drag-drop
  - **Mensajes** — real-time chat via Supabase Realtime channel per `client_id`, channel switcher (Interno/WhatsApp/Email)
  - **Archivos** — grid by category, drag-drop upload to Storage
- All admin pages use TanStack Query for cache + invalidation.

### Client Portal (`/portal`)
- Plan + status card
- Read-only phase progress
- Messages (reply-only thread with Henry)
- Files (download deliverables)
- "Manage billing" → Stripe Customer Portal link via `createServerFn`

### Validation
- Sign up → auto-promoted admin (using whatever email you give me) lands on `/admin`. Second account lands on `/portal`. Stripe test checkout completes → subscription row appears. Webhook verified via Stripe CLI or test event.

---

## Phase 3 — Dynamic CMS catalog

### New tables (migration #2)
`products`, `product_variants`, `product_features`, `product_addons`, `site_sections`, `homepage_blocks`, `purchases`. GRANTs + RLS:
- Public `SELECT` where `is_visible = true` (anon + authenticated).
- Admin full CRUD via `has_role('admin')`.
- `purchases`: admin all; client reads own.

### Seed data
Migration seeds the 3 plans, the hidden Hermes/OpenClaw course, the 7 site_sections (courses hidden), and default homepage_blocks (trust bar items).

### Admin: `/admin/catalog`
- Sidebar gets "Catálogo" group with 4 sub-items.
- Tabs: Productos y planes / Cursos y masters / Secciones del sitio / Bloques del hero.
- Drag-to-reorder via `@dnd-kit/sortable` (writes `sort_order`).
- Collapsed product card: drag handle, type badge, title, price summary, Visible + Destacado toggles.
- Expanded inline editor: title, subtitle, badge, slug (auto from title, editable), description, variants table (label/price/Stripe Price ID/delete + add row), features checklist (drag-reorderable), Guardar/Descartar.
- Type-specific fields:
  - `course`: content URL, "Gratis" checkbox, access level (público / clientes activos / con compra)
  - `addon`: "Cotización requerida" toggle hides Stripe fields, shows `pricing_note`
- Sections tab: list with eye toggle (immediate write), inline markdown editor.
- Hero blocks tab: icon name input (Tabler icon name), value, title, visible toggle.

### Stripe sync
On variant save (`createServerFn` with admin guard):
1. If `stripe_price_id` empty AND `billing_period` not in (`free`,`quote`) → create Stripe Price (and Product if missing), persist returned id.
2. If `stripe_price_id` present → leave alone.
3. Toast on success; async, non-blocking save.

Free products → no Stripe; checkout button inserts a `purchases` row with `status='paid'` and unlocks course content.

### Refactor public pages to read from Supabase
- `/precios` → `products` where visible, ordered, featured one highlighted.
- `/` → render `site_sections` in `sort_order`, pricing from `products`, trust bar from `homepage_blocks`.
- `/servicios` → `products` type in (`plan`,`addon`).
- Empty state when no rows: friendly card linking to `/admin/catalog`.
- All reads via public `createServerFn` using `supabaseAdmin` scoped with `WHERE is_visible = true` (prerender-safe).

### Validation
- Toggle Visible/Destacado on a product → public site reflects immediately after navigation/refresh.
- Add a 4th plan in admin → it shows on /precios in the correct order.
- Stripe sync creates a Price; copying it into checkout works in test mode.

---

## Technical notes / divergences from brief

- **Roles in `user_roles`, not `profiles.role`** — security best-practice; prevents privilege escalation. I'll add a `role` view helper but never store it on profiles.
- **TanStack Router**, not React Router DOM (template constraint).
- **No Supabase Edge Functions** — all server logic in `createServerFn` / server routes (template rule).
- **TanStack Query**, not SWR — already wired.
- **`@dnd-kit/core` + `@dnd-kit/sortable`** — installed in Phase 2/3.
- **Markdown editor**: simple `react-markdown` preview + `<textarea>` source (lightweight). Can upgrade to TipTap later if needed.
- **Calendly + WhatsApp + founder photo**: placeholders until you provide assets/URLs.

---

## Suggested delivery order

1. **Approve plan** → I ask the 6 clarifying questions.
2. **Phase 1** (public site, static) — ~1 build cycle.
3. **Phase 2** (Cloud + auth + admin/portal + Stripe) — largest phase.
4. **Phase 3** (CMS + dynamic public pages) — refactor + new admin section.

If you'd rather collapse Phase 1 into Phase 3 (skip the static intermediate and go straight to CMS-driven), say so and I'll merge them — costs a bit more upfront but no throwaway code.

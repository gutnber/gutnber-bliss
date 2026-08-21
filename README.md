# Gutnber Studio

Build a modern, full-stack marketing agency website for "Gutnber" — a family-owned 
digital services company based in Ensenada, Baja California, Mexico, founded by Henry 
(20+ years in marketing/design, 30+ in IT). The brand personality is: artisanal but 
scalable, personal but technically elite, family-run with enterprise-level capability.

TECH STACK:
- React + Tailwind CSS
- Stripe for subscription payments (recurring monthly billing)
- Framer Motion for animations
- Supabase for auth + customer portal
- React Router for navigation

COLOR PALETTE: Deep teal (#1D9E75) as primary, dark navy (#0A1628) as dark background, 
warm off-white (#F9F7F4) for sections, gold accent (#C9A84C) for premium highlights.

TYPOGRAPHY: Clean sans-serif (Inter or similar). Headlines are large and confident. 
Body text is warm and human. Mix English/Spanish naturally.

---

PAGES TO BUILD:

1. LANDING PAGE (/)
   - Sticky nav: Logo "gutnber", links (Servicios, Planes, Nosotros, Contacto), 
     CTA button "Comenzar"
   - Hero: Bold headline mixing Spanish + value prop. Subheadline about family business 
     with enterprise power. Two CTAs: "Ver planes" and "Agendar llamada"
   - Trust bar: "Pagos seguros con Stripe", "Sin contrato forzoso", "Atención directa 
     con Henry", "Diseños ilimitados hasta lograr tu visión"
   - Services overview section with icon cards
   - Pricing section (see plans below)
   - About/founder section: personal, warm, photo placeholder, 20+yrs story
   - Testimonials placeholder section
   - Footer with contact info

2. PRICING PAGE (/precios)
   Three subscription tiers displayed as cards:

   PLAN 1 — Identidad Corporativa — $1,200 MXN/mes
   - Diseños ilimitados de identidad corporativa hasta alcanzar la visión del cliente
   - Incluye: logotipo, paleta, tipografías, tarjetas de presentación, lonas, pancartas,
     panfletos, letreros luminosos, flyers, banderines
   - El diseño y digitalización están incluidos
   - La mano de obra de impresión, camisetas, materiales físicos se cotiza APARTE
   - Stripe: monthly recurring $1,200 MXN

   PLAN 2 — Redes Sociales — $1,800 MXN/mes
   (or $600/mes for Instagram-only)
   - Gestión completa: Facebook, Instagram, creación de correos, páginas y websites
   - Planeación semanal con planner
   - Estrategia orgánica incluida + opción de paga (recomendada) 
   - Gestión de Meta Business Suite y Google Ads
   - Presupuesto de anuncios aparte
   - Stripe: monthly recurring $1,800 MXN (or $600 for IG-only)

   PLAN 3 — Suite Mayor (FEATURED) — $3,500 MXN/mes
   - Todo lo de los planes anteriores
   - CRM GoHighLevel (valor $97 USD/mes incluido)
   - Automatizaciones: seguimiento por SMS, email y llamadas
   - Asistente virtual con IA para hacer y recibir llamadas (AI Voice)
   - Marcador automático (Auto Dialer)
   - Integraciones con sistemas existentes
   - Nota importante: si el cliente decide salir, su CRM continúa funcionando 
     bajo su propia cuenta de GHL
   - Stripe: monthly recurring $3,500 MXN

   Below plans: Add-on menu (not subscriptions, quoted separately):
   - Edición de video y generación de media assets con IA
   - Fotografía de producto y mejora con IA
   - Instalación de Agentes IA personalizados
   - Integración de sistemas CRM externos (n8n, Airtable, etc.)
   - Producción física: camisetas, lonas impresas, marcos, banderines

3. SERVICIOS PAGE (/servicios)
   Full service breakdown with icons, detailed descriptions, and use-cases for:
   - Webmaster / mantenimiento de sitios
   - Social media management
   - Identidad corporativa y diseño
   - Video editing + AI media generation
   - AI Agents installation
   - AI Voice + Auto Dialers
   - CRM integrations (GoHighLevel, n8n, Airtable)
   - Corporate identity + print production

4. NOSOTROS PAGE (/nosotros)
   - Founder story: Henry, 20+ años en marketing, 30+ en IT
   - Family business narrative: "Artesanal pero escalable"
   - Values: personal attention, no intermediaries, direct contact always
   - Contact: 646 160 2827 | ayuda@gutnber.com
   - Photo placeholder for Henry

5. CONTACTO PAGE (/contacto)
   - Contact form (name, email, phone, service interested in, message)
   - Phone: 646 160 2827
   - WhatsApp button
   - Email: ayuda@gutnber.com
   - Calendly embed placeholder for booking calls

6. CLIENT PORTAL (/portal) — authenticated via Supabase
   - Customer can see their active plan
   - Billing history via Stripe Customer Portal
   - Basic onboarding checklist per plan

---

STRIPE INTEGRATION:
- Set up Stripe Checkout for each plan
- Monthly recurring subscriptions in MXN
- On success, redirect to /portal
- Stripe webhook to Supabase to activate customer account

---

DESIGN DETAILS:
- Mobile-first responsive
- Smooth scroll animations (Framer Motion)
- Floating WhatsApp button (bottom right, always visible)
- Section transitions feel warm, not corporate cold
- Family + artisan vibe: subtle textures, handcrafted feel, not sterile SaaS
- Language: primarily Spanish with some English for tech terms
- Add small "Hecho en Ensenada, BC" note in footer
- Favicon: stylized "G" in teal

---

COMPONENT STRUCTURE:
/components
  Navbar.jsx
  HeroSection.jsx
  TrustBar.jsx
  PricingCard.jsx
  ServiceCard.jsx
  AddonCard.jsx
  FounderSection.jsx
  ContactForm.jsx
  WhatsAppButton.jsx
  Footer.jsx

/pages
  Home.jsx
  Precios.jsx
  Servicios.jsx
  Nosotros.jsx
  Contacto.jsx
  Portal.jsx

/lib
  stripe.js
  supabase.js

Dashboard

Continue building the Gutnber website. Now add a full admin dashboard 
and Supabase backend schema. This is the internal operations system 
Henry uses to manage all clients, track their progress, assign tasks, 
and communicate directly.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
SUPABASE SCHEMA — Create these tables
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

-- 1. PROFILES (extends Supabase auth.users)
profiles (
  id uuid PK references auth.users,
  full_name text,
  email text,
  phone text,
  role text CHECK (role IN ('admin', 'client')),
  avatar_url text,
  created_at timestamp default now()
)

-- 2. CLIENTS
clients (
  id uuid PK default gen_random_uuid(),
  owner_id uuid FK → profiles(id),  -- the admin managing this client
  business_name text NOT NULL,
  contact_name text,
  email text,
  phone text,
  plan text CHECK (plan IN ('identidad','redes','suite_mayor','custom')),
  status text CHECK (status IN ('lead','active','paused','cancelled')),
  notes text,
  created_at timestamp default now()
)

-- 3. SUBSCRIPTIONS (linked to Stripe)
subscriptions (
  id uuid PK default gen_random_uuid(),
  client_id uuid FK → clients(id),
  stripe_customer_id text,
  stripe_subscription_id text,
  plan_id text,
  status text,
  amount_mxn int,
  current_period_end timestamp,
  created_at timestamp default now()
)

-- 4. CLIENT_PHASES (kanban-style progress tracker per client)
client_phases (
  id uuid PK default gen_random_uuid(),
  client_id uuid FK → clients(id),
  phase text CHECK (phase IN (
    'onboarding','identidad','redes_setup','crm_setup',
    'ai_voice','lanzamiento','mantenimiento'
  )),
  status text CHECK (status IN ('pending','in_progress','done')),
  notes text,
  assigned_to uuid FK → profiles(id),
  due_date timestamp,
  completed_at timestamp
)

-- 5. TASKS
tasks (
  id uuid PK default gen_random_uuid(),
  client_id uuid FK → clients(id),
  phase_id uuid FK → client_phases(id),
  assigned_to uuid FK → profiles(id),
  title text NOT NULL,
  description text,
  status text CHECK (status IN ('todo','in_progress','done','blocked')),
  priority text CHECK (priority IN ('low','medium','high','urgent')),
  due_date timestamp,
  created_at timestamp default now()
)

-- 6. MESSAGES (internal chat per client thread)
messages (
  id uuid PK default gen_random_uuid(),
  client_id uuid FK → clients(id),
  sender_id uuid FK → profiles(id),
  content text NOT NULL,
  channel text CHECK (channel IN ('internal','whatsapp','email')),
  read bool default false,
  created_at timestamp default now()
)

-- 7. FILES
files (
  id uuid PK default gen_random_uuid(),
  client_id uuid FK → clients(id),
  uploaded_by uuid FK → profiles(id),
  file_name text,
  file_url text,
  category text CHECK (category IN (
    'logo','brief','contract','design','media','invoice','other'
  )),
  created_at timestamp default now()
)

-- 8. ACTIVITY_LOG (audit trail)
activity_log (
  id uuid PK default gen_random_uuid(),
  client_id uuid FK → clients(id),
  actor_id uuid FK → profiles(id),
  action text,
  details jsonb,
  created_at timestamp default now()
)

-- RLS POLICIES:
-- profiles: only admin or self can read/write
-- clients: only admins can CRUD; clients can only read their own
-- messages: admins can read all; clients only their thread
-- All other tables: admin full access, client read-only own data
-- Enable Row Level Security on ALL tables

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
ADMIN DASHBOARD — /admin (protected, role=admin only)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

LAYOUT: Left sidebar (200px) + main content area. Dark-accented 
sidebar, clean white main panel.

SIDEBAR NAVIGATION:
- Logo "gutnber admin"
- Dashboard (home icon)
- Clientes (users icon) with badge count
- Tareas (checklist icon) with pending count
- Mensajes (message icon) with unread badge
- Section: SERVICIOS → Identidad, Redes, Suite IA
- Section: SISTEMA → Facturación (Stripe), Ajustes
- Bottom: user avatar + name + logout

MAIN AREA — DASHBOARD HOME (/admin):
4 metric cards at top:
  - Clientes activos (count from clients where status='active')
  - MRR total (sum of subscriptions.amount_mxn)
  - Tareas pendientes (count tasks where status != 'done')
  - Mensajes sin leer (count messages where read=false)

Below metrics, two-column layout:
LEFT COLUMN:
  - Client list card: avatar initials, business name, plan badge, 
    status pill (active/paused/new). Clicking opens client detail.
  - Urgent tasks card: sorted by priority desc + due_date asc.
    Color-coded dots: red=urgent/high, amber=medium, green=low.

RIGHT COLUMN:
  - Phase tracker for selected client: vertical list of all 
    client_phases, each showing icon (check/spinner/clock), 
    phase name, status, due date. Phases: Onboarding → Identidad 
    → Redes Setup → CRM GHL → AI Voice → Lanzamiento → Mantenimiento
  - Messages panel for selected client: chat-style thread between 
    admin and client. Admin messages right-aligned with teal bg, 
    client messages left-aligned with gray bg. Input field + send 
    button at bottom. Real-time via Supabase subscriptions.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
CLIENT DETAIL PAGE (/admin/clients/[id])
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Full page with 4 tabs:

TAB 1 — RESUMEN:
  - Client info card: name, email, phone, plan, status, start date
  - Stripe subscription status + next billing date
  - "Edit client" button opens modal form
  - Quick action buttons: Send message, Add task, Upload file

TAB 2 — FASES Y TAREAS:
  - Phase progress stepper (visual horizontal progress bar)
  - Kanban board with 4 columns: Todo, En Proceso, Bloqueado, Listo
  - Each task card: title, priority badge, assignee, due date
  - "Add task" button opens inline form
  - Drag-and-drop between columns (use @dnd-kit/core)

TAB 3 — MENSAJES:
  - Full-height chat interface
  - Channel switcher: Interno | WhatsApp | Email
  - Message thread with timestamps
  - File attachment button (uploads to Supabase Storage)
  - Real-time updates via Supabase Realtime

TAB 4 — ARCHIVOS:
  - Grid of uploaded files organized by category
  - Categories: Logo, Brief, Contrato, Diseño, Media, Factura, Otro
  - Upload area (drag-and-drop)
  - Each file: thumbnail or icon, name, date, download button
  - Files stored in Supabase Storage bucket: gutnber-files/{client_id}/

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
CLIENT PORTAL — /portal (role=client only)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Simplified view for the client:
  - Their current plan + status
  - Phase progress: see where their project stands (read-only)
  - Messages tab: reply to Henry directly
  - Files tab: download their deliverables
  - Billing: Stripe Customer Portal link

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
AUTH FLOW
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

- Supabase Auth (email + password)
- On login, check profiles.role:
    → 'admin' redirects to /admin
    → 'client' redirects to /portal
- Admin can create client accounts from the dashboard
  (sends invite email via Supabase Auth)
- Route guard: /admin/* requires role=admin
- Route guard: /portal/* requires role=client

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
TECH NOTES
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

- Use @supabase/supabase-js for all DB operations
- Use Supabase Realtime for messages (channel per client_id)
- Use @dnd-kit/core for kanban drag-and-drop
- Use Stripe Customer Portal for client billing self-service
- Admin color accent: #1D9E75 (teal) — same as main site
- All admin pages require session check on mount
- Use React Query or SWR for data fetching + cache invalidation
- Mobile-responsive sidebar (collapses to icon rail on <768px)

Add a full dynamic product catalog and site CMS to the Gutnber admin.
Everything visible on the public site must be editable from the admin —
prices, plans, courses, sections, hero text. No hardcoded content anywhere
on the frontend. All public pages read from Supabase.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
NEW SUPABASE TABLES
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

-- 1. PRODUCTS (master catalog — plans, courses, addons, anything)
products (
  id uuid PK default gen_random_uuid(),
  type text CHECK (type IN ('plan','course','addon','custom')),
  slug text UNIQUE NOT NULL,
  title text NOT NULL,
  subtitle text,
  description text,
  badge_text text,         -- e.g. "Más completo", "Gratis", "Nuevo"
  is_featured bool default false,
  is_visible bool default true,
  sort_order int default 0,
  created_at timestamp default now()
)

-- 2. PRODUCT_VARIANTS (one product can have multiple prices)
product_variants (
  id uuid PK default gen_random_uuid(),
  product_id uuid FK → products(id) ON DELETE CASCADE,
  label text,              -- e.g. "Mensual", "Anual", "Pago único"
  price_mxn int,           -- 0 = free; null = quote_required
  stripe_price_id text,    -- Stripe Price ID, synced on save
  billing_period text CHECK (billing_period IN
    ('monthly','annual','one_time','free','quote')),
  is_default bool default false,
  sort_order int default 0
)

-- 3. PRODUCT_FEATURES (checklist shown on pricing cards)
product_features (
  id uuid PK default gen_random_uuid(),
  product_id uuid FK → products(id) ON DELETE CASCADE,
  text text NOT NULL,
  included bool default true,  -- true = checkmark, false = shown crossed out
  sort_order int default 0
)

-- 4. PRODUCT_ADDONS (extra services linked to a product)
product_addons (
  id uuid PK default gen_random_uuid(),
  product_id uuid FK → products(id) ON DELETE CASCADE,
  title text,
  description text,
  pricing_note text,       -- e.g. "Cotización aparte" or "$500 por evento"
  quote_required bool default false
)

-- 5. SITE_SECTIONS (controls which sections appear on public pages)
site_sections (
  id uuid PK default gen_random_uuid(),
  section_key text UNIQUE NOT NULL,  -- 'hero', 'pricing', 'courses', 'about', etc.
  title text,
  subtitle text,
  body text,               -- rich text or markdown
  is_visible bool default true,
  sort_order int default 0,
  updated_at timestamp default now()
)

-- 6. HOMEPAGE_BLOCKS (trust bar, stats, CTA blocks)
homepage_blocks (
  id uuid PK default gen_random_uuid(),
  block_type text CHECK (block_type IN ('trust_item','stat','cta','badge')),
  title text,
  value text,
  icon text,               -- Tabler icon name e.g. "shield-check"
  is_visible bool default true,
  sort_order int default 0
)

-- 7. PURCHASES (when a visitor buys a product or course)
purchases (
  id uuid PK default gen_random_uuid(),
  client_id uuid FK → clients(id),
  product_id uuid FK → products(id),
  variant_id uuid FK → product_variants(id),
  stripe_session_id text,
  stripe_payment_intent text,
  status text CHECK (status IN ('pending','paid','refunded','failed')),
  created_at timestamp default now()
)

-- RLS:
-- products, product_variants, product_features, product_addons,
-- site_sections, homepage_blocks: admin full CRUD; public SELECT only
-- where is_visible = true
-- purchases: admin full; client reads own rows only

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
ADMIN PAGE: /admin/catalog
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Add "Catálogo" to the admin sidebar with sub-items:
  - Productos y planes
  - Cursos y masters
  - Secciones del sitio
  - Bloques del hero

LAYOUT: header with "Publicar cambios" CTA + "Vista previa" link.
4 tabs matching sidebar sub-items. Filter pills: Todos / Planes /
Cursos / Add-ons. "+ Nuevo producto" button.

PRODUCT LIST (drag-to-reorder — use @dnd-kit/sortable):
Each product card has a collapsed and expanded state.

COLLAPSED view shows:
  - Drag handle icon (ti-grip-vertical)
  - Type badge (color-coded: plan=teal, course=purple,
    addon=amber, custom=blue)
  - Product title + price summary
  - "Visible" toggle (on/off)
  - "Destacado" toggle (marks as featured on public page)
  - Expand chevron button

EXPANDED view adds inline edit form:
  - Fields: title, subtitle, badge_text, slug (auto-generated
    from title, editable), description textarea
  - PRICING VARIANTS section:
      - Each row: label input | price input ($ prefix) |
        Stripe Price ID input | delete button
      - "+ Agregar variante" button adds a new row
      - On save, auto-create/update Stripe Price via API if
        stripe_price_id is empty
  - FEATURES CHECKLIST:
      - Each row: checkbox (included/excluded) + text input +
        delete icon
      - "+ Agregar característica" button
      - Drag to reorder features
  - "Guardar producto" + "Descartar" buttons
  - Changes save to Supabase immediately; Stripe sync happens
    async (show spinner + success toast)

SPECIAL PRODUCT TYPES:
  - type = 'course': show extra fields: 
      - "Contenido / URL" (link to Notion, PDF, or embed)
      - "Precio: Gratis" checkbox (sets price_mxn = 0,
        billing_period = 'free', no Stripe needed)
      - "Acceso: público / solo clientes activos / con compra"
  - type = 'addon': show "Cotización requerida" toggle instead 
    of price. If toggled on, hides Stripe fields and shows
    pricing_note textarea ("Ej: mano de obra + material se
    cotiza aparte")

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
ADMIN: Secciones del sitio
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

List of all site_sections rows, each showing:
  - Drag handle (sort_order controls which section appears first
    on the public landing page)
  - Section key (read-only tag, e.g. "hero", "pricing")
  - Title + subtitle preview
  - Eye icon toggle (is_visible — hides/shows on public site)
  - Edit button opens inline rich text editor
    (use react-markdown or a simple textarea with markdown support)

Clicking eye icon immediately updates is_visible in Supabase.
The public landing page re-renders based on this flag — sections
with is_visible = false are simply not rendered.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
ADMIN: Bloques del hero
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Editable list of homepage_blocks for the trust bar and stats.
Each block: icon picker (text input for Tabler icon name),
value field, title field, visible toggle.
Admin can add/remove trust items without touching code.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
PUBLIC SITE — dynamic rendering
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

CRITICAL: Refactor ALL public pages to read from Supabase
instead of hardcoded content:

/precios — reads products WHERE is_visible = true
  ORDER BY sort_order, renders pricing cards dynamically.
  Featured product (is_featured = true) gets the highlighted
  card style (teal border + badge).

/ (home) — reads site_sections WHERE is_visible = true
  ORDER BY sort_order. Renders sections in that order.
  Pricing section renders from products table.
  Trust bar renders from homepage_blocks table.

/servicios — renders products WHERE type IN ('plan','addon')
  AND is_visible = true, grouped by type.

If no products exist yet in DB, show a friendly empty state
with a link to /admin/catalog.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
STRIPE SYNC LOGIC
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

When admin saves a product_variant:
  1. If stripe_price_id is empty AND billing_period != 'free'
     AND billing_period != 'quote':
       → Call Stripe API to create a Price object
       → Save returned price.id to product_variants.stripe_price_id
  2. If stripe_price_id already exists: skip (admin edits it manually)
  3. Checkout button on public site uses variant.stripe_price_id
     to create a Stripe Checkout Session

Free products (billing_period = 'free'):
  → No Stripe involved. On "Obtener gratis" click, create a
    purchase row directly in Supabase with status = 'paid'
    and grant access to the course content immediately.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
SEED DATA (insert on first deploy)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Insert these products as starting data:

1. slug: 'identidad-corporativa', type: 'plan',
   title: 'Identidad Corporativa', price: 1200 MXN monthly,
   is_visible: true, is_featured: false, sort_order: 1

2. slug: 'redes-sociales', type: 'plan',
   title: 'Redes Sociales', price: 1800 MXN monthly,
   variant also: 'Solo Instagram' 600 MXN monthly,
   is_visible: true, sort_order: 2

3. slug: 'suite-mayor', type: 'plan',
   title: 'Suite Mayor', price: 3500 MXN monthly,
   is_visible: true, is_featured: true, sort_order: 3

4. slug: 'master-hermes-openclaw', type: 'course',
   title: 'Master: Instala tu propio Hermes / OpenClaw',
   price: 0 (free), billing_period: 'free',
   is_visible: false (hidden until Henry activates it),
   sort_order: 10

Insert site_sections: 'hero', 'trust_bar', 'pricing',
'services', 'courses', 'about', 'contact' — all visible
except 'courses' (is_visible: false until ready).

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://gutnber-bliss.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/5c90a838-736d-4cfd-a85b-c0d788f30d00).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```


# CMS dinámico para Gutnber

Voy a transformar el sitio para que **todo el contenido público se administre desde `/admin`** y se lea desde Supabase. Nada de texto/precios hardcodeados.

---

## 1. Base de datos (migración Supabase)

Creo 6 tablas nuevas (la 7ª, `purchases`, requiere `clients` que no existe aún — la dejo fuera de esta entrega; la añadimos cuando hagamos checkout real):

| Tabla | Para qué sirve |
|---|---|
| `products` | Plan, curso, addon o producto custom |
| `product_variants` | Precios múltiples por producto (mensual, anual, único) |
| `product_features` | Lista de ✓ que aparece en las tarjetas de precios |
| `product_addons` | Servicios extra ligados a un producto |
| `site_sections` | Hero, pricing, about, contact, courses… visibilidad y orden |
| `homepage_blocks` | Trust bar / stats / CTAs del home |

**RLS:**
- Lectura pública solo cuando `is_visible = true`.
- Escritura: solo admins (`has_role(auth.uid(),'admin')`).
- GRANTs explícitos a `anon` (SELECT) y `authenticated` (full).

**Seed inicial** se inserta en la misma migración:
- 4 productos (Identidad Corporativa, Redes Sociales, Suite Mayor destacado, Master Hermes/OpenClaw curso gratis oculto)
- Variantes, features y secciones (`hero`, `trust_bar`, `pricing`, `services`, `courses` oculta, `about`, `contact`)
- Trust items del homepage

---

## 2. Server functions (`createServerFn`)

Archivo `src/lib/catalog.functions.ts`:
- `listProductsPublic({ types?, onlyVisible })` — para páginas públicas (admin client + filtros).
- `listProductsAdmin()` — todos los productos con variantes/features (requiere admin).
- `upsertProduct`, `deleteProduct`, `reorderProducts`
- `upsertVariant`, `deleteVariant`
- `upsertFeature`, `deleteFeature`, `reorderFeatures`
- `listSections`, `upsertSection`, `toggleSectionVisibility`, `reorderSections`
- `listHomepageBlocks`, `upsertBlock`, `deleteBlock`, `reorderBlocks`

Todas usan `requireSupabaseAuth` + verifican rol admin para mutaciones. Las funciones públicas usan `supabaseAdmin` con filtro `is_visible = true` y SELECT explícito de columnas seguras.

**Stripe sync queda fuera de esta entrega** (requiere habilitar Stripe primero). Dejo el campo `stripe_price_id` editable manualmente; cuando habilitemos Stripe creamos `syncVariantToStripe`.

---

## 3. Admin UI

### `/admin` (rediseño)
Sidebar con secciones:
- 📊 Resumen (leads count + último contacto)
- 📇 Leads (lo actual)
- 🛒 **Catálogo** → Productos / Cursos / Add-ons
- 📄 **Secciones del sitio**
- ⭐ **Bloques del hero**

### `/admin/catalog`
- Tabs: Todos / Planes / Cursos / Add-ons
- Botón "+ Nuevo producto"
- Lista drag-to-reorder con `@dnd-kit/sortable`
- Cards colapsables (collapsed: handle, type badge, título, precio, toggles Visible/Destacado; expanded: form completo con variantes y features editables inline)
- Campos especiales según `type`:
  - `course`: URL contenido, checkbox "Gratis", select de acceso
  - `addon`: toggle "Cotización requerida" → oculta precio, muestra `pricing_note`
- Guardado inmediato + toast

### `/admin/sections`
- Lista drag-to-reorder
- Toggle 👁 visibilidad (update inmediato)
- Editor inline (textarea con soporte markdown básico) para `title`, `subtitle`, `body`

### `/admin/hero-blocks`
- Lista de bloques con icono (input texto con nombre de lucide-react icon), value, title, toggle visible, agregar/eliminar

---

## 4. Páginas públicas (refactor)

Cada página usa `ensureQueryData` + `useSuspenseQuery` con server function pública:

- **`/`** — Lee `site_sections` ordenadas, renderiza cada sección según `section_key`. Pricing y trust bar leen sus tablas. Si está oculta no se renderiza.
- **`/precios`** — `listProductsPublic({ types:['plan'] })`. Destacado = `is_featured`. Card vacío si no hay productos con link a `/admin/catalog`.
- **`/servicios`** — `listProductsPublic({ types:['plan','addon'] })` agrupados.
- **`/nosotros`, `/contacto`** — Leen su `site_section` para título/subtítulo/body editables (estructura visual se mantiene).

Empty states: si no hay datos, mensaje amigable + link admin (solo visible si `isAdmin`).

---

## 5. Detalles técnicos

- Iconos: uso **lucide-react** (ya instalado) en lugar de Tabler — el admin guarda nombres tipo `"shield-check"` y mapeo dinámico vía `dynamicIconImports`.
- Drag-and-drop: instalo `@dnd-kit/core` `@dnd-kit/sortable`.
- Markdown ligero: render con `react-markdown` (instalo) o textarea plano si prefieres menos peso — uso `react-markdown`.
- Slugs: auto-generados desde el título, editables.
- Cache invalidation: cada mutación llama `queryClient.invalidateQueries(['catalog', ...])` y `router.invalidate()`.

---

## Fuera de alcance (lo dejamos para después)

- **Stripe sync real** (necesita habilitar pagos primero).
- **Tabla `purchases`** y flujo de checkout (necesita Stripe + tabla `clients`).
- **Acceso a contenido de cursos pagados** (depende de purchases).

Te confirmo cuando termines de revisar y arranco la migración + código.

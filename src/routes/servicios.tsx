import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Globe,
  Share2,
  Megaphone,
  Palette,
  Video,
  Code2,
  Bot,
  Phone,
  Database,
  Printer,
  Check,
  X,
  Sparkles,
  ArrowRight,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { FadeIn } from "@/components/FadeIn";

export const Route = createFileRoute("/servicios")({
  head: () => ({
    meta: [
      { title: "Servicios — Gutnber" },
      {
        name: "description",
        content:
          "Webmaster, redes sociales, ads, identidad, video, IA, CRM e impresos — planes Básico y Pro con precios en MXN y USD.",
      },
      { property: "og:title", content: "Servicios — Gutnber" },
      {
        property: "og:description",
        content: "Todos los servicios digitales de Gutnber con planes Básico y Pro.",
      },
      { property: "og:url", content: "https://www.gutnber.com/servicios" },
    ],
    links: [{ rel: "canonical", href: "https://www.gutnber.com/servicios" }],
  }),
  component: ServiciosPage,
});

type FeatureType = "yes" | "no" | "pro";
type TierLabel = "Básico" | "Pro" | "Setup" | "Mensual";

type Tier = {
  label: TierLabel;
  priceMxn: number | null;
  priceUsd: number | null;
  priceText?: string;
  unit: string;
  features: { text: string; type: FeatureType }[];
};

type Service = {
  slug: string;
  section: string;
  icon: LucideIcon;
  accent: string; // tailwind text color for icon
  iconBg: string; // tailwind bg color for icon
  title: string;
  description: string;
  tiers: Tier[];
};

const services: Service[] = [
  {
    slug: "webmaster-mantenimiento",
    section: "Mantenimiento Web",
    icon: Globe,
    accent: "text-emerald-600 dark:text-emerald-400",
    iconBg: "bg-emerald-500/10",
    title: "Webmaster / Mantenimiento de Sitio",
    description: "Mantenimiento mensual continuo con soporte técnico directo.",
    tiers: [
      {
        label: "Básico",
        priceMxn: 1500,
        priceUsd: 75,
        unit: "por mes",
        features: [
          { text: "1 backup semanal", type: "yes" },
          { text: "Actualizaciones de plugins / CMS", type: "yes" },
          { text: "Monitoreo de uptime", type: "yes" },
          { text: "Reporte mensual básico", type: "yes" },
          { text: "Optimización de velocidad", type: "no" },
          { text: "Soporte prioritario", type: "no" },
        ],
      },
      {
        label: "Pro",
        priceMxn: 3500,
        priceUsd: 175,
        unit: "por mes",
        features: [
          { text: "Backups diarios + offsite", type: "yes" },
          { text: "Actualizaciones + revisión de conflictos", type: "yes" },
          { text: "Monitoreo 24/7 + alertas", type: "yes" },
          { text: "Reporte mensual detallado", type: "yes" },
          { text: "Optimización de velocidad / Core Web Vitals", type: "pro" },
          { text: "Soporte prioritario mismo día", type: "pro" },
        ],
      },
    ],
  },
  {
    slug: "social-media-management",
    section: "Marketing & Redes Sociales",
    icon: Share2,
    accent: "text-amber-600 dark:text-amber-400",
    iconBg: "bg-amber-500/10",
    title: "Social Media Management",
    description: "Estrategia, creación de contenido y publicación en Meta Business Suite.",
    tiers: [
      {
        label: "Básico",
        priceMxn: 4500,
        priceUsd: 225,
        unit: "por mes",
        features: [
          { text: "1 plataforma (Facebook o IG)", type: "yes" },
          { text: "8 publicaciones al mes", type: "yes" },
          { text: "Diseño gráfico estático", type: "yes" },
          { text: "Calendarización y publicación", type: "yes" },
          { text: "Reels / video content", type: "no" },
          { text: "Gestión de mensajes y comentarios", type: "no" },
          { text: "Reporte de métricas", type: "no" },
        ],
      },
      {
        label: "Pro",
        priceMxn: 9500,
        priceUsd: 475,
        unit: "por mes",
        features: [
          { text: "2 plataformas (Facebook + IG)", type: "yes" },
          { text: "16–20 publicaciones al mes", type: "yes" },
          { text: "Diseño estático + motion graphics", type: "yes" },
          { text: "Calendarización y publicación", type: "yes" },
          { text: "2–4 Reels editados al mes", type: "pro" },
          { text: "Gestión de mensajes y comentarios", type: "pro" },
          { text: "Reporte mensual de métricas", type: "pro" },
        ],
      },
    ],
  },
  {
    slug: "ads-management",
    section: "Marketing & Redes Sociales",
    icon: Megaphone,
    accent: "text-amber-600 dark:text-amber-400",
    iconBg: "bg-amber-500/10",
    title: "Google Ads + Meta Ads Management",
    description: "Gestión de campañas. Inversión publicitaria aparte, directo a la plataforma.",
    tiers: [
      {
        label: "Básico",
        priceMxn: 4500,
        priceUsd: 225,
        unit: "por mes",
        features: [
          { text: "1 plataforma (Google o Meta)", type: "yes" },
          { text: "Hasta 2 campañas activas", type: "yes" },
          { text: "Setup inicial + configuración", type: "yes" },
          { text: "Reporte mensual básico", type: "yes" },
          { text: "A/B testing de creativos", type: "no" },
          { text: "Remarketing / audiencias personalizadas", type: "no" },
        ],
      },
      {
        label: "Pro",
        priceMxn: 9500,
        priceUsd: 475,
        unit: "por mes",
        features: [
          { text: "Google + Meta simultáneamente", type: "yes" },
          { text: "Hasta 5 campañas activas", type: "yes" },
          { text: "Setup + optimización continua", type: "yes" },
          { text: "Reporte quincenal + dashboard", type: "yes" },
          { text: "A/B testing de creativos", type: "pro" },
          { text: "Remarketing + lookalike audiences", type: "pro" },
        ],
      },
    ],
  },
  {
    slug: "identidad-corporativa-pack",
    section: "Diseño & Identidad",
    icon: Palette,
    accent: "text-violet-600 dark:text-violet-400",
    iconBg: "bg-violet-500/10",
    title: "Identidad Corporativa",
    description: "Diseño de marca completo hasta lograr tu visión. Pago único.",
    tiers: [
      {
        label: "Básico",
        priceMxn: 4500,
        priceUsd: 225,
        unit: "único",
        features: [
          { text: "Logotipo (hasta 3 propuestas)", type: "yes" },
          { text: "Paleta de colores + tipografías", type: "yes" },
          { text: "Tarjeta de presentación digital", type: "yes" },
          { text: "Entrega en PNG / PDF", type: "yes" },
          { text: "Manual de marca", type: "no" },
          { text: "Variantes de logo + usos", type: "no" },
          { text: "Archivos fuente editables", type: "no" },
        ],
      },
      {
        label: "Pro",
        priceMxn: 12000,
        priceUsd: 600,
        unit: "único",
        features: [
          { text: "Logotipo ilimitado hasta aprobar", type: "yes" },
          { text: "Paleta de colores + tipografías", type: "yes" },
          { text: "Tarjetas + firma de email + papelería", type: "yes" },
          { text: "Archivos PNG / PDF / SVG", type: "yes" },
          { text: "Manual de marca digital completo", type: "pro" },
          { text: "Variantes: horizontal, vertical, ícono", type: "pro" },
          { text: "Archivos fuente AI / Figma editables", type: "pro" },
        ],
      },
    ],
  },
  {
    slug: "video-ai-media",
    section: "Contenido & Video",
    icon: Video,
    accent: "text-rose-600 dark:text-rose-400",
    iconBg: "bg-rose-500/10",
    title: "Video Editing + AI Media",
    description: "Edición profesional mensual + generación de assets visuales con IA.",
    tiers: [
      {
        label: "Básico",
        priceMxn: 5500,
        priceUsd: 275,
        unit: "por mes",
        features: [
          { text: "4 reels / shorts editados", type: "yes" },
          { text: "Subtítulos + música", type: "yes" },
          { text: "4 thumbnails con IA", type: "yes" },
          { text: "Motion graphics / animaciones", type: "no" },
          { text: "Presentaciones animadas", type: "no" },
          { text: "AI image assets ilimitados", type: "no" },
        ],
      },
      {
        label: "Pro",
        priceMxn: 12000,
        priceUsd: 600,
        unit: "por mes",
        features: [
          { text: "8–12 reels / shorts editados", type: "yes" },
          { text: "Subtítulos + música + color grade", type: "yes" },
          { text: "Thumbnails + banners ilimitados", type: "yes" },
          { text: "Motion graphics + intro de marca", type: "pro" },
          { text: "1 presentación animada al mes", type: "pro" },
          { text: "AI image assets bajo demanda", type: "pro" },
        ],
      },
    ],
  },
  {
    slug: "web-design-onetime",
    section: "Desarrollo Web",
    icon: Code2,
    accent: "text-sky-600 dark:text-sky-400",
    iconBg: "bg-sky-500/10",
    title: "Diseño y Desarrollo Web",
    description: "Sitio responsivo, SEO y velocidad optimizada. Sin renta mensual obligatoria.",
    tiers: [
      {
        label: "Básico",
        priceMxn: 8500,
        priceUsd: 425,
        unit: "único",
        features: [
          { text: "Landing page o sitio hasta 5 páginas", type: "yes" },
          { text: "Diseño responsivo mobile-first", type: "yes" },
          { text: "SEO on-page básico", type: "yes" },
          { text: "Formulario de contacto", type: "yes" },
          { text: "Blog / CMS editable", type: "no" },
          { text: "Integraciones (CRM, WhatsApp, Chat)", type: "no" },
          { text: "Multilenguaje ES/EN", type: "no" },
        ],
      },
      {
        label: "Pro",
        priceMxn: 22000,
        priceUsd: 1100,
        unit: "único",
        features: [
          { text: "Sitio corporativo hasta 10 páginas", type: "yes" },
          { text: "Diseño responsivo + animaciones", type: "yes" },
          { text: "SEO técnico + velocidad optimizada", type: "yes" },
          { text: "Formularios + Google Analytics", type: "yes" },
          { text: "Blog / CMS editable por el cliente", type: "pro" },
          { text: "Integraciones: CRM, WhatsApp, Chat", type: "pro" },
          { text: "Versión bilingüe ES/EN", type: "pro" },
        ],
      },
    ],
  },
  {
    slug: "ai-agent-chatbot",
    section: "IA & Automatización",
    icon: Bot,
    accent: "text-emerald-600 dark:text-emerald-400",
    iconBg: "bg-emerald-500/10",
    title: "AI Agent / Chatbot",
    description: "Agente personalizado con atención 24/7 e integración con CRM o WhatsApp.",
    tiers: [
      {
        label: "Básico",
        priceMxn: 8500,
        priceUsd: 425,
        unit: "único",
        features: [
          { text: "Chatbot con flujos predefinidos", type: "yes" },
          { text: "Integración WhatsApp o web", type: "yes" },
          { text: "Captura y clasificación de leads", type: "yes" },
          { text: "Hasta 3 flujos de conversación", type: "yes" },
          { text: "IA generativa (GPT / LLM)", type: "no" },
          { text: "Integración con CRM", type: "no" },
          { text: "Entrenamiento con datos del negocio", type: "no" },
        ],
      },
      {
        label: "Pro",
        priceMxn: 18000,
        priceUsd: 900,
        unit: "único",
        features: [
          { text: "Agente IA con LLM (lenguaje natural)", type: "yes" },
          { text: "WhatsApp + web + Facebook", type: "yes" },
          { text: "Captura, clasificación y seguimiento", type: "yes" },
          { text: "Flujos ilimitados", type: "yes" },
          { text: "IA generativa entrenada en tu negocio", type: "pro" },
          { text: "Integración CRM (GoHighLevel / HubSpot)", type: "pro" },
          { text: "Panel de análisis de conversaciones", type: "pro" },
        ],
      },
    ],
  },
  {
    slug: "ai-voice-autodialer",
    section: "IA & Automatización",
    icon: Phone,
    accent: "text-emerald-600 dark:text-emerald-400",
    iconBg: "bg-emerald-500/10",
    title: "AI Voice + Auto Dialer",
    description: "Asistente de voz con IA + marcador automático para leads, citas y cobranza.",
    tiers: [
      {
        label: "Setup",
        priceMxn: 12000,
        priceUsd: 600,
        unit: "único",
        features: [
          { text: "Configuración del asistente de voz", type: "yes" },
          { text: "1 campaña de marcado automático", type: "yes" },
          { text: "Guión + entrenamiento inicial", type: "yes" },
          { text: "Integración con tu número actual", type: "yes" },
        ],
      },
      {
        label: "Mensual",
        priceMxn: null,
        priceUsd: null,
        priceText: "Cotizar",
        unit: "según volumen",
        features: [
          { text: "Operación mensual continua", type: "yes" },
          { text: "Campañas activas ilimitadas", type: "yes" },
          { text: "Actualización de guiones", type: "yes" },
          { text: "Reporte de llamadas + conversiones", type: "pro" },
        ],
      },
    ],
  },
  {
    slug: "crm-integrations",
    section: "IA & Automatización",
    icon: Database,
    accent: "text-violet-600 dark:text-violet-400",
    iconBg: "bg-violet-500/10",
    title: "CRM Integrations",
    description: "Implementación completa: pipeline, automatizaciones y captura de leads.",
    tiers: [
      {
        label: "Básico",
        priceMxn: 6500,
        priceUsd: 325,
        unit: "único",
        features: [
          { text: "Setup de CRM (GoHighLevel)", type: "yes" },
          { text: "Pipeline de ventas básico", type: "yes" },
          { text: "Formulario de captura + integración web", type: "yes" },
          { text: "Capacitación básica (1 sesión)", type: "yes" },
          { text: "Automatizaciones de seguimiento", type: "no" },
          { text: "Integración con WhatsApp / email", type: "no" },
        ],
      },
      {
        label: "Pro",
        priceMxn: 15000,
        priceUsd: 750,
        unit: "único",
        features: [
          { text: "Setup completo GoHighLevel", type: "yes" },
          { text: "Pipeline multi-etapa personalizado", type: "yes" },
          { text: "Formularios + landing pages integradas", type: "yes" },
          { text: "Capacitación completa (3 sesiones)", type: "yes" },
          { text: "Automatizaciones: SMS, email, WhatsApp", type: "pro" },
          { text: "Reportes de conversión + dashboard", type: "pro" },
        ],
      },
    ],
  },
  {
    slug: "print-production",
    section: "Producción Física",
    icon: Printer,
    accent: "text-orange-600 dark:text-orange-400",
    iconBg: "bg-orange-500/10",
    title: "Print Production",
    description: "Diseño y producción física. Mano de obra incluida; material según volumen.",
    tiers: [
      {
        label: "Básico",
        priceMxn: 1500,
        priceUsd: 75,
        unit: "único",
        features: [
          { text: "Diseño de 1 pieza (tarjeta o volante)", type: "yes" },
          { text: "Archivo listo para impresión", type: "yes" },
          { text: "Hasta 2 revisiones", type: "yes" },
          { text: "Supervisión de producción", type: "no" },
          { text: "Kit multi-piezas", type: "no" },
        ],
      },
      {
        label: "Pro",
        priceMxn: 3500,
        priceUsd: 175,
        unit: "único",
        features: [
          { text: "Kit completo: tarjeta + lona + bannerín", type: "yes" },
          { text: "Archivos listos para impresión", type: "yes" },
          { text: "Revisiones ilimitadas", type: "yes" },
          { text: "Coordinación con proveedor de impresión", type: "pro" },
          { text: "Supervisión de producción", type: "pro" },
        ],
      },
    ],
  },
];

function groupBySection(items: Service[]): { section: string; items: Service[] }[] {
  const map = new Map<string, Service[]>();
  for (const s of items) {
    if (!map.has(s.section)) map.set(s.section, []);
    map.get(s.section)!.push(s);
  }
  return Array.from(map, ([section, items]) => ({ section, items }));
}

function FeatureIcon({ type }: { type: FeatureType }) {
  if (type === "no")
    return <X className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground/40" aria-hidden />;
  if (type === "pro")
    return <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-violet-500" aria-hidden />;
  return <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" aria-hidden />;
}

function TierBlock({ tier, isPro }: { tier: Tier; isPro: boolean }) {
  return (
    <div
      className={`flex flex-col gap-4 p-5 sm:p-6 ${
        isPro ? "bg-emerald-500/[0.04]" : ""
      }`}
    >
      <div className="flex items-baseline justify-between gap-3">
        <span
          className={`text-[10px] font-semibold uppercase tracking-[0.14em] ${
            isPro ? "text-emerald-600 dark:text-emerald-400" : "text-muted-foreground"
          }`}
        >
          {tier.label}
        </span>
        <div className="text-right">
          <div
            className={`text-xl font-semibold leading-none ${
              isPro ? "text-emerald-600 dark:text-emerald-400" : "text-foreground"
            }`}
          >
            {tier.priceText ?? `$${tier.priceMxn?.toLocaleString("es-MX")}`}
          </div>
          {tier.priceUsd !== null ? (
            <div className="mt-1 text-[11px] text-muted-foreground">
              ≈ USD ${tier.priceUsd.toLocaleString("en-US")}
            </div>
          ) : (
            <div className="mt-1 text-[11px] text-muted-foreground">{tier.unit}</div>
          )}
          {tier.priceUsd !== null && (
            <div className="mt-0.5 text-[10px] uppercase tracking-wider text-muted-foreground/80">
              {tier.unit}
            </div>
          )}
        </div>
      </div>
      <ul className="flex flex-col gap-2">
        {tier.features.map((f, i) => (
          <li key={i} className="flex items-start gap-2 text-[13px] leading-snug text-muted-foreground">
            <FeatureIcon type={f.type} />
            <span className={f.type === "no" ? "opacity-60" : ""}>{f.text}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function ServiceCard({ service }: { service: Service }) {
  const Icon = service.icon;
  return (
    <article className="overflow-hidden rounded-2xl border border-border/60 bg-card transition-colors hover:border-border">
      <header className="flex items-start gap-3 p-5 sm:p-6">
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${service.iconBg} ${service.accent}`}
        >
          <Icon className="h-5 w-5" />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="text-base font-semibold leading-tight text-card-foreground">
            {service.title}
          </h3>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
            {service.description}
          </p>
        </div>
      </header>
      <div className="grid border-t border-border/60 sm:grid-cols-2 sm:divide-x sm:divide-border/60">
        {service.tiers.map((t, i) => (
          <TierBlock
            key={t.label}
            tier={t}
            isPro={t.label === "Pro" || (i === 1 && service.tiers.length === 2)}
          />
        ))}
      </div>
    </article>
  );
}

function ServiciosPage() {
  const grouped = groupBySection(services);

  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
      <FadeIn>
        <div className="text-center">
          <h1 className="text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl">
            Servicios digitales con planes claros
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground">
            Cada servicio en dos versiones — Básico y Pro — con precios en MXN y su equivalente
            aproximado en USD. Sin sorpresas, sin letras chiquitas.
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-4 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <Check className="h-3.5 w-3.5 text-emerald-500" /> Incluido
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-violet-500" /> Exclusivo Pro
            </span>
            <span className="inline-flex items-center gap-1.5">
              <X className="h-3.5 w-3.5 text-muted-foreground/50" /> No incluido
            </span>
          </div>
        </div>
      </FadeIn>

      <div className="mt-14 space-y-12">
        {grouped.map(({ section, items }, gi) => (
          <FadeIn key={section} delay={gi * 0.05}>
            <section>
              <h2 className="mb-5 text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                {section}
              </h2>
              <div className="grid gap-5 lg:grid-cols-2">
                {items.map((s) => (
                  <ServiceCard key={s.slug} service={s} />
                ))}
              </div>
            </section>
          </FadeIn>
        ))}
      </div>

      <FadeIn>
        <div className="mt-20 rounded-2xl border border-border/60 bg-card p-8 text-center sm:p-12">
          <h2 className="text-2xl font-bold text-foreground">¿Algo a la medida?</h2>
          <p className="mx-auto mt-2 max-w-xl text-muted-foreground">
            Combinamos servicios, ajustamos volúmenes y armamos un paquete que sí encaje con tu
            negocio.
          </p>
          <Button asChild size="lg" className="mt-6">
            <Link to="/contacto">
              Contactar <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
          <p className="mt-3 text-xs text-muted-foreground">
            Conversión USD aproximada a 1 USD ≈ 20 MXN. El precio final se factura en MXN.
          </p>
        </div>
      </FadeIn>
    </div>
  );
}

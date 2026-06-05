import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  Globe,
  Share2,
  Palette,
  Video,
  Bot,
  Phone,
  Database,
  Printer,
  Code2,
  Megaphone,
  ArrowRight,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { FadeIn } from "@/components/FadeIn";
import { listVisibleProductsByTypes, type ProductFull } from "@/lib/catalog-api";
import { useAuth } from "@/hooks/use-auth";
import { createCheckoutSession } from "@/lib/billing.functions";

export const Route = createFileRoute("/servicios")({
  head: () => ({
    meta: [
      { title: "Servicios — Gutnber" },
      { name: "description", content: "Webmaster, redes sociales, identidad corporativa, video, IA, CRM y más — servicios digitales desde Ensenada, BC." },
      { property: "og:title", content: "Servicios — Gutnber" },
      { property: "og:description", content: "Todos los servicios digitales de Gutnber en un solo lugar." },
      { property: "og:url", content: "https://www.gutnber.com/servicios" },
    ],
    links: [
      { rel: "canonical", href: "https://www.gutnber.com/servicios" },
    ],
  }),
  component: ServiciosPage,
});

const services: Array<{
  slug: string;
  icon: typeof Globe;
  title: string;
  description: string;
  useCases: string[];
}> = [
  {
    slug: "webmaster-mantenimiento",
    icon: Globe,
    title: "Webmaster / Mantenimiento de Sitios",
    description:
      "Tu sitio web siempre vivo, seguro y actualizado. Mantenimiento continuo, backups, actualizaciones de seguridad, optimización de velocidad y soporte técnico directo.",
    useCases: ["Sitios corporativos", "Landing pages", "E-commerce básico", "Portafolios"],
  },
  {
    slug: "social-media-management",
    icon: Share2,
    title: "Social Media Management",
    description:
      "Gestión completa de tu presencia en redes sociales. Desde la creación de contenido hasta la respuesta a mensajes. Estrategia orgánica + opción de publicidad paga.",
    useCases: ["Facebook e Instagram", "Meta Business Suite", "Creación de correos corporativos"],
  },
  {
    slug: "identidad-corporativa-pack",
    icon: Palette,
    title: "Identidad Corporativa y Diseño",
    description:
      "Diseños ilimitados hasta lograr tu visión. Logotipo, paleta de colores, tipografías, tarjetas de presentación y manual de marca.",
    useCases: ["Rebranding completo", "Material promocional", "Packaging y etiquetas"],
  },
  {
    slug: "video-ai-media",
    icon: Video,
    title: "Video Editing + AI Media Generation",
    description:
      "Edición profesional de video y generación de assets visuales con inteligencia artificial. Reels, TikToks, videos corporativos y presentaciones animadas.",
    useCases: ["Reels y Shorts", "Videos corporativos", "Presentaciones animadas", "Thumbnails con IA"],
  },
  {
    slug: "ai-agent-chatbot",
    icon: Bot,
    title: "AI Agents Installation",
    description:
      "Instalación de agentes de inteligencia artificial personalizados para tu negocio. Bots de atención al cliente, clasificación de leads y respuestas automáticas.",
    useCases: ["Chatbots para sitio web", "Respuestas automáticas", "Clasificación de leads", "Integración con CRM"],
  },
  {
    slug: "ai-voice-autodialer",
    icon: Phone,
    title: "AI Voice + Auto Dialers",
    description:
      "Asistente virtual con IA para hacer y recibir llamadas. Marcador automático que contacta a tus leads y agenda citas sin intervención humana.",
    useCases: ["Follow-up por teléfono", "Confirmación de citas", "Cobranza amigable", "Encuestas telefónicas"],
  },
  {
    slug: "crm-integrations",
    icon: Database,
    title: "CRM Integrations (GoHighLevel, n8n, Airtable)",
    description:
      "Implementación e integración de sistemas CRM para que tu negocio nunca pierda un lead. GoHighLevel, n8n para automatizaciones y Airtable para bases flexibles.",
    useCases: ["Pipeline de ventas", "Automatización de marketing", "Gestión de proyectos", "Bases de datos"],
  },
  {
    slug: "print-production",
    icon: Printer,
    title: "Corporate Identity + Print Production",
    description:
      "Diseño y producción física: camisetas, lonas impresas, marcos, banderines y tarjetas de presentación. Mano de obra incluida; material según cotización.",
    useCases: ["Lonas y pancartas", "Uniformes y camisetas", "Material punto de venta", "Señalización"],
  },
  {
    slug: "web-design-onetime",
    icon: Code2,
    title: "Diseño y Desarrollo Web",
    description:
      "Sitios web profesionales en pago único. Diseño responsivo, optimización SEO técnica y formularios integrados con WhatsApp.",
    useCases: ["Landing pages", "Sitios corporativos", "Portafolios", "Catálogos online"],
  },
  {
    slug: "ads-management",
    icon: Megaphone,
    title: "Google Ads + Meta Ads Management",
    description:
      "Gestión profesional de campañas pagadas en Google y Meta. Configuración, optimización semanal, A/B testing y reportes mensuales de ROI.",
    useCases: ["Captación de leads", "Ventas e-commerce", "Tráfico local", "Remarketing"],
  },
];

function formatVariant(v: ProductFull["variants"][number]): string {
  if (v.billing_period === "quote" || (v.price_mxn ?? 0) === 0) return "Cotización";
  const price = `$${(v.price_mxn ?? 0).toLocaleString("es-MX")}`;
  if (v.billing_period === "monthly") return `${price} MXN/mes`;
  if (v.billing_period === "annual") return `${price} MXN/año`;
  return `${price} MXN`;
}

function ServiciosPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const checkout = useServerFn(createCheckoutSession);
  const [loadingId, setLoadingId] = useState<string | null>(null);

  const { data: products = [] } = useQuery({
    queryKey: ["addon-products"],
    queryFn: () => listVisibleProductsByTypes(["addon"]),
  });

  const productBySlug = new Map(products.map((p) => [p.slug, p]));

  const handleBuy = async (variantId: string, variantPeriod: string) => {
    if (variantPeriod === "quote") {
      navigate({ to: "/contacto" });
      return;
    }
    if (!user) {
      navigate({ to: "/login", search: { redirect: "/servicios" } });
      return;
    }
    setLoadingId(variantId);
    try {
      const { url } = await checkout({ data: { variantId } });
      if (url) window.location.assign(url);
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setLoadingId(null);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <FadeIn>
        <div className="text-center">
          <h1 className="text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl">
            Servicios digitales completos
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground">
            Todo lo que tu negocio necesita para crecer en línea, bajo un mismo techo familiar.
          </p>
        </div>
      </FadeIn>

      <div className="mt-12 grid gap-6 md:grid-cols-2">
        {services.map((s, i) => {
          const product = productBySlug.get(s.slug);
          const variants = product?.variants ?? [];
          const sortedVariants = [...variants].sort((a, b) => a.sort_order - b.sort_order);

          return (
            <FadeIn key={s.slug} delay={i * 0.06}>
              <div className="flex h-full flex-col rounded-xl border border-border/50 bg-card p-6 transition-all hover:border-primary/20 hover:shadow-md sm:p-8">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <s.icon className="h-5 w-5" />
                  </div>
                  <h2 className="text-lg font-bold text-card-foreground">{s.title}</h2>
                </div>
                <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                  {s.description}
                </p>
                <div className="mt-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Casos de uso
                  </p>
                  <ul className="mt-2 flex flex-wrap gap-2">
                    {s.useCases.map((uc, j) => (
                      <li
                        key={j}
                        className="rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground"
                      >
                        {uc}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 flex flex-1 flex-col justify-end gap-2">
                  {sortedVariants.length > 0 ? (
                    <>
                      {sortedVariants.map((v) => {
                        const isQuote = v.billing_period === "quote" || (v.price_mxn ?? 0) === 0;
                        return (
                          <Button
                            key={v.id}
                            size="sm"
                            variant={v.is_default ? "default" : "outline"}
                            disabled={loadingId === v.id}
                            onClick={() => handleBuy(v.id, v.billing_period)}
                          >
                            {loadingId === v.id ? (
                              <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" />
                            ) : null}
                            {isQuote
                              ? `${v.label ?? "Cotización"} — Contactar`
                              : `${v.label ?? "Comprar"} — ${formatVariant(v)}`}
                          </Button>
                        );
                      })}
                      <Button asChild size="sm" variant="ghost">
                        <Link to="/contacto">¿Necesitas algo a la medida?</Link>
                      </Button>
                    </>
                  ) : (
                    <Button asChild size="sm" variant="outline">
                      <Link to="/contacto">Cotización a medida</Link>
                    </Button>
                  )}
                </div>
              </div>
            </FadeIn>
          );
        })}
      </div>

      <FadeIn>
        <div className="mt-16 text-center">
          <h2 className="text-2xl font-bold text-foreground">
            ¿No encuentras lo que buscas?
          </h2>
          <p className="mt-2 text-muted-foreground">
            Contáctanos y platiquemos de tu proyecto. Siempre encontramos una solución.
          </p>
          <Button asChild size="lg" className="mt-6">
            <Link to="/contacto">
              Contactar <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </FadeIn>
    </div>
  );
}

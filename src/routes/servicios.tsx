import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Globe,
  Share2,
  Palette,
  Video,
  Bot,
  Phone,
  Database,
  Printer,
  ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { FadeIn } from "@/components/FadeIn";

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

const services = [
  {
    icon: Globe,
    title: "Webmaster / Mantenimiento de Sitios",
    description:
      "Tu sitio web siempre vivo, seguro y actualizado. Mantenimiento continuo, backups, actualizaciones de seguridad, optimización de velocidad y soporte técnico directo.",
    useCases: [
      "Sitios corporativos",
      "Landing pages de campañas",
      "E-commerce básico",
      "Portafolios profesionales",
    ],
  },
  {
    icon: Share2,
    title: "Social Media Management",
    description:
      "Gestión completa de tu presencia en redes sociales. Desde la creación de contenido hasta la respuesta a mensajes. Estrategia orgánica + opción de publicidad paga (recomendada).",
    useCases: [
      "Facebook e Instagram",
      "Meta Business Suite",
      "Google Ads",
      "Creación de correos corporativos",
    ],
  },
  {
    icon: Palette,
    title: "Identidad Corporativa y Diseño",
    description:
      "Diseños ilimitados hasta lograr tu visión. Logotipo, paleta de colores, tipografías, tarjetas de presentación, lonas, pancartas, panfletos, letreros luminosos, flyers y banderines.",
    useCases: [
      "Rebranding completo",
      "Material promocional",
      "Señalización para negocios",
      "Packaging y etiquetas",
    ],
  },
  {
    icon: Video,
    title: "Video Editing + AI Media Generation",
    description:
      "Edición profesional de video y generación de assets visuales con inteligencia artificial. Reels, TikToks, videos corporativos, presentaciones animadas y contenido para redes.",
    useCases: [
      "Reels y Shorts",
      "Videos corporativos",
      "Presentaciones animadas",
      "Thumbnails y banners con IA",
    ],
  },
  {
    icon: Bot,
    title: "AI Agents Installation",
    description:
      "Instalación de agentes de inteligencia artificial personalizados para tu negocio. Bots de atención al cliente, clasificación de leads, respuestas automáticas y más.",
    useCases: [
      "Chatbots para sitio web",
      "Respuestas automáticas en redes",
      "Clasificación de leads",
      "Integración con CRM",
    ],
  },
  {
    icon: Phone,
    title: "AI Voice + Auto Dialers",
    description:
      "Asistente virtual con IA para hacer y recibir llamadas. Marcador automático (Auto Dialer) que contacta a tus leads y agenda citas sin intervención humana.",
    useCases: [
      "Follow-up de leads por teléfono",
      "Confirmación de citas",
      "Cobranza amigable",
      "Encuestas telefónicas automatizadas",
    ],
  },
  {
    icon: Database,
    title: "CRM Integrations (GoHighLevel, n8n, Airtable)",
    description:
      "Implementación e integración de sistemas CRM para que tu negocio nunca pierda un lead. GoHighLevel, n8n para automatizaciones avanzadas, Airtable para bases de datos flexibles.",
    useCases: [
      "Pipeline de ventas",
      "Automatización de marketing",
      "Gestión de proyectos",
      "Bases de datos personalizadas",
    ],
  },
  {
    icon: Printer,
    title: "Corporate Identity + Print Production",
    description:
      "Diseño y producción física: camisetas, lonas impresas, marcos, banderines, tarjetas de presentación y todo el material impreso que tu negocio necesita. Mano de obra + material cotizado aparte.",
    useCases: [
      "Lonas y pancartas para eventos",
      "Uniformes y camisetas",
      "Material punto de venta",
      "Señalización interior y exterior",
    ],
  },
];

function ServiciosPage() {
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
        {services.map((s, i) => (
          <FadeIn key={i} delay={i * 0.06}>
            <div className="rounded-xl border border-border/50 bg-card p-6 transition-all hover:border-primary/20 hover:shadow-md sm:p-8">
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
              <div className="mt-6 flex flex-wrap gap-3">
                <Button asChild size="sm">
                  <Link to="/precios">
                    Ver planes y comprar <ArrowRight className="ml-2 h-3.5 w-3.5" />
                  </Link>
                </Button>
                <Button asChild size="sm" variant="outline">
                  <Link to="/contacto">Cotización a medida</Link>
                </Button>
              </div>
            </div>
          </FadeIn>
        ))}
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

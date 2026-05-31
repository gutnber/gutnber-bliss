import { createFileRoute, Link } from "@tanstack/react-router";
import { Star, Check, X, ArrowRight, Zap, Palette, Crown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FadeIn } from "@/components/FadeIn";

export const Route = createFileRoute("/precios")({
  head: () => ({
    meta: [
      { title: "Planes y Precios — Gutnber" },
      { name: "description", content: "Planes de suscripción mensual para identidad corporativa, redes sociales y Suite Mayor con CRM e IA." },
      { property: "og:title", content: "Planes y Precios — Gutnber" },
      { property: "og:description", content: "Suscripciones mensuales sin contratos forzosos." },
    ],
  }),
  component: PreciosPage,
});

type Feature = { text: string; included: boolean; note?: string };

const plans = [
  {
    icon: Palette,
    name: "Identidad Corporativa",
    price: "$1,200",
    period: "MXN/mes",
    description: "Diseños ilimitados de identidad corporativa hasta alcanzar la visión del cliente.",
    features: [
      { text: "Logotipo, paleta de colores, tipografías", included: true },
      { text: "Tarjetas de presentación", included: true },
      { text: "Lonas, pancartas, panfletos", included: true },
      { text: "Letreros luminosos, flyers, banderines", included: true },
      { text: "Diseño y digitalización incluidos", included: true },
      { text: "Mano de obra de impresión y materiales físicos", included: false, note: "Cotización aparte" },
    ] as Feature[],
    cta: "Elegir Identidad",
  },
  {
    icon: Zap,
    name: "Redes Sociales",
    price: "$1,800",
    period: "MXN/mes",
    description: "Gestión completa de tu presencia digital. También disponible en versión Instagram-only.",
    features: [
      { text: "Facebook, Instagram, correos y websites", included: true },
      { text: "Planeación semanal con planner", included: true },
      { text: "Estrategia orgánica incluida", included: true },
      { text: "Opción de publicidad paga (recomendada)", included: true },
      { text: "Meta Business Suite y Google Ads", included: true },
      { text: "Presupuesto de anuncios", included: false, note: "Presupuesto aparte" },
    ] as Feature[],
    variants: [{ label: "Solo Instagram", price: "$600 MXN/mes" }],
    cta: "Elegir Redes",
  },
  {
    icon: Crown,
    name: "Suite Mayor",
    price: "$3,500",
    period: "MXN/mes",
    featured: true,
    description: "Todo lo anterior + CRM GoHighLevel, automatizaciones y AI Voice. La experiencia completa.",
    features: [
      { text: "Todo lo de los planes anteriores", included: true },
      { text: "CRM GoHighLevel ($97 USD/mes incluido)", included: true },
      { text: "Automatizaciones: SMS, email y llamadas", included: true },
      { text: "Asistente virtual con IA (AI Voice)", included: true },
      { text: "Marcador automático (Auto Dialer)", included: true },
      { text: "Integraciones con sistemas existentes", included: true },
    ] as Feature[],
    note: "Si decides salir, tu CRM continúa funcionando bajo tu propia cuenta de GHL.",
    cta: "Elegir Suite Mayor",
  },
];

const addons = [
  { title: "Edición de video y generación de media assets con IA", note: "Cotización aparte" },
  { title: "Fotografía de producto y mejora con IA", note: "Cotización aparte" },
  { title: "Instalación de Agentes IA personalizados", note: "Cotización aparte" },
  { title: "Integración de sistemas CRM externos (n8n, Airtable, etc.)", note: "Cotización aparte" },
  { title: "Producción física: camisetas, lonas impresas, marcos, banderines", note: "Mano de obra + material cotizado aparte" },
];

function PreciosPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <FadeIn>
        <div className="text-center">
          <h1 className="text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl">
            Planes simples, resultados poderosos
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground">
            Suscripciones mensuales en pesos mexicanos. Sin contratos forzosos. Cancela cuando quieras.
          </p>
        </div>
      </FadeIn>

      <div className="mt-12 grid gap-6 lg:grid-cols-3">
        {plans.map((plan, i) => (
          <FadeIn key={i} delay={i * 0.1}>
            <div
              className={`relative flex flex-col rounded-2xl border p-6 sm:p-8 ${
                plan.featured
                  ? "border-primary bg-primary/5 shadow-xl"
                  : "border-border/50 bg-card"
              }`}
            >
              {plan.featured && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-accent px-3 py-1 text-xs font-bold text-accent-foreground">
                  Más completo
                </span>
              )}
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <plan.icon className="h-5 w-5" />
              </div>
              <h2 className="mt-4 text-xl font-bold text-foreground">{plan.name}</h2>
              <p className="mt-2 text-sm text-muted-foreground">{plan.description}</p>
              <div className="mt-4 flex items-baseline gap-1">
                <span className="text-4xl font-extrabold tracking-tight text-foreground">
                  {plan.price}
                </span>
                <span className="text-sm text-muted-foreground">{plan.period}</span>
              </div>

              {plan.variants && (
                <div className="mt-2 rounded-lg bg-secondary/60 px-3 py-2 text-xs text-muted-foreground">
                  También: <span className="font-semibold text-foreground">{plan.variants[0].label}</span> —{" "}
                  {plan.variants[0].price}
                </div>
              )}

              <ul className="mt-6 flex-1 space-y-3">
                {plan.features.map((f, j) => (
                  <li key={j} className="flex items-start gap-2 text-sm">
                    {f.included ? (
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                    ) : (
                      <X className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground/50" />
                    )}
                    <span className={f.included ? "text-foreground" : "text-muted-foreground/70 line-through"}>
                      {f.text}
                    </span>
                    {f.note && (
                      <span className="ml-auto shrink-0 rounded bg-accent/10 px-1.5 py-0.5 text-xs text-accent-foreground">
                        {f.note}
                      </span>
                    )}
                  </li>
                ))}
              </ul>

              {plan.note && (
                <p className="mt-4 text-xs text-muted-foreground">{plan.note}</p>
              )}

              <Button
                asChild
                className="mt-6 w-full"
                variant={plan.featured ? "default" : "outline"}
              >
                <Link to="/contacto">
                  {plan.cta} <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>
          </FadeIn>
        ))}
      </div>

      {/* Add-ons */}
      <FadeIn>
        <div className="mt-16">
          <h2 className="text-2xl font-bold text-foreground">Servicios adicionales</h2>
          <p className="mt-2 text-muted-foreground">
            Estos servicios se cotizan aparte según el proyecto. Pregúntanos sin compromiso.
          </p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {addons.map((addon, i) => (
              <div
                key={i}
                className="rounded-xl border border-border/50 bg-card p-4 transition-colors hover:border-primary/20"
              >
                <p className="text-sm font-medium text-foreground">{addon.title}</p>
                <p className="mt-1 text-xs text-muted-foreground">{addon.note}</p>
              </div>
            ))}
          </div>
        </div>
      </FadeIn>
    </div>
  );
}

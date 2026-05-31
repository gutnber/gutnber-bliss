import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  Palette,
  Share2,
  Cpu,
  Phone,
  Globe,
  Video,
  ShieldCheck,
  RefreshCw,
  Headphones,
  Infinity,
  Star,
  ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { FadeIn } from "@/components/FadeIn";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Gutnber — Agencia Digital Familiar | Ensenada, BC" },
      { name: "description", content: "Diseño, redes sociales, CRM e IA para hacer crecer tu negocio. Artesanal pero escalable." },
      { property: "og:title", content: "Gutnber — Agencia Digital Familiar" },
      { property: "og:description", content: "Diseño, redes sociales, CRM e IA para hacer crecer tu negocio." },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden bg-background artisan-texture">
        <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8 lg:py-32">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
            className="max-w-3xl"
          >
            <h1 className="text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
              Tu negocio, con el poder de una{" "}
              <span className="text-primary">agencia familiar</span> y la
              experiencia de 30+ años en IT
            </h1>
            <p className="mt-6 text-lg leading-8 text-muted-foreground">
              Gutnber es una empresa familiar en Ensenada, BC, fundada por Henry —
              20+ años en marketing y diseño, 30+ en tecnología. Artesanal pero
              escalable. Personal pero técnicamente elite.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Button asChild size="lg" className="text-base">
                <Link to="/precios">
                  Ver planes <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="text-base">
                <Link to="/contacto">Agendar llamada</Link>
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* TRUST BAR */}
      <section className="border-y border-border/40 bg-secondary/40">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
            {[
              { icon: ShieldCheck, text: "Pagos seguros con Stripe" },
              { icon: RefreshCw, text: "Sin contrato forzoso" },
              { icon: Headphones, text: "Atención directa con Henry" },
              { icon: Infinity, text: "Diseños ilimitados hasta lograr tu visión" },
            ].map((item, i) => (
              <FadeIn key={i} delay={i * 0.1}>
                <div className="flex items-center gap-3">
                  <item.icon className="h-5 w-5 shrink-0 text-primary" />
                  <span className="text-sm font-medium text-foreground/80">{item.text}</span>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* SERVICES OVERVIEW */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <FadeIn>
          <h2 className="text-center text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Servicios que impulsan tu marca
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-center text-muted-foreground">
            Desde identidad visual hasta automatización con IA. Todo bajo un mismo techo familiar.
          </p>
        </FadeIn>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              icon: Palette,
              title: "Identidad Corporativa",
              desc: "Logotipo, paleta de colores, tipografías, tarjetas, lonas, flyers y más.",
            },
            {
              icon: Share2,
              title: "Redes Sociales",
              desc: "Gestión completa de Facebook, Instagram, Meta Business Suite y Google Ads.",
            },
            {
              icon: Globe,
              title: "Webmaster & Sitios",
              desc: "Mantenimiento, creación de páginas, correos corporativos y websites.",
            },
            {
              icon: Video,
              title: "Video + IA Media",
              desc: "Edición de video y generación de assets visuales con inteligencia artificial.",
            },
            {
              icon: Cpu,
              title: "CRM & Automatización",
              desc: "GoHighLevel, n8n, Airtable. Seguimiento automático por SMS, email y llamadas.",
            },
            {
              icon: Phone,
              title: "AI Voice & Auto Dialer",
              desc: "Asistente virtual con IA para hacer y recibir llamadas. Marcador automático.",
            },
          ].map((s, i) => (
            <FadeIn key={i} delay={i * 0.08}>
              <div className="group rounded-xl border border-border/50 bg-card p-6 transition-all hover:border-primary/30 hover:shadow-md">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <s.icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-card-foreground">{s.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{s.desc}</p>
              </div>
            </FadeIn>
          ))}
        </div>
      </section>

      {/* PRICING PREVIEW */}
      <section className="bg-secondary/30 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <FadeIn>
            <h2 className="text-center text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              Planes accesibles, resultados reales
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-center text-muted-foreground">
              Suscripciones mensuales sin contratos forzosos. Cancela cuando quieras.
            </p>
          </FadeIn>
          <div className="mt-12 grid gap-6 lg:grid-cols-3">
            {[
              {
                name: "Identidad Corporativa",
                price: "$1,200",
                period: "MXN/mes",
                features: [
                  "Diseños ilimitados de identidad corporativa",
                  "Logotipo, paleta, tipografías",
                  "Tarjetas, lonas, pancartas, flyers",
                  "Diseño y digitalización incluidos",
                ],
                cta: "Elegir plan",
              },
              {
                name: "Redes Sociales",
                price: "$1,800",
                period: "MXN/mes",
                features: [
                  "Gestión de Facebook e Instagram",
                  "Creación de correos y websites",
                  "Planeación semanal con planner",
                  "Estrategia orgánica + opción de paga",
                ],
                cta: "Elegir plan",
              },
              {
                name: "Suite Mayor",
                price: "$3,500",
                period: "MXN/mes",
                featured: true,
                features: [
                  "Todo lo de los planes anteriores",
                  "CRM GoHighLevel incluido ($97 USD/mes)",
                  "Automatizaciones SMS, email y llamadas",
                  "AI Voice + Auto Dialer",
                  "Integraciones con sistemas existentes",
                ],
                cta: "Elegir Suite",
              },
            ].map((plan, i) => (
              <FadeIn key={i} delay={i * 0.1}>
                <div
                  className={`relative rounded-2xl border p-6 sm:p-8 ${
                    plan.featured
                      ? "border-primary bg-primary/5 shadow-lg"
                      : "border-border/50 bg-card"
                  }`}
                >
                  {plan.featured && (
                    <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground">
                      Más completo
                    </span>
                  )}
                  <h3 className="text-lg font-semibold text-foreground">{plan.name}</h3>
                  <div className="mt-4 flex items-baseline gap-1">
                    <span className="text-4xl font-extrabold tracking-tight text-foreground">
                      {plan.price}
                    </span>
                    <span className="text-sm text-muted-foreground">{plan.period}</span>
                  </div>
                  <ul className="mt-6 space-y-3">
                    {plan.features.map((f, j) => (
                      <li key={j} className="flex items-start gap-2 text-sm text-muted-foreground">
                        <Star className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                        {f}
                      </li>
                    ))}
                  </ul>
                  <Button
                    asChild
                    className="mt-8 w-full"
                    variant={plan.featured ? "default" : "outline"}
                  >
                    <Link to="/precios">{plan.cta}</Link>
                  </Button>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* ABOUT / FOUNDER */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <FadeIn direction="left">
            <div className="aspect-[4/5] overflow-hidden rounded-2xl bg-muted">
              <img
                src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&h=1000&fit=crop&crop=face"
                alt="Henry — Fundador de Gutnber"
                className="h-full w-full object-cover"
              />
            </div>
          </FadeIn>
          <FadeIn direction="right">
            <div>
              <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                Conoce a Henry
              </h2>
              <p className="mt-4 text-lg text-muted-foreground">
                Más de 20 años en marketing y diseño. Más de 30 en tecnología e IT.
                Fundador de Gutnber, una empresa familiar en Ensenada, Baja California.
              </p>
              <p className="mt-4 text-muted-foreground">
                No creemos en intermediarios. Cuando trabajas con Gutnber, hablas
                directamente con Henry. Cada diseño, cada campaña, cada integración
                pasa por manos que entienden tu negocio como si fuera propio.
              </p>
              <div className="mt-8">
                <Button asChild variant="outline">
                  <Link to="/nosotros">Conoce nuestra historia</Link>
                </Button>
              </div>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* TESTIMONIALS PLACEHOLDER */}
      <section className="bg-secondary/30 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <FadeIn>
            <h2 className="text-center text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              Lo que dicen nuestros clientes
            </h2>
          </FadeIn>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {[
              {
                quote:
                  "Gutnber transformó completamente nuestra imagen. El diseño es impecable y la atención de Henry es incomparable.",
                author: "María G.",
                role: "Dueña de cafetería local",
              },
              {
                quote:
                  "El CRM con GoHighLevel y las automatizaciones nos han ahorrado horas cada semana. Valor increíble por el precio.",
                author: "Carlos R.",
                role: "Agencia inmobiliaria",
              },
              {
                quote:
                  "Finalmente una agencia que habla claro, sin tecnicismos innecesarios. Henry entiende lo que necesitamos y lo ejecuta.",
                author: "Ana L.",
                role: "Consultora independiente",
              },
            ].map((t, i) => (
              <FadeIn key={i} delay={i * 0.1}>
                <div className="rounded-xl border border-border/50 bg-card p-6">
                  <div className="flex gap-1">
                    {[...Array(5)].map((_, k) => (
                      <Star key={k} className="h-4 w-4 fill-primary text-primary" />
                    ))}
                  </div>
                  <p className="mt-4 text-sm italic text-muted-foreground">"{t.quote}"</p>
                  <div className="mt-4">
                    <p className="text-sm font-semibold text-foreground">{t.author}</p>
                    <p className="text-xs text-muted-foreground">{t.role}</p>
                  </div>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <FadeIn>
          <div className="rounded-2xl bg-foreground px-6 py-16 text-center sm:px-12">
            <h2 className="text-3xl font-bold tracking-tight text-background sm:text-4xl">
              ¿Listo para hacer crecer tu negocio?
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-background/80">
              Agenda una llamada con Henry y descubre qué plan se ajusta a tus necesidades.
              Sin compromiso, sin contratos forzosos.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <Button asChild size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90">
                <Link to="/contacto">Agendar llamada</Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="border-background/20 text-background hover:bg-background/10">
                <Link to="/precios">Ver planes</Link>
              </Button>
            </div>
          </div>
        </FadeIn>
      </section>
    </>
  );
}

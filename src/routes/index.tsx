import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { useRef } from "react";
import {
  Palette,
  Share2,
  Cpu,
  Phone,
  Globe,
  Video,
  ShieldCheck,
  Sparkles,
  ArrowUpRight,
  Quote,
  Plus,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Gutnber — Estudio Digital Familiar | Ensenada, BC" },
      { name: "description", content: "Diseño, redes sociales, CRM e IA con acabado de autor. Artesanal pero escalable, en Ensenada, BC." },
      { property: "og:title", content: "Gutnber — Estudio Digital Familiar" },
      { property: "og:description", content: "Diseño, redes sociales, CRM e IA con acabado de autor." },
    ],
  }),
  component: Index,
});

function BentoCard({
  className = "",
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div
      ref={ref}
      onMouseMove={(e) => {
        const r = ref.current?.getBoundingClientRect();
        if (!r) return;
        ref.current!.style.setProperty("--mx", `${e.clientX - r.left}px`);
        ref.current!.style.setProperty("--my", `${e.clientY - r.top}px`);
      }}
      className={`bento-card p-6 sm:p-8 ${className}`}
    >
      {children}
    </div>
  );
}

function Index() {
  return (
    <div className="relative overflow-hidden bg-background text-foreground">
      {/* AURORA BACKDROP */}
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[900px] aurora" />

      {/* HERO */}
      <section className="relative">
        <div className="mx-auto max-w-7xl px-4 pt-20 pb-12 sm:px-6 lg:px-8 lg:pt-28">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="flex items-center gap-3 text-xs uppercase tracking-[0.3em] text-primary/80"
          >
            <span className="h-px w-10 bg-primary/60" />
            Estudio Digital · Ensenada, BC · Est. 1994
          </motion.div>

          <div className="mt-8 grid items-end gap-10 lg:grid-cols-12">
            <motion.h1
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-8 font-display text-[clamp(2.75rem,7vw,6.25rem)] font-bold leading-[0.95] tracking-tight"
            >
              Marcas que
              <span className="italic font-medium text-gradient-gold"> respiran </span>
              <br className="hidden sm:block" />
              tecnología y
              <span className="italic font-medium text-gradient-gold"> alma. </span>
            </motion.h1>

            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.15 }}
              className="lg:col-span-4"
            >
              <p className="text-base text-muted-foreground sm:text-lg">
                Henry y su equipo familiar diseñan identidad, redes, sitios y CRM con IA. <span className="text-foreground">Cada pixel, cada llamada, cada workflow — labrado a mano.</span>
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Button asChild size="lg" className="rounded-full bg-primary text-primary-foreground hover:bg-primary/90 px-6">
                  <Link to="/precios">
                    Ver planes <ArrowUpRight className="ml-1.5 h-4 w-4" />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="ghost" className="rounded-full border border-foreground/15 hover:bg-foreground/5">
                  <Link to="/contacto">Agendar llamada</Link>
                </Button>
              </div>
            </motion.div>
          </div>

          {/* Hairline + key stats */}
          <div className="mt-16">
            <div className="hairline" />
            <div className="grid grid-cols-2 gap-6 py-6 text-sm sm:grid-cols-4">
              {[
                ["30+", "años en tecnología"],
                ["20+", "años en diseño"],
                ["100%", "atención directa"],
                ["∞", "revisiones de diseño"],
              ].map(([k, v]) => (
                <div key={k} className="flex items-baseline gap-3">
                  <span className="font-display text-3xl text-primary">{k}</span>
                  <span className="text-muted-foreground">{v}</span>
                </div>
              ))}
            </div>
            <div className="hairline" />
          </div>
        </div>
      </section>

      {/* MARQUEE */}
      <section className="relative overflow-hidden border-y border-border/40 bg-emerald-deep/30 py-5">
        <div className="marquee-track flex w-max gap-12 whitespace-nowrap font-display text-2xl text-foreground/40">
          {Array.from({ length: 2 }).map((_, k) => (
            <div key={k} className="flex items-center gap-12">
              {[
                "Identidad",
                "Redes",
                "Webmaster",
                "CRM",
                "AI Voice",
                "GoHighLevel",
                "n8n",
                "Airtable",
                "Diseño Ilimitado",
                "Ensenada, BC",
              ].map((w) => (
                <span key={w + k} className="flex items-center gap-12">
                  <span>{w}</span>
                  <Plus className="h-4 w-4 text-primary/60" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </section>

      {/* BENTO — SERVICES */}
      <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
        <div className="mb-12 flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <div>
            <div className="text-xs uppercase tracking-[0.3em] text-primary/80">— 01 / Capacidades</div>
            <h2 className="mt-3 max-w-2xl font-display text-4xl sm:text-5xl">
              Una sola casa para todo lo que tu marca necesita.
            </h2>
          </div>
          <p className="max-w-sm text-sm text-muted-foreground">
            Seis disciplinas, un mismo estándar. Hechas en familia, escaladas con IA.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-6 md:grid-rows-[auto_auto_auto] auto-rows-[minmax(220px,auto)]">
          <BentoCard className="md:col-span-4 md:row-span-2 flex flex-col justify-between min-h-[420px]">
            <div className="flex items-start justify-between">
              <Palette className="h-7 w-7 text-primary" />
              <span className="text-xs uppercase tracking-widest text-muted-foreground">01</span>
            </div>
            <div>
              <h3 className="font-display text-3xl sm:text-4xl">Identidad Corporativa</h3>
              <p className="mt-3 max-w-md text-sm text-muted-foreground">
                Logotipo, paleta, tipografía, tarjetas, lonas, flyers. Sistemas visuales completos — labrados hasta el último píxel.
              </p>
              <div className="mt-6 flex flex-wrap gap-2 text-xs">
                {["Logo", "Brand Book", "Print", "Digital"].map((t) => (
                  <span key={t} className="rounded-full border border-foreground/15 px-3 py-1 text-foreground/70">{t}</span>
                ))}
              </div>
            </div>
          </BentoCard>

          <BentoCard className="md:col-span-2 flex flex-col justify-between">
            <Share2 className="h-7 w-7 text-primary" />
            <div>
              <h3 className="font-display text-2xl">Redes Sociales</h3>
              <p className="mt-2 text-sm text-muted-foreground">Facebook, Instagram, Meta Business, Google Ads.</p>
            </div>
          </BentoCard>

          <BentoCard className="md:col-span-2 flex flex-col justify-between">
            <Globe className="h-7 w-7 text-primary" />
            <div>
              <h3 className="font-display text-2xl">Webmaster</h3>
              <p className="mt-2 text-sm text-muted-foreground">Sitios, mantenimiento, correos corporativos.</p>
            </div>
          </BentoCard>

          <BentoCard className="md:col-span-3 relative overflow-hidden shimmer">
            <div className="flex items-start justify-between">
              <Cpu className="h-7 w-7 text-primary" />
              <span className="text-xs uppercase tracking-widest text-muted-foreground">CRM</span>
            </div>
            <h3 className="mt-6 font-display text-2xl sm:text-3xl">GoHighLevel · n8n · Airtable</h3>
            <p className="mt-2 max-w-sm text-sm text-muted-foreground">
              Pipelines automáticos. Seguimiento por SMS, email y llamada — corriendo 24/7 mientras duermes.
            </p>
          </BentoCard>

          <BentoCard className="md:col-span-3 bg-[linear-gradient(135deg,oklch(0.30_0.07_165),oklch(0.20_0.035_165))] relative">
            <div className="flex items-start justify-between">
              <Phone className="h-7 w-7 text-primary" />
              <span className="text-xs uppercase tracking-widest text-muted-foreground">AI Voice</span>
            </div>
            <h3 className="mt-6 font-display text-2xl sm:text-3xl">Asistente con voz IA</h3>
            <p className="mt-2 max-w-sm text-sm text-muted-foreground">
              Recibe y emite llamadas. Auto dialer. Tu marca contesta antes de que el cliente cuelgue.
            </p>
          </BentoCard>

          <BentoCard className="md:col-span-2 flex flex-col justify-between">
            <Video className="h-7 w-7 text-primary" />
            <div>
              <h3 className="font-display text-2xl">Video + IA Media</h3>
              <p className="mt-2 text-sm text-muted-foreground">Edición, motion y assets generados con IA.</p>
            </div>
          </BentoCard>

          <BentoCard className="md:col-span-4 flex items-center justify-between gap-6">
            <div>
              <div className="text-xs uppercase tracking-[0.3em] text-primary/80">Todo en uno</div>
              <h3 className="mt-2 font-display text-2xl sm:text-3xl">
                ¿No sabes por dónde empezar? Hablemos.
              </h3>
            </div>
            <Button asChild size="lg" className="rounded-full bg-primary text-primary-foreground hover:bg-primary/90">
              <Link to="/contacto">Agendar <ArrowUpRight className="ml-1.5 h-4 w-4" /></Link>
            </Button>
          </BentoCard>
        </div>
      </section>

      {/* FOUNDER — EDITORIAL */}
      <section className="relative border-y border-border/30 bg-emerald-deep/40">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 py-24 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-5 relative">
            <div className="relative aspect-[4/5] overflow-hidden rounded-2xl">
              <img
                src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=900&h=1125&fit=crop&crop=face"
                alt="Henry — Fundador de Gutnber"
                className="h-full w-full object-cover grayscale contrast-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between">
                <div>
                  <div className="text-xs uppercase tracking-[0.3em] text-primary">Henry</div>
                  <div className="font-display text-2xl">Fundador</div>
                </div>
                <Sparkles className="h-5 w-5 text-primary" />
              </div>
            </div>
          </div>
          <div className="lg:col-span-7 flex flex-col justify-center">
            <div className="text-xs uppercase tracking-[0.3em] text-primary/80">— 02 / Filosofía</div>
            <h2 className="mt-4 font-display text-4xl sm:text-5xl lg:text-6xl leading-[1.05]">
              No vendemos servicios.
              <br />
              <span className="italic text-gradient-gold">Heredamos oficio.</span>
            </h2>
            <p className="mt-6 max-w-xl text-lg text-muted-foreground">
              30 años en IT. 20 en diseño. Una familia en Ensenada que trata cada marca como si fuera la propia. Sin intermediarios. Sin call centers. Tú, Henry, y obra terminada.
            </p>
            <div className="mt-10 grid grid-cols-3 gap-6 border-t border-border/30 pt-8">
              {[
                ["Sin contrato", "Cancelas cuando quieras"],
                ["Stripe", "Pagos cifrados, sin sorpresas"],
                ["Diseño ∞", "Hasta lograr tu visión"],
              ].map(([t, s]) => (
                <div key={t}>
                  <ShieldCheck className="h-4 w-4 text-primary" />
                  <div className="mt-2 text-sm font-medium">{t}</div>
                  <div className="text-xs text-muted-foreground">{s}</div>
                </div>
              ))}
            </div>
            <div className="mt-10">
              <Button asChild variant="ghost" className="rounded-full border border-foreground/15 hover:bg-foreground/5">
                <Link to="/nosotros">Nuestra historia <ArrowUpRight className="ml-1.5 h-4 w-4" /></Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* PRICING */}
      <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
        <div className="mb-12 flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <div>
            <div className="text-xs uppercase tracking-[0.3em] text-primary/80">— 03 / Planes</div>
            <h2 className="mt-3 max-w-2xl font-display text-4xl sm:text-5xl">
              Suscripción mensual. Resultado de autor.
            </h2>
          </div>
          <Link to="/precios" className="text-sm text-primary hover:opacity-80 inline-flex items-center gap-1">
            Comparar todo <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          {[
            {
              name: "Identidad",
              price: "1,200",
              period: "MXN / mes",
              features: ["Diseños ilimitados", "Logo · paleta · tipografía", "Tarjetas, lonas, flyers", "Digitalización incluida"],
            },
            {
              name: "Redes",
              price: "1,800",
              period: "MXN / mes",
              features: ["Facebook · Instagram", "Correos & website", "Planeación semanal", "Estrategia orgánica + paga"],
            },
            {
              name: "Suite Mayor",
              price: "3,500",
              period: "MXN / mes",
              featured: true,
              features: ["Todo lo anterior", "CRM GoHighLevel incluido", "SMS · email · llamadas auto", "AI Voice + Auto Dialer", "Integraciones a medida"],
            },
          ].map((plan) => (
            <div
              key={plan.name}
              className={`relative rounded-3xl p-8 ${
                plan.featured
                  ? "bg-[linear-gradient(180deg,oklch(0.32_0.07_165),oklch(0.20_0.035_165))] border border-primary/40 shadow-[0_30px_80px_-30px_oklch(0.78_0.13_88_/_0.4)]"
                  : "border border-border/60 bg-card"
              }`}
            >
              {plan.featured && (
                <div className="absolute -top-3 left-8 rounded-full bg-primary px-3 py-1 text-[10px] uppercase tracking-widest text-primary-foreground">
                  Más completo
                </div>
              )}
              <div className="flex items-baseline justify-between">
                <h3 className="font-display text-2xl">{plan.name}</h3>
                <span className="text-xs text-muted-foreground">{plan.period}</span>
              </div>
              <div className="mt-6 flex items-baseline gap-1">
                <span className="text-xs text-primary">$</span>
                <span className="font-display text-6xl tracking-tight">{plan.price}</span>
              </div>
              <div className="mt-8 hairline" />
              <ul className="mt-6 space-y-3">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-3 text-sm text-foreground/80">
                    <Plus className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                    {f}
                  </li>
                ))}
              </ul>
              <Button
                asChild
                className={`mt-10 w-full rounded-full ${
                  plan.featured
                    ? "bg-primary text-primary-foreground hover:bg-primary/90"
                    : "bg-foreground/5 text-foreground hover:bg-foreground/10 border border-foreground/15"
                }`}
              >
                <Link to="/precios">Elegir {plan.name} <ArrowUpRight className="ml-1.5 h-4 w-4" /></Link>
              </Button>
            </div>
          ))}
        </div>
      </section>

      {/* TESTIMONIALS — EDITORIAL */}
      <section className="border-y border-border/30 bg-emerald-deep/30">
        <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
          <div className="text-xs uppercase tracking-[0.3em] text-primary/80">— 04 / Voces</div>
          <h2 className="mt-3 max-w-3xl font-display text-4xl sm:text-5xl">
            Lo que dicen quienes ya confían en la familia.
          </h2>

          <div className="mt-12 grid gap-4 md:grid-cols-3">
            {[
              { q: "Gutnber transformó nuestra imagen. El diseño es impecable y la atención de Henry, incomparable.", a: "María G.", r: "Cafetería local" },
              { q: "El CRM y las automatizaciones nos ahorran horas cada semana. Valor increíble por el precio.", a: "Carlos R.", r: "Inmobiliaria" },
              { q: "Finalmente una agencia que habla claro. Henry entiende lo que necesitamos y lo ejecuta.", a: "Ana L.", r: "Consultora" },
            ].map((t, i) => (
              <div key={i} className="bento-card flex flex-col justify-between p-8 min-h-[260px]">
                <Quote className="h-6 w-6 text-primary" />
                <p className="font-display text-xl leading-snug text-foreground/90">"{t.q}"</p>
                <div className="border-t border-border/30 pt-4">
                  <div className="text-sm font-medium">{t.a}</div>
                  <div className="text-xs text-muted-foreground">{t.r}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA FINAL */}
      <section className="relative mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl border border-primary/20 bg-[linear-gradient(135deg,oklch(0.28_0.06_165),oklch(0.18_0.03_165))] px-6 py-20 text-center sm:px-12">
          <div className="absolute inset-0 aurora opacity-60" />
          <div className="relative">
            <div className="text-xs uppercase tracking-[0.3em] text-primary">— Tu marca, el próximo capítulo</div>
            <h2 className="mt-4 font-display text-4xl sm:text-6xl leading-[1.05]">
              Hablemos como
              <span className="italic text-gradient-gold"> familia.</span>
            </h2>
            <p className="mx-auto mt-5 max-w-xl text-muted-foreground">
              Una llamada con Henry. Sin compromiso, sin contratos forzosos. Solo un plan que se ajuste a ti.
            </p>
            <div className="mt-10 flex flex-wrap justify-center gap-3">
              <Button asChild size="lg" className="rounded-full bg-primary text-primary-foreground hover:bg-primary/90 px-7">
                <Link to="/contacto">Agendar llamada <ArrowUpRight className="ml-1.5 h-4 w-4" /></Link>
              </Button>
              <Button asChild size="lg" variant="ghost" className="rounded-full border border-foreground/20 hover:bg-foreground/5">
                <Link to="/precios">Ver planes</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

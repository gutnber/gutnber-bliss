import { createFileRoute } from "@tanstack/react-router";
import { Mail, Phone, MapPin, Heart, Users, Handshake } from "lucide-react";
import { FadeIn } from "@/components/FadeIn";
import henryPhoto from "@/assets/henry.png";

export const Route = createFileRoute("/nosotros")({
  head: () => ({
    meta: [
      { title: "Nosotros — Gutnber" },
      { name: "description", content: "Conoce a Henry y la historia de Gutnber. Agencia familiar en Ensenada, BC — artesanal pero escalable." },
      { property: "og:title", content: "Nosotros — Gutnber" },
      { property: "og:description", content: "20+ años en marketing, 30+ en IT. Ensenada, BC." },
      { property: "og:url", content: "https://www.gutnber.com/nosotros" },
    ],
    links: [
      { rel: "canonical", href: "https://www.gutnber.com/nosotros" },
    ],
  }),
  component: NosotrosPage,
});

const values = [
  {
    icon: Heart,
    title: "Atención personal",
    desc: "Hablas directamente con Henry. Sin intermediarios, sin cuentas de servicio genéricas.",
  },
  {
    icon: Users,
    title: "Familia",
    desc: "Somos una empresa familiar. Entendemos el valor del trato humano y la confianza a largo plazo.",
  },
  {
    icon: Handshake,
    title: "Sin contratos forzosos",
    desc: "Nuestros planes son mensuales. Cancela cuando quieras. La confianza se gana mes a mes.",
  },
];

function NosotrosPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      {/* Hero */}
      <FadeIn>
        <div className="text-center">
          <h1 className="text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl">
            Artesanal pero escalable
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground">
            Una empresa familiar en Ensenada, Baja California, que combina la calidez del trato personal
            con la capacidad técnica de una agencia enterprise.
          </p>
        </div>
      </FadeIn>

      {/* Founder */}
      <div className="mt-16 grid items-center gap-12 lg:grid-cols-2">
        <FadeIn direction="left">
          <div className="aspect-[4/5] overflow-hidden rounded-2xl bg-muted">
            <img
              src={henryPhoto}
              alt="Henry — Fundador de Gutnber"
              width={800}
              height={1000}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover"
            />
          </div>
        </FadeIn>
        <FadeIn direction="right">
          <div>
            <h2 className="text-3xl font-bold tracking-tight text-foreground">
              Henry
            </h2>
            <p className="mt-2 text-sm font-medium uppercase tracking-wider text-primary">
              Fundador & Director Creativo
            </p>
            <p className="mt-6 text-muted-foreground leading-relaxed">
              Henry tiene más de 20 años de experiencia en marketing y diseño, y más de 30 años
              en tecnología e IT. Fundó Gutnber con una idea simple: ofrecer a las empresas
              locales el mismo nivel de calidad y tecnología que las grandes agencias,
              pero con un trato directo, honesto y familiar.
            </p>
            <p className="mt-4 text-muted-foreground leading-relaxed">
              "No creo en los intermediarios. Cuando un cliente confía en Gutnber, confía
              en mí directamente. Cada diseño, cada campaña, cada integración pasa por mis
              manos. Esa es la diferencia."
            </p>
            <div className="mt-6 flex flex-wrap gap-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-primary" />
                <a href="tel:+526461602827" className="hover:text-foreground transition-colors">646 160 2827</a>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-primary" />
                <a href="mailto:ayuda@gutnber.com" className="hover:text-foreground transition-colors">ayuda@gutnber.com</a>
              </div>
            </div>
          </div>
        </FadeIn>
      </div>

      {/* Values */}
      <section className="mt-20">
        <FadeIn>
          <h2 className="text-center text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Nuestros valores
          </h2>
        </FadeIn>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {values.map((v, i) => (
            <FadeIn key={i} delay={i * 0.1}>
              <div className="rounded-xl border border-border/50 bg-card p-6 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <v.icon className="h-6 w-6" />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-card-foreground">{v.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{v.desc}</p>
              </div>
            </FadeIn>
          ))}
        </div>
      </section>

      {/* Location */}
      <FadeIn>
        <div className="mt-16 rounded-2xl border border-border/50 bg-card p-8 text-center">
          <MapPin className="mx-auto h-8 w-8 text-primary" />
          <h2 className="mt-4 text-2xl font-bold text-foreground">Ensenada, Baja California</h2>
          <p className="mt-2 text-muted-foreground">
            Servimos a clientes locales y remotos. La distancia no es barrera cuando hay buena comunicación.
          </p>
          <p className="mt-6 text-sm text-muted-foreground">
            Hecho en Ensenada, BC 🇲🇽
          </p>
        </div>
      </FadeIn>
    </div>
  );
}

import { createFileRoute, Link } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, Plus } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import henryPhoto from "@/assets/henry.png";
import { listVisibleSections, listVisibleBlocks, listVisibleProductsByTypes, type SiteSection } from "@/lib/catalog-api";
import { ShaderBackdrop } from "@/components/ShaderBackdrop";
import { ClientOnly } from "@/components/ClientOnly";
import { BraceWordmark, BraceMark } from "@/components/BraceMark";
import { DisciplinesAccordion } from "@/components/DisciplinesAccordion";


const NUM_WORDS_ES = ["CERO","UNA","DOS","TRES","CUATRO","CINCO","SEIS","SIETE","OCHO","NUEVE","DIEZ","ONCE","DOCE"];
const numWord = (n: number) => NUM_WORDS_ES[n] ?? String(n);

function useSectionMap() {
  const { data } = useQuery({ queryKey: ["public", "sections"], queryFn: listVisibleSections });
  const map = new Map<string, SiteSection>();
  (data ?? []).forEach((s) => map.set(s.section_key, s));
  return map;
}

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Gutnber — Estudio Digital Familiar | Ensenada, BC" },
      { name: "description", content: "Diseño, redes sociales, CRM e IA labrado a mano en Ensenada, BC. Artesanal pero escalable." },
      { property: "og:title", content: "Gutnber — Estudio Digital Familiar" },
      { property: "og:description", content: "Diseño, redes sociales, CRM e IA labrado a mano." },
    ],
  }),
  component: Index,
});

function Brace({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <span className={`brace ${className}`}>{children}</span>;
}

function SectionMark({ n, label }: { n: string; label: string }) {
  return (
    <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.3em] text-foreground/60">
      <div className="flex items-center gap-3">
        <span className="font-bold text-foreground">{n}</span>
        <span className="h-px w-10 bg-foreground/40" />
        <Brace>{label}</Brace>
      </div>
      <span className="hidden sm:inline">— Ensenada / 31.8667° N, 116.5964° W</span>
    </div>
  );
}

function Counter() {
  const [v, setV] = useState(0);
  useEffect(() => {
    let raf: number;
    const start = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / 1400);
      setV(Math.round(p * 100));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
  return <span className="flicker tabular-nums">{v.toString().padStart(3, "0")} %</span>;
}

function Index() {
  const sections = useSectionMap();
  const visible = (key: string) => sections.has(key);
  const hero = sections.get("hero");
  const services = sections.get("services");
  const pricing = sections.get("pricing");
  const courses = sections.get("courses");
  const about = sections.get("about");
  const contact = sections.get("contact");

  const { data: serviceBlocks } = useQuery({
    queryKey: ["public", "blocks", "service"],
    queryFn: () => listVisibleBlocks("service"),
  });
  const servicesList = serviceBlocks ?? [];
  const servicesCount = servicesList.length;
  const servicesCountWord = numWord(servicesCount);

  const { data: courseList } = useQuery({
    queryKey: ["public", "products", "course"],
    queryFn: () => listVisibleProductsByTypes(["course"]),
  });
  const courses_ = courseList ?? [];

  return (
    <div className="relative bg-background text-foreground">

      {/* INTRO / HERO */}
      {visible("hero") && (
        <HeroSlider
          heroSubtitle={hero?.subtitle ?? null}
          freeCourse={courses_.find((c) => c.variants.some((v) => v.billing_period === "free")) ?? null}
        />
      )}



      {/* MARQUEE — tech tags */}
      {visible("trust_bar") && (
      <section className="overflow-hidden border-y border-foreground/20 bg-background py-3">

        <div className="marquee-track flex w-max items-center gap-8 whitespace-nowrap text-sm uppercase tracking-[0.2em]">
          {Array.from({ length: 2 }).map((_, k) => (
            <div key={k} className="flex items-center gap-8">
              {["001", "FIGMA", "GOHIGHLEVEL", "N8N", "AIRTABLE", "REACT", "TYPESCRIPT", "STRIPE", "META ADS", "AI VOICE", "AUTO DIALER", "WEBMASTER"].map((w, i) => (
                <span key={`${k}-${i}`} className="flex items-center gap-8">
                  <span className={i === 0 ? "marker-bg px-2 py-0.5" : ""}>
                    {i === 0 ? w : <Brace>{w}</Brace>}
                  </span>
                  <Plus className="h-3 w-3 opacity-60" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </section>
      )}

      {/* 002 — SERVICES */}
      {visible("services") && (
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28">
        <SectionMark n="002" label={(services?.subtitle ?? "CAPACIDADES").toUpperCase()} />

        <div className="mt-10 grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 className="bignum text-[clamp(2.5rem,5vw,4.5rem)]">
              <Brace>{servicesCountWord}</Brace>
              <br />
              <span className="italic font-light">
                {servicesCount === 1 ? "disciplina," : "disciplinas,"}
              </span>
              <br />
              <Brace>UN</Brace>
              <br />
              <span className="italic font-light">estándar.</span>
            </h2>
            <p className="mt-6 max-w-sm text-sm text-foreground/70">
              <Brace>
                Hechas en familia, escaladas con IA. Henry firma cada entrega —
                sin intermediarios, sin call centers.
              </Brace>
            </p>
          </div>

          <div className="lg:col-span-7">
            <DisciplinesAccordion items={servicesList} />
          </div>

        </div>
      </section>
      )}

      {/* 003 — FOUNDER halftone block */}
      {visible("about") && (
      <section className="border-y border-foreground/20 bg-foreground text-background">

        <div className="mx-auto grid max-w-7xl gap-12 px-4 py-20 sm:px-6 sm:py-28 lg:grid-cols-12">
          <div className="lg:col-span-5 relative">
            <div className="relative aspect-square overflow-hidden border border-background/20">
              <img
                src={henryPhoto}
                alt="Henry — Fundador de Gutnber"
                className="h-full w-full object-cover grayscale contrast-125 mix-blend-screen opacity-90"
              />
              <div className="absolute inset-0 halftone opacity-15 mix-blend-difference" />
              <div className="absolute bottom-3 left-3 text-[10px] uppercase tracking-[0.3em] text-background/80">
                <Brace>SUBJECT · HENRY · FUNDADOR</Brace>
              </div>
            </div>
          </div>
          <div className="lg:col-span-7 flex flex-col justify-center">
            <div className="text-[10px] uppercase tracking-[0.3em] text-background/60">
              003 — <Brace>FILOSOFIA</Brace>
            </div>
            <h2 className="bignum mt-6 text-[clamp(2.25rem,5vw,4.5rem)]">
              <Brace>NO VENDEMOS</Brace>
              <br />
              <span className="italic font-light">servicios.</span>
              <br />
              <Brace>HEREDAMOS</Brace>
              <span className="ml-3 italic font-light">oficio.</span>
            </h2>
            <p className="mt-6 max-w-xl text-sm text-background/75 sm:text-base">
              <Brace>
                30 años en IT. 20 en diseño. Una familia en Ensenada que trata cada marca
                como si fuera la propia. Tú, Henry, y obra terminada.
              </Brace>
            </p>
            <div className="mt-10 grid grid-cols-3 gap-6 border-t border-background/20 pt-6 text-xs">
              {[
                ["SIN CONTRATO", "cancelas cuando quieras"],
                ["STRIPE", "pagos cifrados"],
                ["DISEÑO ∞", "hasta lograr tu visión"],
              ].map(([t, s]) => (
                <div key={t}>
                  <div className="font-bold uppercase tracking-widest"><Brace>{t}</Brace></div>
                  <div className="mt-1 text-background/60">{s}</div>
                </div>
              ))}
            </div>
            <div className="mt-10">
              <Link
                to="/nosotros"
                className="inline-flex items-center gap-2 border border-background/40 px-4 py-2 text-xs uppercase tracking-[0.25em] hover:bg-background hover:text-foreground transition"
              >
                TAP TO OPEN <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>
      )}

      {/* 004 — PRICING */}
      {visible("pricing") && (
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28">
        <SectionMark n="004" label={(pricing?.subtitle ?? "PLANES · MXN / MES").toUpperCase()} />

        <h2 className="bignum mt-8 text-[clamp(2.25rem,5vw,4.5rem)]">
          <Brace>SUSCRIPCION</Brace>
          <span className="italic font-light"> mensual,</span>
          <br />
          <span className="italic font-light">resultado de </span>
          <Brace>AUTOR</Brace>.
        </h2>

        <div className="mt-12 grid gap-0 border border-foreground/20 lg:grid-cols-3">
          {[
            {
              n: "01",
              name: "IDENTIDAD",
              price: "1,200",
              features: ["Diseños ilimitados", "Logo · paleta · tipografía", "Tarjetas, lonas, flyers", "Digitalización incluida"],
            },
            {
              n: "02",
              name: "REDES",
              price: "1,800",
              features: ["Facebook · Instagram", "Correos & website", "Planeación semanal", "Estrategia orgánica + paga"],
            },
            {
              n: "03",
              name: "SUITE MAYOR",
              price: "3,500",
              featured: true,
              features: ["Todo lo anterior", "CRM GoHighLevel incluido", "SMS · email · llamadas auto", "AI Voice + Auto Dialer", "Integraciones a medida"],
            },
          ].map((p) => (
            <div
              key={p.n}
              className={`relative flex flex-col p-8 border-foreground/20 lg:border-l first:lg:border-l-0 border-t lg:border-t-0 ${
                p.featured ? "bg-foreground text-background" : ""
              }`}
            >
              {p.featured && (
                <span className="absolute -top-3 left-6 marker-bg px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.25em]">
                  MÁS COMPLETO
                </span>
              )}
              <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.3em] opacity-60">
                <span>{p.n}</span>
                <span><Brace>MXN / MES</Brace></span>
              </div>
              <div className="mt-6 text-sm font-bold uppercase tracking-[0.2em]">
                <Brace>{p.name}</Brace>
              </div>
              <div className="mt-2 flex items-baseline gap-1">
                <span className="text-xs opacity-60">$</span>
                <span className="bignum text-6xl">{p.price}</span>
              </div>

              <ul className="mt-8 flex-1 space-y-2 text-sm">
                {p.features.map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <Plus className="mt-1 h-3 w-3 shrink-0 opacity-70" />
                    <span className="opacity-90">{f}</span>
                  </li>
                ))}
              </ul>

              <Link
                to="/precios"
                className={`mt-8 inline-flex items-center justify-between border px-4 py-2 text-xs uppercase tracking-[0.25em] transition ${
                  p.featured
                    ? "border-background/40 hover:bg-background hover:text-foreground"
                    : "border-foreground/40 hover:marker-bg"
                }`}
              >
                <span>ELEGIR {p.name}</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          ))}
        </div>
      </section>
      )}

      {/* CURSOS */}
      {visible("courses") && (
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28">
        <SectionMark n="005" label={(courses?.subtitle ?? "CURSOS").toUpperCase()} />
        <div className="mt-10 grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 className="bignum text-[clamp(2.5rem,5vw,4.5rem)]">
              <Brace>APRENDE</Brace>
              <br />
              <span className="italic font-light">con </span>
              <Brace>NOSOTROS</Brace>.
            </h2>
            <p className="mt-6 max-w-sm text-sm text-foreground/70">
              <Brace>
                {courses?.body ?? "Cursos y masterclasses para que domines las herramientas que usamos a diario."}
              </Brace>
            </p>
            <Link
              to="/cursos"
              className="mt-8 inline-flex items-center gap-2 border border-foreground/40 px-4 py-2 text-xs uppercase tracking-[0.25em] hover:bg-foreground hover:text-background transition"
            >
              VER TODOS <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="lg:col-span-7">
            {courses_.length === 0 ? (
              <div className="border border-dashed border-foreground/20 p-10 text-sm text-foreground/60">
                <Brace>Próximamente — nuevos cursos en preparación.</Brace>
              </div>
            ) : (
              <ol className="divide-y divide-foreground/15 border-y border-foreground/20">
                {courses_.map((c, i) => (
                  <li key={c.id} className="group grid grid-cols-12 gap-4 py-5 transition-colors hover:bg-foreground/[0.03]">
                    <span className="col-span-2 text-xs tracking-[0.2em] text-foreground/60 sm:col-span-1">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="col-span-10 text-base font-semibold uppercase tracking-wider sm:col-span-5">
                      <Brace>{c.title}</Brace>
                    </span>
                    <span className="col-span-12 text-sm text-foreground/70 sm:col-span-5">
                      {c.subtitle ?? ""}
                    </span>
                    <ArrowUpRight className="hidden h-4 w-4 self-center text-foreground/40 transition group-hover:text-accent group-hover:translate-x-1 sm:col-span-1 sm:block" />
                  </li>
                ))}
              </ol>
            )}
          </div>
        </div>
      </section>
      )}

      {/* 006 — VOICES */}
      <section className="border-y border-foreground/20">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28">
          <SectionMark n="006" label="VOCES · CLIENTES" />
          <div className="mt-12 grid gap-0 border border-foreground/20 md:grid-cols-3">
            {[
              { q: "Gutnber transformó nuestra imagen. El diseño es impecable y la atención de Henry, incomparable.", a: "María G.", r: "Cafetería local" },
              { q: "El CRM y las automatizaciones nos ahorran horas cada semana. Valor increíble por el precio.", a: "Carlos R.", r: "Inmobiliaria" },
              { q: "Finalmente una agencia que habla claro. Henry entiende lo que necesitamos y lo ejecuta.", a: "Ana L.", r: "Consultora" },
            ].map((t, i) => (
              <div
                key={i}
                className="flex flex-col justify-between gap-8 p-8 border-foreground/20 md:border-l first:md:border-l-0 border-t md:border-t-0"
              >
                <div className="text-[10px] uppercase tracking-[0.3em] text-foreground/60">
                  <Brace>NO · 00{i + 1}</Brace>
                </div>
                <p className="text-base leading-snug">
                  <span className="marker-bg px-1">"</span>
                  {t.q}
                  <span className="marker-bg px-1">"</span>
                </p>
                <div className="text-xs uppercase tracking-[0.2em]">
                  <div className="font-bold">{t.a}</div>
                  <div className="text-foreground/60">{t.r}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 006 — CTA */}
      {visible("contact") && (
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28">
        <SectionMark n="007" label={(contact?.subtitle ?? "CONTACTO").toUpperCase()} />

        <div className="mt-10 grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <h2 className="bignum text-[clamp(2.5rem,7vw,6rem)]">
              <Brace>HABLEMOS</Brace>
              <br />
              <span className="italic font-light">como </span>
              <Brace>FAMILIA</Brace>.
            </h2>
          </div>
          <div className="lg:col-span-4 flex flex-col justify-end gap-6">
            <p className="text-sm text-foreground/70">
              <Brace>
                Una llamada con Henry. Sin compromiso. Sin contratos forzosos.
                Solo un plan que se ajuste a ti.
              </Brace>
            </p>
            <Link
              to="/contacto"
              className="marker-bg inline-flex items-center justify-between px-5 py-3 text-xs font-bold uppercase tracking-[0.3em] hover:brightness-95 transition"
            >
              AGENDAR LLAMADA <ArrowUpRight className="h-4 w-4" />
            </Link>
            <Link
              to="/precios"
              className="inline-flex items-center justify-between border border-foreground/40 px-5 py-3 text-xs uppercase tracking-[0.3em] hover:bg-foreground hover:text-background transition"
            >
              VER PLANES <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
        <div className="mt-16 flex flex-wrap items-center justify-between gap-4 border-t border-foreground/20 pt-6 text-[10px] uppercase tracking-[0.3em] text-foreground/60">
          <span><Brace>END OF TRANSMISSION</Brace></span>
          <span>ENSENADA · BAJA CALIFORNIA · MX</span>
          <span className="flicker">— FIN —</span>
        </div>
      </section>
      )}
    </div>

  );
}

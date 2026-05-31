import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Loader2, ArrowRight, GraduationCap, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FadeIn } from "@/components/FadeIn";
import { listVisibleProductsByTypes, listSections, type ProductFull } from "@/lib/catalog-api";
import { useAuth } from "@/hooks/use-auth";

export const Route = createFileRoute("/cursos")({
  head: () => ({
    meta: [
      { title: "Cursos — Gutnber" },
      { name: "description", content: "Cursos prácticos: instala tu propio Hermes / OpenClaw y más. Aprende con la familia Gutnber." },
      { property: "og:title", content: "Cursos — Gutnber" },
      { property: "og:description", content: "Cursos técnicos y de IA hechos en casa." },
    ],
  }),
  component: CursosPage,
});

function priceLabel(c: ProductFull) {
  const v = c.variants.find((x) => x.is_default) ?? c.variants[0];
  if (!v) return "Gratis";
  if (v.billing_period === "free" || (v.price_mxn ?? 0) === 0) return "Gratis";
  if (v.billing_period === "quote") return v.pricing_note ?? "Cotización";
  return `$${(v.price_mxn ?? 0).toLocaleString("es-MX")} MXN`;
}

function CursosPage() {
  const { isAdmin } = useAuth();
  const { data: courses, isLoading } = useQuery({
    queryKey: ["public", "products", "course"],
    queryFn: () => listVisibleProductsByTypes(["course"]),
  });
  const { data: section } = useQuery({
    queryKey: ["public", "section", "courses"],
    queryFn: async () => (await listSections()).find((s) => s.section_key === "courses") ?? null,
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <FadeIn>
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
            <GraduationCap className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl">
            {section?.title ?? "Cursos"}
          </h1>
          {section?.subtitle && (
            <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground">{section.subtitle}</p>
          )}
        </div>
      </FadeIn>

      {isLoading ? (
        <div className="flex justify-center py-16"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
      ) : !courses || courses.length === 0 ? (
        <div className="mx-auto mt-12 max-w-lg rounded-2xl border border-dashed border-border bg-muted/30 p-12 text-center">
          <Lock className="mx-auto h-6 w-6 text-muted-foreground" />
          <p className="mt-4 text-muted-foreground">
            Aún no hay cursos publicados. Estamos preparando contenido increíble.
          </p>
          {isAdmin && (
            <Link to="/admin/catalog" className="mt-4 inline-block text-sm font-medium text-primary underline">
              Publicar un curso →
            </Link>
          )}
        </div>
      ) : (
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {courses.map((c, i) => (
            <FadeIn key={c.id} delay={i * 0.08}>
              <div className="flex h-full flex-col rounded-2xl border border-border/50 bg-card p-6 transition hover:border-primary/30 hover:shadow-md">
                {c.badge_text && (
                  <span className="self-start rounded-full bg-accent/15 px-2 py-0.5 text-xs font-bold text-accent-foreground">
                    {c.badge_text}
                  </span>
                )}
                <h2 className="mt-2 text-xl font-bold text-foreground">{c.title}</h2>
                {c.subtitle && <p className="mt-1 text-xs uppercase tracking-wider text-muted-foreground">{c.subtitle}</p>}
                {c.description && <p className="mt-3 text-sm text-muted-foreground">{c.description}</p>}
                <div className="mt-4 text-2xl font-extrabold text-foreground">{priceLabel(c)}</div>
                {c.features.length > 0 && (
                  <ul className="mt-4 flex-1 space-y-2 text-sm text-muted-foreground">
                    {c.features.slice(0, 5).map((f) => (
                      <li key={f.id}>· {f.text}</li>
                    ))}
                  </ul>
                )}
                <Button asChild className="mt-6 w-full" variant="outline">
                  <Link to="/contacto">Acceder <ArrowRight className="ml-2 h-4 w-4" /></Link>
                </Button>
              </div>
            </FadeIn>
          ))}
        </div>
      )}
    </div>
  );
}

import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { Loader2, ArrowRight, GraduationCap, Lock, CalendarDays } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { FadeIn } from "@/components/FadeIn";
import { listVisibleProductsByTypes, listSections, type ProductFull } from "@/lib/catalog-api";
import { listAllUpcomingSessions, type CourseSession } from "@/lib/sessions-api";
import { useAuth } from "@/hooks/use-auth";
import { createCheckoutSession } from "@/lib/billing.functions";
import { registerForSession, registerInterest } from "@/lib/sessions.functions";
import { supabase } from "@/integrations/supabase/client";

const searchSchema = z.object({
  enroll: z.string().uuid().optional(),
  buy: z.coerce.number().optional(),
});

export const Route = createFileRoute("/cursos")({
  validateSearch: searchSchema,
  head: () => ({
    meta: [
      { title: "Cursos — Gutnber" },
      { name: "description", content: "Cursos prácticos de IA y automatización: instala tu propio Hermes / OpenClaw y más. Aprende con la familia Gutnber." },
      { property: "og:title", content: "Cursos — Gutnber" },
      { property: "og:description", content: "Cursos técnicos y de IA hechos en casa." },
      { property: "og:url", content: "https://www.gutnber.com/cursos" },
    ],
    links: [
      { rel: "canonical", href: "https://www.gutnber.com/cursos" },
    ],
  }),
  component: CursosPage,
});

function defaultVariant(c: ProductFull) {
  return c.variants.find((x) => x.is_default) ?? c.variants[0];
}

function priceLabel(c: ProductFull) {
  const v = defaultVariant(c);
  if (!v) return "Gratis";
  if (v.billing_period === "free" || (v.price_mxn ?? 0) === 0) return "Gratis";
  if (v.billing_period === "quote") return v.pricing_note ?? "Cotización";
  return `$${(v.price_mxn ?? 0).toLocaleString("es-MX")} MXN`;
}

function CursosPage() {
  const { isAdmin, user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { enroll, buy } = Route.useSearch();
  const checkout = useServerFn(createCheckoutSession);
  const register = useServerFn(registerForSession);
  const interest = useServerFn(registerInterest);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [enrollingId, setEnrollingId] = useState<string | null>(null);
  const autoEnrolledRef = useRef(false);

  const { data: courses, isLoading } = useQuery({
    queryKey: ["public", "products", "course"],
    queryFn: () => listVisibleProductsByTypes(["course"]),
  });
  const { data: section } = useQuery({
    queryKey: ["public", "section", "courses"],
    queryFn: async () => (await listSections()).find((s) => s.section_key === "courses") ?? null,
  });
  const { data: sessions } = useQuery({
    queryKey: ["public", "sessions", "upcoming"],
    queryFn: listAllUpcomingSessions,
  });

  const sessionsByProduct = useMemo(() => {
    const map: Record<string, CourseSession[]> = {};
    for (const s of sessions ?? []) {
      (map[s.product_id] ??= []).push(s);
    }
    return map;
  }, [sessions]);

  const startCheckout = async (variantId: string, productId: string) => {
    setLoadingId(productId);
    try {
      const { url } = await checkout({ data: { variantId } });
      if (url) window.location.assign(url);
    } catch (e) {
      toast.error((e as Error).message);
      setLoadingId(null);
    }
  };

  const enrollFlow = async (course: ProductFull, opts?: { intentBuy?: boolean }) => {
    const v = defaultVariant(course);
    const isPaid = !!v && v.billing_period !== "free" && v.billing_period !== "quote" && (v.price_mxn ?? 0) > 0;
    const wantsBuy = opts?.intentBuy || isPaid;

    if (!user) {
      // Persist intent so it survives the OAuth round-trip even if Google
      // strips query params.
      try {
        sessionStorage.setItem(
          "pending_enroll",
          JSON.stringify({ productId: course.id, intentBuy: wantsBuy }),
        );
      } catch {
        /* ignore */
      }
      const back = `/cursos?enroll=${course.id}${wantsBuy ? "&buy=1" : ""}`;
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: `${window.location.origin}${back}` },
      });
      if (error) toast.error(error.message);
      return;
    }

    // Paid course → checkout regardless of session availability
    if (wantsBuy && v) {
      await startCheckout(v.id, course.id);
      return;
    }

    setEnrollingId(course.id);
    try {
      const upcoming = sessionsByProduct[course.id] ?? [];
      const name =
        (user.user_metadata?.display_name as string | undefined) ??
        (user.user_metadata?.full_name as string | undefined) ??
        (user.user_metadata?.name as string | undefined) ??
        (user.email?.split("@")[0] ?? "Alumno");
      const email = user.email ?? "";

      if (upcoming.length >= 1 && email) {
        await register({ data: { sessionId: upcoming[0].id, name, email } });
        toast.success("¡Registro confirmado! Revisa tu correo.");
      } else {
        await interest({ data: { productId: course.id } });
        toast.success("¡Listo! Te avisaremos cuando abramos fechas.");
      }
      navigate({ to: "/cuenta" });
    } catch (e) {
      console.error("[cursos] enrollFlow failed", e);
      toast.error((e as Error).message || "No pudimos completar tu registro. Inténtalo otra vez.");
      setEnrollingId(null);
    }
  };

  // Auto-enroll on return from OAuth. Waits for BOTH courses and sessions to
  // load before firing so we know whether to register-to-session vs. interest.
  useEffect(() => {
    if (authLoading || !user || autoEnrolledRef.current) return;
    if (!courses || !sessions) return;

    // Restore intent from URL or sessionStorage (sessionStorage survives if
    // Google strips query params during OAuth round-trip)
    let productId = enroll ?? null;
    let intentBuy = buy === 1;
    if (!productId) {
      try {
        const raw = sessionStorage.getItem("pending_enroll");
        if (raw) {
          const parsed = JSON.parse(raw) as { productId?: string; intentBuy?: boolean };
          if (parsed.productId) {
            productId = parsed.productId;
            intentBuy = !!parsed.intentBuy;
          }
        }
      } catch {
        /* ignore */
      }
    }
    if (!productId) return;

    // Clear both sources of intent so we don't loop
    try {
      sessionStorage.removeItem("pending_enroll");
    } catch {
      /* ignore */
    }
    if (enroll || buy) {
      navigate({ to: "/cursos", search: {}, replace: true });
    }

    const target = courses.find((c) => c.id === productId);
    if (!target) {
      toast.error("No encontramos el curso al que querías registrarte.");
      return;
    }
    autoEnrolledRef.current = true;
    toast.message(intentBuy ? "Procesando tu compra…" : "Procesando tu registro…");
    void enrollFlow(target, { intentBuy });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enroll, buy, authLoading, user, courses, sessions]);

  const handleBuy = (course: ProductFull) => enrollFlow(course, { intentBuy: true });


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
          {courses.map((c, i) => {
            const v = defaultVariant(c);
            const isPaid = !!v && v.billing_period !== "free" && v.billing_period !== "quote" && (v.price_mxn ?? 0) > 0;
            const isQuote = v?.billing_period === "quote";
            const upcoming = sessionsByProduct[c.id] ?? [];
            const nextSession = upcoming[0];
            const busy = enrollingId === c.id;
            return (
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

                  {nextSession ? (
                    <div className="mt-3 flex items-center gap-2 rounded-lg border border-primary/30 bg-primary/5 px-3 py-2 text-xs">
                      <CalendarDays className="h-3.5 w-3.5 text-primary" />
                      <span className="font-semibold uppercase tracking-wider text-primary">Próxima sesión:</span>
                      <span className="text-foreground">{formatSessionDate(nextSession.starts_at)}</span>
                    </div>
                  ) : (
                    <div className="mt-3 flex items-center gap-2 rounded-lg border border-border bg-muted/30 px-3 py-2 text-xs text-muted-foreground">
                      <CalendarDays className="h-3.5 w-3.5" />
                      <span>Fechas próximamente · te avisamos por correo</span>
                    </div>
                  )}

                  {c.features.length > 0 && (
                    <ul className="mt-4 flex-1 space-y-2 text-sm text-muted-foreground">
                      {c.features.slice(0, 5).map((f) => (
                        <li key={f.id}>· {f.text}</li>
                      ))}
                    </ul>
                  )}

                  {isQuote ? (
                    <Button asChild className="mt-6 w-full" variant="outline">
                      <Link to="/contacto">
                        Cotizar <ArrowRight className="ml-2 h-4 w-4" />
                      </Link>
                    </Button>
                  ) : isPaid ? (
                    <Button
                      onClick={() => handleBuy(c)}
                      disabled={loadingId === c.id || busy}
                      className="mt-6 w-full"
                    >
                      {loadingId === c.id ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                      Comprar curso <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  ) : (
                    <Button onClick={() => enrollFlow(c)} disabled={busy} className="mt-6 w-full">
                      {busy ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                      {nextSession ? "Registrarme gratis" : "Avísame cuando haya fecha"}
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  )}
                </div>
              </FadeIn>
            );
          })}
        </div>
      )}
    </div>
  );
}

function formatSessionDate(iso: string) {
  return new Intl.DateTimeFormat("es-MX", {
    weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit",
    timeZone: "America/Mexico_City",
  }).format(new Date(iso)).toUpperCase();
}

import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, ArrowRight, GraduationCap, Lock, CalendarDays } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { FadeIn } from "@/components/FadeIn";
import { listVisibleProductsByTypes, listSections, type ProductFull } from "@/lib/catalog-api";
import { listAllUpcomingSessions, type CourseSession } from "@/lib/sessions-api";
import { useAuth } from "@/hooks/use-auth";
import { createCheckoutSession, createGuestCheckoutSession } from "@/lib/billing.functions";
import { registerForSession } from "@/lib/sessions.functions";

export const Route = createFileRoute("/cursos")({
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
  const { isAdmin, user } = useAuth();
  const checkout = useServerFn(createCheckoutSession);
  const guestCheckout = useServerFn(createGuestCheckoutSession);
  const register = useServerFn(registerForSession);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [guestProduct, setGuestProduct] = useState<ProductFull | null>(null);
  const [guestEmail, setGuestEmail] = useState("");
  const [checkoutUrl, setCheckoutUrl] = useState<string | null>(null);
  const [redirecting, setRedirecting] = useState(false);
  const [registerCourse, setRegisterCourse] = useState<ProductFull | null>(null);
  const [registerSessionId, setRegisterSessionId] = useState<string>("");
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPhone, setRegPhone] = useState("");
  const [registering, setRegistering] = useState(false);
  const [registeredInfo, setRegisteredInfo] = useState<{ title: string; startsAt: string } | null>(null);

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

  const goToStripe = (url: string) => {
    setCheckoutUrl(url);
    setRedirecting(true);
    window.location.assign(url);
  };

  const startCheckout = async (variantId: string, productId: string) => {
    setLoadingId(productId);
    try {
      const { url } = await checkout({ data: { variantId } });
      if (url) goToStripe(url);
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setLoadingId(null);
    }
  };

  const handleBuy = async (course: ProductFull) => {
    const v = defaultVariant(course);
    if (!v) return;
    if (!user) {
      setGuestProduct(course);
      return;
    }
    await startCheckout(v.id, course.id);
  };

  const submitGuestCheckout = async () => {
    if (!guestProduct) return;
    const v = defaultVariant(guestProduct);
    if (!v) return;
    const email = guestEmail.trim();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      toast.error("Ingresa un correo válido");
      return;
    }
    setCheckoutUrl(null);
    setLoadingId(guestProduct.id);
    try {
      const { url } = await guestCheckout({ data: { variantId: v.id, email } });
      if (url) goToStripe(url);
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setLoadingId(null);
    }
  };

  const openRegister = (course: ProductFull) => {
    const upcoming = sessionsByProduct[course.id] ?? [];
    if (upcoming.length === 0) return;
    setRegisterCourse(course);
    setRegisterSessionId(upcoming[0].id);
    setRegName(user?.user_metadata?.display_name ?? "");
    setRegEmail(user?.email ?? "");
    setRegPhone("");
    setRegisteredInfo(null);
  };

  const closeRegister = () => {
    setRegisterCourse(null);
    setRegisterSessionId("");
    setRegName("");
    setRegEmail("");
    setRegPhone("");
    setRegisteredInfo(null);
  };

  const submitRegister = async () => {
    if (!registerSessionId) return;
    const name = regName.trim();
    const email = regEmail.trim();
    if (name.length < 1) { toast.error("Ingresa tu nombre"); return; }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { toast.error("Ingresa un correo válido"); return; }
    setRegistering(true);
    try {
      const res = await register({ data: { sessionId: registerSessionId, name, email, phone: regPhone.trim() || undefined } });
      setRegisteredInfo({ title: res.courseTitle, startsAt: res.startsAt });
      toast.success("¡Registro confirmado! Revisa tu correo.");
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setRegistering(false);
    }
  };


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
            const hasSessions = upcoming.length > 0;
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

                  {nextSession && (
                    <div className="mt-3 flex items-center gap-2 rounded-lg border border-primary/30 bg-primary/5 px-3 py-2 text-xs">
                      <CalendarDays className="h-3.5 w-3.5 text-primary" />
                      <span className="font-semibold uppercase tracking-wider text-primary">Próxima sesión:</span>
                      <span className="text-foreground">{formatSessionDate(nextSession.starts_at)}</span>
                    </div>
                  )}

                  {c.features.length > 0 && (
                    <ul className="mt-4 flex-1 space-y-2 text-sm text-muted-foreground">
                      {c.features.slice(0, 5).map((f) => (
                        <li key={f.id}>· {f.text}</li>
                      ))}
                    </ul>
                  )}
                  {hasSessions ? (
                    <Button onClick={() => openRegister(c)} className="mt-6 w-full">
                      {isPaid ? "Registrarme" : "Registrarme gratis"} <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  ) : isPaid ? (
                    <Button
                      onClick={() => handleBuy(c)}
                      disabled={loadingId === c.id}
                      className="mt-6 w-full"
                    >
                      {loadingId === c.id ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                      Comprar curso <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  ) : (
                    <Button asChild className="mt-6 w-full" variant="outline">
                      <Link to="/contacto">
                        {isQuote ? "Cotizar" : "Acceder"} <ArrowRight className="ml-2 h-4 w-4" />
                      </Link>
                    </Button>
                  )}
                </div>
              </FadeIn>
            );
          })}
        </div>
      )}

      <Dialog open={!!guestProduct} onOpenChange={(open) => { if (!open && !redirecting) { setGuestProduct(null); setGuestEmail(""); setCheckoutUrl(null); } }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{redirecting ? "Redirigiendo a Stripe…" : "Continuar con tu compra"}</DialogTitle>
            <DialogDescription>
              {redirecting
                ? "Te estamos llevando a la pasarela segura de Stripe para completar el pago."
                : "Ingresa tu correo para procesar el pago. Después te enviaremos un enlace para activar tu cuenta."}
            </DialogDescription>
          </DialogHeader>
          {redirecting ? (
            <div className="flex flex-col items-center gap-3 py-4">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
              {checkoutUrl && (
                <a href={checkoutUrl} className="text-sm font-medium text-primary underline underline-offset-4">
                  Si no se abre automáticamente, haz clic aquí
                </a>
              )}
            </div>
          ) : (
            <div className="space-y-2">
              <Label htmlFor="guest-email-course">Correo electrónico</Label>
              <Input
                id="guest-email-course"
                type="email"
                placeholder="tu@correo.com"
                value={guestEmail}
                onChange={(e) => setGuestEmail(e.target.value)}
                autoFocus
                onKeyDown={(e) => { if (e.key === "Enter") submitGuestCheckout(); }}
              />
            </div>
          )}
          {!redirecting && (
            <DialogFooter>
              <Button variant="outline" onClick={() => { setGuestProduct(null); setGuestEmail(""); }}>
                Cancelar
              </Button>
              <Button onClick={submitGuestCheckout} disabled={loadingId === guestProduct?.id}>
                {loadingId === guestProduct?.id ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                Ir a pagar
              </Button>
            </DialogFooter>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={!!registerCourse} onOpenChange={(o) => { if (!o) closeRegister(); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {registeredInfo ? "¡Registro confirmado!" : `Registrarme: ${registerCourse?.title ?? ""}`}
            </DialogTitle>
            <DialogDescription>
              {registeredInfo
                ? `Te enviamos un correo con los detalles y un evento .ics para tu calendario.`
                : "Te enviaremos el enlace de Google Meet por correo."}
            </DialogDescription>
          </DialogHeader>
          {registeredInfo ? (
            <div className="rounded-lg border border-primary/30 bg-primary/5 p-4 text-sm">
              <div className="font-bold">{registeredInfo.title}</div>
              <div className="mt-1 text-muted-foreground">{formatSessionDate(registeredInfo.startsAt)} (CDMX)</div>
            </div>
          ) : (
            <div className="space-y-3">
              {registerCourse && (sessionsByProduct[registerCourse.id]?.length ?? 0) > 1 && (
                <div className="space-y-1">
                  <Label>Elige la fecha</Label>
                  <select
                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    value={registerSessionId}
                    onChange={(e) => setRegisterSessionId(e.target.value)}
                  >
                    {sessionsByProduct[registerCourse.id].map((s) => (
                      <option key={s.id} value={s.id}>{formatSessionDate(s.starts_at)}</option>
                    ))}
                  </select>
                </div>
              )}
              <div className="space-y-1">
                <Label htmlFor="reg-name">Nombre</Label>
                <Input id="reg-name" value={regName} onChange={(e) => setRegName(e.target.value)} autoFocus />
              </div>
              <div className="space-y-1">
                <Label htmlFor="reg-email">Correo</Label>
                <Input id="reg-email" type="email" value={regEmail} onChange={(e) => setRegEmail(e.target.value)} />
              </div>
              <div className="space-y-1">
                <Label htmlFor="reg-phone">Teléfono (opcional)</Label>
                <Input id="reg-phone" value={regPhone} onChange={(e) => setRegPhone(e.target.value)} />
              </div>
            </div>
          )}
          <DialogFooter>
            {registeredInfo ? (
              <Button onClick={closeRegister}>Listo</Button>
            ) : (
              <>
                <Button variant="outline" onClick={closeRegister}>Cancelar</Button>
                <Button onClick={submitRegister} disabled={registering}>
                  {registering && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Confirmar registro
                </Button>
              </>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function formatSessionDate(iso: string) {
  return new Intl.DateTimeFormat("es-MX", {
    weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit",
    timeZone: "America/Mexico_City",
  }).format(new Date(iso)).toUpperCase();
}

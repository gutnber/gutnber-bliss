import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Check, X, ArrowRight, Loader2 } from "lucide-react";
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
import { listVisibleProductsByTypes, type ProductFull } from "@/lib/catalog-api";
import { useAuth } from "@/hooks/use-auth";
import { createCheckoutSession, createGuestCheckoutSession } from "@/lib/billing.functions";

export const Route = createFileRoute("/precios")({
  head: () => ({
    meta: [
      { title: "Planes y Precios — Gutnber" },
      { name: "description", content: "Planes de suscripción mensual en MXN para identidad corporativa, redes sociales y Suite Mayor con CRM e IA. Sin contratos forzosos." },
      { property: "og:title", content: "Planes y Precios — Gutnber" },
      { property: "og:description", content: "Suscripciones mensuales sin contratos forzosos." },
      { property: "og:url", content: "https://www.gutnber.com/precios" },
    ],
    links: [
      { rel: "canonical", href: "https://www.gutnber.com/precios" },
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Service",
          serviceType: "Suscripción mensual de marketing digital",
          provider: { "@type": "Organization", name: "Gutnber", url: "https://www.gutnber.com" },
          areaServed: { "@type": "Country", name: "Mexico" },
          offers: [
            { "@type": "Offer", name: "Identidad", price: "1200", priceCurrency: "MXN" },
            { "@type": "Offer", name: "Redes", price: "1800", priceCurrency: "MXN" },
            { "@type": "Offer", name: "Suite Mayor", price: "3500", priceCurrency: "MXN" },
          ],
        }),
      },
    ],
  }),
  component: PreciosPage,
});

function formatPrice(p: ProductFull) {
  const v = p.variants.find((x) => x.is_default) ?? p.variants[0];
  if (!v) return { price: "—", period: "" };
  if (v.billing_period === "free") return { price: "Gratis", period: "" };
  if (v.billing_period === "quote") return { price: "Cotización", period: v.pricing_note ?? "" };
  const price = `$${(v.price_mxn ?? 0).toLocaleString("es-MX")}`;
  const period = v.billing_period === "monthly" ? "MXN/mes" : v.billing_period === "annual" ? "MXN/año" : "MXN";
  return { price, period };
}

function PreciosPage() {
  const { isAdmin, user } = useAuth();
  const checkout = useServerFn(createCheckoutSession);
  const guestCheckout = useServerFn(createGuestCheckoutSession);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [guestPlan, setGuestPlan] = useState<ProductFull | null>(null);
  const [guestEmail, setGuestEmail] = useState("");
  const [checkoutUrl, setCheckoutUrl] = useState<string | null>(null);
  const [redirecting, setRedirecting] = useState(false);

  const goToStripe = (url: string) => {
    setCheckoutUrl(url);
    setRedirecting(true);
    window.location.assign(url);
  };

  const startCheckout = async (variantId: string, planId: string) => {
    setLoadingId(planId);
    try {
      const { url } = await checkout({ data: { variantId } });
      if (url) goToStripe(url);
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setLoadingId(null);
    }
  };

  const handleBuy = async (plan: ProductFull) => {
    const v = plan.variants.find((x) => x.is_default) ?? plan.variants[0];
    if (!v) return;
    if (!user) {
      setGuestPlan(plan);
      return;
    }
    await startCheckout(v.id, plan.id);
  };

  const submitGuestCheckout = async () => {
    if (!guestPlan) return;
    const v = guestPlan.variants.find((x) => x.is_default) ?? guestPlan.variants[0];
    if (!v) return;
    const email = guestEmail.trim();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      toast.error("Ingresa un correo válido");
      return;
    }
    setCheckoutUrl(null);
    setLoadingId(guestPlan.id);
    try {
      const { url } = await guestCheckout({ data: { variantId: v.id, email } });
      if (url) goToStripe(url);
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setLoadingId(null);
    }
  };



  const { data: plans, isLoading } = useQuery({
    queryKey: ["public", "products", "plan"],
    queryFn: () => listVisibleProductsByTypes(["plan"]),
  });
  const { data: addons } = useQuery({
    queryKey: ["public", "products", "addon"],
    queryFn: () => listVisibleProductsByTypes(["addon"]),
  });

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

      {isLoading ? (
        <div className="flex justify-center py-16"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
      ) : !plans || plans.length === 0 ? (
        <EmptyState isAdmin={isAdmin} message="Aún no hay planes publicados." />
      ) : (
        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {plans.map((plan, i) => {
            const { price, period } = formatPrice(plan);
            const altVariants = plan.variants.filter((v) => !v.is_default).slice(0, 2);
            return (
              <FadeIn key={plan.id} delay={i * 0.1}>
                <div className={`relative flex h-full flex-col rounded-2xl border p-6 sm:p-8 ${plan.is_featured ? "border-primary bg-primary/5 shadow-xl" : "border-border/50 bg-card"}`}>
                  {plan.badge_text && (
                    <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-accent px-3 py-1 text-xs font-bold text-accent-foreground">
                      {plan.badge_text}
                    </span>
                  )}
                  <h2 className="text-xl font-bold text-foreground">{plan.title}</h2>
                  {plan.subtitle && <p className="mt-1 text-xs uppercase tracking-wider text-muted-foreground">{plan.subtitle}</p>}
                  {plan.description && <p className="mt-2 text-sm text-muted-foreground">{plan.description}</p>}
                  <div className="mt-4 flex items-baseline gap-1">
                    <span className="text-4xl font-extrabold tracking-tight text-foreground">{price}</span>
                    {period && <span className="text-sm text-muted-foreground">{period}</span>}
                  </div>

                  {altVariants.length > 0 && (
                    <div className="mt-2 space-y-1">
                      {altVariants.map((v) => (
                        <div key={v.id} className="rounded-lg bg-secondary/60 px-3 py-2 text-xs text-muted-foreground">
                          También: <span className="font-semibold text-foreground">{v.label}</span> — ${(v.price_mxn ?? 0).toLocaleString("es-MX")} MXN
                        </div>
                      ))}
                    </div>
                  )}

                  <ul className="mt-6 flex-1 space-y-3">
                    {plan.features.map((f) => (
                      <li key={f.id} className="flex items-start gap-2 text-sm">
                        {f.included ? <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" /> : <X className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground/50" />}
                        <span className={f.included ? "text-foreground" : "text-muted-foreground/70 line-through"}>{f.text}</span>
                      </li>
                    ))}
                  </ul>

                  <Button
                    onClick={() => handleBuy(plan)}
                    disabled={loadingId === plan.id}
                    className="mt-6 w-full"
                    variant={plan.is_featured ? "default" : "outline"}
                  >
                    {loadingId === plan.id ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : null}
                    Elegir {plan.title} <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              </FadeIn>
            );
          })}
        </div>
      )}

      {addons && addons.length > 0 && (
        <FadeIn>
          <div className="mt-16">
            <h2 className="text-2xl font-bold text-foreground">Servicios adicionales</h2>
            <p className="mt-2 text-muted-foreground">Cotización aparte según el proyecto. Pregúntanos sin compromiso.</p>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {addons.map((a) => {
                const v = a.variants[0];
                return (
                  <div key={a.id} className="rounded-xl border border-border/50 bg-card p-4 hover:border-primary/20">
                    <p className="text-sm font-medium text-foreground">{a.title}</p>
                    {a.description && <p className="mt-1 text-xs text-muted-foreground">{a.description}</p>}
                    {v?.pricing_note && <p className="mt-1 text-xs text-muted-foreground italic">{v.pricing_note}</p>}
                  </div>
                );
              })}
            </div>
          </div>
        </FadeIn>
      )}

      <Dialog open={!!guestPlan} onOpenChange={(open) => { if (!open && !redirecting) { setGuestPlan(null); setGuestEmail(""); setCheckoutUrl(null); } }}>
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
              <Label htmlFor="guest-email">Correo electrónico</Label>
              <Input
                id="guest-email"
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
              <Button variant="outline" onClick={() => { setGuestPlan(null); setGuestEmail(""); }}>
                Cancelar
              </Button>
              <Button onClick={submitGuestCheckout} disabled={loadingId === guestPlan?.id}>
                {loadingId === guestPlan?.id ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                Ir a pagar
              </Button>
            </DialogFooter>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function EmptyState({ isAdmin, message }: { isAdmin: boolean; message: string }) {
  return (
    <div className="mx-auto mt-12 max-w-md rounded-2xl border border-dashed border-border bg-muted/30 p-12 text-center">
      <p className="text-muted-foreground">{message}</p>
      {isAdmin && (
        <Link to="/admin/catalog" className="mt-4 inline-block text-sm font-medium text-primary underline">Ir al panel de catálogo →</Link>
      )}
    </div>
  );
}

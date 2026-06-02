import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, RefreshCw, Gift, XCircle, ArrowLeftRight, ExternalLink, Search } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { supabase } from "@/integrations/supabase/client";
import {
  adminListSubscriptions,
  adminCancelSubscription,
  adminUpdateSubscription,
  adminGrantSubscription,
} from "@/lib/billing.functions";

export const Route = createFileRoute("/admin/subscriptions")({
  head: () => ({
    meta: [
      { title: "Suscripciones — Admin" },
      { name: "robots", content: "noindex,nofollow" },
    ],
  }),
  component: AdminSubscriptionsPage,
});

type Subscription = {
  id: string;
  status: string;
  stripe_subscription_id: string;
  current_period_start: string | null;
  current_period_end: string | null;
  cancel_at_period_end: boolean;
  trial_end: string | null;
  created_at: string;
  customers: { email: string | null; user_id: string | null } | null;
  products: { title: string } | null;
  product_variants: { label: string | null; price_mxn: number | null; billing_period: string } | null;
};

type VariantRow = {
  id: string;
  label: string | null;
  price_mxn: number | null;
  billing_period: string;
  stripe_price_id: string | null;
  product_id: string;
  products: { title: string; is_visible: boolean } | null;
};

const STATUS_TONE: Record<string, string> = {
  active: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30",
  trialing: "bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/30",
  past_due: "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30",
  canceled: "bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30",
  incomplete: "bg-foreground/10 text-foreground/70 border-foreground/20",
  unpaid: "bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30",
};

function formatMxn(cents: number | null | undefined) {
  if (cents == null) return "—";
  return new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN", maximumFractionDigits: 0 }).format(cents);
}

function formatDate(iso: string | null) {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("es-MX", { day: "2-digit", month: "short", year: "numeric" });
}

function AdminSubscriptionsPage() {
  const qc = useQueryClient();
  const listFn = useServerFn(adminListSubscriptions);
  const cancelFn = useServerFn(adminCancelSubscription);
  const updateFn = useServerFn(adminUpdateSubscription);
  const grantFn = useServerFn(adminGrantSubscription);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const subsQuery = useQuery({
    queryKey: ["admin", "subscriptions"],
    queryFn: () => listFn(),
  });

  const variantsQuery = useQuery({
    queryKey: ["admin", "variants-with-stripe"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("product_variants")
        .select("id, label, price_mxn, billing_period, stripe_price_id, product_id, products(title, is_visible)")
        .order("sort_order", { ascending: true });
      if (error) throw error;
      return (data ?? []) as unknown as VariantRow[];
    },
  });

  const cancelMutation = useMutation({
    mutationFn: (vars: { subscriptionId: string; atPeriodEnd: boolean }) =>
      cancelFn({ data: vars }),
    onSuccess: () => {
      toast.success("Suscripción cancelada");
      qc.invalidateQueries({ queryKey: ["admin", "subscriptions"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const changeMutation = useMutation({
    mutationFn: (vars: { subscriptionId: string; newVariantId: string }) =>
      updateFn({ data: vars }),
    onSuccess: () => {
      toast.success("Plan actualizado");
      qc.invalidateQueries({ queryKey: ["admin", "subscriptions"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const grantMutation = useMutation({
    mutationFn: (vars: { userEmail: string; variantId: string; trialDays: number }) =>
      grantFn({ data: vars }),
    onSuccess: () => {
      toast.success("Acceso otorgado");
      qc.invalidateQueries({ queryKey: ["admin", "subscriptions"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const subscriptions = (subsQuery.data?.subscriptions ?? []) as unknown as Subscription[];
  const variants = variantsQuery.data ?? [];

  const filtered = useMemo(() => {
    return subscriptions.filter((s) => {
      if (statusFilter !== "all" && s.status !== statusFilter) return false;
      if (search) {
        const q = search.toLowerCase();
        const hay = `${s.customers?.email ?? ""} ${s.products?.title ?? ""} ${s.stripe_subscription_id}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [subscriptions, search, statusFilter]);

  const counts = useMemo(() => {
    const c = { total: subscriptions.length, active: 0, trialing: 0, canceled: 0, mrr: 0 };
    for (const s of subscriptions) {
      if (s.status === "active") c.active += 1;
      if (s.status === "trialing") c.trialing += 1;
      if (s.status === "canceled") c.canceled += 1;
      if ((s.status === "active" || s.status === "trialing") && s.product_variants) {
        const price = s.product_variants.price_mxn ?? 0;
        if (s.product_variants.billing_period === "monthly") c.mrr += price;
        else if (s.product_variants.billing_period === "annual") c.mrr += Math.round(price / 12);
      }
    }
    return c;
  }, [subscriptions]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="text-[10px] uppercase tracking-[0.3em] text-foreground/60">Billing</div>
          <h1 className="font-display text-3xl">Suscripciones</h1>
          <p className="mt-1 text-sm text-foreground/65">
            Gestiona suscripciones activas, cambia planes y otorga accesos cortesía.
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => qc.invalidateQueries({ queryKey: ["admin", "subscriptions"] })}
            disabled={subsQuery.isFetching}
          >
            <RefreshCw className={`mr-2 h-4 w-4 ${subsQuery.isFetching ? "animate-spin" : ""}`} />
            Refrescar
          </Button>
          <GrantDialog
            variants={variants}
            onGrant={(vars) => grantMutation.mutateAsync(vars)}
            pending={grantMutation.isPending}
          />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Totales" value={counts.total} />
        <Stat label="Activas" value={counts.active} accent="emerald" />
        <Stat label="En prueba" value={counts.trialing} accent="sky" />
        <Stat label="MRR estimado" value={formatMxn(counts.mrr)} accent="amber" />
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground/40" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por email, producto o ID de Stripe"
            className="pl-9"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[180px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos los estados</SelectItem>
            <SelectItem value="active">Activas</SelectItem>
            <SelectItem value="trialing">En prueba</SelectItem>
            <SelectItem value="past_due">Atrasadas</SelectItem>
            <SelectItem value="canceled">Canceladas</SelectItem>
            <SelectItem value="incomplete">Incompletas</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {subsQuery.isLoading ? (
        <div className="flex min-h-[40vh] items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-foreground/60" />
        </div>
      ) : subsQuery.isError ? (
        <div className="rounded-md border border-rose-500/30 bg-rose-500/10 p-6 text-sm text-rose-700 dark:text-rose-300">
          {(subsQuery.error as Error).message}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-md border border-dashed border-foreground/15 p-12 text-center text-sm text-foreground/60">
          {subscriptions.length === 0
            ? "Aún no hay suscripciones. Cuando un cliente complete el checkout, aparecerá aquí."
            : "Ningún resultado para los filtros aplicados."}
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg border border-foreground/10">
          <table className="w-full text-sm">
            <thead className="bg-foreground/[0.03] text-left text-[11px] uppercase tracking-wider text-foreground/55">
              <tr>
                <th className="px-4 py-3">Cliente</th>
                <th className="px-4 py-3">Producto / Plan</th>
                <th className="px-4 py-3">Estado</th>
                <th className="px-4 py-3">Periodo</th>
                <th className="px-4 py-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-foreground/10">
              {filtered.map((sub) => (
                <SubscriptionRow
                  key={sub.id}
                  sub={sub}
                  variants={variants}
                  onCancel={(atPeriodEnd) =>
                    cancelMutation.mutateAsync({ subscriptionId: sub.id, atPeriodEnd })
                  }
                  onChange={(newVariantId) =>
                    changeMutation.mutateAsync({ subscriptionId: sub.id, newVariantId })
                  }
                  cancelPending={cancelMutation.isPending}
                  changePending={changeMutation.isPending}
                />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function Stat({ label, value, accent }: { label: string; value: string | number; accent?: "emerald" | "sky" | "amber" }) {
  const accentClass =
    accent === "emerald"
      ? "text-emerald-600 dark:text-emerald-400"
      : accent === "sky"
        ? "text-sky-600 dark:text-sky-400"
        : accent === "amber"
          ? "text-amber-600 dark:text-amber-400"
          : "text-foreground";
  return (
    <div className="rounded-lg border border-foreground/10 p-4">
      <div className="text-[10px] uppercase tracking-[0.25em] text-foreground/55">{label}</div>
      <div className={`mt-2 font-display text-2xl ${accentClass}`}>{value}</div>
    </div>
  );
}

function SubscriptionRow({
  sub,
  variants,
  onCancel,
  onChange,
  cancelPending,
  changePending,
}: {
  sub: Subscription;
  variants: VariantRow[];
  onCancel: (atPeriodEnd: boolean) => Promise<unknown>;
  onChange: (newVariantId: string) => Promise<unknown>;
  cancelPending: boolean;
  changePending: boolean;
}) {
  const [changeOpen, setChangeOpen] = useState(false);
  const [newVariantId, setNewVariantId] = useState<string>("");
  const tone = STATUS_TONE[sub.status] ?? STATUS_TONE.incomplete;
  const variant = sub.product_variants;

  return (
    <tr className="bg-background hover:bg-foreground/[0.02]">
      <td className="px-4 py-3 align-top">
        <div className="font-medium">{sub.customers?.email ?? "—"}</div>
        <div className="mt-1 text-xs text-foreground/55">
          Creada {formatDate(sub.created_at)}
        </div>
      </td>
      <td className="px-4 py-3 align-top">
        <div className="font-medium">{sub.products?.title ?? "—"}</div>
        <div className="mt-1 text-xs text-foreground/60">
          {variant?.label ?? variant?.billing_period ?? "—"}
          {variant?.price_mxn != null && (
            <span className="ml-2 text-foreground/80">{formatMxn(variant.price_mxn)}</span>
          )}
        </div>
      </td>
      <td className="px-4 py-3 align-top">
        <Badge variant="outline" className={`border ${tone} capitalize`}>
          {sub.status.replace("_", " ")}
        </Badge>
        {sub.cancel_at_period_end && (
          <div className="mt-1 text-[11px] text-amber-600 dark:text-amber-400">Cancelará al final del periodo</div>
        )}
      </td>
      <td className="px-4 py-3 align-top text-xs text-foreground/70">
        {sub.trial_end && new Date(sub.trial_end) > new Date() ? (
          <span>Prueba hasta {formatDate(sub.trial_end)}</span>
        ) : (
          <>
            <div>{formatDate(sub.current_period_start)}</div>
            <div className="text-foreground/50">→ {formatDate(sub.current_period_end)}</div>
          </>
        )}
      </td>
      <td className="px-4 py-3 align-top">
        <div className="flex flex-wrap justify-end gap-2">
          <Dialog open={changeOpen} onOpenChange={setChangeOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm">
                <ArrowLeftRight className="mr-1.5 h-3.5 w-3.5" /> Cambiar plan
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Cambiar plan</DialogTitle>
                <DialogDescription>
                  El cambio se aplica de inmediato con prorrateo en Stripe.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-2">
                <Label>Nueva variante</Label>
                <Select value={newVariantId} onValueChange={setNewVariantId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecciona una variante" />
                  </SelectTrigger>
                  <SelectContent>
                    {variants
                      .filter((v) => v.stripe_price_id)
                      .map((v) => (
                        <SelectItem key={v.id} value={v.id}>
                          {v.products?.title} — {v.label ?? v.billing_period} · {formatMxn(v.price_mxn)}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>
              <DialogFooter>
                <Button variant="ghost" onClick={() => setChangeOpen(false)}>
                  Cancelar
                </Button>
                <Button
                  disabled={!newVariantId || changePending}
                  onClick={async () => {
                    await onChange(newVariantId);
                    setChangeOpen(false);
                    setNewVariantId("");
                  }}
                >
                  {changePending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Aplicar cambio
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="outline" size="sm" disabled={sub.status === "canceled"}>
                <XCircle className="mr-1.5 h-3.5 w-3.5" /> Cancelar
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Cancelar suscripción</AlertDialogTitle>
                <AlertDialogDescription>
                  Por defecto se cancela al final del periodo facturado. Elige “Cancelar ahora” solo si necesitas terminar el acceso inmediatamente.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter className="gap-2">
                <AlertDialogCancel>Volver</AlertDialogCancel>
                <Button
                  variant="outline"
                  disabled={cancelPending}
                  onClick={() => onCancel(false)}
                >
                  Cancelar ahora
                </Button>
                <AlertDialogAction
                  disabled={cancelPending}
                  onClick={() => onCancel(true)}
                >
                  Cancelar al final del periodo
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>

          <a
            href={`https://dashboard.stripe.com/subscriptions/${sub.stripe_subscription_id}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 rounded-md border border-foreground/15 px-2.5 py-1.5 text-xs text-foreground/70 hover:bg-foreground/5"
          >
            Stripe <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </td>
    </tr>
  );
}

function GrantDialog({
  variants,
  onGrant,
  pending,
}: {
  variants: VariantRow[];
  onGrant: (vars: { userEmail: string; variantId: string; trialDays: number }) => Promise<unknown>;
  pending: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [variantId, setVariantId] = useState("");
  const [trialDays, setTrialDays] = useState(30);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm">
          <Gift className="mr-2 h-4 w-4" /> Otorgar acceso
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Otorgar suscripción cortesía</DialogTitle>
          <DialogDescription>
            Crea una suscripción en Stripe con periodo de prueba. Útil para clientes piloto o staff.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3">
          <div className="space-y-1.5">
            <Label htmlFor="grant-email">Email del usuario</Label>
            <Input
              id="grant-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="cliente@empresa.com"
            />
          </div>
          <div className="space-y-1.5">
            <Label>Variante</Label>
            <Select value={variantId} onValueChange={setVariantId}>
              <SelectTrigger>
                <SelectValue placeholder="Selecciona producto y plan" />
              </SelectTrigger>
              <SelectContent>
                {variants.length === 0 ? (
                  <div className="px-3 py-6 text-center text-xs text-foreground/60">
                    No hay variantes en el catálogo.
                  </div>
                ) : (
                  variants.map((v) => (
                    <SelectItem key={v.id} value={v.id} disabled={!v.stripe_price_id}>
                      {v.products?.title} — {v.label ?? v.billing_period} · {formatMxn(v.price_mxn)}
                      {!v.stripe_price_id && " · (sin Stripe)"}
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
            {variants.some((v) => !v.stripe_price_id) && (
              <p className="text-[11px] text-amber-600 dark:text-amber-400">
                Algunas variantes no están sincronizadas con Stripe. Ve a{" "}
                <a href="/admin/catalog" className="underline">/admin/catalog</a> y presiona “Sincronizar a Stripe”.
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="grant-trial">Días de prueba</Label>
            <Input
              id="grant-trial"
              type="number"
              min={1}
              max={365}
              value={trialDays}
              onChange={(e) => setTrialDays(Number(e.target.value) || 30)}
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={() => setOpen(false)}>
            Cancelar
          </Button>
          <Button
            disabled={!email || !variantId || pending}
            onClick={async () => {
              await onGrant({ userEmail: email, variantId, trialDays });
              setOpen(false);
              setEmail("");
              setVariantId("");
              setTrialDays(30);
            }}
          >
            {pending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Otorgar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

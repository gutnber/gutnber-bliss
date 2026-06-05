import { createFileRoute, redirect, useSearch } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, ExternalLink, CheckCircle2, XCircle, CalendarDays, Video, Clock, X } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import {
  listMySubscriptions,
  createBillingPortalSession,
} from "@/lib/billing.functions";
import {
  listMyCourseRegistrations,
  listMyCourseInterests,
  cancelInterest,
} from "@/lib/sessions.functions";

const searchSchema = z.object({
  status: z.enum(["success", "cancelled"]).optional(),
  session_id: z.string().optional(),
});

export const Route = createFileRoute("/cuenta")({
  validateSearch: searchSchema,
  head: () => ({
    meta: [
      { title: "Mi cuenta — Gutnber" },
      { name: "robots", content: "noindex,nofollow" },
    ],
  }),
  beforeLoad: async ({ search }) => {
    // Allow the success landing (post-checkout) without an active session.
    if (search.status === "success") return;
    // Give Supabase a brief window to hydrate the session after OAuth
    // round-trips before deciding to bounce to /login.
    let user = (await supabase.auth.getUser()).data.user;
    if (!user) {
      const { data: sessionData } = await supabase.auth.getSession();
      user = sessionData.session?.user ?? null;
    }
    if (!user) {
      throw redirect({ to: "/login", search: { redirect: "/cuenta" } });
    }
  },
  component: AccountPage,
});

interface SubRow {
  id: string;
  stripe_subscription_id: string;
  status: string;
  current_period_end: string | null;
  cancel_at_period_end: boolean;
  trial_end: string | null;
  products?: { title: string; slug: string } | null;
  product_variants?: { label: string | null; price_mxn: number | null; billing_period: string } | null;
}

function AccountPage() {
  const { status } = useSearch({ from: "/cuenta" });
  const fetchSubs = useServerFn(listMySubscriptions);
  const openPortal = useServerFn(createBillingPortalSession);
  const [portalLoading, setPortalLoading] = useState(false);
  const [hasUser, setHasUser] = useState<boolean | null>(null);
  const [userInfo, setUserInfo] = useState<{ name: string; email: string } | null>(null);
  const queryClient = useQueryClient();

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      const u = data.user;
      setHasUser(!!u);
      if (u) {
        const name =
          (u.user_metadata?.display_name as string | undefined) ??
          (u.user_metadata?.full_name as string | undefined) ??
          (u.user_metadata?.name as string | undefined) ??
          (u.email?.split("@")[0] ?? "");
        setUserInfo({ name, email: u.email ?? "" });
      }
    });
  }, []);

  // Force a fresh fetch every time the page mounts (e.g. after OAuth/register)
  useEffect(() => {
    if (hasUser !== true) return;
    queryClient.invalidateQueries({ queryKey: ["my-course-registrations"] });
    queryClient.invalidateQueries({ queryKey: ["my-course-interests"] });
    queryClient.invalidateQueries({ queryKey: ["my-subscriptions"] });
  }, [hasUser, queryClient]);

  useEffect(() => {
    if (status === "success" && hasUser) toast.success("¡Pago exitoso! Tu suscripción se está activando.");
    if (status === "cancelled") toast.info("Checkout cancelado.");
  }, [status, hasUser]);

  const { data, isLoading } = useQuery({
    queryKey: ["my-subscriptions"],
    queryFn: () => fetchSubs(),
    enabled: hasUser === true,
    refetchInterval: (query) => {
      if (status !== "success") return false;
      const subs = (query.state.data?.subscriptions ?? []) as SubRow[];
      const hasActive = subs.some((s) => s.status === "active" || s.status === "trialing");
      return hasActive ? false : 3000;
    },
  });
  const fetchCourses = useServerFn(listMyCourseRegistrations);
  const { data: coursesData, isLoading: coursesLoading } = useQuery({
    queryKey: ["my-course-registrations"],
    queryFn: () => fetchCourses(),
    enabled: hasUser === true,
  });
  const fetchInterests = useServerFn(listMyCourseInterests);
  const { data: interestsData, isLoading: interestsLoading } = useQuery({
    queryKey: ["my-course-interests"],
    queryFn: () => fetchInterests(),
    enabled: hasUser === true,
  });
  const cancelInterestFn = useServerFn(cancelInterest);

  if (hasUser === false && status === "success") {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 sm:px-6 text-center">
        <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-500" />
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight">¡Pago confirmado!</h1>
        <p className="mt-3 text-muted-foreground">
          Te enviamos un correo con un enlace para activar tu cuenta y definir tu contraseña.
          Una vez activada, podrás ver y administrar tu suscripción aquí.
        </p>
        <p className="mt-2 text-xs text-muted-foreground">
          Si no lo encuentras, revisa tu carpeta de spam.
        </p>
      </div>
    );
  }


  const handlePortal = async () => {
    setPortalLoading(true);
    try {
      const { url } = await openPortal();
      if (url) window.location.href = url;
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setPortalLoading(false);
    }
  };

  const subs = (data?.subscriptions ?? []) as SubRow[];
  const registrations = (coursesData?.registrations ?? []) as RegRow[];
  const interests = (interestsData?.interests ?? []) as InterestRow[];

  const handleCancelInterest = async (productId: string) => {
    try {
      await cancelInterestFn({ data: { productId } });
      await queryClient.invalidateQueries({ queryKey: ["my-course-interests"] });
      toast.success("Interés cancelado");
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <h1 className="text-3xl font-extrabold tracking-tight">
        {userInfo?.name ? `Hola, ${userInfo.name}` : "Mi cuenta"}
      </h1>
      {userInfo?.email && (
        <p className="mt-1 text-xs text-muted-foreground">{userInfo.email}</p>
      )}
      <p className="mt-2 text-sm text-muted-foreground">
        Gestiona tus cursos, suscripción y método de pago.
      </p>

      <div className="mt-8 rounded-2xl border border-border/60 bg-card p-6">
        <h2 className="text-lg font-semibold">Mis cursos</h2>
        {coursesLoading || interestsLoading ? (
          <div className="flex justify-center py-8">
            <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
          </div>
        ) : registrations.length === 0 && interests.length === 0 ? (
          <p className="mt-6 rounded-lg border border-dashed border-border bg-muted/30 p-6 text-center text-sm text-muted-foreground">
            Aún no estás registrado en cursos.
          </p>
        ) : (
          <div className="mt-6 space-y-3">
            {registrations.map((r) => (
              <RegistrationRow key={r.id} reg={r} />
            ))}
            {interests.map((i) => (
              <InterestRowCard key={i.id} interest={i} onCancel={() => handleCancelInterest(i.product_id)} />
            ))}
          </div>
        )}
      </div>

      <div className="mt-8 rounded-2xl border border-border/60 bg-card p-6">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-lg font-semibold">Suscripciones</h2>
          {subs.length > 0 && (
            <Button onClick={handlePortal} disabled={portalLoading} size="sm">
              {portalLoading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <ExternalLink className="mr-2 h-4 w-4" />
              )}
              Administrar pago
            </Button>
          )}
        </div>

        {isLoading ? (
          <div className="flex justify-center py-8">
            <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
          </div>
        ) : subs.length === 0 ? (
          <p className="mt-6 rounded-lg border border-dashed border-border bg-muted/30 p-6 text-center text-sm text-muted-foreground">
            Aún no tienes suscripciones activas.
          </p>
        ) : (
          <div className="mt-6 space-y-3">
            {subs.map((s) => (
              <SubscriptionRow key={s.id} sub={s} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

interface RegRow {
  id: string;
  status: string;
  created_at: string;
  course_sessions?: {
    id: string;
    starts_at: string;
    duration_minutes: number;
    meet_url: string | null;
    location_note: string | null;
    products?: { id: string; title: string; slug: string } | null;
  } | null;
}

function RegistrationRow({ reg }: { reg: RegRow }) {
  const s = reg.course_sessions;
  const title = s?.products?.title ?? "Curso";
  const upcoming = s ? new Date(s.starts_at).getTime() > Date.now() : false;
  return (
    <div className="rounded-xl border border-border/60 bg-background p-4">
      <div className="flex items-center gap-2">
        <CheckCircle2 className="h-4 w-4 text-emerald-500" />
        <h3 className="font-semibold">{title}</h3>
        <Badge variant={upcoming ? "default" : "secondary"}>{upcoming ? "próximo" : "pasado"}</Badge>
      </div>
      {s && (
        <p className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
          <CalendarDays className="h-3.5 w-3.5" />
          {new Date(s.starts_at).toLocaleString("es-MX", { dateStyle: "medium", timeStyle: "short", timeZone: "America/Mexico_City" })} · {s.duration_minutes} min
        </p>
      )}
      {s?.meet_url && upcoming && (
        <a
          href={s.meet_url}
          target="_blank"
          rel="noreferrer"
          className="mt-3 inline-flex items-center gap-2 text-xs font-semibold text-primary hover:underline"
        >
          <Video className="h-3.5 w-3.5" /> Unirme por Google Meet
        </a>
      )}
    </div>
  );
}

interface InterestRow {
  id: string;
  product_id: string;
  created_at: string;
  product: { id: string; title: string; slug: string } | null;
}

function InterestRowCard({ interest, onCancel }: { interest: InterestRow; onCancel: () => void }) {
  return (
    <div className="rounded-xl border border-border/60 bg-background p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-amber-500" />
            <h3 className="font-semibold">{interest.product?.title ?? "Curso"}</h3>
            <Badge variant="secondary">Próximamente</Badge>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            Te avisaremos por correo en cuanto abramos fechas.
          </p>
        </div>
        <Button variant="ghost" size="sm" onClick={onCancel}>
          <X className="mr-1 h-3.5 w-3.5" /> Cancelar interés
        </Button>
      </div>
    </div>
  );
}

function SubscriptionRow({ sub }: { sub: SubRow }) {
  const ok = sub.status === "active" || sub.status === "trialing";
  return (
    <div className="rounded-xl border border-border/60 bg-background p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            {ok ? <CheckCircle2 className="h-4 w-4 text-emerald-500" /> : <XCircle className="h-4 w-4 text-rose-500" />}
            <h3 className="font-semibold">{sub.products?.title ?? "Plan"}</h3>
            <Badge variant={ok ? "default" : "secondary"}>{sub.status}</Badge>
            {sub.cancel_at_period_end && <Badge variant="outline">Se cancela al final del periodo</Badge>}
          </div>
          {sub.product_variants && (
            <p className="mt-1 text-xs text-muted-foreground">
              {sub.product_variants.label ?? sub.product_variants.billing_period}
              {sub.product_variants.price_mxn != null && ` · $${sub.product_variants.price_mxn.toLocaleString("es-MX")} MXN`}
            </p>
          )}
          {sub.current_period_end && (
            <p className="mt-1 text-xs text-muted-foreground">
              Próximo cobro: {new Date(sub.current_period_end).toLocaleDateString("es-MX", { dateStyle: "medium" })}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { Inbox, Package, LayoutTemplate, Sparkles, Users, Mail, Loader2, CheckCircle2, XCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { sendContactTestEmail } from "@/lib/email-test.functions";

export const Route = createFileRoute("/admin/")({
  component: AdminOverview,
});

function AdminOverview() {
  const { data: stats } = useQuery({
    queryKey: ["admin", "overview"],
    queryFn: async () => {
      const [leads, products, sections, blocks, profiles] = await Promise.all([
        supabase.from("leads").select("*", { count: "exact", head: true }),
        supabase.from("products").select("*", { count: "exact", head: true }),
        supabase.from("site_sections").select("*", { count: "exact", head: true }),
        supabase.from("homepage_blocks").select("*", { count: "exact", head: true }),
        supabase.from("profiles").select("*", { count: "exact", head: true }),
      ]);
      return {
        leads: leads.count ?? 0,
        products: products.count ?? 0,
        sections: sections.count ?? 0,
        blocks: blocks.count ?? 0,
        users: profiles.count ?? 0,
      };
    },
  });

  const cards = [
    { to: "/admin/leads", label: "Contactos", value: stats?.leads, icon: Inbox },
    { to: "/admin/users", label: "Usuarios", value: stats?.users, icon: Users },
    { to: "/admin/catalog", label: "Productos", value: stats?.products, icon: Package },
    { to: "/admin/sections", label: "Secciones", value: stats?.sections, icon: LayoutTemplate },
    { to: "/admin/blocks", label: "Bloques", value: stats?.blocks, icon: Sparkles },
  ] as const;

  return (
    <div>
      <h1 className="text-3xl font-bold tracking-tight">Panel de admin</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Todo lo que está en el sitio público se controla desde aquí.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(({ to, label, value, icon: Icon }) => (
          <Link
            key={to}
            to={to}
            className="group rounded-2xl border border-border/60 bg-card p-5 transition hover:border-foreground hover:shadow-md"
          >
            <div className="flex items-center justify-between">
              <Icon className="h-5 w-5 text-muted-foreground" />
              <span className="text-2xl font-bold tabular-nums">{value ?? "—"}</span>
            </div>
            <div className="mt-3 text-sm font-semibold uppercase tracking-wider text-foreground/80 group-hover:text-foreground">
              {label}
            </div>
          </Link>
        ))}
      </div>

      <EmailHealthCheck />
    </div>
  );
}

function EmailHealthCheck() {
  const send = useServerFn(sendContactTestEmail);
  const [to, setTo] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{
    ok: boolean;
    status: number;
    from: string | null;
    to: string | null;
    response?: string;
    error: string | null;
  } | null>(null);

  const run = async () => {
    setLoading(true);
    setResult(null);
    try {
      const res = await send({ data: to.trim() ? { to: to.trim() } : {} });
      setResult(res);
      if (res.ok) toast.success(`Correo de prueba enviado a ${res.to}`);
      else toast.error(res.error ?? "Falló el envío");
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Error desconocido";
      setResult({ ok: false, status: 0, from: null, to: null, error: msg });
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mt-10 rounded-2xl border border-border/60 bg-card p-5">
      <div className="flex items-center gap-2">
        <Mail className="h-5 w-5 text-muted-foreground" />
        <h2 className="text-base font-semibold">Diagnóstico de correo (Resend)</h2>
      </div>
      <p className="mt-1 text-sm text-muted-foreground">
        Envía un correo de prueba para verificar que Resend acepta el request y entrega el mensaje. Deja vacío
        para enviar al destinatario por defecto.
      </p>
      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
        <Input
          type="email"
          placeholder="destinatario@ejemplo.com (opcional)"
          value={to}
          onChange={(e) => setTo(e.target.value)}
          className="sm:max-w-xs"
        />
        <Button onClick={run} disabled={loading}>
          {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Mail className="mr-2 h-4 w-4" />}
          Enviar prueba
        </Button>
      </div>
      {result && (
        <div
          className={`mt-4 rounded-lg border p-3 text-sm ${
            result.ok
              ? "border-emerald-500/40 bg-emerald-500/5 text-emerald-700 dark:text-emerald-300"
              : "border-red-500/40 bg-red-500/5 text-red-700 dark:text-red-300"
          }`}
        >
          <div className="flex items-center gap-2 font-medium">
            {result.ok ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
            {result.ok ? "Resend aceptó el envío" : "Resend rechazó el envío"}
            <span className="ml-2 rounded bg-foreground/10 px-1.5 py-0.5 font-mono text-xs">
              {result.status || "ERR"}
            </span>
          </div>
          <div className="mt-2 grid gap-1 text-xs text-foreground/80">
            {result.from && <div><span className="text-muted-foreground">From:</span> {result.from}</div>}
            {result.to && <div><span className="text-muted-foreground">To:</span> {result.to}</div>}
            {result.error && <div><span className="text-muted-foreground">Error:</span> {result.error}</div>}
            {result.response && (
              <pre className="mt-1 max-h-40 overflow-auto rounded bg-foreground/5 p-2 text-[11px] leading-relaxed">
                {result.response}
              </pre>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

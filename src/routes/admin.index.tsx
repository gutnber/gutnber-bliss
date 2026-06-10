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
    </div>
  );
}

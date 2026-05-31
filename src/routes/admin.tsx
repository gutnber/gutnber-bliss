import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Loader2, Mail, Phone, Building2, MessageSquare, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Admin — Gutnber" },
      { name: "robots", content: "noindex,nofollow" },
    ],
  }),
  component: AdminPage,
});

interface Lead {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  company: string | null;
  message: string;
  interested_in: string | null;
  status: string;
  created_at: string;
}

function AdminPage() {
  const { user, isAdmin, loading, rolesLoading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (loading || rolesLoading) return;
    if (!user) {
      navigate({ to: "/login", replace: true });
    } else if (!isAdmin) {
      toast.error("No tienes acceso a esta área");
      navigate({ to: "/", replace: true });
    }
  }, [user, isAdmin, loading, rolesLoading, navigate]);

  const { data: leads, isLoading, refetch, isFetching } = useQuery({
    queryKey: ["admin", "leads"],
    enabled: !!user && isAdmin,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("leads")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as Lead[];
    },
  });

  const updateStatus = async (id: string, status: string) => {
    const { error } = await supabase.from("leads").update({ status }).eq("id", id);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Estado actualizado");
    refetch();
  };

  if (loading || rolesLoading || !user || !isAdmin) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Panel de admin</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {leads?.length ?? 0} contactos recibidos
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => refetch()} disabled={isFetching}>
          <RefreshCw className={`mr-2 h-4 w-4 ${isFetching ? "animate-spin" : ""}`} />
          Refrescar
        </Button>
      </div>

      <div className="mt-8 space-y-4">
        {isLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : !leads || leads.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-muted/30 p-12 text-center">
            <p className="text-muted-foreground">Aún no hay contactos.</p>
          </div>
        ) : (
          leads.map((lead) => (
            <article
              key={lead.id}
              className="rounded-2xl border border-border/60 bg-card p-6 shadow-sm transition-shadow hover:shadow-md"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg font-semibold text-card-foreground">{lead.name}</h2>
                    <StatusBadge status={lead.status} />
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {new Date(lead.created_at).toLocaleString("es-MX", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </p>
                </div>
                <div className="flex gap-2">
                  {lead.status !== "contacted" && (
                    <Button size="sm" variant="outline" onClick={() => updateStatus(lead.id, "contacted")}>
                      Marcar contactado
                    </Button>
                  )}
                  {lead.status !== "closed" && (
                    <Button size="sm" variant="outline" onClick={() => updateStatus(lead.id, "closed")}>
                      Cerrar
                    </Button>
                  )}
                </div>
              </div>

              <div className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
                <a href={`mailto:${lead.email}`} className="flex items-center gap-2 text-foreground/80 hover:text-primary">
                  <Mail className="h-4 w-4" /> {lead.email}
                </a>
                {lead.phone && (
                  <a href={`tel:${lead.phone}`} className="flex items-center gap-2 text-foreground/80 hover:text-primary">
                    <Phone className="h-4 w-4" /> {lead.phone}
                  </a>
                )}
                {lead.company && (
                  <div className="flex items-center gap-2 text-foreground/80">
                    <Building2 className="h-4 w-4" /> {lead.company}
                  </div>
                )}
                {lead.interested_in && (
                  <div className="flex items-center gap-2 text-foreground/80">
                    <span className="rounded-md bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                      {lead.interested_in}
                    </span>
                  </div>
                )}
              </div>

              <div className="mt-4 flex gap-2 rounded-lg bg-muted/40 p-4 text-sm text-foreground/80">
                <MessageSquare className="h-4 w-4 shrink-0 text-muted-foreground" />
                <p className="whitespace-pre-wrap">{lead.message}</p>
              </div>
            </article>
          ))
        )}
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const variant =
    status === "new"
      ? "default"
      : status === "contacted"
      ? "secondary"
      : "outline";
  const label =
    status === "new" ? "Nuevo" : status === "contacted" ? "Contactado" : "Cerrado";
  return <Badge variant={variant}>{label}</Badge>;
}

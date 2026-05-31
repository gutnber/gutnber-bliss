import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Loader2, Mail, Phone, Building2, MessageSquare, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/admin/leads")({
  component: LeadsPage,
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

function LeadsPage() {
  const { data: leads, isLoading, refetch, isFetching } = useQuery({
    queryKey: ["admin", "leads"],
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
    if (error) return toast.error(error.message);
    toast.success("Estado actualizado");
    refetch();
  };

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Contactos</h1>
          <p className="mt-1 text-sm text-muted-foreground">{leads?.length ?? 0} recibidos</p>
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
          <div className="rounded-2xl border border-dashed border-border bg-muted/30 p-12 text-center text-muted-foreground">
            Aún no hay contactos.
          </div>
        ) : (
          leads.map((lead) => (
            <article key={lead.id} className="rounded-2xl border border-border/60 bg-card p-6 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg font-semibold">{lead.name}</h2>
                    <StatusBadge status={lead.status} />
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {new Date(lead.created_at).toLocaleString("es-MX", { dateStyle: "medium", timeStyle: "short" })}
                  </p>
                </div>
                <div className="flex gap-2">
                  {lead.status !== "contacted" && (
                    <Button size="sm" variant="outline" onClick={() => updateStatus(lead.id, "contacted")}>Marcar contactado</Button>
                  )}
                  {lead.status !== "closed" && (
                    <Button size="sm" variant="outline" onClick={() => updateStatus(lead.id, "closed")}>Cerrar</Button>
                  )}
                </div>
              </div>
              <div className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
                <a href={`mailto:${lead.email}`} className="flex items-center gap-2 hover:text-primary"><Mail className="h-4 w-4" /> {lead.email}</a>
                {lead.phone && <a href={`tel:${lead.phone}`} className="flex items-center gap-2 hover:text-primary"><Phone className="h-4 w-4" /> {lead.phone}</a>}
                {lead.company && <div className="flex items-center gap-2"><Building2 className="h-4 w-4" /> {lead.company}</div>}
                {lead.interested_in && <span className="rounded-md bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary w-fit">{lead.interested_in}</span>}
              </div>
              <div className="mt-4 flex gap-2 rounded-lg bg-muted/40 p-4 text-sm">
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
  const variant = status === "new" ? "default" : status === "contacted" ? "secondary" : "outline";
  const label = status === "new" ? "Nuevo" : status === "contacted" ? "Contactado" : "Cerrado";
  return <Badge variant={variant}>{label}</Badge>;
}

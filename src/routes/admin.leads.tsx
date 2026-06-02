import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  DndContext,
  closestCorners,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { useDroppable } from "@dnd-kit/core";
import { useDraggable } from "@dnd-kit/core";
import {
  Loader2,
  Mail,
  Phone,
  Building2,
  MessageSquare,
  RefreshCw,
  Plus,
  Search,
  X,
  Calendar,
  Tag as TagIcon,
  Trash2,
  Send,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";

export const Route = createFileRoute("/admin/leads")({
  component: LeadsPage,
});

type Stage = "new" | "contacted" | "proposal" | "won" | "lost";

const STAGES: { key: Stage; label: string; tone: string }[] = [
  { key: "new", label: "Nuevo", tone: "bg-blue-500/10 text-blue-700 border-blue-500/30 dark:text-blue-300" },
  { key: "contacted", label: "Contactado", tone: "bg-amber-500/10 text-amber-700 border-amber-500/30 dark:text-amber-300" },
  { key: "proposal", label: "Propuesta", tone: "bg-purple-500/10 text-purple-700 border-purple-500/30 dark:text-purple-300" },
  { key: "won", label: "Ganado", tone: "bg-emerald-500/10 text-emerald-700 border-emerald-500/30 dark:text-emerald-300" },
  { key: "lost", label: "Perdido", tone: "bg-rose-500/10 text-rose-700 border-rose-500/30 dark:text-rose-300" },
];

interface Lead {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  company: string | null;
  message: string;
  interested_in: string | null;
  status: string;
  stage: Stage;
  assigned_to: string | null;
  next_action_at: string | null;
  tags: string[];
  source: string | null;
  created_at: string;
  updated_at: string;
}

interface LeadNote {
  id: string;
  lead_id: string;
  author_id: string | null;
  body: string;
  created_at: string;
}

function LeadsPage() {
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const [stageFilter, setStageFilter] = useState<Stage | "all">("all");
  const [tagFilter, setTagFilter] = useState<string>("");
  const [openDialog, setOpenDialog] = useState(false);
  const [activeLeadId, setActiveLeadId] = useState<string | null>(null);

  const { data: leads, isLoading, refetch, isFetching } = useQuery({
    queryKey: ["admin", "leads"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("leads")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as Lead[];
    },
  });

  const allTags = useMemo(() => {
    const s = new Set<string>();
    (leads ?? []).forEach((l) => (l.tags ?? []).forEach((t) => s.add(t)));
    return Array.from(s).sort();
  }, [leads]);

  const filtered = useMemo(() => {
    return (leads ?? []).filter((l) => {
      if (stageFilter !== "all" && l.stage !== stageFilter) return false;
      if (tagFilter && !(l.tags ?? []).includes(tagFilter)) return false;
      if (search) {
        const q = search.toLowerCase();
        const hay = `${l.name} ${l.email} ${l.phone ?? ""} ${l.company ?? ""} ${l.message}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [leads, stageFilter, tagFilter, search]);

  const updateStage = useMutation({
    mutationFn: async ({ id, stage }: { id: string; stage: Stage }) => {
      const { error } = await supabase.from("leads").update({ stage }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin", "leads"] }),
    onError: (e: Error) => toast.error(e.message),
  });

  const deleteLead = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("leads").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Contacto eliminado");
      setActiveLeadId(null);
      qc.invalidateQueries({ queryKey: ["admin", "leads"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const activeLead = (leads ?? []).find((l) => l.id === activeLeadId) ?? null;

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Contactos / CRM</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {filtered.length} de {leads?.length ?? 0} contactos
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => refetch()} disabled={isFetching}>
            <RefreshCw className={`mr-2 h-4 w-4 ${isFetching ? "animate-spin" : ""}`} />
            Refrescar
          </Button>
          <Button size="sm" onClick={() => setOpenDialog(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Nuevo contacto
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="mt-6 flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar nombre, email, teléfono…"
            className="pl-9"
          />
        </div>
        <Select value={stageFilter} onValueChange={(v) => setStageFilter(v as Stage | "all")}>
          <SelectTrigger className="w-[160px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas las etapas</SelectItem>
            {STAGES.map((s) => (
              <SelectItem key={s.key} value={s.key}>
                {s.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {allTags.length > 0 && (
          <Select value={tagFilter || "all"} onValueChange={(v) => setTagFilter(v === "all" ? "" : v)}>
            <SelectTrigger className="w-[160px]">
              <SelectValue placeholder="Tag" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos los tags</SelectItem>
              {allTags.map((t) => (
                <SelectItem key={t} value={t}>
                  #{t}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>

      <Tabs defaultValue="kanban" className="mt-6">
        <TabsList>
          <TabsTrigger value="kanban">Kanban</TabsTrigger>
          <TabsTrigger value="list">Lista</TabsTrigger>
        </TabsList>

        <TabsContent value="kanban">
          {isLoading ? (
            <SpinnerBlock />
          ) : (
            <KanbanBoard
              leads={filtered}
              onMove={(id, stage) => updateStage.mutate({ id, stage })}
              onOpen={setActiveLeadId}
            />
          )}
        </TabsContent>

        <TabsContent value="list">
          {isLoading ? (
            <SpinnerBlock />
          ) : filtered.length === 0 ? (
            <EmptyState />
          ) : (
            <div className="mt-4 space-y-3">
              {filtered.map((lead) => (
                <LeadRow key={lead.id} lead={lead} onOpen={() => setActiveLeadId(lead.id)} />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      <NewLeadDialog
        open={openDialog}
        onOpenChange={setOpenDialog}
        onCreated={() => qc.invalidateQueries({ queryKey: ["admin", "leads"] })}
      />

      <LeadDrawer
        lead={activeLead}
        onClose={() => setActiveLeadId(null)}
        onDelete={(id) => deleteLead.mutate(id)}
      />
    </div>
  );
}

function SpinnerBlock() {
  return (
    <div className="flex justify-center py-12">
      <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
    </div>
  );
}

function EmptyState() {
  return (
    <div className="mt-6 rounded-2xl border border-dashed border-border bg-muted/30 p-12 text-center text-muted-foreground">
      No hay contactos que coincidan con los filtros.
    </div>
  );
}

/* ------------- KANBAN ------------- */

function KanbanBoard({
  leads,
  onMove,
  onOpen,
}: {
  leads: Lead[];
  onMove: (id: string, stage: Stage) => void;
  onOpen: (id: string) => void;
}) {
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));
  const grouped = useMemo(() => {
    const g: Record<Stage, Lead[]> = { new: [], contacted: [], proposal: [], won: [], lost: [] };
    leads.forEach((l) => g[l.stage]?.push(l));
    return g;
  }, [leads]);

  const handleDragEnd = (e: DragEndEvent) => {
    const overStage = e.over?.id as Stage | undefined;
    const leadId = e.active.id as string;
    if (overStage && STAGES.some((s) => s.key === overStage)) {
      const lead = leads.find((l) => l.id === leadId);
      if (lead && lead.stage !== overStage) onMove(leadId, overStage);
    }
  };

  return (
    <DndContext sensors={sensors} collisionDetection={closestCorners} onDragEnd={handleDragEnd}>
      <div className="mt-4 grid gap-3 lg:grid-cols-5">
        {STAGES.map((s) => (
          <KanbanColumn key={s.key} stage={s} items={grouped[s.key]} onOpen={onOpen} />
        ))}
      </div>
    </DndContext>
  );
}

function KanbanColumn({
  stage,
  items,
  onOpen,
}: {
  stage: (typeof STAGES)[number];
  items: Lead[];
  onOpen: (id: string) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: stage.key });
  return (
    <div
      ref={setNodeRef}
      className={`rounded-xl border bg-card p-3 transition ${isOver ? "ring-2 ring-primary/40 bg-muted/30" : "border-border/60"}`}
    >
      <div className="mb-3 flex items-center justify-between">
        <span className={`rounded-md border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${stage.tone}`}>
          {stage.label}
        </span>
        <span className="text-xs text-muted-foreground">{items.length}</span>
      </div>
      <div className="space-y-2 min-h-[80px]">
        {items.map((l) => (
          <DraggableCard key={l.id} lead={l} onOpen={() => onOpen(l.id)} />
        ))}
        {items.length === 0 && (
          <div className="rounded-md border border-dashed border-border/40 py-4 text-center text-xs text-muted-foreground/60">
            Vacío
          </div>
        )}
      </div>
    </div>
  );
}

function DraggableCard({ lead, onOpen }: { lead: Lead; onOpen: () => void }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: lead.id });
  return (
    <div
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      onClick={onOpen}
      className={`cursor-grab rounded-lg border border-border/60 bg-background p-3 text-sm shadow-sm transition hover:border-primary/40 ${
        isDragging ? "opacity-50" : ""
      }`}
    >
      <div className="font-semibold truncate">{lead.name}</div>
      <div className="mt-1 truncate text-xs text-muted-foreground">{lead.email}</div>
      {lead.interested_in && (
        <div className="mt-2 inline-flex rounded bg-primary/10 px-1.5 py-0.5 text-[10px] font-medium text-primary">
          {lead.interested_in}
        </div>
      )}
      {(lead.tags ?? []).length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1">
          {lead.tags.slice(0, 3).map((t) => (
            <span key={t} className="rounded bg-muted px-1.5 py-0.5 text-[10px]">#{t}</span>
          ))}
        </div>
      )}
    </div>
  );
}

/* ------------- LIST ROW ------------- */

function LeadRow({ lead, onOpen }: { lead: Lead; onOpen: () => void }) {
  const stage = STAGES.find((s) => s.key === lead.stage) ?? STAGES[0];
  return (
    <article
      onClick={onOpen}
      className="cursor-pointer rounded-2xl border border-border/60 bg-card p-5 shadow-sm transition hover:border-primary/40"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-base font-semibold truncate">{lead.name}</h2>
            <span className={`rounded-md border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${stage.tone}`}>
              {stage.label}
            </span>
            {(lead.tags ?? []).map((t) => (
              <Badge key={t} variant="secondary" className="text-[10px]">#{t}</Badge>
            ))}
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            {new Date(lead.created_at).toLocaleString("es-MX", { dateStyle: "medium", timeStyle: "short" })}
          </p>
        </div>
      </div>
      <div className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
        <span className="flex items-center gap-2"><Mail className="h-4 w-4 text-muted-foreground" /> {lead.email}</span>
        {lead.phone && (
          <span className="flex items-center gap-2"><Phone className="h-4 w-4 text-muted-foreground" /> {lead.phone}</span>
        )}
        {lead.company && (
          <span className="flex items-center gap-2"><Building2 className="h-4 w-4 text-muted-foreground" /> {lead.company}</span>
        )}
        {lead.interested_in && (
          <span className="inline-flex w-fit rounded-md bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
            {lead.interested_in}
          </span>
        )}
      </div>
      {lead.message && (
        <p className="mt-3 line-clamp-2 rounded-lg bg-muted/40 px-3 py-2 text-sm text-foreground/80">{lead.message}</p>
      )}
    </article>
  );
}

/* ------------- NEW LEAD DIALOG ------------- */

function NewLeadDialog({
  open,
  onOpenChange,
  onCreated,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onCreated: () => void;
}) {
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const name = String(fd.get("name") || "").trim();
    const email = String(fd.get("email") || "").trim();
    if (!name || !email) return toast.error("Nombre y email son requeridos");

    setLoading(true);
    const tagsRaw = String(fd.get("tags") || "");
    const payload = {
      name,
      email,
      phone: (String(fd.get("phone") || "").trim() || null),
      company: (String(fd.get("company") || "").trim() || null),
      interested_in: (String(fd.get("interested_in") || "").trim() || null),
      message: String(fd.get("message") || "").trim() || "—",
      stage: String(fd.get("stage") || "new"),
      tags: tagsRaw.split(",").map((t) => t.trim()).filter(Boolean),
      source: "manual",
      status: "new",
    };
    const { error } = await supabase.from("leads").insert(payload);
    setLoading(false);
    if (error) return toast.error(error.message);
    toast.success("Contacto creado");
    onCreated();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Nuevo contacto</DialogTitle>
          <DialogDescription>Agrega un lead manualmente al CRM.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Nombre *"><Input name="name" required /></Field>
            <Field label="Email *"><Input name="email" type="email" required /></Field>
            <Field label="Teléfono"><Input name="phone" type="tel" /></Field>
            <Field label="Empresa"><Input name="company" /></Field>
          </div>
          <Field label="Interés / Servicio">
            <Input name="interested_in" placeholder="Suite Mayor, CRM, …" />
          </Field>
          <Field label="Etapa">
            <select
              name="stage"
              defaultValue="new"
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            >
              {STAGES.map((s) => (
                <option key={s.key} value={s.key}>{s.label}</option>
              ))}
            </select>
          </Field>
          <Field label="Tags (separados por coma)">
            <Input name="tags" placeholder="vip, referido" />
          </Field>
          <Field label="Notas">
            <Textarea name="message" rows={3} />
          </Field>
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Plus className="mr-2 h-4 w-4" />}
              Crear contacto
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function Field({ label, children }: { label: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs">{label}</Label>
      {children}
    </div>
  );
}

/* ------------- LEAD DRAWER ------------- */

function LeadDrawer({
  lead,
  onClose,
  onDelete,
}: {
  lead: Lead | null;
  onClose: () => void;
  onDelete: (id: string) => void;
}) {
  return (
    <Sheet open={!!lead} onOpenChange={(o) => !o && onClose()}>
      <SheetContent className="w-full sm:max-w-xl overflow-y-auto">
        {lead && (
          <>
            <SheetHeader>
              <SheetTitle className="flex items-center justify-between gap-3">
                <span className="truncate">{lead.name}</span>
                <Button
                  size="icon"
                  variant="ghost"
                  className="text-rose-500 hover:text-rose-700"
                  onClick={() => {
                    if (confirm("¿Eliminar este contacto definitivamente?")) onDelete(lead.id);
                  }}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </SheetTitle>
            </SheetHeader>
            <LeadEditor lead={lead} />
            <LeadNotes leadId={lead.id} />
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}

function LeadEditor({ lead }: { lead: Lead }) {
  const qc = useQueryClient();
  const [draft, setDraft] = useState({
    stage: lead.stage,
    tags: (lead.tags ?? []).join(", "),
    next_action_at: lead.next_action_at ? lead.next_action_at.slice(0, 16) : "",
    phone: lead.phone ?? "",
    company: lead.company ?? "",
    interested_in: lead.interested_in ?? "",
  });
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setSaving(true);
    const { error } = await supabase
      .from("leads")
      .update({
        stage: draft.stage,
        tags: draft.tags.split(",").map((t) => t.trim()).filter(Boolean),
        next_action_at: draft.next_action_at ? new Date(draft.next_action_at).toISOString() : null,
        phone: draft.phone || null,
        company: draft.company || null,
        interested_in: draft.interested_in || null,
      })
      .eq("id", lead.id);
    setSaving(false);
    if (error) return toast.error(error.message);
    toast.success("Contacto actualizado");
    qc.invalidateQueries({ queryKey: ["admin", "leads"] });
  };

  return (
    <div className="mt-6 space-y-3">
      <div className="grid grid-cols-2 gap-2 text-sm">
        <a href={`mailto:${lead.email}`} className="flex items-center gap-2 hover:text-primary">
          <Mail className="h-4 w-4" /> {lead.email}
        </a>
        {draft.phone && (
          <a href={`tel:${draft.phone}`} className="flex items-center gap-2 hover:text-primary">
            <Phone className="h-4 w-4" /> {draft.phone}
          </a>
        )}
      </div>

      <Field label="Etapa">
        <select
          value={draft.stage}
          onChange={(e) => setDraft({ ...draft, stage: e.target.value as Stage })}
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
        >
          {STAGES.map((s) => (
            <option key={s.key} value={s.key}>{s.label}</option>
          ))}
        </select>
      </Field>
      <Field label="Teléfono">
        <Input value={draft.phone} onChange={(e) => setDraft({ ...draft, phone: e.target.value })} />
      </Field>
      <Field label="Empresa">
        <Input value={draft.company} onChange={(e) => setDraft({ ...draft, company: e.target.value })} />
      </Field>
      <Field label="Interés">
        <Input value={draft.interested_in} onChange={(e) => setDraft({ ...draft, interested_in: e.target.value })} />
      </Field>
      <Field label={(
        <span className="flex items-center gap-1"><TagIcon className="h-3 w-3" /> Tags</span>
      ) as unknown as string}>
        <Input
          value={draft.tags}
          onChange={(e) => setDraft({ ...draft, tags: e.target.value })}
          placeholder="vip, referido"
        />
      </Field>
      <Field label={(
        <span className="flex items-center gap-1"><Calendar className="h-3 w-3" /> Próxima acción</span>
      ) as unknown as string}>
        <Input
          type="datetime-local"
          value={draft.next_action_at}
          onChange={(e) => setDraft({ ...draft, next_action_at: e.target.value })}
        />
      </Field>
      {lead.message && (
        <Field label="Mensaje original">
          <div className="rounded-lg bg-muted/40 px-3 py-2 text-sm whitespace-pre-wrap">{lead.message}</div>
        </Field>
      )}
      <Button onClick={save} disabled={saving} className="w-full">
        {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
        Guardar cambios
      </Button>
    </div>
  );
}

function LeadNotes({ leadId }: { leadId: string }) {
  const qc = useQueryClient();
  const { user } = useAuth();
  const [body, setBody] = useState("");
  const [posting, setPosting] = useState(false);

  const { data: notes, isLoading } = useQuery({
    queryKey: ["admin", "lead-notes", leadId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("lead_notes")
        .select("*")
        .eq("lead_id", leadId)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as LeadNote[];
    },
  });

  const addNote = async () => {
    if (!body.trim()) return;
    setPosting(true);
    const { error } = await supabase.from("lead_notes").insert({
      lead_id: leadId,
      author_id: user?.id ?? null,
      body: body.trim(),
    });
    setPosting(false);
    if (error) return toast.error(error.message);
    setBody("");
    qc.invalidateQueries({ queryKey: ["admin", "lead-notes", leadId] });
  };

  const removeNote = async (id: string) => {
    const { error } = await supabase.from("lead_notes").delete().eq("id", id);
    if (error) return toast.error(error.message);
    qc.invalidateQueries({ queryKey: ["admin", "lead-notes", leadId] });
  };

  return (
    <div className="mt-8">
      <h3 className="mb-3 text-sm font-semibold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
        <MessageSquare className="h-4 w-4" /> Notas e historial
      </h3>
      <div className="space-y-2">
        <Textarea
          rows={2}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Agrega una nota interna…"
        />
        <Button size="sm" onClick={addNote} disabled={posting || !body.trim()}>
          {posting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
          Agregar nota
        </Button>
      </div>
      <div className="mt-4 space-y-2">
        {isLoading ? (
          <Loader2 className="mx-auto h-5 w-5 animate-spin text-muted-foreground" />
        ) : (notes ?? []).length === 0 ? (
          <p className="rounded-md border border-dashed border-border/40 py-4 text-center text-xs text-muted-foreground">
            Aún no hay notas.
          </p>
        ) : (
          notes!.map((n) => (
            <div key={n.id} className="group rounded-lg border border-border/60 bg-muted/30 px-3 py-2 text-sm">
              <div className="flex items-start justify-between gap-2">
                <p className="whitespace-pre-wrap">{n.body}</p>
                <button
                  onClick={() => removeNote(n.id)}
                  className="opacity-0 group-hover:opacity-100 text-rose-500 transition"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
              <p className="mt-1 text-[10px] uppercase tracking-wider text-muted-foreground">
                {new Date(n.created_at).toLocaleString("es-MX", { dateStyle: "short", timeStyle: "short" })}
              </p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

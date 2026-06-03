import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { DndContext, PointerSensor, useSensor, useSensors, closestCenter, type DragEndEvent } from "@dnd-kit/core";
import { SortableContext, arrayMove, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Eye, EyeOff, Edit2, Save, X, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { listSections, updateSection, reorderSections, type SiteSection } from "@/lib/catalog-api";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export const Route = createFileRoute("/admin/sections")({
  component: SectionsPage,
});

function SectionsPage() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey: ["admin", "sections"], queryFn: listSections });
  const [override, setOverride] = useState<SiteSection[] | null>(null);
  const list = override ?? data ?? [];
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));
  const refresh = () => qc.invalidateQueries({ queryKey: ["admin", "sections"] });

  const handleDragEnd = async (e: DragEndEvent) => {
    const { active, over } = e;
    if (!over || active.id === over.id) return;
    const reordered = arrayMove(list, list.findIndex((s) => s.id === active.id), list.findIndex((s) => s.id === over.id));
    setOverride(reordered);
    try { await reorderSections(reordered.map((s) => s.id)); refresh(); } catch (err) { toast.error((err as Error).message); setOverride(null); }
  };

  return (
    <div>
      <h1 className="text-3xl font-bold tracking-tight">Secciones del sitio</h1>
      <p className="mt-1 text-sm text-muted-foreground">Arrastra para reordenar. El ícono del ojo controla si aparece en el sitio público.</p>

      {isLoading ? (
        <div className="flex justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
      ) : (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={list.map((s) => s.id)} strategy={verticalListSortingStrategy}>
            <div className="mt-6 space-y-2">
              {list.map((s) => <SectionRow key={s.id} section={s} onRefresh={refresh} />)}
            </div>
          </SortableContext>
        </DndContext>
      )}
    </div>
  );
}

function SectionRow({ section, onRefresh }: { section: SiteSection; onRefresh: () => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: section.id });
  const style = { transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.5 : 1 };
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState({ title: section.title ?? "", subtitle: section.subtitle ?? "", body: section.body ?? "" });

  const toggleVisible = async () => {
    try { await updateSection(section.id, { is_visible: !section.is_visible }); onRefresh(); } catch (e) { toast.error((e as Error).message); }
  };

  const save = async () => {
    try {
      await updateSection(section.id, {
        title: draft.title.trim() || null,
        subtitle: draft.subtitle.trim() || null,
        body: draft.body.trim() || null,
      });
      toast.success("Sección guardada");
      setEditing(false);
      onRefresh();
    } catch (e) { toast.error((e as Error).message); }
  };

  return (
    <div ref={setNodeRef} style={style} className="rounded-2xl border border-border/60 bg-card">
      <div className="flex items-start gap-3 p-4">
        <button {...attributes} {...listeners} aria-label="Arrastrar para reordenar" className="mt-1 cursor-grab text-muted-foreground hover:text-foreground"><GripVertical className="h-5 w-5" /></button>
        <Badge variant="outline" className="mt-1 font-mono text-[10px]">{section.section_key}</Badge>
        <div className="flex-1 min-w-0">
          <div className="truncate font-semibold">{section.title || <span className="text-muted-foreground">(sin título)</span>}</div>
          {section.subtitle && <div className="truncate text-sm text-muted-foreground">{section.subtitle}</div>}
        </div>
        <button onClick={toggleVisible} aria-label={section.is_visible ? "Ocultar sección" : "Mostrar sección"} className="rounded-md p-2 hover:bg-muted" title={section.is_visible ? "Ocultar" : "Mostrar"}>
          {section.is_visible ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4 text-muted-foreground/50" />}
        </button>
        <button onClick={() => setEditing(!editing)} aria-label={editing ? "Cancelar edición" : "Editar sección"} className="rounded-md p-2 hover:bg-muted">
          {editing ? <X className="h-4 w-4" /> : <Edit2 className="h-4 w-4" />}
        </button>
      </div>

      {editing && (
        <div className="space-y-3 border-t border-border/60 p-4">
          <Input placeholder="Título" value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
          <Input placeholder="Subtítulo" value={draft.subtitle} onChange={(e) => setDraft({ ...draft, subtitle: e.target.value })} />
          <Textarea rows={4} placeholder="Cuerpo (soporta texto plano y markdown básico)" value={draft.body} onChange={(e) => setDraft({ ...draft, body: e.target.value })} />
          <div className="flex justify-end">
            <Button onClick={save}><Save className="mr-2 h-4 w-4" /> Guardar</Button>
          </div>
        </div>
      )}
    </div>
  );
}

import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { DndContext, PointerSensor, useSensor, useSensors, closestCenter, type DragEndEvent } from "@dnd-kit/core";
import { SortableContext, arrayMove, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Eye, EyeOff, Trash2, Plus, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { listBlocks, createBlock, updateBlock, deleteBlock, reorderBlocks, type HomepageBlock, type BlockType } from "@/lib/catalog-api";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { DynamicIcon } from "@/components/DynamicIcon";

export const Route = createFileRoute("/admin/blocks")({
  component: BlocksPage,
});

const TYPE_LABEL: Record<BlockType, string> = {
  trust_item: "Trust", stat: "Stat", cta: "CTA", badge: "Badge", service: "Servicio",
};

function BlocksPage() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey: ["admin", "blocks"], queryFn: listBlocks });
  const [override, setOverride] = useState<HomepageBlock[] | null>(null);
  const list = override ?? data ?? [];
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));
  const refresh = () => qc.invalidateQueries({ queryKey: ["admin", "blocks"] });

  const handleDragEnd = async (e: DragEndEvent) => {
    const { active, over } = e;
    if (!over || active.id === over.id) return;
    const reordered = arrayMove(list, list.findIndex((b) => b.id === active.id), list.findIndex((b) => b.id === over.id));
    setOverride(reordered);
    try { await reorderBlocks(reordered.map((b) => b.id)); refresh(); } catch (err) { toast.error((err as Error).message); setOverride(null); }
  };

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Bloques del home</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Trust bar, stats y badges del sitio público. Iconos:{" "}
            <a href="https://lucide.dev/icons" target="_blank" rel="noreferrer" className="underline">lucide.dev/icons</a>
            {" "}(nombre en kebab-case, ej. <code>shield-check</code>).
          </p>
        </div>
        <Select onValueChange={async (v) => { try { await createBlock(v as BlockType); refresh(); } catch (e) { toast.error((e as Error).message); } }}>
          <SelectTrigger className="w-[160px]"><Plus className="mr-1 h-4 w-4" /><SelectValue placeholder="+ Nuevo bloque" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="service">Servicio (disciplina)</SelectItem>
            <SelectItem value="trust_item">Trust item</SelectItem>
            <SelectItem value="stat">Stat</SelectItem>
            <SelectItem value="cta">CTA</SelectItem>
            <SelectItem value="badge">Badge</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
      ) : list.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-border bg-muted/30 p-12 text-center text-muted-foreground">No hay bloques.</div>
      ) : (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={list.map((b) => b.id)} strategy={verticalListSortingStrategy}>
            <div className="mt-6 space-y-2">
              {list.map((b) => <BlockRow key={b.id} block={b} onRefresh={refresh} />)}
            </div>
          </SortableContext>
        </DndContext>
      )}
    </div>
  );
}

function BlockRow({ block, onRefresh }: { block: HomepageBlock; onRefresh: () => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: block.id });
  const style = { transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.5 : 1 };
  const [b, setB] = useState(block);

  const save = async (patch: Partial<HomepageBlock>) => {
    const next = { ...b, ...patch };
    setB(next);
    try { await updateBlock(b.id, patch); } catch (e) { toast.error((e as Error).message); }
  };

  return (
    <div ref={setNodeRef} style={style} className="grid items-center gap-2 rounded-2xl border border-border/60 bg-card p-3 sm:grid-cols-12">
      <button {...attributes} {...listeners} aria-label="Arrastrar para reordenar" className="cursor-grab text-muted-foreground hover:text-foreground sm:col-span-1"><GripVertical className="h-5 w-5" /></button>
      <Badge variant="outline" className="sm:col-span-1 w-fit">{TYPE_LABEL[b.block_type]}</Badge>
      <div className="flex items-center gap-2 sm:col-span-2">
        <DynamicIcon name={b.icon} className="h-5 w-5" />
        <Input placeholder="icon (ej: star)" value={b.icon ?? ""} onChange={(e) => save({ icon: e.target.value })} className="font-mono text-xs" />
      </div>
      <Input className="sm:col-span-2" placeholder="Value (ej: +30)" value={b.value ?? ""} onChange={(e) => save({ value: e.target.value })} />
      <Input className="sm:col-span-3" placeholder="Título" value={b.title ?? ""} onChange={(e) => save({ title: e.target.value })} />
      <button onClick={() => save({ is_visible: !b.is_visible })} aria-label={b.is_visible ? "Ocultar bloque" : "Mostrar bloque"} className="rounded-md p-2 hover:bg-muted sm:col-span-1 justify-self-center" title={b.is_visible ? "Ocultar" : "Mostrar"}>
        {b.is_visible ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4 text-muted-foreground/50" />}
      </button>
      <button onClick={async () => { if (!confirm("¿Eliminar?")) return; try { await deleteBlock(b.id); onRefresh(); } catch (e) { toast.error((e as Error).message); } }} aria-label="Eliminar bloque" className="text-muted-foreground hover:text-destructive sm:col-span-2 justify-self-end pr-2"><Trash2 className="h-4 w-4" /></button>
    </div>
  );
}

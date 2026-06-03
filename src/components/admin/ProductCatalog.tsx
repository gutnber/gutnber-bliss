import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
  closestCenter,
  type DragEndEvent,
} from "@dnd-kit/core";
import { SortableContext, arrayMove, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  GripVertical, ChevronDown, ChevronRight, Trash2, Plus, Loader2, Star,
} from "lucide-react";
import { toast } from "sonner";
import {
  listProducts, createProduct, updateProduct, deleteProduct, reorderProducts,
  createVariant, updateVariant, deleteVariant,
  createFeature, updateFeature, deleteFeature,
  slugify,
  type ProductFull, type ProductType, type BillingPeriod, type ProductVariant, type ProductFeature,
} from "@/lib/catalog-api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";

const TYPE_LABEL: Record<ProductType, string> = {
  plan: "Plan", course: "Curso", addon: "Add-on", custom: "Custom",
};
const TYPE_COLOR: Record<ProductType, string> = {
  plan: "bg-teal-500/15 text-teal-700 dark:text-teal-300",
  course: "bg-purple-500/15 text-purple-700 dark:text-purple-300",
  addon: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
  custom: "bg-blue-500/15 text-blue-700 dark:text-blue-300",
};

const FILTERS: Array<{ key: "all" | ProductType; label: string }> = [
  { key: "all", label: "Todos" },
  { key: "plan", label: "Planes" },
  { key: "course", label: "Cursos" },
  { key: "addon", label: "Add-ons" },
  { key: "custom", label: "Custom" },
];

export function ProductCatalog() {
  const qc = useQueryClient();
  const { data: products, isLoading } = useQuery({
    queryKey: ["admin", "products"],
    queryFn: listProducts,
  });

  const [filter, setFilter] = useState<"all" | ProductType>("all");
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [items, setItems] = useState<ProductFull[] | null>(null);
  const list = items ?? products ?? [];
  const filtered = filter === "all" ? list : list.filter((p) => p.type === filter);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  const refresh = () => qc.invalidateQueries({ queryKey: ["admin", "products"] });

  const handleAdd = async (type: ProductType) => {
    try {
      const p = await createProduct({ type, title: "Nuevo producto", slug: `nuevo-${Date.now()}`, sort_order: (list[list.length - 1]?.sort_order ?? 0) + 1 });
      toast.success("Producto creado");
      setExpanded(new Set([...expanded, p.id]));
      refresh();
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  const handleDragEnd = async (e: DragEndEvent) => {
    const { active, over } = e;
    if (!over || active.id === over.id) return;
    const oldIdx = list.findIndex((p) => p.id === active.id);
    const newIdx = list.findIndex((p) => p.id === over.id);
    const reordered = arrayMove(list, oldIdx, newIdx);
    setItems(reordered);
    try {
      await reorderProducts(reordered.map((p) => p.id));
      refresh();
    } catch (e) {
      toast.error((e as Error).message);
      setItems(null);
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Catálogo</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Arrastra para reordenar. Los cambios se guardan al instante.
          </p>
        </div>
        <div className="flex gap-2">
          <Select onValueChange={(v) => handleAdd(v as ProductType)}>
            <SelectTrigger className="w-[180px]"><Plus className="mr-1 h-4 w-4" /><SelectValue placeholder="+ Nuevo producto" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="plan">Plan</SelectItem>
              <SelectItem value="course">Curso</SelectItem>
              <SelectItem value="addon">Add-on</SelectItem>
              <SelectItem value="custom">Custom</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`rounded-full border px-3 py-1 text-xs font-medium uppercase tracking-wider transition ${
              filter === f.key ? "border-foreground bg-foreground text-background" : "border-border text-foreground/70 hover:border-foreground/50"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
      ) : filtered.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-border bg-muted/30 p-12 text-center text-muted-foreground">
          No hay productos en esta categoría.
        </div>
      ) : (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={filtered.map((p) => p.id)} strategy={verticalListSortingStrategy}>
            <div className="mt-6 space-y-3">
              {filtered.map((p) => (
                <ProductCard
                  key={p.id}
                  product={p}
                  expanded={expanded.has(p.id)}
                  onToggle={() => {
                    const next = new Set(expanded);
                    if (next.has(p.id)) next.delete(p.id); else next.add(p.id);
                    setExpanded(next);
                  }}
                  onRefresh={refresh}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      )}
    </div>
  );
}

function ProductCard({ product, expanded, onToggle, onRefresh }: {
  product: ProductFull; expanded: boolean; onToggle: () => void; onRefresh: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: product.id });
  const style = { transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.5 : 1 };

  const defaultVariant = product.variants.find((v) => v.is_default) ?? product.variants[0];
  const priceLabel = !defaultVariant
    ? "—"
    : defaultVariant.billing_period === "free"
      ? "Gratis"
      : defaultVariant.billing_period === "quote"
        ? "Cotización"
        : defaultVariant.price_mxn === null
          ? "—"
          : `$${defaultVariant.price_mxn.toLocaleString("es-MX")} MXN`;

  const toggleVisible = async () => {
    try {
      await updateProduct(product.id, { is_visible: !product.is_visible });
      toast.success(product.is_visible ? "Ocultado" : "Publicado");
      onRefresh();
    } catch (e) { toast.error((e as Error).message); }
  };
  const toggleFeatured = async () => {
    try {
      await updateProduct(product.id, { is_featured: !product.is_featured });
      onRefresh();
    } catch (e) { toast.error((e as Error).message); }
  };

  return (
    <div ref={setNodeRef} style={style} className="rounded-2xl border border-border/60 bg-card">
      <div className="flex items-center gap-3 p-4">
        <button {...attributes} {...listeners} className="cursor-grab text-muted-foreground hover:text-foreground" aria-label="Reordenar">
          <GripVertical className="h-5 w-5" />
        </button>
        <button onClick={onToggle} className="flex flex-1 items-center gap-3 text-left">
          {expanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
          <Badge className={`${TYPE_COLOR[product.type]} border-0`}>{TYPE_LABEL[product.type]}</Badge>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-semibold truncate">{product.title}</span>
              {product.is_featured && <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />}
              {product.badge_text && <Badge variant="outline" className="text-[10px]">{product.badge_text}</Badge>}
            </div>
            <div className="text-xs text-muted-foreground">/{product.slug} · {priceLabel}</div>
          </div>
        </button>
        <div className="flex items-center gap-4">
          <label className="flex items-center gap-2 text-xs"><Switch checked={product.is_featured} onCheckedChange={toggleFeatured} /> Destacado</label>
          <label className="flex items-center gap-2 text-xs"><Switch checked={product.is_visible} onCheckedChange={toggleVisible} /> Visible</label>
        </div>
      </div>

      {expanded && <ProductEditor product={product} onRefresh={onRefresh} />}
    </div>
  );
}

function ProductEditor({ product, onRefresh }: { product: ProductFull; onRefresh: () => void }) {
  const [draft, setDraft] = useState({
    title: product.title,
    subtitle: product.subtitle ?? "",
    slug: product.slug,
    badge_text: product.badge_text ?? "",
    description: product.description ?? "",
    content_url: product.content_url ?? "",
    access_level: product.access_level ?? "public",
  });
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setSaving(true);
    try {
      await updateProduct(product.id, {
        title: draft.title.trim(),
        subtitle: draft.subtitle.trim() || null,
        slug: draft.slug.trim() || slugify(draft.title),
        badge_text: draft.badge_text.trim() || null,
        description: draft.description.trim() || null,
        content_url: draft.content_url.trim() || null,
        access_level: product.type === "course" ? draft.access_level : null,
      });
      toast.success("Producto guardado");
      onRefresh();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!confirm(`¿Eliminar "${product.title}"? Esta acción no se puede deshacer.`)) return;
    try {
      await deleteProduct(product.id);
      toast.success("Producto eliminado");
      onRefresh();
    } catch (e) { toast.error((e as Error).message); }
  };

  return (
    <div className="space-y-6 border-t border-border/60 p-5">
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Título"><Input value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value, slug: draft.slug || slugify(e.target.value) })} /></Field>
        <Field label="Slug (URL)"><Input value={draft.slug} onChange={(e) => setDraft({ ...draft, slug: slugify(e.target.value) })} /></Field>
        <Field label="Subtítulo"><Input value={draft.subtitle} onChange={(e) => setDraft({ ...draft, subtitle: e.target.value })} /></Field>
        <Field label="Badge (ej: Más completo)"><Input value={draft.badge_text} onChange={(e) => setDraft({ ...draft, badge_text: e.target.value })} /></Field>
        <Field label="Descripción" full><Textarea rows={3} value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} /></Field>
      </div>

      {product.type === "course" && (
        <div className="grid gap-3 rounded-lg border border-purple-500/30 bg-purple-500/5 p-4 sm:grid-cols-2">
          <Field label="Contenido / URL"><Input placeholder="https://..." value={draft.content_url} onChange={(e) => setDraft({ ...draft, content_url: e.target.value })} /></Field>
          <Field label="Acceso">
            <Select value={draft.access_level} onValueChange={(v) => setDraft({ ...draft, access_level: v })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="public">Público</SelectItem>
                <SelectItem value="active_clients">Solo clientes activos</SelectItem>
                <SelectItem value="purchased">Con compra</SelectItem>
              </SelectContent>
            </Select>
          </Field>
        </div>
      )}

      <VariantsEditor product={product} onRefresh={onRefresh} />
      <FeaturesEditor product={product} onRefresh={onRefresh} />
      {product.type === "course" && <SessionsEditor productId={product.id} />}

      <div className="flex justify-between border-t border-border/60 pt-4">
        <Button variant="destructive" size="sm" onClick={remove}><Trash2 className="mr-1 h-4 w-4" /> Eliminar</Button>
        <Button onClick={save} disabled={saving}>{saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Guardar producto</Button>
      </div>
    </div>
  );
}

function VariantsEditor({ product, onRefresh }: { product: ProductFull; onRefresh: () => void }) {
  const isAddon = product.type === "addon";
  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <h3 className="text-sm font-semibold uppercase tracking-wider">Variantes de precio</h3>
        <Button size="sm" variant="outline" onClick={async () => { try { await createVariant(product.id); onRefresh(); } catch (e) { toast.error((e as Error).message); } }}>
          <Plus className="mr-1 h-3.5 w-3.5" /> Agregar variante
        </Button>
      </div>
      {product.variants.length === 0 ? (
        <p className="text-xs text-muted-foreground">Sin variantes. Agrega al menos una.</p>
      ) : (
        <div className="space-y-2">
          {product.variants.map((v) => (
            <VariantRow key={v.id} variant={v} isAddon={isAddon} onRefresh={onRefresh} />
          ))}
        </div>
      )}
    </div>
  );
}

function VariantRow({ variant, isAddon, onRefresh }: { variant: ProductVariant; isAddon: boolean; onRefresh: () => void }) {
  const [v, setV] = useState(variant);
  const save = async (patch: Partial<ProductVariant>) => {
    const next = { ...v, ...patch };
    setV(next);
    try { await updateVariant(v.id, patch); } catch (e) { toast.error((e as Error).message); }
  };
  const isQuote = v.billing_period === "quote";
  const isFree = v.billing_period === "free";

  return (
    <div className="grid items-center gap-2 rounded-lg bg-muted/30 p-2 sm:grid-cols-12">
      <Input className="sm:col-span-3" placeholder="Etiqueta (ej: Mensual)" value={v.label ?? ""} onChange={(e) => save({ label: e.target.value })} />
      <Select value={v.billing_period} onValueChange={(val) => save({ billing_period: val as BillingPeriod })}>
        <SelectTrigger className="sm:col-span-2"><SelectValue /></SelectTrigger>
        <SelectContent>
          <SelectItem value="monthly">Mensual</SelectItem>
          <SelectItem value="annual">Anual</SelectItem>
          <SelectItem value="one_time">Pago único</SelectItem>
          <SelectItem value="free">Gratis</SelectItem>
          <SelectItem value="quote">Cotización</SelectItem>
        </SelectContent>
      </Select>
      <div className="sm:col-span-2">
        {isQuote || isAddon ? (
          <Input placeholder="Nota de precio" value={v.pricing_note ?? ""} onChange={(e) => save({ pricing_note: e.target.value })} />
        ) : (
          <Input type="number" placeholder="0" disabled={isFree} value={v.price_mxn ?? 0} onChange={(e) => save({ price_mxn: Number(e.target.value) || 0 })} />
        )}
      </div>
      <Input className="sm:col-span-3" placeholder="Stripe Price ID (opcional)" value={v.stripe_price_id ?? ""} onChange={(e) => save({ stripe_price_id: e.target.value || null })} disabled={isFree || isQuote} />
      <label className="flex items-center gap-1 text-xs sm:col-span-1">
        <Checkbox checked={v.is_default} onCheckedChange={(c) => save({ is_default: !!c })} /> Default
      </label>
      <button onClick={async () => { if (!confirm("¿Eliminar variante?")) return; try { await deleteVariant(v.id); onRefresh(); } catch (e) { toast.error((e as Error).message); } }} className="text-muted-foreground hover:text-destructive sm:col-span-1 justify-self-end">
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  );
}

function FeaturesEditor({ product, onRefresh }: { product: ProductFull; onRefresh: () => void }) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <h3 className="text-sm font-semibold uppercase tracking-wider">Características</h3>
        <Button size="sm" variant="outline" onClick={async () => { try { await createFeature(product.id); onRefresh(); } catch (e) { toast.error((e as Error).message); } }}>
          <Plus className="mr-1 h-3.5 w-3.5" /> Agregar
        </Button>
      </div>
      {product.features.length === 0 ? (
        <p className="text-xs text-muted-foreground">Sin características.</p>
      ) : (
        <div className="space-y-1.5">
          {product.features.map((f) => <FeatureRow key={f.id} feature={f} onRefresh={onRefresh} />)}
        </div>
      )}
    </div>
  );
}

function FeatureRow({ feature, onRefresh }: { feature: ProductFeature; onRefresh: () => void }) {
  const [f, setF] = useState(feature);
  const save = async (patch: Partial<ProductFeature>) => {
    const next = { ...f, ...patch };
    setF(next);
    try { await updateFeature(f.id, patch); } catch (e) { toast.error((e as Error).message); }
  };
  return (
    <div className="flex items-center gap-2 rounded-md bg-muted/30 p-2">
      <Checkbox checked={f.included} onCheckedChange={(c) => save({ included: !!c })} />
      <Input value={f.text} onChange={(e) => save({ text: e.target.value })} className="flex-1" />
      <button onClick={async () => { try { await deleteFeature(f.id); onRefresh(); } catch (e) { toast.error((e as Error).message); } }} className="text-muted-foreground hover:text-destructive">
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  );
}

function Field({ label, full, children }: { label: string; full?: boolean; children: React.ReactNode }) {
  return (
    <div className={full ? "sm:col-span-2" : ""}>
      <label className="mb-1 block text-xs font-medium uppercase tracking-wider text-foreground/70">{label}</label>
      {children}
    </div>
  );
}

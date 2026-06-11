import { useEffect, useState } from "react";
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
import { AnimatePresence, motion } from "framer-motion";
import {
  listProducts, createProduct, updateProduct, deleteProduct, reorderProducts,
  createVariant, updateVariant, deleteVariant,
  createFeature, updateFeature, deleteFeature,
  getProductContentUrl, setProductContentUrl,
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
                  onCollapse={() => {
                    setExpanded((prev) => {
                      const n = new Set(prev);
                      n.delete(p.id);
                      return n;
                    });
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

function ProductCard({ product, expanded, onToggle, onCollapse, onRefresh }: {
  product: ProductFull; expanded: boolean; onToggle: () => void; onCollapse: () => void; onRefresh: () => void;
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

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            key="editor"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            style={{ overflow: "hidden" }}
          >
            <ProductEditor product={product} onRefresh={onRefresh} onSaved={onCollapse} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function ProductEditor({ product, onRefresh, onSaved }: { product: ProductFull; onRefresh: () => void; onSaved?: () => void }) {
  const [draft, setDraft] = useState({
    title: product.title,
    subtitle: product.subtitle ?? "",
    slug: product.slug,
    badge_text: product.badge_text ?? "",
    description: product.description ?? "",
    content_url: "",
    access_level: product.access_level ?? "public",
  });
  const [saving, setSaving] = useState(false);

  const { data: existingContentUrl } = useQuery({
    queryKey: ["product-content", product.id],
    queryFn: () => getProductContentUrl(product.id),
    enabled: product.type === "course",
  });

  useEffect(() => {
    if (existingContentUrl != null) setDraft((d) => ({ ...d, content_url: existingContentUrl }));
  }, [existingContentUrl]);


  const save = async () => {
    setSaving(true);
    try {
      await updateProduct(product.id, {
        title: draft.title.trim(),
        subtitle: draft.subtitle.trim() || null,
        slug: draft.slug.trim() || slugify(draft.title),
        badge_text: draft.badge_text.trim() || null,
        description: draft.description.trim() || null,
        access_level: product.type === "course" ? draft.access_level : null,
      });
      if (product.type === "course") {
        await setProductContentUrl(product.id, draft.content_url.trim() || null);
      }
      toast.success("Producto guardado");
      onRefresh();
      onSaved?.();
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

const USD_RATE = 20; // 1 USD ≈ 20 MXN — referencia visual para el admin

function VariantRow({ variant, onRefresh }: { variant: ProductVariant; isAddon: boolean; onRefresh: () => void }) {
  const [v, setV] = useState(variant);
  const save = async (patch: Partial<ProductVariant>) => {
    const next = { ...v, ...patch };
    setV(next);
    try { await updateVariant(v.id, patch); } catch (e) { toast.error((e as Error).message); }
  };
  const isQuote = v.billing_period === "quote";
  const isFree = v.billing_period === "free";
  const priceDisabled = isFree || isQuote;
  const usd = v.price_mxn && v.price_mxn > 0 ? Math.round(v.price_mxn / USD_RATE) : 0;

  return (
    <div className="space-y-3 rounded-xl border border-border/70 bg-muted/20 p-4">
      {/* Top row: identidad de la variante */}
      <div className="grid gap-3 sm:grid-cols-[1fr_180px_auto_auto]">
        <div>
          <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            Etiqueta
          </label>
          <Input placeholder="Ej: Básico, Pro, Mensual" value={v.label ?? ""} onChange={(e) => save({ label: e.target.value })} />
        </div>
        <div>
          <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            Periodo
          </label>
          <Select value={v.billing_period} onValueChange={(val) => save({ billing_period: val as BillingPeriod })}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="monthly">Mensual</SelectItem>
              <SelectItem value="annual">Anual</SelectItem>
              <SelectItem value="one_time">Pago único</SelectItem>
              <SelectItem value="free">Gratis</SelectItem>
              <SelectItem value="quote">Cotización</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <label className="flex items-end gap-2 pb-2 text-xs">
          <Checkbox checked={v.is_default} onCheckedChange={(c) => save({ is_default: !!c })} /> Default
        </label>
        <button
          onClick={async () => { if (!confirm("¿Eliminar variante?")) return; try { await deleteVariant(v.id); onRefresh(); } catch (e) { toast.error((e as Error).message); } }}
          className="self-end pb-2 text-muted-foreground hover:text-destructive"
          aria-label="Eliminar variante"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>

      {/* CAJA DE PRECIO — visualmente destacada */}
      <div className={`rounded-lg border-2 p-4 transition-colors ${
        priceDisabled
          ? "border-dashed border-border bg-background/40"
          : "border-emerald-500/40 bg-emerald-500/5"
      }`}>
        <div className="mb-2 flex items-center justify-between">
          <label className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
            💰 Precio (MXN)
          </label>
          {!priceDisabled && v.price_mxn && v.price_mxn > 0 ? (
            <span className="text-[11px] font-medium text-muted-foreground">
              ≈ USD ${usd.toLocaleString("en-US")}
            </span>
          ) : null}
        </div>
        <div className="flex items-center gap-2">
          <span className="text-2xl font-semibold text-muted-foreground">$</span>
          <Input
            type="number"
            inputMode="numeric"
            min={0}
            step={100}
            placeholder={isFree ? "Gratis" : isQuote ? "Sin precio fijo" : "1500"}
            disabled={priceDisabled}
            value={v.price_mxn ?? ""}
            onChange={(e) => save({ price_mxn: e.target.value === "" ? null : Number(e.target.value) })}
            className="h-12 text-xl font-semibold tracking-tight"
          />
          <span className="text-sm font-medium text-muted-foreground">MXN</span>
        </div>
        {priceDisabled ? (
          <p className="mt-2 text-[11px] text-muted-foreground">
            {isFree ? "Esta variante es gratis." : "Esta variante se ofrece bajo cotización — usa la nota debajo."}
          </p>
        ) : null}
      </div>

      {/* Extras: nota + Stripe */}
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            Nota de precio (opcional)
          </label>
          <Input
            placeholder="Ej: según volumen, +IVA, desde…"
            value={v.pricing_note ?? ""}
            onChange={(e) => save({ pricing_note: e.target.value || null })}
          />
        </div>
        <div>
          <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            Stripe Price ID (opcional)
          </label>
          <Input
            placeholder="price_…"
            value={v.stripe_price_id ?? ""}
            onChange={(e) => save({ stripe_price_id: e.target.value || null })}
            disabled={priceDisabled}
          />
        </div>
      </div>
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

function SessionsEditor({ productId }: { productId: string }) {
  const qc = useQueryClient();
  const { data: sessions, isLoading } = useQuery({
    queryKey: ["admin", "sessions", productId],
    queryFn: () => import("@/lib/sessions-api").then((m) => m.listSessionsForProduct(productId)),
  });
  const ids = (sessions ?? []).map((s) => s.id);
  const { data: counts } = useQuery({
    queryKey: ["admin", "session-counts", productId, ids.join(",")],
    queryFn: () => import("@/lib/sessions-api").then((m) => m.countRegistrationsForSessions(ids)),
    enabled: ids.length > 0,
  });
  const [openRegs, setOpenRegs] = useState<string | null>(null);

  const refresh = () => qc.invalidateQueries({ queryKey: ["admin", "sessions", productId] });

  const add = async () => {
    try {
      const { createSession } = await import("@/lib/sessions-api");
      await createSession(productId);
      toast.success("Sesión creada. Publícala y avisa a interesados cuando esté lista.");
      refresh();
    } catch (e) { toast.error((e as Error).message); }
  };

  return (
    <div className="rounded-lg border border-purple-500/30 bg-purple-500/5 p-4">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-semibold uppercase tracking-wider">Sesiones agendadas</h3>
        <Button size="sm" variant="outline" onClick={add}>
          <Plus className="mr-1 h-3.5 w-3.5" /> Nueva sesión
        </Button>
      </div>
      {isLoading ? (
        <p className="text-xs text-muted-foreground">Cargando…</p>
      ) : !sessions || sessions.length === 0 ? (
        <p className="text-xs text-muted-foreground">Sin sesiones. Agrega una para que la gente pueda registrarse.</p>
      ) : (
        <div className="space-y-2">
          {sessions.map((s) => (
            <SessionRow
              key={s.id}
              session={s}
              registeredCount={counts?.[s.id] ?? 0}
              onRefresh={refresh}
              onViewRegs={() => setOpenRegs(s.id)}
            />
          ))}
        </div>
      )}
      {openRegs && <RegistrationsDialog sessionId={openRegs} onClose={() => setOpenRegs(null)} />}
    </div>
  );
}

function SessionRow({
  session, registeredCount, onRefresh, onViewRegs,
}: {
  session: import("@/lib/sessions-api").CourseSession;
  registeredCount: number;
  onRefresh: () => void;
  onViewRegs: () => void;
}) {
  const [s, setS] = useState(session);
  const save = async (patch: Partial<typeof s>) => {
    const next = { ...s, ...patch };
    setS(next);
    try {
      const { updateSession } = await import("@/lib/sessions-api");
      await updateSession(s.id, patch);
    } catch (e) { toast.error((e as Error).message); }
  };
  const remove = async () => {
    if (!confirm("¿Eliminar esta sesión? Se borrarán también los registros.")) return;
    try {
      const { deleteSession } = await import("@/lib/sessions-api");
      await deleteSession(s.id);
      toast.success("Sesión eliminada");
      onRefresh();
    } catch (e) { toast.error((e as Error).message); }
  };

  // datetime-local needs "YYYY-MM-DDTHH:mm" in LOCAL time
  const toLocalInput = (iso: string) => {
    const d = new Date(iso);
    const off = d.getTimezoneOffset();
    return new Date(d.getTime() - off * 60_000).toISOString().slice(0, 16);
  };
  const fromLocalInput = (v: string) => new Date(v).toISOString();

  return (
    <div className="rounded-md border border-border/60 bg-card p-3">
      <div className="grid gap-2 sm:grid-cols-12">
        <div className="sm:col-span-3">
          <label className="block text-[10px] uppercase tracking-wider text-muted-foreground">Fecha y hora</label>
          <Input
            type="datetime-local"
            value={toLocalInput(s.starts_at)}
            onChange={(e) => save({ starts_at: fromLocalInput(e.target.value) })}
          />
        </div>
        <div className="sm:col-span-1">
          <label className="block text-[10px] uppercase tracking-wider text-muted-foreground">Min</label>
          <Input
            type="number"
            value={s.duration_minutes}
            onChange={(e) => save({ duration_minutes: Number(e.target.value) || 60 })}
          />
        </div>
        <div className="sm:col-span-1">
          <label className="block text-[10px] uppercase tracking-wider text-muted-foreground">Cupo</label>
          <Input
            type="number"
            placeholder="∞"
            value={s.capacity ?? ""}
            onChange={(e) => save({ capacity: e.target.value ? Number(e.target.value) : null })}
          />
        </div>
        <div className="sm:col-span-4">
          <label className="block text-[10px] uppercase tracking-wider text-muted-foreground">Google Meet URL</label>
          <Input
            placeholder="https://meet.google.com/abc-defg-hij"
            value={s.meet_url ?? ""}
            onChange={(e) => save({ meet_url: e.target.value || null })}
          />
        </div>
        <div className="sm:col-span-3">
          <label className="block text-[10px] uppercase tracking-wider text-muted-foreground">Nota (ubicación)</label>
          <Input
            value={s.location_note ?? ""}
            onChange={(e) => save({ location_note: e.target.value || null })}
          />
        </div>
      </div>
      <div className="mt-2 flex items-center justify-between">
        <div className="flex items-center gap-4 text-xs">
          <label className="flex items-center gap-2">
            <Switch checked={s.is_published} onCheckedChange={(c) => save({ is_published: c })} />
            Publicada
          </label>
          <button onClick={onViewRegs} className="text-primary underline-offset-4 hover:underline">
            {registeredCount} inscrito{registeredCount === 1 ? "" : "s"}
            {s.capacity != null && ` / ${s.capacity}`}
          </button>
          <NotifyInterestedButton sessionId={s.id} disabled={!s.is_published} />
        </div>
        <button onClick={remove} className="text-muted-foreground hover:text-destructive">
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

function NotifyInterestedButton({ sessionId, disabled }: { sessionId: string; disabled: boolean }) {
  const [loading, setLoading] = useState(false);
  const handle = async () => {
    setLoading(true);
    try {
      const { notifyInterestedForSession } = await import("@/lib/sessions.functions");
      const res = await notifyInterestedForSession({ data: { sessionId } });
      if (res.notified === 0) {
        toast.info("No había usuarios en lista de espera para este curso.");
      } else {
        toast.success(`Se avisó a ${res.notified} interesado${res.notified === 1 ? "" : "s"}.`);
      }
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setLoading(false);
    }
  };
  return (
    <button
      onClick={handle}
      disabled={disabled || loading}
      className="text-primary underline-offset-4 hover:underline disabled:opacity-40 disabled:no-underline"
      title={disabled ? "Publica la sesión para poder avisar" : "Enviar correo a usuarios en lista de espera"}
    >
      {loading ? "Avisando…" : "Avisar a interesados"}
    </button>
  );
}

function RegistrationsDialog({ sessionId, onClose }: { sessionId: string; onClose: () => void }) {
  const { data, isLoading } = useQuery({
    queryKey: ["admin", "registrations", sessionId],
    queryFn: () => import("@/lib/sessions-api").then((m) => m.listRegistrationsForSession(sessionId)),
  });
  return (
    <div
      role="dialog"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}
    >
      <div
        className="max-h-[80vh] w-full max-w-2xl overflow-auto rounded-2xl border border-border bg-card p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-bold">Inscritos a la sesión</h3>
          <button onClick={onClose} className="text-sm text-muted-foreground hover:text-foreground">Cerrar ✕</button>
        </div>
        {isLoading ? (
          <p className="text-sm text-muted-foreground">Cargando…</p>
        ) : !data || data.length === 0 ? (
          <p className="text-sm text-muted-foreground">Aún no hay inscritos.</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="text-left text-xs uppercase tracking-wider text-muted-foreground">
              <tr><th className="pb-2">Nombre</th><th className="pb-2">Email</th><th className="pb-2">Teléfono</th><th className="pb-2">Fecha</th></tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {data.map((r) => (
                <tr key={r.id}>
                  <td className="py-2">{r.name}</td>
                  <td className="py-2">{r.email}</td>
                  <td className="py-2">{r.phone ?? "—"}</td>
                  <td className="py-2 text-xs text-muted-foreground">{new Date(r.created_at).toLocaleString("es-MX")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

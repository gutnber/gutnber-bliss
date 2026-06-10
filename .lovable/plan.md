## Collapse on save (admin product editor)

**Problem:** `ProductEditor.save()` shows a toast and refreshes, but the expanded editor panel stays open, so the click feels half-finished.

**Fix in `src/components/admin/ProductCatalog.tsx`:**

1. Add an `onSaved` prop to `ProductEditor` (optional `() => void`). Call it right after `toast.success("Producto guardado")` and `onRefresh()` in the existing `save()` handler. No other behavior changes.

2. In `ProductCard`, accept an `onCollapse` prop and pass `onSaved={onCollapse}` down to `<ProductEditor />`. `onToggle` stays for the header chevron (it toggles); `onCollapse` is a one-way "close this card".

3. In the parent list (around line 142), pass:
   - `onCollapse={() => setExpanded(prev => { const n = new Set(prev); n.delete(p.id); return n; })}`
   - keep the existing `onToggle` as-is.

4. Wrap the `{expanded && <ProductEditor … />}` mount in a Framer Motion `<AnimatePresence>` + `motion.div` with `initial={{ height: 0, opacity: 0 }}`, `animate={{ height: "auto", opacity: 1 }}`, `exit={{ height: 0, opacity: 0 }}`, `transition={{ duration: 0.25, ease: "easeOut" }}`, `style={{ overflow: "hidden" }}` — so the collapse on save (and on chevron click) animates closed instead of snapping. Framer Motion is already a dependency.

Toast color is already correct: `toast.success` from sonner renders green by default — no toast changes needed.

**Files touched:** `src/components/admin/ProductCatalog.tsx` only.

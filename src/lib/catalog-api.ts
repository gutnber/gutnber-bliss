import { supabase } from "@/integrations/supabase/client";

export type ProductType = "plan" | "course" | "addon" | "custom";
export type BillingPeriod = "monthly" | "annual" | "one_time" | "free" | "quote";
export type BlockType = "trust_item" | "stat" | "cta" | "badge" | "service";

export interface Product {
  id: string;
  type: ProductType;
  slug: string;
  title: string;
  subtitle: string | null;
  description: string | null;
  badge_text: string | null;
  access_level: string | null;
  is_featured: boolean;
  is_visible: boolean;
  sort_order: number;
}

// Admin-only: content URL lives in a separate table protected by RLS.
export async function getProductContentUrl(productId: string): Promise<string | null> {
  const { data, error } = await supabase
    .from("product_content")
    .select("content_url")
    .eq("product_id", productId)
    .maybeSingle();
  if (error) throw error;
  return data?.content_url ?? null;
}

export async function setProductContentUrl(productId: string, contentUrl: string | null) {
  if (contentUrl === null || contentUrl.trim() === "") {
    const { error } = await supabase.from("product_content").delete().eq("product_id", productId);
    if (error) throw error;
    return;
  }
  const { error } = await supabase
    .from("product_content")
    .upsert({ product_id: productId, content_url: contentUrl.trim() }, { onConflict: "product_id" });
  if (error) throw error;
}

export interface ProductVariant {
  id: string;
  product_id: string;
  label: string | null;
  price_mxn: number | null;
  stripe_price_id: string | null;
  billing_period: BillingPeriod;
  pricing_note: string | null;
  is_default: boolean;
  sort_order: number;
}

export interface ProductFeature {
  id: string;
  product_id: string;
  text: string;
  included: boolean;
  sort_order: number;
}

export interface SiteSection {
  id: string;
  section_key: string;
  title: string | null;
  subtitle: string | null;
  body: string | null;
  is_visible: boolean;
  sort_order: number;
}

export interface HomepageBlock {
  id: string;
  block_type: BlockType;
  title: string | null;
  value: string | null;
  icon: string | null;
  is_visible: boolean;
  sort_order: number;
}

export interface ProductFull extends Product {
  variants: ProductVariant[];
  features: ProductFeature[];
}

// ============ PRODUCTS ============

export async function listProducts(): Promise<ProductFull[]> {
  const { data: products, error } = await supabase
    .from("products")
    .select("*")
    .order("sort_order", { ascending: true });
  if (error) throw error;
  const ids = (products ?? []).map((p) => p.id);
  if (ids.length === 0) return [];
  const [{ data: variants }, { data: features }] = await Promise.all([
    supabase.from("product_variants").select("*").in("product_id", ids).order("sort_order"),
    supabase.from("product_features").select("*").in("product_id", ids).order("sort_order"),
  ]);
  return (products as Product[]).map((p) => ({
    ...p,
    variants: ((variants as ProductVariant[]) ?? []).filter((v) => v.product_id === p.id),
    features: ((features as ProductFeature[]) ?? []).filter((f) => f.product_id === p.id),
  }));
}

export async function listVisibleProductsByTypes(types: ProductType[]): Promise<ProductFull[]> {
  const all = await listProducts();
  return all.filter((p) => types.includes(p.type) && p.is_visible);
}

export async function createProduct(input: Partial<Product>) {
  const { data, error } = await supabase
    .from("products")
    .insert({
      type: input.type ?? "plan",
      slug: input.slug ?? `nuevo-${Date.now()}`,
      title: input.title ?? "Nuevo producto",
      subtitle: input.subtitle ?? null,
      description: input.description ?? null,
      badge_text: input.badge_text ?? null,
      is_featured: input.is_featured ?? false,
      is_visible: input.is_visible ?? true,
      sort_order: input.sort_order ?? 999,
    })
    .select()
    .single();
  if (error) throw error;
  return data as Product;
}

export async function updateProduct(id: string, patch: Partial<Product>) {
  const { error } = await supabase.from("products").update(patch).eq("id", id);
  if (error) throw error;
}

export async function deleteProduct(id: string) {
  const { error } = await supabase.from("products").delete().eq("id", id);
  if (error) throw error;
}

export async function reorderProducts(ids: string[]) {
  await Promise.all(
    ids.map((id, idx) => supabase.from("products").update({ sort_order: idx }).eq("id", id)),
  );
}

// ============ VARIANTS ============

export async function createVariant(productId: string) {
  const { data, error } = await supabase
    .from("product_variants")
    .insert({
      product_id: productId,
      label: "Mensual",
      price_mxn: 0,
      billing_period: "monthly",
      sort_order: 999,
    })
    .select()
    .single();
  if (error) throw error;
  return data as ProductVariant;
}

export async function updateVariant(id: string, patch: Partial<ProductVariant>) {
  const { error } = await supabase.from("product_variants").update(patch).eq("id", id);
  if (error) throw error;
}

export async function deleteVariant(id: string) {
  const { error } = await supabase.from("product_variants").delete().eq("id", id);
  if (error) throw error;
}

// ============ FEATURES ============

export async function createFeature(productId: string) {
  const { data, error } = await supabase
    .from("product_features")
    .insert({ product_id: productId, text: "Nueva característica", included: true, sort_order: 999 })
    .select()
    .single();
  if (error) throw error;
  return data as ProductFeature;
}

export async function updateFeature(id: string, patch: Partial<ProductFeature>) {
  const { error } = await supabase.from("product_features").update(patch).eq("id", id);
  if (error) throw error;
}

export async function deleteFeature(id: string) {
  const { error } = await supabase.from("product_features").delete().eq("id", id);
  if (error) throw error;
}

export async function reorderFeatures(ids: string[]) {
  await Promise.all(
    ids.map((id, idx) => supabase.from("product_features").update({ sort_order: idx }).eq("id", id)),
  );
}

// ============ SECTIONS ============

export async function listSections(): Promise<SiteSection[]> {
  const { data, error } = await supabase
    .from("site_sections")
    .select("*")
    .order("sort_order");
  if (error) throw error;
  return (data ?? []) as SiteSection[];
}

export async function listVisibleSections(): Promise<SiteSection[]> {
  const all = await listSections();
  return all.filter((s) => s.is_visible);
}

export async function updateSection(id: string, patch: Partial<SiteSection>) {
  const { error } = await supabase.from("site_sections").update(patch).eq("id", id);
  if (error) throw error;
}

export async function reorderSections(ids: string[]) {
  await Promise.all(
    ids.map((id, idx) => supabase.from("site_sections").update({ sort_order: idx }).eq("id", id)),
  );
}

// ============ BLOCKS ============

export async function listBlocks(): Promise<HomepageBlock[]> {
  const { data, error } = await supabase
    .from("homepage_blocks")
    .select("*")
    .order("sort_order");
  if (error) throw error;
  return (data ?? []) as HomepageBlock[];
}

export async function listVisibleBlocks(blockType?: BlockType): Promise<HomepageBlock[]> {
  let q = supabase.from("homepage_blocks").select("*").eq("is_visible", true).order("sort_order");
  if (blockType) q = q.eq("block_type", blockType);
  const { data, error } = await q;
  if (error) throw error;
  return (data ?? []) as HomepageBlock[];
}

export async function createBlock(blockType: BlockType = "trust_item") {
  const { data, error } = await supabase
    .from("homepage_blocks")
    .insert({ block_type: blockType, title: "Nuevo", value: "", icon: "star", sort_order: 999 })
    .select()
    .single();
  if (error) throw error;
  return data as HomepageBlock;
}

export async function updateBlock(id: string, patch: Partial<HomepageBlock>) {
  const { error } = await supabase.from("homepage_blocks").update(patch).eq("id", id);
  if (error) throw error;
}

export async function deleteBlock(id: string) {
  const { error } = await supabase.from("homepage_blocks").delete().eq("id", id);
  if (error) throw error;
}

export async function reorderBlocks(ids: string[]) {
  await Promise.all(
    ids.map((id, idx) => supabase.from("homepage_blocks").update({ sort_order: idx }).eq("id", id)),
  );
}

export function slugify(text: string) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "")
    .slice(0, 80);
}

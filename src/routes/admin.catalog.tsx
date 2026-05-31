import { createFileRoute } from "@tanstack/react-router";
import { ProductCatalog } from "@/components/admin/ProductCatalog";

export const Route = createFileRoute("/admin/catalog")({
  component: ProductCatalog,
});

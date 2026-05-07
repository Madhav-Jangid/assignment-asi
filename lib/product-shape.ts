import type { Product, ProductProp } from "@/lib/types";

const FALLBACK_IMAGE = "https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=1200&auto=format&fit=crop";

export function slugify(itemname: string): string {
  return itemname
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

function sanitizeProp(input: unknown): ProductProp | null {
  if (!input || typeof input !== "object") return null;
  const record = input as Record<string, unknown>;
  if (typeof record.label !== "string" || typeof record.value !== "string") {
    return null;
  }

  const label = record.label.trim();
  const value = record.value.trim();
  if (!label || !value) return null;
  return { label, value };
}

export function sanitizeProduct(input: unknown): Product | null {
  if (!input || typeof input !== "object") return null;
  const record = input as Record<string, unknown>;

  if (typeof record.itemname !== "string" || !record.itemname.trim()) return null;

  const category = typeof record.category === "string" && record.category.trim()
    ? record.category.trim()
    : "Uncategorized";

  const image = typeof record.image === "string" && record.image.trim()
    ? record.image.trim()
    : FALLBACK_IMAGE;

  const rawProps = Array.isArray(record.itemprops) ? record.itemprops : [];
  const itemprops = rawProps.map(sanitizeProp).filter((p): p is ProductProp => Boolean(p));

  return {
    itemname: record.itemname.trim(),
    category,
    image,
    itemprops,
  };
}

export function assertExactProductShape(input: Product): Product {
  return {
    itemname: input.itemname,
    category: input.category,
    image: input.image,
    itemprops: input.itemprops.map((prop) => ({ label: prop.label, value: prop.value })),
  };
}

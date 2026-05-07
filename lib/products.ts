import { and, asc, eq, ilike, inArray } from "drizzle-orm";

import { getDb } from "@/db/client";
import { productProps, products } from "@/db/schema";
import { assertExactProductShape, sanitizeProduct, slugify } from "@/lib/product-shape";
import type { Product, ProductWithSlug } from "@/lib/types";

export type ProductQuery = {
  category?: string;
  q?: string;
};

function isDbConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL || (process.env.PGHOST && process.env.PGUSER && process.env.PGDATABASE));
}

async function getStaticProducts(): Promise<ProductWithSlug[]> {
  const dataset = (await import("@/dataset-example.json")).default;
  return dataset
    .map(sanitizeProduct)
    .filter((item): item is Product => Boolean(item))
    .map((item) => ({ ...assertExactProductShape(item), slug: slugify(item.itemname) }));
}

async function getDbProducts(query: ProductQuery = {}): Promise<ProductWithSlug[]> {
  const filters = [];

  if (query.category) {
    filters.push(eq(products.category, query.category));
  }

  if (query.q) {
    filters.push(ilike(products.itemname, `%${query.q}%`));
  }

  const rows = await getDb()
    .select({
      id: products.id,
      slug: products.slug,
      itemname: products.itemname,
      category: products.category,
      image: products.image,
    })
    .from(products)
    .where(filters.length ? and(...filters) : undefined)
    .orderBy(asc(products.category), asc(products.itemname));

  if (rows.length === 0) return [];

  const propsRows = await getDb()
    .select({
      productId: productProps.productId,
      label: productProps.label,
      value: productProps.value,
      sortOrder: productProps.sortOrder,
    })
    .from(productProps)
    .where(inArray(productProps.productId, rows.map((r) => r.id)))
    .orderBy(asc(productProps.sortOrder));

  const propsByProduct = new Map<string, { label: string; value: string }[]>();
  for (const row of propsRows) {
    const list = propsByProduct.get(row.productId) || [];
    list.push({ label: row.label, value: row.value });
    propsByProduct.set(row.productId, list);
  }

  return rows.map((row) => ({
    ...assertExactProductShape({
      itemname: row.itemname,
      category: row.category,
      image: row.image,
      itemprops: propsByProduct.get(row.id) || [],
    }),
    slug: row.slug,
  }));
}

export async function listProducts(query: ProductQuery = {}): Promise<ProductWithSlug[]> {
  if (isDbConfigured()) {
    return getDbProducts(query);
  }

  const data = await getStaticProducts();
  return data.filter((item) => {
    const byCategory = query.category ? item.category === query.category : true;
    const bySearch = query.q
      ? item.itemname.toLowerCase().includes(query.q.toLowerCase())
      : true;
    return byCategory && bySearch;
  });
}

export async function listCategories(): Promise<string[]> {
  const items = await listProducts();
  return [...new Set(items.map((item) => item.category))].sort();
}

export async function getProductBySlug(slug: string): Promise<ProductWithSlug | null> {
  const items = await listProducts();
  return items.find((item) => item.slug === slug) || null;
}

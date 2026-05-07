import { loadEnvConfig } from "@next/env";
import { eq } from "drizzle-orm";

loadEnvConfig(process.cwd());

import dataset from "../dataset-example.json";
import { getDb } from "../db/client";
import { productProps, products } from "../db/schema";
import { sanitizeProduct, slugify } from "../lib/product-shape";

async function seed() {
  for (const raw of dataset) {
    const item = sanitizeProduct(raw);
    if (!item) continue;

    const slug = slugify(item.itemname);

    const [existing] = await getDb()
      .select({ id: products.id })
      .from(products)
      .where(eq(products.slug, slug));

    const productId = existing
      ? (
          await getDb()
            .update(products)
            .set({
              itemname: item.itemname,
              category: item.category,
              image: item.image,
              updatedAt: new Date(),
            })
            .where(eq(products.id, existing.id))
            .returning({ id: products.id })
        )[0].id
      : (
          await getDb()
            .insert(products)
            .values({
              slug,
              itemname: item.itemname,
              category: item.category,
              image: item.image,
            })
            .returning({ id: products.id })
        )[0].id;

    await getDb().delete(productProps).where(eq(productProps.productId, productId));

    if (item.itemprops.length > 0) {
      await getDb().insert(productProps).values(
        item.itemprops.map((prop, index) => ({
          productId,
          label: prop.label,
          value: prop.value,
          sortOrder: index,
        })),
      );
    }
  }

  console.log("Seed complete");
}

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});

import Link from "next/link";
import { notFound } from "next/navigation";

import { CategoryProductBrowser } from "@/components/category-product-browser";
import { Navbar } from "@/components/navbar";
import { listProducts } from "@/lib/products";
import { slugify } from "@/lib/product-shape";
import CategoryHero from "@/components/category-hero";

type Params = { category: string };

function unslugify(input: string): string {
  return input
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export default async function CategoryPage(props: { params: Promise<Params> }) {
  const { category } = await props.params;
  const categoryName = unslugify(category);

  const allItems = await listProducts();
  const items = allItems.filter((item) => item.category === categoryName);

  if (items.length === 0) {
    notFound();
  }

  const grouped = new Map<string, typeof allItems>();
  for (const item of allItems) {
    const list = grouped.get(item.category) || [];
    list.push(item);
    grouped.set(item.category, list);
  }

  const navCategories = [...grouped.keys()].sort().map((name) => ({
    name,
    slug: slugify(name),
    products: (grouped.get(name) || []).map((product) => ({
      itemname: product.itemname,
      slug: product.slug,
      image: product.image,
    })),
  }));

  return (
    <main className="mx-auto w-[min(1320px,96%)] pb-20">
      <Navbar categories={navCategories} />


      <CategoryHero categoryName={categoryName} />
      <CategoryProductBrowser products={items} />

      <div className="mt-12 text-center">
        <Link href="/" className="text-sm text-[#0071e3] transition hover:underline">Back to Home</Link>
      </div>
    </main >
  );
}

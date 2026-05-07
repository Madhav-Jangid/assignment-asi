import Link from "next/link";
import { ChevronLeft } from "lucide-react";

import { CheckoutSimulator } from "@/components/checkout-simulator";
import { Navbar } from "@/components/navbar";
import { listProducts } from "@/lib/products";
import { slugify } from "@/lib/product-shape";

export default async function CheckoutPage() {
  const allItems = await listProducts();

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
    <div className="min-h-screen bg-white">
      <Navbar categories={navCategories} />
      <main className="mx-auto w-[min(1100px,94%)] pb-24 pt-24">
        <Link
          href="/"
          className="inline-flex items-center gap-1 text-sm text-[#0071e3] transition hover:underline"
        >
          <ChevronLeft size={16} />
          Back to catalog
        </Link>

        <header className="mt-8 mb-2">
          <p className="text-xs uppercase tracking-widest text-[#6e6e73]">Your Selection</p>
          <h1 className="font-title mt-2 text-[clamp(2.2rem,4vw,3.5rem)] leading-none tracking-tight text-[#1d1d1f]">
            Cart &amp; Checkout
          </h1>
        </header>

        <CheckoutSimulator />
      </main>
    </div>
  );
}

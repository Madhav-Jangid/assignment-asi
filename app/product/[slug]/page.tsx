import Link from "next/link";
import { ChevronLeft } from "lucide-react";

import { AddToCartButton } from "@/components/add-to-cart-button";
import { Navbar } from "@/components/navbar";
import { listProducts } from "@/lib/products";
import { slugify } from "@/lib/product-shape";

export default async function ProductPage(props: { params: Promise<{ slug: string }> }) {
  const { slug } = await props.params;
  const allItems = await listProducts();

  const item = allItems.find((entry) => entry.slug === slug);

  if (!item) {
    return (
      <div className="grid min-h-screen place-items-center bg-white">
        <div className="text-center">
          <h2 className="font-title mb-3 text-3xl tracking-tight text-[#1d1d1f]">Product Not Found</h2>
          <Link href="/" className="text-[#0071e3] hover:underline">
            Return to Catalog
          </Link>
        </div>
      </div>
    );
  }

  const grouped = new Map<string, typeof allItems>();
  for (const entry of allItems) {
    const list = grouped.get(entry.category) || [];
    list.push(entry);
    grouped.set(entry.category, list);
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
    <div className="min-h-screen bg-white pt-11 text-[#1d1d1f]">
      <Navbar categories={navCategories} />

      <main className="mx-auto w-[min(1240px,94%)] py-14">
        <header className="fade-in mb-8 border-b border-black/10 pb-8">
          <Link
            href="/"
            className="mb-5 inline-flex items-center gap-1 text-sm text-[#0071e3] transition hover:underline"
          >
            <ChevronLeft size={18} /> All units
          </Link>

          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_280px] lg:items-end">
            <div>
              <span className="block text-xs font-medium uppercase tracking-[0.15em] text-[#6e6e73]">
                {item.category}
              </span>
              <h1 className="font-title mt-3 text-[clamp(2.5rem,5vw,5rem)] leading-[0.95] tracking-[-0.02em] text-[#1d1d1f]">
                {item.itemname}
              </h1>
            </div>

            <div className="rounded-2xl border border-black/10 bg-[#f5f5f7] p-5">
              <p className="text-xs uppercase tracking-[0.12em] text-[#6e6e73]">Mission Profile</p>
              <p className="mt-2 text-[15px] leading-relaxed text-[#1d1d1f]">
                Built for high-demand {item.category.toLowerCase()} operations where speed, consistency,
                and resilient output are non-negotiable.
              </p>
            </div>
          </div>
        </header>

        <div className="fade-in fade-in-delay-1 grid gap-5 lg:grid-cols-[minmax(0,1fr)_350px]">
          <section className="space-y-5">
            <div className="group relative overflow-hidden rounded-2xl border border-black/10 bg-[#1d1d1f] shadow-[0_8px_32px_rgba(0,0,0,0.10)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.image}
                alt={item.itemname}
                referrerPolicy="no-referrer"
                className="block aspect-16/8 w-full object-cover opacity-90 transition duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-linear-to-t from-black/70 via-black/10 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
                <p className="text-xs uppercase tracking-[0.12em] text-white/60">Performance Edition</p>
                <p className="font-title mt-2 text-2xl leading-tight">
                  Engineered clarity. Field-ready precision.
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-black/10 bg-white p-6">
              <h2 className="font-title mb-3 text-3xl tracking-tight text-[#1d1d1f]">System Story</h2>
              <p className="text-[17px] leading-relaxed text-[#6e6e73]">
                The {item.itemname} blends robust material engineering with intelligent control surfaces.
                Designed to keep peak throughput stable under variable conditions while preserving
                human-friendly interaction and predictable performance.
              </p>
            </div>

            <div className="rounded-2xl border border-black/10 bg-white p-6">
              <div className="mb-5 flex items-center justify-between">
                <h3 className="text-xl font-semibold tracking-tight text-[#1d1d1f]">Specifications</h3>
                <span className="text-xs uppercase tracking-[0.12em] text-[#6e6e73]">Technical Matrix</span>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {item.itemprops.map((prop, idx) => (
                  <div
                    key={`${prop.label}-${idx}`}
                    className="rounded-xl border border-black/10 bg-[#f5f5f7] p-4"
                  >
                    <span className="block text-[0.7rem] uppercase tracking-widest text-[#6e6e73]">
                      {prop.label}
                    </span>
                    <strong className="mt-1 block text-[17px] font-medium tracking-tight text-[#1d1d1f]">
                      {prop.value}
                    </strong>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <aside className="lg:sticky lg:top-28 lg:self-start">
            <div className="rounded-2xl border border-black/10 bg-[#1d1d1f] p-5 text-white shadow-[0_8px_32px_rgba(0,0,0,0.12)]">
              <div className="mb-5 flex items-center justify-between border-b border-white/10 pb-4 text-xs uppercase tracking-[0.12em] text-white/40">
                <span>Registry ID</span>
                <span>{item.slug.split("-")[1] || "UNIT"}</span>
              </div>

              <p className="text-xs uppercase tracking-[0.12em] text-white/50">Ready Status</p>
              <p className="font-title mt-1 text-2xl text-white">Immediate Allocation</p>

              <div className="mt-5 grid gap-3">
                <AddToCartButton
                  slug={item.slug}
                  itemname={item.itemname}
                  category={item.category}
                  image={item.image}
                />
                <button
                  type="button"
                  className="min-h-11 rounded-full border border-white/20 bg-transparent px-4 text-sm text-white transition hover:bg-white hover:text-[#1d1d1f]"
                >
                  Compare Models
                </button>
              </div>

              <div className="mt-5 space-y-3 border-t border-white/10 pt-5">
                <div className="flex items-start justify-between gap-3">
                  <span className="text-xs uppercase tracking-widest text-white/50">Support</span>
                  <span className="text-sm text-right text-white/80">24/7 specialist routing</span>
                </div>
                <div className="flex items-start justify-between gap-3">
                  <span className="text-xs uppercase tracking-widest text-white/50">Delivery</span>
                  <span className="text-sm text-right text-white/80">Priority dispatch enabled</span>
                </div>
                <div className="flex items-start justify-between gap-3">
                  <span className="text-xs uppercase tracking-widest text-white/50">Config</span>
                  <span className="text-sm text-right text-white/80">Advanced setup post-registration</span>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}

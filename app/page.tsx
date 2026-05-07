import Link from "next/link";
import Image from "next/image";

import { CategoryShowcase } from "@/components/category-showcase";
import { FaqSection } from "@/components/faq-section";
import { Feedbacks } from "@/components/feedbacks";
import { HeroCarousel } from "@/components/hero-carousel";
import { Navbar } from "@/components/navbar";
import { listProducts } from "@/lib/products";
import { slugify } from "@/lib/product-shape";

export default async function Home(props: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const searchParams = await props.searchParams;
  const q = typeof searchParams.q === "string" ? searchParams.q : "";
  const items = await listProducts({ q: q || undefined });

  const grouped = new Map<string, typeof items>();
  for (const item of items) {
    const list = grouped.get(item.category) || [];
    list.push(item);
    grouped.set(item.category, list);
  }

  const categories = [...grouped.keys()].sort();
  const navCategories = categories.map((name) => ({
    name,
    slug: slugify(name),
    products: (grouped.get(name) || []).map((product) => ({
      itemname: product.itemname,
      slug: product.slug,
      image: product.image,
    })),
  }));
  const heroSlides = categories
    .map((category) => {
      const lead = grouped.get(category)?.[0];
      if (!lead) return null;
      return {
        title: lead.itemname,
        subtitle: category,
        image: lead.image,
        href: `/category/${slugify(category)}`,
      };
    })
    .filter((slide): slide is NonNullable<typeof slide> => Boolean(slide));

  const featuredProducts = items.slice(0, 3);
  const categoryShowcaseItems = categories
    .map((name) => {
      const lead = grouped.get(name)?.[0];
      if (!lead) return null;
      return {
        name,
        slug: slugify(name),
        leadTitle: lead.itemname,
        image: lead.image,
        count: grouped.get(name)?.length || 0,
      };
    })
    .filter((entry): entry is NonNullable<typeof entry> => Boolean(entry));

  return (
    <main className="mx-auto w-[min(1320px,96%)] pb-24">
      <Navbar categories={navCategories} />

      <HeroCarousel slides={heroSlides} />

      <section className="fade-in mx-auto mb-7 mt-4 flex h-125 max-w-4xl flex-col items-center justify-center text-center">
        <p className="text-xs uppercase tracking-[0.14em] text-[#6e6e73]">Category Network</p>
        <h2 className="font-title mt-3 text-[clamp(2rem,4vw,4.25rem)] leading-[0.95] tracking-tight text-[#1d1d1f]">
          Find your mission lane, then deploy the right unit.
        </h2>
        <p className="mx-auto mt-4 max-w-2xl text-[15px] leading-relaxed text-[#6e6e73]">
          Explore each category as a dedicated ecosystem with specialized capabilities, latest releases, and high-performance configurations.
        </p>
      </section>

      <div className="fade-in fade-in-delay-1">
        <CategoryShowcase categories={categoryShowcaseItems} />
      </div>

      <section className="fade-in fade-in-delay-2 mt-16 rounded-2xl border border-black/10 bg-[#f5f5f7] p-6 md:p-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.12em] text-[#6e6e73]">Featured Picks</p>
            <h3 className="font-title mt-2 text-3xl tracking-tight text-[#1d1d1f]">Top Units This Cycle</h3>
          </div>
          <Link href="/" className="text-sm text-[#6e6e73] hover:text-[#1d1d1f] transition-colors">View all inventory</Link>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {featuredProducts.map((product) => (
            <Link
              key={product.slug}
              href={`/product/${product.slug}`}
              className="group overflow-hidden rounded-2xl border border-black/10 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md"
            >
              <div className="relative h-52 w-full overflow-hidden">
                <Image src={product.image} alt={product.itemname} fill unoptimized sizes="(max-width: 768px) 100vw, 33vw" className="object-cover transition duration-500 group-hover:scale-105" />
              </div>
              <div className="p-4">
                <p className="text-xs uppercase tracking-widest text-[#6e6e73]">{product.category}</p>
                <h4 className="mt-2 text-[15px] font-medium leading-tight text-[#1d1d1f]">{product.itemname}</h4>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="mt-8 grid gap-4 md:grid-cols-3">
        {[
          { title: "Rapid Allocation", copy: "Deploy ready-to-ship units with inventory visibility baked into every category stream.", delay: "fade-in-delay-3" },
          { title: "Specialist Support", copy: "Get routing to category experts for setup, tuning, and performance planning.", delay: "fade-in-delay-4" },
          { title: "Assured Compatibility", copy: "Cross-check specs and compare models before registration to reduce downstream friction.", delay: "fade-in-delay-5" },
        ].map((item) => (
          <article key={item.title} className={`fade-in ${item.delay} rounded-2xl border border-black/10 bg-white p-6`}>
            <h4 className="text-lg font-semibold tracking-tight text-[#1d1d1f]">{item.title}</h4>
            <p className="mt-3 text-[15px] leading-relaxed text-[#6e6e73]">{item.copy}</p>
          </article>
        ))}
      </section>

      <section className="fade-in mt-16 overflow-hidden rounded-2xl border border-black/10 bg-[#1d1d1f] p-8 text-white md:p-10">
        <p className="text-xs uppercase tracking-[0.14em] text-white/50">Start Here</p>
        <h3 className="font-title mt-3 max-w-3xl text-[clamp(2rem,3.8vw,3.6rem)] leading-[0.95] tracking-tight">
          Build your ideal stack from category to checkout in one guided flow.
        </h3>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/checkout" className="inline-flex min-h-11 items-center rounded-full bg-white px-5 text-sm font-medium text-[#1d1d1f] transition-all duration-200 hover:bg-[#f5f5f7] hover:scale-[1.02] active:scale-[0.98]">
            Go to Checkout
          </Link>
          <Link href="/" className="inline-flex min-h-11 items-center rounded-full border border-white/20 px-5 text-sm transition-all duration-200 hover:bg-white hover:text-[#1d1d1f]">
            Browse All Units
          </Link>
        </div>
      </section>

      <Feedbacks />
      <FaqSection />

      {items.length === 0 && <p className="mt-8 text-center text-zinc-500">No products found for this search.</p>}
    </main>
  );
}

"use client";

import { useMemo, useState } from "react";

import { ProductCard } from "@/components/product-card";
import type { ProductWithSlug } from "@/lib/types";

type SortOption = "name-asc" | "name-desc";

export function CategoryProductBrowser({ products }: { products: ProductWithSlug[] }) {
  const [query, setQuery] = useState("");
  const [propFilter, setPropFilter] = useState("all");
  const [sort, setSort] = useState<SortOption>("name-asc");

  const filterOptions = useMemo(() => {
    const labels = new Set<string>();
    for (const product of products) {
      for (const prop of product.itemprops) {
        labels.add(prop.label);
      }
    }
    return ["all", ...[...labels].sort((a, b) => a.localeCompare(b))];
  }, [products]);

  const visibleProducts = useMemo(() => {
    const loweredQuery = query.trim().toLowerCase();
    const filtered = products.filter((product) => {
      const matchesSearch = loweredQuery
        ? product.itemname.toLowerCase().includes(loweredQuery)
        : true;
      const matchesProp =
        propFilter === "all"
          ? true
          : product.itemprops.some((prop) => prop.label === propFilter);
      return matchesSearch && matchesProp;
    });

    filtered.sort((a, b) =>
      sort === "name-asc"
        ? a.itemname.localeCompare(b.itemname)
        : b.itemname.localeCompare(a.itemname),
    );

    return filtered;
  }, [products, propFilter, query, sort]);

  return (
    <>
      <section
        className="my-8 grid gap-3 md:grid-cols-3"
        aria-label="Sort and filter products"
      >
        <label className="grid gap-1.5 text-xs font-medium uppercase tracking-wide text-[#6e6e73]">
          Search
          <input
            className="min-h-11 rounded-full border border-black/10 bg-white px-4 text-[15px] text-[#1d1d1f] placeholder:text-[#6e6e73] outline-none transition focus:border-[#0071e3] focus:ring-0"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search products"
          />
        </label>

        <label className="grid gap-1.5 text-xs font-medium uppercase tracking-wide text-[#6e6e73]">
          Filter
          <select
            className="min-h-11 rounded-full border border-black/10 bg-white px-4 text-[15px] text-[#1d1d1f] outline-none transition focus:border-[#0071e3]"
            value={propFilter}
            onChange={(event) => setPropFilter(event.target.value)}
          >
            {filterOptions.map((option) => (
              <option key={option} value={option}>
                {option === "all" ? "All highlights" : option}
              </option>
            ))}
          </select>
        </label>

        <label className="grid gap-1.5 text-xs font-medium uppercase tracking-wide text-[#6e6e73]">
          Sort
          <select
            className="min-h-11 rounded-full border border-black/10 bg-white px-4 text-[15px] text-[#1d1d1f] outline-none transition focus:border-[#0071e3]"
            value={sort}
            onChange={(event) => setSort(event.target.value as SortOption)}
          >
            <option value="name-asc">Name: A to Z</option>
            <option value="name-desc">Name: Z to A</option>
          </select>
        </label>
      </section>

      <section className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {visibleProducts.map((product) => (
          <ProductCard key={product.slug} product={product} />
        ))}
      </section>

      {visibleProducts.length === 0 && (
        <p className="mt-12 text-center text-[15px] text-[#6e6e73]">
          No products match the selected filters.
        </p>
      )}
    </>
  );
}

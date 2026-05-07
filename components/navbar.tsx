"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronRight, Command, Search } from "lucide-react";

import { readLocalCart, subscribeLocalCart } from "@/lib/local-cart";
import type { NavCategory } from "@/lib/nav-types";

interface NavbarProps {
  categories: NavCategory[];
}

const CATEGORY_DESCRIPTIONS: Record<string, string> = {
  cars: "High-performance machines designed for speed, comfort, and road presence.",
  bikes: "Precision-engineered two-wheelers built for agility, torque, and thrill.",
  phones: "Powerful mobile systems for photography, communication, and everyday intelligence.",
  computers: "Advanced computing platforms for creative work, productivity, and performance.",
};

const MAX_DROPDOWN_ITEMS = 7;

export function Navbar({ categories }: NavbarProps) {
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [localCartCount, setLocalCartCount] = useState(0);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isNavHover, setIsNavHover] = useState(false);
  const navRef = useRef<HTMLElement | null>(null);

  const active = useMemo(
    () => categories.find((category) => category.slug === activeCategory) || null,
    [activeCategory, categories],
  );

  useEffect(() => {
    function syncCount() {
      const count = readLocalCart().reduce((sum, item) => sum + item.quantity, 0);
      setLocalCartCount(count);
    }

    syncCount();
    const unsub = subscribeLocalCart(syncCount);
    window.addEventListener("storage", syncCount);
    return () => {
      unsub();
      window.removeEventListener("storage", syncCount);
    };
  }, []);

  useEffect(() => {
    function onScroll() {
      setIsScrolled(window.scrollY > 8);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const navSolid = isScrolled || isNavHover || searchOpen || Boolean(activeCategory);

  return (
    <>
      <nav
        ref={navRef}
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${navSolid
            ? "bg-white/95 backdrop-blur-xl border-b border-black/8"
            : "bg-transparent backdrop-blur-none border-b border-transparent"
          }`}
        onMouseLeave={() => {
          setActiveCategory(null);
          setIsNavHover(false);
        }}
        onMouseEnter={() => setIsNavHover(true)}
      >
        <div className="max-w-7xl mx-auto px-4 md:px-6 h-11 flex items-center justify-between">
          <Link href="/" className="flex items-center" aria-label="Home">
            <Command className="text-black/85" size={17} />
          </Link>

          <div className="hidden md:flex items-center gap-6">
            {categories.map((category) => (
              <Link
                href={`/category/${category.slug}`}
                key={category.slug}
                className="text-sm text-black/70 hover:text-black transition-colors duration-150"
                onMouseEnter={() => {
                  setSearchOpen(false);
                  setActiveCategory(category.slug);
                }}
              >
                {category.name}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-4">
            <button
              type="button"
              aria-label="Open search"
              className="bg-transparent border-none p-0 text-black/70 hover:text-black transition-colors duration-150 cursor-pointer"
              onClick={() => {
                setActiveCategory(null);
                setSearchOpen((prev) => !prev);
              }}
            >
              <Search size={18} />
            </button>
            <Link
              href="/checkout"
              className="text-sm text-black/70 hover:text-black transition-colors duration-150"
              aria-label="Checkout"
            >
              Cart{localCartCount > 0 ? ` (${localCartCount})` : ""}
            </Link>
          </div>
        </div>

        {searchOpen && (
          <div className="fade-down w-full border-t border-black/8 bg-white/95 backdrop-blur-xl pb-10">
            <div className="max-w-7xl mx-auto px-4 md:px-6 py-8">
              <div className="flex items-center gap-3 mb-6">
                <Search className="text-black/40" size={28} />
                <input
                  type="text"
                  value={query}
                  autoFocus
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search catalog"
                  className="w-full bg-transparent border-0 outline-none text-[28px] leading-tight tracking-tight font-semibold text-black placeholder:text-black/40"
                />
              </div>

              <p className="text-xs uppercase tracking-widest text-black/40 mb-3">Quick Links</p>
              <ul className="space-y-2">
                {categories
                  .filter((category) =>
                    query.trim()
                      ? category.name.toLowerCase().includes(query.toLowerCase())
                      : true,
                  )
                  .map((category) => (
                    <li key={category.slug}>
                      <Link
                        href={`/category/${category.slug}`}
                        className="text-sm text-black/70 hover:text-black transition-colors"
                      >
                        {category.name}
                      </Link>
                    </li>
                  ))}
              </ul>
            </div>
          </div>
        )}

        {active && !searchOpen && (
          <div className="fade-down w-full border-t border-black/8 bg-white/95 backdrop-blur-xl pb-10">
            <div className="max-w-7xl mx-auto px-4 md:px-6 py-8">
              <div className="flex items-start justify-start gap-10 flex-wrap">
                <div className="space-y-3 md:pl-2 max-w-sm">
                  <p className="text-xs uppercase tracking-widest text-black/40">Explore {active.name}</p>
                  <h3 className="text-[36px] leading-tight tracking-tight font-semibold text-black">
                    {active.name}
                  </h3>
                  <p className="max-w-[46ch] text-[15px] leading-relaxed text-black/55">
                    {CATEGORY_DESCRIPTIONS[active.slug] ||
                      "Discover products built with a focus on capability, refinement, and seamless daily use."}
                  </p>

                  {active.products.length > MAX_DROPDOWN_ITEMS && (
                    <Link
                      href={`/category/${active.slug}`}
                      className="inline-flex items-center mt-4 text-sm text-[#0071e3] hover:underline transition-all"
                    >
                      View all {active.name} <ChevronRight size={16} />
                    </Link>
                  )}
                </div>

                <div className="self-start">
                  <p className="text-xs uppercase tracking-widest text-black/40 mb-3">
                    Available models
                  </p>
                  <ul className="space-y-1">
                    {active.products.slice(0, MAX_DROPDOWN_ITEMS).map((product) => (
                      <li key={product.slug}>
                        <Link
                          href={`/product/${product.slug}`}
                          className="text-[15px] text-black/70 hover:text-black transition-colors"
                        >
                          {product.itemname}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}
      </nav>

      {(active || searchOpen) && (
        <div className="fixed inset-x-0 bottom-0 top-11 z-40 bg-black/5 backdrop-blur-sm pointer-events-none" />
      )}
    </>
  );
}

import Image from "next/image";
import Link from "next/link";

import { slugify } from "@/lib/product-shape";
import type { Product } from "@/lib/types";

export function ProductCard({ product }: { product: Product }) {
  return (
    <Link
      href={`/product/${slugify(product.itemname)}`}
      className="group overflow-hidden rounded-2xl border border-black/10 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071e3]"
    >
      <div className="relative aspect-16/10 w-full overflow-hidden bg-[#f5f5f7]">
        <Image
          src={product.image}
          alt={product.itemname}
          fill
          sizes="(max-width: 768px) 100vw, 33vw"
          unoptimized
          className="object-cover transition duration-500 group-hover:scale-105"
        />
      </div>
      <div className="p-5">
        <p className="text-xs font-medium uppercase tracking-widest text-[#6e6e73]">
          {product.category}
        </p>
        <h3 className="mt-2 text-[17px] font-medium tracking-tight text-[#1d1d1f]">
          {product.itemname}
        </h3>
        <ul className="mt-3 list-none p-0 m-0">
          {product.itemprops.slice(0, 3).map((prop) => (
            <li
              key={prop.label}
              className="flex justify-between gap-4 border-t border-black/10 py-2 text-[13px] text-[#6e6e73]"
            >
              <span>{prop.label}</span>
              <strong className="font-medium text-[#1d1d1f]">{prop.value}</strong>
            </li>
          ))}
        </ul>
      </div>
    </Link>
  );
}

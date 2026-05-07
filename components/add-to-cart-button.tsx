"use client";

import { useState } from "react";

import { addToLocalCart } from "@/lib/local-cart";

type Props = {
  slug: string;
  itemname: string;
  category: string;
  image: string;
};

export function AddToCartButton(props: Props) {
  const [added, setAdded] = useState(false);

  function onAdd() {
    addToLocalCart(props, 1);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1200);
  }

  return (
    <button
      type="button"
      onClick={onAdd}
      className="min-h-11 w-full rounded-full bg-[#0071e3] px-4 text-sm font-medium text-white transition-all duration-200 hover:brightness-110 hover:scale-[1.02] active:scale-[0.98] disabled:opacity-60"
    >
      {added ? "Added to Cart" : "Add to Cart"}
    </button>
  );
}

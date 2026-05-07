import { NextRequest, NextResponse } from "next/server";

import { listCategories, listProducts } from "@/lib/products";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const category = searchParams.get("category") || undefined;
  const q = searchParams.get("q") || undefined;

  const items = await listProducts({ category, q });
  const categories = await listCategories();

  return NextResponse.json({
    items: items.map(({ itemname, category: cat, image, itemprops }) => ({
      itemname,
      category: cat,
      image,
      itemprops,
    })),
    categories,
    total: items.length,
  });
}

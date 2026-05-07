import { NextResponse } from "next/server";

import { getProductBySlug } from "@/lib/products";

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug } = await context.params;
  const item = await getProductBySlug(slug);

  if (!item) {
    return NextResponse.json({ message: "Not found" }, { status: 404 });
  }

  return NextResponse.json({
    item: {
      itemname: item.itemname,
      category: item.category,
      image: item.image,
      itemprops: item.itemprops,
    },
  });
}

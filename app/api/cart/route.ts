import { and, eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";

import { getDb } from "@/db/client";
import { cartItems, products } from "@/db/schema";
import { getUserIdFromAuthHeader } from "@/lib/supabase-server";

export async function GET(request: NextRequest) {
  const userId = await getUserIdFromAuthHeader(request.headers.get("authorization"));
  if (!userId) {
    return NextResponse.json({ items: [], subtotal: 0, requiresAuth: true });
  }

  const rows = await getDb()
    .select({
      id: cartItems.id,
      quantity: cartItems.quantity,
      itemname: products.itemname,
      category: products.category,
      image: products.image,
    })
    .from(cartItems)
    .innerJoin(products, eq(cartItems.productId, products.id))
    .where(eq(cartItems.userId, userId));

  return NextResponse.json({ items: rows, subtotal: rows.length });
}

export async function POST(request: NextRequest) {
  const userId = await getUserIdFromAuthHeader(request.headers.get("authorization"));
  if (!userId) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const payload = (await request.json()) as { productId?: string; slug?: string; quantity?: number };

  let productId = payload.productId;
  if (!productId && payload.slug) {
    const [resolved] = await getDb()
      .select({ id: products.id })
      .from(products)
      .where(eq(products.slug, payload.slug));
    productId = resolved?.id;
  }

  if (!productId) {
    return NextResponse.json({ message: "productId or valid slug is required" }, { status: 400 });
  }

  const quantity = Math.max(1, payload.quantity || 1);

  const [existing] = await getDb()
    .select({ id: cartItems.id, quantity: cartItems.quantity })
    .from(cartItems)
    .where(and(eq(cartItems.userId, userId), eq(cartItems.productId, productId)));

  if (existing) {
    const [updated] = await getDb()
      .update(cartItems)
      .set({ quantity: existing.quantity + quantity, updatedAt: new Date() })
      .where(eq(cartItems.id, existing.id))
      .returning();
    return NextResponse.json({ item: updated });
  }

  const [created] = await getDb()
    .insert(cartItems)
    .values({ userId, productId, quantity })
    .returning();

  return NextResponse.json({ item: created }, { status: 201 });
}

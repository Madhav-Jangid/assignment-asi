"use client";

export type LocalCartItem = {
  slug: string;
  itemname: string;
  category: string;
  image: string;
  quantity: number;
};

const LOCAL_CART_KEY = "local_cart_items";
const CART_EVENT = "local-cart-updated";

export function readLocalCart(): LocalCartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(LOCAL_CART_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as LocalCartItem[];
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item) => item.slug && item.itemname && item.quantity > 0);
  } catch {
    return [];
  }
}

export function writeLocalCart(items: LocalCartItem[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(LOCAL_CART_KEY, JSON.stringify(items));
  window.dispatchEvent(new CustomEvent(CART_EVENT));
}

export function addToLocalCart(item: Omit<LocalCartItem, "quantity">, quantity = 1) {
  const items = readLocalCart();
  const existing = items.find((entry) => entry.slug === item.slug);
  if (existing) {
    existing.quantity += Math.max(1, quantity);
  } else {
    items.push({ ...item, quantity: Math.max(1, quantity) });
  }
  writeLocalCart(items);
}

export function clearLocalCart() {
  writeLocalCart([]);
}

export function subscribeLocalCart(listener: () => void) {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(CART_EVENT, listener);
  return () => window.removeEventListener(CART_EVENT, listener);
}

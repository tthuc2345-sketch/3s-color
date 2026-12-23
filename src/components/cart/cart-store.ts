"use client";
import { useSyncExternalStore } from "react";

export type CartItem = {
  key: string;
  productId: string;
  slug: string;
  name: string;
  image?: string;
  materialId?: string | null;
  materialName?: string | null;
  width?: number | null;
  height?: number | null;
  quantity: number;
  uploadId?: string | null;
  uploadName?: string | null;
  note?: string | null;
  unitPrice: number; // giá xem trước – server luôn tính lại
};

const KEY = "td_cart_v1";
const listeners = new Set<() => void>();
let cache: CartItem[] | null = null;
const EMPTY: CartItem[] = [];

function read(): CartItem[] {
  if (cache) return cache;
  try {
    cache = JSON.parse(localStorage.getItem(KEY) || "[]");
  } catch {
    cache = [];
  }
  return cache!;
}

function write(items: CartItem[]) {
  cache = items;
  try {
    localStorage.setItem(KEY, JSON.stringify(items));
  } catch {}
  listeners.forEach((l) => l());
}

if (typeof window !== "undefined") {
  window.addEventListener("storage", (e) => {
    if (e.key === KEY) {
      cache = null;
      listeners.forEach((l) => l());
    }
  });
}

export const cart = {
  get: read,
  add(item: Omit<CartItem, "key">) {
    const items = read();
    const sameKey = [item.productId, item.materialId, item.width, item.height, item.uploadId, item.note].join("|");
    const existing = items.find((i) => [i.productId, i.materialId, i.width, i.height, i.uploadId, i.note].join("|") === sameKey);
    if (existing) {
      write(items.map((i) => (i === existing ? { ...i, quantity: i.quantity + item.quantity, unitPrice: item.unitPrice } : i)));
    } else {
      write([...items, { ...item, key: crypto.randomUUID() }]);
    }
  },
  update(key: string, patch: Partial<CartItem>) {
    write(read().map((i) => (i.key === key ? { ...i, ...patch } : i)));
  },
  remove(key: string) {
    write(read().filter((i) => i.key !== key));
  },
  clear() {
    write([]);
  },
};

export function useCart() {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    read,
    () => EMPTY,
  );
}

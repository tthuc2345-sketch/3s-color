"use client";
import { useEffect, useState } from "react";
import type { CartItem } from "./cart-store";

export type Quote = {
  lines: { ok: boolean; error?: string; unitPrice: number; lineTotal: number; materialName: string | null }[];
  subtotal: number;
  discount: number;
  shippingFee: number;
  total: number;
  couponCode: string | null;
  couponError?: string;
};

export function toPayload(items: CartItem[]) {
  return items.map((i) => ({
    productId: i.productId,
    materialId: i.materialId ?? null,
    width: i.width ?? null,
    height: i.height ?? null,
    quantity: i.quantity,
    uploadId: i.uploadId ?? null,
    note: i.note ?? null,
  }));
}

/** Lấy giá chính xác từ server mỗi khi giỏ hàng hoặc mã giảm giá thay đổi. */
export function useQuote(items: CartItem[], coupon: string) {
  const [quote, setQuote] = useState<Quote | null>(null);
  const [loading, setLoading] = useState(false);
  const key = JSON.stringify([toPayload(items), coupon]);
  useEffect(() => {
    if (!items.length) {
      setQuote(null);
      return;
    }
    const ctrl = new AbortController();
    setLoading(true);
    fetch("/api/cart/quote", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items: toPayload(items), couponCode: coupon || null }),
      signal: ctrl.signal,
    })
      .then((r) => r.json())
      .then((d) => d.lines && setQuote(d))
      .catch(() => {})
      .finally(() => setLoading(false));
    return () => ctrl.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return { quote, loading };
}

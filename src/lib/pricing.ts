import type { PricingMode } from "@prisma/client";

export type PriceInput = {
  pricingMode: PricingMode;
  basePrice: number;
  width?: number | null; // cm
  height?: number | null; // cm
  quantity: number;
  material?: { pricePerM2: number; pricePerUnit: number; minPrice: number } | null;
  tiers: { minQty: number; discountPercent: number }[];
};

export type PriceResult = {
  areaM2: number;
  unitPrice: number; // đơn giá sau chiết khấu
  rawUnitPrice: number; // đơn giá gốc
  discountPercent: number;
  lineTotal: number;
};

export const LIMITS = { minSize: 1, maxSize: 5000, minQty: 1, maxQty: 1_000_000 };

export function tierDiscount(quantity: number, tiers: { minQty: number; discountPercent: number }[]) {
  let d = 0;
  for (const t of tiers) if (quantity >= t.minQty && t.discountPercent > d) d = t.discountPercent;
  return Math.min(Math.max(d, 0), 90);
}

/** Công thức tính giá dùng chung cho client (xem trước) và server (chốt giá). */
export function calculatePrice(input: PriceInput): PriceResult {
  const qty = Math.max(1, Math.floor(input.quantity));
  const w = input.width ?? 0;
  const h = input.height ?? 0;
  const areaM2 = w > 0 && h > 0 ? (w * h) / 10000 : 0;
  const m = input.material;

  let raw = input.basePrice;
  if (input.pricingMode === "UNIT") {
    raw = input.basePrice + (m?.pricePerUnit ?? 0);
  } else if (input.pricingMode === "AREA") {
    const byArea = Math.round(areaM2 * (m?.pricePerM2 ?? 0));
    raw = Math.max(byArea, m?.minPrice ?? 0, input.basePrice);
  }

  const discountPercent = input.pricingMode === "FIXED" ? 0 : tierDiscount(qty, input.tiers);
  const unitPrice = Math.round((raw * (100 - discountPercent)) / 100);
  return { areaM2, rawUnitPrice: raw, unitPrice, discountPercent, lineTotal: unitPrice * qty };
}

export function couponDiscount(
  subtotal: number,
  coupon: { type: "PERCENT" | "FIXED"; value: number; minOrder: number } | null,
) {
  if (!coupon || subtotal < coupon.minOrder) return 0;
  const d = coupon.type === "PERCENT" ? Math.round((subtotal * Math.min(coupon.value, 100)) / 100) : coupon.value;
  return Math.min(d, subtotal);
}

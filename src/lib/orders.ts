import "server-only";
import { z } from "zod";
import { prisma } from "./db";
import { calculatePrice, couponDiscount, LIMITS } from "./pricing";
import { getSettings } from "./settings";

export const cartItemSchema = z.object({
  productId: z.string().min(1).max(50),
  materialId: z.string().max(50).nullish(),
  width: z.number().int().min(LIMITS.minSize).max(LIMITS.maxSize).nullish(),
  height: z.number().int().min(LIMITS.minSize).max(LIMITS.maxSize).nullish(),
  quantity: z.number().int().min(LIMITS.minQty).max(LIMITS.maxQty),
  uploadId: z.string().max(50).nullish(),
  note: z.string().max(500).nullish(),
});
export type CartInput = z.infer<typeof cartItemSchema>;

export type QuotedLine = CartInput & {
  ok: boolean;
  error?: string;
  productName: string;
  materialName: string | null;
  unitPrice: number;
  lineTotal: number;
  isDigital: boolean;
};

/** Tính lại giá từng dòng giỏ hàng theo dữ liệu DB (không tin giá từ client). */
export async function quoteItems(items: CartInput[]): Promise<QuotedLine[]> {
  const ids = [...new Set(items.map((i) => i.productId))];
  const [products, tiers] = await Promise.all([
    prisma.product.findMany({ where: { id: { in: ids } }, include: { category: true, materials: { include: { material: true } } } }),
    prisma.quantityTier.findMany(),
  ]);
  return items.map((it) => {
    const p = products.find((x) => x.id === it.productId);
    const base = { ...it, productName: p?.name ?? "Sản phẩm không tồn tại", materialName: null, unitPrice: 0, lineTotal: 0, isDigital: false };
    if (!p || !p.isActive || !p.category.isActive) return { ...base, ok: false, error: "Sản phẩm đã ngừng kinh doanh" };
    const mats = p.materials.map((m) => m.material).filter((m) => m.isActive);
    let material = null;
    if (mats.length) {
      material = mats.find((m) => m.id === it.materialId) ?? null;
      if (!material) return { ...base, ok: false, error: "Vui lòng chọn lại chất liệu" };
    }
    if (p.pricingMode === "AREA" && (!it.width || !it.height)) return { ...base, ok: false, error: "Thiếu kích thước" };
    const price = calculatePrice({
      pricingMode: p.pricingMode,
      basePrice: p.basePrice,
      width: p.pricingMode === "AREA" ? it.width : null,
      height: p.pricingMode === "AREA" ? it.height : null,
      quantity: it.quantity,
      material,
      tiers,
    });
    return {
      ...base,
      width: p.pricingMode === "AREA" ? it.width : null,
      height: p.pricingMode === "AREA" ? it.height : null,
      ok: true,
      materialName: material?.name ?? null,
      unitPrice: price.unitPrice,
      lineTotal: price.lineTotal,
      isDigital: p.category.type === "TEMPLATE",
    };
  });
}

export async function findCoupon(code?: string | null) {
  if (!code) return null;
  const c = await prisma.coupon.findUnique({ where: { code: code.trim().toUpperCase() } });
  const now = new Date();
  if (!c || !c.isActive) return { error: "Mã giảm giá không tồn tại" } as const;
  if (c.startsAt && c.startsAt > now) return { error: "Mã giảm giá chưa có hiệu lực" } as const;
  if (c.endsAt && c.endsAt < now) return { error: "Mã giảm giá đã hết hạn" } as const;
  if (c.maxUses != null && c.usedCount >= c.maxUses) return { error: "Mã giảm giá đã hết lượt sử dụng" } as const;
  return { coupon: c } as const;
}

export async function computeTotals(lines: QuotedLine[], couponCode?: string | null) {
  const s = await getSettings();
  const valid = lines.filter((l) => l.ok);
  const subtotal = valid.reduce((sum, l) => sum + l.lineTotal, 0);
  let couponError: string | undefined;
  let discount = 0;
  let appliedCode: string | null = null;
  if (couponCode) {
    const r = await findCoupon(couponCode);
    if (r && "error" in r) couponError = r.error;
    else if (r) {
      if (subtotal < r.coupon.minOrder) couponError = `Đơn tối thiểu ${new Intl.NumberFormat("vi-VN").format(r.coupon.minOrder)}đ để dùng mã này`;
      else {
        discount = couponDiscount(subtotal, r.coupon);
        appliedCode = r.coupon.code;
      }
    }
  }
  const physical = valid.some((l) => !l.isDigital);
  const freeFrom = Number(s.freeShipFrom) || 0;
  const shippingFee = !physical || subtotal === 0 || (freeFrom > 0 && subtotal >= freeFrom) ? 0 : Number(s.shippingFee) || 0;
  return { subtotal, discount, shippingFee, total: Math.max(0, subtotal - discount) + shippingFee, couponCode: appliedCode, couponError };
}

import { z } from "zod";
import { findCoupon } from "@/lib/orders";
import { couponDiscount } from "@/lib/pricing";
import { fail, ok, readJson } from "@/lib/api";

const schema = z.object({ code: z.string().min(1).max(50), subtotal: z.number().int().min(0) });

export async function POST(req: Request) {
  const parsed = schema.safeParse(await readJson(req));
  if (!parsed.success) return fail("Dữ liệu không hợp lệ");
  const r = await findCoupon(parsed.data.code);
  if (!r || "error" in r) return fail(r?.error ?? "Mã không hợp lệ", 404);
  if (parsed.data.subtotal < r.coupon.minOrder) return fail("Chưa đạt giá trị đơn tối thiểu");
  return ok({ code: r.coupon.code, discount: couponDiscount(parsed.data.subtotal, r.coupon) });
}

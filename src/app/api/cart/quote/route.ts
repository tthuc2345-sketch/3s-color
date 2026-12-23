import { z } from "zod";
import { cartItemSchema, computeTotals, quoteItems } from "@/lib/orders";
import { fail, ok, readJson, zodMessage } from "@/lib/api";

const schema = z.object({ items: z.array(cartItemSchema).min(1).max(50), couponCode: z.string().max(50).nullish() });

/** POST /api/cart/quote – tính giá chính thức cho giỏ hàng (dùng cho trang giỏ hàng & thanh toán) */
export async function POST(req: Request) {
  const parsed = schema.safeParse(await readJson(req));
  if (!parsed.success) return fail(zodMessage(parsed.error));
  const lines = await quoteItems(parsed.data.items);
  const totals = await computeTotals(lines, parsed.data.couponCode);
  return ok({
    lines: lines.map((l) => ({ ok: l.ok, error: l.error, unitPrice: l.unitPrice, lineTotal: l.lineTotal, materialName: l.materialName })),
    ...totals,
  });
}

import { cartItemSchema, quoteItems } from "@/lib/orders";
import { fail, ok, readJson, zodMessage } from "@/lib/api";

/** POST /api/price – tính giá 1 sản phẩm theo kích thước/chất liệu/số lượng (bảng giá quản trị). */
export async function POST(req: Request) {
  const parsed = cartItemSchema.safeParse(await readJson(req));
  if (!parsed.success) return fail(zodMessage(parsed.error));
  const [line] = await quoteItems([parsed.data]);
  if (!line.ok) return fail(line.error ?? "Không tính được giá");
  return ok({ unitPrice: line.unitPrice, lineTotal: line.lineTotal, materialName: line.materialName });
}

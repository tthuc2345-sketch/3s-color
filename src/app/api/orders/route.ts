import { z } from "zod";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { cartItemSchema, computeTotals, quoteItems } from "@/lib/orders";
import { orderCode } from "@/lib/format";
import { fail, ok, rateLimit, readJson, zodMessage } from "@/lib/api";

const schema = z.object({
  customerName: z.string().trim().min(2, "Vui lòng nhập họ tên").max(100),
  phone: z.string().trim().regex(/^[0-9+ ]{9,15}$/, "Số điện thoại không hợp lệ"),
  email: z.string().trim().email("Email không hợp lệ").max(150),
  address: z.string().trim().min(5, "Vui lòng nhập địa chỉ").max(300),
  note: z.string().trim().max(1000).optional(),
  paymentMethod: z.enum(["COD", "BANK_TRANSFER"]),
  couponCode: z.string().max(50).nullish(),
  items: z.array(cartItemSchema).min(1, "Giỏ hàng trống").max(50),
});

/** GET /api/orders – danh sách đơn của người dùng hiện tại */
export async function GET() {
  const user = await getCurrentUser();
  if (!user) return fail("Chưa đăng nhập", 401);
  const orders = await prisma.order.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    select: { code: true, status: true, paymentStatus: true, paymentMethod: true, total: true, createdAt: true },
  });
  return ok({ orders });
}

/** POST /api/orders – tạo đơn hàng, giá luôn được tính lại ở server */
export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return fail("Vui lòng đăng nhập để đặt hàng", 401);
  if (!rateLimit(req, "order", 20, 60 * 60 * 1000)) return fail("Bạn đặt hàng quá nhanh, vui lòng thử lại sau", 429);
  const parsed = schema.safeParse(await readJson(req));
  if (!parsed.success) return fail(zodMessage(parsed.error));
  const d = parsed.data;

  const lines = await quoteItems(d.items);
  const bad = lines.find((l) => !l.ok);
  if (bad) return fail(`${bad.productName}: ${bad.error}`);

  // file đính kèm phải là file khách tải lên, của chính user hoặc chưa gán chủ
  const uploadIds = [...new Set(lines.map((l) => l.uploadId).filter(Boolean) as string[])];
  if (uploadIds.length) {
    const files = await prisma.fileAsset.findMany({ where: { id: { in: uploadIds }, kind: "CUSTOMER_UPLOAD", OR: [{ uploadedById: user.id }, { uploadedById: null }] } });
    if (files.length !== uploadIds.length) return fail("File đính kèm không hợp lệ, vui lòng tải lại");
  }

  const totals = await computeTotals(lines, d.couponCode);
  if (d.couponCode && totals.couponError) return fail(totals.couponError);

  try {
    const order = await prisma.$transaction(async (tx) => {
      if (totals.couponCode) {
        const c = await tx.coupon.findUniqueOrThrow({ where: { code: totals.couponCode } });
        const updated = await tx.coupon.updateMany({
          where: { id: c.id, ...(c.maxUses != null ? { usedCount: { lt: c.maxUses } } : {}) },
          data: { usedCount: { increment: 1 } },
        });
        if (updated.count === 0) throw new Error("COUPON_EXHAUSTED");
      }
      if (uploadIds.length) await tx.fileAsset.updateMany({ where: { id: { in: uploadIds }, uploadedById: null }, data: { uploadedById: user.id } });
      return tx.order.create({
        data: {
          code: orderCode(),
          userId: user.id,
          paymentMethod: d.paymentMethod,
          subtotal: totals.subtotal,
          discount: totals.discount,
          shippingFee: totals.shippingFee,
          total: totals.total,
          couponCode: totals.couponCode,
          customerName: d.customerName,
          phone: d.phone,
          email: d.email,
          address: d.address,
          note: d.note || null,
          items: {
            create: lines.map((l) => ({
              productId: l.productId,
              productName: l.productName,
              materialName: l.materialName,
              width: l.width ?? null,
              height: l.height ?? null,
              quantity: l.quantity,
              unitPrice: l.unitPrice,
              lineTotal: l.lineTotal,
              note: l.note ?? null,
              uploadId: l.uploadId ?? null,
            })),
          },
          logs: { create: { status: "PENDING", note: "Khách đặt hàng" } },
        },
      });
    });
    // lưu thông tin giao hàng cho lần sau
    if (!user.phone || !user.address) await prisma.user.update({ where: { id: user.id }, data: { phone: user.phone ?? d.phone, address: user.address ?? d.address } });
    return ok({ code: order.code, total: order.total }, 201);
  } catch (e) {
    if (e instanceof Error && e.message === "COUPON_EXHAUSTED") return fail("Mã giảm giá đã hết lượt sử dụng");
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") return fail("Vui lòng thử lại", 409);
    throw e;
  }
}

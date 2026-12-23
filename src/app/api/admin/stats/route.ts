import { prisma } from "@/lib/db";
import { apiUserWith } from "@/lib/auth";
import { fail, ok } from "@/lib/api";

/** GET /api/admin/stats – số liệu tổng quan (quyền: finance) */
export async function GET() {
  if (!(await apiUserWith("finance"))) return fail("Không có quyền", 403);
  // doanh thu = tổng tiền thực thu (đặt cọc + thanh toán – hoàn tiền)
  const [revenue, orders, customers, products] = await Promise.all([
    prisma.orderPayment.aggregate({ _sum: { amount: true } }),
    prisma.order.groupBy({ by: ["status"], _count: true }),
    prisma.user.count({ where: { role: "CUSTOMER" } }),
    prisma.product.count({ where: { isActive: true } }),
  ]);
  return ok({ revenue: revenue._sum.amount ?? 0, ordersByStatus: orders, customers, products });
}

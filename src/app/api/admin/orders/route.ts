import type { NextRequest } from "next/server";
import type { OrderStatus } from "@prisma/client";
import { prisma } from "@/lib/db";
import { apiUserWith } from "@/lib/auth";
import { fail, ok } from "@/lib/api";

const STATUSES = ["PENDING", "CONFIRMED", "DESIGNING", "PROOFING", "PRINTING", "FINISHING", "SHIPPING", "COMPLETED", "CANCELLED"];

/** GET /api/admin/orders?status=&page= – danh sách đơn hàng (quyền: orders) */
export async function GET(req: NextRequest) {
  if (!(await apiUserWith("orders"))) return fail("Không có quyền", 403);
  const status = req.nextUrl.searchParams.get("status");
  const page = Math.max(1, Number(req.nextUrl.searchParams.get("page")) || 1);
  const where = status && STATUSES.includes(status) ? { status: status as OrderStatus } : {};
  const [orders, total] = await Promise.all([
    prisma.order.findMany({ where, orderBy: { createdAt: "desc" }, skip: (page - 1) * 50, take: 50, include: { items: true } }),
    prisma.order.count({ where }),
  ]);
  return ok({ orders, total, page });
}

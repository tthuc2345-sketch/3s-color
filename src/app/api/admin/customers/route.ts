import type { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { apiUserWith } from "@/lib/auth";
import { fail, ok } from "@/lib/api";

/** GET /api/admin/customers?q= – danh sách khách hàng (quyền: customers). Không trả về mật khẩu. */
export async function GET(req: NextRequest) {
  if (!(await apiUserWith("customers"))) return fail("Không có quyền", 403);
  const q = req.nextUrl.searchParams.get("q") ?? "";
  const customers = await prisma.user.findMany({
    where: { role: "CUSTOMER", ...(q ? { OR: [{ name: { contains: q, mode: "insensitive" } }, { email: { contains: q, mode: "insensitive" } }] } : {}) },
    select: { id: true, name: true, email: true, phone: true, address: true, isActive: true, createdAt: true, _count: { select: { orders: true } } },
    orderBy: { createdAt: "desc" },
    take: 200,
  });
  return ok({ customers });
}

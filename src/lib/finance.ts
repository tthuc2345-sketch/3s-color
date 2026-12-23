import "server-only";
import type { Prisma } from "@prisma/client";
import { prisma } from "./db";

/**
 * Đơn đang phát sinh công nợ: đã xác nhận (không còn chờ báo giá), chưa hủy,
 * khách chưa trả đủ.
 */
export const DEBT_WHERE: Prisma.OrderWhereInput = {
  status: { notIn: ["PENDING", "CANCELLED"] },
  paymentStatus: { in: ["UNPAID", "PARTIAL"] },
};

/** Tổng công nợ và danh sách đơn nợ (kèm số còn lại) */
export async function debtOrders() {
  const orders = await prisma.order.findMany({
    where: DEBT_WHERE,
    orderBy: { createdAt: "asc" },
    select: { id: true, code: true, userId: true, customerName: true, phone: true, email: true, total: true, paidAmount: true, status: true, createdAt: true, dueDate: true },
  });
  return orders.map((o) => ({ ...o, debt: Math.max(0, o.total - o.paidAmount) })).filter((o) => o.debt > 0);
}

/** Tiền thực thu (cọc + thanh toán − hoàn tiền) trong khoảng thời gian */
export async function cashIn(from: Date, to?: Date) {
  const r = await prisma.orderPayment.aggregate({ where: { createdAt: { gte: from, ...(to ? { lt: to } : {}) } }, _sum: { amount: true } });
  return r._sum.amount ?? 0;
}

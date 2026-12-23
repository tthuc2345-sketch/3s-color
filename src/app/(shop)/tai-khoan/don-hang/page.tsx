import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { dateVN, ORDER_STATUS, PAYMENT_STATUS, vnd } from "@/lib/format";

export const metadata: Metadata = { title: "Đơn hàng của tôi", robots: { index: false } };

export default async function MyOrders() {
  const user = await requireUser("/tai-khoan/don-hang");
  const orders = await prisma.order.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, include: { _count: { select: { items: true } } } });
  return (
    <div>
      <h1 className="mb-5 text-2xl font-extrabold text-navy-900">Đơn hàng của tôi</h1>
      {!orders.length ? (
        <div className="card p-10 text-center text-slate-500">
          Bạn chưa có đơn hàng nào. <Link href="/dich-vu-in-an" className="font-semibold text-navy-700 underline">Bắt đầu mua sắm</Link>
        </div>
      ) : (
        <div className="card overflow-x-auto">
          <table className="table-x min-w-[640px]">
            <thead>
              <tr><th>Mã đơn</th><th>Ngày đặt</th><th>Sản phẩm</th><th>Tổng tiền</th><th>Thanh toán</th><th>Trạng thái</th></tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id} className="hover:bg-slate-50">
                  <td><Link href={`/tai-khoan/don-hang/${o.code}`} className="font-semibold text-navy-700 hover:underline">{o.code}</Link></td>
                  <td>{dateVN(o.createdAt)}</td>
                  <td>{o._count.items}</td>
                  <td className="font-semibold">{vnd(o.total)}</td>
                  <td>{PAYMENT_STATUS[o.paymentStatus]}</td>
                  <td><span className={`badge ${ORDER_STATUS[o.status].cls}`}>{ORDER_STATUS[o.status].label}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

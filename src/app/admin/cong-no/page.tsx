import Link from "next/link";
import { BellRing, HandCoins, ReceiptText, Users } from "lucide-react";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { debtOrders } from "@/lib/finance";
import { dateVN, dayVN, ORDER_STATUS, vnd } from "@/lib/format";

export const metadata = { title: "Công nợ khách hàng" };

const DAY = 86400000;

export default async function Debts() {
  await requirePermission("finance");
  const [orders, recent] = await Promise.all([
    debtOrders(),
    prisma.orderPayment.findMany({ orderBy: { createdAt: "desc" }, take: 10, include: { order: { select: { id: true, code: true, customerName: true } }, createdBy: { select: { name: true } } } }),
  ]);
  const now = Date.now();
  const total = orders.reduce((s, o) => s + o.debt, 0);
  // nợ quá hạn: đã giao/hoàn thành mà chưa trả đủ, hoặc đã quá hạn giao
  const overdue = orders.filter((o) => o.status === "COMPLETED" || o.status === "SHIPPING" || (o.dueDate && o.dueDate.getTime() < now));
  const overdueSum = overdue.reduce((s, o) => s + o.debt, 0);

  // gom theo khách
  const byCustomer = new Map<string, { name: string; phone: string; email: string; orders: typeof orders; debt: number; total: number; oldest: Date }>();
  for (const o of orders) {
    const c = byCustomer.get(o.userId) ?? { name: o.customerName, phone: o.phone, email: o.email, orders: [], debt: 0, total: 0, oldest: o.createdAt };
    c.orders.push(o);
    c.debt += o.debt;
    c.total += o.total;
    if (o.createdAt < c.oldest) c.oldest = o.createdAt;
    byCustomer.set(o.userId, c);
  }
  const customers = [...byCustomer.entries()].sort((a, b) => b[1].debt - a[1].debt);

  const cards = [
    { l: "Tổng công nợ", v: vnd(total), icon: HandCoins, cls: "bg-rose-600" },
    { l: "Khách đang nợ", v: customers.length, icon: Users, cls: "bg-orange-500" },
    { l: "Đơn chưa thu đủ", v: orders.length, icon: ReceiptText, cls: "bg-navy-900" },
    { l: "Nợ cần đòi ngay", v: vnd(overdueSum), icon: BellRing, cls: "bg-amber-500", hint: `${overdue.length} đơn đã giao hoặc quá hạn` },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-navy-900">Công nợ khách hàng</h1>
        <p className="text-sm text-slate-500">Các đơn đã xác nhận nhưng khách chưa thanh toán đủ. Ghi nhận thu tiền trong trang chi tiết đơn.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((c) => (
          <div key={c.l} className="card flex items-center gap-4 p-5">
            <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-white ${c.cls}`}><c.icon size={22} strokeWidth={1.75} /></span>
            <span className="min-w-0">
              <span className="block truncate text-xl font-extrabold text-navy-900">{c.v}</span>
              <span className="block text-sm text-slate-500">{c.l}</span>
              {c.hint && <span className="block text-xs text-amber-700">{c.hint}</span>}
            </span>
          </div>
        ))}
      </div>

      <div className="card overflow-x-auto">
        <table className="table-x min-w-[860px]">
          <thead><tr><th>Khách hàng</th><th>Đơn còn nợ</th><th className="text-right">Giá trị đơn</th><th className="text-right">Còn nợ</th><th>Nợ lâu nhất</th></tr></thead>
          <tbody>
            {customers.map(([uid, c]) => {
              const age = Math.floor((now - c.oldest.getTime()) / DAY);
              return (
                <tr key={uid} className="align-top">
                  <td>
                    <p className="font-semibold">{c.name}</p>
                    <p className="text-xs text-slate-400"><a href={`tel:${c.phone}`} className="hover:underline">{c.phone}</a> · {c.email}</p>
                  </td>
                  <td>
                    <ul className="space-y-1 text-sm">
                      {c.orders.map((o) => (
                        <li key={o.id} className="flex flex-wrap items-center gap-2">
                          <Link href={`/admin/don-hang/${o.id}`} className="font-semibold text-navy-700 hover:underline">{o.code}</Link>
                          <span className={`badge ${ORDER_STATUS[o.status].cls}`}>{ORDER_STATUS[o.status].label}</span>
                          <span className="text-xs text-rose-600">nợ {vnd(o.debt)}</span>
                        </li>
                      ))}
                    </ul>
                  </td>
                  <td className="text-right">{vnd(c.total)}</td>
                  <td className="text-right text-base font-bold text-rose-600">{vnd(c.debt)}</td>
                  <td>
                    <span className={`badge ${age > 30 ? "bg-rose-100 text-rose-700" : age > 7 ? "bg-amber-100 text-amber-800" : "bg-slate-100 text-slate-600"}`}>{age} ngày</span>
                    <p className="mt-1 text-xs text-slate-400">từ {dayVN(c.oldest)}</p>
                  </td>
                </tr>
              );
            })}
            {!customers.length && <tr><td colSpan={5} className="py-10 text-center text-slate-500">Không có công nợ 🎉</td></tr>}
          </tbody>
        </table>
      </div>

      <div className="card p-5">
        <p className="mb-3 font-bold text-navy-900">Thu tiền gần đây</p>
        <ul className="divide-y divide-slate-100 text-sm">
          {recent.map((p) => (
            <li key={p.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
              <span>
                <Link href={`/admin/don-hang/${p.order.id}`} className="font-semibold text-navy-700 hover:underline">{p.order.code}</Link>
                <span className="text-slate-600"> · {p.order.customerName} · {p.note}</span>
              </span>
              <span className="flex items-center gap-3">
                <span className="text-xs text-slate-400">{dateVN(p.createdAt)}{p.createdBy ? ` · ${p.createdBy.name}` : ""}</span>
                <b className={p.amount < 0 ? "text-rose-600" : "text-emerald-700"}>{p.amount < 0 ? "−" : "+"}{vnd(Math.abs(p.amount))}</b>
              </span>
            </li>
          ))}
          {!recent.length && <li className="py-4 text-center text-slate-500">Chưa có khoản thu nào.</li>}
        </ul>
      </div>
    </div>
  );
}

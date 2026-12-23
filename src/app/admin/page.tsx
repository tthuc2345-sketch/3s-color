import Link from "next/link";
import {
  ArrowDownRight, ArrowUpRight, Banknote, CalendarClock, CalendarX, ChevronRight, ClipboardList, HandCoins, Hourglass, Mail, MessageSquareQuote, PackageMinus, Printer, Stamp, UserCheck, UserX,
} from "lucide-react";
import type { OrderStatus } from "@prisma/client";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { can } from "@/lib/permissions";
import { cashIn, debtOrders } from "@/lib/finance";
import { dateVN, dayVN, IN_PRODUCTION, monthStartVN, OPEN_STATUSES, ORDER_STATUS, remaining, startOfTodayVN, vnd } from "@/lib/format";

export const metadata = { title: "Tổng quan" };

const monthLabel = (d: Date) => `T${new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Ho_Chi_Minh", month: "numeric" }).format(d)}`;

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ denied?: string }> }) {
  const user = await requirePermission("dashboard");
  const sp = await searchParams;
  const money = can(user.role, "finance");
  const seeOrders = can(user.role, "orders");
  const seeRequests = can(user.role, "requests");
  const seeStock = can(user.role, "inventory");
  const seeAccounting = can(user.role, "accounting");

  const today = startOfTodayVN();
  const tomorrow = new Date(today.getTime() + 86400000);
  const thisMonth = monthStartVN(0);
  const lastMonth = monthStartVN(-1);
  const lastMonthSamePoint = new Date(lastMonth.getTime() + (Date.now() - thisMonth.getTime()));
  const open = { status: { in: OPEN_STATUSES } };

  const [
    byStatus, ordersThisMonth, pending, inProduction, dueToday, overdue, proofing, unassigned, mine,
    newRequests, unreadContacts, recent, topItems, debts, revThis, revLastSame, months, supplies, expenseThis,
  ] = await Promise.all([
    prisma.order.groupBy({ by: ["status"], _count: true }),
    prisma.order.count({ where: { createdAt: { gte: thisMonth } } }),
    prisma.order.count({ where: { status: "PENDING" } }),
    prisma.order.count({ where: { status: { in: IN_PRODUCTION } } }),
    prisma.order.count({ where: { ...open, dueDate: { gte: today, lt: tomorrow } } }),
    prisma.order.count({ where: { ...open, dueDate: { lt: today } } }),
    prisma.order.count({ where: { status: "PROOFING" } }),
    prisma.order.count({ where: { ...open, assigneeId: null } }),
    prisma.order.count({ where: { ...open, assigneeId: user.id } }),
    seeRequests ? prisma.designRequest.count({ where: { status: "NEW" } }) : 0,
    seeRequests ? prisma.contactMessage.count({ where: { isRead: false } }) : 0,
    seeOrders ? prisma.order.findMany({ orderBy: { createdAt: "desc" }, take: 6, include: { items: { select: { productName: true }, take: 1 } } }) : [],
    money
      ? prisma.orderItem.groupBy({
          by: ["productName"],
          where: { order: { status: { not: "CANCELLED" }, createdAt: { gte: new Date(Date.now() - 30 * 86400000) } } },
          _sum: { lineTotal: true, quantity: true },
          orderBy: { _sum: { lineTotal: "desc" } },
          take: 5,
        })
      : [],
    money ? debtOrders() : [],
    money ? cashIn(thisMonth) : 0,
    money ? cashIn(lastMonth, lastMonthSamePoint) : 0,
    money ? Promise.all([-5, -4, -3, -2, -1, 0].map(async (k) => ({ m: monthStartVN(k), v: await cashIn(monthStartVN(k), monthStartVN(k + 1)) }))) : [],
    seeStock ? prisma.supply.findMany({ where: { isActive: true }, select: { quantity: true, minQuantity: true } }) : [],
    seeAccounting ? prisma.cashEntry.groupBy({ by: ["type"], where: { date: { gte: thisMonth } }, _sum: { amount: true } }) : [],
  ]);
  const lowStock = supplies.filter((s) => s.quantity <= s.minQuantity).length;
  const sumType = (t: "INCOME" | "EXPENSE") => expenseThis.find((e) => e.type === t)?._sum.amount ?? 0;
  const profitThis = revThis + sumType("INCOME") - sumType("EXPENSE");

  const debtTotal = debts.reduce((s, o) => s + o.debt, 0);
  const debtCustomers = new Set(debts.map((o) => o.userId)).size;
  const growth = revLastSame > 0 ? Math.round(((revThis - revLastSame) / revLastSame) * 100) : null;
  const countOf = (s: OrderStatus) => byStatus.find((b) => b.status === s)?._count ?? 0;
  const openTotal = Math.max(1, OPEN_STATUSES.reduce((n, s) => n + countOf(s), 0));
  const maxMonth = Math.max(1, ...months.map((x) => x.v));

  const hour = Number(new Intl.DateTimeFormat("en-US", { hour: "numeric", hour12: false, timeZone: "Asia/Ho_Chi_Minh" }).format(new Date()));
  const greet = hour < 11 ? "Chào buổi sáng" : hour < 14 ? "Chào buổi trưa" : hour < 18 ? "Chào buổi chiều" : "Chào buổi tối";

  const kpis = [
    money && {
      l: "Doanh thu tháng này", v: vnd(revThis), icon: Banknote, cls: "bg-navy-900", href: "/admin/cong-no",
      sub: growth === null ? "Thực thu: cọc + thanh toán" : `${growth >= 0 ? "↑" : "↓"} ${Math.abs(growth)}% so với cùng kỳ tháng trước`,
      subCls: growth === null ? "text-slate-500" : growth >= 0 ? "text-emerald-600" : "text-rose-600",
    },
    seeOrders && { l: "Đơn hàng tháng này", v: ordersThisMonth, icon: ClipboardList, cls: "bg-sky-600", href: "/admin/don-hang", sub: `${pending} đơn mới chờ xác nhận`, subCls: pending ? "text-amber-600" : "text-slate-500" },
    seeOrders && { l: "Đang sản xuất", v: inProduction, icon: Printer, cls: "bg-violet-600", href: "/admin/don-hang?due=today", sub: `${dueToday} đơn cần giao hôm nay`, subCls: dueToday ? "text-amber-600" : "text-slate-500" },
    money
      ? { l: "Công nợ khách hàng", v: vnd(debtTotal), icon: HandCoins, cls: "bg-rose-600", href: "/admin/cong-no", sub: `${debtCustomers} khách chưa thanh toán đủ`, subCls: debtCustomers ? "text-rose-600" : "text-slate-500" }
      : seeOrders && { l: "Đơn quá hạn giao", v: overdue, icon: CalendarX, cls: "bg-rose-600", href: "/admin/don-hang?due=overdue", sub: "Cần ưu tiên xử lý", subCls: "text-slate-500" },
  ].filter(Boolean) as { l: string; v: string | number; icon: typeof Banknote; cls: string; href: string; sub: string; subCls: string }[];

  const todo = [
    seeOrders && { n: overdue, t: "đơn đã quá hạn giao", href: "/admin/don-hang?due=overdue", icon: CalendarX, cls: "text-rose-600 bg-rose-50" },
    seeOrders && { n: dueToday, t: "đơn phải giao hôm nay", href: "/admin/don-hang?due=today", icon: CalendarClock, cls: "text-amber-700 bg-amber-50" },
    seeOrders && { n: pending, t: "đơn chờ báo giá / xác nhận", href: "/admin/don-hang?status=PENDING", icon: Hourglass, cls: "text-amber-700 bg-amber-50" },
    seeOrders && { n: proofing, t: "đơn chờ khách duyệt mẫu", href: "/admin/don-hang?status=PROOFING", icon: Stamp, cls: "text-fuchsia-700 bg-fuchsia-50" },
    seeOrders && { n: unassigned, t: "đơn chưa phân công người phụ trách", href: "/admin/don-hang?staff=none", icon: UserX, cls: "text-slate-700 bg-slate-100" },
    seeOrders && { n: mine, t: "đơn bạn đang phụ trách", href: "/admin/don-hang?staff=me", icon: UserCheck, cls: "text-navy-700 bg-navy-50" },
    seeRequests && { n: newRequests, t: "yêu cầu báo giá / thiết kế mới", href: "/admin/yeu-cau", icon: MessageSquareQuote, cls: "text-indigo-700 bg-indigo-50" },
    seeRequests && { n: unreadContacts, t: "tin nhắn liên hệ chưa đọc", href: "/admin/yeu-cau", icon: Mail, cls: "text-sky-700 bg-sky-50" },
    seeStock && { n: lowStock, t: "vật tư sắp hết / đã hết cần nhập thêm", href: "/admin/kho?low=1", icon: PackageMinus, cls: "text-rose-600 bg-rose-50" },
  ].filter((x): x is { n: number; t: string; href: string; icon: typeof Banknote; cls: string } => !!x && x.n > 0);

  return (
    <div className="space-y-6">
      {sp.denied && <p className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">Bạn không có quyền truy cập chức năng đó.</p>}
      <div>
        <h1 className="text-2xl font-extrabold text-navy-900 sm:text-3xl">{greet}, {user.name} 👋</h1>
        <p className="mt-1 text-slate-500">Tình hình kinh doanh và sản xuất của 3S COLOR hôm nay, {dayVN(new Date())}.</p>
      </div>

      {kpis.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {kpis.map((s) => (
            <Link key={s.l} href={s.href} className="card flex gap-4 p-5 transition hover:-translate-y-0.5 hover:shadow-md">
              <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-white shadow-sm ${s.cls}`}><s.icon size={22} strokeWidth={1.75} /></span>
              <span className="min-w-0">
                <span className="block text-sm text-slate-500">{s.l}</span>
                <span className="block truncate text-2xl font-extrabold text-navy-900">{s.v}</span>
                <span className={`block text-xs font-medium ${s.subCls}`}>{s.sub}</span>
              </span>
            </Link>
          ))}
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        {money ? (
          <div className="card p-5">
            <div className="mb-4 flex items-center justify-between">
              <p className="font-bold text-navy-900">Doanh thu 6 tháng gần nhất</p>
              {growth !== null && (
                <span className={`flex items-center gap-1 text-sm font-semibold ${growth >= 0 ? "text-emerald-600" : "text-rose-600"}`}>
                  {growth >= 0 ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />} {Math.abs(growth)}%
                </span>
              )}
            </div>
            <div className="flex h-60 items-end gap-3 sm:gap-5">
              {months.map(({ m, v }, i) => (
                <div key={m.toISOString()} className="group flex h-full flex-1 flex-col items-center justify-end gap-2" title={`${monthLabel(m)}: ${vnd(v)}`}>
                  <span className="text-[11px] font-semibold text-slate-500 opacity-0 transition group-hover:opacity-100">{(v / 1e6).toLocaleString("vi-VN", { maximumFractionDigits: 1 })}tr</span>
                  <div className="flex w-full flex-1 items-end">
                    <div className={`w-full rounded-t-lg transition ${i === months.length - 1 ? "bg-accent" : "bg-navy-800 group-hover:bg-navy-600"}`} style={{ height: `${Math.max(2, (v / maxMonth) * 100)}%` }} />
                  </div>
                  <span className="text-xs font-medium text-slate-500">{monthLabel(m)}</span>
                </div>
              ))}
            </div>
            <p className="mt-3 text-xs text-slate-400">Tính theo tiền thực thu (đặt cọc + thanh toán − hoàn tiền).</p>
            {seeAccounting && (
              <Link href="/admin/thu-chi" className="mt-3 grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-3 text-center text-sm transition hover:bg-slate-100">
                <span><span className="block text-xs text-slate-500">Thu tháng này</span><b className="text-emerald-700">{vnd(revThis + sumType("INCOME"))}</b></span>
                <span><span className="block text-xs text-slate-500">Chi tháng này</span><b className="text-rose-600">{vnd(sumType("EXPENSE"))}</b></span>
                <span><span className="block text-xs text-slate-500">Lợi nhuận</span><b className={profitThis >= 0 ? "text-navy-900" : "text-rose-600"}>{vnd(profitThis)}</b></span>
              </Link>
            )}
          </div>
        ) : null}

        {seeOrders && (
          <div className={`card p-5 ${money ? "" : "xl:col-span-2"}`}>
            <p className="mb-4 font-bold text-navy-900">Tiến độ đơn hàng đang mở</p>
            <ul className="space-y-3">
              {OPEN_STATUSES.map((s) => {
                const n = countOf(s);
                return (
                  <li key={s}>
                    <Link href={`/admin/don-hang?status=${s}`} className="group block">
                      <div className="mb-1 flex justify-between text-sm">
                        <span className="text-slate-700 group-hover:text-navy-900 group-hover:underline">{ORDER_STATUS[s].label}</span>
                        <b className="text-navy-900">{n}</b>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                        <div className={`h-full rounded-full ${ORDER_STATUS[s].bar}`} style={{ width: `${(n / openTotal) * 100}%` }} />
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
            <p className="mt-4 flex justify-between border-t border-slate-100 pt-3 text-sm text-slate-500">
              <span>Đã hoàn thành</span><b className="text-emerald-600">{countOf("COMPLETED")}</b>
            </p>
          </div>
        )}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_1.4fr]">
        <div className="card p-5">
          <p className="mb-3 font-bold text-navy-900">Việc cần xử lý</p>
          {todo.length ? (
            <ul className="space-y-2">
              {todo.map((t) => (
                <li key={t.t}>
                  <Link href={t.href} className="flex items-center gap-3 rounded-xl p-2 transition hover:bg-slate-50">
                    <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg ${t.cls}`}><t.icon size={17} /></span>
                    <span className="flex-1 text-sm"><b className="text-navy-900">{t.n}</b> {t.t}</span>
                    <ChevronRight size={16} className="text-slate-400" />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800">Không có việc tồn đọng. Tuyệt vời! 🎉</p>
          )}
        </div>

        {seeOrders && (
          <div className="card overflow-x-auto">
            <div className="flex items-center justify-between p-5 pb-2">
              <p className="font-bold text-navy-900">Đơn hàng mới nhất</p>
              <Link href="/admin/don-hang" className="text-sm text-navy-700 hover:underline">Xem tất cả</Link>
            </div>
            <table className="table-x min-w-[600px]">
              <thead><tr><th>Mã</th><th>Khách · Sản phẩm</th><th>Hạn giao</th>{money && <th className="text-right">Còn nợ</th>}<th>Tiến độ</th></tr></thead>
              <tbody>
                {recent.map((o) => {
                  const d = o.status === "PENDING" ? 0 : remaining(o);
                  return (
                    <tr key={o.id}>
                      <td><Link href={`/admin/don-hang/${o.id}`} className="font-semibold text-navy-700 hover:underline">{o.code}</Link><p className="text-xs text-slate-400">{dateVN(o.createdAt)}</p></td>
                      <td>{o.customerName}<p className="max-w-[220px] truncate text-xs text-slate-500">{o.items[0]?.productName}</p></td>
                      <td className="text-sm">{o.dueDate ? dayVN(o.dueDate) : <span className="text-xs text-slate-400">—</span>}</td>
                      {money && <td className={`text-right text-sm font-semibold ${d > 0 ? "text-rose-600" : "text-slate-400"}`}>{d > 0 ? vnd(d) : "—"}</td>}
                      <td><span className={`badge ${ORDER_STATUS[o.status].cls}`}>{ORDER_STATUS[o.status].label}</span></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {money && topItems.length > 0 && (
        <div className="card p-5">
          <p className="mb-3 font-bold text-navy-900">Sản phẩm mang lại doanh số cao nhất (30 ngày)</p>
          <ol className="grid gap-2 text-sm sm:grid-cols-2 xl:grid-cols-5">
            {topItems.map((t, i) => (
              <li key={t.productName} className="rounded-xl bg-slate-50 p-3">
                <span className="text-xs font-bold text-slate-400">#{i + 1}</span>
                <p className="line-clamp-2 font-medium text-slate-800">{t.productName}</p>
                <p className="mt-1 font-bold text-navy-900">{vnd(t._sum.lineTotal ?? 0)}</p>
                <p className="text-xs text-slate-500">{(t._sum.quantity ?? 0).toLocaleString("vi-VN")} sản phẩm</p>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}

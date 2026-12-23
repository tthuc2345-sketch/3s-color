import Link from "next/link";
import { ArrowDownCircle, ArrowUpCircle, PackageOpen, TrendingUp } from "lucide-react";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { dayVN, monthKeyVN, monthStartVN, vnd } from "@/lib/format";
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from "@/lib/inventory";
import { SubmitButton } from "@/components/admin/ui";
import { deleteCashEntry, saveCashEntry } from "../actions-kho";

export const metadata = { title: "Thu chi & lợi nhuận" };

type SP = { m?: string; type?: string };

const monthName = (key: string) => {
  const [y, m] = key.split("-");
  return `Tháng ${Number(m)}/${y}`;
};

/** Tổng thu (đơn hàng + thu khác), chi, giá vốn vật tư xuất dùng trong [from, to) */
async function summary(from: Date, to: Date) {
  const range = { gte: from, lt: to };
  const [orderIn, entries, used] = await Promise.all([
    prisma.orderPayment.aggregate({ where: { createdAt: range }, _sum: { amount: true } }),
    prisma.cashEntry.groupBy({ by: ["type", "category"], where: { date: range }, _sum: { amount: true } }),
    prisma.stockMovement.findMany({ where: { type: "OUT", createdAt: range }, select: { quantity: true, unitCost: true } }),
  ]);
  const otherIn = entries.filter((e) => e.type === "INCOME").reduce((n, e) => n + (e._sum.amount ?? 0), 0);
  const expenses = entries.filter((e) => e.type === "EXPENSE").map((e) => ({ category: e.category, amount: e._sum.amount ?? 0 })).sort((a, b) => b.amount - a.amount);
  const totalOut = expenses.reduce((n, e) => n + e.amount, 0);
  const orders = orderIn._sum.amount ?? 0;
  return {
    orders,
    otherIn,
    totalIn: orders + otherIn,
    totalOut,
    profit: orders + otherIn - totalOut,
    expenses,
    materialUsed: Math.round(used.reduce((n, u) => n + u.quantity * u.unitCost, 0)),
  };
}

export default async function CashBook({ searchParams }: { searchParams: Promise<SP> }) {
  await requirePermission("accounting");
  const sp = await searchParams;
  const nowKey = monthKeyVN();
  const key = sp.m && /^\d{4}-\d{2}$/.test(sp.m) && sp.m <= nowKey ? sp.m : nowKey;
  const from = monthStartVN(0, key);
  const to = monthStartVN(1, key);
  const filter = sp.type === "in" || sp.type === "out" ? sp.type : "";

  const months = Array.from({ length: 12 }, (_, i) => monthKeyVN(monthStartVN(-i)));
  const [cur, prev, trend, payments, entries] = await Promise.all([
    summary(from, to),
    summary(monthStartVN(-1, key), from),
    Promise.all([-5, -4, -3, -2, -1, 0].map(async (k) => ({ key: monthKeyVN(monthStartVN(k, key)), ...(await summary(monthStartVN(k, key), monthStartVN(k + 1, key))) }))),
    filter === "out" ? [] : prisma.orderPayment.findMany({ where: { createdAt: { gte: from, lt: to } }, include: { order: { select: { id: true, code: true, customerName: true } } } }),
    prisma.cashEntry.findMany({
      where: { date: { gte: from, lt: to }, ...(filter === "in" ? { type: "INCOME" } : filter === "out" ? { type: "EXPENSE" } : {}) },
      include: { order: { select: { id: true, code: true } }, createdBy: { select: { name: true } }, movement: { select: { supplyId: true } } },
    }),
  ]);

  type Row = { id: string; date: Date; amount: number; label: string; note: string | null; href?: string; hrefLabel?: string; entryId?: string; auto?: boolean };
  const rows: Row[] = [
    ...payments
      .filter((p) => filter !== "in" || p.amount > 0)
      .map((p) => ({ id: p.id, date: p.createdAt, amount: p.amount, label: p.amount < 0 ? "Hoàn tiền đơn hàng" : "Thu tiền đơn hàng", note: `${p.order.customerName}${p.note ? ` · ${p.note}` : ""}`, href: `/admin/don-hang/${p.order.id}`, hrefLabel: p.order.code })),
    ...entries.map((e) => ({
      id: e.id,
      date: e.date,
      amount: e.type === "INCOME" ? e.amount : -e.amount,
      label: e.category,
      note: [e.note, e.createdBy?.name].filter(Boolean).join(" · ") || null,
      href: e.order ? `/admin/don-hang/${e.order.id}` : e.movement ? `/admin/kho/${e.movement.supplyId}` : undefined,
      hrefLabel: e.order ? e.order.code : e.movement ? "Phiếu nhập kho" : undefined,
      entryId: e.id,
      auto: !!e.movement,
    })),
  ].sort((a, b) => b.date.getTime() - a.date.getTime());

  const pct = (a: number, b: number) => (b ? Math.round(((a - b) / Math.abs(b)) * 100) : null);
  const cards = [
    { l: "Tổng thu", v: cur.totalIn, d: pct(cur.totalIn, prev.totalIn), icon: ArrowDownCircle, cls: "bg-emerald-600", sub: `Đơn hàng ${vnd(cur.orders)} · khác ${vnd(cur.otherIn)}` },
    { l: "Tổng chi", v: cur.totalOut, d: pct(cur.totalOut, prev.totalOut), icon: ArrowUpCircle, cls: "bg-rose-600", sub: `${cur.expenses.length} hạng mục chi`, invert: true },
    { l: "Lợi nhuận (thu − chi)", v: cur.profit, d: pct(cur.profit, prev.profit), icon: TrendingUp, cls: cur.profit >= 0 ? "bg-navy-900" : "bg-rose-700", sub: cur.totalIn ? `Biên lợi nhuận ${Math.round((cur.profit / cur.totalIn) * 100)}%` : "Chưa có khoản thu" },
    { l: "Vật tư xuất dùng (giá vốn)", v: cur.materialUsed, d: null, icon: PackageOpen, cls: "bg-amber-500", sub: "Theo phiếu xuất kho trong tháng" },
  ];
  const maxTrend = Math.max(1, ...trend.flatMap((t) => [t.totalIn, t.totalOut]));
  const maxExp = Math.max(1, ...cur.expenses.map((e) => e.amount));
  const qs = (patch: Partial<SP>) => {
    const p = new URLSearchParams();
    for (const [k, v] of Object.entries({ m: key === nowKey ? undefined : key, type: filter || undefined, ...patch })) if (v) p.set(k, v);
    const s = p.toString();
    return `/admin/thu-chi${s ? `?${s}` : ""}`;
  };
  const backPath = qs({});
  const todayYmd = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh" }).format(new Date());

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900">Thu chi & lợi nhuận</h1>
          <p className="text-sm text-slate-500">Tiền thu từ đơn hàng được tự động lấy từ các lần thu tiền; chi phí ghi tại đây hoặc tự ghi khi nhập kho.</p>
        </div>
        <form className="flex gap-2">
          {filter && <input type="hidden" name="type" value={filter} />}
          <select name="m" defaultValue={key} className="input" aria-label="Chọn tháng">
            {months.map((k) => <option key={k} value={k}>{monthName(k)}</option>)}
          </select>
          <button className="btn-outline">Xem</button>
        </form>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((c) => (
          <div key={c.l} className="card flex gap-4 p-5">
            <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-white ${c.cls}`}><c.icon size={22} strokeWidth={1.75} /></span>
            <span className="min-w-0">
              <span className="block text-sm text-slate-500">{c.l}</span>
              <span className={`block truncate text-2xl font-extrabold ${c.v < 0 ? "text-rose-600" : "text-navy-900"}`}>{vnd(c.v)}</span>
              <span className="block text-xs text-slate-500">{c.sub}</span>
              {c.d !== null && (
                <span className={`block text-xs font-semibold ${(c.invert ? c.d <= 0 : c.d >= 0) ? "text-emerald-600" : "text-rose-600"}`}>
                  {c.d >= 0 ? "↑" : "↓"} {Math.abs(c.d)}% so với tháng trước
                </span>
              )}
            </span>
          </div>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <div className="card p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <p className="font-bold text-navy-900">Thu – chi 6 tháng</p>
            <span className="flex gap-3 text-xs text-slate-500">
              <span className="flex items-center gap-1"><i className="h-2.5 w-2.5 rounded-sm bg-emerald-500" /> Thu</span>
              <span className="flex items-center gap-1"><i className="h-2.5 w-2.5 rounded-sm bg-rose-400" /> Chi</span>
            </span>
          </div>
          <div className="flex h-56 items-end gap-3 sm:gap-6">
            {trend.map((t) => (
              <Link key={t.key} href={qs({ m: t.key })} className="group flex h-full flex-1 flex-col items-center justify-end gap-2" title={`${monthName(t.key)} – Thu ${vnd(t.totalIn)}, Chi ${vnd(t.totalOut)}, Lãi ${vnd(t.profit)}`}>
                <div className="flex w-full flex-1 items-end justify-center gap-1">
                  <div className="w-1/2 max-w-6 rounded-t bg-emerald-500 transition group-hover:opacity-80" style={{ height: `${Math.max(1, (Math.max(0, t.totalIn) / maxTrend) * 100)}%` }} />
                  <div className="w-1/2 max-w-6 rounded-t bg-rose-400 transition group-hover:opacity-80" style={{ height: `${Math.max(1, (t.totalOut / maxTrend) * 100)}%` }} />
                </div>
                <span className={`text-xs ${t.key === key ? "font-bold text-navy-900" : "text-slate-500"}`}>T{Number(t.key.slice(5))}</span>
              </Link>
            ))}
          </div>
          <div className="mt-4 overflow-x-auto">
            <table className="table-x min-w-[520px] text-sm">
              <thead><tr><th>Tháng</th><th className="text-right">Thu</th><th className="text-right">Chi</th><th className="text-right">Lợi nhuận</th></tr></thead>
              <tbody>
                {[...trend].reverse().map((t) => (
                  <tr key={t.key} className={t.key === key ? "bg-navy-50/60" : ""}>
                    <td><Link href={qs({ m: t.key })} className="hover:underline">{monthName(t.key)}</Link></td>
                    <td className="text-right text-emerald-700">{vnd(t.totalIn)}</td>
                    <td className="text-right text-rose-600">{vnd(t.totalOut)}</td>
                    <td className={`text-right font-bold ${t.profit >= 0 ? "text-navy-900" : "text-rose-600"}`}>{vnd(t.profit)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="space-y-6">
          <form action={saveCashEntry} className="card space-y-3 p-5">
            <input type="hidden" name="back" value={backPath} />
            <p className="font-bold text-navy-900">Ghi khoản thu / chi</p>
            <select name="kind" required defaultValue="" className="input" aria-label="Hạng mục">
              <option value="" disabled>Chọn hạng mục…</option>
              <optgroup label="Khoản chi">{EXPENSE_CATEGORIES.map((c) => <option key={c} value={`EXPENSE|${c}`}>{c}</option>)}</optgroup>
              <optgroup label="Khoản thu khác">{INCOME_CATEGORIES.map((c) => <option key={c} value={`INCOME|${c}`}>{c}</option>)}</optgroup>
            </select>
            <div className="grid grid-cols-2 gap-2">
              <input name="amount" required inputMode="numeric" placeholder="Số tiền (đ)" className="input" />
              <input name="date" type="date" required defaultValue={todayYmd} max={todayYmd} className="input" aria-label="Ngày" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <select name="method" className="input" aria-label="Hình thức">
                <option value="BANK_TRANSFER">Chuyển khoản</option>
                <option value="COD">Tiền mặt</option>
              </select>
              <input name="orderCode" placeholder="Mã đơn (nếu có)" className="input" />
            </div>
            <input name="note" maxLength={200} placeholder="Nội dung (vd: Lương tháng 12)" className="input" />
            <p className="text-xs text-slate-500">Chi phí gắn mã đơn sẽ được tính vào giá vốn của đơn đó.</p>
            <SubmitButton className="btn-primary w-full">Ghi sổ</SubmitButton>
          </form>

          <div className="card p-5">
            <p className="mb-3 font-bold text-navy-900">Cơ cấu chi phí – {monthName(key)}</p>
            {cur.expenses.length ? (
              <ul className="space-y-3 text-sm">
                {cur.expenses.map((e) => (
                  <li key={e.category}>
                    <div className="mb-1 flex justify-between"><span>{e.category}</span><b>{vnd(e.amount)} <span className="font-normal text-slate-400">({Math.round((e.amount / Math.max(1, cur.totalOut)) * 100)}%)</span></b></div>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-rose-400" style={{ width: `${(e.amount / maxExp) * 100}%` }} /></div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-slate-500">Chưa có khoản chi trong tháng.</p>
            )}
          </div>
        </div>
      </div>

      <div className="card overflow-x-auto">
        <div className="flex flex-wrap items-center justify-between gap-2 p-5 pb-2">
          <p className="font-bold text-navy-900">Sổ thu chi – {monthName(key)} ({rows.length} dòng)</p>
          <div className="flex gap-1 rounded-xl bg-slate-100 p-1 text-sm">
            {[["", "Tất cả"], ["in", "Khoản thu"], ["out", "Khoản chi"]].map(([v, l]) => (
              <Link key={v} href={qs({ type: v || undefined })} className={`rounded-lg px-3 py-1 font-semibold ${filter === v ? "bg-white text-navy-900 shadow-sm" : "text-slate-500"}`}>{l}</Link>
            ))}
          </div>
        </div>
        <table className="table-x min-w-[760px]">
          <thead><tr><th>Ngày</th><th>Hạng mục</th><th>Nội dung</th><th>Liên kết</th><th className="text-right">Số tiền</th><th></th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td className="text-sm">{dayVN(r.date)}</td>
                <td className="text-sm font-medium">{r.label}</td>
                <td className="max-w-[300px] text-sm text-slate-600">{r.note}</td>
                <td className="text-sm">{r.href ? <Link href={r.href} className="font-semibold text-navy-700 hover:underline">{r.hrefLabel}</Link> : "—"}</td>
                <td className={`text-right font-bold ${r.amount < 0 ? "text-rose-600" : "text-emerald-700"}`}>{r.amount < 0 ? "−" : "+"}{vnd(Math.abs(r.amount))}</td>
                <td>
                  {r.entryId && (
                    <form action={deleteCashEntry}>
                      <input type="hidden" name="id" value={r.entryId} />
                      <input type="hidden" name="back" value={backPath} />
                      <SubmitButton className="text-xs text-rose-600 hover:underline" confirm={r.auto ? "Khoản chi này được ghi tự động khi nhập kho. Xóa khoản chi (tồn kho giữ nguyên)?" : `Xóa dòng ${r.label} ${vnd(Math.abs(r.amount))}?`}>Xóa</SubmitButton>
                    </form>
                  )}
                </td>
              </tr>
            ))}
            {!rows.length && <tr><td colSpan={6} className="py-10 text-center text-slate-500">Chưa có phát sinh trong tháng.</td></tr>}
          </tbody>
        </table>
        <p className="px-5 pb-4 pt-2 text-xs text-slate-400">Dòng “Thu tiền đơn hàng” được quản lý trong trang chi tiết đơn (thu tiền, hoàn tiền).</p>
      </div>
    </div>
  );
}

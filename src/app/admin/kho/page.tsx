import Link from "next/link";
import { Boxes, Coins, PackageMinus, PackagePlus, Search } from "lucide-react";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { can } from "@/lib/permissions";
import { dateVN, vnd } from "@/lib/format";
import { qtyVN, STOCK_TYPE, SUPPLY_GROUPS, SUPPLY_UNITS } from "@/lib/inventory";
import { SubmitButton } from "@/components/admin/ui";
import { saveSupply } from "../actions-kho";

export const metadata = { title: "Kho vật tư" };

type SP = { q?: string; group?: string; low?: string; all?: string };

export default async function Inventory({ searchParams }: { searchParams: Promise<SP> }) {
  const me = await requirePermission("inventory");
  const showValue = can(me.role, "accounting") || can(me.role, "finance");
  const sp = await searchParams;
  const where: Prisma.SupplyWhereInput = {
    ...(sp.all ? {} : { isActive: true }),
    ...(sp.group && SUPPLY_GROUPS.includes(sp.group as never) ? { group: sp.group } : {}),
    ...(sp.q ? { OR: [{ name: { contains: sp.q, mode: "insensitive" } }, { sku: { contains: sp.q, mode: "insensitive" } }, { supplier: { contains: sp.q, mode: "insensitive" } }] } : {}),
  };
  const [all, recent] = await Promise.all([
    prisma.supply.findMany({ where, orderBy: [{ group: "asc" }, { name: "asc" }] }),
    prisma.stockMovement.findMany({ orderBy: { createdAt: "desc" }, take: 8, include: { supply: { select: { id: true, name: true, unit: true } }, order: { select: { code: true } } } }),
  ]);
  const isLow = (s: { quantity: number; minQuantity: number }) => s.quantity <= s.minQuantity;
  const supplies = sp.low ? all.filter(isLow) : all;
  const active = all.filter((s) => s.isActive);
  const lowCount = active.filter(isLow).length;
  const stockValue = active.reduce((n, s) => n + s.quantity * s.costPrice, 0);

  const cards = [
    { l: "Mặt hàng đang quản lý", v: active.length, icon: Boxes, cls: "bg-navy-900" },
    ...(showValue ? [{ l: "Giá trị tồn kho", v: vnd(stockValue), icon: Coins, cls: "bg-emerald-600" }] : []),
    { l: "Sắp hết / đã hết", v: lowCount, icon: PackageMinus, cls: lowCount ? "bg-rose-600" : "bg-slate-400", href: "/admin/kho?low=1" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-navy-900">Kho vật tư</h1>
        <p className="text-sm text-slate-500">Giấy, mực, decal, bạt và vật tư tiêu hao. Nhập – xuất – kiểm kê trong trang chi tiết từng vật tư.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {cards.map((c) => {
          const body = (
            <>
              <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-white ${c.cls}`}><c.icon size={22} strokeWidth={1.75} /></span>
              <span><span className="block text-2xl font-extrabold text-navy-900">{c.v}</span><span className="block text-sm text-slate-500">{c.l}</span></span>
            </>
          );
          return "href" in c && c.href ? (
            <Link key={c.l} href={c.href} className="card flex items-center gap-4 p-5 transition hover:shadow-md">{body}</Link>
          ) : (
            <div key={c.l} className="card flex items-center gap-4 p-5">{body}</div>
          );
        })}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
        <div className="space-y-4">
          <form className="card grid gap-3 p-4 sm:grid-cols-[1fr_170px_auto_auto]">
            <label className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input name="q" defaultValue={sp.q} placeholder="Tên, mã vật tư, nhà cung cấp…" className="input pl-9" />
            </label>
            <select name="group" defaultValue={sp.group ?? ""} className="input" aria-label="Nhóm vật tư">
              <option value="">Tất cả nhóm</option>
              {SUPPLY_GROUPS.map((g) => <option key={g}>{g}</option>)}
            </select>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="low" value="1" defaultChecked={!!sp.low} /> Sắp hết</label>
            <button className="btn-primary">Lọc</button>
          </form>

          <div className="card overflow-x-auto">
            <table className="table-x min-w-[760px]">
              <thead>
                <tr><th>Vật tư</th><th>Nhóm</th><th className="text-right">Tồn kho</th><th className="text-right">Tối thiểu</th>{showValue && <><th className="text-right">Giá vốn</th><th className="text-right">Giá trị</th></>}</tr>
              </thead>
              <tbody>
                {supplies.map((s) => {
                  const low = isLow(s);
                  return (
                    <tr key={s.id} className={s.isActive ? "hover:bg-slate-50" : "opacity-50"}>
                      <td>
                        <Link href={`/admin/kho/${s.id}`} className="font-semibold text-navy-700 hover:underline">{s.name}</Link>
                        <p className="text-xs text-slate-400">{[s.sku, s.supplier].filter(Boolean).join(" · ") || "—"}</p>
                      </td>
                      <td className="text-sm">{s.group}</td>
                      <td className="text-right">
                        <span className={`font-bold ${s.quantity <= 0 ? "text-rose-600" : low ? "text-amber-600" : "text-navy-900"}`}>{qtyVN(s.quantity)}</span> <span className="text-xs text-slate-500">{s.unit}</span>
                        {s.quantity <= 0 ? <span className="badge ml-1 bg-rose-100 text-rose-700">Hết</span> : low && <span className="badge ml-1 bg-amber-100 text-amber-800">Sắp hết</span>}
                      </td>
                      <td className="text-right text-sm text-slate-500">{qtyVN(s.minQuantity)}</td>
                      {showValue && <><td className="text-right text-sm">{vnd(s.costPrice)}/{s.unit}</td><td className="text-right font-semibold">{vnd(s.quantity * s.costPrice)}</td></>}
                    </tr>
                  );
                })}
                {!supplies.length && <tr><td colSpan={showValue ? 6 : 4} className="py-10 text-center text-slate-500">Không có vật tư phù hợp</td></tr>}
              </tbody>
            </table>
          </div>
          {!sp.all && <Link href="/admin/kho?all=1" className="text-sm text-slate-500 hover:underline">Hiện cả vật tư đã ngừng sử dụng</Link>}
        </div>

        <div className="space-y-5">
          <form action={saveSupply} className="card space-y-3 p-5">
            <p className="flex items-center gap-2 font-bold text-navy-900"><PackagePlus size={18} /> Thêm vật tư mới</p>
            <input name="name" required minLength={2} placeholder="Tên vật tư (vd: Giấy Couche 300gsm)" className="input" />
            <div className="grid grid-cols-2 gap-2">
              <select name="group" required defaultValue="" className="input" aria-label="Nhóm">
                <option value="" disabled>Nhóm…</option>
                {SUPPLY_GROUPS.map((g) => <option key={g}>{g}</option>)}
              </select>
              <select name="unit" required defaultValue="" className="input" aria-label="Đơn vị">
                <option value="" disabled>Đơn vị…</option>
                {SUPPLY_UNITS.map((u) => <option key={u}>{u}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input name="sku" placeholder="Mã (tuỳ chọn)" className="input" />
              <input name="minQuantity" inputMode="decimal" placeholder="Tồn tối thiểu" className="input" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input name="quantity" inputMode="decimal" placeholder="Tồn đầu kỳ" className="input" />
              <input name="costPrice" inputMode="numeric" placeholder="Giá vốn/đơn vị (đ)" className="input" />
            </div>
            <input name="supplier" placeholder="Nhà cung cấp" className="input" />
            <SubmitButton className="btn-primary w-full">Thêm vật tư</SubmitButton>
          </form>

          <div className="card p-5">
            <p className="mb-3 font-bold text-navy-900">Nhập – xuất gần đây</p>
            <ul className="space-y-2 text-sm">
              {recent.map((m) => (
                <li key={m.id} className="flex items-start justify-between gap-2">
                  <span className="min-w-0">
                    <span className={`badge ${STOCK_TYPE[m.type].cls}`}>{STOCK_TYPE[m.type].label}</span>{" "}
                    <Link href={`/admin/kho/${m.supply.id}`} className="font-medium text-navy-700 hover:underline">{m.supply.name}</Link>
                    <span className="block text-xs text-slate-400">{dateVN(m.createdAt)}{m.order ? ` · đơn ${m.order.code}` : ""}</span>
                  </span>
                  <b className={`shrink-0 ${m.type === "OUT" || m.quantity < 0 ? "text-sky-700" : "text-emerald-700"}`}>
                    {m.type === "OUT" ? "−" : m.quantity < 0 ? "" : "+"}{qtyVN(m.quantity)} {m.supply.unit}
                  </b>
                </li>
              ))}
              {!recent.length && <li className="text-slate-500">Chưa có phát sinh.</li>}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

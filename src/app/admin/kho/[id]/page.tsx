import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowDownToLine, ArrowUpFromLine, ListChecks } from "lucide-react";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { can } from "@/lib/permissions";
import { dateVN, vnd } from "@/lib/format";
import { qtyVN, STOCK_TYPE, SUPPLY_GROUPS, SUPPLY_UNITS } from "@/lib/inventory";
import { SubmitButton } from "@/components/admin/ui";
import { saveSupply, stockAdjust, stockIn, stockOut, undoLastMovement } from "../../actions-kho";

export const metadata = { title: "Chi tiết vật tư" };

export default async function SupplyPage({ params }: { params: Promise<{ id: string }> }) {
  const me = await requirePermission("inventory");
  const showValue = can(me.role, "accounting") || can(me.role, "finance");
  const { id } = await params;
  const s = await prisma.supply.findUnique({
    where: { id },
    include: {
      movements: {
        orderBy: { createdAt: "desc" },
        take: 100,
        include: { order: { select: { id: true, code: true } }, createdBy: { select: { name: true } }, cashEntry: { select: { amount: true } } },
      },
    },
  });
  if (!s) notFound();
  const low = s.quantity <= s.minQuantity;
  // đơn đang sản xuất để chọn nhanh khi xuất kho
  const openOrders = await prisma.order.findMany({
    where: { status: { in: ["CONFIRMED", "DESIGNING", "PROOFING", "PRINTING", "FINISHING"] } },
    orderBy: { createdAt: "desc" },
    take: 30,
    select: { code: true, customerName: true },
  });

  return (
    <div className="space-y-5">
      <Link href="/admin/kho" className="text-sm text-slate-500 hover:underline">← Kho vật tư</Link>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900">{s.name}</h1>
          <p className="text-sm text-slate-500">{[s.group, s.sku, s.supplier].filter(Boolean).join(" · ")}{!s.isActive && " · Đã ngừng sử dụng"}</p>
        </div>
        <div className="flex gap-3">
          <div className={`rounded-2xl px-5 py-3 text-center ${s.quantity <= 0 ? "bg-rose-50" : low ? "bg-amber-50" : "bg-emerald-50"}`}>
            <p className="text-xs text-slate-500">Tồn kho</p>
            <p className={`text-2xl font-extrabold ${s.quantity <= 0 ? "text-rose-600" : low ? "text-amber-600" : "text-emerald-700"}`}>{qtyVN(s.quantity)} <span className="text-sm font-semibold">{s.unit}</span></p>
            <p className="text-xs text-slate-500">tối thiểu {qtyVN(s.minQuantity)}</p>
          </div>
          {showValue && (
            <div className="rounded-2xl bg-slate-50 px-5 py-3 text-center">
              <p className="text-xs text-slate-500">Giá vốn bình quân</p>
              <p className="text-2xl font-extrabold text-navy-900">{vnd(s.costPrice)}</p>
              <p className="text-xs text-slate-500">giá trị tồn {vnd(s.quantity * s.costPrice)}</p>
            </div>
          )}
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <form action={stockIn} className="card space-y-3 p-5">
          <input type="hidden" name="id" value={s.id} />
          <p className="flex items-center gap-2 font-bold text-emerald-700"><ArrowDownToLine size={18} /> Nhập kho</p>
          <div className="grid grid-cols-2 gap-2">
            <input name="quantity" required inputMode="decimal" placeholder={`Số lượng (${s.unit})`} className="input" />
            <input name="unitCost" required inputMode="numeric" placeholder="Đơn giá nhập (đ)" defaultValue={s.costPrice || undefined} className="input" />
          </div>
          <input name="supplier" defaultValue={s.supplier ?? ""} placeholder="Nhà cung cấp" className="input" />
          <input name="note" placeholder="Ghi chú (số hóa đơn…)" className="input" />
          <label className="flex items-start gap-2 text-sm text-slate-600">
            <input type="checkbox" name="recordExpense" defaultChecked className="mt-0.5" /> Ghi tiền mua vào sổ chi (hạng mục “Vật tư”)
          </label>
          <SubmitButton className="btn-primary w-full">Nhập kho</SubmitButton>
        </form>

        <form action={stockOut} className="card space-y-3 p-5">
          <input type="hidden" name="id" value={s.id} />
          <p className="flex items-center gap-2 font-bold text-sky-700"><ArrowUpFromLine size={18} /> Xuất kho cho sản xuất</p>
          <input name="quantity" required inputMode="decimal" placeholder={`Số lượng (${s.unit})`} className="input" />
          <input name="orderCode" list="open-orders" placeholder="Mã đơn hàng (để tính giá vốn đơn)" className="input" />
          <datalist id="open-orders">
            {openOrders.map((o) => <option key={o.code} value={o.code}>{o.customerName}</option>)}
          </datalist>
          <input name="note" placeholder="Ghi chú" className="input" />
          <SubmitButton className="btn-primary w-full">Xuất kho</SubmitButton>
        </form>

        <form action={stockAdjust} className="card space-y-3 p-5">
          <input type="hidden" name="id" value={s.id} />
          <p className="flex items-center gap-2 font-bold text-amber-700"><ListChecks size={18} /> Kiểm kê</p>
          <input name="actual" required inputMode="decimal" placeholder={`Số lượng đếm thực tế (${s.unit})`} className="input" />
          <input name="note" placeholder="Lý do chênh lệch (hao hụt, hỏng…)" className="input" />
          <p className="text-xs text-slate-500">Hệ thống tự tính chênh lệch so với sổ ({qtyVN(s.quantity)} {s.unit}).</p>
          <SubmitButton className="btn-outline w-full">Cập nhật tồn thực tế</SubmitButton>
        </form>
      </div>

      <div className="grid gap-5 xl:grid-cols-[1fr_340px]">
        <div className="card overflow-x-auto">
          <p className="p-5 pb-2 font-bold text-navy-900">Lịch sử nhập – xuất – kiểm kê</p>
          <table className="table-x min-w-[720px]">
            <thead><tr><th>Thời gian</th><th>Loại</th><th className="text-right">Số lượng</th><th className="text-right">Tồn sau</th>{showValue && <th className="text-right">Đơn giá</th>}<th>Ghi chú</th><th></th></tr></thead>
            <tbody>
              {s.movements.map((m, i) => (
                <tr key={m.id}>
                  <td className="text-sm">{dateVN(m.createdAt)}<p className="text-xs text-slate-400">{m.createdBy?.name}</p></td>
                  <td><span className={`badge ${STOCK_TYPE[m.type].cls}`}>{STOCK_TYPE[m.type].label}</span></td>
                  <td className={`text-right font-semibold ${m.type === "OUT" || m.quantity < 0 ? "text-sky-700" : "text-emerald-700"}`}>
                    {m.type === "OUT" ? "−" : m.quantity > 0 ? "+" : ""}{qtyVN(m.quantity)}
                  </td>
                  <td className="text-right">{qtyVN(m.balanceAfter)}</td>
                  {showValue && <td className="text-right text-sm">{vnd(m.unitCost)}</td>}
                  <td className="text-sm">
                    {m.order && <Link href={`/admin/don-hang/${m.order.id}`} className="font-semibold text-navy-700 hover:underline">Đơn {m.order.code}</Link>}
                    {m.order && m.note ? " · " : ""}{m.note}
                    {m.cashEntry && <span className="block text-xs text-slate-400">Đã ghi chi {vnd(m.cashEntry.amount)}</span>}
                  </td>
                  <td>
                    {i === 0 && (
                      <form action={undoLastMovement}>
                        <input type="hidden" name="movementId" value={m.id} />
                        <SubmitButton className="text-xs text-rose-600 hover:underline" confirm="Hoàn tác thao tác này? Tồn kho (và khoản chi tự ghi, nếu có) sẽ được trả lại.">Hoàn tác</SubmitButton>
                      </form>
                    )}
                  </td>
                </tr>
              ))}
              {!s.movements.length && <tr><td colSpan={7} className="py-8 text-center text-slate-500">Chưa có phát sinh.</td></tr>}
            </tbody>
          </table>
        </div>

        <form action={saveSupply} className="card space-y-3 p-5">
          <input type="hidden" name="id" value={s.id} />
          <p className="font-bold text-navy-900">Thông tin vật tư</p>
          <input name="name" required minLength={2} defaultValue={s.name} className="input" aria-label="Tên vật tư" />
          <div className="grid grid-cols-2 gap-2">
            <select name="group" defaultValue={s.group} className="input" aria-label="Nhóm">{SUPPLY_GROUPS.map((g) => <option key={g}>{g}</option>)}</select>
            <select name="unit" defaultValue={s.unit} className="input" aria-label="Đơn vị">{SUPPLY_UNITS.map((u) => <option key={u}>{u}</option>)}</select>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <input name="sku" defaultValue={s.sku ?? ""} placeholder="Mã" className="input" />
            <label className="text-xs text-slate-500">Tồn tối thiểu<input name="minQuantity" inputMode="decimal" defaultValue={s.minQuantity} className="input mt-0.5" /></label>
          </div>
          <input name="supplier" defaultValue={s.supplier ?? ""} placeholder="Nhà cung cấp" className="input" />
          <textarea name="note" defaultValue={s.note ?? ""} placeholder="Ghi chú" rows={2} className="input" />
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="isActive" defaultChecked={s.isActive} /> Đang sử dụng</label>
          <SubmitButton className="btn-outline w-full">Lưu thông tin</SubmitButton>
        </form>
      </div>
    </div>
  );
}

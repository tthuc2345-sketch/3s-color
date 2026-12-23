import Link from "next/link";
import { notFound } from "next/navigation";
import { Check, Download } from "lucide-react";
import type { OrderStatus } from "@prisma/client";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { can } from "@/lib/permissions";
import { dateVN, dayVN, OPEN_STATUSES, ORDER_STATUS, PAYMENT_CLS, PAYMENT_STATUS, remaining, startOfTodayVN, vnd } from "@/lib/format";
import { SubmitButton } from "@/components/admin/ui";
import { qtyVN } from "@/lib/inventory";
import { stockOut } from "../../actions-kho";
import { deletePayment, grantFiles, recordPayment, refundOrder, revokeGrant, updateOrderInfo, updateOrderStatus, uploadDeliveryFile } from "../../actions";

export const metadata = { title: "Chi tiết đơn hàng" };

const FLOW: OrderStatus[] = ["PENDING", "CONFIRMED", "DESIGNING", "PROOFING", "PRINTING", "FINISHING", "SHIPPING", "COMPLETED"];

const ymdVN = (d: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh" }).format(d);

export default async function AdminOrder({ params }: { params: Promise<{ id: string }> }) {
  const me = await requirePermission("orders");
  const showMoney = can(me.role, "finance");
  const { id } = await params;
  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      user: true,
      items: { include: { upload: true } },
      logs: { orderBy: { createdAt: "desc" } },
      payments: { orderBy: { createdAt: "desc" }, include: { createdBy: { select: { name: true } } } },
    },
  });
  if (!order) notFound();
  const seeCost = can(me.role, "accounting");
  const canStock = can(me.role, "inventory");
  const [usedMaterials, orderExpenses, supplies] = await Promise.all([
    seeCost || canStock ? prisma.stockMovement.findMany({ where: { orderId: id, type: "OUT" }, include: { supply: { select: { name: true, unit: true } } }, orderBy: { createdAt: "asc" } }) : [],
    seeCost ? prisma.cashEntry.findMany({ where: { orderId: id }, orderBy: { date: "asc" } }) : [],
    canStock ? prisma.supply.findMany({ where: { isActive: true, quantity: { gt: 0 } }, orderBy: [{ group: "asc" }, { name: "asc" }], select: { id: true, name: true, unit: true, quantity: true } }) : [],
  ]);
  const materialCost = Math.round(usedMaterials.reduce((n, m) => n + m.quantity * m.unitCost, 0));
  const otherCost = orderExpenses.reduce((n, e) => n + (e.type === "EXPENSE" ? e.amount : -e.amount), 0);
  const totalCost = materialCost + otherCost;
  const [grants, staff, history] = await Promise.all([
    prisma.downloadGrant.findMany({ where: { orderId: id }, include: { file: true } }),
    prisma.user.findMany({ where: { role: { not: "CUSTOMER" }, isActive: true }, select: { id: true, name: true }, orderBy: { name: "asc" } }),
    prisma.order.findMany({ where: { userId: order.userId, NOT: { id } }, orderBy: { createdAt: "desc" }, take: 5, select: { id: true, code: true, total: true, status: true, createdAt: true } }),
  ]);
  const debt = remaining(order);
  const today = startOfTodayVN();
  const late = OPEN_STATUSES.includes(order.status) && order.dueDate && order.dueDate < today;
  const stepIdx = FLOW.indexOf(order.status);

  return (
    <div className="space-y-5">
      <Link href="/admin/don-hang" className="text-sm text-slate-500 hover:underline">← Danh sách đơn hàng</Link>
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-extrabold text-navy-900">Đơn {order.code}</h1>
        <span className={`badge ${ORDER_STATUS[order.status].cls}`}>{ORDER_STATUS[order.status].label}</span>
        {showMoney && <span className={`badge ${PAYMENT_CLS[order.paymentStatus]}`}>{PAYMENT_STATUS[order.paymentStatus]}</span>}
        {late && <span className="badge bg-rose-100 text-rose-700">Quá hạn giao</span>}
      </div>

      {/* Thanh tiến độ sản xuất */}
      {order.status !== "CANCELLED" && (
        <ol className="card flex gap-1 overflow-x-auto p-4">
          {FLOW.map((s, i) => {
            const done = i < stepIdx;
            const cur = i === stepIdx;
            return (
              <li key={s} className="flex min-w-[110px] flex-1 flex-col items-center gap-1.5 text-center">
                <div className="flex w-full items-center">
                  <span className={`h-0.5 flex-1 ${i === 0 ? "opacity-0" : done || cur ? "bg-navy-700" : "bg-slate-200"}`} />
                  <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-xs font-bold ${done ? "bg-navy-700 text-white" : cur ? "bg-accent text-navy-950 ring-4 ring-sky-100" : "bg-slate-100 text-slate-400"}`}>
                    {done ? <Check size={15} /> : i + 1}
                  </span>
                  <span className={`h-0.5 flex-1 ${i === FLOW.length - 1 ? "opacity-0" : done ? "bg-navy-700" : "bg-slate-200"}`} />
                </div>
                <span className={`text-xs ${cur ? "font-bold text-navy-900" : done ? "text-slate-600" : "text-slate-400"}`}>{ORDER_STATUS[s].label}</span>
              </li>
            );
          })}
        </ol>
      )}

      <div className="grid gap-5 xl:grid-cols-[1fr_380px]">
        <div className="space-y-5">
          <div className="card overflow-x-auto">
            <table className="table-x min-w-[640px]">
              <thead><tr><th>Sản phẩm</th><th>Quy cách</th><th>SL</th>{showMoney && <><th className="text-right">Đơn giá</th><th className="text-right">Thành tiền</th></>}</tr></thead>
              <tbody>
                {order.items.map((it) => (
                  <tr key={it.id}>
                    <td className="font-semibold">{it.productName}
                      {it.upload && <a href={`/api/files/${it.upload.id}`} className="mt-1 flex items-center gap-1 text-xs font-normal text-navy-700 hover:underline"><Download size={12} /> File khách: {it.upload.originalName}</a>}
                      {it.note && <p className="text-xs font-normal text-slate-500">Ghi chú: {it.note}</p>}
                    </td>
                    <td className="text-xs">{[it.materialName, it.width ? `${it.width}×${it.height} cm` : null].filter(Boolean).join(" · ") || "—"}</td>
                    <td>{it.quantity.toLocaleString("vi-VN")}</td>
                    {showMoney && <><td className="text-right">{vnd(it.unitPrice)}</td><td className="text-right font-semibold">{vnd(it.lineTotal)}</td></>}
                  </tr>
                ))}
              </tbody>
            </table>
            {showMoney && (
              <div className="space-y-1 p-4 text-right text-sm">
                <p>Tạm tính: {vnd(order.subtotal)}</p>
                {order.discount > 0 && <p className="text-emerald-700">Giảm ({order.couponCode}): -{vnd(order.discount)}</p>}
                <p>Vận chuyển: {vnd(order.shippingFee)}</p>
                <p className="text-lg font-bold text-navy-900">Tổng: {vnd(order.total)}</p>
              </div>
            )}
          </div>

          <div className="card p-5">
            <p className="mb-3 font-bold text-navy-900">File thiết kế bàn giao cho khách</p>
            {grants.length ? (
              <ul className="mb-4 space-y-2 text-sm">
                {grants.map((g) => (
                  <li key={g.id} className="flex flex-wrap items-center gap-3">
                    <a href={`/api/files/${g.file.id}`} className="font-medium text-navy-700 hover:underline">{g.file.originalName}</a>
                    <span className="text-xs text-slate-400">{g.file.kind === "DELIVERY" ? "File bàn giao" : "File mẫu"} · {dateVN(g.createdAt)}</span>
                    <form action={revokeGrant}>
                      <input type="hidden" name="id" value={g.id} />
                      <input type="hidden" name="orderId" value={order.id} />
                      <SubmitButton className="text-xs text-rose-600 hover:underline" confirm="Thu hồi quyền tải file này?">Thu hồi</SubmitButton>
                    </form>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mb-4 text-sm text-slate-500">Chưa cấp quyền tải file nào.</p>
            )}
            <div className="flex flex-wrap items-end gap-3">
              <form action={grantFiles}>
                <input type="hidden" name="id" value={order.id} />
                <SubmitButton className="btn-outline">Cấp quyền tải file mẫu</SubmitButton>
              </form>
              <form action={uploadDeliveryFile} className="flex flex-wrap items-end gap-2">
                <input type="hidden" name="id" value={order.id} />
                <input type="file" name="files" multiple required className="input max-w-xs" />
                <SubmitButton>Gửi file thiết kế cho khách</SubmitButton>
              </form>
            </div>
          </div>

          {(seeCost || canStock) && (
            <div className="card p-5">
              <p className="mb-3 font-bold text-navy-900">{seeCost ? "Vật tư, giá vốn & lợi nhuận đơn" : "Vật tư đã xuất cho đơn"}</p>
              {usedMaterials.length > 0 ? (
                <ul className="mb-3 divide-y divide-slate-100 text-sm">
                  {usedMaterials.map((m) => (
                    <li key={m.id} className="flex justify-between gap-2 py-1.5">
                      <span>{m.supply.name} · {qtyVN(m.quantity)} {m.supply.unit}<span className="block text-xs text-slate-400">{dateVN(m.createdAt)}</span></span>
                      {seeCost && <b className="shrink-0">{vnd(m.quantity * m.unitCost)}</b>}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mb-3 text-sm text-slate-500">Chưa xuất vật tư nào cho đơn này.</p>
              )}
              {seeCost && orderExpenses.length > 0 && (
                <ul className="mb-3 divide-y divide-slate-100 border-t border-slate-100 text-sm">
                  {orderExpenses.map((e) => (
                    <li key={e.id} className="flex justify-between gap-2 py-1.5">
                      <span>{e.category}{e.note ? ` · ${e.note}` : ""}<span className="block text-xs text-slate-400">{dayVN(e.date)}</span></span>
                      <b className="shrink-0">{e.type === "EXPENSE" ? "" : "−"}{vnd(e.amount)}</b>
                    </li>
                  ))}
                </ul>
              )}
              {seeCost && (
                <dl className="mb-4 grid grid-cols-3 gap-2 text-center text-sm">
                  <div className="rounded-xl bg-slate-50 p-2"><dt className="text-xs text-slate-500">Doanh thu đơn</dt><dd className="font-bold text-navy-900">{vnd(order.status === "CANCELLED" ? 0 : order.total)}</dd></div>
                  <div className="rounded-xl bg-amber-50 p-2"><dt className="text-xs text-amber-700">Giá vốn</dt><dd className="font-bold text-amber-700">{vnd(totalCost)}</dd></div>
                  <div className="rounded-xl bg-emerald-50 p-2">
                    <dt className="text-xs text-emerald-700">Lãi gộp</dt>
                    <dd className={`font-bold ${order.total - totalCost >= 0 ? "text-emerald-700" : "text-rose-600"}`}>
                      {vnd((order.status === "CANCELLED" ? 0 : order.total) - totalCost)}
                      {order.total > 0 && order.status !== "CANCELLED" && <span className="block text-[11px] font-medium">{Math.round(((order.total - totalCost) / order.total) * 100)}%</span>}
                    </dd>
                  </div>
                </dl>
              )}
              {canStock && order.status !== "CANCELLED" && supplies.length > 0 && (
                <form action={stockOut} className="flex flex-wrap gap-2 border-t border-slate-100 pt-3">
                  <input type="hidden" name="orderCode" value={order.code} />
                  <input type="hidden" name="back" value={`/admin/don-hang/${order.id}`} />
                  <select name="id" required defaultValue="" className="input min-w-[220px] flex-1" aria-label="Vật tư">
                    <option value="" disabled>Chọn vật tư để xuất…</option>
                    {supplies.map((s) => <option key={s.id} value={s.id}>{s.name} (còn {qtyVN(s.quantity)} {s.unit})</option>)}
                  </select>
                  <input name="quantity" required inputMode="decimal" placeholder="Số lượng" className="input w-28" />
                  <SubmitButton className="btn-outline">Xuất cho đơn</SubmitButton>
                </form>
              )}
              {seeCost && <p className="mt-2 text-xs text-slate-400">Chi phí khác (gia công thuê ngoài, vận chuyển…) ghi tại Thu chi kèm mã đơn {order.code}.</p>}
            </div>
          )}

          <div className="card p-5">
            <p className="mb-3 font-bold text-navy-900">Nhật ký tiến độ</p>
            <ol className="relative space-y-3 border-l border-slate-200 pl-5 text-sm">
              {order.logs.map((l) => (
                <li key={l.id}>
                  <span className={`absolute -left-[5px] mt-1.5 h-2.5 w-2.5 rounded-full ${ORDER_STATUS[l.status].bar}`} />
                  <p><b>{ORDER_STATUS[l.status].label}</b>{l.note ? ` – ${l.note}` : ""}</p>
                  <p className="text-xs text-slate-400">{dateVN(l.createdAt)}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>

        <div className="space-y-5">
          <form action={updateOrderStatus} className="card space-y-3 p-5">
            <input type="hidden" name="id" value={order.id} />
            <p className="font-bold text-navy-900">Cập nhật tiến độ</p>
            <select name="status" defaultValue={order.status} className="input">
              {(Object.keys(ORDER_STATUS) as OrderStatus[]).map((s) => <option key={s} value={s}>{ORDER_STATUS[s].label}</option>)}
            </select>
            <input name="note" placeholder="Ghi chú (khách hàng nhìn thấy)" maxLength={300} className="input" />
            <SubmitButton className="btn-primary w-full">Cập nhật tiến độ</SubmitButton>
          </form>

          <form action={updateOrderInfo} className="card space-y-3 p-5">
            <input type="hidden" name="id" value={order.id} />
            <p className="font-bold text-navy-900">Hạn giao & người phụ trách</p>
            <label className="block text-sm">
              <span className="text-slate-500">Hạn giao hàng</span>
              <input type="date" name="dueDate" defaultValue={order.dueDate ? ymdVN(order.dueDate) : ""} className="input mt-1" />
            </label>
            <label className="block text-sm">
              <span className="text-slate-500">Nhân viên phụ trách</span>
              <select name="assigneeId" defaultValue={order.assigneeId ?? ""} className="input mt-1">
                <option value="">— Chưa phân công —</option>
                {staff.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
              </select>
            </label>
            <SubmitButton className="btn-outline w-full">Lưu</SubmitButton>
          </form>

          {showMoney && (
            <div className="card space-y-4 p-5">
              <p className="font-bold text-navy-900">Thanh toán & công nợ</p>
              <dl className="grid grid-cols-3 gap-2 text-center text-sm">
                <div className="rounded-xl bg-slate-50 p-2"><dt className="text-xs text-slate-500">Tổng tiền</dt><dd className="font-bold text-navy-900">{vnd(order.total)}</dd></div>
                <div className="rounded-xl bg-emerald-50 p-2"><dt className="text-xs text-emerald-700">Đã thu</dt><dd className="font-bold text-emerald-700">{vnd(order.paidAmount)}</dd></div>
                <div className={`rounded-xl p-2 ${debt > 0 ? "bg-rose-50" : "bg-slate-50"}`}><dt className={`text-xs ${debt > 0 ? "text-rose-600" : "text-slate-500"}`}>Còn nợ</dt><dd className={`font-bold ${debt > 0 ? "text-rose-600" : "text-slate-500"}`}>{vnd(debt)}</dd></div>
              </dl>

              {debt > 0 && (
                <form action={recordPayment} className="space-y-2 rounded-xl border border-slate-200 p-3">
                  <input type="hidden" name="id" value={order.id} />
                  <p className="text-sm font-semibold text-slate-700">Ghi nhận thu tiền (đặt cọc / thanh toán)</p>
                  <div className="grid grid-cols-[1fr_130px] gap-2">
                    <input name="amount" type="number" required min={1000} max={debt} step={1000} placeholder="Số tiền (đ)" className="input" />
                    <select name="method" defaultValue={order.paymentMethod} className="input">
                      <option value="BANK_TRANSFER">Chuyển khoản</option>
                      <option value="COD">Tiền mặt</option>
                    </select>
                  </div>
                  <input name="note" maxLength={200} placeholder="Ghi chú (vd: Đặt cọc 50%)" className="input" />
                  <SubmitButton className="btn-primary w-full">Ghi nhận khoản thu</SubmitButton>
                </form>
              )}
              {debt > 0 && (
                <form action={recordPayment}>
                  <input type="hidden" name="id" value={order.id} />
                  <input type="hidden" name="full" value="1" />
                  <input type="hidden" name="method" value={order.paymentMethod} />
                  <SubmitButton className="btn-outline w-full" confirm={`Xác nhận khách đã thanh toán đủ ${vnd(debt)} còn lại?`}>Khách đã trả đủ {vnd(debt)}</SubmitButton>
                </form>
              )}

              {order.payments.length > 0 && (
                <div>
                  <p className="mb-2 text-sm font-semibold text-slate-700">Lịch sử thu tiền</p>
                  <ul className="divide-y divide-slate-100 text-sm">
                    {order.payments.map((p) => (
                      <li key={p.id} className="flex items-start justify-between gap-2 py-2">
                        <div>
                          <p className={`font-semibold ${p.amount < 0 ? "text-rose-600" : "text-emerald-700"}`}>{p.amount < 0 ? "−" : "+"}{vnd(Math.abs(p.amount))}</p>
                          <p className="text-xs text-slate-500">{p.note} · {p.method === "COD" ? "Tiền mặt" : "Chuyển khoản"}</p>
                          <p className="text-xs text-slate-400">{dateVN(p.createdAt)}{p.createdBy ? ` · ${p.createdBy.name}` : ""}</p>
                        </div>
                        {p.amount > 0 && order.paymentStatus !== "REFUNDED" && (
                          <form action={deletePayment}>
                            <input type="hidden" name="paymentId" value={p.id} />
                            <SubmitButton className="text-xs text-rose-600 hover:underline" confirm={`Xóa khoản thu ${vnd(p.amount)} (ghi nhầm)?`}>Xóa</SubmitButton>
                          </form>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {order.paidAmount > 0 && (
                <form action={refundOrder} className="flex gap-2 border-t border-slate-100 pt-3">
                  <input type="hidden" name="id" value={order.id} />
                  <input name="reason" maxLength={200} placeholder="Lý do hoàn tiền" className="input py-1.5 text-sm" />
                  <SubmitButton className="shrink-0 rounded-xl px-3 text-sm font-semibold text-rose-600 hover:bg-rose-50" confirm={`Ghi nhận hoàn lại ${vnd(order.paidAmount)} cho khách?`}>Hoàn tiền</SubmitButton>
                </form>
              )}
            </div>
          )}

          <div className="card space-y-1 p-5 text-sm">
            <p className="mb-1 font-bold text-navy-900">Khách hàng</p>
            <p className="font-semibold">{order.customerName}</p>
            <p><a href={`tel:${order.phone}`} className="text-navy-700">{order.phone}</a> · {order.email}</p>
            <p className="text-slate-600">{order.address}</p>
            {order.note && <p className="rounded-lg bg-amber-50 p-2 text-amber-900">Ghi chú: {order.note}</p>}
            <p className="pt-2 text-xs text-slate-400">Đặt lúc {dateVN(order.createdAt)}{order.dueDate ? ` · Hạn giao ${dayVN(order.dueDate)}` : ""}</p>
            {history.length > 0 && (
              <div className="pt-3">
                <p className="mb-1 font-semibold text-slate-700">Đơn trước của khách</p>
                <ul className="space-y-1">
                  {history.map((h) => (
                    <li key={h.id} className="flex justify-between gap-2">
                      <Link href={`/admin/don-hang/${h.id}`} className="text-navy-700 hover:underline">{h.code}</Link>
                      <span className="text-xs text-slate-500">{ORDER_STATUS[h.status].label}{showMoney ? ` · ${vnd(h.total)}` : ""}</span>
                    </li>
                  ))}
                </ul>
                <Link href={`/admin/don-hang?q=${encodeURIComponent(order.phone)}`} className="mt-2 inline-block text-xs font-semibold text-navy-700 hover:underline">Xem tất cả đơn của khách →</Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

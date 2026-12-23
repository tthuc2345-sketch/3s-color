import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, Download, FileText, Lock } from "lucide-react";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { dateVN, ORDER_STATUS, PAYMENT_STATUS, vnd } from "@/lib/format";
import type { OrderStatus } from "@prisma/client";

export const metadata: Metadata = { title: "Chi tiết đơn hàng", robots: { index: false } };

const FLOW: OrderStatus[] = ["PENDING", "CONFIRMED", "DESIGNING", "PRINTING", "SHIPPING", "COMPLETED"];

export default async function OrderDetail({ params, searchParams }: { params: Promise<{ code: string }>; searchParams: Promise<{ moi?: string }> }) {
  const { code } = await params;
  const { moi } = await searchParams;
  const user = await requireUser(`/tai-khoan/don-hang/${code}`);
  const order = await prisma.order.findFirst({
    where: { code, userId: user.id },
    include: { items: { include: { upload: true, product: { select: { slug: true } } } }, logs: { orderBy: { createdAt: "asc" } } },
  });
  if (!order) notFound();
  const s = await getSettings();

  const productIds = order.items.map((i) => i.productId).filter(Boolean) as string[];
  const grants = await prisma.downloadGrant.findMany({
    where: { userId: user.id, OR: [{ orderId: order.id }, { file: { productId: { in: productIds } } }] },
    include: { file: true },
  });
  const hasTemplates = await prisma.fileAsset.count({ where: { productId: { in: productIds }, kind: "TEMPLATE_SOURCE" } });
  const step = FLOW.indexOf(order.status);
  const qr =
    order.paymentMethod === "BANK_TRANSFER" && order.paymentStatus === "UNPAID" && order.status !== "CANCELLED"
      ? `https://img.vietqr.io/image/${encodeURIComponent(s.bankName)}-${encodeURIComponent(s.bankAccount)}-compact2.png?amount=${order.total}&addInfo=${order.code}&accountName=${encodeURIComponent(s.bankOwner)}`
      : null;

  return (
    <div className="space-y-6">
      {moi && (
        <div className="flex items-center gap-3 rounded-2xl bg-emerald-50 p-4 text-emerald-800">
          <CheckCircle2 /> <span>Đặt hàng thành công! Mã đơn của bạn là <b>{order.code}</b>.</span>
        </div>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold text-navy-900">Đơn hàng {order.code}</h1>
        <span className={`badge ${ORDER_STATUS[order.status].cls} text-sm`}>{ORDER_STATUS[order.status].label}</span>
      </div>

      {order.status !== "CANCELLED" && (
        <div className="card overflow-x-auto p-5">
          <ol className="flex min-w-[560px] items-center">
            {FLOW.map((st, i) => (
              <li key={st} className="flex flex-1 flex-col items-center text-center">
                <div className="flex w-full items-center">
                  <span className={`h-1 flex-1 ${i === 0 ? "invisible" : i <= step ? "bg-navy-900" : "bg-slate-200"}`} />
                  <span className={`grid h-8 w-8 place-items-center rounded-full text-xs font-bold ${i <= step ? "bg-navy-900 text-white" : "bg-slate-200 text-slate-500"}`}>{i + 1}</span>
                  <span className={`h-1 flex-1 ${i === FLOW.length - 1 ? "invisible" : i < step ? "bg-navy-900" : "bg-slate-200"}`} />
                </div>
                <span className={`mt-2 text-xs ${i <= step ? "font-semibold text-navy-900" : "text-slate-500"}`}>{ORDER_STATUS[st].label}</span>
              </li>
            ))}
          </ol>
        </div>
      )}

      {qr && (
        <div className="card grid items-center gap-5 p-5 sm:grid-cols-[200px_1fr]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={qr} alt="Mã QR chuyển khoản" className="w-full rounded-xl border border-slate-200" />
          <div className="space-y-1 text-sm">
            <p className="text-lg font-bold text-navy-900">Thanh toán chuyển khoản</p>
            <p>Ngân hàng: <b>{s.bankName}</b></p>
            <p>Số tài khoản: <b>{s.bankAccount}</b></p>
            <p>Chủ tài khoản: <b>{s.bankOwner}</b></p>
            <p>Số tiền: <b className="text-rose-600">{vnd(order.total)}</b></p>
            <p>Nội dung: <b>{order.code}</b></p>
            <p className="pt-2 text-slate-500">Đơn hàng sẽ được xác nhận khi 3S COLOR nhận được thanh toán.</p>
          </div>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="card overflow-x-auto">
          <table className="table-x min-w-[520px]">
            <thead>
              <tr><th>Sản phẩm</th><th>SL</th><th className="text-right">Đơn giá</th><th className="text-right">Thành tiền</th></tr>
            </thead>
            <tbody>
              {order.items.map((it) => (
                <tr key={it.id}>
                  <td>
                    {it.product ? <Link href={`/san-pham/${it.product.slug}`} className="font-semibold hover:underline">{it.productName}</Link> : <b>{it.productName}</b>}
                    <div className="text-xs text-slate-500">
                      {it.materialName && <span>{it.materialName} </span>}
                      {it.width && <span>· {it.width}×{it.height}cm </span>}
                      {it.note && <span>· {it.note}</span>}
                    </div>
                    {it.upload && (
                      <a href={`/api/files/${it.upload.id}`} className="mt-1 inline-flex items-center gap-1 text-xs text-navy-700 hover:underline"><FileText size={12} /> {it.upload.originalName}</a>
                    )}
                  </td>
                  <td>{it.quantity}</td>
                  <td className="text-right">{vnd(it.unitPrice)}</td>
                  <td className="text-right font-semibold">{vnd(it.lineTotal)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="space-y-4">
          <div className="card space-y-2 p-5 text-sm">
            <div className="flex justify-between"><span>Tạm tính</span><span>{vnd(order.subtotal)}</span></div>
            {order.discount > 0 && <div className="flex justify-between text-emerald-700"><span>Giảm giá {order.couponCode}</span><span>-{vnd(order.discount)}</span></div>}
            <div className="flex justify-between"><span>Vận chuyển</span><span>{order.shippingFee ? vnd(order.shippingFee) : "Miễn phí"}</span></div>
            <div className="flex justify-between border-t border-slate-100 pt-2 text-base font-bold"><span>Tổng</span><span className="text-rose-600">{vnd(order.total)}</span></div>
            <p className="pt-2 text-slate-500">{order.paymentMethod === "COD" ? "Thanh toán khi nhận hàng" : "Chuyển khoản"} · {PAYMENT_STATUS[order.paymentStatus]}</p>
          </div>
          <div className="card space-y-1 p-5 text-sm">
            <p className="mb-1 font-bold text-navy-900">Giao đến</p>
            <p>{order.customerName} · {order.phone}</p>
            <p className="text-slate-600">{order.address}</p>
            <p className="text-xs text-slate-400">Đặt lúc {dateVN(order.createdAt)}</p>
          </div>
        </div>
      </div>

      {(grants.length > 0 || hasTemplates > 0) && (
        <div className="card p-5">
          <h2 className="mb-3 text-lg font-bold text-navy-900">File thiết kế</h2>
          {grants.length ? (
            <ul className="space-y-2">
              {grants.map((g) => (
                <li key={g.id}>
                  <a href={`/api/files/${g.file.id}`} className="btn-outline"><Download size={16} /> {g.file.originalName}</a>
                </li>
              ))}
            </ul>
          ) : (
            <p className="flex items-center gap-2 text-sm text-slate-500"><Lock size={16} /> File sẽ được mở khóa sau khi đơn hàng được xác nhận thanh toán.</p>
          )}
        </div>
      )}

      {order.logs.length > 0 && (
        <div className="card p-5">
          <h2 className="mb-3 text-lg font-bold text-navy-900">Lịch sử đơn hàng</h2>
          <ul className="space-y-2 text-sm">
            {order.logs.map((l) => (
              <li key={l.id} className="flex gap-3"><span className="w-32 shrink-0 text-slate-400">{dateVN(l.createdAt)}</span><span><b>{ORDER_STATUS[l.status].label}</b>{l.note ? ` – ${l.note}` : ""}</span></li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

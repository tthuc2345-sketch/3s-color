"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { FileCheck2, ShoppingBag, TicketPercent, Trash2 } from "lucide-react";
import { cart, useCart } from "./cart-store";
import { useQuote } from "./useQuote";
import { vnd } from "@/lib/format";

export const COUPON_KEY = "td_coupon";

export default function CartView() {
  const items = useCart();
  const [coupon, setCoupon] = useState("");
  const [couponInput, setCouponInput] = useState("");
  const { quote, loading } = useQuote(items, coupon);
  useEffect(() => {
    try {
      const c = sessionStorage.getItem(COUPON_KEY) ?? "";
      setCoupon(c);
      setCouponInput(c);
    } catch {}
  }, []);

  if (!items.length)
    return (
      <div className="card flex flex-col items-center gap-4 p-14 text-center">
        <ShoppingBag size={56} className="text-navy-200" />
        <p className="text-lg font-semibold">Giỏ hàng đang trống</p>
        <Link href="/dich-vu-in-an" className="btn-primary">Khám phá sản phẩm</Link>
      </div>
    );

  const hasError = quote?.lines.some((l) => !l.ok);

  function applyCoupon(code: string) {
    const c = code.trim().toUpperCase();
    setCoupon(c);
    try {
      if (c) sessionStorage.setItem(COUPON_KEY, c);
      else sessionStorage.removeItem(COUPON_KEY);
    } catch {}
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
      <div className="space-y-3">
        {items.map((it, idx) => {
          const line = quote?.lines[idx];
          return (
            <div key={it.key} className="card flex gap-4 p-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {it.image && <img src={it.image} alt="" className="h-24 w-24 shrink-0 rounded-xl object-cover" />}
              <div className="min-w-0 flex-1">
                <Link href={`/san-pham/${it.slug}`} className="font-bold text-slate-900 hover:text-navy-700">{it.name}</Link>
                <div className="mt-1 space-y-0.5 text-xs text-slate-500">
                  {it.materialName && <p>Chất liệu: {it.materialName}</p>}
                  {it.width && it.height && <p>Kích thước: {it.width} × {it.height} cm</p>}
                  {it.uploadName && <p className="flex items-center gap-1 text-emerald-700"><FileCheck2 size={13} /> {it.uploadName}</p>}
                  {it.note && <p>Ghi chú: {it.note}</p>}
                </div>
                {line && !line.ok && <p className="mt-1 text-sm text-rose-600">{line.error}</p>}
                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-1">
                    <button onClick={() => cart.update(it.key, { quantity: Math.max(1, it.quantity - 1) })} className="h-8 w-8 rounded-lg border border-slate-300 hover:bg-slate-50" aria-label="Giảm">−</button>
                    <input type="number" min={1} value={it.quantity} onChange={(e) => cart.update(it.key, { quantity: Math.max(1, Math.floor(Number(e.target.value) || 1)) })} className="h-8 w-16 rounded-lg border border-slate-300 text-center text-sm" aria-label="Số lượng" />
                    <button onClick={() => cart.update(it.key, { quantity: it.quantity + 1 })} className="h-8 w-8 rounded-lg border border-slate-300 hover:bg-slate-50" aria-label="Tăng">+</button>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-slate-500">{vnd(line?.unitPrice ?? it.unitPrice)} / sp</p>
                    <p className="font-bold text-rose-600">{vnd(line?.lineTotal ?? it.unitPrice * it.quantity)}</p>
                  </div>
                </div>
              </div>
              <button onClick={() => cart.remove(it.key)} className="self-start rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600" aria-label="Xóa"><Trash2 size={18} /></button>
            </div>
          );
        })}
      </div>

      <aside className="card h-fit space-y-4 p-5 lg:sticky lg:top-36">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            applyCoupon(couponInput);
          }}
          className="flex gap-2"
        >
          <div className="relative flex-1">
            <TicketPercent size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input value={couponInput} onChange={(e) => setCouponInput(e.target.value)} placeholder="Mã giảm giá" className="input pl-9 uppercase" aria-label="Mã giảm giá" />
          </div>
          <button className="btn-outline">Áp dụng</button>
        </form>
        {quote?.couponError && <p className="text-sm text-rose-600">{quote.couponError}</p>}
        {quote?.couponCode && (
          <p className="flex items-center justify-between text-sm text-emerald-700">
            Đã áp dụng mã <b>{quote.couponCode}</b>
            <button onClick={() => { applyCoupon(""); setCouponInput(""); }} className="text-xs text-slate-500 underline">Bỏ</button>
          </p>
        )}
        <dl className="space-y-2 border-t border-slate-100 pt-4 text-sm">
          <div className="flex justify-between"><dt>Tạm tính</dt><dd>{quote ? vnd(quote.subtotal) : "…"}</dd></div>
          {!!quote?.discount && <div className="flex justify-between text-emerald-700"><dt>Giảm giá</dt><dd>-{vnd(quote.discount)}</dd></div>}
          <div className="flex justify-between"><dt>Phí vận chuyển</dt><dd>{quote ? (quote.shippingFee ? vnd(quote.shippingFee) : "Miễn phí") : "…"}</dd></div>
          <div className="flex justify-between border-t border-slate-100 pt-3 text-base font-bold"><dt>Tổng cộng</dt><dd className="text-rose-600">{quote ? vnd(quote.total) : "…"}</dd></div>
        </dl>
        <Link href="/thanh-toan" aria-disabled={hasError || loading} className={`btn-primary w-full ${hasError ? "pointer-events-none opacity-50" : ""}`}>Tiến hành thanh toán</Link>
        {hasError && <p className="text-xs text-rose-600">Vui lòng xử lý các sản phẩm lỗi trước khi thanh toán.</p>}
      </aside>
    </div>
  );
}

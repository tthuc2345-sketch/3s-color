"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Banknote, Landmark } from "lucide-react";
import { cart, useCart } from "./cart-store";
import { toPayload, useQuote } from "./useQuote";
import { COUPON_KEY } from "./CartView";
import { vnd } from "@/lib/format";

type Defaults = { name: string; phone: string; email: string; address: string };

export default function CheckoutForm({ defaults }: { defaults: Defaults }) {
  const items = useCart();
  const [coupon, setCoupon] = useState("");
  const [method, setMethod] = useState<"COD" | "BANK_TRANSFER">("BANK_TRANSFER");
  const [state, setState] = useState({ busy: false, err: "" });
  const { quote } = useQuote(items, coupon);

  useEffect(() => {
    try {
      setCoupon(sessionStorage.getItem(COUPON_KEY) ?? "");
    } catch {}
  }, []);

  if (!items.length)
    return (
      <div className="card p-10 text-center">
        <p className="mb-4">Giỏ hàng trống.</p>
        <Link href="/" className="btn-primary">Về trang chủ</Link>
      </div>
    );

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = Object.fromEntries(new FormData(e.currentTarget));
    setState({ busy: true, err: "" });
    const res = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...fd, paymentMethod: method, couponCode: quote?.couponCode ?? null, items: toPayload(items) }),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) return setState({ busy: false, err: json.error || "Đặt hàng thất bại" });
    cart.clear();
    try {
      sessionStorage.removeItem(COUPON_KEY);
    } catch {}
    window.location.href = `/tai-khoan/don-hang/${json.code}?moi=1`;
  }

  return (
    <form onSubmit={submit} className="grid gap-6 lg:grid-cols-[1fr_380px]">
      <div className="space-y-6">
        <section className="card grid gap-4 p-6 sm:grid-cols-2">
          <h2 className="text-lg font-bold text-navy-900 sm:col-span-2">Thông tin nhận hàng</h2>
          <div>
            <label className="label" htmlFor="o-name">Họ tên *</label>
            <input id="o-name" name="customerName" required maxLength={100} defaultValue={defaults.name} className="input" />
          </div>
          <div>
            <label className="label" htmlFor="o-phone">Số điện thoại *</label>
            <input id="o-phone" name="phone" required pattern="[0-9+ ]{9,15}" defaultValue={defaults.phone} className="input" />
          </div>
          <div className="sm:col-span-2">
            <label className="label" htmlFor="o-email">Email *</label>
            <input id="o-email" name="email" type="email" required defaultValue={defaults.email} className="input" />
          </div>
          <div className="sm:col-span-2">
            <label className="label" htmlFor="o-address">Địa chỉ nhận hàng *</label>
            <input id="o-address" name="address" required maxLength={300} defaultValue={defaults.address} className="input" />
          </div>
          <div className="sm:col-span-2">
            <label className="label" htmlFor="o-note">Ghi chú đơn hàng</label>
            <textarea id="o-note" name="note" maxLength={1000} rows={3} className="input" />
          </div>
        </section>
        <section className="card space-y-3 p-6">
          <h2 className="text-lg font-bold text-navy-900">Phương thức thanh toán</h2>
          {[
            { v: "BANK_TRANSFER" as const, icon: Landmark, t: "Chuyển khoản ngân hàng (VietQR)", d: "Quét mã QR sau khi đặt hàng. Đơn được xử lý ngay khi nhận tiền." },
            { v: "COD" as const, icon: Banknote, t: "Thanh toán khi nhận hàng (COD)", d: "Áp dụng cho sản phẩm in giao tận nơi." },
          ].map((m) => (
            <label key={m.v} className={`flex cursor-pointer gap-3 rounded-xl border p-4 transition ${method === m.v ? "border-navy-900 bg-navy-50" : "border-slate-200 hover:border-navy-300"}`}>
              <input type="radio" name="pm" checked={method === m.v} onChange={() => setMethod(m.v)} className="mt-1 accent-navy-900" />
              <m.icon className="shrink-0 text-navy-700" />
              <span><b className="block text-sm">{m.t}</b><span className="text-xs text-slate-500">{m.d}</span></span>
            </label>
          ))}
        </section>
      </div>
      <aside className="card h-fit space-y-3 p-5 lg:sticky lg:top-36">
        <h2 className="text-lg font-bold text-navy-900">Đơn hàng ({items.length})</h2>
        <ul className="max-h-72 space-y-2 overflow-y-auto text-sm">
          {items.map((it, idx) => (
            <li key={it.key} className="flex justify-between gap-3">
              <span className="min-w-0">
                <span className="line-clamp-1 font-medium">{it.name}</span>
                <span className="text-xs text-slate-500">x{it.quantity}{it.materialName ? ` · ${it.materialName}` : ""}{it.width ? ` · ${it.width}×${it.height}cm` : ""}</span>
                {quote?.lines[idx] && !quote.lines[idx].ok && <span className="block text-xs text-rose-600">{quote.lines[idx].error}</span>}
              </span>
              <span className="shrink-0 font-semibold">{vnd(quote?.lines[idx]?.lineTotal ?? it.unitPrice * it.quantity)}</span>
            </li>
          ))}
        </ul>
        <dl className="space-y-2 border-t border-slate-100 pt-3 text-sm">
          <div className="flex justify-between"><dt>Tạm tính</dt><dd>{quote ? vnd(quote.subtotal) : "…"}</dd></div>
          {!!quote?.discount && <div className="flex justify-between text-emerald-700"><dt>Giảm giá ({quote.couponCode})</dt><dd>-{vnd(quote.discount)}</dd></div>}
          <div className="flex justify-between"><dt>Vận chuyển</dt><dd>{quote ? (quote.shippingFee ? vnd(quote.shippingFee) : "Miễn phí") : "…"}</dd></div>
          <div className="flex justify-between border-t border-slate-100 pt-3 text-base font-bold"><dt>Tổng thanh toán</dt><dd className="text-rose-600">{quote ? vnd(quote.total) : "…"}</dd></div>
        </dl>
        {state.err && <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{state.err}</p>}
        <button disabled={state.busy || !quote || quote.lines.some((l) => !l.ok)} className="btn-primary w-full">{state.busy ? "Đang đặt hàng…" : "Xác nhận đặt hàng"}</button>
        <Link href="/gio-hang" className="block text-center text-sm text-slate-500 hover:underline">← Quay lại giỏ hàng</Link>
      </aside>
    </form>
  );
}

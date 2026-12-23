"use client";
import { useState } from "react";
import { ArrowRight, CheckCircle2 } from "lucide-react";

/** Form báo giá nhanh ở trang chủ – gửi vào mục "Yêu cầu báo giá" của trang quản trị */
export default function QuickQuoteForm({ services }: { services: string[] }) {
  const [state, setState] = useState<{ busy: boolean; err: string; ok: boolean }>({ busy: false, err: "", ok: false });

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    const get = (k: string) => String(f.get(k) ?? "").trim();
    const description = [
      "Yêu cầu báo giá nhanh từ trang chủ.",
      get("quantity") && `Số lượng dự kiến: ${get("quantity")}`,
      get("details") && `Chi tiết: ${get("details")}`,
    ].filter(Boolean).join("\n");
    setState({ busy: true, err: "", ok: false });
    const res = await fetch("/api/design-requests", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: get("name"), phone: get("phone"), service: get("service") || "Khác", description }),
    }).catch(() => null);
    const json = res ? await res.json().catch(() => ({})) : {};
    if (!res?.ok) return setState({ busy: false, err: json.error || "Không gửi được, vui lòng thử lại hoặc gọi hotline", ok: false });
    form.reset();
    setState({ busy: false, err: "", ok: true });
  }

  if (state.ok)
    return (
      <div className="flex flex-col items-center gap-3 rounded-3xl bg-white p-10 text-center shadow-xl">
        <CheckCircle2 size={48} className="text-emerald-500" />
        <p className="text-lg font-bold text-navy-900">Đã nhận yêu cầu của bạn!</p>
        <p className="text-slate-600">3S COLOR sẽ gọi lại tư vấn và gửi báo giá trong giờ làm việc.</p>
        <button onClick={() => setState({ busy: false, err: "", ok: false })} className="btn-outline">Gửi yêu cầu khác</button>
      </div>
    );

  return (
    <form onSubmit={submit} className="grid gap-3 rounded-3xl bg-white p-5 shadow-xl sm:grid-cols-2 sm:p-6">
      <input name="name" required minLength={2} maxLength={100} placeholder="Họ và tên *" aria-label="Họ và tên" className="input" />
      <input name="phone" required pattern="[0-9+ ]{9,15}" inputMode="tel" placeholder="Số điện thoại / Zalo *" aria-label="Số điện thoại hoặc Zalo" className="input" />
      <select name="service" defaultValue="" aria-label="Sản phẩm quan tâm" className="input">
        <option value="">Sản phẩm quan tâm</option>
        {services.map((s) => <option key={s}>{s}</option>)}
        <option>Khác</option>
      </select>
      <input name="quantity" maxLength={50} placeholder="Số lượng dự kiến" aria-label="Số lượng dự kiến" className="input" />
      <textarea name="details" maxLength={2000} rows={3} placeholder="Kích thước, chất liệu, thời gian cần hàng…" aria-label="Chi tiết yêu cầu" className="input sm:col-span-2" />
      {state.err && <p className="text-sm text-rose-600 sm:col-span-2">{state.err}</p>}
      <button disabled={state.busy} className="btn w-full justify-center bg-accent font-bold text-navy-900 shadow-md hover:-translate-y-0.5 hover:shadow-lg disabled:opacity-60 sm:col-span-2">
        {state.busy ? "Đang gửi…" : <>Gửi yêu cầu báo giá <ArrowRight size={16} /></>}
      </button>
    </form>
  );
}

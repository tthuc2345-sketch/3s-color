"use client";
import { useState } from "react";
import { CheckCircle2, Send } from "lucide-react";
import FileUploader, { type Uploaded } from "@/components/product/FileUploader";

export default function DesignRequestForm({ services, defaults }: { services: string[]; defaults?: { name?: string; phone?: string; email?: string } }) {
  const [file, setFile] = useState<Uploaded | null>(null);
  const [state, setState] = useState<{ busy: boolean; err: string; ok: boolean }>({ busy: false, err: "", ok: false });

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    setState({ busy: true, err: "", ok: false });
    const res = await fetch("/api/design-requests", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...data, fileId: file?.id }),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) return setState({ busy: false, err: json.error || "Gửi thất bại", ok: false });
    form.reset();
    setFile(null);
    setState({ busy: false, err: "", ok: true });
  }

  if (state.ok)
    return (
      <div className="card flex flex-col items-center gap-3 p-10 text-center">
        <CheckCircle2 size={48} className="text-emerald-500" />
        <p className="text-lg font-bold text-navy-900">Đã gửi yêu cầu thành công!</p>
        <p className="text-slate-600">3S COLOR sẽ liên hệ lại với bạn trong thời gian sớm nhất.</p>
        <button onClick={() => setState({ busy: false, err: "", ok: false })} className="btn-outline">Gửi yêu cầu khác</button>
      </div>
    );

  return (
    <form onSubmit={submit} className="card grid gap-4 p-6 sm:grid-cols-2">
      <div>
        <label className="label" htmlFor="r-name">Họ tên *</label>
        <input id="r-name" name="name" required maxLength={100} defaultValue={defaults?.name} className="input" />
      </div>
      <div>
        <label className="label" htmlFor="r-phone">Số điện thoại *</label>
        <input id="r-phone" name="phone" required pattern="[0-9+ ]{9,15}" defaultValue={defaults?.phone} className="input" />
      </div>
      <div>
        <label className="label" htmlFor="r-email">Email</label>
        <input id="r-email" name="email" type="email" defaultValue={defaults?.email} className="input" />
      </div>
      <div>
        <label className="label" htmlFor="r-service">Dịch vụ *</label>
        <select id="r-service" name="service" required className="input">
          {services.map((s) => (
            <option key={s}>{s}</option>
          ))}
          <option>Khác</option>
        </select>
      </div>
      <div className="sm:col-span-2">
        <label className="label" htmlFor="r-desc">Mô tả yêu cầu *</label>
        <textarea id="r-desc" name="description" required minLength={10} maxLength={3000} rows={4} className="input" placeholder="Ngành nghề, phong cách, màu sắc, kích thước, số lượng…" />
      </div>
      <div>
        <label className="label" htmlFor="r-budget">Ngân sách dự kiến</label>
        <input id="r-budget" name="budget" maxLength={100} className="input" placeholder="VD: 2 – 3 triệu" />
      </div>
      <div>
        <label className="label" htmlFor="r-deadline">Thời hạn mong muốn</label>
        <input id="r-deadline" name="deadline" maxLength={100} className="input" placeholder="VD: 1 tuần" />
      </div>
      <div className="sm:col-span-2">
        <span className="label">File tham khảo / file thiết kế</span>
        <FileUploader value={file} onChange={setFile} />
      </div>
      {state.err && <p className="text-sm text-rose-600 sm:col-span-2">{state.err}</p>}
      <div className="sm:col-span-2">
        <button disabled={state.busy} className="btn-primary w-full sm:w-auto"><Send size={16} /> {state.busy ? "Đang gửi…" : "Gửi yêu cầu"}</button>
      </div>
    </form>
  );
}

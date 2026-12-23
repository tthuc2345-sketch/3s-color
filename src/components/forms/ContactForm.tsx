"use client";
import { useState } from "react";
import { Send } from "lucide-react";

export default function ContactForm() {
  const [state, setState] = useState({ busy: false, msg: "", err: "" });
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setState({ busy: true, msg: "", err: "" });
    const res = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(Object.fromEntries(new FormData(form))),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) return setState({ busy: false, msg: "", err: json.error || "Gửi thất bại" });
    form.reset();
    setState({ busy: false, msg: "Cảm ơn bạn! Chúng tôi sẽ phản hồi sớm.", err: "" });
  }
  return (
    <form onSubmit={submit} className="card space-y-4 p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="c-name">Họ tên *</label>
          <input id="c-name" name="name" required maxLength={100} className="input" />
        </div>
        <div>
          <label className="label" htmlFor="c-phone">Số điện thoại *</label>
          <input id="c-phone" name="phone" required pattern="[0-9+ ]{9,15}" className="input" />
        </div>
      </div>
      <div>
        <label className="label" htmlFor="c-email">Email</label>
        <input id="c-email" name="email" type="email" className="input" />
      </div>
      <div>
        <label className="label" htmlFor="c-msg">Nội dung *</label>
        <textarea id="c-msg" name="message" required minLength={5} maxLength={3000} rows={5} className="input" />
      </div>
      {state.err && <p className="text-sm text-rose-600">{state.err}</p>}
      {state.msg && <p className="text-sm font-medium text-emerald-600">{state.msg}</p>}
      <button disabled={state.busy} className="btn-primary"><Send size={16} /> {state.busy ? "Đang gửi…" : "Gửi tin nhắn"}</button>
    </form>
  );
}

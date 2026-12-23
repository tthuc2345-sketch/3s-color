"use client";
import { useState } from "react";

export default function ProfileForm({ defaults }: { defaults: { name: string; phone: string; address: string; email: string } }) {
  const [state, setState] = useState({ busy: false, msg: "", err: "" });
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setState({ busy: true, msg: "", err: "" });
    const res = await fetch("/api/account", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(Object.fromEntries(new FormData(form))),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) return setState({ busy: false, msg: "", err: json.error || "Cập nhật thất bại" });
    (form.elements.namedItem("currentPassword") as HTMLInputElement).value = "";
    (form.elements.namedItem("newPassword") as HTMLInputElement).value = "";
    setState({ busy: false, msg: "Đã lưu thay đổi", err: "" });
  }
  return (
    <form onSubmit={submit} className="card grid gap-4 p-6 sm:grid-cols-2">
      <div>
        <label className="label" htmlFor="p-name">Họ tên</label>
        <input id="p-name" name="name" required maxLength={100} defaultValue={defaults.name} className="input" />
      </div>
      <div>
        <label className="label" htmlFor="p-phone">Số điện thoại</label>
        <input id="p-phone" name="phone" pattern="[0-9+ ]{9,15}" defaultValue={defaults.phone} className="input" />
      </div>
      <div className="sm:col-span-2">
        <label className="label" htmlFor="p-email">Email</label>
        <input id="p-email" value={defaults.email} disabled className="input bg-slate-50" />
      </div>
      <div className="sm:col-span-2">
        <label className="label" htmlFor="p-address">Địa chỉ</label>
        <input id="p-address" name="address" maxLength={300} defaultValue={defaults.address} className="input" />
      </div>
      <p className="font-semibold text-navy-900 sm:col-span-2">Đổi mật khẩu (không bắt buộc)</p>
      <div>
        <label className="label" htmlFor="p-cur">Mật khẩu hiện tại</label>
        <input id="p-cur" name="currentPassword" type="password" autoComplete="current-password" className="input" />
      </div>
      <div>
        <label className="label" htmlFor="p-new">Mật khẩu mới</label>
        <input id="p-new" name="newPassword" type="password" minLength={8} autoComplete="new-password" className="input" />
      </div>
      {state.err && <p className="text-sm text-rose-600 sm:col-span-2">{state.err}</p>}
      {state.msg && <p className="text-sm font-medium text-emerald-600 sm:col-span-2">{state.msg}</p>}
      <div className="sm:col-span-2">
        <button disabled={state.busy} className="btn-primary">{state.busy ? "Đang lưu…" : "Lưu thay đổi"}</button>
      </div>
    </form>
  );
}

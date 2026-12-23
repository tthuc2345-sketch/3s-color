"use client";
import Link from "next/link";
import { useState } from "react";

function safeNext(n: string | null) {
  return n && n.startsWith("/") && !n.startsWith("//") ? n : "/";
}

export default function AuthForm({ mode, next }: { mode: "login" | "register"; next: string | null }) {
  const [state, setState] = useState({ busy: false, err: "" });
  const isLogin = mode === "login";

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    if (!isLogin && data.password !== data.confirm) return setState({ busy: false, err: "Mật khẩu nhập lại không khớp" });
    setState({ busy: true, err: "" });
    const res = await fetch(`/api/auth/${isLogin ? "login" : "register"}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) return setState({ busy: false, err: json.error || "Có lỗi xảy ra" });
    window.location.href = json.staff && safeNext(next) === "/" ? "/admin" : safeNext(next);
  }

  return (
    <form onSubmit={submit} className="card space-y-4 p-6 sm:p-8">
      {!isLogin && (
        <>
          <div>
            <label className="label" htmlFor="a-name">Họ tên</label>
            <input id="a-name" name="name" required maxLength={100} className="input" autoComplete="name" />
          </div>
          <div>
            <label className="label" htmlFor="a-phone">Số điện thoại</label>
            <input id="a-phone" name="phone" required pattern="[0-9+ ]{9,15}" className="input" autoComplete="tel" />
          </div>
        </>
      )}
      <div>
        <label className="label" htmlFor="a-email">Email</label>
        <input id="a-email" name="email" type="email" required className="input" autoComplete="email" />
      </div>
      <div>
        <label className="label" htmlFor="a-pw">Mật khẩu</label>
        <input id="a-pw" name="password" type="password" required minLength={isLogin ? 1 : 8} className="input" autoComplete={isLogin ? "current-password" : "new-password"} />
        {!isLogin && <p className="mt-1 text-xs text-slate-500">Tối thiểu 8 ký tự, gồm chữ và số.</p>}
      </div>
      {!isLogin && (
        <div>
          <label className="label" htmlFor="a-confirm">Nhập lại mật khẩu</label>
          <input id="a-confirm" name="confirm" type="password" required className="input" autoComplete="new-password" />
        </div>
      )}
      {state.err && <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{state.err}</p>}
      <button disabled={state.busy} className="btn-primary w-full">{state.busy ? "Đang xử lý…" : isLogin ? "Đăng nhập" : "Tạo tài khoản"}</button>
      <p className="text-center text-sm text-slate-600">
        {isLogin ? "Chưa có tài khoản? " : "Đã có tài khoản? "}
        <Link href={`/${isLogin ? "dang-ky" : "dang-nhap"}${next ? `?next=${encodeURIComponent(next)}` : ""}`} className="font-semibold text-navy-700 hover:underline">
          {isLogin ? "Đăng ký ngay" : "Đăng nhập"}
        </Link>
      </p>
    </form>
  );
}

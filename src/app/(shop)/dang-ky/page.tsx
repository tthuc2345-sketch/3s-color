import type { Metadata } from "next";
import AuthForm from "@/components/forms/AuthForm";

export const metadata: Metadata = { title: "Đăng ký tài khoản", robots: { index: false } };

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  return (
    <div className="container-x max-w-md py-14">
      <h1 className="mb-2 text-center text-3xl font-extrabold text-navy-900">Tạo tài khoản</h1>
      <p className="mb-6 text-center text-slate-600">Theo dõi đơn hàng và tải file thiết kế dễ dàng.</p>
      <AuthForm mode="register" next={next ?? null} />
    </div>
  );
}

import type { Metadata } from "next";
import AuthForm from "@/components/forms/AuthForm";

export const metadata: Metadata = { title: "Đăng nhập", robots: { index: false } };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  return (
    <div className="container-x max-w-md py-14">
      <h1 className="mb-6 text-center text-3xl font-extrabold text-navy-900">Đăng nhập</h1>
      <AuthForm mode="login" next={next ?? null} />
    </div>
  );
}

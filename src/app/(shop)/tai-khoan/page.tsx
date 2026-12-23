import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";
import ProfileForm from "@/components/forms/ProfileForm";

export const metadata: Metadata = { title: "Tài khoản", robots: { index: false } };

export default async function AccountPage() {
  const u = await requireUser("/tai-khoan");
  return (
    <div>
      <h1 className="mb-5 text-2xl font-extrabold text-navy-900">Thông tin tài khoản</h1>
      <ProfileForm defaults={{ name: u.name, phone: u.phone ?? "", address: u.address ?? "", email: u.email }} />
    </div>
  );
}

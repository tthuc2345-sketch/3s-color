import type { Metadata } from "next";
import CheckoutForm from "@/components/cart/CheckoutForm";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Thanh toán", robots: { index: false } };

export default async function CheckoutPage() {
  const user = await requireUser("/thanh-toan");
  return (
    <div className="container-x py-10">
      <h1 className="mb-6 text-3xl font-extrabold text-navy-900">Thanh toán</h1>
      <CheckoutForm defaults={{ name: user.name, phone: user.phone ?? "", email: user.email, address: user.address ?? "" }} />
    </div>
  );
}

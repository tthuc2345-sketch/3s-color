import type { Metadata } from "next";
import CartView from "@/components/cart/CartView";

export const metadata: Metadata = { title: "Giỏ hàng", robots: { index: false } };

export default function CartPage() {
  return (
    <div className="container-x py-10">
      <h1 className="mb-6 text-3xl font-extrabold text-navy-900">Giỏ hàng</h1>
      <CartView />
    </div>
  );
}

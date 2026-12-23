import Link from "next/link";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import ProductForm from "@/components/admin/ProductForm";

export const metadata = { title: "Thêm sản phẩm" };

export default async function NewProduct() {
  await requirePermission("products");
  const [categories, materials] = await Promise.all([prisma.category.findMany({ orderBy: { sortOrder: "asc" } }), prisma.material.findMany({ orderBy: { sortOrder: "asc" } })]);
  return (
    <div className="max-w-5xl space-y-5">
      <Link href="/admin/san-pham" className="text-sm text-slate-500 hover:underline">← Danh sách sản phẩm</Link>
      <h1 className="text-2xl font-extrabold text-navy-900">Thêm sản phẩm / mẫu thiết kế</h1>
      <ProductForm product={null} categories={categories} materials={materials} />
    </div>
  );
}

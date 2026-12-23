import Link from "next/link";
import { Plus } from "lucide-react";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { vnd } from "@/lib/format";
import { deleteProduct } from "../actions";
import { SubmitButton } from "@/components/admin/ui";

export const metadata = { title: "Sản phẩm" };

const MODE = { FIXED: "Giá cố định", AREA: "Theo m²", UNIT: "Theo sản phẩm" };

export default async function AdminProducts({ searchParams }: { searchParams: Promise<{ q?: string; cat?: string }> }) {
  await requirePermission("products");
  const { q, cat } = await searchParams;
  const where: Prisma.ProductWhereInput = {
    ...(q ? { OR: [{ name: { contains: q, mode: "insensitive" } }, { sku: { contains: q, mode: "insensitive" } }] } : {}),
    ...(cat ? { categoryId: cat } : {}),
  };
  const [products, categories] = await Promise.all([
    prisma.product.findMany({ where, orderBy: { updatedAt: "desc" }, include: { category: true, images: { take: 1, orderBy: { sortOrder: "asc" } }, _count: { select: { sourceFiles: true } } } }),
    prisma.category.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold text-navy-900">Sản phẩm & mẫu thiết kế ({products.length})</h1>
        <Link href="/admin/san-pham/moi" className="btn-primary"><Plus size={16} /> Thêm sản phẩm</Link>
      </div>
      <form className="card flex flex-wrap gap-3 p-4">
        <input name="q" defaultValue={q} placeholder="Tìm theo tên, SKU…" className="input max-w-xs" />
        <select name="cat" defaultValue={cat ?? ""} className="input max-w-xs">
          <option value="">Tất cả danh mục</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <button className="btn-outline">Lọc</button>
      </form>
      <div className="card overflow-x-auto">
        <table className="table-x min-w-[820px]">
          <thead><tr><th>Sản phẩm</th><th>Danh mục</th><th>Cách tính giá</th><th>Giá cơ bản</th><th>File nguồn</th><th>Trạng thái</th><th></th></tr></thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id} className="hover:bg-slate-50">
                <td>
                  <div className="flex items-center gap-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {p.images[0] && <img src={p.images[0].url} alt="" className="h-11 w-11 rounded-lg object-cover" />}
                    <div>
                      <Link href={`/admin/san-pham/${p.id}`} className="font-semibold text-navy-800 hover:underline">{p.name}</Link>
                      {p.sku && <p className="text-xs text-slate-400">{p.sku}</p>}
                    </div>
                  </div>
                </td>
                <td>{p.category.name}</td>
                <td>{MODE[p.pricingMode]}</td>
                <td>{vnd(p.basePrice)}</td>
                <td>{p._count.sourceFiles}</td>
                <td>
                  <span className={`badge ${p.isActive ? "bg-emerald-100 text-emerald-800" : "bg-slate-200 text-slate-600"}`}>{p.isActive ? "Đang bán" : "Ẩn"}</span>
                  {p.isFeatured && <span className="badge ml-1 bg-amber-100 text-amber-800">Nổi bật</span>}
                </td>
                <td className="whitespace-nowrap text-right">
                  <Link href={`/admin/san-pham/${p.id}`} className="btn-ghost px-3 py-1.5">Sửa</Link>
                  <form action={deleteProduct} className="inline">
                    <input type="hidden" name="id" value={p.id} />
                    <SubmitButton className="btn px-3 py-1.5 text-rose-600 hover:bg-rose-50" confirm={`Xóa sản phẩm "${p.name}"?`}>Xóa</SubmitButton>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

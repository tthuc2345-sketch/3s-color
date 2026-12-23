import Link from "next/link";
import { notFound } from "next/navigation";
import { Download, ExternalLink } from "lucide-react";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import ProductForm from "@/components/admin/ProductForm";
import { SubmitButton } from "@/components/admin/ui";
import { deleteProductImage, deleteSourceFile } from "../../actions";

export const metadata = { title: "Sửa sản phẩm" };

export default async function EditProduct({ params }: { params: Promise<{ id: string }> }) {
  await requirePermission("products");
  const { id } = await params;
  const [product, categories, materials] = await Promise.all([
    prisma.product.findUnique({
      where: { id },
      include: { materials: true, images: { orderBy: { sortOrder: "asc" } }, sourceFiles: { include: { _count: { select: { grants: true } } } } },
    }),
    prisma.category.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.material.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);
  if (!product) notFound();
  return (
    <div className="max-w-5xl space-y-5">
      <Link href="/admin/san-pham" className="text-sm text-slate-500 hover:underline">← Danh sách sản phẩm</Link>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold text-navy-900">{product.name}</h1>
        <Link href={`/san-pham/${product.slug}`} target="_blank" className="btn-ghost"><ExternalLink size={16} /> Xem trên web</Link>
      </div>

      <div className="card p-5">
        <p className="mb-3 font-bold text-navy-900">Ảnh sản phẩm ({product.images.length})</p>
        <div className="flex flex-wrap gap-3">
          {product.images.map((img) => (
            <div key={img.id} className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img.url} alt="" className="h-28 w-28 rounded-xl object-cover" />
              <form action={deleteProductImage} className="absolute right-1 top-1">
                <input type="hidden" name="id" value={img.id} />
                <SubmitButton className="rounded-lg bg-white/90 px-2 py-0.5 text-xs font-semibold text-rose-600 shadow" confirm="Xóa ảnh này?">Xóa</SubmitButton>
              </form>
            </div>
          ))}
        </div>
      </div>

      {product.sourceFiles.length > 0 && (
        <div className="card p-5">
          <p className="mb-3 font-bold text-navy-900">File thiết kế nguồn (riêng tư)</p>
          <ul className="space-y-2 text-sm">
            {product.sourceFiles.map((f) => (
              <li key={f.id} className="flex flex-wrap items-center gap-3">
                <a href={`/api/files/${f.id}`} className="flex items-center gap-1 font-medium text-navy-700 hover:underline"><Download size={14} /> {f.originalName}</a>
                <span className="text-slate-400">{(f.size / 1024).toFixed(0)} KB · {f._count.grants} lượt cấp quyền</span>
                <form action={deleteSourceFile}>
                  <input type="hidden" name="id" value={f.id} />
                  <SubmitButton className="text-xs text-rose-600 hover:underline" confirm="Xóa file nguồn? Khách đã mua sẽ không tải được nữa.">Xóa</SubmitButton>
                </form>
              </li>
            ))}
          </ul>
        </div>
      )}

      <ProductForm product={product} categories={categories} materials={materials} />
    </div>
  );
}

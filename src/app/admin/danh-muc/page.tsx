import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { SubmitButton } from "@/components/admin/ui";
import { deleteCategory, saveCategory } from "../actions";
import type { Category } from "@prisma/client";

export const metadata = { title: "Danh mục" };

const TYPES = { DESIGN: "Dịch vụ thiết kế", PRINT: "Dịch vụ in ấn", TEMPLATE: "Kho mẫu" };

function Row({ c }: { c: Category | null }) {
  return (
    <form action={saveCategory} className="grid items-end gap-3 border-b border-slate-100 p-4 md:grid-cols-[1.3fr_1fr_1fr_80px_1.4fr_auto]">
      {c && <input type="hidden" name="id" value={c.id} />}
      <div>
        <label className="label">Tên</label>
        <input name="name" required defaultValue={c?.name} className="input" />
      </div>
      <div>
        <label className="label">Slug</label>
        <input name="slug" defaultValue={c?.slug} placeholder="tự tạo" className="input" />
      </div>
      <div>
        <label className="label">Nhóm</label>
        <select name="type" defaultValue={c?.type ?? "DESIGN"} className="input">
          {Object.entries(TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
      </div>
      <div>
        <label className="label">Thứ tự</label>
        <input name="sortOrder" type="number" defaultValue={c?.sortOrder ?? 0} className="input" />
      </div>
      <div>
        <label className="label">Mô tả</label>
        <input name="description" defaultValue={c?.description ?? ""} className="input" />
      </div>
      <div className="flex items-center gap-2">
        <label className="flex items-center gap-1 text-xs"><input type="checkbox" name="isActive" defaultChecked={c?.isActive ?? true} className="accent-navy-900" /> Hiện</label>
        <SubmitButton className="btn-primary px-3 py-2">{c ? "Lưu" : "Thêm"}</SubmitButton>
      </div>
      <div className="md:col-span-6">
        <label className="label">Ảnh đại diện {c?.image && <a href={c.image} target="_blank" className="text-navy-600 underline">(xem ảnh hiện tại)</a>}</label>
        <input name="image" type="file" accept="image/*,.svg" className="text-sm" />
      </div>
    </form>
  );
}

export default async function Categories() {
  await requirePermission("categories");
  const cats = await prisma.category.findMany({ orderBy: [{ type: "asc" }, { sortOrder: "asc" }], include: { _count: { select: { products: true } } } });
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-extrabold text-navy-900">Danh mục</h1>
      <div className="card">
        <p className="px-4 pt-4 font-bold text-navy-900">Thêm danh mục</p>
        <Row c={null} />
      </div>
      <div className="card">
        {cats.map((c) => (
          <div key={c.id} className="relative">
            <Row c={c} />
            <form action={deleteCategory} className="absolute right-4 top-3">
              <input type="hidden" name="id" value={c.id} />
              <span className="mr-3 text-xs text-slate-400">{c._count.products} sản phẩm</span>
              <SubmitButton className="text-xs font-semibold text-rose-600 hover:underline" confirm={`Xóa danh mục "${c.name}"?`}>Xóa</SubmitButton>
            </form>
          </div>
        ))}
      </div>
    </div>
  );
}

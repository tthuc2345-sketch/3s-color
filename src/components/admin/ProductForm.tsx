import type { Category, Material, Product } from "@prisma/client";
import { saveProduct } from "@/app/admin/actions";
import { SubmitButton } from "./ui";

type P = (Product & { materials: { materialId: string }[] }) | null;

export default function ProductForm({ product, categories, materials }: { product: P; categories: Category[]; materials: Material[] }) {
  const selected = new Set(product?.materials.map((m) => m.materialId));
  return (
    <form action={saveProduct} className="space-y-5">
      {product && <input type="hidden" name="id" value={product.id} />}
      <div className="card grid gap-4 p-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="label" htmlFor="name">Tên sản phẩm *</label>
          <input id="name" name="name" required defaultValue={product?.name} className="input" />
        </div>
        <div>
          <label className="label" htmlFor="slug">Đường dẫn (slug)</label>
          <input id="slug" name="slug" defaultValue={product?.slug} placeholder="Tự tạo từ tên nếu để trống" className="input" />
        </div>
        <div>
          <label className="label" htmlFor="sku">Mã SKU</label>
          <input id="sku" name="sku" defaultValue={product?.sku ?? ""} className="input" />
        </div>
        <div>
          <label className="label" htmlFor="categoryId">Danh mục *</label>
          <select id="categoryId" name="categoryId" required defaultValue={product?.categoryId} className="input">
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="sizeLabel">Kích thước (hiển thị & bộ lọc)</label>
          <input id="sizeLabel" name="sizeLabel" defaultValue={product?.sizeLabel ?? ""} placeholder="VD: A4, 90x54mm" className="input" />
        </div>
        <div className="sm:col-span-2">
          <label className="label" htmlFor="shortDesc">Mô tả ngắn</label>
          <input id="shortDesc" name="shortDesc" defaultValue={product?.shortDesc ?? ""} maxLength={250} className="input" />
        </div>
        <div className="sm:col-span-2">
          <label className="label" htmlFor="description">Mô tả chi tiết</label>
          <textarea id="description" name="description" rows={6} defaultValue={product?.description ?? ""} className="input" />
        </div>
        <div className="sm:col-span-2">
          <label className="label" htmlFor="tags">Từ khóa tìm kiếm (cách nhau bằng dấu phẩy)</label>
          <input id="tags" name="tags" defaultValue={product?.tags.join(", ")} className="input" />
        </div>
      </div>

      <div className="card grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-4">
        <p className="font-bold text-navy-900 sm:col-span-2 lg:col-span-4">Cách tính giá</p>
        <div>
          <label className="label" htmlFor="pricingMode">Phương thức</label>
          <select id="pricingMode" name="pricingMode" defaultValue={product?.pricingMode ?? "FIXED"} className="input">
            <option value="FIXED">Giá cố định (dịch vụ, mẫu)</option>
            <option value="AREA">Theo diện tích m² (in khổ lớn)</option>
            <option value="UNIT">Theo sản phẩm + phụ phí chất liệu</option>
          </select>
        </div>
        <div>
          <label className="label" htmlFor="basePrice">Giá cơ bản / giá tối thiểu (đ)</label>
          <input id="basePrice" name="basePrice" type="number" min={0} step={500} defaultValue={product?.basePrice ?? 0} className="input" />
        </div>
        <div>
          <label className="label" htmlFor="defaultWidth">Rộng mặc định (cm)</label>
          <input id="defaultWidth" name="defaultWidth" type="number" min={1} defaultValue={product?.defaultWidth ?? ""} className="input" />
        </div>
        <div>
          <label className="label" htmlFor="defaultHeight">Cao mặc định (cm)</label>
          <input id="defaultHeight" name="defaultHeight" type="number" min={1} defaultValue={product?.defaultHeight ?? ""} className="input" />
        </div>
        <div className="sm:col-span-2 lg:col-span-4">
          <span className="label">Chất liệu áp dụng</span>
          <div className="flex flex-wrap gap-2">
            {materials.map((m) => (
              <label key={m.id} className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 px-3 py-1.5 text-sm has-[:checked]:border-navy-700 has-[:checked]:bg-navy-50">
                <input type="checkbox" name="materialIds" value={m.id} defaultChecked={selected.has(m.id)} className="accent-navy-900" /> {m.name}
              </label>
            ))}
          </div>
        </div>
      </div>

      <div className="card grid gap-4 p-5 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="images">Thêm ảnh sản phẩm (PNG/JPG/WebP/SVG, ≤10MB)</label>
          <input id="images" name="images" type="file" multiple accept="image/*,.svg" className="input" />
        </div>
        <div>
          <label className="label" htmlFor="sourceFiles">Thêm file thiết kế nguồn (riêng tư, khách tải sau khi được cấp quyền)</label>
          <input id="sourceFiles" name="sourceFiles" type="file" multiple className="input" />
        </div>
        <div className="flex flex-wrap gap-5 sm:col-span-2">
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="isActive" defaultChecked={product?.isActive ?? true} className="accent-navy-900" /> Đang bán</label>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="isFeatured" defaultChecked={product?.isFeatured} className="accent-navy-900" /> Nổi bật</label>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="allowUpload" defaultChecked={product?.allowUpload ?? true} className="accent-navy-900" /> Cho khách tải file lên</label>
        </div>
      </div>
      <SubmitButton>Lưu sản phẩm</SubmitButton>
    </form>
  );
}

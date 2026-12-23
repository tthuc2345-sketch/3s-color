import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { SubmitButton } from "@/components/admin/ui";
import { deleteMaterial, deleteTier, saveMaterial, saveTier } from "../actions";
import type { Material, QuantityTier } from "@prisma/client";

export const metadata = { title: "Bảng giá & chất liệu" };

function MaterialRow({ m }: { m: Material | null }) {
  return (
    <form action={saveMaterial} className="grid items-end gap-3 border-b border-slate-100 p-4 md:grid-cols-[1.3fr_1.5fr_1fr_1fr_1fr_70px_auto]">
      {m && <input type="hidden" name="id" value={m.id} />}
      <div><label className="label">Tên chất liệu</label><input name="name" required defaultValue={m?.name} className="input" /></div>
      <div><label className="label">Mô tả</label><input name="description" defaultValue={m?.description ?? ""} className="input" /></div>
      <div><label className="label">Giá / m²</label><input name="pricePerM2" type="number" min={0} step={1000} defaultValue={m?.pricePerM2 ?? 0} className="input" /></div>
      <div><label className="label">Phụ phí / sp</label><input name="pricePerUnit" type="number" min={0} step={500} defaultValue={m?.pricePerUnit ?? 0} className="input" /></div>
      <div><label className="label">Giá tối thiểu</label><input name="minPrice" type="number" min={0} step={1000} defaultValue={m?.minPrice ?? 0} className="input" /></div>
      <div><label className="label">Thứ tự</label><input name="sortOrder" type="number" defaultValue={m?.sortOrder ?? 0} className="input" /></div>
      <div className="flex items-center gap-2">
        <label className="flex items-center gap-1 text-xs"><input type="checkbox" name="isActive" defaultChecked={m?.isActive ?? true} className="accent-navy-900" /> Dùng</label>
        <SubmitButton className="btn-primary px-3 py-2">{m ? "Lưu" : "Thêm"}</SubmitButton>
      </div>
    </form>
  );
}

function TierRow({ t }: { t: QuantityTier | null }) {
  return (
    <form action={saveTier} className="flex flex-wrap items-end gap-3 border-b border-slate-100 p-4">
      {t && <input type="hidden" name="id" value={t.id} />}
      <div><label className="label">Từ số lượng</label><input name="minQty" type="number" min={1} required defaultValue={t?.minQty} className="input w-36" /></div>
      <div><label className="label">Chiết khấu (%)</label><input name="discountPercent" type="number" min={0} max={90} required defaultValue={t?.discountPercent} className="input w-36" /></div>
      <SubmitButton className="btn-primary px-3 py-2">{t ? "Lưu" : "Thêm"}</SubmitButton>
    </form>
  );
}

export default async function Pricing() {
  await requirePermission("pricing");
  const [materials, tiers] = await Promise.all([prisma.material.findMany({ orderBy: { sortOrder: "asc" } }), prisma.quantityTier.findMany({ orderBy: { minQty: "asc" } })]);
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-navy-900">Bảng giá in ấn</h1>
      <div className="card bg-navy-50 p-4 text-sm text-navy-900">
        <b>Công thức:</b> Theo m²: đơn giá = max(rộng × cao (m²) × giá/m², giá tối thiểu chất liệu, giá cơ bản sản phẩm). Theo sản phẩm: đơn giá = giá cơ bản + phụ phí chất liệu.
        Thành tiền = đơn giá × số lượng × (1 − % chiết khấu theo bậc số lượng). Mọi thay đổi áp dụng ngay cho báo giá & đơn hàng mới.
      </div>
      <section className="card">
        <p className="px-4 pt-4 text-lg font-bold text-navy-900">Chất liệu in</p>
        <MaterialRow m={null} />
        {materials.map((m) => (
          <div key={m.id} className="relative">
            <MaterialRow m={m} />
            <form action={deleteMaterial} className="absolute right-4 top-3">
              <input type="hidden" name="id" value={m.id} />
              <SubmitButton className="text-xs font-semibold text-rose-600 hover:underline" confirm={`Xóa chất liệu "${m.name}"? Sản phẩm đang dùng sẽ bị gỡ chất liệu này.`}>Xóa</SubmitButton>
            </form>
          </div>
        ))}
      </section>
      <section className="card max-w-2xl">
        <p className="px-4 pt-4 text-lg font-bold text-navy-900">Chiết khấu theo số lượng</p>
        <TierRow t={null} />
        {tiers.map((t) => (
          <div key={t.id} className="relative">
            <TierRow t={t} />
            <form action={deleteTier} className="absolute right-4 top-3">
              <input type="hidden" name="id" value={t.id} />
              <SubmitButton className="text-xs font-semibold text-rose-600 hover:underline" confirm="Xóa bậc chiết khấu này?">Xóa</SubmitButton>
            </form>
          </div>
        ))}
      </section>
    </div>
  );
}

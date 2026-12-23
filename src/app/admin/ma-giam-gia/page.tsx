import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { SubmitButton } from "@/components/admin/ui";
import { deleteCoupon, saveCoupon } from "../actions";
import type { Coupon } from "@prisma/client";

export const metadata = { title: "Mã giảm giá" };

const d = (x: Date | null) => (x ? x.toISOString().slice(0, 10) : "");

function Row({ c }: { c: Coupon | null }) {
  return (
    <form action={saveCoupon} className="grid items-end gap-3 border-b border-slate-100 p-4 sm:grid-cols-4 xl:grid-cols-[1fr_1fr_1fr_1fr_1fr_1fr_1fr_auto]">
      {c && <input type="hidden" name="id" value={c.id} />}
      <div><label className="label">Mã</label><input name="code" required defaultValue={c?.code} className="input uppercase" /></div>
      <div>
        <label className="label">Loại</label>
        <select name="type" defaultValue={c?.type ?? "PERCENT"} className="input"><option value="PERCENT">Phần trăm</option><option value="FIXED">Số tiền</option></select>
      </div>
      <div><label className="label">Giá trị</label><input name="value" type="number" min={0} required defaultValue={c?.value} className="input" /></div>
      <div><label className="label">Đơn tối thiểu</label><input name="minOrder" type="number" min={0} step={1000} defaultValue={c?.minOrder ?? 0} className="input" /></div>
      <div><label className="label">Lượt tối đa</label><input name="maxUses" type="number" min={1} defaultValue={c?.maxUses ?? ""} placeholder="∞" className="input" /></div>
      <div><label className="label">Từ ngày</label><input name="startsAt" type="date" defaultValue={d(c?.startsAt ?? null)} className="input" /></div>
      <div><label className="label">Đến ngày</label><input name="endsAt" type="date" defaultValue={d(c?.endsAt ?? null)} className="input" /></div>
      <div className="flex items-center gap-2">
        <label className="flex items-center gap-1 text-xs"><input type="checkbox" name="isActive" defaultChecked={c?.isActive ?? true} className="accent-navy-900" /> Bật</label>
        <SubmitButton className="btn-primary px-3 py-2">{c ? "Lưu" : "Thêm"}</SubmitButton>
      </div>
    </form>
  );
}

export default async function Coupons() {
  await requirePermission("coupons");
  const coupons = await prisma.coupon.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-extrabold text-navy-900">Mã giảm giá</h1>
      <div className="card"><p className="px-4 pt-4 font-bold text-navy-900">Tạo mã mới</p><Row c={null} /></div>
      <div className="card">
        {coupons.map((c) => (
          <div key={c.id} className="relative">
            <Row c={c} />
            <form action={deleteCoupon} className="absolute right-4 top-3">
              <input type="hidden" name="id" value={c.id} />
              <span className="mr-3 text-xs text-slate-400">Đã dùng {c.usedCount}{c.maxUses ? `/${c.maxUses}` : ""}</span>
              <SubmitButton className="text-xs font-semibold text-rose-600 hover:underline" confirm={`Xóa mã ${c.code}?`}>Xóa</SubmitButton>
            </form>
          </div>
        ))}
      </div>
    </div>
  );
}

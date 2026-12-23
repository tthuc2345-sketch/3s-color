import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { getSettings, type SiteSettings } from "@/lib/settings";
import { SubmitButton } from "@/components/admin/ui";
import { deleteBanner, saveBanner, saveSettings } from "../actions";
import type { Banner } from "@prisma/client";

export const metadata = { title: "Giao diện & nội dung" };

const FIELDS: { k: keyof SiteSettings; l: string; area?: boolean }[] = [
  { k: "siteName", l: "Tên website" },
  { k: "slogan", l: "Slogan" },
  { k: "hotline", l: "Hotline" },
  { k: "zalo", l: "Zalo: số điện thoại hoặc link Zalo (vd. https://zalo.me/…)" },
  { k: "facebook", l: "Link Facebook / Messenger" },
  { k: "email", l: "Email" },
  { k: "address", l: "Địa chỉ" },
  { k: "workingHours", l: "Giờ làm việc" },
  { k: "bankName", l: "Mã ngân hàng VietQR (VD: VCB, TCB, MB)" },
  { k: "bankAccount", l: "Số tài khoản" },
  { k: "bankOwner", l: "Chủ tài khoản" },
  { k: "shippingFee", l: "Phí vận chuyển (đ)" },
  { k: "freeShipFrom", l: "Miễn phí ship từ (đ, 0 = tắt)" },
  { k: "uspList", l: "Lợi ích nổi bật (ngăn cách bằng |)" },
  { k: "seoDescription", l: "Mô tả SEO", area: true },
  { k: "aboutTitle", l: "Tiêu đề trang giới thiệu" },
  { k: "aboutContent", l: "Nội dung trang giới thiệu", area: true },
];

function BannerRow({ b }: { b: Banner | null }) {
  return (
    <form action={saveBanner} className="grid items-end gap-3 border-b border-slate-100 p-4 md:grid-cols-[120px_1fr_1fr]">
      {b && <input type="hidden" name="id" value={b.id} />}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {b ? <img src={b.image} alt="" className="h-28 w-full rounded-lg object-cover md:row-span-5" /> : <div className="hidden md:row-span-5 md:block" />}
      <div><label className="label">Nhãn nhỏ phía trên</label><input name="badge" defaultValue={b?.badge ?? ""} placeholder="VD: Hỗ trợ đơn in trong ngày" className="input" /></div>
      <div><label className="label">Tiêu đề lớn</label><input name="title" required defaultValue={b?.title} className="input" /></div>
      <div className="md:col-span-2"><label className="label">Mô tả</label><input name="subtitle" defaultValue={b?.subtitle ?? ""} className="input" /></div>
      <div><label className="label">Điểm nổi bật (mỗi ý một dòng)</label><textarea name="features" rows={2} defaultValue={b?.features.join("\n") ?? ""} className="input" /></div>
      <div><label className="label">Dòng ghi chú trên nút</label><input name="note" defaultValue={b?.note ?? ""} placeholder="VD: Nhận báo giá trong 3S" className="input" /></div>
      <div><label className="label">Nút bấm (chữ)</label><input name="cta" defaultValue={b?.cta ?? ""} className="input" /></div>
      <div><label className="label">Liên kết</label><input name="link" defaultValue={b?.link ?? ""} placeholder="/bao-gia" className="input" /></div>
      <div><label className="label">Ảnh minh họa (vuông, ~800×800){b ? " – để trống nếu giữ nguyên" : " *"}</label><input name="image" type="file" accept="image/*,.svg" required={!b} className="text-sm" /></div>
      <div className="flex items-center gap-3">
        <input name="sortOrder" type="number" defaultValue={b?.sortOrder ?? 0} className="input w-20" aria-label="Thứ tự" />
        <label className="flex items-center gap-1 text-xs"><input type="checkbox" name="isActive" defaultChecked={b?.isActive ?? true} className="accent-navy-900" /> Hiện</label>
        <SubmitButton className="btn-primary px-3 py-2">{b ? "Lưu" : "Thêm banner"}</SubmitButton>
      </div>
    </form>
  );
}

export default async function Appearance() {
  await requirePermission("content");
  const [s, banners] = await Promise.all([getSettings(), prisma.banner.findMany({ orderBy: { sortOrder: "asc" } })]);
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-navy-900">Giao diện & nội dung website</h1>
      <form action={saveSettings} className="card grid gap-4 p-5 md:grid-cols-2">
        <div className="flex items-center gap-4 md:col-span-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {s.logoUrl && <img src={s.logoUrl} alt="Logo" className="h-12 rounded border border-slate-200 bg-white p-1" />}
          <div><label className="label">Logo mới (PNG/SVG)</label><input type="file" name="logo" accept="image/*,.svg" className="text-sm" /></div>
        </div>
        {FIELDS.map((f) => (
          <div key={f.k} className={f.area ? "md:col-span-2" : ""}>
            <label className="label" htmlFor={f.k}>{f.l}</label>
            {f.area ? <textarea id={f.k} name={f.k} rows={4} defaultValue={s[f.k]} className="input" /> : <input id={f.k} name={f.k} defaultValue={s[f.k]} className="input" />}
          </div>
        ))}
        <div className="md:col-span-2"><SubmitButton>Lưu cài đặt</SubmitButton></div>
      </form>
      <section className="card">
        <p className="px-4 pt-4 text-lg font-bold text-navy-900">Banner trang chủ</p>
        <BannerRow b={null} />
        {banners.map((b) => (
          <div key={b.id} className="relative">
            <BannerRow b={b} />
            <form action={deleteBanner} className="absolute right-4 top-3">
              <input type="hidden" name="id" value={b.id} />
              <SubmitButton className="text-xs font-semibold text-rose-600 hover:underline" confirm="Xóa banner này?">Xóa</SubmitButton>
            </form>
          </div>
        ))}
      </section>
    </div>
  );
}

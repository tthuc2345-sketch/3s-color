import Link from "next/link";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import type { SiteSettings } from "@/lib/settings";
import { zaloHref } from "@/lib/zalo";

export default function Footer({ s }: { s: SiteSettings }) {
  return (
    <footer className="mt-20 bg-navy-950 pb-20 text-navy-100 md:pb-0">
      <div className="container-x grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          {s.logoUrl ? (
            <span className="inline-block rounded-2xl bg-white px-4 py-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={s.logoUrl} alt={s.siteName} width={502} height={240} loading="lazy" className="h-16 w-auto" />
            </span>
          ) : (
            <p className="text-2xl font-extrabold text-white">{s.siteName}</p>
          )}
          <p className="mt-3 text-sm leading-relaxed text-navy-200">{s.slogan}. Studio thiết kế đồ họa & xưởng in ấn trọn gói cho cá nhân, cửa hàng và doanh nghiệp.</p>
          <div className="mt-5 flex gap-2">
            <a href={s.facebook} target="_blank" rel="noopener noreferrer" className="grid h-9 w-9 place-items-center rounded-full bg-white/10 text-sm font-bold transition hover:bg-white hover:text-navy-900" aria-label="Facebook">f</a>
            <a href={zaloHref(s.zalo)} target="_blank" rel="noopener noreferrer" className="grid h-9 w-9 place-items-center rounded-full bg-white/10 text-[11px] font-bold transition hover:bg-white hover:text-navy-900" aria-label="Zalo">Zalo</a>
            <a href={`mailto:${s.email}`} className="grid h-9 w-9 place-items-center rounded-full bg-white/10 transition hover:bg-white hover:text-navy-900" aria-label="Email"><Mail size={15} /></a>
          </div>
        </div>
        <div>
          <p className="mb-4 font-bold text-white">Liên hệ</p>
          <ul className="space-y-3 text-sm">
            <li className="flex gap-2"><MapPin size={16} className="mt-0.5 shrink-0" /> {s.address}</li>
            <li className="flex gap-2"><Phone size={16} className="shrink-0" /> <a href={`tel:${s.hotline.replace(/\s/g, "")}`} className="hover:text-white">{s.hotline}</a></li>
            <li className="flex gap-2"><Mail size={16} className="shrink-0" /> {s.email}</li>
            <li className="flex gap-2"><Clock size={16} className="shrink-0" /> {s.workingHours}</li>
          </ul>
        </div>
        <div>
          <p className="mb-4 font-bold text-white">Dịch vụ</p>
          <ul className="space-y-2.5 text-sm">
            <li><Link href="/dich-vu-thiet-ke" className="hover:text-white">Dịch vụ thiết kế</Link></li>
            <li><Link href="/dich-vu-in-an" className="hover:text-white">Dịch vụ in ấn</Link></li>
            <li><Link href="/kho-mau" className="hover:text-white">Kho mẫu thiết kế</Link></li>
            <li><Link href="/bao-gia" className="hover:text-white">Báo giá tự động</Link></li>
          </ul>
        </div>
        <div>
          <p className="mb-4 font-bold text-white">Hỗ trợ khách hàng</p>
          <ul className="space-y-2.5 text-sm">
            <li><Link href="/gioi-thieu" className="hover:text-white">Giới thiệu</Link></li>
            <li><Link href="/tai-khoan/don-hang" className="hover:text-white">Tra cứu đơn hàng</Link></li>
            <li><Link href="/bao-gia#yeu-cau" className="hover:text-white">Gửi yêu cầu thiết kế</Link></li>
            <li><Link href="/lien-he" className="hover:text-white">Liên hệ</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 py-5 text-center text-xs text-navy-300">© {new Date().getFullYear()} {s.siteName}. Bảo lưu mọi quyền.</div>
    </footer>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { CalendarCheck, HeartHandshake, Lightbulb, Printer } from "lucide-react";
import { PageHero } from "@/components/product/CatalogView";
import { getSettings } from "@/lib/settings";

export const metadata: Metadata = { title: "Giới thiệu", description: "3S COLOR – studio thiết kế đồ họa và xưởng in ấn trọn gói." };

const VALUES = [
  { icon: Lightbulb, t: "Sáng tạo", d: "Mỗi thiết kế là độc bản, phản ánh đúng cá tính thương hiệu." },
  { icon: Printer, t: "Chất lượng in", d: "Máy in hiện đại, quy trình kiểm soát màu nghiêm ngặt." },
  { icon: HeartHandshake, t: "Tận tâm", d: "Tư vấn nhiệt tình, chỉnh sửa tới khi khách hàng hài lòng." },
  { icon: CalendarCheck, t: "Đúng hẹn", d: "Cam kết tiến độ, giao hàng nhanh trên toàn quốc." },
];

export default async function AboutPage() {
  const s = await getSettings();
  return (
    <>
      <PageHero title={s.aboutTitle} desc={s.slogan} crumb="Giới thiệu" />
      <section className="container-x grid gap-10 py-14 lg:grid-cols-2 lg:items-center">
        <div className="whitespace-pre-line text-lg leading-relaxed text-slate-700">{s.aboutContent}</div>
        <div className="grid grid-cols-2 gap-4">
          {VALUES.map((v) => (
            <div key={v.t} className="card p-6 transition hover:-translate-y-1 hover:shadow-lg">
              <v.icon className="text-navy-700" size={28} />
              <p className="mt-3 font-bold text-navy-900">{v.t}</p>
              <p className="mt-1 text-sm text-slate-600">{v.d}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="container-x">
        <div className="card flex flex-col items-center gap-4 bg-navy-900 p-10 text-center text-white">
          <h2 className="text-2xl font-extrabold">Sẵn sàng bắt đầu dự án của bạn?</h2>
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/bao-gia" className="btn bg-white text-navy-900">Nhận báo giá</Link>
            <Link href="/lien-he" className="btn border border-white/40 hover:bg-white/10">Liên hệ</Link>
          </div>
        </div>
      </section>
    </>
  );
}

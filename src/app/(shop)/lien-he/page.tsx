import type { Metadata } from "next";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { PageHero } from "@/components/product/CatalogView";
import ContactForm from "@/components/forms/ContactForm";
import { getSettings } from "@/lib/settings";
import { zaloHref } from "@/lib/zalo";

export const metadata: Metadata = { title: "Liên hệ", description: "Liên hệ 3S COLOR để được tư vấn thiết kế và báo giá in ấn." };

export default async function ContactPage() {
  const s = await getSettings();
  const items = [
    { icon: MapPin, l: "Địa chỉ", v: s.address },
    { icon: Phone, l: "Hotline", v: s.hotline, href: `tel:${s.hotline.replace(/\s/g, "")}` },
    { icon: Mail, l: "Email", v: s.email, href: `mailto:${s.email}` },
    { icon: Clock, l: "Giờ làm việc", v: s.workingHours },
  ];
  return (
    <>
      <PageHero title="Liên hệ" desc="Chúng tôi luôn sẵn sàng tư vấn và hỗ trợ bạn." />
      <div className="container-x grid gap-8 py-12 lg:grid-cols-[1fr_1.3fr]">
        <div className="space-y-4">
          {items.map((it) => (
            <div key={it.l} className="card flex items-start gap-4 p-5">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-navy-900 text-white"><it.icon size={19} /></span>
              <div>
                <p className="text-sm text-slate-500">{it.l}</p>
                {it.href ? <a href={it.href} className="font-semibold text-navy-900 hover:underline">{it.v}</a> : <p className="font-semibold text-navy-900">{it.v}</p>}
              </div>
            </div>
          ))}
          <div className="grid grid-cols-2 gap-3">
            <a href={zaloHref(s.zalo)} target="_blank" rel="noopener noreferrer" className="btn bg-[#0068FF] text-white hover:opacity-90">Chat Zalo</a>
            <a href={s.facebook} target="_blank" rel="noopener noreferrer" className="btn bg-[#1877F2] text-white hover:opacity-90">Facebook</a>
          </div>
        </div>
        <ContactForm />
      </div>
    </>
  );
}

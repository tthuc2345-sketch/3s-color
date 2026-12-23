import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { Banner } from "@prisma/client";

/** Banner trang chủ dạng 2 ô (ô lẻ nền navy đậm, ô chẵn nền xanh nhạt). Nội dung chỉnh trong Admin → Giao diện. */
export default function HeroBanners({ banners }: { banners: Banner[] }) {
  if (!banners.length) return null;
  return (
    <section className="grid gap-3 lg:grid-cols-2" aria-label="Banner">
      {banners.map((b, i) => {
        const dark = i % 2 === 0;
        const external = b.link?.startsWith("http") || b.link?.startsWith("tel:");
        const cta = (
          <>
            {b.cta || "Xem ngay"} <ChevronRight size={18} className="transition group-hover:translate-x-1" />
          </>
        );
        const ctaClass = `group inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold shadow-lg transition hover:-translate-y-0.5 hover:shadow-xl ${
          dark ? "bg-[#3b6fe0] text-white hover:bg-[#4a7cf0]" : "bg-navy-900 text-white hover:bg-navy-700"
        }`;
        return (
          <div
            key={b.id}
            className={`relative overflow-hidden ${dark ? "bg-gradient-to-br from-navy-900 via-navy-800 to-[#2b4699] text-white" : "bg-gradient-to-br from-[#e4ecfb] to-[#cfdcf6] text-navy-900"}`}
          >
            {/* họa tiết chấm */}
            <div
              className="pointer-events-none absolute inset-0"
              style={{ backgroundImage: `radial-gradient(${dark ? "rgba(255,255,255,.09)" : "rgba(11,31,75,.07)"} 1.2px, transparent 1.2px)`, backgroundSize: "26px 26px" }}
            />
            <div className="relative grid items-center gap-5 px-6 py-7 sm:grid-cols-[1.15fr_1fr] sm:px-8 lg:min-h-[330px] xl:px-10">
              <div className="relative z-10 animate-fade-up">
                {b.badge && (
                  <span className={`inline-block rounded-full px-3 py-1.5 text-[11px] font-bold uppercase tracking-wide sm:text-xs ${dark ? "bg-white/15 text-white" : "bg-navy-900/10 text-navy-800"}`}>
                    {b.badge}
                  </span>
                )}
                <h2 className={`mt-3 text-[1.6rem] font-extrabold leading-[1.15] tracking-tight sm:text-3xl lg:text-[1.75rem] xl:text-[2rem] ${dark ? "text-white" : "text-navy-900"}`}>{b.title}</h2>
                {b.subtitle && <p className={`mt-2 max-w-md text-[13px] leading-relaxed sm:text-sm ${dark ? "text-navy-100" : "text-navy-800/80"}`}>{b.subtitle}</p>}
                {b.features.length > 0 && (
                  <ul className="mt-4 flex flex-wrap gap-2">
                    {b.features.map((f) => (
                      <li key={f} className="rounded-lg bg-white px-3 py-1.5 text-[13px] font-semibold text-navy-900 shadow-sm">{f}</li>
                    ))}
                  </ul>
                )}
                {b.note && <p className={`mt-4 text-[13px] font-semibold ${dark ? "text-accent" : "text-navy-700"}`}>{b.note}</p>}
                {b.link && (
                  <div className={b.note ? "mt-2" : "mt-5"}>
                    {external ? (
                      <a href={b.link} className={ctaClass}>{cta}</a>
                    ) : (
                      <Link href={b.link} className={ctaClass}>{cta}</Link>
                    )}
                  </div>
                )}
              </div>
              <div className="flex justify-center">
                <div className={`w-full max-w-[400px] rotate-[-2.5deg] rounded-2xl border-[5px] border-white bg-white shadow-2xl transition duration-500 hover:rotate-0 hover:scale-[1.03] ${dark ? "shadow-navy-950/50" : "shadow-navy-900/20"}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={b.image} alt={b.title} fetchPriority={i === 0 ? "high" : "auto"} className="h-auto w-full rounded-[12px]" />
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </section>
  );
}

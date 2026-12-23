import Link from "next/link";
import { ArrowRight, BadgeCheck, Calculator, Mail, MapPin, PenTool, Phone, Printer, RefreshCcw, ShieldCheck, Truck, Upload, type LucideIcon } from "lucide-react";
import QuickQuoteForm from "@/components/forms/QuickQuoteForm";
import HeroBanners from "@/components/home/HeroBanners";
import ProductShowcase, { type ShowcaseTab } from "@/components/home/ProductShowcase";
import Img from "@/components/Img";
import { CATEGORY_MESSAGES } from "@/components/product/CategoryValues";
import { prisma } from "@/lib/db";
import { cardSelect, fromPrice } from "@/lib/catalog";
import { getSettings } from "@/lib/settings";
import type { CategoryType } from "@prisma/client";
import { zaloHref, zaloLabel } from "@/lib/zalo";

const STEPS = [
  { t: "Tiếp nhận yêu cầu", d: "Qua website, Zalo, hotline hoặc gửi file trực tiếp." },
  { t: "Tư vấn & báo giá", d: "Báo giá tự động, minh bạch theo kích thước, chất liệu." },
  { t: "Thiết kế & duyệt mẫu", d: "Designer thực hiện, chỉnh sửa tới khi bạn hài lòng." },
  { t: "Sản xuất", d: "In trên hệ thống máy hiện đại, kiểm soát màu chặt chẽ." },
  { t: "Kiểm tra & giao hàng", d: "QC từng sản phẩm, giao nhanh tận nơi." },
  { t: "Hậu mãi", d: "Bảo hành màu in, lưu file để tái bản nhanh." },
];

const TABS: { type: CategoryType; label: string; intro: string; href: string }[] = [
  { type: "DESIGN", label: "Thiết kế", intro: "Logo, bộ nhận diện, poster, bao bì… Designer riêng theo sát từ ý tưởng tới file in hoàn chỉnh.", href: "/dich-vu-thiet-ke" },
  { type: "PRINT", label: "In ấn", intro: "In trực tiếp tại xưởng, kiểm soát màu từng mẻ. Nhận cả đơn số lượng ít, báo giá ngay theo kích thước.", href: "/dich-vu-in-an" },
  { type: "TEMPLATE", label: "Kho mẫu", intro: "Mẫu thiết kế dựng sẵn, chỉnh được nội dung. Thanh toán xong là tải file nguồn ngay.", href: "/kho-mau" },
];

async function showcaseTab(t: (typeof TABS)[number]): Promise<ShowcaseTab> {
  const [cats, products] = await Promise.all([
    prisma.category.findMany({ where: { isActive: true, type: t.type }, orderBy: { sortOrder: "asc" }, select: { slug: true, name: true } }),
    prisma.product.findMany({
      where: { isActive: true, category: { type: t.type, isActive: true } },
      orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
      select: cardSelect,
      take: 24,
    }),
  ]);
  return {
    key: t.type,
    label: t.label,
    intro: t.intro,
    href: t.href,
    cats,
    items: products.map((p) => ({ id: p.id, name: p.name, slug: p.slug, cat: p.category.slug, price: fromPrice(p), perUnit: p.pricingMode === "AREA", img: p.images[0] })),
  };
}

export default async function HomePage() {
  const [s, banners, designCats, tabs, counts] = await Promise.all([
    getSettings(),
    prisma.banner.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" } }),
    prisma.category.findMany({ where: { isActive: true, type: "DESIGN" }, orderBy: { sortOrder: "asc" } }),
    Promise.all(TABS.map(showcaseTab)),
    Promise.all([prisma.product.count({ where: { isActive: true } }), prisma.order.count()]),
  ]);
  const usp = s.uspList.split("|").filter(Boolean);
  // chọn icon theo nội dung từng lợi ích (admin có thể sửa chữ trong Banner & giao diện)
  const uspIcon = (t: string): LucideIcon => {
    const s = t.toLowerCase();
    if (s.includes("giao") || s.includes("ship") || s.includes("vận chuyển")) return Truck;
    if (s.includes("bảo hành") || s.includes("cam kết")) return ShieldCheck;
    if (s.includes("đổi trả") || s.includes("hoàn")) return RefreshCcw;
    if (s.includes("thiết kế")) return PenTool;
    if (s.includes("in ") || s.includes("màu")) return Printer;
    return BadgeCheck;
  };

  return (
    <>
      <HeroBanners banners={banners} />

      <section className="border-b border-slate-100 bg-white">
        <div className="container-x grid grid-cols-2 gap-4 py-6 lg:grid-cols-4">
          {usp.map((u, i) => {
            const Icon = uspIcon(u);
            return (
              <div key={u} className="flex items-center gap-3">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-navy-50 text-navy-900"><Icon size={20} /></span>
                <span className="text-sm font-semibold text-slate-700">{u}</span>
              </div>
            );
          })}
        </div>
      </section>

      <section className="container-x py-16">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-sm font-bold uppercase tracking-wider text-navy-500">Giải pháp trọn gói</p>
            <h2 className="section-title">Dịch vụ thiết kế đồ họa</h2>
          </div>
          <Link href="/dich-vu-thiet-ke" className="btn-ghost">Xem tất cả <ArrowRight size={16} /></Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {designCats.map((c) => (
            <Link key={c.id} href={`/danh-muc/${c.slug}`} className="group relative aspect-[16/9] overflow-hidden rounded-2xl bg-navy-900 shadow-sm">
              {c.image && <Img src={c.image} alt={c.name} fill sizes="(max-width:640px) 100vw, (max-width:1024px) 50vw, 33vw" className="object-cover transition duration-500 group-hover:scale-105" />}
              <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/40 via-40% to-transparent" />
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-5 text-white">
                <div>
                  <p className="text-lg font-bold">{c.name}</p>
                  {CATEGORY_MESSAGES[c.slug] && <p className="mt-0.5 text-sm font-medium text-accent">{CATEGORY_MESSAGES[c.slug]}</p>}
                </div>
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/15 backdrop-blur transition group-hover:bg-white group-hover:text-navy-900">
                  <ArrowRight size={16} />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="bg-slate-50 py-14">
        <div className="container-x">
          <div className="mb-7 text-center">
            <p className="text-sm font-bold uppercase tracking-wider text-navy-500">Sản phẩm & dịch vụ</p>
            <h2 className="section-title">Chọn nhanh dịch vụ bạn cần</h2>
          </div>
          <ProductShowcase tabs={tabs.filter((x) => x.items.length)} />
        </div>
      </section>

      <section className="relative overflow-hidden bg-navy-900 py-16 text-white">
        <div className="absolute -left-24 top-0 h-80 w-80 rounded-full bg-navy-600 opacity-40 blur-3xl" />
        <div className="container-x relative grid items-center gap-10 lg:grid-cols-2">
          <div>
            <h2 className="text-3xl font-extrabold sm:text-4xl">Báo giá in tự động – có giá chỉ trong vài giây</h2>
            <p className="mt-4 text-navy-100">Nhập chiều ngang, chiều cao, chọn chất liệu và số lượng. Hệ thống tính giá theo bảng giá chuẩn, áp dụng chiết khấu số lượng tự động.</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/bao-gia" className="btn bg-white text-navy-900 hover:-translate-y-0.5"><Calculator size={17} /> Tính giá ngay</Link>
              <Link href="/bao-gia#yeu-cau" className="btn border border-white/40 hover:bg-white/10"><Upload size={17} /> Gửi file thiết kế</Link>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4 text-center">
            {[
              [counts[0] + "+", "Sản phẩm & mẫu"],
              ["10+", "Năm kinh nghiệm"],
              ["24h", "Giao nhanh"],
            ].map(([n, l]) => (
              <div key={l} className="rounded-2xl bg-white/10 p-5 backdrop-blur">
                <p className="text-3xl font-extrabold text-accent">{n}</p>
                <p className="mt-1 text-sm text-navy-100">{l}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-x py-14">
        <h2 className="section-title text-center">Quy trình đặt in</h2>
        <p className="mx-auto mt-2 max-w-xl text-center text-slate-500">6 bước rõ ràng – bạn luôn biết đơn hàng đang ở đâu.</p>
        <ol className="mt-8 grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 lg:grid-cols-6">
          {STEPS.map((st, i) => (
            <li key={st.t} className="group relative text-center">
              {i < STEPS.length - 1 && <span aria-hidden className="absolute left-1/2 top-6 hidden h-px w-full bg-navy-100 lg:block" />}
              <span className="relative mx-auto grid h-12 w-12 place-items-center rounded-full bg-navy-900 text-lg font-extrabold text-white ring-4 ring-white transition group-hover:bg-accent group-hover:text-navy-900">{i + 1}</span>
              <p className="mt-3 font-bold text-navy-900">{st.t}</p>
              <p className="mt-1 text-sm leading-snug text-slate-500">{st.d}</p>
            </li>
          ))}
        </ol>
      </section>

      <section
        id="bao-gia-nhanh"
        className="relative -mb-20 overflow-hidden bg-[#1a1a72] bg-[url('/backgrounds/bao-gia-nen.webp')] bg-[length:1000px_auto] bg-top bg-repeat py-14 lg:bg-cover lg:bg-center text-white md:py-20"
      >
        <div className="container-x relative grid items-center gap-10 lg:grid-cols-[1fr_1.05fr]">
          <div>
            <span className="inline-block rounded-full border border-white/30 bg-white/10 px-4 py-1 text-xs font-bold uppercase tracking-wider">Tư vấn miễn phí</span>
            <h2 className="mt-4 text-3xl font-extrabold leading-tight sm:text-4xl">Gửi yêu cầu – nhận báo giá theo đúng nhu cầu của bạn</h2>
            <p className="mt-4 max-w-xl leading-relaxed text-navy-100">
              Cho 3S COLOR biết sản phẩm, kích thước và số lượng. Đội ngũ tư vấn sẽ gợi ý chất liệu phù hợp ngân sách, gửi mẫu tham khảo và báo giá chi tiết cho bạn.
            </p>
            <ul className="mt-6 space-y-3 text-sm">
              <li className="flex items-center gap-3">
                <Phone size={17} className="shrink-0 text-accent" />
                <span>Hotline: <a href={`tel:${s.hotline.replace(/\s/g, "")}`} className="font-bold hover:text-accent">{s.hotline}</a></span>
              </li>
              <li className="flex items-center gap-3">
                <span className="grid h-[17px] shrink-0 place-items-center rounded bg-[#0068FF] px-1 text-[8px] font-extrabold leading-none">Zalo</span>
                <span>Zalo: <a href={zaloHref(s.zalo)} target="_blank" rel="noopener noreferrer" className="font-bold hover:text-accent">{zaloLabel(s.zalo)}</a></span>
              </li>
              <li className="flex items-center gap-3">
                <Mail size={17} className="shrink-0 text-accent" />
                <a href={`mailto:${s.email}`} className="hover:text-accent">{s.email}</a>
              </li>
              <li className="flex items-center gap-3">
                <MapPin size={17} className="shrink-0 text-accent" />
                <span>Xưởng: {s.address}</span>
              </li>
            </ul>
          </div>
          <QuickQuoteForm services={tabs.filter((x) => x.key !== "TEMPLATE").flatMap((x) => x.cats.map((c) => c.name))} />
        </div>
      </section>
    </>
  );
}

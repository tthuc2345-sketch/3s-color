import Link from "next/link";
import { Calculator, ChevronDown, Clock, Mail, MapPin, Phone, Upload } from "lucide-react";
import type { CategoryType } from "@prisma/client";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { isStaff } from "@/lib/permissions";
import type { SiteSettings } from "@/lib/settings";
import { CartButton, CategoryMenu, MobileMenu, SearchBox, UserMenu } from "./HeaderClient";

export const NAV = [
  { href: "/", label: "Trang chủ" },
  { href: "/dich-vu-thiet-ke", label: "Dịch vụ thiết kế" },
  { href: "/dich-vu-in-an", label: "Dịch vụ in ấn" },
  { href: "/kho-mau", label: "Kho mẫu" },
  { href: "/bao-gia", label: "Báo giá" },
  { href: "/lien-he", label: "Liên hệ" },
  { href: "/gioi-thieu", label: "Giới thiệu" },
];

/** Mục menu có danh sách con (mũi tên ⌄) – lấy theo loại danh mục */
const SUBMENU: Record<string, CategoryType> = {
  "/dich-vu-thiet-ke": "DESIGN",
  "/dich-vu-in-an": "PRINT",
  "/kho-mau": "TEMPLATE",
};

export default async function Header({ s }: { s: SiteSettings }) {
  const [user, categories] = await Promise.all([
    getCurrentUser(),
    prisma.category.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" }, select: { name: true, slug: true, type: true } }),
  ]);
  const u = user ? { name: user.name, staff: isStaff(user.role) } : null;

  return (
    <>
      <div className="hidden border-b border-navy-100 bg-navy-50 text-xs text-slate-600 md:block">
        <div className="container-x flex h-9 items-center justify-between gap-4">
          <div className="flex items-center gap-5">
            <span className="flex items-center gap-1.5"><MapPin size={13} className="text-navy-700" /> {s.address}</span>
            <span className="flex items-center gap-1.5"><Clock size={13} className="text-navy-700" /> {s.workingHours}</span>
          </div>
          <a href={`mailto:${s.email}`} className="flex items-center gap-1.5 transition hover:text-navy-900"><Mail size={13} className="text-navy-700" /> {s.email}</a>
        </div>
      </div>
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#1a1a72] bg-[url('/backgrounds/bao-gia-nen.webp')] bg-[length:1000px_auto] bg-left-top bg-repeat text-white shadow-lg shadow-navy-950/20">
        <div className="container-x flex h-16 items-center gap-3 lg:h-20 lg:gap-5">
          <MobileMenu nav={NAV} categories={categories} user={u} hotline={s.hotline} />
          <Link href="/" className="flex shrink-0 items-center rounded-xl bg-white px-2 py-1 shadow-sm" aria-label={s.siteName}>
            {s.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={s.logoUrl} alt={s.siteName} width={502} height={240} className="h-9 w-auto lg:h-14" fetchPriority="high" />
            ) : (
              <span className="text-2xl font-extrabold text-navy-900">3S<span className="text-navy-500"> COLOR</span></span>
            )}
          </Link>
          <CategoryMenu categories={categories} />
          <div className="hidden flex-1 md:block">
            <SearchBox />
          </div>
          <div className="ml-auto flex items-center gap-1 md:ml-0">
            <a href={`tel:${s.hotline.replace(/\s/g, "")}`} className="hidden items-center gap-2 rounded-xl px-3 py-2 xl:flex">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-white/10 text-accent"><Phone size={18} /></span>
              <span className="leading-tight"><span className="block text-[11px] text-navy-200">Hotline 24/7</span><b className="text-white">{s.hotline}</b></span>
            </a>
            <Link href="/bao-gia#yeu-cau" className="btn hidden text-white hover:bg-white/10 lg:inline-flex"><Upload size={16} /> Gửi file</Link>
            <Link href="/bao-gia" className="btn hidden bg-accent text-navy-950 shadow-sm hover:-translate-y-0.5 hover:bg-sky-300 hover:shadow-lg lg:inline-flex"><Calculator size={16} /> Báo giá</Link>
            <UserMenu user={u} />
            <CartButton />
          </div>
        </div>
        <nav className="hidden border-t border-navy-200 bg-navy-100 lg:block">
          <div className="container-x flex h-14 items-center gap-1">
            {NAV.map((n) => {
              const type = SUBMENU[n.href];
              const subs = type ? categories.filter((c) => c.type === type) : [];
              const linkClass =
                "relative flex items-center gap-1 whitespace-nowrap rounded-lg px-3 py-2 text-lg font-semibold text-navy-900 xl:text-xl transition after:absolute after:inset-x-3 after:-bottom-0.5 after:h-0.5 after:origin-left after:scale-x-0 after:bg-navy-900 after:transition hover:text-navy-600 hover:after:scale-x-100";
              if (!subs.length)
                return (
                  <Link key={n.href} href={n.href} className={linkClass}>
                    {n.label}
                  </Link>
                );
              return (
                <div key={n.href} className="group relative">
                  <Link href={n.href} className={`${linkClass} group-hover:text-navy-600 group-focus-within:text-navy-600`} aria-haspopup="true">
                    {n.label}
                    <ChevronDown size={18} strokeWidth={1.75} className="text-navy-400 transition duration-200 group-hover:rotate-180 group-hover:text-navy-600 group-focus-within:rotate-180" />
                  </Link>
                  <div className="invisible absolute left-0 top-full z-50 pt-2 opacity-0 transition duration-150 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
                    <ul className="min-w-56 rounded-xl border border-slate-100 bg-white p-2 shadow-xl">
                      {subs.map((c) => (
                        <li key={c.slug}>
                          <Link href={`/danh-muc/${c.slug}`} className="block rounded-lg px-3 py-2 text-sm text-slate-700 transition hover:bg-navy-50 hover:text-navy-900">
                            {c.name}
                          </Link>
                        </li>
                      ))}
                      <li className="mt-1 border-t border-slate-100 pt-1">
                        <Link href={n.href} className="block rounded-lg px-3 py-2 text-sm font-semibold text-navy-700 transition hover:bg-navy-50">
                          Xem tất cả →
                        </Link>
                      </li>
                    </ul>
                  </div>
                </div>
              );
            })}
          </div>
        </nav>
        <div className="border-t border-white/10 px-4 py-2 md:hidden">
          <SearchBox />
        </div>
      </header>
    </>
  );
}

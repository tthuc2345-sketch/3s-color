"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, LayoutDashboard, LayoutGrid, LogOut, Menu, Package, Search, ShoppingCart, User, X } from "lucide-react";
import { useCart } from "@/components/cart/cart-store";

type Cat = { name: string; slug: string; type: string };
type U = { name: string; staff: boolean } | null;

const GROUP_LABEL: Record<string, string> = { DESIGN: "Dịch vụ thiết kế", PRINT: "Dịch vụ in ấn", TEMPLATE: "Kho mẫu" };

export function SearchBox() {
  const router = useRouter();
  const [q, setQ] = useState("");
  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        router.push(`/tim-kiem?q=${encodeURIComponent(q.trim())}`);
      }}
      className="relative"
    >
      <input value={q} onChange={(e) => setQ(e.target.value)} className="input rounded-full pl-4 pr-11" placeholder="Tìm sản phẩm in, mẫu thiết kế…" aria-label="Tìm kiếm" />
      <button type="submit" aria-label="Tìm" className="absolute right-1.5 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full bg-navy-900 text-white transition hover:bg-navy-700">
        <Search size={15} />
      </button>
    </form>
  );
}

export function CategoryMenu({ categories }: { categories: Cat[] }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const h = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(false);
    document.addEventListener("click", h);
    return () => document.removeEventListener("click", h);
  }, []);
  const groups = ["DESIGN", "PRINT", "TEMPLATE"].map((t) => ({ t, items: categories.filter((c) => c.type === t) }));
  return (
    <div ref={ref} className="relative hidden lg:block">
      <button onClick={() => setOpen((v) => !v)} className="btn bg-white/10 text-white ring-1 ring-white/15 hover:bg-white/20" aria-expanded={open}>
        <LayoutGrid size={16} /> Danh mục <ChevronDown size={14} className={`transition ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="animate-fade-up absolute left-0 top-12 z-50 grid w-[640px] grid-cols-3 gap-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
          {groups.map((g) => (
            <div key={g.t}>
              <p className="mb-2 text-xs font-bold uppercase tracking-wider text-navy-500">{GROUP_LABEL[g.t]}</p>
              <ul className="space-y-1">
                {g.items.map((c) => (
                  <li key={c.slug}>
                    <Link onClick={() => setOpen(false)} href={`/danh-muc/${c.slug}`} className="block rounded-lg px-2 py-1.5 text-sm text-slate-700 transition hover:translate-x-1 hover:bg-navy-50 hover:text-navy-900">
                      {c.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function CartButton() {
  const items = useCart();
  const count = items.length;
  return (
    <Link href="/gio-hang" className="relative grid h-10 w-10 place-items-center rounded-full text-white transition hover:bg-white/10" aria-label="Giỏ hàng">
      <ShoppingCart size={21} />
      {count > 0 && <span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-rose-500 px-1 text-[11px] font-bold text-white">{count}</span>}
    </Link>
  );
}

async function logout() {
  await fetch("/api/auth/logout", { method: "POST" });
  window.location.href = "/";
}

export function UserMenu({ user }: { user: U }) {
  const [open, setOpen] = useState(false);
  if (!user)
    return (
      <Link href="/dang-nhap" className="grid h-10 w-10 place-items-center rounded-full text-white transition hover:bg-white/10" aria-label="Đăng nhập">
        <User size={21} />
      </Link>
    );
  return (
    <div className="relative" onMouseLeave={() => setOpen(false)}>
      <button onClick={() => setOpen((v) => !v)} className="flex h-10 items-center gap-2 rounded-full px-2 text-sm font-semibold text-white hover:bg-white/10" aria-label="Tài khoản">
        <span className="grid h-8 w-8 place-items-center rounded-full bg-accent text-navy-950">{user.name.charAt(0).toUpperCase()}</span>
      </button>
      {open && (
        <div className="absolute right-0 top-10 z-50 w-56 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl">
          <p className="truncate px-3 py-2 text-sm font-semibold">{user.name}</p>
          <Link href="/tai-khoan" className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-navy-50"><User size={15} /> Tài khoản</Link>
          <Link href="/tai-khoan/don-hang" className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-navy-50"><Package size={15} /> Đơn hàng của tôi</Link>
          {user.staff && <Link href="/admin" className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-navy-50"><LayoutDashboard size={15} /> Trang quản trị</Link>}
          <button onClick={logout} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-rose-600 hover:bg-rose-50"><LogOut size={15} /> Đăng xuất</button>
        </div>
      )}
    </div>
  );
}

export function MobileMenu({ nav, categories, user, hotline }: { nav: { href: string; label: string }[]; categories: Cat[]; user: U; hotline: string }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
  }, [open]);
  return (
    <>
      <button onClick={() => setOpen(true)} className="grid h-10 w-10 place-items-center rounded-lg text-white hover:bg-white/10 lg:hidden" aria-label="Mở menu">
        <Menu size={22} />
      </button>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-navy-950/50" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 flex w-80 max-w-[85vw] flex-col overflow-y-auto bg-white p-5 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <b className="text-xl text-navy-900">3S COLOR</b>
              <button onClick={() => setOpen(false)} aria-label="Đóng menu" className="grid h-9 w-9 place-items-center rounded-lg hover:bg-slate-100"><X size={20} /></button>
            </div>
            <nav className="space-y-1">
              {nav.map((n) => (
                <Link key={n.href} onClick={() => setOpen(false)} href={n.href} className="block rounded-lg px-3 py-2.5 font-semibold text-slate-800 hover:bg-navy-50">{n.label}</Link>
              ))}
            </nav>
            <p className="mb-2 mt-5 text-xs font-bold uppercase tracking-wider text-navy-500">Danh mục</p>
            {categories.map((c) => (
              <Link key={c.slug} onClick={() => setOpen(false)} href={`/danh-muc/${c.slug}`} className="block rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-navy-50">{c.name}</Link>
            ))}
            <div className="mt-auto space-y-2 pt-6">
              {user ? (
                <>
                  <Link onClick={() => setOpen(false)} href="/tai-khoan/don-hang" className="btn-outline w-full">Đơn hàng của tôi</Link>
                  {user.staff && <Link href="/admin" className="btn-ghost w-full">Trang quản trị</Link>}
                </>
              ) : (
                <Link onClick={() => setOpen(false)} href="/dang-nhap" className="btn-outline w-full">Đăng nhập / Đăng ký</Link>
              )}
              <a href={`tel:${hotline.replace(/\s/g, "")}`} className="btn-primary w-full">Gọi {hotline}</a>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ClipboardList, ExternalLink, FolderTree, HandCoins, Images, LayoutDashboard, LogOut, Menu, MessageSquareQuote, Package, ShieldCheck, Tags, TicketPercent, UserCog, Users, Wallet, Warehouse, X,
} from "lucide-react";

const ICONS = { LayoutDashboard, ClipboardList, MessageSquareQuote, Users, HandCoins, Warehouse, Package, FolderTree, Tags, TicketPercent, Images, Wallet, UserCog } as const;
export type AdminIcon = keyof typeof ICONS;
export type AdminGroup = { title?: string; items: { href: string; label: string; icon: AdminIcon }[] };

type Props = {
  groups: AdminGroup[];
  user: { name: string; role: string };
  brand: { name: string; logoUrl?: string | null };
  children: React.ReactNode;
};

function isActive(pathname: string, href: string) {
  return href === "/admin" ? pathname === "/admin" : pathname === href || pathname.startsWith(href + "/");
}

export default function AdminShell({ groups, user, brand, children }: Props) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  // đóng menu khi chuyển trang (điện thoại)
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  async function logout() {
    setLoggingOut(true);
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.href = "/dang-nhap";
  }

  const current = groups.flatMap((g) => g.items).find((i) => isActive(pathname, i.href));

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 px-5 pb-4 pt-5">
        <Link href="/admin" className="flex min-w-0 items-center gap-3">
          <span className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-xl bg-white p-1">
            {brand.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={brand.logoUrl} alt={brand.name} className="h-full w-full object-contain" />
            ) : (
              <span className="text-sm font-extrabold text-navy-900">3S</span>
            )}
          </span>
          <span className="min-w-0">
            <span className="block truncate text-lg font-extrabold leading-tight text-white">{brand.name}</span>
            <span className="block text-xs font-medium text-navy-200">Design &amp; Printing</span>
          </span>
        </Link>
        <button onClick={() => setOpen(false)} className="ml-auto grid h-9 w-9 place-items-center rounded-lg text-navy-100 hover:bg-white/10 lg:hidden" aria-label="Đóng menu">
          <X size={20} />
        </button>
      </div>

      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-2">
        {groups.map((g, gi) => (
          <div key={g.title ?? gi}>
            {g.title && <p className="mb-2 px-3 text-xs font-bold uppercase tracking-wider text-navy-300/70">{g.title}</p>}
            <ul className="space-y-1">
              {g.items.map((it) => {
                const Icon = ICONS[it.icon];
                const active = isActive(pathname, it.href);
                return (
                  <li key={it.href}>
                    <Link
                      href={it.href}
                      aria-current={active ? "page" : undefined}
                      className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] font-medium transition ${
                        active ? "bg-white/12 text-white shadow-sm ring-1 ring-white/10" : "text-navy-100/90 hover:bg-white/8 hover:text-white"
                      }`}
                    >
                      <Icon size={19} strokeWidth={1.75} className={active ? "text-accent" : ""} />
                      {it.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
        <Link href="/" target="_blank" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] font-medium text-navy-100/90 transition hover:bg-white/8 hover:text-white">
          <ExternalLink size={19} strokeWidth={1.75} /> Xem website
        </Link>
      </nav>

      <div className="flex items-center gap-3 border-t border-white/10 px-4 py-4">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-orange-500 text-lg font-bold text-white">
          {(user.name.trim()[0] ?? "Q").toUpperCase()}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold text-white">{user.name}</p>
          <p className="flex items-center gap-1 text-xs text-navy-200"><ShieldCheck size={13} /> {user.role}</p>
        </div>
        <button onClick={logout} disabled={loggingOut} title="Đăng xuất" aria-label="Đăng xuất" className="grid h-9 w-9 place-items-center rounded-lg text-navy-100 transition hover:bg-white/10 hover:text-white disabled:opacity-50">
          <LogOut size={18} />
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 lg:grid lg:grid-cols-[280px_1fr]">
      {/* Thanh bên – máy tính */}
      <aside className="hidden bg-navy-950 lg:sticky lg:top-0 lg:block lg:h-screen">{sidebar}</aside>

      {/* Thanh bên – điện thoại (ngăn kéo) */}
      <div className={`fixed inset-0 z-50 lg:hidden ${open ? "" : "pointer-events-none"}`} aria-hidden={!open}>
        <div onClick={() => setOpen(false)} className={`absolute inset-0 bg-slate-900/50 transition-opacity ${open ? "opacity-100" : "opacity-0"}`} />
        <aside className={`absolute inset-y-0 left-0 w-[300px] max-w-[85vw] bg-navy-950 shadow-2xl transition-transform duration-300 ${open ? "translate-x-0" : "-translate-x-full"}`}>
          {sidebar}
        </aside>
      </div>

      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-slate-200 bg-white/90 px-4 py-3 backdrop-blur lg:hidden">
          <button onClick={() => setOpen(true)} className="grid h-10 w-10 place-items-center rounded-xl bg-navy-950 text-white" aria-label="Mở menu quản trị">
            <Menu size={20} />
          </button>
          <p className="font-bold text-navy-900">{current?.label ?? "Quản trị"}</p>
        </header>
        <main className="p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}

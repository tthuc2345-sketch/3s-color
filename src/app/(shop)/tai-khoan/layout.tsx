import Link from "next/link";
import { requireUser } from "@/lib/auth";

export default async function AccountLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser("/tai-khoan");
  return (
    <div className="container-x grid gap-6 py-10 lg:grid-cols-[240px_1fr]">
      <aside className="card h-fit p-4">
        <div className="mb-3 flex items-center gap-3 border-b border-slate-100 pb-3">
          <span className="grid h-11 w-11 place-items-center rounded-full bg-navy-900 font-bold text-white">{user.name.charAt(0).toUpperCase()}</span>
          <div className="min-w-0">
            <p className="truncate font-semibold">{user.name}</p>
            <p className="truncate text-xs text-slate-500">{user.email}</p>
          </div>
        </div>
        <nav className="space-y-1 text-sm">
          <Link href="/tai-khoan" className="block rounded-lg px-3 py-2 hover:bg-navy-50">Thông tin tài khoản</Link>
          <Link href="/tai-khoan/don-hang" className="block rounded-lg px-3 py-2 hover:bg-navy-50">Đơn hàng của tôi</Link>
        </nav>
      </aside>
      <div>{children}</div>
    </div>
  );
}

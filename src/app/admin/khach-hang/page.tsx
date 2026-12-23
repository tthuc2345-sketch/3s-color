import Link from "next/link";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { DEBT_WHERE } from "@/lib/finance";
import { dateVN, vnd } from "@/lib/format";
import { SubmitButton } from "@/components/admin/ui";
import { toggleUserActive } from "../actions";

export const metadata = { title: "Khách hàng" };

export default async function Customers({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  await requirePermission("customers");
  const { q } = await searchParams;
  const users = await prisma.user.findMany({
    where: { role: "CUSTOMER", ...(q ? { OR: [{ name: { contains: q, mode: "insensitive" } }, { email: { contains: q, mode: "insensitive" } }, { phone: { contains: q } }] } : {}) },
    orderBy: { createdAt: "desc" },
    take: 200,
    select: { id: true, name: true, email: true, phone: true, address: true, isActive: true, createdAt: true, _count: { select: { orders: true } } },
  });
  const ids = users.map((u) => u.id);
  const [spent, owing] = await Promise.all([
    prisma.order.groupBy({ by: ["userId"], where: { userId: { in: ids }, status: { not: "CANCELLED" } }, _sum: { paidAmount: true } }),
    prisma.order.groupBy({ by: ["userId"], where: { userId: { in: ids }, ...DEBT_WHERE }, _sum: { total: true, paidAmount: true } }),
  ]);
  const debtOf = (id: string) => {
    const r = owing.find((s) => s.userId === id);
    return r ? (r._sum.total ?? 0) - (r._sum.paidAmount ?? 0) : 0;
  };
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-extrabold text-navy-900">Khách hàng ({users.length})</h1>
      <form className="card flex gap-3 p-4">
        <input name="q" defaultValue={q} placeholder="Tên, email, SĐT…" className="input max-w-xs" />
        <button className="btn-outline">Tìm</button>
      </form>
      <div className="card overflow-x-auto">
        <table className="table-x min-w-[820px]">
          <thead><tr><th>Khách hàng</th><th>Liên hệ</th><th>Địa chỉ</th><th>Đơn hàng</th><th>Đã thanh toán</th><th>Còn nợ</th><th>Ngày tạo</th><th></th></tr></thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className={u.isActive ? "" : "opacity-60"}>
                <td className="font-semibold">{u.name}{!u.isActive && <span className="badge ml-2 bg-rose-100 text-rose-700">Đã khóa</span>}</td>
                <td>{u.email}<p className="text-xs text-slate-400">{u.phone}</p></td>
                <td className="max-w-[220px] truncate">{u.address}</td>
                <td>{u._count.orders > 0 ? <Link href={`/admin/don-hang?q=${encodeURIComponent(u.phone || u.email)}`} className="font-semibold text-navy-700 hover:underline">{u._count.orders} đơn</Link> : 0}</td>
                <td>{vnd(spent.find((s) => s.userId === u.id)?._sum.paidAmount ?? 0)}</td>
                <td>{debtOf(u.id) > 0 ? <Link href="/admin/cong-no" className="font-semibold text-rose-600 hover:underline">{vnd(debtOf(u.id))}</Link> : <span className="text-slate-400">—</span>}</td>
                <td>{dateVN(u.createdAt)}</td>
                <td>
                  <form action={toggleUserActive}>
                    <input type="hidden" name="id" value={u.id} />
                    <SubmitButton className={`text-xs font-semibold hover:underline ${u.isActive ? "text-rose-600" : "text-emerald-600"}`} confirm={u.isActive ? `Khóa tài khoản ${u.email}?` : undefined}>{u.isActive ? "Khóa" : "Mở khóa"}</SubmitButton>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

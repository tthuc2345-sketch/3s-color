import type { Role } from "@prisma/client";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { ROLE_DESC as DESC, ROLE_LABEL } from "@/lib/permissions";
import { dateVN } from "@/lib/format";
import { SubmitButton } from "@/components/admin/ui";
import { createStaff, setUserRole, toggleUserActive } from "../actions";

export const metadata = { title: "Tài khoản & phân quyền" };

export default async function Staff({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const me = await requirePermission("staff");
  const { q } = await searchParams;
  const staff = await prisma.user.findMany({ where: { role: { not: "CUSTOMER" } }, orderBy: { createdAt: "asc" } });
  const found = q ? await prisma.user.findMany({ where: { role: "CUSTOMER", email: { contains: q, mode: "insensitive" } }, take: 10 }) : [];
  const roles = Object.keys(ROLE_LABEL) as Role[];

  const RoleForm = ({ id, role }: { id: string; role: Role }) => (
    <form action={setUserRole} className="flex gap-2">
      <input type="hidden" name="id" value={id} />
      <select name="role" defaultValue={role} className="input py-1.5">
        {roles.map((r) => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}
      </select>
      <SubmitButton className="btn-outline px-3 py-1.5">Lưu</SubmitButton>
    </form>
  );

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-navy-900">Phân quyền tài khoản quản trị</h1>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {roles.filter((r) => r !== "CUSTOMER").map((r) => (
          <div key={r} className="card p-4 text-sm"><b className="text-navy-900">{ROLE_LABEL[r]}</b><p className="text-slate-500">{DESC[r]}</p></div>
        ))}
      </div>
      <div className="card overflow-x-auto">
        <table className="table-x min-w-[720px]">
          <thead><tr><th>Tài khoản</th><th>Vai trò</th><th>Ngày tạo</th><th>Trạng thái</th></tr></thead>
          <tbody>
            {staff.map((u) => (
              <tr key={u.id}>
                <td><b>{u.name}</b><p className="text-xs text-slate-400">{u.email}</p></td>
                <td>{u.id === me.id ? <span className="badge bg-navy-50 text-navy-800">{ROLE_LABEL[u.role]} (bạn)</span> : <RoleForm id={u.id} role={u.role} />}</td>
                <td>{dateVN(u.createdAt)}</td>
                <td>
                  {u.id !== me.id && (
                    <form action={toggleUserActive}>
                      <input type="hidden" name="id" value={u.id} />
                      <input type="hidden" name="back" value="/admin/tai-khoan" />
                      <SubmitButton className={`text-xs font-semibold hover:underline ${u.isActive ? "text-rose-600" : "text-emerald-600"}`}>{u.isActive ? "Khóa" : "Mở khóa"}</SubmitButton>
                    </form>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <form action={createStaff} className="card space-y-3 p-5">
          <p className="font-bold text-navy-900">Tạo tài khoản quản trị mới</p>
          <input name="name" placeholder="Họ tên" className="input" />
          <input name="email" type="email" required placeholder="Email" className="input" />
          <input name="password" type="password" required minLength={8} placeholder="Mật khẩu (≥8 ký tự, chữ + số)" autoComplete="new-password" className="input" />
          <select name="role" defaultValue="EDITOR" className="input">
            {roles.filter((r) => r !== "CUSTOMER").map((r) => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}
          </select>
          <SubmitButton>Tạo tài khoản</SubmitButton>
        </form>
        <div className="card space-y-3 p-5">
          <p className="font-bold text-navy-900">Nâng quyền khách hàng có sẵn</p>
          <form className="flex gap-2"><input name="q" defaultValue={q} placeholder="Tìm theo email" className="input" /><button className="btn-outline">Tìm</button></form>
          {found.map((u) => (
            <div key={u.id} className="flex flex-wrap items-center justify-between gap-2 text-sm"><span>{u.name} – {u.email}</span><RoleForm id={u.id} role={u.role} /></div>
          ))}
          {q && !found.length && <p className="text-sm text-slate-500">Không tìm thấy.</p>}
        </div>
      </div>
    </div>
  );
}

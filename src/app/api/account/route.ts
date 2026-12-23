import { z } from "zod";
import { prisma } from "@/lib/db";
import { getCurrentUser, hashPassword, verifyPassword } from "@/lib/auth";
import { fail, ok, readJson, zodMessage } from "@/lib/api";

const schema = z.object({
  name: z.string().trim().min(2).max(100),
  phone: z.string().trim().regex(/^([0-9+ ]{9,15})?$/, "Số điện thoại không hợp lệ").optional(),
  address: z.string().trim().max(300).optional(),
  currentPassword: z.string().max(100).optional(),
  newPassword: z.string().max(100).optional(),
});

export async function PATCH(req: Request) {
  const user = await getCurrentUser();
  if (!user) return fail("Chưa đăng nhập", 401);
  const parsed = schema.safeParse(await readJson(req));
  if (!parsed.success) return fail(zodMessage(parsed.error));
  const d = parsed.data;
  const data: { name: string; phone: string | null; address: string | null; passwordHash?: string } = {
    name: d.name,
    phone: d.phone || null,
    address: d.address || null,
  };
  if (d.newPassword) {
    if (d.newPassword.length < 8 || !/[A-Za-z]/.test(d.newPassword) || !/[0-9]/.test(d.newPassword)) return fail("Mật khẩu mới tối thiểu 8 ký tự, gồm chữ và số");
    const row = await prisma.user.findUniqueOrThrow({ where: { id: user.id } });
    if (!d.currentPassword || !(await verifyPassword(d.currentPassword, row.passwordHash))) return fail("Mật khẩu hiện tại không đúng");
    data.passwordHash = await hashPassword(d.newPassword);
  }
  await prisma.user.update({ where: { id: user.id }, data });
  return ok({ ok: true });
}

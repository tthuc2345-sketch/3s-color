import { z } from "zod";
import { prisma } from "@/lib/db";
import { createSession, verifyPassword } from "@/lib/auth";
import { isStaff } from "@/lib/permissions";
import { fail, ok, rateLimit, readJson } from "@/lib/api";

const schema = z.object({ email: z.string().trim().toLowerCase().email(), password: z.string().min(1).max(100) });

export async function POST(req: Request) {
  if (!rateLimit(req, "login", 10, 10 * 60 * 1000)) return fail("Đăng nhập sai quá nhiều lần, thử lại sau 10 phút", 429);
  const parsed = schema.safeParse(await readJson(req));
  if (!parsed.success) return fail("Email hoặc mật khẩu không đúng", 401);
  const user = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  if (!user || !(await verifyPassword(parsed.data.password, user.passwordHash))) return fail("Email hoặc mật khẩu không đúng", 401);
  if (!user.isActive) return fail("Tài khoản đã bị khóa", 403);
  await createSession(user);
  return ok({ ok: true, staff: isStaff(user.role) });
}

import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { prisma } from "./db";
import { SESSION_COOKIE, SESSION_MAX_AGE, signSession, verifySession } from "./session";
import { can, type Permission } from "./permissions";

export async function hashPassword(pw: string) {
  return bcrypt.hash(pw, 10);
}

export async function verifyPassword(pw: string, hash: string) {
  return bcrypt.compare(pw, hash);
}

export async function createSession(user: { id: string; role: string; name: string }) {
  const token = await signSession({ sub: user.id, role: user.role, name: user.name });
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
}

export async function destroySession() {
  const jar = await cookies();
  jar.delete(SESSION_COOKIE);
}

/** Người dùng hiện tại, luôn đọc lại từ DB để quyền/trạng thái mới nhất có hiệu lực. */
export async function getCurrentUser() {
  const jar = await cookies();
  const session = await verifySession(jar.get(SESSION_COOKIE)?.value);
  if (!session) return null;
  const user = await prisma.user.findUnique({
    where: { id: session.sub },
    select: { id: true, email: true, name: true, phone: true, address: true, role: true, isActive: true },
  });
  if (!user || !user.isActive) return null;
  return user;
}

export type CurrentUser = NonNullable<Awaited<ReturnType<typeof getCurrentUser>>>;

/** Dùng trong trang server: chuyển hướng nếu chưa đăng nhập. */
export async function requireUser(next = "/") {
  const user = await getCurrentUser();
  if (!user) redirect(`/dang-nhap?next=${encodeURIComponent(next)}`);
  return user;
}

/** Dùng trong trang admin & server action: chặn nếu thiếu quyền. */
export async function requirePermission(perm: Permission) {
  const user = await getCurrentUser();
  if (!user) redirect("/dang-nhap?next=/admin");
  if (!can(user.role, perm)) redirect("/admin?denied=1");
  return user;
}

/** Dùng trong API route: trả về user hoặc null nếu thiếu quyền. */
export async function apiUserWith(perm?: Permission) {
  const user = await getCurrentUser();
  if (!user) return null;
  if (perm && !can(user.role, perm)) return null;
  return user;
}

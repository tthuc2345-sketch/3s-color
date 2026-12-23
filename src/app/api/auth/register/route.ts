import { z } from "zod";
import { prisma } from "@/lib/db";
import { createSession, hashPassword } from "@/lib/auth";
import { fail, ok, rateLimit, readJson, zodMessage } from "@/lib/api";

const schema = z.object({
  name: z.string().trim().min(2, "Họ tên quá ngắn").max(100),
  phone: z.string().trim().regex(/^[0-9+ ]{9,15}$/, "Số điện thoại không hợp lệ"),
  email: z.string().trim().toLowerCase().email("Email không hợp lệ").max(150),
  password: z
    .string()
    .min(8, "Mật khẩu tối thiểu 8 ký tự")
    .max(100)
    .regex(/[A-Za-z]/, "Mật khẩu cần có chữ cái")
    .regex(/[0-9]/, "Mật khẩu cần có chữ số"),
});

export async function POST(req: Request) {
  if (!rateLimit(req, "register", 10, 60 * 60 * 1000)) return fail("Bạn thao tác quá nhanh, vui lòng thử lại sau", 429);
  const parsed = schema.safeParse(await readJson(req));
  if (!parsed.success) return fail(zodMessage(parsed.error));
  const { name, phone, email, password } = parsed.data;
  if (await prisma.user.findUnique({ where: { email } })) return fail("Email đã được sử dụng");
  const user = await prisma.user.create({ data: { name, phone, email, passwordHash: await hashPassword(password) } });
  await createSession(user);
  return ok({ ok: true, staff: false }, 201);
}

import { z } from "zod";
import { prisma } from "@/lib/db";
import { fail, ok, rateLimit, readJson, zodMessage } from "@/lib/api";

const schema = z.object({
  name: z.string().trim().min(2, "Vui lòng nhập họ tên").max(100),
  phone: z.string().trim().regex(/^[0-9+ ]{9,15}$/, "Số điện thoại không hợp lệ"),
  email: z.union([z.string().trim().email("Email không hợp lệ").max(150), z.literal("")]).optional(),
  message: z.string().trim().min(5, "Nội dung quá ngắn").max(3000),
});

export async function POST(req: Request) {
  if (!rateLimit(req, "contact", 10, 60 * 60 * 1000)) return fail("Bạn gửi quá nhiều tin nhắn, thử lại sau", 429);
  const parsed = schema.safeParse(await readJson(req));
  if (!parsed.success) return fail(zodMessage(parsed.error));
  await prisma.contactMessage.create({ data: { ...parsed.data, email: parsed.data.email || null } });
  return ok({ ok: true }, 201);
}

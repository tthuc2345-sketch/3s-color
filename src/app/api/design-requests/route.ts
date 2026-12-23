import { z } from "zod";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { fail, ok, rateLimit, readJson, zodMessage } from "@/lib/api";

const schema = z.object({
  name: z.string().trim().min(2, "Vui lòng nhập họ tên").max(100),
  phone: z.string().trim().regex(/^[0-9+ ]{9,15}$/, "Số điện thoại không hợp lệ"),
  email: z.union([z.string().trim().email("Email không hợp lệ").max(150), z.literal("")]).optional(),
  service: z.string().trim().min(1).max(100),
  description: z.string().trim().min(10, "Mô tả tối thiểu 10 ký tự").max(3000),
  budget: z.string().trim().max(100).optional(),
  deadline: z.string().trim().max(100).optional(),
  fileId: z.string().max(50).nullish(),
});

/** POST /api/design-requests – gửi yêu cầu thiết kế riêng / báo giá */
export async function POST(req: Request) {
  if (!rateLimit(req, "design-request", 10, 60 * 60 * 1000)) return fail("Bạn gửi quá nhiều yêu cầu, thử lại sau", 429);
  const parsed = schema.safeParse(await readJson(req));
  if (!parsed.success) return fail(zodMessage(parsed.error));
  const d = parsed.data;
  const user = await getCurrentUser();
  if (d.fileId) {
    const f = await prisma.fileAsset.findFirst({ where: { id: d.fileId, kind: "CUSTOMER_UPLOAD", OR: [{ uploadedById: null }, ...(user ? [{ uploadedById: user.id }] : [])] } });
    if (!f) return fail("File đính kèm không hợp lệ");
  }
  const r = await prisma.designRequest.create({
    data: { ...d, email: d.email || null, budget: d.budget || null, deadline: d.deadline || null, fileId: d.fileId || null, userId: user?.id },
  });
  return ok({ id: r.id }, 201);
}

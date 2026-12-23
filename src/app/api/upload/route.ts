import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { allowedPrivate, MAX_UPLOAD_BYTES, savePrivate } from "@/lib/storage";
import { fail, ok, rateLimit } from "@/lib/api";

/** POST /api/upload – khách tải file thiết kế lên kho riêng tư (multipart field "file"). */
export async function POST(req: Request) {
  if (!rateLimit(req, "upload", 30, 60 * 60 * 1000)) return fail("Bạn đã tải lên quá nhiều file, thử lại sau", 429);
  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File) || file.size === 0) return fail("Không có file");
  if (file.size > MAX_UPLOAD_BYTES) return fail("File tối đa 50MB", 413);
  if (!allowedPrivate(file.name)) return fail("Định dạng file không được hỗ trợ");
  const user = await getCurrentUser();
  const key = await savePrivate(file);
  const asset = await prisma.fileAsset.create({
    data: {
      kind: "CUSTOMER_UPLOAD",
      storageKey: key,
      originalName: file.name.slice(0, 200),
      mimeType: file.type || "application/octet-stream",
      size: file.size,
      uploadedById: user?.id,
    },
  });
  return ok({ id: asset.id, name: asset.originalName }, 201);
}

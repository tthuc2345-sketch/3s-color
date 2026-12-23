import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { can } from "@/lib/permissions";
import { readPrivate } from "@/lib/storage";
import { fail } from "@/lib/api";

/**
 * GET /api/files/:id – tải file riêng tư.
 * Được phép khi: nhân viên có quyền liên quan, chủ sở hữu file (người upload), hoặc đã được cấp quyền (DownloadGrant).
 */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) return fail("Vui lòng đăng nhập", 401);
  const file = await prisma.fileAsset.findUnique({ where: { id } });
  if (!file) return fail("Không tìm thấy file", 404);

  const staffOk =
    (file.kind === "TEMPLATE_SOURCE" && can(user.role, "products")) ||
    (file.kind !== "TEMPLATE_SOURCE" && (can(user.role, "orders") || can(user.role, "requests")));
  const ownerOk = file.uploadedById === user.id && file.kind === "CUSTOMER_UPLOAD";
  const grantOk = !staffOk && !ownerOk ? !!(await prisma.downloadGrant.findUnique({ where: { userId_fileId: { userId: user.id, fileId: id } } })) : false;
  if (!staffOk && !ownerOk && !grantOk) return fail("Bạn chưa được cấp quyền tải file này", 403);

  const data = await readPrivate(file.storageKey).catch(() => null);
  if (!data) return fail("File không còn tồn tại", 404);
  return new Response(new Uint8Array(data), {
    headers: {
      "Content-Type": "application/octet-stream",
      "Content-Length": String(data.length),
      "Content-Disposition": `attachment; filename*=UTF-8''${encodeURIComponent(file.originalName)}`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

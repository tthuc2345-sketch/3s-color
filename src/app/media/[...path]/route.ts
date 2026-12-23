import { readMedia } from "@/lib/storage";

/** GET /media/... – ảnh công khai do quản trị viên tải lên (sản phẩm, banner, logo). */
export async function GET(_req: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  const file = await readMedia(path);
  if (!file) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(file.data), {
    headers: {
      "Content-Type": file.type,
      "Cache-Control": "public, max-age=604800",
      "X-Content-Type-Options": "nosniff",
      // chặn script trong SVG tải lên
      "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; img-src data:; sandbox",
    },
  });
}

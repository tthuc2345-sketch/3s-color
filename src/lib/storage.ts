import "server-only";
import { promises as fs } from "fs";
import path from "path";
import crypto from "crypto";

/**
 * Lưu trữ file (thư mục STORAGE_DIR, mặc định ./storage):
 * - storage/private/: file khách hàng & file nguồn mẫu – chỉ tải qua /api/files/[id] có kiểm tra quyền.
 * - storage/media/: ảnh sản phẩm, banner, logo – phục vụ công khai qua /media/... (src/app/media).
 * Có thể thay thế bằng S3/R2 bằng cách viết lại các hàm dưới đây.
 */
const ROOT = process.env.STORAGE_DIR ? path.resolve(process.env.STORAGE_DIR) : path.join(process.cwd(), "storage");
const PRIVATE_DIR = path.join(ROOT, "private");
export const MEDIA_DIR = path.join(ROOT, "media");

export const MAX_UPLOAD_BYTES = 50 * 1024 * 1024; // 50MB

const PRIVATE_EXT = [".pdf", ".ai", ".psd", ".cdr", ".eps", ".svg", ".png", ".jpg", ".jpeg", ".tif", ".tiff", ".zip", ".rar"];
const IMAGE_EXT = [".png", ".jpg", ".jpeg", ".webp", ".svg", ".gif"];

export function allowedPrivate(name: string) {
  return PRIVATE_EXT.includes(path.extname(name).toLowerCase());
}
export function allowedImage(name: string) {
  return IMAGE_EXT.includes(path.extname(name).toLowerCase());
}

function safeKey(originalName: string) {
  const ext = path.extname(originalName).toLowerCase().replace(/[^a-z0-9.]/g, "");
  const day = new Date().toISOString().slice(0, 10);
  return `${day}/${crypto.randomUUID()}${ext}`;
}

export async function savePrivate(file: File) {
  const key = safeKey(file.name);
  const full = path.join(PRIVATE_DIR, key);
  await fs.mkdir(path.dirname(full), { recursive: true });
  await fs.writeFile(full, Buffer.from(await file.arrayBuffer()));
  return key;
}

export async function readPrivate(key: string) {
  const full = path.resolve(PRIVATE_DIR, key);
  if (!full.startsWith(path.resolve(PRIVATE_DIR))) throw new Error("Đường dẫn không hợp lệ");
  return fs.readFile(full);
}

export async function deletePrivate(key: string) {
  const full = path.resolve(PRIVATE_DIR, key);
  if (!full.startsWith(path.resolve(PRIVATE_DIR))) return;
  await fs.rm(full, { force: true });
}

export async function savePublicImage(file: File, folder = "images") {
  const ext = path.extname(file.name).toLowerCase();
  const name = `${crypto.randomUUID()}${ext}`;
  const dir = path.join(MEDIA_DIR, folder);
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(path.join(dir, name), Buffer.from(await file.arrayBuffer()));
  return `/media/${folder}/${name}`;
}

const MIME: Record<string, string> = { ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".gif": "image/gif", ".svg": "image/svg+xml" };

export async function readMedia(parts: string[]) {
  const full = path.resolve(MEDIA_DIR, ...parts);
  if (!full.startsWith(MEDIA_DIR + path.sep)) return null;
  const type = MIME[path.extname(full).toLowerCase()];
  if (!type) return null;
  const data = await fs.readFile(full).catch(() => null);
  return data ? { data, type } : null;
}

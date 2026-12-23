/**
 * Ô cài đặt "zalo" nhận số điện thoại (098…) hoặc link Zalo đầy đủ
 * (https://zalo.me/…, link Zalo OA, link nhóm…). Trả về link mở Zalo.
 * Chỉ chấp nhận http(s) để tránh chèn link độc hại.
 */
export function zaloHref(value: string): string {
  const v = value.trim();
  if (/^https?:\/\//i.test(v)) return v;
  if (/^(www\.)?zalo\.me\//i.test(v)) return `https://${v}`;
  return `https://zalo.me/${v.replace(/[^0-9A-Za-z_.-]/g, "")}`;
}

/** Chữ hiển thị cạnh biểu tượng Zalo: số điện thoại, hoặc "Nhắn tin Zalo" nếu là link */
export function zaloLabel(value: string): string {
  const v = value.trim();
  return /^(https?:\/\/|(www\.)?zalo\.me\/)/i.test(v) ? "Nhắn tin Zalo" : v;
}

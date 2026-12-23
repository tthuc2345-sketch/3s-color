import type { OrderStatus, PaymentStatus, RequestStatus } from "@prisma/client";

export const vnd = (n: number) => new Intl.NumberFormat("vi-VN").format(Math.round(n)) + "đ";

export const dateVN = (d: Date | string) =>
  new Intl.DateTimeFormat("vi-VN", { dateStyle: "short", timeStyle: "short", timeZone: "Asia/Ho_Chi_Minh" }).format(new Date(d));

export const ORDER_STATUS: Record<OrderStatus, { label: string; cls: string; bar: string }> = {
  PENDING: { label: "Chờ báo giá / xác nhận", cls: "bg-amber-100 text-amber-800", bar: "bg-amber-400" },
  CONFIRMED: { label: "Đã xác nhận", cls: "bg-sky-100 text-sky-800", bar: "bg-sky-500" },
  DESIGNING: { label: "Đang thiết kế", cls: "bg-indigo-100 text-indigo-800", bar: "bg-indigo-500" },
  PROOFING: { label: "Chờ duyệt mẫu", cls: "bg-fuchsia-100 text-fuchsia-800", bar: "bg-fuchsia-500" },
  PRINTING: { label: "Đang in ấn", cls: "bg-violet-100 text-violet-800", bar: "bg-violet-500" },
  FINISHING: { label: "Gia công & kiểm tra", cls: "bg-orange-100 text-orange-800", bar: "bg-orange-500" },
  SHIPPING: { label: "Đang giao hàng", cls: "bg-cyan-100 text-cyan-800", bar: "bg-cyan-500" },
  COMPLETED: { label: "Hoàn thành", cls: "bg-emerald-100 text-emerald-800", bar: "bg-emerald-500" },
  CANCELLED: { label: "Đã hủy", cls: "bg-rose-100 text-rose-800", bar: "bg-rose-400" },
};

/** Các công đoạn đang "trong xưởng" (tính là đang sản xuất) */
export const IN_PRODUCTION: OrderStatus[] = ["CONFIRMED", "DESIGNING", "PROOFING", "PRINTING", "FINISHING"];
/** Đơn còn mở (chưa xong, chưa hủy) */
export const OPEN_STATUSES: OrderStatus[] = ["PENDING", "CONFIRMED", "DESIGNING", "PROOFING", "PRINTING", "FINISHING", "SHIPPING"];

export const PAYMENT_STATUS: Record<PaymentStatus, string> = {
  UNPAID: "Chưa thanh toán",
  PARTIAL: "Đã cọc / trả một phần",
  PAID: "Đã thanh toán đủ",
  REFUNDED: "Đã hoàn tiền",
};

export const PAYMENT_CLS: Record<PaymentStatus, string> = {
  UNPAID: "bg-slate-100 text-slate-600",
  PARTIAL: "bg-amber-100 text-amber-800",
  PAID: "bg-emerald-100 text-emerald-800",
  REFUNDED: "bg-rose-100 text-rose-700",
};

/** Số tiền khách còn nợ của một đơn */
export const remaining = (o: { total: number; paidAmount: number; status: OrderStatus; paymentStatus: PaymentStatus }) =>
  o.status === "CANCELLED" || o.paymentStatus === "REFUNDED" ? 0 : Math.max(0, o.total - o.paidAmount);

export const dayVN = (d: Date | string) => new Intl.DateTimeFormat("vi-VN", { dateStyle: "short", timeZone: "Asia/Ho_Chi_Minh" }).format(new Date(d));

/** "YYYY-MM" của thời điểm d theo giờ Việt Nam */
export const monthKeyVN = (d = new Date()) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh", year: "numeric", month: "2-digit" }).format(d);

/** 0h ngày 1 của tháng "YYYY-MM" lệch `offset` tháng, theo giờ Việt Nam */
export function monthStartVN(offset = 0, key = monthKeyVN()) {
  const [y, m] = key.split("-").map(Number);
  const d = new Date(Date.UTC(y, m - 1 + offset, 1));
  return new Date(`${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-01T00:00:00+07:00`);
}

/** Mốc 0h hôm nay theo giờ Việt Nam */
export function startOfTodayVN() {
  const now = new Date();
  const ymd = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh" }).format(now); // YYYY-MM-DD
  return new Date(`${ymd}T00:00:00+07:00`);
}

export const REQUEST_STATUS: Record<RequestStatus, string> = {
  NEW: "Mới",
  PROCESSING: "Đang xử lý",
  QUOTED: "Đã báo giá",
  DONE: "Hoàn tất",
  CANCELLED: "Đã hủy",
};

export function slugify(s: string) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function orderCode() {
  const d = new Date();
  const ymd = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  return `TD${ymd}${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
}

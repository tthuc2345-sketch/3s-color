/** Danh mục dùng chung cho kho vật tư và sổ thu chi (dùng được cả ở client lẫn server) */

export const SUPPLY_GROUPS = ["Giấy", "Decal", "Bạt", "Mực in", "Màng cán", "Phụ kiện", "Khác"] as const;
export const SUPPLY_UNITS = ["tờ", "ram", "m²", "cuộn", "lít", "hộp", "cái", "kg"] as const;

export const EXPENSE_CATEGORIES = [
  "Vật tư",
  "Gia công thuê ngoài",
  "Lương & thưởng",
  "Mặt bằng",
  "Điện nước, internet",
  "Vận chuyển",
  "Bảo trì máy móc",
  "Marketing",
  "Chi khác",
] as const;
export const INCOME_CATEGORIES = ["Bán phế liệu", "Thu khác"] as const;

export const STOCK_TYPE: Record<"IN" | "OUT" | "ADJUST", { label: string; cls: string }> = {
  IN: { label: "Nhập kho", cls: "bg-emerald-100 text-emerald-800" },
  OUT: { label: "Xuất kho", cls: "bg-sky-100 text-sky-800" },
  ADJUST: { label: "Kiểm kê", cls: "bg-amber-100 text-amber-800" },
};

/** Hiển thị số lượng: tối đa 2 chữ số thập phân, kiểu Việt Nam */
export const qtyVN = (n: number) => n.toLocaleString("vi-VN", { maximumFractionDigits: 2 });

/** Chuẩn hóa số nhập từ form ("12,5" hoặc "12.5") */
export function parseQty(v: unknown) {
  const n = Number(String(v ?? "").trim().replace(/\s/g, "").replace(",", "."));
  return Number.isFinite(n) ? Math.round(n * 100) / 100 : NaN;
}

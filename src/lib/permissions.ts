import type { Role } from "@prisma/client";

export type Permission =
  | "dashboard"
  | "products"
  | "categories"
  | "pricing"
  | "coupons"
  | "orders"
  | "finance" // xem doanh thu, công nợ; ghi nhận thu tiền / hoàn tiền
  | "accounting" // sổ thu chi, chi phí, lợi nhuận
  | "inventory" // kho vật tư: nhập, xuất, kiểm kê
  | "customers"
  | "requests"
  | "content"
  | "staff";

const ALL: Permission[] = ["dashboard", "products", "categories", "pricing", "coupons", "orders", "finance", "accounting", "inventory", "customers", "requests", "content"];

const MATRIX: Record<Role, Permission[]> = {
  CUSTOMER: [],
  EDITOR: ["dashboard", "products", "categories", "content", "requests"],
  SALES: ["dashboard", "orders", "finance", "customers", "requests"],
  DESIGNER: ["dashboard", "orders", "requests"],
  PRODUCTION: ["dashboard", "orders", "inventory"],
  WAREHOUSE: ["dashboard", "inventory"],
  ACCOUNTANT: ["dashboard", "orders", "finance", "accounting", "inventory", "customers"],
  MANAGER: ALL,
  ADMIN: [...ALL, "staff"],
};

export const ROLE_LABEL: Record<Role, string> = {
  CUSTOMER: "Khách hàng",
  EDITOR: "Biên tập website",
  SALES: "Kinh doanh",
  DESIGNER: "Thiết kế (Designer)",
  PRODUCTION: "Sản xuất",
  WAREHOUSE: "Nhân viên kho",
  ACCOUNTANT: "Kế toán",
  MANAGER: "Quản lý",
  ADMIN: "Quản trị viên",
};

export const ROLE_DESC: Record<Role, string> = {
  CUSTOMER: "Không có quyền quản trị",
  EDITOR: "Sản phẩm, danh mục, giao diện website, yêu cầu báo giá",
  SALES: "Đơn hàng, khách hàng, yêu cầu báo giá, thu tiền & công nợ",
  DESIGNER: "Xem đơn, cập nhật tiến độ thiết kế – duyệt mẫu, gửi file cho khách",
  PRODUCTION: "Cập nhật tiến độ in – gia công – giao hàng, xuất vật tư cho đơn",
  WAREHOUSE: "Nhập, xuất, kiểm kê kho vật tư",
  ACCOUNTANT: "Thu tiền, công nợ, sổ thu chi, lợi nhuận, giá trị tồn kho",
  MANAGER: "Toàn bộ kinh doanh, vận hành, tài chính và website (trừ phân quyền)",
  ADMIN: "Toàn quyền, bao gồm phân quyền tài khoản",
};

export function can(role: Role | string | undefined, perm: Permission) {
  if (!role || !(role in MATRIX)) return false;
  return MATRIX[role as Role].includes(perm);
}

export function isStaff(role: Role | string | undefined) {
  return !!role && role !== "CUSTOMER" && role in MATRIX;
}

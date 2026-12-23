import type { Metadata } from "next";
import { Suspense } from "react";
import { requirePermission } from "@/lib/auth";
import { can, ROLE_LABEL, type Permission } from "@/lib/permissions";
import { getSettings } from "@/lib/settings";
import { Flash } from "@/components/admin/ui";
import AdminShell, { type AdminGroup, type AdminIcon } from "@/components/admin/AdminShell";

export const metadata: Metadata = { title: { default: "Quản trị", template: "%s | Quản trị 3S COLOR" }, robots: { index: false } };
export const dynamic = "force-dynamic";

type Item = { href: string; label: string; icon: AdminIcon; perm: Permission };
const MENU: { title?: string; items: Item[] }[] = [
  {
    title: "Tổng quan",
    items: [{ href: "/admin", label: "Dashboard", icon: "LayoutDashboard", perm: "dashboard" }],
  },
  {
    title: "Kinh doanh",
    items: [
      { href: "/admin/don-hang", label: "Quản lý đơn hàng", icon: "ClipboardList", perm: "orders" },
      { href: "/admin/yeu-cau", label: "Yêu cầu báo giá", icon: "MessageSquareQuote", perm: "requests" },
      { href: "/admin/khach-hang", label: "Khách hàng", icon: "Users", perm: "customers" },
      { href: "/admin/cong-no", label: "Thu tiền & công nợ", icon: "HandCoins", perm: "finance" },
    ],
  },
  {
    title: "Vận hành",
    items: [{ href: "/admin/kho", label: "Kho vật tư", icon: "Warehouse", perm: "inventory" }],
  },
  {
    title: "Sản phẩm & giá",
    items: [
      { href: "/admin/san-pham", label: "Sản phẩm & dịch vụ", icon: "Package", perm: "products" },
      { href: "/admin/danh-muc", label: "Danh mục", icon: "FolderTree", perm: "categories" },
      { href: "/admin/bang-gia", label: "Bảng giá & chất liệu", icon: "Tags", perm: "pricing" },
      { href: "/admin/ma-giam-gia", label: "Mã giảm giá", icon: "TicketPercent", perm: "coupons" },
    ],
  },
  {
    title: "Quản lý website",
    items: [{ href: "/admin/giao-dien", label: "Banner & giao diện", icon: "Images", perm: "content" }],
  },
  {
    title: "Quản trị doanh nghiệp",
    items: [
      { href: "/admin/thu-chi", label: "Thu chi & lợi nhuận", icon: "Wallet", perm: "accounting" },
      { href: "/admin/tai-khoan", label: "Nhân viên & phân quyền", icon: "UserCog", perm: "staff" },
    ],
  },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const [user, s] = await Promise.all([requirePermission("dashboard"), getSettings()]);
  const groups: AdminGroup[] = MENU.map((g) => ({
    title: g.title,
    items: g.items.filter((m) => can(user.role, m.perm)).map(({ href, label, icon }) => ({ href, label, icon })),
  })).filter((g) => g.items.length > 0);

  return (
    <AdminShell groups={groups} user={{ name: user.name, role: ROLE_LABEL[user.role] }} brand={{ name: s.siteName, logoUrl: s.logoUrl }}>
      <Suspense>
        <Flash />
      </Suspense>
      {children}
    </AdminShell>
  );
}

"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { Prisma, type CategoryType, type OrderStatus, type PaymentMethod, type PaymentStatus, type PricingMode, type RequestStatus, type Role } from "@prisma/client";
import { prisma } from "@/lib/db";
import { hashPassword, requirePermission } from "@/lib/auth";
import { allowedImage, allowedPrivate, deletePrivate, MAX_UPLOAD_BYTES, savePrivate, savePublicImage } from "@/lib/storage";
import { ORDER_STATUS, remaining, slugify, vnd } from "@/lib/format";
import { ROLE_LABEL } from "@/lib/permissions";
import { DEFAULT_SETTINGS } from "@/lib/settings";

// ---------- helpers ----------
const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const optStr = (f: FormData, k: string) => str(f, k) || null;
const int = (f: FormData, k: string, def = 0) => {
  const n = Number(str(f, k));
  return Number.isFinite(n) ? Math.round(n) : def;
};
const optInt = (f: FormData, k: string) => (str(f, k) === "" ? null : int(f, k));
const bool = (f: FormData, k: string) => f.get(k) === "on" || f.get(k) === "true";
const files = (f: FormData, k: string) => f.getAll(k).filter((x): x is File => x instanceof File && x.size > 0);

function back(path: string, msg: string, err = false): never {
  const sep = path.includes("?") ? "&" : "?";
  redirect(`${path}${sep}${err ? "err" : "msg"}=${encodeURIComponent(msg)}`);
}

function refreshShop() {
  revalidatePath("/", "layout");
}

// ---------- Sản phẩm ----------
export async function saveProduct(f: FormData) {
  const user = await requirePermission("products");
  const id = optStr(f, "id");
  const name = str(f, "name");
  if (name.length < 2) back(id ? `/admin/san-pham/${id}` : "/admin/san-pham/moi", "Tên sản phẩm quá ngắn", true);
  const slug = slugify(str(f, "slug") || name);
  const data = {
    name,
    slug,
    sku: optStr(f, "sku"),
    categoryId: str(f, "categoryId"),
    shortDesc: optStr(f, "shortDesc"),
    description: optStr(f, "description"),
    pricingMode: (str(f, "pricingMode") || "FIXED") as PricingMode,
    basePrice: Math.max(0, int(f, "basePrice")),
    defaultWidth: optInt(f, "defaultWidth"),
    defaultHeight: optInt(f, "defaultHeight"),
    sizeLabel: optStr(f, "sizeLabel"),
    tags: str(f, "tags").split(",").map((t) => t.trim().toLowerCase()).filter(Boolean),
    isFeatured: bool(f, "isFeatured"),
    isActive: bool(f, "isActive"),
    allowUpload: bool(f, "allowUpload"),
  };
  const materialIds = f.getAll("materialIds").map(String);
  let productId = id;
  try {
    if (id) {
      await prisma.$transaction([
        prisma.product.update({ where: { id }, data }),
        prisma.productMaterial.deleteMany({ where: { productId: id } }),
        prisma.productMaterial.createMany({ data: materialIds.map((materialId) => ({ productId: id, materialId })) }),
      ]);
    } else {
      const p = await prisma.product.create({ data: { ...data, materials: { create: materialIds.map((materialId) => ({ materialId })) } } });
      productId = p.id;
    }
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") back(id ? `/admin/san-pham/${id}` : "/admin/san-pham/moi", "Đường dẫn (slug) hoặc mã SKU đã tồn tại", true);
    throw e;
  }

  // ảnh public
  const imgs = files(f, "images");
  const count = await prisma.productImage.count({ where: { productId: productId! } });
  for (const [i, file] of imgs.entries()) {
    if (!allowedImage(file.name) || file.size > 10 * 1024 * 1024) continue;
    const url = await savePublicImage(file, "products");
    await prisma.productImage.create({ data: { productId: productId!, url, alt: name, sortOrder: count + i } });
  }
  // file nguồn riêng tư (mẫu thiết kế)
  for (const file of files(f, "sourceFiles")) {
    if (!allowedPrivate(file.name) || file.size > MAX_UPLOAD_BYTES) continue;
    const key = await savePrivate(file);
    await prisma.fileAsset.create({
      data: { kind: "TEMPLATE_SOURCE", storageKey: key, originalName: file.name.slice(0, 200), mimeType: file.type || "application/octet-stream", size: file.size, productId: productId!, uploadedById: user.id },
    });
  }
  refreshShop();
  back(`/admin/san-pham/${productId}`, "Đã lưu sản phẩm");
}

export async function deleteProduct(f: FormData) {
  await requirePermission("products");
  const id = str(f, "id");
  const sources = await prisma.fileAsset.findMany({ where: { productId: id, kind: "TEMPLATE_SOURCE" } });
  const sold = await prisma.downloadGrant.count({ where: { fileId: { in: sources.map((s) => s.id) } } });
  if (sold > 0) {
    // đã có khách mua → chỉ ẩn để giữ quyền tải file của khách
    await prisma.product.update({ where: { id }, data: { isActive: false } });
    refreshShop();
    back("/admin/san-pham", "Sản phẩm đã có khách mua nên được chuyển sang trạng thái ẩn");
  }
  await prisma.product.delete({ where: { id } });
  for (const s of sources) {
    await deletePrivate(s.storageKey);
    await prisma.fileAsset.delete({ where: { id: s.id } });
  }
  refreshShop();
  back("/admin/san-pham", "Đã xóa sản phẩm");
}

export async function deleteProductImage(f: FormData) {
  await requirePermission("products");
  const img = await prisma.productImage.delete({ where: { id: str(f, "id") } });
  refreshShop();
  back(`/admin/san-pham/${img.productId}`, "Đã xóa ảnh");
}

export async function deleteSourceFile(f: FormData) {
  await requirePermission("products");
  const file = await prisma.fileAsset.findUniqueOrThrow({ where: { id: str(f, "id") } });
  await prisma.fileAsset.delete({ where: { id: file.id } });
  await deletePrivate(file.storageKey);
  back(`/admin/san-pham/${file.productId}`, "Đã xóa file");
}

// ---------- Danh mục ----------
export async function saveCategory(f: FormData) {
  await requirePermission("categories");
  const id = optStr(f, "id");
  const name = str(f, "name");
  if (name.length < 2) back("/admin/danh-muc", "Tên danh mục quá ngắn", true);
  const data = {
    name,
    slug: slugify(str(f, "slug") || name),
    type: (str(f, "type") || "DESIGN") as CategoryType,
    description: optStr(f, "description"),
    sortOrder: int(f, "sortOrder"),
    isActive: bool(f, "isActive"),
  };
  const img = files(f, "image")[0];
  const image = img && allowedImage(img.name) ? await savePublicImage(img, "categories") : undefined;
  try {
    if (id) await prisma.category.update({ where: { id }, data: { ...data, ...(image ? { image } : {}) } });
    else await prisma.category.create({ data: { ...data, image } });
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") back("/admin/danh-muc", "Slug đã tồn tại", true);
    throw e;
  }
  refreshShop();
  back("/admin/danh-muc", "Đã lưu danh mục");
}

export async function deleteCategory(f: FormData) {
  await requirePermission("categories");
  const id = str(f, "id");
  if (await prisma.product.count({ where: { categoryId: id } })) back("/admin/danh-muc", "Danh mục còn sản phẩm, hãy chuyển sản phẩm trước khi xóa", true);
  await prisma.category.delete({ where: { id } });
  refreshShop();
  back("/admin/danh-muc", "Đã xóa danh mục");
}

// ---------- Chất liệu & bảng giá ----------
export async function saveMaterial(f: FormData) {
  await requirePermission("pricing");
  const id = optStr(f, "id");
  const data = {
    name: str(f, "name"),
    description: optStr(f, "description"),
    pricePerM2: Math.max(0, int(f, "pricePerM2")),
    pricePerUnit: Math.max(0, int(f, "pricePerUnit")),
    minPrice: Math.max(0, int(f, "minPrice")),
    sortOrder: int(f, "sortOrder"),
    isActive: bool(f, "isActive"),
  };
  if (data.name.length < 2) back("/admin/bang-gia", "Tên chất liệu quá ngắn", true);
  if (id) await prisma.material.update({ where: { id }, data });
  else await prisma.material.create({ data });
  refreshShop();
  back("/admin/bang-gia", "Đã lưu chất liệu");
}

export async function deleteMaterial(f: FormData) {
  await requirePermission("pricing");
  await prisma.material.delete({ where: { id: str(f, "id") } });
  refreshShop();
  back("/admin/bang-gia", "Đã xóa chất liệu");
}

export async function saveTier(f: FormData) {
  await requirePermission("pricing");
  const id = optStr(f, "id");
  const data = { minQty: Math.max(1, int(f, "minQty")), discountPercent: Math.min(90, Math.max(0, int(f, "discountPercent"))) };
  try {
    if (id) await prisma.quantityTier.update({ where: { id }, data });
    else await prisma.quantityTier.create({ data });
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") back("/admin/bang-gia", "Mốc số lượng đã tồn tại", true);
    throw e;
  }
  refreshShop();
  back("/admin/bang-gia", "Đã lưu bậc chiết khấu");
}

export async function deleteTier(f: FormData) {
  await requirePermission("pricing");
  await prisma.quantityTier.delete({ where: { id: str(f, "id") } });
  refreshShop();
  back("/admin/bang-gia", "Đã xóa bậc chiết khấu");
}

// ---------- Mã giảm giá ----------
export async function saveCoupon(f: FormData) {
  await requirePermission("coupons");
  const id = optStr(f, "id");
  const code = str(f, "code").toUpperCase().replace(/[^A-Z0-9_-]/g, "");
  if (code.length < 3) back("/admin/ma-giam-gia", "Mã tối thiểu 3 ký tự (A-Z, 0-9)", true);
  const type = str(f, "type") === "FIXED" ? "FIXED" : "PERCENT";
  const value = Math.max(0, int(f, "value"));
  if (type === "PERCENT" && value > 100) back("/admin/ma-giam-gia", "Phần trăm tối đa 100", true);
  const date = (k: string) => (str(f, k) ? new Date(str(f, k)) : null);
  const data = { code, type, value, minOrder: Math.max(0, int(f, "minOrder")), maxUses: optInt(f, "maxUses"), startsAt: date("startsAt"), endsAt: date("endsAt"), isActive: bool(f, "isActive") } as const;
  try {
    if (id) await prisma.coupon.update({ where: { id }, data });
    else await prisma.coupon.create({ data });
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") back("/admin/ma-giam-gia", "Mã đã tồn tại", true);
    throw e;
  }
  back("/admin/ma-giam-gia", "Đã lưu mã giảm giá");
}

export async function deleteCoupon(f: FormData) {
  await requirePermission("coupons");
  await prisma.coupon.delete({ where: { id: str(f, "id") } });
  back("/admin/ma-giam-gia", "Đã xóa mã giảm giá");
}

// ---------- Đơn hàng ----------
async function grantOrderFiles(orderId: string) {
  const order = await prisma.order.findUniqueOrThrow({ where: { id: orderId }, include: { items: true } });
  const productIds = order.items.map((i) => i.productId).filter(Boolean) as string[];
  const files = await prisma.fileAsset.findMany({ where: { productId: { in: productIds }, kind: "TEMPLATE_SOURCE" } });
  for (const file of files) {
    await prisma.downloadGrant.upsert({
      where: { userId_fileId: { userId: order.userId, fileId: file.id } },
      create: { userId: order.userId, fileId: file.id, orderId },
      update: {},
    });
  }
  return files.length;
}

export async function updateOrderStatus(f: FormData) {
  await requirePermission("orders");
  const id = str(f, "id");
  const status = str(f, "status") as OrderStatus;
  if (!(status in ORDER_STATUS)) back(`/admin/don-hang/${id}`, "Trạng thái không hợp lệ", true);
  const note = optStr(f, "note");
  await prisma.order.update({ where: { id }, data: { status, logs: { create: { status, note } } } });
  back(`/admin/don-hang/${id}`, "Đã cập nhật tiến độ");
}

/** Hạn giao hàng + nhân viên phụ trách */
export async function updateOrderInfo(f: FormData) {
  await requirePermission("orders");
  const id = str(f, "id");
  const due = str(f, "dueDate");
  if (due && !/^\d{4}-\d{2}-\d{2}$/.test(due)) back(`/admin/don-hang/${id}`, "Ngày giao không hợp lệ", true);
  const assigneeId = optStr(f, "assigneeId");
  if (assigneeId) {
    const staff = await prisma.user.findFirst({ where: { id: assigneeId, isActive: true, role: { not: "CUSTOMER" } } });
    if (!staff) back(`/admin/don-hang/${id}`, "Nhân viên phụ trách không hợp lệ", true);
  }
  await prisma.order.update({
    where: { id },
    data: { dueDate: due ? new Date(`${due}T23:59:00+07:00`) : null, assigneeId },
  });
  back(`/admin/don-hang/${id}`, "Đã lưu hạn giao & người phụ trách");
}

/** Ghi nhận một lần thu tiền: đặt cọc, thanh toán thêm, hoặc thu đủ phần còn lại */
export async function recordPayment(f: FormData) {
  const me = await requirePermission("finance");
  const id = str(f, "id");
  const path = `/admin/don-hang/${id}`;
  const method: PaymentMethod = str(f, "method") === "BANK_TRANSFER" ? "BANK_TRANSFER" : "COD";
  const order = await prisma.order.findUniqueOrThrow({ where: { id } });
  if (order.status === "CANCELLED" || order.paymentStatus === "REFUNDED") back(path, "Đơn đã hủy hoặc đã hoàn tiền, không thể thu thêm", true);
  const left = remaining(order);
  const amount = f.get("full") === "1" ? left : int(f, "amount");
  if (amount <= 0) back(path, left === 0 ? "Đơn này đã thanh toán đủ" : "Số tiền phải lớn hơn 0", true);
  if (amount > left) back(path, `Số tiền vượt quá số khách còn nợ (${vnd(left)})`, true);
  const paid = order.paidAmount + amount;
  const paymentStatus: PaymentStatus = paid >= order.total ? "PAID" : "PARTIAL";
  const note = optStr(f, "note") ?? (order.paidAmount === 0 ? (paymentStatus === "PAID" ? "Thanh toán đủ" : "Đặt cọc") : "Thanh toán thêm");
  const changed = await prisma.$transaction(async (tx) => {
    // chống ghi trùng khi 2 người bấm cùng lúc
    const r = await tx.order.updateMany({ where: { id, paidAmount: order.paidAmount }, data: { paidAmount: paid, paymentStatus } });
    if (r.count === 0) return false;
    await tx.orderPayment.create({ data: { orderId: id, amount, method, note, createdById: me.id } });
    if (order.status === "PENDING") {
      await tx.order.update({ where: { id }, data: { status: "CONFIRMED", logs: { create: { status: "CONFIRMED", note: `Đã nhận ${note.toLowerCase()}` } } } });
    }
    return true;
  });
  if (!changed) back(path, "Đơn vừa được người khác cập nhật, vui lòng thử lại", true);
  let extra = "";
  if (paymentStatus === "PAID") {
    const n = await grantOrderFiles(id);
    if (n) extra = ` và cấp quyền tải ${n} file mẫu`;
  }
  back(path, `Đã ghi nhận thu ${vnd(amount)}${extra}`);
}

/** Xóa một lần thu ghi nhầm */
export async function deletePayment(f: FormData) {
  await requirePermission("finance");
  const pid = str(f, "paymentId");
  const p = await prisma.orderPayment.findUniqueOrThrow({ where: { id: pid }, include: { order: true } });
  const path = `/admin/don-hang/${p.orderId}`;
  if (p.amount < 0 || p.order.paymentStatus === "REFUNDED") back(path, "Không thể xóa sau khi đã hoàn tiền", true);
  const paid = Math.max(0, p.order.paidAmount - p.amount);
  const paymentStatus: PaymentStatus = paid <= 0 ? "UNPAID" : paid >= p.order.total ? "PAID" : "PARTIAL";
  await prisma.$transaction([
    prisma.orderPayment.delete({ where: { id: pid } }),
    prisma.order.update({ where: { id: p.orderId }, data: { paidAmount: paid, paymentStatus } }),
  ]);
  back(path, `Đã xóa khoản thu ${vnd(p.amount)}`);
}

/** Hoàn lại toàn bộ tiền khách đã trả */
export async function refundOrder(f: FormData) {
  const me = await requirePermission("finance");
  const id = str(f, "id");
  const path = `/admin/don-hang/${id}`;
  const order = await prisma.order.findUniqueOrThrow({ where: { id } });
  if (order.paidAmount <= 0) back(path, "Đơn chưa có khoản thu nào để hoàn", true);
  const reason = optStr(f, "reason");
  await prisma.$transaction([
    prisma.orderPayment.create({ data: { orderId: id, amount: -order.paidAmount, method: order.paymentMethod, note: `Hoàn tiền${reason ? `: ${reason}` : ""}`, createdById: me.id } }),
    prisma.order.update({ where: { id }, data: { paidAmount: 0, paymentStatus: "REFUNDED" } }),
  ]);
  back(path, `Đã ghi nhận hoàn ${vnd(order.paidAmount)}`);
}

export async function grantFiles(f: FormData) {
  await requirePermission("orders");
  const id = str(f, "id");
  const n = await grantOrderFiles(id);
  back(`/admin/don-hang/${id}`, n ? `Đã cấp quyền tải ${n} file` : "Đơn hàng không có file mẫu", !n);
}

export async function uploadDeliveryFile(f: FormData) {
  const user = await requirePermission("orders");
  const id = str(f, "id");
  const order = await prisma.order.findUniqueOrThrow({ where: { id } });
  const list = files(f, "files");
  if (!list.length) back(`/admin/don-hang/${id}`, "Chưa chọn file", true);
  for (const file of list) {
    if (!allowedPrivate(file.name) || file.size > MAX_UPLOAD_BYTES) back(`/admin/don-hang/${id}`, `File ${file.name} không hợp lệ`, true);
    const key = await savePrivate(file);
    const asset = await prisma.fileAsset.create({
      data: { kind: "DELIVERY", storageKey: key, originalName: file.name.slice(0, 200), mimeType: file.type || "application/octet-stream", size: file.size, uploadedById: user.id },
    });
    await prisma.downloadGrant.create({ data: { userId: order.userId, fileId: asset.id, orderId: id } });
  }
  back(`/admin/don-hang/${id}`, "Đã gửi file cho khách hàng");
}

export async function revokeGrant(f: FormData) {
  await requirePermission("orders");
  const g = await prisma.downloadGrant.delete({ where: { id: str(f, "id") } });
  back(`/admin/don-hang/${str(f, "orderId") || g.orderId}`, "Đã thu hồi quyền tải");
}

// ---------- Khách hàng ----------
export async function toggleUserActive(f: FormData) {
  const me = await requirePermission("customers");
  const id = str(f, "id");
  if (id === me.id) back("/admin/khach-hang", "Không thể khóa chính mình", true);
  const u = await prisma.user.findUniqueOrThrow({ where: { id } });
  if (u.role === "ADMIN" && me.role !== "ADMIN") back("/admin/khach-hang", "Không đủ quyền", true);
  await prisma.user.update({ where: { id }, data: { isActive: !u.isActive } });
  back(str(f, "back") || "/admin/khach-hang", u.isActive ? "Đã khóa tài khoản" : "Đã mở khóa tài khoản");
}

// ---------- Yêu cầu & liên hệ ----------
export async function updateRequest(f: FormData) {
  await requirePermission("requests");
  await prisma.designRequest.update({ where: { id: str(f, "id") }, data: { status: str(f, "status") as RequestStatus, adminNote: optStr(f, "adminNote") } });
  back("/admin/yeu-cau", "Đã cập nhật yêu cầu");
}

export async function toggleContactRead(f: FormData) {
  await requirePermission("requests");
  const m = await prisma.contactMessage.findUniqueOrThrow({ where: { id: str(f, "id") } });
  await prisma.contactMessage.update({ where: { id: m.id }, data: { isRead: !m.isRead } });
  back("/admin/yeu-cau?tab=lien-he", "Đã cập nhật");
}

export async function deleteContact(f: FormData) {
  await requirePermission("requests");
  await prisma.contactMessage.delete({ where: { id: str(f, "id") } });
  back("/admin/yeu-cau?tab=lien-he", "Đã xóa tin nhắn");
}

// ---------- Giao diện & nội dung ----------
export async function saveSettings(f: FormData) {
  await requirePermission("content");
  const keys = Object.keys(DEFAULT_SETTINGS).filter((k) => k !== "logoUrl");
  const ops = keys.filter((k) => f.has(k)).map((k) => prisma.setting.upsert({ where: { key: k }, create: { key: k, value: str(f, k) }, update: { value: str(f, k) } }));
  const logo = files(f, "logo")[0];
  if (logo) {
    if (!allowedImage(logo.name)) back("/admin/giao-dien", "Logo phải là ảnh PNG/JPG/SVG/WebP", true);
    const url = await savePublicImage(logo, "brand");
    ops.push(prisma.setting.upsert({ where: { key: "logoUrl" }, create: { key: "logoUrl", value: url }, update: { value: url } }));
  }
  await prisma.$transaction(ops);
  refreshShop();
  back("/admin/giao-dien", "Đã lưu cài đặt website");
}

export async function saveBanner(f: FormData) {
  await requirePermission("content");
  const id = optStr(f, "id");
  const img = files(f, "image")[0];
  let image: string | undefined;
  if (img) {
    if (!allowedImage(img.name)) back("/admin/giao-dien", "Ảnh banner không hợp lệ", true);
    image = await savePublicImage(img, "banners");
  }
  const features = str(f, "features").split(/\r?\n|\|/).map((s) => s.replace(/^[*•\-\s]+/, "").trim()).filter(Boolean).slice(0, 6);
  const data = { badge: optStr(f, "badge"), title: str(f, "title"), subtitle: optStr(f, "subtitle"), features, note: optStr(f, "note"), link: optStr(f, "link"), cta: optStr(f, "cta"), sortOrder: int(f, "sortOrder"), isActive: bool(f, "isActive") };
  if (!data.title) back("/admin/giao-dien", "Banner cần tiêu đề", true);
  if (id) await prisma.banner.update({ where: { id }, data: { ...data, ...(image ? { image } : {}) } });
  else {
    if (!image) back("/admin/giao-dien", "Banner mới cần ảnh", true);
    await prisma.banner.create({ data: { ...data, image: image! } });
  }
  refreshShop();
  back("/admin/giao-dien", "Đã lưu banner");
}

export async function deleteBanner(f: FormData) {
  await requirePermission("content");
  await prisma.banner.delete({ where: { id: str(f, "id") } });
  refreshShop();
  back("/admin/giao-dien", "Đã xóa banner");
}

// ---------- Phân quyền ----------
const ROLES = Object.keys(ROLE_LABEL) as Role[];

export async function setUserRole(f: FormData) {
  const me = await requirePermission("staff");
  const id = str(f, "id");
  const role = str(f, "role") as Role;
  if (!ROLES.includes(role)) back("/admin/tai-khoan", "Vai trò không hợp lệ", true);
  if (id === me.id) back("/admin/tai-khoan", "Không thể tự thay đổi quyền của chính mình", true);
  const target = await prisma.user.findUniqueOrThrow({ where: { id } });
  if (target.role === "ADMIN" && role !== "ADMIN" && (await prisma.user.count({ where: { role: "ADMIN", isActive: true } })) <= 1) back("/admin/tai-khoan", "Phải còn ít nhất 1 quản trị viên", true);
  await prisma.user.update({ where: { id }, data: { role } });
  back("/admin/tai-khoan", "Đã cập nhật quyền");
}

export async function createStaff(f: FormData) {
  await requirePermission("staff");
  const email = str(f, "email").toLowerCase();
  const password = str(f, "password");
  const role = str(f, "role") as Role;
  if (!/^\S+@\S+\.\S+$/.test(email)) back("/admin/tai-khoan", "Email không hợp lệ", true);
  if (password.length < 8 || !/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) back("/admin/tai-khoan", "Mật khẩu tối thiểu 8 ký tự, gồm chữ và số", true);
  if (!ROLES.includes(role) || role === "CUSTOMER") back("/admin/tai-khoan", "Vai trò không hợp lệ", true);
  if (await prisma.user.findUnique({ where: { email } })) back("/admin/tai-khoan", "Email đã tồn tại", true);
  await prisma.user.create({ data: { email, name: str(f, "name") || email, role, passwordHash: await hashPassword(password) } });
  back("/admin/tai-khoan", "Đã tạo tài khoản quản trị");
}

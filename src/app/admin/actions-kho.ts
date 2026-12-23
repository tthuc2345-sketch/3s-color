"use server";
import { redirect } from "next/navigation";
import type { CashType, PaymentMethod } from "@prisma/client";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES, parseQty, qtyVN, SUPPLY_GROUPS, SUPPLY_UNITS } from "@/lib/inventory";
import { vnd } from "@/lib/format";

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const optStr = (f: FormData, k: string) => str(f, k) || null;
const money = (f: FormData, k: string) => {
  const n = Number(str(f, k).replace(/[.\s]/g, "").replace(",", "."));
  return Number.isFinite(n) ? Math.round(n) : NaN;
};

/** chỉ cho quay về trang trong khu quản trị */
const safeBack = (f: FormData) => {
  const v = str(f, "back");
  return /^\/admin(\/[\w\-/?=&%.]*)?$/.test(v) ? v : null;
};

function back(path: string, msg: string, err = false): never {
  const sep = path.includes("?") ? "&" : "?";
  redirect(`${path}${sep}${err ? "err" : "msg"}=${encodeURIComponent(msg)}`);
}

async function findOrderId(code: string | null, path: string) {
  if (!code) return null;
  const o = await prisma.order.findUnique({ where: { code: code.toUpperCase() }, select: { id: true } });
  if (!o) back(path, `Không tìm thấy đơn hàng ${code}`, true);
  return o.id;
}

// ---------- Vật tư ----------
export async function saveSupply(f: FormData) {
  const me = await requirePermission("inventory");
  const id = str(f, "id");
  const name = str(f, "name");
  const group = str(f, "group");
  const unit = str(f, "unit");
  const minQuantity = parseQty(f.get("minQuantity") || 0);
  const path = id ? `/admin/kho/${id}` : "/admin/kho";
  if (name.length < 2) back(path, "Tên vật tư tối thiểu 2 ký tự", true);
  if (!SUPPLY_GROUPS.includes(group as never)) back(path, "Nhóm vật tư không hợp lệ", true);
  if (!SUPPLY_UNITS.includes(unit as never)) back(path, "Đơn vị tính không hợp lệ", true);
  if (!(minQuantity >= 0)) back(path, "Mức tồn tối thiểu không hợp lệ", true);
  const sku = optStr(f, "sku")?.toUpperCase() ?? null;
  if (sku && (await prisma.supply.findFirst({ where: { sku, NOT: id ? { id } : undefined } }))) back(path, `Mã ${sku} đã tồn tại`, true);
  const data = { name, sku, group, unit, minQuantity, supplier: optStr(f, "supplier"), note: optStr(f, "note") };

  if (id) {
    await prisma.supply.update({ where: { id }, data: { ...data, isActive: f.get("isActive") === "on" } });
    back(path, "Đã lưu thông tin vật tư");
  }
  const qty = parseQty(f.get("quantity") || 0);
  const cost = money(f, "costPrice") || 0;
  if (!(qty >= 0) || !(cost >= 0)) back(path, "Tồn đầu kỳ hoặc giá vốn không hợp lệ", true);
  const s = await prisma.supply.create({
    data: {
      ...data,
      quantity: qty,
      costPrice: cost,
      movements: qty > 0 ? { create: { type: "ADJUST", quantity: qty, unitCost: cost, balanceAfter: qty, note: "Tồn đầu kỳ", createdById: me.id } } : undefined,
    },
  });
  back(`/admin/kho/${s.id}`, "Đã thêm vật tư mới");
}

/** Nhập kho: tăng tồn, tính lại giá vốn bình quân, (tuỳ chọn) ghi một khoản chi vào sổ */
export async function stockIn(f: FormData) {
  const me = await requirePermission("inventory");
  const id = str(f, "id");
  const path = `/admin/kho/${id}`;
  const qty = parseQty(f.get("quantity"));
  const unitCost = money(f, "unitCost");
  if (!(qty > 0)) back(path, "Số lượng nhập phải lớn hơn 0", true);
  if (!(unitCost >= 0)) back(path, "Đơn giá nhập không hợp lệ", true);
  const recordExpense = f.get("recordExpense") === "on";
  const supplier = optStr(f, "supplier");
  const total = Math.round(qty * unitCost);

  const s = await prisma.$transaction(async (tx) => {
    const cur = await tx.supply.findUniqueOrThrow({ where: { id } });
    const newQty = Math.round((cur.quantity + qty) * 100) / 100;
    // giá vốn bình quân gia quyền
    const avg = cur.quantity > 0 ? Math.round((cur.quantity * cur.costPrice + qty * unitCost) / newQty) : unitCost;
    await tx.supply.update({ where: { id }, data: { quantity: newQty, costPrice: avg, ...(supplier ? { supplier } : {}) } });
    const m = await tx.stockMovement.create({
      data: { supplyId: id, type: "IN", quantity: qty, unitCost, balanceAfter: newQty, note: [supplier, optStr(f, "note")].filter(Boolean).join(" – ") || null, createdById: me.id },
    });
    if (recordExpense && total > 0) {
      await tx.cashEntry.create({
        data: { type: "EXPENSE", category: "Vật tư", amount: total, date: new Date(), method: "BANK_TRANSFER", note: `Nhập kho: ${qtyVN(qty)} ${cur.unit} ${cur.name}`, movementId: m.id, createdById: me.id },
      });
    }
    return cur;
  });
  back(path, `Đã nhập ${qtyVN(qty)} ${s.unit}${recordExpense && total > 0 ? ` và ghi chi ${vnd(total)}` : ""}`);
}

/** Xuất kho cho sản xuất – có thể gắn với một đơn để tính giá vốn đơn hàng */
export async function stockOut(f: FormData) {
  const me = await requirePermission("inventory");
  const id = str(f, "id");
  const path = safeBack(f) ?? `/admin/kho/${id}`;
  const qty = parseQty(f.get("quantity"));
  if (!(qty > 0)) back(path, "Số lượng xuất phải lớn hơn 0", true);
  const orderId = await findOrderId(optStr(f, "orderCode"), path);

  const result = await prisma.$transaction(async (tx) => {
    const cur = await tx.supply.findUniqueOrThrow({ where: { id } });
    // chỉ trừ khi đủ tồn (chống xuất âm khi nhiều người thao tác cùng lúc)
    const r = await tx.supply.updateMany({ where: { id, quantity: { gte: qty } }, data: { quantity: { decrement: qty } } });
    if (r.count === 0) return { ok: false as const, cur };
    const after = Math.round((cur.quantity - qty) * 100) / 100;
    await tx.stockMovement.create({
      data: { supplyId: id, type: "OUT", quantity: qty, unitCost: cur.costPrice, balanceAfter: after, orderId, note: optStr(f, "note"), createdById: me.id },
    });
    return { ok: true as const, cur };
  });
  if (!result.ok) back(path, `Không đủ tồn kho (còn ${qtyVN(result.cur.quantity)} ${result.cur.unit})`, true);
  back(path, `Đã xuất ${qtyVN(qty)} ${result.cur.unit} ${result.cur.name}`);
}

/** Kiểm kê: đặt lại tồn thực tế, ghi nhận chênh lệch */
export async function stockAdjust(f: FormData) {
  const me = await requirePermission("inventory");
  const id = str(f, "id");
  const path = `/admin/kho/${id}`;
  const actual = parseQty(f.get("actual"));
  if (!(actual >= 0)) back(path, "Số lượng thực tế không hợp lệ", true);
  const cur = await prisma.supply.findUniqueOrThrow({ where: { id } });
  const diff = Math.round((actual - cur.quantity) * 100) / 100;
  if (diff === 0) back(path, "Tồn thực tế khớp với sổ, không cần điều chỉnh");
  await prisma.$transaction([
    prisma.supply.update({ where: { id }, data: { quantity: actual } }),
    prisma.stockMovement.create({
      data: { supplyId: id, type: "ADJUST", quantity: diff, unitCost: cur.costPrice, balanceAfter: actual, note: optStr(f, "note") ?? "Kiểm kê định kỳ", createdById: me.id },
    }),
  ]);
  back(path, `Đã kiểm kê: ${diff > 0 ? "+" : ""}${qtyVN(diff)} ${cur.unit}`);
}

/** Hoàn tác thao tác gần nhất của một vật tư (khi nhập nhầm) */
export async function undoLastMovement(f: FormData) {
  await requirePermission("inventory");
  const mid = str(f, "movementId");
  const m = await prisma.stockMovement.findUniqueOrThrow({ where: { id: mid }, include: { supply: true } });
  const path = `/admin/kho/${m.supplyId}`;
  const last = await prisma.stockMovement.findFirst({ where: { supplyId: m.supplyId }, orderBy: { createdAt: "desc" } });
  if (last?.id !== m.id) back(path, "Chỉ hoàn tác được thao tác gần nhất", true);
  const delta = m.type === "IN" ? -m.quantity : m.type === "OUT" ? m.quantity : -m.quantity;
  const after = Math.round((m.supply.quantity + delta) * 100) / 100;
  if (after < 0) back(path, "Không thể hoàn tác: tồn kho sẽ bị âm", true);
  await prisma.$transaction([
    prisma.cashEntry.deleteMany({ where: { movementId: m.id } }),
    prisma.stockMovement.delete({ where: { id: m.id } }),
    prisma.supply.update({ where: { id: m.supplyId }, data: { quantity: after } }),
  ]);
  back(path, "Đã hoàn tác thao tác gần nhất");
}

// ---------- Sổ thu chi ----------
export async function saveCashEntry(f: FormData) {
  const me = await requirePermission("accounting");
  const path = safeBack(f) ?? "/admin/thu-chi";
  // "kind" dạng "EXPENSE|Vật tư" (một ô chọn gộp loại + hạng mục)
  const [rawType, rawCat] = str(f, "kind").split("|");
  const type = (rawType === "INCOME" ? "INCOME" : "EXPENSE") as CashType;
  const category = (rawCat ?? "").trim();
  const list: readonly string[] = type === "INCOME" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
  if (!list.includes(category)) back(path, "Hạng mục không hợp lệ", true);
  const amount = money(f, "amount");
  if (!(amount > 0)) back(path, "Số tiền phải lớn hơn 0", true);
  const d = str(f, "date");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) back(path, "Ngày không hợp lệ", true);
  const method: PaymentMethod = str(f, "method") === "COD" ? "COD" : "BANK_TRANSFER";
  const orderId = await findOrderId(optStr(f, "orderCode"), path);
  await prisma.cashEntry.create({
    data: { type, category, amount, date: new Date(`${d}T12:00:00+07:00`), method, note: optStr(f, "note"), orderId, createdById: me.id },
  });
  back(path, `Đã ghi ${type === "INCOME" ? "khoản thu" : "khoản chi"} ${vnd(amount)}`);
}

export async function deleteCashEntry(f: FormData) {
  await requirePermission("accounting");
  const path = safeBack(f) ?? "/admin/thu-chi";
  const e = await prisma.cashEntry.delete({ where: { id: str(f, "id") } });
  back(path, `Đã xóa ${e.type === "INCOME" ? "khoản thu" : "khoản chi"} ${vnd(e.amount)}`);
}

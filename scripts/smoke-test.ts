/**
 * Kiểm thử tự động: công thức giá + luồng API thực tế (đăng ký → báo giá → upload → đặt hàng → phân quyền tải file).
 * Chạy khi server đang hoạt động:  npm run test:smoke   (BASE_URL mặc định http://localhost:3000)
 */
import assert from "node:assert/strict";
import { PrismaClient } from "@prisma/client";
import { calculatePrice, couponDiscount } from "../src/lib/pricing";

const BASE = process.env.BASE_URL || "http://localhost:3000";
const prisma = new PrismaClient();
let passed = 0;
async function test(name: string, fn: () => Promise<void> | void) {
  try {
    await fn();
    passed++;
    console.log(`  ✔ ${name}`);
  } catch (e) {
    console.error(`  ✘ ${name}\n    ${(e as Error).message}`);
    process.exitCode = 1;
  }
}

class Client {
  cookie = "";
  async req(path: string, init: RequestInit = {}) {
    const res = await fetch(BASE + path, { ...init, redirect: "manual", headers: { ...(init.headers || {}), ...(this.cookie ? { cookie: this.cookie } : {}) } });
    const set = res.headers.get("set-cookie");
    if (set) this.cookie = set.split(";")[0];
    return res;
  }
  json(path: string, body: unknown, method = "POST") {
    return this.req(path, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  }
}

async function main() {
  console.log("1) Công thức tính giá");
  const tiers = [{ minQty: 10, discountPercent: 3 }, { minQty: 100, discountPercent: 8 }];
  await test("AREA: 300x100cm bạt 65.000đ/m² = 195.000đ", () => {
    const r = calculatePrice({ pricingMode: "AREA", basePrice: 0, width: 300, height: 100, quantity: 1, material: { pricePerM2: 65000, pricePerUnit: 0, minPrice: 50000 }, tiers });
    assert.equal(r.unitPrice, 195000);
  });
  await test("AREA: áp dụng giá tối thiểu", () => {
    const r = calculatePrice({ pricingMode: "AREA", basePrice: 0, width: 10, height: 10, quantity: 1, material: { pricePerM2: 65000, pricePerUnit: 0, minPrice: 50000 }, tiers });
    assert.equal(r.unitPrice, 50000);
  });
  await test("UNIT + chiết khấu 100sp -8%", () => {
    const r = calculatePrice({ pricingMode: "UNIT", basePrice: 60000, quantity: 100, material: { pricePerM2: 0, pricePerUnit: 40000, minPrice: 0 }, tiers });
    assert.equal(r.unitPrice, 92000);
    assert.equal(r.lineTotal, 9200000);
  });
  await test("FIXED không chiết khấu", () => {
    const r = calculatePrice({ pricingMode: "FIXED", basePrice: 1500000, quantity: 200, tiers });
    assert.equal(r.lineTotal, 300000000);
  });
  await test("Mã giảm giá % và đơn tối thiểu", () => {
    assert.equal(couponDiscount(300000, { type: "PERCENT", value: 10, minOrder: 200000 }), 30000);
    assert.equal(couponDiscount(100000, { type: "PERCENT", value: 10, minOrder: 200000 }), 0);
  });

  console.log("2) Trang công khai");
  for (const p of ["/", "/gioi-thieu", "/dich-vu-thiet-ke", "/dich-vu-in-an", "/kho-mau", "/bao-gia", "/lien-he", "/gio-hang", "/dang-nhap", "/dang-ky", "/tim-kiem?q=name", "/sitemap.xml", "/robots.txt"]) {
    await test(`GET ${p} → 200`, async () => assert.equal((await fetch(BASE + p)).status, 200));
  }
  await test("Trang bảo vệ chuyển về đăng nhập", async () => {
    const r = await fetch(BASE + "/admin", { redirect: "manual" });
    assert.ok([302, 307].includes(r.status));
    assert.match(r.headers.get("location") || "", /dang-nhap/);
  });

  console.log("3) API sản phẩm & lọc");
  const banner = await prisma.product.findFirstOrThrow({ where: { slug: "in-bat-hiflex-kho-lon" }, include: { materials: { include: { material: true } } } });
  const tpl = await prisma.product.findFirstOrThrow({ where: { category: { type: "TEMPLATE" } }, include: { sourceFiles: true } });
  await test("Lọc kho mẫu theo kích thước A4 & giá ≤150k", async () => {
    const r = await (await fetch(`${BASE}/api/products?type=TEMPLATE&kich-thuoc=A4&gia-den=150000`)).json();
    assert.ok(r.items.length > 0);
    assert.ok(r.items.every((p: { sizeLabel: string; fromPrice: number }) => p.sizeLabel === "A4" && p.fromPrice <= 150000));
  });
  const hiflex = banner.materials.find((m) => m.material.name.startsWith("Bạt"))!.material;
  await test("API /api/price khớp công thức", async () => {
    const r = await (await fetch(`${BASE}/api/price`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ productId: banner.id, materialId: hiflex.id, width: 200, height: 100, quantity: 10 }) })).json();
    assert.equal(r.unitPrice, Math.round(130000 * 0.97));
  });

  console.log("4) Đăng ký, upload, đặt hàng");
  const c = new Client();
  const email = `test${Date.now()}@example.com`;
  await test("Đăng ký tài khoản", async () => assert.equal((await c.json("/api/auth/register", { name: "Khách Test", phone: "0909000111", email, password: "matkhau123" })).status, 201));
  await test("Đăng ký trùng email bị từ chối", async () => assert.equal((await new Client().json("/api/auth/register", { name: "X", phone: "0909000111", email, password: "matkhau123" })).status, 400));
  let uploadId = "";
  await test("Upload file thiết kế (riêng tư)", async () => {
    const fd = new FormData();
    fd.append("file", new Blob(["%PDF-1.4 test"], { type: "application/pdf" }), "thiet-ke.pdf");
    const r = await c.req("/api/upload", { method: "POST", body: fd });
    assert.equal(r.status, 201);
    uploadId = (await r.json()).id;
  });
  await test("Chặn file .exe", async () => {
    const fd = new FormData();
    fd.append("file", new Blob(["x"]), "virus.exe");
    assert.equal((await c.req("/api/upload", { method: "POST", body: fd })).status, 400);
  });
  await test("Người khác không tải được file upload", async () => {
    const other = new Client();
    await other.json("/api/auth/register", { name: "Người Khác", phone: "0909000222", email: `o${Date.now()}@example.com`, password: "matkhau123" });
    assert.equal((await other.req(`/api/files/${uploadId}`)).status, 403);
  });
  let code = "";
  const items = [
    { productId: banner.id, materialId: hiflex.id, width: 300, height: 100, quantity: 2, uploadId },
    { productId: tpl.id, quantity: 1 },
  ];
  await test("Báo giá giỏ hàng + mã CHAOBAN10", async () => {
    const q = await (await c.json("/api/cart/quote", { items, couponCode: "CHAOBAN10" })).json();
    assert.equal(q.subtotal, 195000 * 2 + tpl.basePrice);
    assert.equal(q.discount, Math.round(q.subtotal * 0.1));
  });
  await test("Không thể sửa giá từ client (giá luôn tính lại)", async () => {
    const q = await (await c.json("/api/cart/quote", { items: [{ ...items[0], unitPrice: 1 }] })).json();
    assert.equal(q.lines[0].unitPrice, 195000);
  });
  await test("Đặt hàng thành công", async () => {
    const r = await c.json("/api/orders", { customerName: "Khách Test", phone: "0909000111", email, address: "1 Lê Lợi, Q1", paymentMethod: "BANK_TRANSFER", couponCode: "CHAOBAN10", items });
    const j = await r.json();
    assert.equal(r.status, 201, j.error);
    code = j.code;
  });
  await test("Theo dõi đơn hàng của tôi", async () => {
    const j = await (await c.req("/api/orders")).json();
    assert.equal(j.orders[0].code, code);
    assert.equal(j.orders[0].status, "PENDING");
  });
  await test("Chưa thanh toán → chưa tải được file mẫu", async () => assert.equal((await c.req(`/api/files/${tpl.sourceFiles[0].id}`)).status, 403));
  await test("Sau khi được cấp quyền → tải được file mẫu", async () => {
    const user = await prisma.user.findUniqueOrThrow({ where: { email } });
    const order = await prisma.order.findUniqueOrThrow({ where: { code } });
    await prisma.downloadGrant.create({ data: { userId: user.id, fileId: tpl.sourceFiles[0].id, orderId: order.id } });
    const r = await c.req(`/api/files/${tpl.sourceFiles[0].id}`);
    assert.equal(r.status, 200);
    assert.match(r.headers.get("content-disposition") || "", /attachment/);
  });
  await test("Khách không vào được API quản trị", async () => assert.equal((await c.req("/api/admin/orders")).status, 403));

  console.log("5) Quản trị");
  const admin = new Client();
  await test("Admin đăng nhập", async () => {
    const r = await admin.json("/api/auth/login", { email: process.env.SEED_ADMIN_EMAIL, password: process.env.SEED_ADMIN_PASSWORD });
    assert.equal(r.status, 200);
    assert.equal((await r.json()).staff, true);
  });
  await test("Admin xem đơn hàng & thống kê", async () => {
    const o = await (await admin.req("/api/admin/orders")).json();
    assert.ok(o.orders.some((x: { code: string }) => x.code === code));
    const s = await (await admin.req("/api/admin/stats")).json();
    assert.ok(s.revenue > 0);
  });
  await test("Admin tải được file khách upload", async () => assert.equal((await admin.req(`/api/files/${uploadId}`)).status, 200));
  await test("Sai mật khẩu bị từ chối", async () => assert.equal((await new Client().json("/api/auth/login", { email, password: "sai-mat-khau1" })).status, 401));
  await test("Admin mở được các trang quản trị mới (đơn hàng lọc, công nợ, khách hàng)", async () => {
    for (const p of ["/admin", "/admin/don-hang?due=overdue", "/admin/don-hang?pay=debt", "/admin/cong-no", "/admin/khach-hang", "/admin/tai-khoan"]) {
      assert.equal((await admin.req(p)).status, 200, p);
    }
  });

  console.log("6) Phân quyền nhân viên");
  const designer = new Client();
  const demoPw = process.env.SEED_DEMO_PASSWORD || process.env.SEED_ADMIN_PASSWORD;
  await test("Designer đăng nhập và xem được đơn hàng", async () => {
    assert.equal((await designer.json("/api/auth/login", { email: "thietke@tddesign.local", password: demoPw })).status, 200);
    assert.equal((await designer.req("/admin/don-hang")).status, 200);
  });
  await test("Designer KHÔNG xem được doanh thu / công nợ / phân quyền", async () => {
    assert.equal((await designer.req("/api/admin/stats")).status, 403);
    for (const p of ["/admin/cong-no", "/admin/tai-khoan", "/admin/bang-gia"]) {
      const r = await designer.req(p);
      assert.ok(r.status === 307 || r.status === 303 || r.status === 302, `${p} phải bị chặn (status ${r.status})`);
    }
    const dash = await (await designer.req("/admin")).text();
    assert.ok(!dash.includes("Doanh thu tháng này") && !dash.includes("Công nợ khách hàng"), "Dashboard của designer không được hiện số tiền");
  });

  console.log("7) Kho vật tư & thu chi");
  const blocked = (s: number) => s === 307 || s === 303 || s === 302;
  await test("Admin mở được Kho vật tư, chi tiết vật tư, Thu chi", async () => {
    const sup = await prisma.supply.findFirstOrThrow();
    for (const p of ["/admin/kho", "/admin/kho?low=1", `/admin/kho/${sup.id}`, "/admin/thu-chi", "/admin/thu-chi?type=out"]) {
      assert.equal((await admin.req(p)).status, 200, p);
    }
  });
  await test("Nhân viên kho: vào được kho, KHÔNG vào được thu chi / đơn hàng", async () => {
    const kho = new Client();
    assert.equal((await kho.json("/api/auth/login", { email: "kho@tddesign.local", password: demoPw })).status, 200);
    assert.equal((await kho.req("/admin/kho")).status, 200);
    for (const p of ["/admin/thu-chi", "/admin/don-hang", "/admin/cong-no"]) assert.ok(blocked((await kho.req(p)).status), p);
    const page = await (await kho.req("/admin/kho")).text();
    assert.ok(!page.includes("Giá trị tồn kho"), "Nhân viên kho không thấy giá trị tiền");
  });
  await test("Designer KHÔNG vào được kho vật tư", async () => assert.ok(blocked((await designer.req("/admin/kho")).status)));
  await test("Tồn kho khớp sổ nhập – xuất – kiểm kê của từng vật tư", async () => {
    const all = await prisma.supply.findMany({ include: { movements: true } });
    assert.ok(all.length > 0);
    for (const s of all) {
      const sum = s.movements.reduce((n, m) => n + (m.type === "OUT" ? -m.quantity : m.quantity), 0);
      assert.ok(Math.abs(sum - s.quantity) < 0.001, `${s.name}: sổ ${sum} ≠ tồn ${s.quantity}`);
    }
  });

  // dọn dữ liệu test
  await prisma.order.deleteMany({ where: { user: { email: { endsWith: "@example.com" } } } });
  await prisma.user.deleteMany({ where: { email: { endsWith: "@example.com" } } });
  await prisma.coupon.update({ where: { code: "CHAOBAN10" }, data: { usedCount: { decrement: 1 } } });
  console.log(`\n${passed} bài kiểm thử đạt${process.exitCode ? " – CÓ LỖI" : ""}`);
}

main().finally(() => prisma.$disconnect());

import { PrismaClient, type CategoryType, type PricingMode } from "@prisma/client";
import bcrypt from "bcryptjs";
import { existsSync, promises as fs } from "fs";
import path from "path";
import crypto from "crypto";
import { productArt } from "./art";

const prisma = new PrismaClient();
const ROOT = process.env.STORAGE_DIR ? path.resolve(process.env.STORAGE_DIR) : path.join(process.cwd(), "storage");
const PUB = path.join(ROOT, "media", "seed");
const PRIV = path.join(ROOT, "private");

function slugify(s: string) {
  return s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

async function writePublic(name: string, svg: string) {
  await fs.mkdir(PUB, { recursive: true });
  await fs.writeFile(path.join(PUB, name), svg, "utf8");
  return `/media/seed/${name}`;
}

const CATEGORIES: { name: string; type: CategoryType; description: string }[] = [
  { name: "Thiết kế Logo", type: "DESIGN", description: "Logo độc bản, bộ nhận diện thương hiệu chuyên nghiệp." },
  { name: "Thiết kế Banner", type: "DESIGN", description: "Banner web, mạng xã hội, banner in khổ lớn." },
  { name: "Thiết kế Poster", type: "DESIGN", description: "Poster sự kiện, khuyến mãi, quảng bá sản phẩm." },
  { name: "Thiết kế Name Card", type: "DESIGN", description: "Danh thiếp sang trọng, đúng nhận diện." },
  { name: "Thiết kế Catalogue", type: "DESIGN", description: "Catalogue, profile năng lực, brochure." },
  { name: "Thiết kế Menu", type: "DESIGN", description: "Menu nhà hàng, quán cafe, trà sữa." },
  { name: "Thiết kế Backdrop", type: "DESIGN", description: "Backdrop sự kiện, hội nghị, check-in." },
  { name: "Thiết kế Tem nhãn, Sticker", type: "DESIGN", description: "Tem nhãn sản phẩm, sticker trang trí." },
  { name: "Thiết kế Bao bì", type: "DESIGN", description: "Hộp giấy, túi giấy, bao bì sản phẩm." },
  { name: "In ấn quảng cáo", type: "PRINT", description: "In bạt, decal, poster, standee, backdrop khổ lớn." },
  { name: "In ấn văn phòng", type: "PRINT", description: "Name card, catalogue, phong bì, kẹp file." },
  { name: "In tem nhãn & bao bì", type: "PRINT", description: "Tem decal, hộp giấy, túi giấy theo yêu cầu." },
  { name: "Mẫu thiết kế có sẵn", type: "TEMPLATE", description: "Kho mẫu thiết kế chỉnh sửa được, tải ngay sau khi thanh toán." },
];

const MATERIALS = [
  { name: "Bạt Hiflex 3.2 zem", pricePerM2: 65000, pricePerUnit: 0, minPrice: 50000, description: "Bạt in ngoài trời, bền màu." },
  { name: "Decal sữa", pricePerM2: 120000, pricePerUnit: 0, minPrice: 30000, description: "Decal trắng đục, dán mọi bề mặt." },
  { name: "Decal trong", pricePerM2: 140000, pricePerUnit: 0, minPrice: 30000, description: "Decal trong suốt, dán kính." },
  { name: "Giấy Couche 150gsm", pricePerM2: 90000, pricePerUnit: 0, minPrice: 15000, description: "Giấy in poster, tờ rơi." },
  { name: "PP cán mờ", pricePerM2: 150000, pricePerUnit: 0, minPrice: 60000, description: "Dùng cho standee, poster trong nhà." },
  { name: "Formex 5mm", pricePerM2: 320000, pricePerUnit: 0, minPrice: 120000, description: "Tấm nhựa cứng, bảng hiệu, mô hình." },
  { name: "Vải Canvas", pricePerM2: 280000, pricePerUnit: 0, minPrice: 100000, description: "In tranh canvas, backdrop cao cấp." },
  { name: "Couche 300gsm cán mờ", pricePerM2: 0, pricePerUnit: 0, minPrice: 0, description: "Tiêu chuẩn cho name card, tem giấy." },
  { name: "Giấy mỹ thuật", pricePerM2: 0, pricePerUnit: 45000, minPrice: 0, description: "Bề mặt vân sang trọng." },
  { name: "Nhựa PVC", pricePerM2: 0, pricePerUnit: 150000, minPrice: 0, description: "Thẻ nhựa bền, chống nước." },
  { name: "Giấy Kraft", pricePerM2: 0, pricePerUnit: 20000, minPrice: 0, description: "Phong cách tự nhiên, thân thiện." },
];

type P = {
  name: string;
  cat: string;
  mode: PricingMode;
  price: number;
  short: string;
  size?: string;
  w?: number;
  h?: number;
  mats?: string[];
  tags?: string[];
  featured?: boolean;
  upload?: boolean;
};

const AREA_ADS = ["Bạt Hiflex 3.2 zem", "Decal sữa", "Decal trong", "Giấy Couche 150gsm", "PP cán mờ", "Formex 5mm", "Vải Canvas"];
const CARD = ["Couche 300gsm cán mờ", "Giấy mỹ thuật", "Nhựa PVC", "Giấy Kraft"];

const PRODUCTS: P[] = [
  // Dịch vụ thiết kế
  { name: "Thiết kế Logo cơ bản", cat: "Thiết kế Logo", mode: "FIXED", price: 1500000, short: "3 phương án, chỉnh sửa 3 lần, bàn giao AI/PDF/PNG.", featured: true },
  { name: "Thiết kế Logo & Bộ nhận diện", cat: "Thiết kế Logo", mode: "FIXED", price: 5900000, short: "Logo + name card + tiêu đề thư + phong bì + guideline.", featured: true },
  { name: "Thiết kế Banner Facebook", cat: "Thiết kế Banner", mode: "FIXED", price: 250000, short: "Ảnh bìa & bài đăng chuẩn kích thước mạng xã hội.", size: "1200x628px" },
  { name: "Thiết kế Banner in khổ lớn", cat: "Thiết kế Banner", mode: "FIXED", price: 450000, short: "File in chuẩn CMYK, độ phân giải cao.", featured: true },
  { name: "Thiết kế Poster sự kiện", cat: "Thiết kế Poster", mode: "FIXED", price: 500000, short: "Poster A3/A2 cho sự kiện, khai trương.", size: "A3" },
  { name: "Thiết kế Name Card", cat: "Thiết kế Name Card", mode: "FIXED", price: 300000, short: "2 mặt, 2 phương án, miễn phí khi in tại TD.", size: "90x54mm", featured: true },
  { name: "Thiết kế Catalogue 12 trang", cat: "Thiết kế Catalogue", mode: "FIXED", price: 3600000, short: "Bố cục chuyên nghiệp, xử lý ảnh sản phẩm.", size: "A4" },
  { name: "Thiết kế Menu nhà hàng", cat: "Thiết kế Menu", mode: "FIXED", price: 800000, short: "Menu 2–4 trang, chụp & xử lý ảnh món.", size: "A4" },
  { name: "Thiết kế Backdrop sự kiện", cat: "Thiết kế Backdrop", mode: "FIXED", price: 700000, short: "Backdrop sân khấu, hội nghị, check-in." },
  { name: "Thiết kế Tem nhãn sản phẩm", cat: "Thiết kế Tem nhãn, Sticker", mode: "FIXED", price: 400000, short: "Tem nhãn đúng quy định ghi nhãn hàng hóa." },
  { name: "Thiết kế Sticker bộ 10 mẫu", cat: "Thiết kế Tem nhãn, Sticker", mode: "FIXED", price: 600000, short: "Bộ sticker theo chủ đề thương hiệu." },
  { name: "Thiết kế Hộp giấy", cat: "Thiết kế Bao bì", mode: "FIXED", price: 1200000, short: "Thiết kế dàn trang hộp + mockup 3D.", featured: true },
  { name: "Thiết kế Túi giấy", cat: "Thiết kế Bao bì", mode: "FIXED", price: 700000, short: "Túi giấy thương hiệu, file in chuẩn." },
  // In ấn
  { name: "In bạt Hiflex khổ lớn", cat: "In ấn quảng cáo", mode: "AREA", price: 0, short: "Bạt ngoài trời, tính giá theo m².", w: 300, h: 100, mats: ["Bạt Hiflex 3.2 zem", "Vải Canvas"], featured: true, tags: ["băng rôn", "biển quảng cáo"] },
  { name: "In Decal dán kính", cat: "In ấn quảng cáo", mode: "AREA", price: 0, short: "Decal sữa/trong, cắt bế theo yêu cầu.", w: 100, h: 60, mats: ["Decal sữa", "Decal trong"], tags: ["decal"] },
  { name: "In Poster A2", cat: "In ấn quảng cáo", mode: "AREA", price: 0, short: "Poster sắc nét trên giấy Couche/PP.", w: 42, h: 59, mats: ["Giấy Couche 150gsm", "PP cán mờ"], featured: true },
  { name: "Standee cuốn chân sắt 60x160cm", cat: "In ấn quảng cáo", mode: "AREA", price: 260000, short: "Đã gồm khung cuốn, in PP cán mờ.", w: 60, h: 160, mats: ["PP cán mờ"], featured: true, tags: ["standee"] },
  { name: "In Backdrop sự kiện", cat: "In ấn quảng cáo", mode: "AREA", price: 0, short: "Backdrop bạt/canvas, nhận thi công.", w: 400, h: 250, mats: AREA_ADS },
  { name: "In bảng Formex", cat: "In ấn quảng cáo", mode: "AREA", price: 0, short: "Bảng hiệu, bảng trao giải, mô hình.", w: 60, h: 40, mats: ["Formex 5mm"] },
  { name: "In Name Card (hộp 100 cái)", cat: "In ấn văn phòng", mode: "UNIT", price: 60000, short: "In 2 mặt, cán màng, giao nhanh 24h.", size: "90x54mm", mats: CARD, featured: true, tags: ["card visit", "danh thiếp"] },
  { name: "In Catalogue A4 (cuốn)", cat: "In ấn văn phòng", mode: "UNIT", price: 45000, short: "Giá mỗi cuốn 12 trang, đóng ghim.", size: "A4", mats: ["Couche 300gsm cán mờ", "Giấy mỹ thuật"] },
  { name: "In Phong bì thư", cat: "In ấn văn phòng", mode: "UNIT", price: 2500, short: "Phong bì 22x12cm in logo.", size: "22x12cm", mats: ["Couche 300gsm cán mờ", "Giấy Kraft"] },
  { name: "In Tem decal cuộn", cat: "In tem nhãn & bao bì", mode: "AREA", price: 0, short: "Tem nhãn decal, bế demi theo khuôn.", w: 50, h: 50, mats: ["Decal sữa", "Decal trong"], tags: ["tem nhãn", "sticker"] },
  { name: "In Hộp giấy Ivory", cat: "In tem nhãn & bao bì", mode: "UNIT", price: 4500, short: "Hộp giấy cao cấp, bế dán thành phẩm.", mats: ["Couche 300gsm cán mờ", "Giấy Kraft"], featured: true },
  { name: "In Túi giấy quai xoắn", cat: "In tem nhãn & bao bì", mode: "UNIT", price: 6000, short: "Túi giấy Kraft/Couche in logo.", mats: ["Giấy Kraft", "Couche 300gsm cán mờ"] },
];

const TEMPLATES: { name: string; price: number; size: string; tags: string[] }[] = [
  { name: "Mẫu Name Card Minimal Navy", price: 49000, size: "90x54mm", tags: ["name card", "tối giản"] },
  { name: "Mẫu Name Card Luxury Gold", price: 69000, size: "90x54mm", tags: ["name card", "sang trọng"] },
  { name: "Mẫu Menu Cafe Vintage", price: 149000, size: "A4", tags: ["menu", "cafe"] },
  { name: "Mẫu Menu Trà Sữa Pastel", price: 129000, size: "A4", tags: ["menu", "trà sữa"] },
  { name: "Mẫu Poster Khai Trương", price: 99000, size: "A3", tags: ["poster", "khai trương"] },
  { name: "Mẫu Poster Black Friday", price: 99000, size: "A3", tags: ["poster", "sale"] },
  { name: "Mẫu Banner Facebook Spa", price: 59000, size: "1200x628px", tags: ["banner", "spa"] },
  { name: "Mẫu Banner Tuyển Dụng", price: 59000, size: "1200x628px", tags: ["banner", "tuyển dụng"] },
  { name: "Mẫu Standee Sự Kiện", price: 119000, size: "60x160cm", tags: ["standee", "sự kiện"] },
  { name: "Mẫu Backdrop Hội Nghị", price: 199000, size: "400x250cm", tags: ["backdrop", "hội nghị"] },
  { name: "Mẫu Catalogue Nội Thất", price: 299000, size: "A4", tags: ["catalogue", "nội thất"] },
  { name: "Mẫu Tem Nhãn Mỹ Phẩm", price: 79000, size: "50x50mm", tags: ["tem nhãn", "mỹ phẩm"] },
];

async function main() {
  console.log("→ Xóa dữ liệu cũ…");
  await prisma.$transaction([
    prisma.orderStatusLog.deleteMany(),
    prisma.orderPayment.deleteMany(),
    prisma.cashEntry.deleteMany(),
    prisma.stockMovement.deleteMany(),
    prisma.supply.deleteMany(),
    prisma.orderItem.deleteMany(),
    prisma.order.deleteMany(),
    prisma.downloadGrant.deleteMany(),
    prisma.designRequest.deleteMany(),
    prisma.fileAsset.deleteMany(),
    prisma.productMaterial.deleteMany(),
    prisma.productImage.deleteMany(),
    prisma.product.deleteMany(),
    prisma.category.deleteMany(),
    prisma.material.deleteMany(),
    prisma.quantityTier.deleteMany(),
    prisma.coupon.deleteMany(),
    prisma.banner.deleteMany(),
    prisma.contactMessage.deleteMany(),
    prisma.setting.deleteMany(),
    prisma.user.deleteMany(),
  ]);

  console.log("→ Tài khoản…");
  const adminEmail = process.env.SEED_ADMIN_EMAIL || "admin@tddesign.local";
  const adminPw = process.env.SEED_ADMIN_PASSWORD;
  if (!adminPw || adminPw.length < 8) throw new Error("Hãy đặt SEED_ADMIN_PASSWORD (>= 8 ký tự) trong .env");
  const admin = await prisma.user.create({
    data: { email: adminEmail, name: "Quản trị TD", role: "ADMIN", passwordHash: await bcrypt.hash(adminPw, 10) },
  });
  const demoPw = process.env.SEED_DEMO_PASSWORD || adminPw;
  const customer = await prisma.user.create({
    data: { email: "khachhang@tddesign.local", name: "Nguyễn Văn Khách", phone: "0901234567", address: "45 Lê Lợi, Quận 1, TP.HCM", passwordHash: await bcrypt.hash(demoPw, 10) },
  });
  const demoHash = await bcrypt.hash(demoPw, 10);
  await prisma.user.create({
    data: { email: "bientap@tddesign.local", name: "Trần Biên Tập", role: "EDITOR", passwordHash: demoHash },
  });
  const designer = await prisma.user.create({ data: { email: "thietke@tddesign.local", name: "Lê Thiết Kế", role: "DESIGNER", passwordHash: demoHash } });
  const producer = await prisma.user.create({ data: { email: "sanxuat@tddesign.local", name: "Phạm Sản Xuất", role: "PRODUCTION", passwordHash: demoHash } });
  const customer2 = await prisma.user.create({
    data: { email: "hoasen@tddesign.local", name: "Công ty TNHH Hoa Sen", phone: "0283456789", address: "12 Nguyễn Huệ, Quận 1, TP.HCM", passwordHash: demoHash },
  });
  const customer3 = await prisma.user.create({
    data: { email: "ancoffee@tddesign.local", name: "An Coffee", phone: "0938111222", address: "88 Võ Văn Tần, Quận 3, TP.HCM", passwordHash: demoHash },
  });

  console.log("→ Danh mục, chất liệu, bảng giá…");
  const catMap = new Map<string, string>();
  for (const [i, c] of CATEGORIES.entries()) {
    const slug = slugify(c.name);
    // Danh mục thiết kế dùng ảnh mẫu thật ở public/categories/<slug>.webp
    const image = existsSync(`public/categories/${slug}.webp`)
      ? `/categories/${slug}.webp`
      : await writePublic(`cat-${slug}.svg`, productArt(c.name, c.type === "DESIGN" ? "Thiết kế" : c.type === "PRINT" ? "In ấn" : "Mẫu có sẵn", i));
    const row = await prisma.category.create({ data: { ...c, slug, image, sortOrder: i } });
    catMap.set(c.name, row.id);
  }
  const matMap = new Map<string, string>();
  for (const [i, m] of MATERIALS.entries()) {
    const row = await prisma.material.create({ data: { ...m, sortOrder: i } });
    matMap.set(m.name, row.id);
  }
  await prisma.quantityTier.createMany({
    data: [
      { minQty: 10, discountPercent: 3 },
      { minQty: 50, discountPercent: 5 },
      { minQty: 100, discountPercent: 8 },
      { minQty: 500, discountPercent: 12 },
      { minQty: 1000, discountPercent: 15 },
    ],
  });

  console.log("→ Sản phẩm & dịch vụ…");
  for (const p of PRODUCTS) {
    const slug = slugify(p.name);
    const label = p.mode === "FIXED" ? "Dịch vụ thiết kế" : "In ấn";
    const img1 = await writePublic(`${slug}-1.svg`, productArt(p.name, label));
    const img2 = await writePublic(`${slug}-2.svg`, productArt(p.name, label, 3));
    await prisma.product.create({
      data: {
        name: p.name,
        slug,
        categoryId: catMap.get(p.cat)!,
        pricingMode: p.mode,
        basePrice: p.price,
        shortDesc: p.short,
        description: `${p.short}\n\nQuy trình: tiếp nhận yêu cầu → tư vấn & báo giá → thiết kế/duyệt file → sản xuất → kiểm tra & giao hàng → hậu mãi.\n\nKhách hàng có thể tải file thiết kế sẵn có lên để 3S COLOR in ngay, hoặc yêu cầu đội ngũ thiết kế hỗ trợ miễn phí chỉnh sửa nhỏ.`,
        sizeLabel: p.size ?? (p.w && p.h ? `${p.w}x${p.h}cm` : null),
        defaultWidth: p.w,
        defaultHeight: p.h,
        tags: p.tags ?? [],
        isFeatured: !!p.featured,
        allowUpload: true,
        images: { create: [{ url: img1, alt: p.name, sortOrder: 0 }, { url: img2, alt: p.name, sortOrder: 1 }] },
        materials: p.mats ? { create: p.mats.map((m) => ({ materialId: matMap.get(m)! })) } : undefined,
      },
    });
  }

  console.log("→ Kho mẫu thiết kế (kèm file nguồn riêng tư)…");
  const tplCat = catMap.get("Mẫu thiết kế có sẵn")!;
  for (const [i, t] of TEMPLATES.entries()) {
    const slug = slugify(t.name);
    const img1 = await writePublic(`${slug}-1.svg`, productArt(t.name.replace("Mẫu ", ""), t.size, i));
    const img2 = await writePublic(`${slug}-2.svg`, productArt(t.name.replace("Mẫu ", ""), "Xem trước", i + 2));
    const product = await prisma.product.create({
      data: {
        name: t.name,
        slug,
        sku: `TPL-${String(i + 1).padStart(3, "0")}`,
        categoryId: tplCat,
        pricingMode: "FIXED",
        basePrice: t.price,
        shortDesc: `File thiết kế chỉnh sửa được, kích thước ${t.size}.`,
        description: `Mẫu thiết kế ${t.name.replace("Mẫu ", "")} – định dạng SVG/PDF chỉnh sửa được bằng Illustrator, CorelDRAW, Canva.\n\nSau khi đơn hàng được xác nhận thanh toán, file sẽ xuất hiện trong mục "Đơn hàng của tôi" để tải về.`,
        sizeLabel: t.size,
        tags: t.tags,
        isFeatured: i < 4,
        allowUpload: false,
        images: { create: [{ url: img1, alt: t.name, sortOrder: 0 }, { url: img2, alt: t.name, sortOrder: 1 }] },
      },
    });
    const key = `templates/${crypto.randomUUID()}.svg`;
    await fs.mkdir(path.join(PRIV, "templates"), { recursive: true });
    const content = productArt(t.name.replace("Mẫu ", ""), `File nguồn – ${t.size}`, i);
    await fs.writeFile(path.join(PRIV, key), content, "utf8");
    await prisma.fileAsset.create({
      data: { kind: "TEMPLATE_SOURCE", storageKey: key, originalName: `${slug}.svg`, mimeType: "image/svg+xml", size: Buffer.byteLength(content), productId: product.id, uploadedById: admin.id },
    });
  }

  console.log("→ Banner, logo, cài đặt…");
  // 2 ô banner trang chủ (ô 1 nền navy đậm, ô 2 nền xanh nhạt); ảnh nằm sẵn ở public/banners
  const banners = [
    {
      badge: "Thiết kế sáng tạo",
      title: "Thiết kế sáng tạo – In ấn chuẩn màu",
      subtitle: "Logo, bộ nhận diện thương hiệu, poster, banner, bao bì, ấn phẩm mạng xã hội, in hộp giấy & túi giấy, tem nhãn, bìa sách vở.",
      features: ["Hỗ trợ trả file nhanh", "Bảo hành thiết kế không đụng hàng"],
      cta: "Xem dịch vụ",
      link: "/dich-vu-thiet-ke",
      image: "/banners/banner-bao-bi.webp",
    },
    {
      badge: "Hỗ trợ đơn in tại xưởng trong ngày",
      title: "Tem nhãn, decal lấy trong ngày",
      features: ["In kỹ thuật số", "Cắt bế theo hình"],
      note: "Nhận báo giá trong 3S",
      cta: "Liên hệ ngay",
      link: "/lien-he",
      image: "/banners/banner-standee.webp",
    },
  ];
  for (const [i, b] of banners.entries()) {
    await prisma.banner.create({ data: { ...b, sortOrder: i } });
  }
  // Logo thương hiệu nằm sẵn ở public/brand/logo.webp (đổi được trong Admin → Giao diện)
  await prisma.setting.create({ data: { key: "logoUrl", value: "/brand/logo.webp" } });

  await prisma.coupon.createMany({
    data: [
      { code: "CHAOBAN10", type: "PERCENT", value: 10, minOrder: 200000 },
      { code: "GIAM50K", type: "FIXED", value: 50000, minOrder: 500000, maxUses: 100 },
    ],
  });

  console.log("→ Đơn hàng mẫu…");
  const card = await prisma.product.findUniqueOrThrow({ where: { slug: slugify("In Name Card (hộp 100 cái)") } });
  const tpl = await prisma.product.findUniqueOrThrow({ where: { slug: slugify(TEMPLATES[0].name) }, include: { sourceFiles: true } });
  const now = Date.now();
  const DAY = 86400000;
  const bySlug = async (slug: string, fallback: number) => {
    const p = await prisma.product.findUnique({ where: { slug } });
    return p ? { id: p.id, name: p.name, price: p.basePrice || fallback } : null;
  };
  const extra = {
    catalogue: await bySlug("in-catalogue-a4-cuon", 25000),
    decal: await bySlug("in-tem-decal-cuon", 600),
    backdrop: await bySlug("in-backdrop-su-kien", 1800000),
    hop: await bySlug("in-hop-giay-ivory", 4500),
    poster: await bySlug("in-poster-a2", 35000),
  };
  type Stage = "PENDING" | "CONFIRMED" | "DESIGNING" | "PROOFING" | "PRINTING" | "FINISHING" | "SHIPPING" | "COMPLETED";
  // paidPct: phần trăm khách đã trả (0 = chưa trả, 100 = đủ); dueIn: hạn giao so với hôm nay (ngày)
  const sample: { who: typeof customer; daysAgo: number; status: Stage; paidPct: number; dueIn?: number; staff?: string; item?: { id: string; name: string; price: number } | null; qty?: number; tpl?: boolean }[] = [
    { who: customer, daysAgo: 20, status: "COMPLETED", paidPct: 100, tpl: true },
    { who: customer, daysAgo: 9, status: "PRINTING", paidPct: 100, dueIn: 2, staff: producer.id, tpl: true },
    { who: customer, daysAgo: 1, status: "PENDING", paidPct: 0, dueIn: 5, tpl: true },
    { who: customer2, daysAgo: 6, status: "DESIGNING", paidPct: 50, dueIn: 4, staff: designer.id, item: extra.catalogue, qty: 300 },
    { who: customer2, daysAgo: 12, status: "PROOFING", paidPct: 30, dueIn: -1, staff: designer.id, item: extra.backdrop, qty: 1 },
    { who: customer3, daysAgo: 4, status: "FINISHING", paidPct: 50, dueIn: 0, staff: producer.id, item: extra.hop, qty: 500 },
    { who: customer3, daysAgo: 7, status: "SHIPPING", paidPct: 0, dueIn: 1, staff: producer.id, item: extra.decal, qty: 2000 },
    { who: customer2, daysAgo: 35, status: "COMPLETED", paidPct: 60, item: extra.poster, qty: 50 },
    { who: customer3, daysAgo: 70, status: "COMPLETED", paidPct: 100, item: extra.catalogue, qty: 200 },
  ];
  const createdOrders: { id: string; code: string }[] = [];
  for (const [i, s] of sample.entries()) {
    const it = s.item ?? { id: card.id, name: card.name, price: card.basePrice };
    const qty = s.qty ?? 3 + i;
    const line1 = it.price * qty;
    const subtotal = line1 + (s.tpl ? tpl.basePrice : 0);
    const total = subtotal + 30000;
    const paidAmount = Math.round((total * s.paidPct) / 100 / 1000) * 1000;
    const paid = s.paidPct >= 100 ? total : paidAmount;
    const createdAt = new Date(now - s.daysAgo * DAY);
    const order = await prisma.order.create({
      data: {
        code: `TDDEMO${i + 1}`,
        userId: s.who.id,
        status: s.status,
        paymentMethod: s.status === "SHIPPING" ? "COD" : "BANK_TRANSFER",
        paymentStatus: paid >= total ? "PAID" : paid > 0 ? "PARTIAL" : "UNPAID",
        paidAmount: paid,
        subtotal,
        shippingFee: 30000,
        total,
        customerName: s.who.name,
        phone: s.who.phone!,
        email: s.who.email,
        address: s.who.address!,
        dueDate: s.dueIn !== undefined ? new Date(now + s.dueIn * DAY) : null,
        assigneeId: s.staff ?? null,
        createdAt,
        items: {
          create: [
            { productId: it.id, productName: it.name, materialName: it.id === card.id ? "Couche 300gsm cán mờ" : null, quantity: qty, unitPrice: it.price, lineTotal: line1 },
            ...(s.tpl ? [{ productId: tpl.id, productName: tpl.name, quantity: 1, unitPrice: tpl.basePrice, lineTotal: tpl.basePrice }] : []),
          ],
        },
        payments: paid > 0 ? { create: [{ amount: paid, method: "BANK_TRANSFER", note: paid >= total ? "Thanh toán đủ" : "Đặt cọc", createdById: admin.id, createdAt }] } : undefined,
        logs: { create: [{ status: "PENDING", note: "Khách đặt hàng", createdAt }, ...(s.status !== "PENDING" ? [{ status: s.status, note: "Cập nhật bởi quản trị" }] : [])] },
      },
    });
    createdOrders.push({ id: order.id, code: order.code });
    if (paid >= total && s.tpl && tpl.sourceFiles[0]) {
      await prisma.downloadGrant.upsert({
        where: { userId_fileId: { userId: customer.id, fileId: tpl.sourceFiles[0].id } },
        create: { userId: customer.id, fileId: tpl.sourceFiles[0].id, orderId: order.id },
        update: {},
      });
    }
  }

  console.log("→ Kho vật tư & sổ thu chi…");
  const orderByCode = (c: string) => createdOrders.find((o) => o.code === c)?.id ?? null;
  const supplies = [
    { name: "Giấy Couche 300gsm (khổ 32×43)", sku: "GC300", group: "Giấy", unit: "tờ", min: 500, buy: [3000, 1450], out: [["TDDEMO2", 30], ["TDDEMO9", 1600]] },
    { name: "Giấy Ivory 350gsm", sku: "IV350", group: "Giấy", unit: "tờ", min: 400, buy: [1200, 2100], out: [["TDDEMO6", 250]] },
    { name: "Decal giấy (khổ 1,2m)", sku: "DCG", group: "Decal", unit: "m²", min: 30, buy: [60, 18000], out: [["TDDEMO7", 12]] },
    { name: "Decal nhựa trong", sku: "DCT", group: "Decal", unit: "m²", min: 20, buy: [40, 26000], out: [] },
    { name: "Bạt Hiflex 3,2m", sku: "BAT32", group: "Bạt", unit: "m²", min: 50, buy: [120, 22000], out: [["TDDEMO5", 18]] },
    { name: "Mực in UV (bộ CMYK)", sku: "MUV", group: "Mực in", unit: "lít", min: 4, buy: [6, 1650000], out: [["TDDEMO5", 0.15], ["TDDEMO7", 0.05], ["TDDEMO6", 0.08]] },
    { name: "Màng cán mờ 32cm", sku: "MCM32", group: "Màng cán", unit: "cuộn", min: 3, buy: [5, 480000], out: [["TDDEMO2", 0.1], ["TDDEMO9", 1]] },
    { name: "Keo dán hộp", sku: "KEO", group: "Phụ kiện", unit: "kg", min: 5, buy: [8, 95000], out: [["TDDEMO6", 1.5]] },
  ] as const;
  for (const [i, s] of supplies.entries()) {
    const [buyQty, cost] = s.buy;
    const boughtAt = new Date(now - (45 - i) * DAY);
    let qty = buyQty;
    const sup = await prisma.supply.create({ data: { name: s.name, sku: s.sku, group: s.group, unit: s.unit, minQuantity: s.min, quantity: buyQty, costPrice: cost, supplier: i % 2 ? "Công ty Giấy Sài Gòn" : "Vật tư in Phú Thọ" } });
    const mIn = await prisma.stockMovement.create({ data: { supplyId: sup.id, type: "IN", quantity: buyQty, unitCost: cost, balanceAfter: buyQty, note: "Nhập đầu kỳ", createdById: admin.id, createdAt: boughtAt } });
    await prisma.cashEntry.create({ data: { type: "EXPENSE", category: "Vật tư", amount: Math.round(buyQty * cost), date: boughtAt, note: `Nhập kho: ${buyQty} ${s.unit} ${s.name}`, movementId: mIn.id, createdById: admin.id } });
    for (const [j, [code, q]] of s.out.entries()) {
      qty = Math.round((qty - q) * 100) / 100;
      await prisma.stockMovement.create({ data: { supplyId: sup.id, type: "OUT", quantity: q, unitCost: cost, balanceAfter: qty, orderId: orderByCode(code), createdById: producer.id, createdAt: new Date(now - (20 - i - j) * DAY) } });
    }
    await prisma.supply.update({ where: { id: sup.id }, data: { quantity: qty } });
  }
  // chi phí cố định 6 tháng + vài khoản gắn đơn
  for (let k = 0; k < 6; k++) {
    const d = new Date(now - k * 30 * DAY);
    await prisma.cashEntry.createMany({
      data: [
        { type: "EXPENSE", category: "Mặt bằng", amount: 2500000, date: d, note: "Tiền thuê xưởng", createdById: admin.id },
        { type: "EXPENSE", category: "Lương & thưởng", amount: k === 0 ? 3500000 : 3200000, date: d, note: "Lương nhân viên", createdById: admin.id },
        { type: "EXPENSE", category: "Điện nước, internet", amount: 600000 + k * 30000, date: d, createdById: admin.id },
      ],
    });
  }
  await prisma.cashEntry.createMany({
    data: [
      { type: "EXPENSE", category: "Gia công thuê ngoài", amount: 350000, date: new Date(now - 3 * DAY), note: "Bế hộp thuê ngoài", orderId: orderByCode("TDDEMO6"), createdById: admin.id },
      { type: "EXPENSE", category: "Vận chuyển", amount: 120000, date: new Date(now - 2 * DAY), note: "Ship nội thành", orderId: orderByCode("TDDEMO7"), createdById: admin.id },
      { type: "EXPENSE", category: "Marketing", amount: 800000, date: new Date(now - 8 * DAY), note: "Quảng cáo Facebook", createdById: admin.id },
      { type: "INCOME", category: "Bán phế liệu", amount: 450000, date: new Date(now - 5 * DAY), note: "Bán giấy vụn", createdById: admin.id },
    ],
  });
  await prisma.user.create({ data: { email: "kho@tddesign.local", name: "Võ Thủ Kho", role: "WAREHOUSE", passwordHash: demoHash } });

  await prisma.designRequest.create({
    data: { name: "Lê Thị Hoa", phone: "0912345678", email: "hoa@example.com", service: "Thiết kế Logo", description: "Cần logo cho tiệm bánh ngọt, tông màu pastel, phong cách dễ thương.", budget: "2 – 3 triệu", deadline: "2 tuần" },
  });
  await prisma.contactMessage.create({ data: { name: "Phạm Minh", phone: "0987654321", message: "Cho mình hỏi giá in 500 hộp giấy kích thước 10x10x5cm." } });

  console.log(`✔ Xong. Admin: ${adminEmail} (mật khẩu trong .env). Khách demo: ${customer.email}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());

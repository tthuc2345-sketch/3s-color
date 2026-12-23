import "server-only";
import type { CategoryType, Prisma } from "@prisma/client";
import { prisma } from "./db";

export const cardSelect = {
  id: true,
  name: true,
  slug: true,
  shortDesc: true,
  pricingMode: true,
  basePrice: true,
  sizeLabel: true,
  category: { select: { name: true, slug: true, type: true } },
  images: { orderBy: { sortOrder: "asc" }, take: 1, select: { url: true, alt: true } },
  materials: { select: { material: { select: { minPrice: true, pricePerUnit: true } } } },
} satisfies Prisma.ProductSelect;

export type CardProduct = Prisma.ProductGetPayload<{ select: typeof cardSelect }>;

/** Giá "Chỉ từ" hiển thị trên thẻ sản phẩm */
export function fromPrice(p: CardProduct) {
  if (p.pricingMode === "AREA") {
    const mins = p.materials.map((m) => m.material.minPrice).filter((n) => n > 0);
    return Math.max(p.basePrice, mins.length ? Math.min(...mins) : 0);
  }
  if (p.pricingMode === "UNIT") {
    const extra = p.materials.length ? Math.min(...p.materials.map((m) => m.material.pricePerUnit)) : 0;
    return p.basePrice + extra;
  }
  return p.basePrice;
}

export type CatalogQuery = {
  q?: string;
  type?: CategoryType;
  category?: string;
  size?: string;
  min?: number;
  max?: number;
  sort?: string;
  page?: number;
  perPage?: number;
};

export async function searchProducts(query: CatalogQuery) {
  const perPage = query.perPage ?? 12;
  const page = Math.max(1, query.page ?? 1);
  const where: Prisma.ProductWhereInput = { isActive: true, category: { isActive: true } };
  const and: Prisma.ProductWhereInput[] = [];
  if (query.type) and.push({ category: { type: query.type } });
  if (query.category) and.push({ category: { slug: query.category } });
  if (query.size) and.push({ sizeLabel: query.size });
  if (query.min != null && !Number.isNaN(query.min)) and.push({ basePrice: { gte: query.min } });
  if (query.max != null && !Number.isNaN(query.max)) and.push({ basePrice: { lte: query.max } });
  if (query.q) {
    const q = query.q.trim();
    and.push({
      OR: [
        { name: { contains: q, mode: "insensitive" } },
        { shortDesc: { contains: q, mode: "insensitive" } },
        { sku: { contains: q, mode: "insensitive" } },
        { tags: { has: q.toLowerCase() } },
        { category: { name: { contains: q, mode: "insensitive" } } },
      ],
    });
  }
  if (and.length) where.AND = and;

  const orderBy: Prisma.ProductOrderByWithRelationInput[] =
    query.sort === "price-asc"
      ? [{ basePrice: "asc" }]
      : query.sort === "price-desc"
        ? [{ basePrice: "desc" }]
        : query.sort === "name"
          ? [{ name: "asc" }]
          : [{ isFeatured: "desc" }, { createdAt: "desc" }];

  const [items, total] = await Promise.all([
    prisma.product.findMany({ where, orderBy, select: cardSelect, skip: (page - 1) * perPage, take: perPage }),
    prisma.product.count({ where }),
  ]);
  return { items, total, page, pages: Math.max(1, Math.ceil(total / perPage)) };
}

export async function sizeOptions(type?: CategoryType) {
  const rows = await prisma.product.findMany({
    where: { isActive: true, sizeLabel: { not: null }, ...(type ? { category: { type } } : {}) },
    distinct: ["sizeLabel"],
    select: { sizeLabel: true },
    orderBy: { sizeLabel: "asc" },
  });
  return rows.map((r) => r.sizeLabel!);
}

export function parseQuery(sp: Record<string, string | string[] | undefined>): CatalogQuery {
  const g = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : undefined);
  const num = (k: string) => (g(k) ? Number(g(k)) : undefined);
  return { q: g("q"), category: g("danh-muc"), size: g("kich-thuoc"), min: num("gia-tu"), max: num("gia-den"), sort: g("sap-xep"), page: num("trang") };
}

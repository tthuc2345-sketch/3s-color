import type { NextRequest } from "next/server";
import { fromPrice, parseQuery, searchProducts } from "@/lib/catalog";
import { ok } from "@/lib/api";

/** GET /api/products?q=&danh-muc=&kich-thuoc=&gia-tu=&gia-den=&sap-xep=&trang=&type=DESIGN|PRINT|TEMPLATE */
export async function GET(req: NextRequest) {
  const sp = Object.fromEntries(req.nextUrl.searchParams);
  const type = ["DESIGN", "PRINT", "TEMPLATE"].includes(sp.type) ? (sp.type as "DESIGN" | "PRINT" | "TEMPLATE") : undefined;
  const r = await searchProducts({ ...parseQuery(sp), type, perPage: Math.min(Number(sp.limit) || 12, 50) });
  return ok({
    ...r,
    items: r.items.map((p) => ({
      id: p.id,
      name: p.name,
      slug: p.slug,
      category: p.category,
      sizeLabel: p.sizeLabel,
      pricingMode: p.pricingMode,
      fromPrice: fromPrice(p),
      image: p.images[0]?.url ?? null,
    })),
  });
}

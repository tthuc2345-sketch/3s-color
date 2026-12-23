import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Download, Palette, ShieldCheck, Truck } from "lucide-react";
import { prisma } from "@/lib/db";
import { cardSelect } from "@/lib/catalog";
import CategoryValues from "@/components/product/CategoryValues";
import Gallery from "@/components/product/Gallery";
import PriceCalculator from "@/components/product/PriceCalculator";
import { ProductGrid } from "@/components/product/ProductCard";

type Params = Promise<{ slug: string }>;

async function load(slug: string) {
  return prisma.product.findFirst({
    where: { slug, isActive: true },
    include: {
      category: true,
      images: { orderBy: { sortOrder: "asc" } },
      materials: { include: { material: true } },
      _count: { select: { sourceFiles: true } },
    },
  });
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const p = await load(slug);
  if (!p) return {};
  return {
    title: p.name,
    description: p.shortDesc ?? undefined,
    openGraph: { title: p.name, description: p.shortDesc ?? undefined, images: p.images[0] ? [p.images[0].url] : undefined },
  };
}

export default async function ProductPage({ params }: { params: Params }) {
  const { slug } = await params;
  const p = await load(slug);
  if (!p) notFound();
  const [tiers, related] = await Promise.all([
    prisma.quantityTier.findMany({ orderBy: { minQty: "asc" }, select: { minQty: true, discountPercent: true } }),
    prisma.product.findMany({ where: { categoryId: p.categoryId, isActive: true, NOT: { id: p.id } }, select: cardSelect, take: 4 }),
  ]);
  const materials = p.materials.map((pm) => pm.material).filter((m) => m.isActive).sort((a, b) => a.sortOrder - b.sortOrder);
  const isTemplate = p.category.type === "TEMPLATE";

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    description: p.shortDesc,
    image: p.images.map((i) => i.url),
    sku: p.sku ?? p.id,
    offers: { "@type": "Offer", priceCurrency: "VND", price: p.basePrice || undefined, availability: "https://schema.org/InStock" },
  };

  return (
    <div className="container-x py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <nav className="mb-6 text-sm text-slate-500">
        <Link href="/" className="hover:text-navy-900">Trang chủ</Link> / <Link href={`/danh-muc/${p.category.slug}`} className="hover:text-navy-900">{p.category.name}</Link> / <span className="text-slate-800">{p.name}</span>
      </nav>
      <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
        <Gallery images={p.images} name={p.name} />
        <div>
          <span className="badge bg-navy-50 text-navy-700">{p.category.name}</span>
          <h1 className="mt-3 text-2xl font-extrabold text-navy-900 sm:text-3xl">{p.name}</h1>
          {p.shortDesc && <p className="mt-2 text-slate-600">{p.shortDesc}</p>}
          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-slate-500">
            {p.sizeLabel && <span>Kích thước: <b className="text-slate-700">{p.sizeLabel}</b></span>}
            {p.sku && <span>Mã: <b className="text-slate-700">{p.sku}</b></span>}
          </div>
          <div className="mt-5">
            <PriceCalculator
              tiers={tiers}
              product={{
                id: p.id,
                slug: p.slug,
                name: p.name,
                image: p.images[0]?.url,
                pricingMode: p.pricingMode,
                basePrice: p.basePrice,
                defaultWidth: p.defaultWidth,
                defaultHeight: p.defaultHeight,
                allowUpload: p.allowUpload,
                materials: materials.map((m) => ({ id: m.id, name: m.name, pricePerM2: m.pricePerM2, pricePerUnit: m.pricePerUnit, minPrice: m.minPrice, description: m.description })),
              }}
            />
          </div>
          <ul className="mt-5 grid gap-3 text-sm text-slate-600 sm:grid-cols-3">
            <li className="flex items-center gap-2"><Palette size={18} className="text-navy-700" /> Chuẩn màu, sắc nét</li>
            <li className="flex items-center gap-2"><Truck size={18} className="text-navy-700" /> Giao nhanh 24–48h</li>
            {isTemplate ? (
              <li className="flex items-center gap-2"><Download size={18} className="text-navy-700" /> Tải file sau thanh toán</li>
            ) : (
              <li className="flex items-center gap-2"><ShieldCheck size={18} className="text-navy-700" /> Bảo hành màu in</li>
            )}
          </ul>
        </div>
      </div>

      <section className="mt-12 grid gap-8 lg:grid-cols-[1fr_340px]">
        <div className="card p-6">
          <h2 className="text-xl font-bold text-navy-900">Mô tả chi tiết</h2>
          <div className="mt-3 whitespace-pre-line leading-relaxed text-slate-700">{p.description}</div>
        </div>
        {materials.length > 0 && (
          <div className="card p-6">
            <h2 className="text-xl font-bold text-navy-900">Chất liệu</h2>
            <ul className="mt-3 space-y-3 text-sm">
              {materials.map((m) => (
                <li key={m.id}><b>{m.name}</b><p className="text-slate-500">{m.description}</p></li>
              ))}
            </ul>
          </div>
        )}
      </section>

      <CategoryValues slug={p.slug} boxed />

      {related.length > 0 && (
        <section className="mt-14">
          <h2 className="section-title mb-6">Sản phẩm liên quan</h2>
          <ProductGrid items={related} />
        </section>
      )}
    </div>
  );
}

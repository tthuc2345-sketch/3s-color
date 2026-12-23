import type { Metadata } from "next";
import { PageHero } from "@/components/product/CatalogView";
import QuoteTool from "@/components/forms/QuoteTool";
import DesignRequestForm from "@/components/forms/DesignRequestForm";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { vnd } from "@/lib/format";

export const metadata: Metadata = {
  title: "Báo giá in ấn tự động",
  description: "Tính giá in theo kích thước, chất liệu, số lượng ngay lập tức. Gửi yêu cầu thiết kế riêng kèm file.",
};

export default async function QuotePage() {
  const [products, tiers, materials, designCats, user] = await Promise.all([
    prisma.product.findMany({
      where: { isActive: true, category: { type: "PRINT", isActive: true } },
      orderBy: { name: "asc" },
      include: { images: { take: 1, orderBy: { sortOrder: "asc" } }, materials: { include: { material: true } } },
    }),
    prisma.quantityTier.findMany({ orderBy: { minQty: "asc" }, select: { minQty: true, discountPercent: true } }),
    prisma.material.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" } }),
    prisma.category.findMany({ where: { type: "DESIGN", isActive: true }, orderBy: { sortOrder: "asc" }, select: { name: true } }),
    getCurrentUser(),
  ]);

  const calc = products.map((p) => ({
    id: p.id,
    slug: p.slug,
    name: p.name,
    image: p.images[0]?.url,
    pricingMode: p.pricingMode,
    basePrice: p.basePrice,
    defaultWidth: p.defaultWidth,
    defaultHeight: p.defaultHeight,
    allowUpload: p.allowUpload,
    materials: p.materials
      .map((pm) => pm.material)
      .filter((m) => m.isActive)
      .map((m) => ({ id: m.id, name: m.name, pricePerM2: m.pricePerM2, pricePerUnit: m.pricePerUnit, minPrice: m.minPrice, description: m.description })),
  }));

  return (
    <>
      <PageHero title="Báo giá in ấn" desc="Chọn sản phẩm, nhập kích thước – chất liệu – số lượng để nhận giá ngay. Giá được tính theo bảng giá chuẩn do 3S COLOR công bố." />
      <div className="container-x grid gap-8 py-10 lg:grid-cols-[1fr_380px]">
        <QuoteTool products={calc} tiers={tiers} />
        <aside className="space-y-6">
          <div className="card p-5">
            <h2 className="font-bold text-navy-900">Bảng giá chất liệu</h2>
            <table className="table-x mt-3">
              <thead>
                <tr><th>Chất liệu</th><th className="text-right">Đơn giá</th></tr>
              </thead>
              <tbody>
                {materials.map((m) => (
                  <tr key={m.id}>
                    <td>{m.name}</td>
                    <td className="text-right">{m.pricePerM2 ? `${vnd(m.pricePerM2)}/m²` : m.pricePerUnit ? `+${vnd(m.pricePerUnit)}/sp` : "Tiêu chuẩn"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="card p-5">
            <h2 className="font-bold text-navy-900">Chiết khấu số lượng</h2>
            <ul className="mt-3 space-y-1.5 text-sm">
              {tiers.map((t) => (
                <li key={t.minQty} className="flex justify-between"><span>Từ {t.minQty} sản phẩm</span><b className="text-emerald-600">-{t.discountPercent}%</b></li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
      <section id="yeu-cau" className="scroll-mt-40 bg-slate-50 py-14">
        <div className="container-x max-w-4xl">
          <h2 className="section-title">Gửi yêu cầu thiết kế riêng</h2>
          <p className="mb-6 mt-2 text-slate-600">Mô tả ý tưởng và đính kèm file tham khảo – chúng tôi sẽ tư vấn và báo giá chi tiết.</p>
          <DesignRequestForm services={designCats.map((c) => c.name)} defaults={user ? { name: user.name, phone: user.phone ?? "", email: user.email } : undefined} />
        </div>
      </section>
    </>
  );
}

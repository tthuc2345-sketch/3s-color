import Link from "next/link";
import type { CategoryType } from "@prisma/client";
import { prisma } from "@/lib/db";
import { searchProducts, sizeOptions, type CatalogQuery } from "@/lib/catalog";
import { ProductGrid } from "./ProductCard";
import FilterToggle from "./FilterToggle";

type Props = {
  basePath: string;
  type?: CategoryType;
  fixedCategory?: string;
  query: CatalogQuery;
};

/** Danh sách sản phẩm có tìm kiếm + lọc (danh mục, kích thước, giá) + sắp xếp + phân trang. Hoạt động bằng form GET, không cần JS. */
export default async function CatalogView({ basePath, type, fixedCategory, query }: Props) {
  const q = { ...query, type, category: fixedCategory ?? query.category };
  const [result, categories, sizes] = await Promise.all([
    searchProducts(q),
    prisma.category.findMany({ where: { isActive: true, ...(type ? { type } : {}) }, orderBy: { sortOrder: "asc" }, select: { name: true, slug: true } }),
    sizeOptions(type),
  ]);

  const pageHref = (p: number) => {
    const sp = new URLSearchParams();
    if (query.q) sp.set("q", query.q);
    if (!fixedCategory && query.category) sp.set("danh-muc", query.category);
    if (query.size) sp.set("kich-thuoc", query.size);
    if (query.min != null) sp.set("gia-tu", String(query.min));
    if (query.max != null) sp.set("gia-den", String(query.max));
    if (query.sort) sp.set("sap-xep", query.sort);
    sp.set("trang", String(p));
    return `${basePath}?${sp.toString()}`;
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
      <aside>
        <FilterToggle active={!!(query.q || query.category || query.size || query.min != null || query.max != null || query.sort)}>
        <form action={basePath} className="card space-y-4 p-5 lg:sticky lg:top-36">
          <p className="font-bold text-navy-900">Bộ lọc</p>
          <div>
            <label className="label" htmlFor="f-q">Từ khóa</label>
            <input id="f-q" name="q" defaultValue={query.q} className="input" placeholder="VD: name card, menu…" />
          </div>
          {!fixedCategory && (
            <div>
              <label className="label" htmlFor="f-cat">Danh mục</label>
              <select id="f-cat" name="danh-muc" defaultValue={query.category ?? ""} className="input">
                <option value="">Tất cả</option>
                {categories.map((c) => (
                  <option key={c.slug} value={c.slug}>{c.name}</option>
                ))}
              </select>
            </div>
          )}
          {sizes.length > 0 && (
            <div>
              <label className="label" htmlFor="f-size">Kích thước</label>
              <select id="f-size" name="kich-thuoc" defaultValue={query.size ?? ""} className="input">
                <option value="">Tất cả</option>
                {sizes.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          )}
          <div>
            <span className="label">Khoảng giá (đ)</span>
            <div className="grid grid-cols-2 gap-2">
              <input name="gia-tu" type="number" min={0} step={1000} defaultValue={query.min} className="input" placeholder="Từ" aria-label="Giá từ" />
              <input name="gia-den" type="number" min={0} step={1000} defaultValue={query.max} className="input" placeholder="Đến" aria-label="Giá đến" />
            </div>
          </div>
          <div>
            <label className="label" htmlFor="f-sort">Sắp xếp</label>
            <select id="f-sort" name="sap-xep" defaultValue={query.sort ?? ""} className="input">
              <option value="">Nổi bật</option>
              <option value="price-asc">Giá tăng dần</option>
              <option value="price-desc">Giá giảm dần</option>
              <option value="name">Tên A–Z</option>
            </select>
          </div>
          <div className="flex gap-2">
            <button className="btn-primary flex-1">Áp dụng</button>
            <Link href={basePath} className="btn-ghost">Xóa</Link>
          </div>
        </form>
        </FilterToggle>
      </aside>
      <div>
        <p className="mb-4 text-sm text-slate-500">{result.total} sản phẩm</p>
        <ProductGrid items={result.items} />
        {result.pages > 1 && (
          <nav className="mt-8 flex justify-center gap-2" aria-label="Phân trang">
            {Array.from({ length: result.pages }, (_, i) => i + 1).map((p) => (
              <Link key={p} href={pageHref(p)} className={`grid h-10 w-10 place-items-center rounded-xl text-sm font-semibold ${p === result.page ? "bg-navy-900 text-white" : "border border-slate-200 hover:bg-navy-50"}`}>
                {p}
              </Link>
            ))}
          </nav>
        )}
      </div>
    </div>
  );
}

export function PageHero({ title, desc, crumb }: { title: string; desc?: string; crumb?: string }) {
  return (
    <section className="relative overflow-hidden bg-navy-900 text-white">
      <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-navy-600 opacity-40 blur-2xl" />
      <div className="absolute bottom-0 right-1/3 h-40 w-40 rounded-full bg-accent opacity-20 blur-2xl" />
      <div className="container-x relative py-12 sm:py-16">
        <p className="text-sm text-navy-200">
          <Link href="/" className="hover:text-white">Trang chủ</Link> / {crumb ?? title}
        </p>
        <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">{title}</h1>
        {desc && <p className="mt-3 max-w-2xl text-navy-100">{desc}</p>}
      </div>
    </section>
  );
}

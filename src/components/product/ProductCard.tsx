import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Img from "@/components/Img";
import { fromPrice, type CardProduct } from "@/lib/catalog";
import { vnd } from "@/lib/format";

export default function ProductCard({ p }: { p: CardProduct }) {
  const price = fromPrice(p);
  const img = p.images[0];
  return (
    <Link href={`/san-pham/${p.slug}`} className="group card flex flex-col overflow-hidden transition duration-300 hover:-translate-y-1 hover:border-navy-200 hover:shadow-xl">
      <div className="relative aspect-square overflow-hidden bg-navy-50">
        {img && <Img src={img.url} alt={img.alt || p.name} fill sizes="(max-width:768px) 50vw, 25vw" className="object-cover transition duration-500 group-hover:scale-105" />}
        <span className="badge absolute left-3 top-3 bg-white/90 text-navy-900 backdrop-blur">{p.category.name}</span>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="line-clamp-2 font-bold text-slate-900 transition group-hover:text-navy-700">{p.name}</h3>
        {p.sizeLabel && <p className="mt-1 text-xs text-slate-500">Kích thước: {p.sizeLabel}</p>}
        <div className="mt-auto flex items-end justify-between pt-3">
          <p className="text-sm text-slate-500">
            {p.pricingMode === "AREA" ? "Từ " : "Chỉ từ "}
            <b className="text-base text-rose-600">{price > 0 ? vnd(price) : "Liên hệ"}</b>
            {p.pricingMode === "AREA" && <span className="text-xs">/sp</span>}
          </p>
          <span className="grid h-8 w-8 place-items-center rounded-full bg-navy-50 text-navy-900 transition group-hover:bg-navy-900 group-hover:text-white">
            <ArrowRight size={15} />
          </span>
        </div>
      </div>
    </Link>
  );
}

export function ProductGrid({ items }: { items: CardProduct[] }) {
  if (!items.length) return <p className="card p-10 text-center text-slate-500">Không tìm thấy sản phẩm phù hợp.</p>;
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
      {items.map((p) => (
        <ProductCard key={p.id} p={p} />
      ))}
    </div>
  );
}

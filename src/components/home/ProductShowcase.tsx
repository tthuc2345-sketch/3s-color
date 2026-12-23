"use client";
import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Img from "@/components/Img";
import { vnd } from "@/lib/format";

export type ShowcaseItem = { id: string; name: string; slug: string; cat: string; price: number; perUnit: boolean; img?: { url: string; alt: string | null } };
export type ShowcaseTab = { key: string; label: string; intro: string; href: string; cats: { slug: string; name: string }[]; items: ShowcaseItem[] };

/** Khối sản phẩm gọn: tab nhóm dịch vụ → chip danh mục → dãy thẻ trượt ngang */
export default function ProductShowcase({ tabs }: { tabs: ShowcaseTab[] }) {
  const [tabKey, setTabKey] = useState(tabs[0]?.key);
  const [cat, setCat] = useState("");
  const rail = useRef<HTMLDivElement>(null);
  const tab = tabs.find((t) => t.key === tabKey) ?? tabs[0];
  const items = useMemo(() => (cat ? tab.items.filter((i) => i.cat === cat) : tab.items), [tab, cat]);
  // chỉ hiện chip của danh mục thực sự có sản phẩm
  const cats = tab.cats.filter((c) => tab.items.some((i) => i.cat === c.slug));

  const pick = (k: string) => {
    setTabKey(k);
    setCat("");
    rail.current?.scrollTo({ left: 0 });
  };
  const slide = (dir: number) => {
    const el = rail.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: "smooth" });
  };

  return (
    <div className="overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-slate-100">
      <div role="tablist" className="flex gap-1 overflow-x-auto border-b border-slate-100 px-3 pt-3 [scrollbar-width:none]">
        {tabs.map((t) => (
          <button
            key={t.key}
            role="tab"
            aria-selected={t.key === tab.key}
            onClick={() => pick(t.key)}
            className={`shrink-0 rounded-t-2xl px-5 py-3 text-sm font-semibold transition sm:text-base ${t.key === tab.key ? "bg-navy-900 text-white" : "text-slate-600 hover:bg-navy-50 hover:text-navy-900"}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="bg-navy-50/60 p-4 sm:p-6">
        {cats.length > 1 && (
          <div className="-mx-4 mb-5 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
            {[{ slug: "", name: "Tất cả" }, ...cats].map((c) => (
              <button
                key={c.slug || "all"}
                onClick={() => {
                  setCat(c.slug);
                  rail.current?.scrollTo({ left: 0 });
                }}
                aria-pressed={cat === c.slug}
                className={`shrink-0 rounded-full border px-4 py-1.5 text-sm font-medium transition ${cat === c.slug ? "border-accent bg-accent text-navy-900" : "border-navy-100 bg-white text-slate-600 hover:border-navy-300 hover:text-navy-900"}`}
              >
                {c.name}
              </button>
            ))}
          </div>
        )}

        <div className="grid gap-4 lg:grid-cols-[250px_1fr]">
          <div className="relative flex flex-col overflow-hidden rounded-2xl bg-white p-6 max-lg:hidden">
            <p className="text-lg font-bold text-navy-900">{tab.label}</p>
            <p className="mt-2 leading-relaxed text-slate-600">{tab.intro}</p>
            <Link href={tab.href} className="relative z-10 mt-auto inline-flex items-center gap-1 pt-6 font-semibold text-navy-900 hover:gap-2 hover:text-navy-700">
              Xem tất cả <ChevronRight size={18} />
            </Link>
            <span aria-hidden className="absolute -bottom-12 -right-12 h-36 w-36 rounded-full bg-navy-50" />
          </div>

          <div className="relative min-w-0">
            <div ref={rail} className="flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth pb-1 [scrollbar-width:none]">
              {items.map((p) => (
                <article key={p.id} className="flex w-[70%] shrink-0 snap-start flex-col rounded-2xl bg-white p-3 sm:w-[45%] md:w-[31%] xl:w-[23.5%]">
                  <Link href={`/san-pham/${p.slug}`} className="group relative block aspect-square overflow-hidden rounded-xl bg-navy-50">
                    {p.img && <Img src={p.img.url} alt={p.img.alt || p.name} fill sizes="(max-width:640px) 70vw, (max-width:1280px) 31vw, 20vw" className="object-cover transition duration-500 group-hover:scale-105" />}
                  </Link>
                  <h3 className="mt-3 line-clamp-2 min-h-[3rem] font-semibold text-slate-900">{p.name}</h3>
                  <p className="mt-2 rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-500">
                    Chỉ từ: <b className="text-base text-navy-900">{p.price > 0 ? vnd(p.price) : "Liên hệ"}</b>
                    {p.perUnit && p.price > 0 && <span className="text-xs">/sp</span>}
                  </p>
                  <Link href={`/san-pham/${p.slug}`} className="btn-primary mt-3 w-full justify-center">Xem chi tiết</Link>
                </article>
              ))}
              {!items.length && <p className="w-full rounded-2xl bg-white p-10 text-center text-slate-500">Chưa có sản phẩm trong mục này.</p>}
            </div>
            {items.length > 1 && (
              <>
                <button onClick={() => slide(-1)} aria-label="Xem sản phẩm trước" className="absolute -left-3 top-1/3 grid h-11 w-11 place-items-center rounded-full bg-white text-navy-900 shadow-lg ring-1 ring-slate-100 transition hover:bg-navy-900 hover:text-white">
                  <ChevronLeft size={20} />
                </button>
                <button onClick={() => slide(1)} aria-label="Xem sản phẩm tiếp theo" className="absolute -right-3 top-1/3 grid h-11 w-11 place-items-center rounded-full bg-white text-navy-900 shadow-lg ring-1 ring-slate-100 transition hover:bg-navy-900 hover:text-white">
                  <ChevronRight size={20} />
                </button>
              </>
            )}
            <Link href={tab.href} className="mt-4 inline-flex items-center gap-1 font-semibold text-navy-900 lg:hidden">
              Xem tất cả {tab.label.toLowerCase()} <ChevronRight size={18} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

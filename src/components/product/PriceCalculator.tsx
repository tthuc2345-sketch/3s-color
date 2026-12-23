"use client";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, ShoppingBag, ShoppingCart } from "lucide-react";
import type { PricingMode } from "@prisma/client";
import { calculatePrice, LIMITS } from "@/lib/pricing";
import { vnd } from "@/lib/format";
import { cart } from "@/components/cart/cart-store";
import FileUploader, { type Uploaded } from "./FileUploader";

export type CalcProduct = {
  id: string;
  slug: string;
  name: string;
  image?: string;
  pricingMode: PricingMode;
  basePrice: number;
  defaultWidth: number | null;
  defaultHeight: number | null;
  allowUpload: boolean;
  materials: { id: string; name: string; pricePerM2: number; pricePerUnit: number; minPrice: number; description: string | null }[];
};

export default function PriceCalculator({ product, tiers }: { product: CalcProduct; tiers: { minQty: number; discountPercent: number }[] }) {
  const router = useRouter();
  const isArea = product.pricingMode === "AREA";
  const [width, setWidth] = useState(product.defaultWidth ?? 100);
  const [height, setHeight] = useState(product.defaultHeight ?? 100);
  const [qty, setQty] = useState(1);
  const [materialId, setMaterialId] = useState(product.materials[0]?.id ?? "");
  const [upload, setUpload] = useState<Uploaded | null>(null);
  const [note, setNote] = useState("");
  const [added, setAdded] = useState(false);

  const material = product.materials.find((m) => m.id === materialId) ?? null;
  const sizeOk = !isArea || (width >= LIMITS.minSize && width <= LIMITS.maxSize && height >= LIMITS.minSize && height <= LIMITS.maxSize);
  const qtyOk = Number.isInteger(qty) && qty >= LIMITS.minQty && qty <= LIMITS.maxQty;

  const price = useMemo(
    () => calculatePrice({ pricingMode: product.pricingMode, basePrice: product.basePrice, width: isArea ? width : null, height: isArea ? height : null, quantity: qtyOk ? qty : 1, material, tiers }),
    [product, isArea, width, height, qty, qtyOk, material, tiers],
  );

  function add(goCart: boolean) {
    if (!sizeOk || !qtyOk) return;
    cart.add({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      image: product.image,
      materialId: material?.id ?? null,
      materialName: material?.name ?? null,
      width: isArea ? width : null,
      height: isArea ? height : null,
      quantity: qty,
      uploadId: upload?.id ?? null,
      uploadName: upload?.name ?? null,
      note: note.trim() || null,
      unitPrice: price.unitPrice,
    });
    if (goCart) router.push("/gio-hang");
    else {
      setAdded(true);
      setTimeout(() => setAdded(false), 2000);
    }
  }

  return (
    <div className="card space-y-4 p-5">
      {isArea && (
        <div>
          <span className="label">Kích thước (cm)</span>
          <div className="grid grid-cols-2 gap-3">
            <label className="relative">
              <input type="number" min={1} max={5000} value={width} onChange={(e) => setWidth(Number(e.target.value))} className="input pr-16" aria-label="Chiều ngang (cm)" />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400">Ngang</span>
            </label>
            <label className="relative">
              <input type="number" min={1} max={5000} value={height} onChange={(e) => setHeight(Number(e.target.value))} className="input pr-14" aria-label="Chiều cao (cm)" />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400">Cao</span>
            </label>
          </div>
          {!sizeOk && <p className="mt-1 text-xs text-rose-600">Kích thước từ 1 đến 5000 cm.</p>}
          {sizeOk && <p className="mt-1 text-xs text-slate-500">Diện tích: {price.areaM2.toLocaleString("vi-VN", { maximumFractionDigits: 3 })} m² / sản phẩm</p>}
        </div>
      )}

      {product.materials.length > 0 && (
        <div>
          <span className="label">Chất liệu in</span>
          <div className="grid gap-2 sm:grid-cols-2">
            {product.materials.map((m) => (
              <button
                type="button"
                key={m.id}
                onClick={() => setMaterialId(m.id)}
                className={`rounded-xl border px-3 py-2.5 text-left text-sm transition ${m.id === materialId ? "border-navy-900 bg-navy-50 ring-2 ring-navy-100" : "border-slate-200 hover:border-navy-300"}`}
              >
                <span className="block font-semibold text-slate-900">{m.name}</span>
                <span className="block text-xs text-slate-500">
                  {isArea ? `${vnd(m.pricePerM2)}/m²` : m.pricePerUnit > 0 ? `+${vnd(m.pricePerUnit)}/sp` : "Tiêu chuẩn"}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      <div>
        <label className="label" htmlFor="qty">Số lượng</label>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} className="h-11 w-11 rounded-xl border border-slate-300 text-lg hover:bg-slate-50" aria-label="Giảm">−</button>
          <input id="qty" type="number" min={1} value={qty} onChange={(e) => setQty(Math.floor(Number(e.target.value)))} className="input w-28 text-center" />
          <button type="button" onClick={() => setQty((q) => q + 1)} className="h-11 w-11 rounded-xl border border-slate-300 text-lg hover:bg-slate-50" aria-label="Tăng">+</button>
        </div>
        {!qtyOk && <p className="mt-1 text-xs text-rose-600">Số lượng không hợp lệ.</p>}
        {product.pricingMode !== "FIXED" && tiers.length > 0 && (
          <p className="mt-1 text-xs text-slate-500">Chiết khấu: {tiers.map((t) => `≥${t.minQty}: -${t.discountPercent}%`).join(" · ")}</p>
        )}
      </div>

      {product.allowUpload && (
        <div>
          <span className="label">File thiết kế của bạn (không bắt buộc)</span>
          <FileUploader value={upload} onChange={setUpload} />
        </div>
      )}

      <div>
        <label className="label" htmlFor="note">Ghi chú</label>
        <textarea id="note" value={note} onChange={(e) => setNote(e.target.value)} maxLength={500} rows={2} className="input" placeholder="Yêu cầu thêm về màu sắc, gia công…" />
      </div>

      <div className="rounded-2xl bg-navy-900 p-4 text-white">
        <div className="flex justify-between text-sm text-navy-100">
          <span>Đơn giá</span>
          <span>
            {price.discountPercent > 0 && <s className="mr-2 opacity-60">{vnd(price.rawUnitPrice)}</s>}
            {vnd(price.unitPrice)}
          </span>
        </div>
        {price.discountPercent > 0 && (
          <div className="flex justify-between text-sm text-emerald-300"><span>Chiết khấu số lượng</span><span>-{price.discountPercent}%</span></div>
        )}
        <div className="mt-2 flex items-end justify-between border-t border-white/15 pt-2">
          <span className="text-sm">Tạm tính</span>
          <span className="text-2xl font-extrabold text-accent">{vnd(price.lineTotal)}</span>
        </div>
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        <button type="button" onClick={() => add(false)} disabled={!sizeOk || !qtyOk} className="btn-outline">
          {added ? <><Check size={17} /> Đã thêm</> : <><ShoppingCart size={17} /> Thêm vào giỏ</>}
        </button>
        <button type="button" onClick={() => add(true)} disabled={!sizeOk || !qtyOk} className="btn-primary"><ShoppingBag size={17} /> Đặt hàng ngay</button>
      </div>
    </div>
  );
}

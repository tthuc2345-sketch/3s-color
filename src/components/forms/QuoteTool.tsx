"use client";
import { useState } from "react";
import PriceCalculator, { type CalcProduct } from "@/components/product/PriceCalculator";

export default function QuoteTool({ products, tiers }: { products: CalcProduct[]; tiers: { minQty: number; discountPercent: number }[] }) {
  const [id, setId] = useState(products[0]?.id ?? "");
  const p = products.find((x) => x.id === id);
  return (
    <div className="space-y-4">
      <div>
        <label className="label" htmlFor="quote-product">Sản phẩm cần in</label>
        <select id="quote-product" value={id} onChange={(e) => setId(e.target.value)} className="input">
          {products.map((x) => (
            <option key={x.id} value={x.id}>{x.name}</option>
          ))}
        </select>
      </div>
      {p && <PriceCalculator key={p.id} product={p} tiers={tiers} />}
    </div>
  );
}

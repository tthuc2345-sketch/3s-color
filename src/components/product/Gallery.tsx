"use client";
import { useState } from "react";
import { X, ZoomIn } from "lucide-react";
import Img from "@/components/Img";

export default function Gallery({ images, name }: { images: { url: string; alt: string | null }[]; name: string }) {
  const [i, setI] = useState(0);
  const [zoom, setZoom] = useState(false);
  const cur = images[i];
  if (!cur) return <div className="aspect-square rounded-2xl bg-navy-50" />;
  return (
    <div>
      <button type="button" onClick={() => setZoom(true)} className="group relative block aspect-square w-full overflow-hidden rounded-2xl bg-navy-50" aria-label="Xem ảnh lớn">
        <Img src={cur.url} alt={cur.alt || name} fill priority sizes="(max-width:1024px) 100vw, 50vw" className="object-cover transition duration-500 group-hover:scale-105" />
        <span className="absolute bottom-3 right-3 grid h-10 w-10 place-items-center rounded-full bg-white/90 text-navy-900 shadow"><ZoomIn size={18} /></span>
      </button>
      {images.length > 1 && (
        <div className="mt-3 flex gap-3">
          {images.map((im, idx) => (
            <button key={im.url} type="button" onClick={() => setI(idx)} className={`relative h-20 w-20 overflow-hidden rounded-xl border-2 transition ${idx === i ? "border-navy-900" : "border-transparent opacity-70 hover:opacity-100"}`} aria-label={`Ảnh ${idx + 1}`}>
              <Img src={im.url} alt={im.alt || name} fill sizes="80px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
      {zoom && (
        <div className="fixed inset-0 z-[60] grid place-items-center bg-navy-950/90 p-4" onClick={() => setZoom(false)} role="dialog" aria-label="Xem trước thiết kế">
          <button className="absolute right-4 top-4 grid h-11 w-11 place-items-center rounded-full bg-white/15 text-white" aria-label="Đóng"><X /></button>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={cur.url} alt={cur.alt || name} className="max-h-[90vh] max-w-full rounded-xl shadow-2xl" />
        </div>
      )}
    </div>
  );
}

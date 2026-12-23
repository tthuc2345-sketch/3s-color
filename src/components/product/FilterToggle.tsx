"use client";
import { useState } from "react";
import { SlidersHorizontal } from "lucide-react";

/** Trên điện thoại: bộ lọc thu gọn sau một nút bấm. Trên máy tính: luôn hiển thị. */
export default function FilterToggle({ children, active }: { children: React.ReactNode; active: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen((v) => !v)} className="btn-outline mb-3 w-full lg:hidden" aria-expanded={open}>
        <SlidersHorizontal size={16} /> {open ? "Ẩn bộ lọc" : `Bộ lọc & sắp xếp${active ? " (đang lọc)" : ""}`}
      </button>
      <div className={`${open ? "block" : "hidden"} lg:block`}>{children}</div>
    </>
  );
}

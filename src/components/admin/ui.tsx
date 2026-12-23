"use client";
import { useFormStatus } from "react-dom";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, AlertTriangle } from "lucide-react";

export function SubmitButton({ children, className = "btn-primary", confirm }: { children: React.ReactNode; className?: string; confirm?: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className={className}
      onClick={(e) => {
        if (confirm && !window.confirm(confirm)) e.preventDefault();
      }}
    >
      {pending ? "Đang xử lý…" : children}
    </button>
  );
}

export function Flash() {
  const sp = useSearchParams();
  const msg = sp.get("msg");
  const err = sp.get("err");
  if (!msg && !err) return null;
  return (
    <div className={`mb-4 flex items-center gap-2 rounded-xl px-4 py-3 text-sm ${err ? "bg-rose-50 text-rose-800" : "bg-emerald-50 text-emerald-800"}`}>
      {err ? <AlertTriangle size={17} /> : <CheckCircle2 size={17} />} {err || msg}
    </div>
  );
}

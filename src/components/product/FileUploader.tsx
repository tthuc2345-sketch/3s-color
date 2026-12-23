"use client";
import { useRef, useState } from "react";
import { CheckCircle2, Loader2, UploadCloud, X } from "lucide-react";

export type Uploaded = { id: string; name: string };

const ACCEPT = ".pdf,.ai,.psd,.cdr,.eps,.svg,.png,.jpg,.jpeg,.tif,.tiff,.zip,.rar";

export default function FileUploader({ value, onChange }: { value: Uploaded | null; onChange: (f: Uploaded | null) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [drag, setDrag] = useState(false);

  async function upload(file: File) {
    setErr("");
    if (file.size > 50 * 1024 * 1024) return setErr("File tối đa 50MB.");
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Tải file thất bại");
      onChange({ id: data.id, name: data.name });
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  if (value)
    return (
      <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm">
        <CheckCircle2 size={18} className="text-emerald-600" />
        <span className="flex-1 truncate font-medium text-emerald-900">{value.name}</span>
        <button type="button" onClick={() => onChange(null)} className="rounded p-1 hover:bg-emerald-100" aria-label="Bỏ file"><X size={16} /></button>
      </div>
    );

  return (
    <div>
      <button
        type="button"
        onClick={() => input.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          const f = e.dataTransfer.files?.[0];
          if (f) upload(f);
        }}
        className={`flex w-full flex-col items-center gap-1 rounded-xl border-2 border-dashed px-4 py-5 text-sm transition ${drag ? "border-navy-500 bg-navy-50" : "border-slate-300 hover:border-navy-400 hover:bg-slate-50"}`}
      >
        {busy ? <Loader2 className="animate-spin text-navy-700" /> : <UploadCloud className="text-navy-700" />}
        <span className="font-semibold text-navy-900">{busy ? "Đang tải lên…" : "Kéo thả hoặc bấm để tải file thiết kế"}</span>
        <span className="text-xs text-slate-500">PDF, AI, PSD, CDR, EPS, SVG, PNG, JPG, ZIP – tối đa 50MB</span>
      </button>
      <input ref={input} type="file" accept={ACCEPT} className="hidden" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
      {err && <p className="mt-2 text-sm text-rose-600">{err}</p>}
    </div>
  );
}

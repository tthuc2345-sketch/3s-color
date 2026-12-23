import Link from "next/link";
import { Download } from "lucide-react";
import type { RequestStatus } from "@prisma/client";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { dateVN, REQUEST_STATUS } from "@/lib/format";
import { SubmitButton } from "@/components/admin/ui";
import { deleteContact, toggleContactRead, updateRequest } from "../actions";

export const metadata = { title: "Yêu cầu & liên hệ" };

export default async function Requests({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  await requirePermission("requests");
  const { tab } = await searchParams;
  const isContact = tab === "lien-he";
  const [requests, contacts, unread] = await Promise.all([
    isContact ? [] : prisma.designRequest.findMany({ orderBy: { createdAt: "desc" }, include: { file: true }, take: 200 }),
    isContact ? prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" }, take: 200 }) : [],
    prisma.contactMessage.count({ where: { isRead: false } }),
  ]);
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-extrabold text-navy-900">Yêu cầu thiết kế & liên hệ</h1>
      <div className="flex gap-2">
        <Link href="/admin/yeu-cau" className={`btn ${!isContact ? "bg-navy-900 text-white" : "bg-white"}`}>Yêu cầu thiết kế</Link>
        <Link href="/admin/yeu-cau?tab=lien-he" className={`btn ${isContact ? "bg-navy-900 text-white" : "bg-white"}`}>Tin nhắn liên hệ {unread > 0 && <span className="badge bg-rose-500 text-white">{unread}</span>}</Link>
      </div>

      {!isContact &&
        requests.map((r) => (
          <div key={r.id} className="card grid gap-4 p-5 lg:grid-cols-[1fr_320px]">
            <div className="space-y-1 text-sm">
              <div className="flex flex-wrap items-center gap-2">
                <b className="text-base text-navy-900">{r.service}</b>
                <span className="badge bg-navy-50 text-navy-700">{REQUEST_STATUS[r.status]}</span>
                <span className="text-xs text-slate-400">{dateVN(r.createdAt)}</span>
              </div>
              <p>{r.name} · <a href={`tel:${r.phone}`} className="text-navy-700">{r.phone}</a>{r.email ? ` · ${r.email}` : ""}</p>
              <p className="whitespace-pre-line text-slate-700">{r.description}</p>
              <p className="text-slate-500">{r.budget && `Ngân sách: ${r.budget}`} {r.deadline && ` · Thời hạn: ${r.deadline}`}</p>
              {r.file && <a href={`/api/files/${r.file.id}`} className="inline-flex items-center gap-1 text-navy-700 hover:underline"><Download size={14} /> {r.file.originalName}</a>}
            </div>
            <form action={updateRequest} className="space-y-2">
              <input type="hidden" name="id" value={r.id} />
              <select name="status" defaultValue={r.status} className="input">
                {(Object.keys(REQUEST_STATUS) as RequestStatus[]).map((s) => <option key={s} value={s}>{REQUEST_STATUS[s]}</option>)}
              </select>
              <textarea name="adminNote" defaultValue={r.adminNote ?? ""} rows={2} placeholder="Ghi chú nội bộ, báo giá…" className="input" />
              <SubmitButton className="btn-primary w-full">Lưu</SubmitButton>
            </form>
          </div>
        ))}
      {!isContact && !requests.length && <p className="card p-8 text-center text-slate-500">Chưa có yêu cầu.</p>}

      {isContact &&
        contacts.map((m) => (
          <div key={m.id} className={`card flex flex-wrap items-start gap-4 p-5 ${m.isRead ? "opacity-70" : "border-navy-300"}`}>
            <div className="min-w-0 flex-1 text-sm">
              <p><b>{m.name}</b> · <a href={`tel:${m.phone}`} className="text-navy-700">{m.phone}</a>{m.email ? ` · ${m.email}` : ""} <span className="text-xs text-slate-400">{dateVN(m.createdAt)}</span></p>
              <p className="mt-1 whitespace-pre-line text-slate-700">{m.message}</p>
            </div>
            <form action={toggleContactRead}><input type="hidden" name="id" value={m.id} /><SubmitButton className="btn-ghost px-3 py-1.5 text-xs">{m.isRead ? "Đánh dấu chưa đọc" : "Đã đọc"}</SubmitButton></form>
            <form action={deleteContact}><input type="hidden" name="id" value={m.id} /><SubmitButton className="btn px-3 py-1.5 text-xs text-rose-600 hover:bg-rose-50" confirm="Xóa tin nhắn này?">Xóa</SubmitButton></form>
          </div>
        ))}
      {isContact && !contacts.length && <p className="card p-8 text-center text-slate-500">Chưa có tin nhắn.</p>}
    </div>
  );
}

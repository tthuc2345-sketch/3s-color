import { MessageCircle, MessagesSquare, Phone } from "lucide-react";
import type { SiteSettings } from "@/lib/settings";
import ChatAssistant, { ChatOpenButton } from "./ChatAssistant";
import { zaloHref } from "@/lib/zalo";

export default function FloatingContact({ s }: { s: SiteSettings }) {
  const tel = `tel:${s.hotline.replace(/\s/g, "")}`;
  const zalo = zaloHref(s.zalo);
  return (
    <>
      <ChatAssistant siteName={s.siteName} logoUrl={s.logoUrl} hotline={s.hotline} zalo={s.zalo} workingHours={s.workingHours} />
      {/* Desktop: cụm nút nổi */}
      <div className="fixed bottom-6 right-5 z-40 hidden flex-col gap-3 md:flex">
        <a href={zalo} target="_blank" rel="noopener noreferrer" aria-label="Chat Zalo" className="group relative grid h-13 w-13 place-items-center rounded-full bg-[#0068FF] text-xs font-extrabold text-white shadow-lg transition hover:scale-110">
          Zalo
          <span className="pointer-events-none absolute right-16 whitespace-nowrap rounded-lg bg-navy-900 px-3 py-1.5 text-xs opacity-0 transition group-hover:opacity-100">Chat Zalo</span>
        </a>
        <a href={s.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook Messenger" className="group relative grid h-13 w-13 place-items-center rounded-full bg-gradient-to-br from-[#00B2FF] to-[#A033FF] text-white shadow-lg transition hover:scale-110">
          <MessageCircle size={24} />
          <span className="pointer-events-none absolute right-16 whitespace-nowrap rounded-lg bg-navy-900 px-3 py-1.5 text-xs opacity-0 transition group-hover:opacity-100">Facebook</span>
        </a>
        <a href={tel} aria-label="Gọi hotline" className="group relative grid h-13 w-13 place-items-center rounded-full bg-rose-500 text-white shadow-lg transition hover:scale-110">
          <span className="absolute inset-0 animate-ping rounded-full bg-rose-500 opacity-30" />
          <Phone size={22} className="relative" />
          <span className="pointer-events-none absolute right-16 whitespace-nowrap rounded-lg bg-navy-900 px-3 py-1.5 text-xs opacity-0 transition group-hover:opacity-100">{s.hotline}</span>
        </a>
      </div>
      {/* Mobile: thanh liên hệ cố định dưới đáy */}
      <div className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t border-slate-200 bg-white text-xs font-semibold text-navy-900 shadow-[0_-4px_20px_rgba(0,0,0,.06)] md:hidden">
        <a href={tel} className="flex flex-col items-center gap-1 py-2.5"><Phone size={19} className="text-rose-500" /> Hotline</a>
        <ChatOpenButton className="flex flex-col items-center gap-1 py-2.5"><MessagesSquare size={19} className="text-navy-700" /> Nhắn tin</ChatOpenButton>
        <a href={zalo} target="_blank" rel="noopener noreferrer" className="flex flex-col items-center gap-1 py-2.5"><span className="grid h-5 place-items-center rounded bg-[#0068FF] px-1 text-[9px] text-white">Zalo</span> Chat Zalo</a>
        <a href={s.facebook} target="_blank" rel="noopener noreferrer" className="flex flex-col items-center gap-1 py-2.5"><MessageCircle size={19} className="text-[#0084FF]" /> Facebook</a>
      </div>
    </>
  );
}

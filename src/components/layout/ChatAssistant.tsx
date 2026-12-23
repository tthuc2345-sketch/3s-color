"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { MessagesSquare, Phone, RotateCcw, SendHorizontal, X } from "lucide-react";
import { zaloHref } from "@/lib/zalo";

/** Sự kiện để các nút khác (vd. thanh liên hệ trên mobile) mở khung chat */
const OPEN_EVENT = "3s:open-chat";
const STORE_KEY = "3s-chat-v1";
const BUBBLE_KEY = "3s-chat-bubble-closed";

type Msg = { from: "bot" | "me"; text: string };
type Step = "topic" | "detail" | "name" | "phone" | "sending" | "done";
type State = { msgs: Msg[]; step: Step; topic: string; detail: string; name: string };

const TOPICS = ["Thiết kế đồ họa", "In hộp giấy, bao bì", "In tem nhãn, decal", "In ấn khác"];
const GREETING = "Dạ em chào anh/chị! Anh/chị cần thiết kế, in hộp giấy, tem nhãn/decal hay sản phẩm khác ạ?";
const PHONE_RE = /^[0-9+ ]{9,15}$/;

const initial = (): State => ({ msgs: [{ from: "bot", text: GREETING }], step: "topic", topic: "", detail: "", name: "" });

type Props = { siteName: string; logoUrl: string; hotline: string; zalo: string; workingHours: string };

export default function ChatAssistant({ siteName, logoUrl, hotline, zalo, workingHours }: Props) {
  const [open, setOpen] = useState(false);
  const [bubble, setBubble] = useState(false);
  const [st, setSt] = useState<State>(initial);
  const [text, setText] = useState("");
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const pathname = usePathname();
  const tel = `tel:${hotline.replace(/\s/g, "")}`;

  // Khôi phục hội thoại khi chuyển trang
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(STORE_KEY);
      if (saved) {
        const s = JSON.parse(saved) as State;
        setSt(s.step === "sending" ? { ...s, step: "phone" } : s);
      }
    } catch {}
  }, []);
  useEffect(() => {
    try { sessionStorage.setItem(STORE_KEY, JSON.stringify(st)); } catch {}
  }, [st]);

  // Bong bóng lời chào hiện sau vài giây (nếu khách chưa tắt)
  useEffect(() => {
    if (sessionStorage.getItem(BUBBLE_KEY)) return;
    const t = setTimeout(() => setBubble(true), 4000);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const h = () => openChat();
    window.addEventListener(OPEN_EVENT, h);
    return () => window.removeEventListener(OPEN_EVENT, h);
  });

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
    if (open) inputRef.current?.focus();
  }, [st.msgs.length, open]);

  function openChat() {
    setOpen(true);
    closeBubble();
  }
  function closeBubble() {
    setBubble(false);
    try { sessionStorage.setItem(BUBBLE_KEY, "1"); } catch {}
  }

  const say = (s: State, ...m: Msg[]): State => ({ ...s, msgs: [...s.msgs, ...m] });

  async function submit(s: State, phone: string) {
    setSt({ ...s, step: "sending" });
    const description = [
      "Tin nhắn từ khung chat tư vấn trên website.",
      `Nhu cầu: ${s.topic}`,
      `Chi tiết: ${s.detail}`,
      `Trang đang xem: ${pathname}`,
    ].join("\n");
    try {
      const res = await fetch("/api/design-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: s.name, phone, service: s.topic, description }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || "Gửi chưa thành công");
      setSt(
        say(
          { ...s, step: "done" },
          { from: "bot", text: `Cảm ơn ${s.name}! ${siteName} đã nhận yêu cầu. Tư vấn viên sẽ gọi lại số ${phone} để báo giá trong giờ làm việc (${workingHours}).` },
          { from: "bot", text: "Nếu cần gấp, anh/chị bấm gọi hotline hoặc chat Zalo bên dưới nhé." },
        ),
      );
    } catch (e) {
      setSt(say({ ...s, step: "phone" }, { from: "bot", text: `Xin lỗi, ${e instanceof Error ? e.message : "có lỗi xảy ra"}. Anh/chị nhập lại số điện thoại giúp em, hoặc gọi hotline ${hotline} ạ.` }));
    }
  }

  function answer(raw: string) {
    const v = raw.trim().replace(/\s+/g, " ");
    if (!v || st.step === "sending" || st.step === "done") return;
    setText("");
    let s = say(st, { from: "me", text: v });
    switch (st.step) {
      case "topic":
        s = say({ ...s, topic: v.slice(0, 100), step: "detail" }, { from: "bot", text: "Dạ vâng. Anh/chị mô tả giúp em kích thước, số lượng, chất liệu hoặc thời gian cần hàng nhé." });
        break;
      case "detail":
        s = say({ ...s, detail: v.slice(0, 2000), step: "name" }, { from: "bot", text: "Em cảm ơn ạ. Cho em xin tên anh/chị để tiện xưng hô?" });
        break;
      case "name":
        if (v.length < 2) {
          s = say(s, { from: "bot", text: "Anh/chị nhập giúp em tên (ít nhất 2 ký tự) nhé." });
          break;
        }
        s = say({ ...s, name: v.slice(0, 100), step: "phone" }, { from: "bot", text: `Dạ, anh/chị ${v} cho em xin số điện thoại hoặc Zalo để tư vấn viên gửi báo giá ạ.` });
        break;
      case "phone":
        if (!PHONE_RE.test(v)) {
          s = say(s, { from: "bot", text: "Số điện thoại chưa đúng, anh/chị kiểm tra lại giúp em (9–15 chữ số) nhé." });
          break;
        }
        void submit(s, v);
        return;
    }
    setSt(s);
  }

  function restart() {
    setSt(initial());
    setText("");
  }

  const placeholder: Record<Step, string> = {
    topic: "Nhập nhu cầu hoặc chọn bên trên…",
    detail: "VD: 500 hộp 20x15cm, cần trong tuần…",
    name: "Tên của anh/chị",
    phone: "Số điện thoại / Zalo",
    sending: "Đang gửi…",
    done: "Đã gửi yêu cầu",
  };

  const Avatar = ({ size = 40 }: { size?: number }) => (
    <span className="relative shrink-0">
      <span className="grid place-items-center overflow-hidden rounded-full bg-white ring-1 ring-slate-200" style={{ width: size, height: size }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={logoUrl} alt="" className="h-full w-full object-contain p-0.5" />
      </span>
      <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-white" />
    </span>
  );

  return (
    <>
      {/* Nút mở chat trên desktop – nằm trên cụm nút liên hệ */}
      {!open && (
        <button
          type="button"
          onClick={openChat}
          aria-label="Nhắn tin tư vấn"
          className="group fixed bottom-[216px] right-5 z-40 hidden h-13 w-13 place-items-center rounded-full bg-navy-900 text-white shadow-lg transition hover:scale-110 md:grid"
        >
          <MessagesSquare size={22} />
          <span className="pointer-events-none absolute right-16 whitespace-nowrap rounded-lg bg-navy-900 px-3 py-1.5 text-xs opacity-0 transition group-hover:opacity-100">Nhắn tin tư vấn</span>
        </button>
      )}

      {/* Bong bóng lời chào */}
      {bubble && !open && (
        <div className="animate-fade-up fixed bottom-[72px] left-3 right-3 z-40 sm:left-auto sm:w-80 md:bottom-[200px] md:right-24">
          <div className="relative rounded-2xl border border-slate-200 bg-white shadow-2xl">
            <button type="button" onClick={closeBubble} aria-label="Đóng lời chào" className="absolute -right-2 -top-2 grid h-6 w-6 place-items-center rounded-full bg-slate-700 text-white shadow hover:bg-slate-900">
              <X size={13} />
            </button>
            <button type="button" onClick={openChat} className="block w-full text-left">
              <span className="flex items-center gap-2.5 border-b border-slate-100 px-3 py-2.5">
                <Avatar size={32} />
                <b className="text-sm text-navy-900">Tư vấn {siteName}</b>
              </span>
              <span className="block px-3 py-2.5 text-sm leading-relaxed text-slate-700">{GREETING}</span>
            </button>
          </div>
        </div>
      )}

      {/* Khung chat */}
      {open && (
        <section
          aria-label="Khung chat tư vấn"
          className="animate-fade-up fixed inset-x-2 bottom-[64px] z-50 flex h-[min(560px,calc(100dvh-90px))] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl md:inset-x-auto md:bottom-6 md:right-24 md:w-[370px]"
        >
          <header className="flex items-center gap-3 bg-navy-900 px-4 py-3 text-white">
            <Avatar />
            <div className="min-w-0 flex-1 leading-tight">
              <b className="block truncate">Tư vấn {siteName}</b>
              <span className="text-xs text-navy-200">Phản hồi trong giờ làm việc</span>
            </div>
            <button type="button" onClick={restart} aria-label="Bắt đầu cuộc trò chuyện mới" title="Bắt đầu lại" className="grid h-8 w-8 place-items-center rounded-full hover:bg-white/10">
              <RotateCcw size={16} />
            </button>
            <button type="button" onClick={() => setOpen(false)} aria-label="Đóng khung chat" className="grid h-8 w-8 place-items-center rounded-full hover:bg-white/10">
              <X size={18} />
            </button>
          </header>

          <div ref={listRef} className="flex-1 space-y-2.5 overflow-y-auto bg-slate-50 px-3 py-4" aria-live="polite">
            {st.msgs.map((m, i) => (
              <div key={i} className={`flex ${m.from === "me" ? "justify-end" : "justify-start"}`}>
                <p
                  className={`max-w-[82%] whitespace-pre-line rounded-2xl px-3.5 py-2 text-sm leading-relaxed ${
                    m.from === "me" ? "rounded-br-sm bg-navy-900 text-white" : "rounded-bl-sm border border-slate-200 bg-white text-slate-800"
                  }`}
                >
                  {m.text}
                </p>
              </div>
            ))}
            {st.step === "sending" && <p className="text-xs text-slate-400">Đang gửi yêu cầu…</p>}
            {st.step === "topic" && (
              <div className="flex flex-wrap gap-2 pt-1">
                {TOPICS.map((t) => (
                  <button key={t} type="button" onClick={() => answer(t)} className="rounded-full border border-navy-200 bg-white px-3 py-1.5 text-xs font-semibold text-navy-800 transition hover:bg-navy-50">
                    {t}
                  </button>
                ))}
              </div>
            )}
            {st.step === "done" && (
              <div className="flex flex-wrap gap-2 pt-1">
                <a href={tel} className="inline-flex items-center gap-1.5 rounded-full bg-rose-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-600">
                  <Phone size={13} /> Gọi {hotline}
                </a>
                <a href={zaloHref(zalo)} target="_blank" rel="noopener noreferrer" className="rounded-full bg-[#0068FF] px-3 py-1.5 text-xs font-semibold text-white hover:opacity-90">
                  Chat Zalo
                </a>
                <button type="button" onClick={restart} className="rounded-full border border-navy-200 bg-white px-3 py-1.5 text-xs font-semibold text-navy-800 hover:bg-navy-50">
                  Gửi yêu cầu khác
                </button>
              </div>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              answer(text);
            }}
            className="flex items-center gap-2 border-t border-slate-200 bg-white p-2.5"
          >
            <input
              ref={inputRef}
              value={text}
              onChange={(e) => setText(e.target.value)}
              disabled={st.step === "sending" || st.step === "done"}
              inputMode={st.step === "phone" ? "tel" : "text"}
              maxLength={st.step === "detail" ? 2000 : 100}
              placeholder={placeholder[st.step]}
              aria-label="Nội dung tin nhắn"
              className="min-w-0 flex-1 rounded-full border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-navy-400 focus:bg-white disabled:opacity-60"
            />
            <button type="submit" disabled={!text.trim() || st.step === "sending" || st.step === "done"} aria-label="Gửi tin nhắn" className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-navy-900 text-white transition hover:bg-navy-700 disabled:opacity-40">
              <SendHorizontal size={17} />
            </button>
          </form>
        </section>
      )}
    </>
  );
}

/** Nút mở chat dùng ở thanh liên hệ trên mobile */
export function ChatOpenButton({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <button type="button" onClick={() => window.dispatchEvent(new Event(OPEN_EVENT))} className={className}>
      {children}
    </button>
  );
}

"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";

type ChatMessage = { id: string; role: "USER" | "ASSISTANT"; content: string; createdAt: string };
const suggestions = [
  "Giúp tôi lên kế hoạch luyện Speaking trong tuần này",
  "Giải thích sự khác biệt giữa present perfect và past simple",
  "Hãy đóng vai người phỏng vấn bằng tiếng Anh",
  "Tôi nên học gì tiếp theo theo lộ trình của mình?",
];

export function MenteeAiChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [clearing, setClearing] = useState(false);
  const [error, setError] = useState("");
  const transcript = useRef<HTMLDivElement>(null);
  const keepAtBottom = useRef(true);
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/mentee/ai-chat", { cache: "no-store", signal: controller.signal })
      .then(async res => {
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || "Không tải được hội thoại.");
        if (!controller.signal.aborted) setMessages(Array.isArray(json.messages) ? json.messages : []);
      })
      .catch(err => { if (!controller.signal.aborted) setError(err instanceof Error ? err.message : "Không tải được hội thoại."); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, []);
  useEffect(() => {
    const container = transcript.current;
    if (container && keepAtBottom.current) container.scrollTop = container.scrollHeight;
  }, [messages, sending]);

  async function send(text: string) {
    const prompt = text.trim();
    if (!prompt || sending || clearing || loading) return;
    keepAtBottom.current = true;
    setError(""); setSending(true);
    try {
      const res = await fetch("/api/mentee/ai-chat", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: prompt }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Không thể gửi câu hỏi.");
      if (!Array.isArray(json.messages)) throw new Error("Phản hồi chưa hợp lệ.");
      setMessages(prev => [...prev, ...json.messages]);
      setInput(draft => draft === text ? "" : draft);
    } catch (err) { setError(err instanceof Error ? err.message : "Có lỗi xảy ra."); }
    finally { setSending(false); }
  }
  async function clearConversation() {
    if (clearing || sending || !messages.length) return;
    if (!window.confirm("Xóa toàn bộ lịch sử AI Chat? Hành động này không thể hoàn tác.")) return;
    setClearing(true); setError("");
    try {
      const res = await fetch("/api/mentee/ai-chat", { method: "DELETE" });
      if (!res.ok) { const json = await res.json(); throw new Error(json.error || "Không thể xóa lịch sử."); }
      setMessages([]);
    } catch (err) { setError(err instanceof Error ? err.message : "Có lỗi xảy ra."); }
    finally { setClearing(false); }
  }
  function submit(event: FormEvent<HTMLFormElement>) { event.preventDefault(); void send(input); }

  return <div className="mx-auto max-w-[1060px] space-y-5 pb-8">
    <header className="rounded-[24px] border border-[#DDD1FC] bg-gradient-to-r from-[#F0EAFF] via-[#F8F5FF] to-white px-6 py-6 shadow-[0_14px_36px_rgba(115,86,216,.09)] sm:px-8">
      <div className="flex items-center gap-3">
        <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-[#7356D8] text-2xl text-white shadow-[0_8px_20px_rgba(115,86,216,.25)]" aria-hidden>✦</span>
        <div><p className="text-[12px] font-extrabold uppercase tracking-widest text-[#684BBA]">MENTORMATCH · TRỢ LÝ HỌC TẬP</p>
          <h1 className="mt-1 text-[27px] font-extrabold tracking-tight text-[#241C35] sm:text-[32px]">AI Chat – Học tiếng Anh cùng trợ lý</h1></div>
      </div>
      <p className="mt-3 max-w-3xl text-[15px] leading-7 text-[#554C68]">Hỏi về ngữ pháp, luyện hội thoại, xây dựng thói quen học hoặc khám phá những bước tiếp theo trong lộ trình của bạn.</p>
    </header>

    <section className="overflow-hidden rounded-[24px] border border-[#DDD4EA] bg-white shadow-[0_16px_35px_rgba(64,42,98,.09)]" aria-label="Hội thoại AI">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E8DFF5] bg-[#FCFAFF] px-5 py-3 sm:px-7">
        <div className="flex items-center gap-2"><span className="size-2 rounded-full bg-emerald-500" aria-hidden/><span className="text-[14px] font-bold text-[#342745]">Trợ lý học tập</span><span className="text-[12px] text-[#655C72]">· Groq AI</span></div>
        <button type="button" onClick={clearConversation} disabled={!messages.length || clearing || sending} className="rounded-xl border border-[#E4DCEC] bg-white px-3 py-2 text-[13px] font-semibold text-[#635278] transition hover:bg-[#F4EFFF] disabled:cursor-not-allowed disabled:opacity-40">{clearing ? "Đang xóa..." : "Xóa lịch sử"}</button>
      </div>
      <div ref={transcript} onScroll={event => {
        const { scrollTop, scrollHeight, clientHeight } = event.currentTarget;
        keepAtBottom.current = scrollHeight - scrollTop - clientHeight < 48;
      }} className="h-[min(57vh,570px)] min-h-[350px] space-y-5 overflow-y-auto bg-gradient-to-b from-[#FFFFFF] to-[#FBFAFF] px-4 py-6 sm:px-7" aria-live="polite" aria-relevant="additions">
        {loading ? <p className="text-center text-[15px] text-[#665C76]">Đang tải hội thoại...</p> : messages.length === 0 ?
          <div className="mx-auto flex h-full max-w-xl flex-col items-center justify-center gap-4 text-center">
            <span className="grid size-16 place-items-center rounded-[22px] border border-[#DFD1FA] bg-[#F0EAFF] text-3xl text-[#7450CE]">✦</span>
            <h2 className="text-xl font-extrabold text-[#292039]">Bạn muốn học gì hôm nay?</h2>
            <p className="text-[15px] leading-7 text-[#615771]">Chọn một chủ đề bên dưới hoặc nhập câu hỏi. Trợ lý có thể tham khảo hồ sơ và lộ trình học đã lưu của bạn.</p>
            <div className="grid w-full gap-2 sm:grid-cols-2">{suggestions.map(s => <button type="button" key={s} onClick={() => void send(s)} disabled={sending || clearing} className="rounded-xl border border-[#E0D5F2] bg-white px-4 py-3 text-left text-[13px] font-semibold leading-6 text-[#554575] shadow-[0_5px_14px_rgba(72,53,112,.05)] transition hover:border-[#BCA7ED] hover:bg-[#F7F3FF]">{s}</button>)}</div>
          </div> : messages.map(msg => <div key={msg.id} className={`flex ${msg.role === "USER" ? "justify-end" : "justify-start"}`}>
            <div className={`max-w-[91%] whitespace-pre-wrap break-words rounded-2xl px-4 py-3 text-[15px] leading-7 shadow-sm sm:max-w-[78%] ${msg.role === "USER" ? "rounded-br-md bg-[#7356D8] text-white" : "rounded-bl-md border border-[#E5DCF1] bg-white text-[#30273F]"}`}>{msg.content}</div>
          </div>)}
        {sending && <div className="flex justify-start"><div className="rounded-2xl border border-[#E5DCF1] bg-white px-4 py-3 text-[14px] text-[#665A7A]">✦ Trợ lý đang suy nghĩ...</div></div>}
      </div>
      <div className="border-t border-[#EBE4F3] bg-white px-4 py-4 sm:px-7">
        {error && <p role="alert" className="mb-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[14px] text-red-700">{error}</p>}
        <form onSubmit={submit} className="flex items-end gap-3">
          <label htmlFor="ai-chat-input" className="sr-only">Nhập câu hỏi cho trợ lý AI</label>
          <textarea id="ai-chat-input" value={input} onChange={e => setInput(e.target.value)} maxLength={1500} rows={2} onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); void send(input); } }} placeholder="Nhập câu hỏi hoặc chủ đề muốn luyện tập..." className="min-h-12 min-w-0 flex-1 resize-none rounded-2xl border border-[#D7C9EA] bg-[#FCFBFE] px-4 py-3 text-[15px] leading-6 text-[#30263F] outline-none transition placeholder:text-[#857990] focus:border-[#9672E6] focus:ring-4 focus:ring-[#EEE7FF]"/>
          <button type="submit" disabled={!input.trim() || loading || sending || clearing} className="min-h-12 shrink-0 rounded-2xl border border-[#6C4FCB] bg-gradient-to-b from-[#855AE8] to-[#6948CC] px-5 text-[15px] font-extrabold text-white shadow-[0_9px_18px_rgba(115,86,216,.22)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50">Gửi ↗</button>
        </form>
        <p className="mt-2 text-center text-[12px] text-[#716782]">Enter để gửi · Shift + Enter để xuống dòng · AI có thể đưa ra nhận xét chưa chính xác.</p>
      </div>
    </section>
  </div>;
}

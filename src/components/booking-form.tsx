"use client";

import { useEffect, useState } from "react";

type Slot = { startAt: string; endAt: string };
type AvailableDates = { dates?: string[]; error?: string };
type SlotsResponse = { slots?: Slot[]; error?: string };
type Selected = Slot & { duration: number; date: string };

function clock(iso: string) {
  return new Date(iso).toLocaleTimeString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", hour: "2-digit", minute: "2-digit", hour12: false });
}
function todayVN() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
}
function moveMonth(month: string, delta: number) {
  const [y, m] = month.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1 + delta, 1)).toISOString().slice(0, 7);
}
function monthLabel(month: string) {
  const [y, m] = month.split("-").map(Number);
  return new Intl.DateTimeFormat("vi-VN", { year: "numeric", month: "long", timeZone: "UTC" }).format(new Date(Date.UTC(y, m - 1, 15)));
}
function calendarDays(month: string): (string | null)[] {
  const [y, m] = month.split("-").map(Number);
  const offset = new Date(Date.UTC(y, m - 1, 1)).getUTCDay();
  const count = new Date(Date.UTC(y, m, 0)).getUTCDate();
  return [...Array.from({ length: offset }, () => null), ...Array.from({ length: count }, (_, i) => `${month}-${String(i + 1).padStart(2, "0")}`)];
}
function labelDate(date: string) {
  return new Date(`${date}T12:00:00Z`).toLocaleDateString("vi-VN", { weekday: "short", day: "2-digit", month: "2-digit", timeZone: "Asia/Ho_Chi_Minh" });
}
function overlaps(a: Slot, b: Slot) {
  return new Date(a.startAt).getTime() < new Date(b.endAt).getTime() && new Date(a.endAt).getTime() > new Date(b.startAt).getTime();
}

export function BookingForm({ mentorId }: { mentorId: string }) {
  const [duration, setDuration] = useState(60);
  const [availableDates, setAvailableDates] = useState<string[]>([]);
  const [visibleMonth, setVisibleMonth] = useState(() => todayVN().slice(0, 7));
  const [activeDate, setActiveDate] = useState("");
  const [slots, setSlots] = useState<Slot[]>([]);
  const [selected, setSelected] = useState<Selected[]>([]);
  const [loadingDates, setLoadingDates] = useState(true);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [connection, setConnection] = useState<"loading" | "none" | "pending" | "accepted">("loading");
  const [result, setResult] = useState<{bookingIds:string[]} | null>(null);
  const [intentStatus, setIntentStatus] = useState<"PENDING" | "CONFIRMED" | "NEEDS_RESELECTION" | "CANCELLED" | "READY_FOR_PAYMENT" | null>(null);

  useEffect(() => {
    const ctrl = new AbortController();
    async function checkConnection() {
      setConnection("loading");
      try {
        const res = await fetch("/api/connections", { cache: "no-store", signal: ctrl.signal });
        if (!res.ok) {
          if (!ctrl.signal.aborted) setConnection("none");
          return;
        }
        const data: { requests?: Array<{ mentorId: string; status: string }> } = await res.json();
        const related = (data.requests ?? []).filter(r => r.mentorId === mentorId);
        if (!ctrl.signal.aborted) setConnection(related.some(r => r.status === "ACCEPTED") ? "accepted" : related.some(r => r.status === "PENDING") ? "pending" : "none");
      } catch {
        if (!ctrl.signal.aborted) setConnection("none");
      }
    }
    void checkConnection();
    return () => ctrl.abort();
  }, [mentorId]);

  useEffect(() => {
    const ctrl = new AbortController();
    async function loadSavedIntent() {
      try {
        const res = await fetch(`/api/booking-intents?mentorId=${mentorId}`, { cache: "no-store", signal: ctrl.signal });
        if (!res.ok) return;
        const json: { intent?: { status: string; sessions: Array<{ startAt: string; duration: number }>; failureReason?: string; bookingIds?: string[] } } = await res.json();
        if (ctrl.signal.aborted || !json.intent) return;
        const intent = json.intent;
        if (intent.status === "PENDING") {
          setIntentStatus("PENDING");
          setMessage("Đã lưu các buổi yêu cầu. Khi Mentor chấp nhận, bạn cần thanh toán để xác nhận lịch.");
        } else if (intent.status === "READY_FOR_PAYMENT") {
          setIntentStatus("READY_FOR_PAYMENT");
          setMessage("Mentor đã chấp nhận kết nối. Vui lòng kiểm tra giá và thanh toán để xác nhận lịch.");
        } else if (intent.status === "CONFIRMED") {
          setIntentStatus("CONFIRMED");
          setResult({ bookingIds: intent.bookingIds ?? [] });
          setMessage("Mentor đã chấp nhận và lịch học đã được xác nhận tự động.");
        } else if (intent.status === "NEEDS_RESELECTION") {
          setIntentStatus("NEEDS_RESELECTION");
          setMessage(intent.failureReason || "Khung giờ đã thay đổi, vui lòng chọn lại.");
        }
        if (intent.status === "PENDING" || intent.status === "NEEDS_RESELECTION" || intent.status === "READY_FOR_PAYMENT") {
          const saved: Selected[] = (intent.sessions ?? []).map(v => {
            const d = new Date(v.startAt);
            return { startAt: v.startAt, endAt: new Date(d.getTime() + v.duration*60000).toISOString(), duration: v.duration, date: new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh", year: "numeric", month: "2-digit", day: "2-digit" }).format(d) };
          });
          setSelected(saved);
        }
      } catch { /* Có thể vẫn chọn lịch mới khi chưa có lịch chờ */ }
    }
    void loadSavedIntent();
    return () => ctrl.abort();
  }, [mentorId]);

  useEffect(() => {
    const ctrl = new AbortController();
    setSelected([]); setActiveDate(""); setSlots([]); setMessage(""); setResult(null);
    async function load() {
      setLoadingDates(true);
      try {
        const res = await fetch(`/api/mentors/${mentorId}/available-dates?duration=${duration}`, { signal: ctrl.signal, cache: "no-store" });
        const json: AvailableDates = await res.json();
        if (!res.ok) throw new Error(json.error || "Không tải được lịch rảnh");
        if (!ctrl.signal.aborted) { setAvailableDates(json.dates ?? []); }
      } catch (e) { if (!ctrl.signal.aborted) setMessage(e instanceof Error ? e.message : "Lỗi tải ngày trống"); }
      finally { if (!ctrl.signal.aborted) setLoadingDates(false); }
    }
    void load();
    return () => ctrl.abort();
  }, [mentorId, duration]);

  useEffect(() => {
    if (!activeDate) return;
    const ctrl = new AbortController();
    async function load() {
      setLoadingSlots(true); setSlots([]);
      try {
        const res = await fetch(`/api/mentors/${mentorId}/slots?date=${activeDate}&duration=${duration}`, { signal: ctrl.signal, cache: "no-store" });
        const json: SlotsResponse = await res.json();
        if (!res.ok) throw new Error(json.error || "Không tải được giờ trống");
        if (!ctrl.signal.aborted) { setSlots(json.slots ?? []); }
      } catch (e) { if (!ctrl.signal.aborted) setMessage(e instanceof Error ? e.message : "Lỗi tải giờ trống"); }
      finally { if (!ctrl.signal.aborted) setLoadingSlots(false); }
    }
    void load();
    return () => ctrl.abort();
  }, [mentorId, activeDate, duration]);

  function toggleSlot(slot: Slot) {
    if (submitting || result) return;
    setMessage("");
    if (selected.some(s => s.startAt === slot.startAt)) {
      setSelected(s => s.filter(x => x.startAt !== slot.startAt)); return;
    }
    if (selected.length >= 5) { setMessage("Một lần đặt tối đa 5 buổi học."); return; }
    if (selected.some(s => overlaps(s, slot))) { setMessage("Khung giờ này chồng với một buổi đã chọn."); return; }
    setSelected(s => [...s, { ...slot, duration, date: activeDate }].sort((a, b) => a.startAt.localeCompare(b.startAt)));
  }

  async function confirm() {
    if (!selected.length || submitting || result || connection === "loading") return;
    setSubmitting(true);
    setMessage(connection === "accepted" ? "Đang xác nhận lịch học..." : "Đang gửi yêu cầu kết nối tới Mentor...");
    try {
      // Persist lịch học + yêu cầu kết nối CÙNG transaction, không mất khi reload.
      if (connection !== "accepted") {
        const response = await fetch("/api/booking-intents", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ mentorId, sessions: selected.map(s => ({ startAt: s.startAt, duration: s.duration })) }),
        });
        const body: { error?: string; alreadyAccepted?: boolean } = await response.json();
        if (response.ok) {
          setConnection("pending"); setIntentStatus("PENDING");
          setMessage("Đã lưu lịch học chờ kết nối! Khi Mentor chấp nhận, bạn cần thanh toán trước khi lịch được xác nhận.");
          return;
        }
        if (body.alreadyAccepted) {
          setConnection("accepted");
          setMessage("Mentor vừa chấp nhận kết nối. Nhấn Xác nhận lịch học để hoàn tất.");
          return;
        }
        setMessage(body.error || "Không lưu được lịch học chờ kết nối.");
        return;
      }
      const res = await fetch("/api/bookings/batch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mentorId, sessions: selected.map(s => ({ startAt: s.startAt, duration: s.duration })) }),
      });
      const json: { error?: string; bookingIds?: string[]; orderId?: string; amountVnd?: number } = await res.json();
      if (!res.ok || !json.orderId || !json.bookingIds || json.bookingIds.length !== selected.length) {
        setMessage(json.error || "Không thể giữ chỗ để thanh toán");
        return;
      }
      const payment=await fetch("/api/payments/create",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({orderId:json.orderId})});
      const gateway: {error?:string;url?:string} = await payment.json();
      if(!payment.ok||!gateway.url){
        setMessage(`${gateway.error || "Không mở được VNPAY"}. Đơn đang giữ chỗ 15 phút, mở lại tại /mentee/payments/${json.orderId}`);
        return;
      }
      window.location.assign(gateway.url);
    } catch {
      setMessage("Không kết nối được máy chủ. Kiểm tra Lịch học của tôi trước khi thử lại.");
    } finally {
      setSubmitting(false);
    }
  }

  const firstMonth = todayVN().slice(0, 7);
  const lastMonth = moveMonth(firstMonth, 2);
  return <div className="space-y-6 text-slate-900">
    <div className="rounded-xl border border-blue-100 bg-blue-50 p-4 text-[15px] text-blue-950" role="status">
      {connection === "loading" ? "Đang kiểm tra trạng thái kết nối..." : connection === "accepted" ? "✓ Bạn đã kết nối với Mentor. Có thể chọn lịch và xác nhận ngay." : connection === "pending" ? "⏳ Đã gửi kết nối. Những buổi đã lưu sẽ tự động được xác nhận sau khi Mentor chấp nhận (nếu lịch vẫn trống)." : "Bạn chưa kết nối với Mentor. Chọn thời gian, nhấn Đặt lịch: hệ thống sẽ tự gửi yêu cầu kết nối, không cần thao tác riêng."}
      {connection === "pending" && <button type="button" className="mt-2 block font-semibold underline" onClick={() => window.location.reload()}>Kiểm tra lại trạng thái kết nối</button>}
    </div>
    <div className="max-w-xs"><label htmlFor="booking-duration" className="mb-1 block font-semibold">1. Thời lượng mỗi buổi</label>
      <select id="booking-duration" value={duration} disabled={submitting || !!result} onChange={e => {setDuration(Number(e.target.value)); setVisibleMonth(firstMonth);}} className="w-full rounded-lg border border-slate-300 bg-white p-3">
        <option value={30}>30 phút</option><option value={60}>60 phút</option>
      </select>
      <p className="mt-1 text-[13px] text-slate-500">Đổi thời lượng sẽ xóa các buổi đã chọn.</p>
    </div>
    <section className="space-y-3"><h3 className="font-bold">2. Chọn ngày trống trên lịch</h3>
      <div className="max-w-md rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-3 flex items-center justify-between"><h4 className="font-bold capitalize">{monthLabel(visibleMonth)}</h4>
          <div className="flex gap-2"><button type="button" aria-label="Tháng trước" disabled={visibleMonth <= firstMonth} onClick={() => setVisibleMonth(m => moveMonth(m, -1))} className="rounded-lg border px-3 py-1 disabled:opacity-30">‹</button>
            <button type="button" aria-label="Tháng sau" disabled={visibleMonth >= lastMonth} onClick={() => setVisibleMonth(m => moveMonth(m, 1))} className="rounded-lg border px-3 py-1 disabled:opacity-30">›</button></div>
        </div>
        <div className="grid grid-cols-7 gap-1 text-center text-[13px] text-slate-500">{["CN","T2","T3","T4","T5","T6","T7"].map(d=><span className="p-2" key={d}>{d}</span>)}</div>
        {loadingDates ? <p className="p-4 text-[15px]">Đang tải lịch...</p> : <div className="grid grid-cols-7 gap-1">{calendarDays(visibleMonth).map((d,i) => d ? <button key={d} type="button" disabled={!availableDates.includes(d) || submitting || !!result} aria-pressed={activeDate===d} onClick={() => {setActiveDate(d);setMessage("");}} className={`h-10 rounded-lg text-[15px] font-semibold ${activeDate===d ? "bg-blue-700 text-white" : availableDates.includes(d) ? "bg-emerald-100 text-emerald-900 hover:bg-emerald-200" : "text-slate-300"} disabled:cursor-not-allowed`}>{Number(d.slice(-2))}</button> : <span key={`empty-${i}`}/>)}</div>}
        <p className="mt-3 text-[13px] text-slate-600">🟢 Còn lịch · 🔵 Ngày đang xem · Xám: không có lịch</p>
      </div>
    </section>
    {activeDate && <section className="space-y-2"><h3 className="font-bold">3. Chọn một hoặc nhiều giờ — {labelDate(activeDate)}</h3>
      {loadingSlots ? <p>Đang tải khung giờ...</p> : <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">{slots.map(slot=>{
        const picked = selected.some(s=>s.startAt===slot.startAt);
        const conflicting = !picked && selected.some(s=>overlaps(s,slot));
        return <button key={slot.startAt} type="button" disabled={submitting || !!result || conflicting} onClick={()=>toggleSlot(slot)} aria-pressed={picked} className={`rounded-lg border p-3 text-[15px] font-medium ${picked ? "border-blue-700 bg-blue-700 text-white" : conflicting ? "cursor-not-allowed border-slate-200 bg-slate-100 text-slate-600" : "border-blue-400 bg-white text-blue-800 hover:bg-blue-50"}`}>{clock(slot.startAt)} – {clock(slot.endAt)}{picked && <span className="block text-[13px]">✓ Selected</span>}</button>;
      })}</div>}
    </section>}
    <section className="space-y-3 rounded-2xl border border-blue-200 bg-blue-50 p-4"><div className="flex items-center justify-between"><h3 className="font-bold">4. Xác nhận các buổi học</h3><span className="rounded-full bg-blue-100 px-3 py-1 text-[15px]">{selected.length}/5 buổi</span></div>
      {!selected.length ? <p className="text-[15px] text-slate-600">Chưa chọn buổi nào.</p> : <div className="space-y-2">{selected.map(s=><div key={s.startAt} className="flex items-center justify-between gap-2 rounded-lg bg-white p-3 text-[15px]"><span>{labelDate(s.date)} · {clock(s.startAt)} – {clock(s.endAt)}</span><div className="flex shrink-0 items-center gap-2"><button type="button" aria-label="Bỏ buổi này" disabled={submitting || !!result} onClick={()=>setSelected(prev=>prev.filter(x=>x.startAt!==s.startAt))} className="rounded border px-2 py-1 text-red-700 disabled:opacity-40">×</button></div></div>)}</div>}
      <button type="button" disabled={!selected.length || submitting || !!result || connection === "loading"} onClick={confirm} className="w-full rounded-xl bg-blue-700 px-4 py-3 font-semibold text-white disabled:opacity-40">{submitting ? "Đang xác nhận..." : result ? "Đặt lịch thành công" : connection === "pending" ? "Cập nhật các buổi chờ duyệt" : connection === "accepted" ? `Thanh toán VNPAY (${selected.length} buổi)` : "Lưu lịch và gửi kết nối"}</button>
      {result && <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-[15px] text-emerald-800"><p className="font-bold">✓ Đặt lịch thành công – {result.bookingIds.length} buổi học đã xác nhận!</p><a className="mt-2 inline-block font-semibold underline" href="/mentee/orders">Xem lịch học của tôi →</a></div>}
    </section>
    {intentStatus === "PENDING" && <p className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-[15px] text-amber-900">Lịch đã được lưu trong database, chưa giữ chỗ. Mentor chấp nhận sẽ mở bước thanh toán; chưa xác nhận lịch. Bạn có thể quay lại trang này để xem trạng thái.</p>}
    {message && <p role="status" className="rounded-lg bg-slate-100 p-3 text-[15px]">{message}</p>}
  </div>;
}

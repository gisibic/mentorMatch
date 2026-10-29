"use client";

import { useEffect, useMemo, useState } from "react";

type Slot = { startAt: string; endAt: string };
type AvailableDates = { dates?: string[]; amountVnd?: number; error?: string };
type SlotsResponse = { slots?: Slot[]; amountVnd?: number; error?: string };
type Selected = Slot & { duration: number; amountVnd: number; date: string };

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
  const [amount, setAmount] = useState<number | null>(null);
  const [selected, setSelected] = useState<Selected[]>([]);
  const [loadingDates, setLoadingDates] = useState(true);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [result, setResult] = useState<{orderId:string; bookingIds:string[]; amountVnd:number} | null>(null);
  const total = useMemo(() => selected.reduce((sum, item) => sum + item.amountVnd, 0), [selected]);

  useEffect(() => {
    const ctrl = new AbortController();
    setSelected([]); setActiveDate(""); setSlots([]); setMessage(""); setResult(null);
    async function load() {
      setLoadingDates(true);
      try {
        const res = await fetch(`/api/mentors/${mentorId}/available-dates?duration=${duration}`, { signal: ctrl.signal, cache: "no-store" });
        const json: AvailableDates = await res.json();
        if (!res.ok) throw new Error(json.error || "Không tải được lịch rảnh");
        if (!ctrl.signal.aborted) { setAvailableDates(json.dates ?? []); setAmount(json.amountVnd ?? null); }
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
        if (!ctrl.signal.aborted) { setSlots(json.slots ?? []); setAmount(json.amountVnd ?? null); }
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
    if (amount === null) { setMessage("Chưa có giá buổi học. Hãy tải lại lịch."); return; }
    setSelected(s => [...s, { ...slot, duration, amountVnd: amount, date: activeDate }].sort((a, b) => a.startAt.localeCompare(b.startAt)));
  }

  async function confirm() {
    if (!selected.length || submitting || result) return;
    setSubmitting(true); setMessage("Đang kiểm tra và giữ tất cả khung giờ...");
    try {
      const res = await fetch("/api/bookings/batch", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ mentorId, sessions: selected.map(s => ({ startAt: s.startAt, duration: s.duration })) }) });
      const json = await res.json();
      if (!res.ok) { setMessage(json.error || "Đặt lịch thất bại"); return; }
      setResult({ orderId: json.orderId, bookingIds: json.bookingIds, amountVnd: json.amountVnd });
      setMessage("Đã giữ chỗ! Đơn hàng chờ thanh toán trong 15 phút. VNPAY Sandbox sẽ được tích hợp ở Phase 6.");
    } catch { setMessage("Không kết nối được server. Kiểm tra lịch sử đặt trước khi thử lại."); }
    finally { setSubmitting(false); }
  }

  const firstMonth = todayVN().slice(0, 7);
  const lastMonth = moveMonth(firstMonth, 2);
  return <div className="space-y-6 text-slate-900">
    <p className="text-sm text-slate-600">Chỉ Mentee đã kết nối với Mentor mới được đặt. Chọn tối đa 5 buổi trong một đơn thanh toán.</p>
    <div className="max-w-xs"><label htmlFor="booking-duration" className="mb-1 block font-semibold">1. Thời lượng mỗi buổi</label>
      <select id="booking-duration" value={duration} disabled={submitting || !!result} onChange={e => {setDuration(Number(e.target.value)); setVisibleMonth(firstMonth);}} className="w-full rounded-lg border border-slate-300 bg-white p-3">
        <option value={30}>30 phút</option><option value={60}>60 phút</option>
      </select>
      <p className="mt-1 text-xs text-slate-500">Đổi thời lượng sẽ xóa các buổi đã chọn.</p>
    </div>
    <section className="space-y-3"><h3 className="font-bold">2. Chọn ngày trống trên lịch</h3>
      <div className="max-w-md rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-3 flex items-center justify-between"><h4 className="font-bold capitalize">{monthLabel(visibleMonth)}</h4>
          <div className="flex gap-2"><button type="button" aria-label="Tháng trước" disabled={visibleMonth <= firstMonth} onClick={() => setVisibleMonth(m => moveMonth(m, -1))} className="rounded-lg border px-3 py-1 disabled:opacity-30">‹</button>
            <button type="button" aria-label="Tháng sau" disabled={visibleMonth >= lastMonth} onClick={() => setVisibleMonth(m => moveMonth(m, 1))} className="rounded-lg border px-3 py-1 disabled:opacity-30">›</button></div>
        </div>
        <div className="grid grid-cols-7 gap-1 text-center text-xs text-slate-500">{["CN","T2","T3","T4","T5","T6","T7"].map(d=><span className="p-2" key={d}>{d}</span>)}</div>
        {loadingDates ? <p className="p-4 text-sm">Đang tải lịch...</p> : <div className="grid grid-cols-7 gap-1">{calendarDays(visibleMonth).map((d,i) => d ? <button key={d} type="button" disabled={!availableDates.includes(d) || submitting || !!result} aria-pressed={activeDate===d} onClick={() => {setActiveDate(d);setMessage("");}} className={`h-10 rounded-lg text-sm font-semibold ${activeDate===d ? "bg-blue-700 text-white" : availableDates.includes(d) ? "bg-emerald-100 text-emerald-900 hover:bg-emerald-200" : "text-slate-300"} disabled:cursor-not-allowed`}>{Number(d.slice(-2))}</button> : <span key={`empty-${i}`}/>)}</div>}
        <p className="mt-3 text-xs text-slate-600">🟢 Còn lịch · 🔵 Ngày đang xem · Xám: không có lịch</p>
      </div>
    </section>
    {activeDate && <section className="space-y-2"><h3 className="font-bold">3. Chọn một hoặc nhiều giờ — {labelDate(activeDate)}</h3>
      {loadingSlots ? <p>Đang tải khung giờ...</p> : <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">{slots.map(slot=>{
        const picked = selected.some(s=>s.startAt===slot.startAt);
        const conflicting = !picked && selected.some(s=>overlaps(s,slot));
        return <button key={slot.startAt} type="button" disabled={submitting || !!result || conflicting} onClick={()=>toggleSlot(slot)} aria-pressed={picked} className={`rounded-lg border p-3 text-sm font-medium ${picked ? "border-blue-700 bg-blue-700 text-white" : conflicting ? "cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400" : "border-blue-400 bg-white text-blue-800 hover:bg-blue-50"}`}>{clock(slot.startAt)} – {clock(slot.endAt)}{picked && <span className="block text-xs">✓ Selected</span>}</button>;
      })}</div>}
    </section>}
    <section className="space-y-3 rounded-2xl border border-blue-200 bg-blue-50 p-4"><div className="flex items-center justify-between"><h3 className="font-bold">4. Xác nhận các buổi học</h3><span className="rounded-full bg-blue-100 px-3 py-1 text-sm">{selected.length}/5 buổi</span></div>
      {!selected.length ? <p className="text-sm text-slate-600">Chưa chọn buổi nào.</p> : <div className="space-y-2">{selected.map(s=><div key={s.startAt} className="flex items-center justify-between gap-2 rounded-lg bg-white p-3 text-sm"><span>{labelDate(s.date)} · {clock(s.startAt)} – {clock(s.endAt)}</span><div className="flex shrink-0 items-center gap-2"><span>{s.amountVnd.toLocaleString("vi-VN")}đ</span><button type="button" aria-label="Bỏ buổi này" disabled={submitting || !!result} onClick={()=>setSelected(prev=>prev.filter(x=>x.startAt!==s.startAt))} className="rounded border px-2 py-1 text-red-700 disabled:opacity-40">×</button></div></div>)}</div>}
      <div className="flex items-center justify-between border-t border-blue-200 pt-3 font-bold"><span>Tổng tiền dự kiến</span><span>{total.toLocaleString("vi-VN")}đ</span></div>
      <button type="button" disabled={!selected.length || submitting || !!result} onClick={confirm} className="w-full rounded-xl bg-blue-700 px-4 py-3 font-semibold text-white disabled:opacity-40">{submitting ? "Đang giữ chỗ..." : result ? "Đã tạo đơn hàng" : `Xác nhận đặt ${selected.length} buổi`}</button>
      {result && <p className="break-all text-sm text-emerald-800">Mã đơn: {result.orderId}. Có {result.bookingIds.length} buổi chờ thanh toán.</p>}
    </section>
    {message && <p role="status" className="rounded-lg bg-slate-100 p-3 text-sm">{message}</p>}
  </div>;
}

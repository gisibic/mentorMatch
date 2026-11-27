"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

type Booking = { id: string; startAt: string; duration: number; status: string; mentor: { fullName: string }; mentee: { fullName: string } };
type Filter = "ALL" | "UPCOMING" | "PAST" | "CANCELLED";
const dateText = (d: string) => new Date(d).toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "Asia/Ho_Chi_Minh" });
const timeText = (d: string) => new Date(d).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Asia/Ho_Chi_Minh" });
const statusName: Record<string, string> = { CONFIRMED: "Đã xác nhận", COMPLETED: "Đã hoàn thành", CANCELLED: "Đã hủy", PENDING_PAYMENT: "Chờ xác nhận (lịch cũ)", PENDING: "Đang chờ" };
export function BookingsList() {
  const [items, setItems] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<Filter>("ALL");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [reload, setReload] = useState(0);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  async function cancelLesson(booking: Booking) {
    if (savingId) return;
    if (!window.confirm(`Hủy buổi học với ${booking.mentor.fullName} ngày ${dateText(booking.startAt)}? Thao tác này không thể hoàn tác.`)) return;
    setSavingId(booking.id); setError(""); setNotice("");
    try {
      const response = await fetch(`/api/bookings/${booking.id}/status`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "CANCEL" }) });
      const result: { message?: string; error?: string } = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Không thể hủy lịch.");
      setNotice(result.message ?? "Đã hủy lịch học.");
      setItems(previous => previous.map(item => item.id === booking.id ? { ...item, status: "CANCELLED" } : item));
      setReload(n => n + 1);
    } catch (err) { setError(err instanceof Error ? err.message : "Không thể cập nhật lịch."); }
    finally { setSavingId(null); }
  }
  useEffect(() => { const controller = new AbortController(); setLoading(true); setError("");
    fetch("/api/bookings", { cache: "no-store", signal: controller.signal })
      .then(async r => { const data = await r.json(); if (!r.ok) throw new Error(data.error ?? "Không tải được lịch học."); return data; })
      .then(data => setItems(Array.isArray(data.bookings) ? data.bookings : []))
      .catch(err => { if (!controller.signal.aborted) setError(err instanceof Error ? err.message : "Không kết nối được server."); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [reload]);
  const now = Date.now();
  const upcoming = items.filter(b => b.status === "CONFIRMED" && new Date(b.startAt).getTime() >= now).length;
  const completed = items.filter(b => b.status === "COMPLETED").length;
  const cancelled = items.filter(b => b.status === "CANCELLED").length;
  const visible = useMemo(() => items.filter(b => {
    const t = new Date(b.startAt).getTime();
    const matches = filter === "ALL" || (filter === "UPCOMING" && b.status === "CONFIRMED" && t >= now) || (filter === "PAST" && (b.status === "COMPLETED" || (b.status === "CONFIRMED" && t < now))) || (filter === "CANCELLED" && b.status === "CANCELLED");
    return matches && (b.mentor.fullName.toLocaleLowerCase("vi-VN").includes(search.toLocaleLowerCase("vi-VN")) || b.id.toLowerCase().includes(search.toLowerCase()));
  }).sort((a,b) => filter === "UPCOMING" ? Date.parse(a.startAt) - Date.parse(b.startAt) : Date.parse(b.startAt) - Date.parse(a.startAt)), [items, filter, search, now]);
  const selected = visible.find(b => b.id === selectedId);
  return <div className="space-y-5">
    <div className="grid gap-3 sm:grid-cols-4">{[{ label:"Tất cả buổi", number: items.length },{ label:"Sắp diễn ra", number: upcoming },{ label:"Đã hoàn thành", number: completed },{ label:"Đã hủy", number: cancelled }].map(x => <div key={x.label} className="mm-card p-5"><p className="text-[13px] font-medium text-[#76698C]">{x.label}</p><p className="mt-2 text-3xl font-bold text-[#50407A]">{loading ? "–" : x.number}</p></div>)}</div>
    <section className="mm-card space-y-4 p-4 sm:p-5"><div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><div><h2 className="text-base font-bold">Danh sách buổi học</h2><p className="text-[13px] text-[#766A88]">Tìm và xem đầy đủ thông tin từng buổi</p></div><button onClick={() => setReload(n => n+1)} className="mm-btn-secondary text-[15px]">Tải lại</button></div>
    <div className="grid gap-3 md:grid-cols-[1fr_auto]"><input aria-label="Tìm buổi học" className="mm-input" placeholder="Tìm theo tên Mentor hoặc mã buổi học..." value={search} onChange={e => setSearch(e.target.value)}/><button className="mm-btn-secondary text-[15px]" onClick={() => {setSearch("");setFilter("ALL");setSelectedId(null)}}>Xóa bộ lọc</button></div>
    <div className="flex flex-wrap gap-2">{([{key:"ALL",name:"Tất cả"},{key:"UPCOMING",name:"Sắp diễn ra"},{key:"PAST",name:"Đã qua"},{key:"CANCELLED",name:"Đã hủy"}] as const).map(x => <button key={x.key} onClick={()=>{setFilter(x.key);setSelectedId(null)}} className={`rounded-full px-4 py-2 text-[15px] font-semibold transition ${filter===x.key?"bg-[#7356D8] text-white":"bg-[#F3EFFB] text-[#6D5A94] hover:bg-[#EAE2FA]"}`}>{x.name}</button>)}</div></section>
    {notice && <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-[15px] font-semibold text-emerald-800">{notice}</div>}
    {error && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-[15px] text-red-700">{error} <button className="ml-2 underline" onClick={()=>setReload(n=>n+1)}>Thử lại</button></div>}
    {loading ? <div className="mm-card p-9 text-center text-[#766A85]">Đang tải lịch học...</div> : !error && visible.length===0 ? <div className="mm-card flex flex-col items-center gap-3 p-10 text-center"><span className="text-3xl">▦</span><h3 className="text-lg font-bold">{items.length ? "Không có lịch học phù hợp" : "Bạn chưa đặt buổi học nào"}</h3><p className="text-[15px] text-[#766A85]">{items.length ? "Thử xóa bộ lọc để xem các buổi khác." : "Hãy khám phá Mentor và chọn một khung giờ phù hợp."}</p><Link href="/mentee/discover" className="mm-btn-primary text-[15px]">Khám phá Mentor →</Link></div> : null}
    <div className="grid gap-3">{!loading && !error && visible.map(b => {const end = new Date(Date.parse(b.startAt)+b.duration*60000).toISOString();return <article key={b.id} className="mm-card flex flex-col gap-4 p-5 transition hover:border-[#CEC0EB] md:flex-row md:items-center md:justify-between"><div className="flex min-w-0 items-center gap-4"><div className="flex size-13 shrink-0 items-center justify-center rounded-2xl bg-[#F1EBFF] text-lg font-bold text-[#7356D8]">{b.mentor.fullName?.charAt(0)??"M"}</div><div className="min-w-0"><h3 className="font-bold text-[#342C46]">{b.mentor.fullName}</h3><p className="mt-1 text-[15px] text-[#746A86]">{dateText(b.startAt)} · {timeText(b.startAt)}–{timeText(end)} · {b.duration} phút</p><span className={`mt-2 inline-flex rounded-full px-3 py-1 text-[13px] font-semibold ${b.status==="CONFIRMED"?"bg-[#EAF8F0] text-[#18714A]":b.status==="CANCELLED"?"bg-red-50 text-red-700":"bg-[#F3EFFB] text-[#7356D8]"}`}>{b.status === "CONFIRMED" && Date.now() >= Date.parse(b.startAt) && Date.now() < Date.parse(b.startAt) + b.duration * 60000 ? "Đang diễn ra" : b.status === "CONFIRMED" && Date.now() >= Date.parse(b.startAt) + b.duration * 60000 ? "Đã qua · chờ Mentor xác nhận" : statusName[b.status]??b.status}</span></div></div><button className="mm-btn-secondary whitespace-nowrap text-[15px]" onClick={()=>setSelectedId(selectedId===b.id?null:b.id)}>{selectedId===b.id?"Ẩn chi tiết":"Xem chi tiết"}</button></article>})}</div>
    {selected && <section className="mm-card space-y-3 border-[#D6C8F4] p-6" aria-label="Chi tiết buổi học"><div className="flex items-center justify-between"><h3 className="text-lg font-bold">Chi tiết buổi học</h3><button className="text-[15px] font-semibold text-[#7356D8]" onClick={()=>setSelectedId(null)}>Đóng</button></div><div className="grid gap-3 text-[15px] sm:grid-cols-2"><p><span className="text-[#766A85]">Mentor:</span> <strong>{selected.mentor.fullName}</strong></p><p><span className="text-[#766A85]">Học viên:</span> {selected.mentee.fullName}</p><p><span className="text-[#766A85]">Ngày:</span> {dateText(selected.startAt)}</p><p><span className="text-[#766A85]">Thời gian:</span> {timeText(selected.startAt)} · {selected.duration} phút</p><p><span className="text-[#766A85]">Trạng thái:</span> {statusName[selected.status] ?? selected.status}</p><p className="break-all"><span className="text-[#766A85]">Mã buổi:</span> {selected.id}</p></div>
      {selected.status === "CONFIRMED" && Date.parse(selected.startAt) - Date.now() >= 12 * 60 * 60 * 1000 && <div className="border-t border-[#E8E0F5] pt-4"><p className="mb-3 text-[14px] text-[#5B526C]">Có thể hủy buổi học trước giờ bắt đầu ít nhất 12 tiếng.</p><button type="button" disabled={savingId !== null} onClick={() => void cancelLesson(selected)} className="inline-flex min-h-11 items-center justify-center rounded-xl border border-rose-300 bg-white px-5 text-[15px] font-bold text-rose-700 hover:bg-rose-50 disabled:opacity-50">{savingId === selected.id ? "Đang hủy..." : "Hủy buổi học"}</button></div>}
      {selected.status === "CONFIRMED" && Date.parse(selected.startAt) + selected.duration * 60000 <= Date.now() && <p className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-[14px] text-amber-800">Buổi học đã qua thời gian dự kiến. Mentor sẽ xác nhận hoàn thành.</p>}
    </section>}
  </div>;
}

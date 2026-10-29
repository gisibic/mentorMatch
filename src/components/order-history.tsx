"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";

type Booking = { id: string; startAt: string; endAt: string; duration: number; amountVnd: number; status: string; holdUntil: string; mentor: { fullName: string } };
type Order = { id: string; amountVnd: number; status: string; createdAt: string; bookings: Booking[] };
const money = (n: number) => new Intl.NumberFormat("vi-VN").format(n) + " ₫";
const date = (s: string) => new Date(s).toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", hour: "2-digit", minute: "2-digit", day: "2-digit", month: "2-digit", year: "numeric" });
const statuses: Record<string, string> = { PENDING: "Chờ thanh toán", PAID: "Đã thanh toán", EXPIRED: "Hết hạn", CANCELLED: "Đã hủy", REFUNDED: "Đã hoàn tiền" };
export function OrderHistory() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("ALL");
  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const response = await fetch("/api/orders", { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Không tải được đơn hàng");
      setOrders(data.orders || []);
    } catch (e) { setError(e instanceof Error ? e.message : "Lỗi kết nối"); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { void load(); }, [load]);
  const shown = orders.filter(o => filter === "ALL" || o.status === filter);
  return <section className="space-y-5">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div><h1 className="text-2xl font-bold text-slate-900">Đơn đặt lịch của tôi</h1><p className="mt-1 text-sm text-slate-500">Một đơn có thể gồm nhiều buổi học với Mentor.</p></div>
      <button onClick={() => void load()} className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium hover:bg-slate-50">↻ Tải lại</button>
    </div>
    <div className="flex flex-wrap gap-2">{[["ALL", "Tất cả"], ["PENDING", "Chờ thanh toán"], ["PAID", "Đã thanh toán"], ["EXPIRED", "Hết hạn"]].map(([value,label]) => <button key={value} onClick={()=>setFilter(value)} className={`rounded-full px-4 py-2 text-sm font-medium ${filter===value?"bg-blue-600 text-white":"border bg-white text-slate-600 hover:bg-slate-50"}`}>{label}</button>)}</div>
    {loading && <p role="status" className="rounded-2xl bg-white p-6 text-slate-500">Đang tải đơn hàng...</p>}
    {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">{error}</p>}
    {!loading && !error && shown.length===0 && <div className="rounded-2xl border bg-white px-5 py-12 text-center"><p className="font-semibold">Chưa có đơn hàng phù hợp</p><p className="my-3 text-sm text-slate-500">Hãy tìm Mentor và chọn lịch học để bắt đầu.</p><Link href="/mentee/discover" className="inline-flex rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white">Khám phá Mentor</Link></div>}
    {!loading && !error && shown.map(o => <article key={o.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b bg-slate-50 px-5 py-4"><div><p className="font-semibold text-slate-900">Đơn #{o.id.slice(0,8).toUpperCase()}</p><p className="mt-1 text-xs text-slate-500">Tạo lúc {date(o.createdAt)} · {o.bookings.length} buổi</p></div><span className={`rounded-full px-3 py-1 text-xs font-semibold ${o.status==="PAID"?"bg-green-100 text-green-700":o.status==="PENDING"?"bg-amber-100 text-amber-800":"bg-slate-200 text-slate-600"}`}>{statuses[o.status]||o.status}</span></header>
      <div className="divide-y divide-slate-100 px-5">{o.bookings.map(b => <div key={b.id} className="flex flex-wrap justify-between gap-2 py-4 text-sm"><div><p className="font-semibold">{b.mentor.fullName}</p><p className="mt-1 text-slate-600">{date(b.startAt)} · {b.duration} phút</p><p className="mt-1 text-xs text-slate-500">Buổi học: {b.status === "PENDING_PAYMENT" && new Date(b.holdUntil)<=new Date()?"Hết thời hạn giữ chỗ":b.status}</p></div><span className="font-semibold">{money(b.amountVnd)}</span></div>)}</div>
      <footer className="flex flex-wrap items-center justify-between gap-3 border-t px-5 py-4"><span className="text-sm text-slate-500">Tổng tiền</span><strong className="text-xl text-blue-700">{money(o.amountVnd)}</strong></footer>
      <div className="border-t px-5 py-3"><Link href={`/mentee/orders/${o.id}`} className="text-sm font-semibold text-blue-700 hover:underline">Xem chi tiết / Hủy đơn →</Link></div>
      {o.status==="PENDING" && <p className="border-t bg-amber-50 px-5 py-3 text-xs text-amber-800">Thanh toán VNPAY Sandbox đang được phát triển. Đơn chưa được thanh toán; lịch giữ chỗ chỉ có hiệu lực 15 phút.</p>}
    </article>)}
  </section>;
}

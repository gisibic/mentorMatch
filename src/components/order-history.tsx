"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
type Booking = { id: string; startAt: string; endAt: string; duration: number; status: string; mentor: { fullName: string }; amountVnd: number; orderItem?: { orderId: string } | null };
const fmt = (value: string) => new Date(value).toLocaleString("vi-VN", { timeZone:"Asia/Ho_Chi_Minh", day:"2-digit", month:"2-digit", year:"numeric", hour:"2-digit", minute:"2-digit" });
const statuses: Record<string,string> = { CONFIRMED:"Đã xác nhận", COMPLETED:"Hoàn thành", CANCELLED:"Đã hủy", EXPIRED:"Hết hạn", PENDING_PAYMENT:"Chờ thanh toán VNPAY" };
export function OrderHistory() {
  const [items,setItems]=useState<Booking[]>([]);
  const [filter,setFilter]=useState("ALL");
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState("");
  const load=useCallback(async()=>{
    setLoading(true);setError("");
    try { const res=await fetch("/api/orders",{cache:"no-store"});const json=await res.json();if(!res.ok)throw new Error(json.error||"Không tải được lịch học");setItems(json.bookings||[]); }
    catch(e){setError(e instanceof Error?e.message:"Lỗi kết nối");}
    finally{setLoading(false);}
  },[]);
  useEffect(()=>{void load();},[load]);
  const shown=items.filter(b=>filter==="ALL"||b.status===filter);
  return <section className="space-y-5">
    <div className="flex flex-wrap items-center justify-between gap-3"><div><h1 className="text-2xl font-bold">Lịch học của tôi</h1><p className="text-[15px] text-slate-500">Các buổi học đã đặt với Mentor.</p></div><button onClick={()=>void load()} className="rounded-xl border bg-white px-4 py-2 text-[15px]">↻ Tải lại</button></div>
    <div className="flex flex-wrap gap-2">{[["ALL","Tất cả"],["CONFIRMED","Đã xác nhận"],["COMPLETED","Hoàn thành"],["CANCELLED","Đã hủy"]].map(([v,label])=><button key={v} onClick={()=>setFilter(v)} className={`rounded-full px-4 py-2 text-[15px] ${filter===v?"bg-blue-600 text-white":"border bg-white text-slate-600"}`}>{label}</button>)}</div>
    {loading&&<p>Đang tải lịch học...</p>}{error&&<p role="alert" className="rounded-xl bg-red-50 p-4 text-red-700">{error}</p>}
    {!loading&&!error&&shown.length===0&&<div className="rounded-xl border bg-white p-8 text-center">Chưa có buổi học phù hợp. <Link href="/mentee/discover" className="font-semibold text-blue-700 underline">Khám phá Mentor</Link></div>}
    {!loading&&!error&&shown.map(b=><article key={b.id} className="rounded-2xl border bg-white p-5 shadow-sm"><div className="flex flex-wrap justify-between gap-3"><div><h2 className="font-bold">{b.mentor.fullName}</h2><p className="mt-1 text-[15px] text-slate-600">{fmt(b.startAt)} · {b.duration} phút</p><p className="mt-1 text-[13px] text-slate-500">Kết thúc: {fmt(b.endAt)}</p></div><span className={`h-fit rounded-full px-3 py-1 text-[13px] font-bold ${b.status==="CONFIRMED"?"bg-emerald-100 text-emerald-800":"bg-slate-100 text-slate-600"}`}>{statuses[b.status]??b.status}</span></div>{b.status==="PENDING_PAYMENT"&&b.orderItem?.orderId&&<Link href={`/mentee/payments/${b.orderItem.orderId}`} className="mt-3 inline-flex rounded-xl bg-violet-700 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-800">Tiếp tục thanh toán VNPAY</Link>}</article>)}
  </section>;
}

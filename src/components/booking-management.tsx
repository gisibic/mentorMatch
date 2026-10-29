"use client";
import { useCallback, useEffect, useState } from "react";

type Item = { id: string; startAt: string; duration: number; amountVnd: number; status: string; holdUntil: string;
  mentor?: { fullName: string }; mentee: { fullName: string }; paymentOrder: { id: string; status: string } | null };
type Props = { role: "MENTOR" | "ADMIN" };
const fmtDate = (s: string) => new Date(s).toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", hour: "2-digit", minute: "2-digit", day: "2-digit", month: "2-digit", year: "numeric" });
export function BookingManagement({ role }: Props) {
  const [items,setItems] = useState<Item[]>([]);
  const [error,setError] = useState("");
  const [loading,setLoading] = useState(true);
  const [filter,setFilter] = useState("ALL");
  const [counts,setCounts] = useState<{ totalBookings: number; pendingOrders: number } | null>(null);
  const load = useCallback(async () => {
    setLoading(true);setError("");
    try {
      const r=await fetch(role==="ADMIN"?"/api/admin/bookings":"/api/mentor/sessions",{cache:"no-store"});
      const j=await r.json();
      if(!r.ok) throw new Error(j.error||"Không tải được lịch");
      setItems(j.bookings||[]);
      if(role==="ADMIN") setCounts({totalBookings:j.totalBookings,pendingOrders:j.pendingOrders});
    } catch(e) {setError(e instanceof Error?e.message:"Lỗi kết nối");}
    finally {setLoading(false);}
  },[role]);
  useEffect(()=>{void load();},[load]);
  const shown=items.filter(b=>filter==="ALL"||b.status===filter);
  return <section className="space-y-5">
    <div className="flex flex-wrap items-center justify-between gap-3"><div><h1 className="text-2xl font-bold">{role==="ADMIN"?"Quản lý đặt lịch":"Lịch dạy của tôi"}</h1><p className="mt-1 text-sm text-slate-500">{role==="ADMIN"?"Theo dõi đơn đặt lịch trong hệ thống (chỉ xem).":"Theo dõi các buổi học Mentee đã đặt với bạn."}</p></div><button onClick={()=>void load()} className="rounded-xl border bg-white px-4 py-2 text-sm font-medium">↻ Tải lại</button></div>
    {counts && <div className="grid gap-3 sm:grid-cols-2"><div className="rounded-xl border bg-white p-4"><p className="text-sm text-slate-500">Tổng Booking</p><p className="text-2xl font-bold">{counts.totalBookings}</p></div><div className="rounded-xl border bg-white p-4"><p className="text-sm text-slate-500">Đơn chờ thanh toán</p><p className="text-2xl font-bold">{counts.pendingOrders}</p></div></div>}
    <div className="flex flex-wrap gap-2">{[["ALL","Tất cả"],["PENDING_PAYMENT","Chờ thanh toán"],["CONFIRMED","Đã xác nhận"],["COMPLETED","Hoàn thành"],["CANCELLED","Đã hủy"]].map(([v,label])=><button key={v} onClick={()=>setFilter(v)} className={`rounded-full px-4 py-2 text-sm ${filter===v?"bg-blue-600 text-white":"border bg-white text-slate-600"}`}>{label}</button>)}</div>
    {loading && <p role="status" className="rounded-xl border bg-white p-5 text-slate-500">Đang tải lịch học...</p>}
    {error && <p role="alert" className="rounded-xl bg-red-50 p-4 text-red-700">{error}</p>}
    {!loading&&!error&&shown.length===0&&<div className="rounded-xl border bg-white p-10 text-center text-slate-500">Chưa có buổi học nào trong mục này.</div>}
    {!loading&&!error&&shown.length>0&&<div className="overflow-x-auto rounded-2xl border bg-white"><table className="w-full min-w-[700px] text-left text-sm"><thead className="bg-slate-50 text-slate-600"><tr><th className="p-4">Thời gian</th><th className="p-4">Mentee</th>{role==="ADMIN"&&<th className="p-4">Mentor</th>}<th className="p-4">Thời lượng</th><th className="p-4">Giá</th><th className="p-4">Trạng thái</th><th className="p-4">Đơn hàng</th></tr></thead><tbody className="divide-y">{shown.map(b=><tr key={b.id} className="hover:bg-slate-50"><td className="p-4 whitespace-nowrap">{fmtDate(b.startAt)}</td><td className="p-4">{b.mentee.fullName}</td>{role==="ADMIN"&&<td className="p-4">{b.mentor?.fullName||"—"}</td>}<td className="p-4">{b.duration} phút</td><td className="p-4 whitespace-nowrap">{b.amountVnd.toLocaleString("vi-VN")}đ</td><td className="p-4"><span className="rounded-full bg-slate-100 px-2 py-1 text-xs">{b.status==="PENDING_PAYMENT"&&new Date(b.holdUntil)<=new Date()?"Hết hạn giữ chỗ":b.status}</span></td><td className="p-4"><span className="text-xs">{b.paymentOrder?.status||"—"}</span></td></tr>)}</tbody></table></div>}
    <p className="text-xs text-slate-500">Lưu ý: Phase 5.3 chỉ xem dữ liệu, không tự xác nhận thanh toán hay đánh dấu hoàn thành buổi học.</p>
  </section>;
}

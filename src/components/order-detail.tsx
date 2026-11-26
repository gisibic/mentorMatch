"use client";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

type Booking = { id: string; startAt: string; endAt: string; duration: number; amountVnd: number; status: string; holdUntil: string; mentor: { fullName: string } };
type Order = { id: string; amountVnd: number; status: string; holdUntil: string | null; createdAt: string; bookings: Booking[] };
const money = (n: number) => new Intl.NumberFormat("vi-VN").format(n) + " ₫";
const date = (s: string) => new Date(s).toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
const statusText: Record<string,string> = { PENDING: "Chờ thanh toán", PAID: "Đã thanh toán", EXPIRED: "Hết hạn", CANCELLED: "Đã hủy", REFUNDED: "Đã hoàn tiền" };
export function OrderDetail() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [working, setWorking] = useState(false);
  const [error, setError] = useState("");
  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const r = await fetch(`/api/orders/${encodeURIComponent(params.id)}`, { cache: "no-store" });
      const body = await r.json();
      if (!r.ok) throw new Error(body.error || "Không tải được đơn hàng");
      setOrder(body.order);
    } catch (e) { setError(e instanceof Error ? e.message : "Lỗi kết nối"); }
    finally { setLoading(false); }
  }, [params.id]);
  useEffect(() => { void load(); }, [load]);
  async function cancel() {
    if (!order || !window.confirm("Hủy toàn bộ buổi học trong đơn này? Lịch giữ chỗ sẽ được trả lại.")) return;
    setWorking(true); setError("");
    try {
      const r = await fetch(`/api/orders/${encodeURIComponent(order.id)}`, { method: "DELETE" });
      const body = await r.json();
      if (!r.ok) throw new Error(body.error || "Không thể hủy đơn");
      await load();
      router.refresh();
    } catch (e) { setError(e instanceof Error ? e.message : "Lỗi hủy đơn"); }
    finally { setWorking(false); }
  }
  return <section className="mx-auto max-w-4xl space-y-5">
    <Link href="/mentee/orders" className="text-[15px] font-medium text-blue-700 hover:underline">← Đơn hàng của tôi</Link>
    <div className="flex flex-wrap items-center justify-between gap-3"><div><h1 className="text-2xl font-bold">Chi tiết đơn hàng</h1><p className="mt-1 text-[15px] text-slate-500">Kiểm tra các buổi đã đặt và trạng thái giữ chỗ.</p></div><button onClick={()=>void load()} className="rounded-xl border px-4 py-2 text-[15px] hover:bg-slate-50">Tải lại</button></div>
    {loading && <p role="status">Đang tải...</p>}
    {error && <p role="alert" className="rounded-xl bg-red-50 p-4 text-red-700">{error}</p>}
    {!loading && order && <div className="overflow-hidden rounded-2xl border bg-white shadow-sm">
      <header className="flex flex-wrap justify-between gap-2 bg-slate-50 p-5"><div><p className="font-semibold">Đơn #{order.id.slice(0,8).toUpperCase()}</p><p className="text-[13px] text-slate-500">Tạo lúc {date(order.createdAt)}</p></div><span className="rounded-full bg-blue-100 px-3 py-1 text-[15px] font-semibold text-blue-800">{statusText[order.status]||order.status}</span></header>
      <div className="divide-y px-5">{order.bookings.map((b,i)=><div key={b.id} className="flex flex-wrap justify-between gap-3 py-5"><div><p className="font-semibold">Buổi {i+1} · {b.mentor.fullName}</p><p className="mt-1 text-[15px] text-slate-600">{date(b.startAt)} · {b.duration} phút</p><p className="mt-1 text-[13px] text-slate-500">Trạng thái: {b.status}</p></div><strong>{money(b.amountVnd)}</strong></div>)}</div>
      <footer className="space-y-3 border-t p-5"><div className="flex justify-between"><span className="text-slate-500">Tổng {order.bookings.length} buổi</span><strong className="text-xl text-blue-700">{money(order.amountVnd)}</strong></div>
      {order.status==="PENDING" && <><p className="text-[15px] text-amber-800">Đang giữ chỗ đến {order.holdUntil?date(order.holdUntil):"không xác định"}. Chưa có thanh toán VNPAY Sandbox ở bước này.</p><button type="button" disabled={working} onClick={()=>void cancel()} className="rounded-xl border border-red-300 px-5 py-2.5 text-[15px] font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50">{working?"Đang hủy...":"Hủy toàn bộ đơn"}</button></>}
      {order.status!=="PENDING" && <p className="text-[15px] text-slate-500">Đơn đã ở trạng thái {statusText[order.status]||order.status}, không thể hủy bằng thao tác này.</p>}
      </footer>
    </div>}
  </section>;
}

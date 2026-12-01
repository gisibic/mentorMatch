"use client";
import { useEffect, useState } from "react";
type Detail={id:string;amountVnd:number;status:string;createdAt:string;bookings:Array<{id:string;startAt:string;status:string}>;transactions:Array<{id:string;status:string;responseCode?:string}>};
export function PaymentStatusPanel({orderId}:{orderId:string}) {
 const [order,setOrder]=useState<Detail|null>(null);const [error,setError]=useState("");const [loading,setLoading]=useState(false);
 async function refresh(){const r=await fetch(`/api/payments/${orderId}`,{cache:"no-store"});const d=await r.json();if(!r.ok){setError(d.error||"Không tải được đơn hàng");return;}setOrder(d.order);}
 useEffect(()=>{void refresh();const t=setInterval(()=>{void refresh();},5000);return ()=>clearInterval(t);},[orderId]);
 async function pay(){setLoading(true);setError("");try{const r=await fetch("/api/payments/create",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({orderId})});const d=await r.json();if(!r.ok||!d.url){setError(d.error||"Không tạo được liên kết thanh toán");return;}window.location.assign(d.url);}catch{setError("Không thể kết nối máy chủ");}finally{setLoading(false);}}
 const fmt=(v:number)=>new Intl.NumberFormat("vi-VN").format(v)+"đ";
 return <div className="space-y-5 rounded-2xl border border-violet-200 bg-white p-6 shadow-sm text-slate-900">
   <h2 className="text-xl font-extrabold">Thanh toán buổi mentoring</h2>
   {!order?<p>Đang tải đơn hàng...</p>:<>
     <div className="rounded-xl border border-violet-100 bg-violet-50 p-4"><div className="text-sm text-violet-800">Tổng tiền</div><strong className="text-2xl text-violet-800">{fmt(order.amountVnd)}</strong><div className="mt-2 text-sm">Trạng thái: <strong>{order.status==="PAID"?"Đã thanh toán":order.status==="PENDING"?"Chờ thanh toán":order.status}</strong></div></div>
     {order.bookings.map(b=><div key={b.id} className="rounded-lg border border-slate-200 p-3 text-sm"><div>{new Date(b.startAt).toLocaleString("vi-VN",{timeZone:"Asia/Ho_Chi_Minh"})}</div><div className="text-slate-600">Buổi học: {b.status}</div></div>)}
     {order.status==="PENDING"?<><p className="text-sm text-amber-800">Chỉ xác nhận lịch sau khi nhận IPN hợp lệ từ VNPAY. Nếu vừa thanh toán, vui lòng đợi hệ thống cập nhật.</p><button onClick={pay} disabled={loading} className="rounded-xl bg-violet-700 px-5 py-3 font-semibold text-white enabled:hover:bg-violet-800 mm-solid-disabled">{loading?"Đang mở VNPAY...":"Tiếp tục thanh toán VNPAY"}</button></>:<p className="text-sm text-emerald-700">{order.status==="PAID"?"Thanh toán đã được xác nhận thành công.":"Đơn hàng không còn chờ thanh toán."}</p>}
   </>}
   {error&&<p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
   <a href="/mentee/orders" className="block text-sm font-semibold text-violet-700 underline">Xem các buổi học của tôi</a>
 </div>;
}

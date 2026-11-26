"use client";
import { useEffect, useState } from "react";
type Price = { duration: 30 | 60; amountVnd: number; isActive: boolean };
const initial: Price[] = [{ duration: 30, amountVnd: 70000, isActive: true }, { duration: 60, amountVnd: 120000, isActive: true }];
export function MentorPricingForm() {
 const [prices, setPrices] = useState<Price[]>(initial);
 const [busy, setBusy] = useState(false);
 const [message, setMessage] = useState("");
 useEffect(() => { fetch("/api/mentor/pricing").then(r => r.json()).then(data => { if (Array.isArray(data.prices) && data.prices.length) setPrices(initial.map(p => data.prices.find((x: Price) => x.duration === p.duration) ?? p)); }).catch(() => setMessage("Không tải được bảng giá.")); }, []);
 function patch(duration: number, value: Partial<Price>) { setPrices(prev => prev.map(p => p.duration === duration ? { ...p, ...value } : p)); }
 async function save(e: React.FormEvent) { e.preventDefault(); setBusy(true); setMessage(""); try { const res = await fetch("/api/mentor/pricing", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ prices }) }); const json = await res.json(); setMessage(json.message ?? json.error ?? "Có lỗi xảy ra."); } catch { setMessage("Không thể kết nối đến máy chủ."); } finally { setBusy(false); } }
 return <form onSubmit={save} className="space-y-5">
  {prices.map(p => <div key={p.duration} className="rounded-xl border border-slate-200 p-4 space-y-3">
   <h2 className="text-lg font-semibold">Buổi học {p.duration} phút</h2>
   <label className="block text-[15px]">Giá (VND)</label>
   <input type="number" min="30000" max="2000000" step="1000" required value={p.amountVnd} onChange={e => patch(p.duration, { amountVnd: Number(e.target.value) })} className="w-full rounded-lg border border-slate-300 p-3" />
   <label className="flex items-center gap-2"><input type="checkbox" checked={p.isActive} onChange={e => patch(p.duration, { isActive: e.target.checked })} /> Cho phép đặt buổi {p.duration} phút</label>
  </div>)}
  <p className="text-[15px] text-slate-600">Giá dùng để hiển thị trong Marketplace. Thanh toán VNPAY Sandbox sẽ được triển khai ở giai đoạn Booking.</p>
  {message && <p role="status" className="rounded-lg bg-slate-100 p-3">{message}</p>}
  <button disabled={busy} className="rounded-lg bg-blue-700 px-6 py-3 font-semibold text-white disabled:opacity-50">{busy ? "Đang lưu..." : "Lưu bảng giá"}</button>
 </form>;
}

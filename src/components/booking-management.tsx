"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

type Item = { id: string; startAt: string; duration: number; status: string; mentee: { fullName: string }; mentor?: { fullName: string } };
type Counts = { totalBookings: number; confirmedBookings: number; completedBookings: number; cancelledBookings: number };
const dateFmt = (s: string) => new Date(s).toLocaleDateString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", day: "2-digit", month: "2-digit", year: "numeric" });
const timeFmt = (s: string) => new Date(s).toLocaleTimeString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", hour: "2-digit", minute: "2-digit", hour12: false });
const labels: Record<string, string> = { CONFIRMED: "Đã xác nhận", COMPLETED: "Hoàn thành", CANCELLED: "Đã hủy", PENDING_PAYMENT: "Lịch cũ – chưa xác nhận", EXPIRED: "Hết hạn" };
const statusClass: Record<string, string> = {
  CONFIRMED: "border-emerald-200 bg-emerald-50 text-emerald-800",
  COMPLETED: "border-[#D7C8F7] bg-[#F2EDFF] text-[#6749B8]",
  CANCELLED: "border-rose-200 bg-rose-50 text-rose-800",
  PENDING_PAYMENT: "border-amber-200 bg-amber-50 text-amber-800",
  EXPIRED: "border-[#DED7E9] bg-[#F8F6FB] text-[#625875]",
};
const filters = [["ALL", "Tất cả"], ["CONFIRMED", "Đã xác nhận"], ["COMPLETED", "Hoàn thành"], ["CANCELLED", "Đã hủy"]];

export function BookingManagement({ role }: { role: "MENTOR" | "ADMIN" }) {
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("ALL");
  const [query, setQuery] = useState("");
  const [counts, setCounts] = useState<Counts | null>(null);
  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const res = await fetch(role === "ADMIN" ? "/api/admin/bookings" : "/api/mentor/sessions", { cache: "no-store" });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Không tải được lịch");
      setItems(Array.isArray(json.bookings) ? json.bookings : []);
      if (role === "ADMIN") setCounts({ totalBookings: json.totalBookings ?? 0, confirmedBookings: json.confirmedBookings ?? 0, completedBookings: json.completedBookings ?? 0, cancelledBookings: json.cancelledBookings ?? 0 });
    } catch (e) { setError(e instanceof Error ? e.message : "Lỗi kết nối"); }
    finally { setLoading(false); }
  }, [role]);
  useEffect(() => { void load(); }, [load]);
  const shown = useMemo(() => items.filter(b => {
    const matchesStatus = filter === "ALL" || b.status === filter;
    const search = query.trim().toLocaleLowerCase("vi-VN");
    const matchesSearch = `${b.mentee?.fullName ?? ""} ${b.mentor?.fullName ?? ""} ${b.id}`.toLocaleLowerCase("vi-VN").includes(search);
    return matchesStatus && matchesSearch;
  }), [items, filter, query]);
  const statItems = counts ? [
    { label: "Tổng buổi học", value: counts.totalBookings, symbol: "◈", color: "text-[#6546BB]" },
    { label: "Đã xác nhận", value: counts.confirmedBookings, symbol: "✓", color: "text-emerald-700" },
    { label: "Hoàn thành", value: counts.completedBookings, symbol: "★", color: "text-[#6546BB]" },
    { label: "Đã hủy", value: counts.cancelledBookings, symbol: "×", color: "text-rose-700" },
  ] : [];

  return <section className="space-y-6 pb-8 text-[#2B223D]">
    <header className="relative overflow-hidden rounded-[26px] border border-[#DCCFF3] bg-gradient-to-r from-[#EEE8FF] via-[#F9F6FF] to-white px-6 py-7 shadow-[0_14px_34px_rgba(78,53,137,.10)] sm:px-8">
      <div aria-hidden="true" className="pointer-events-none absolute -right-14 -top-16 size-48 rounded-full border-[30px] border-white/45" />
      <div className="relative flex flex-wrap items-center justify-between gap-4"><div><p className="text-[12px] font-extrabold uppercase tracking-[.15em] text-[#6C4FC1]">{role === "ADMIN" ? "ADMIN · QUẢN LÝ BUỔI HỌC" : "MENTOR · LỊCH DẠY"}</p><h1 className="mt-2 text-[28px] font-extrabold tracking-tight text-[#251B3A] sm:text-[32px]">{role === "ADMIN" ? "Quản lý lịch học" : "Lịch dạy của tôi"}</h1><p className="mt-2 text-[15px] leading-7 text-[#51475F]">{role === "ADMIN" ? "Theo dõi các buổi học và trạng thái xác nhận, hoàn thành, hủy lịch." : "Xem các buổi học đã đặt và theo dõi trạng thái của từng buổi."}</p></div><button type="button" onClick={() => void load()} className="mm-btn-secondary shrink-0">↻ Tải lại</button></div>
    </header>

    {counts && <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{statItems.map(item => <div key={item.label} className="rounded-[20px] border border-[#DED4ED] bg-white p-4 shadow-[0_10px_25px_rgba(74,57,128,.07)] sm:p-5"><div className="flex items-start justify-between gap-2"><p className="text-[13px] font-extrabold text-[#5A5068]">{item.label}</p><span className="grid size-9 shrink-0 place-items-center rounded-xl border border-[#E6DDF5] bg-[#F7F3FF] text-lg font-extrabold text-[#7051C7]">{item.symbol}</span></div><p className={`mt-3 text-3xl font-extrabold tabular-nums ${item.color}`}>{item.value}</p></div>)}</div>}

    <div className="rounded-[22px] border border-[#DCD1EC] bg-white p-5 shadow-[0_10px_26px_rgba(74,57,128,.07)] sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="text-[18px] font-extrabold text-[#291F3F]">Danh sách buổi học</h2><p className="mt-1 text-[14px] text-[#5C526B]">Lọc trạng thái hoặc tìm theo người tham gia.</p></div><span className="rounded-full border border-[#DBCEF5] bg-[#F4EFFF] px-3 py-1.5 text-[13px] font-extrabold text-[#6446B7]">{shown.length} kết quả</span></div>
      <div className="mt-5 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between"><label className="block w-full max-w-lg space-y-2"><span className="text-[14px] font-bold text-[#3E3158]">Tìm theo tên Mentor / Mentee</span><input className="mm-input" value={query} onChange={e => setQuery(e.target.value)} placeholder="Nhập tên người tham gia..." /></label><div className="flex flex-wrap gap-2" role="group" aria-label="Lọc trạng thái buổi học">{filters.map(([value, label]) => <button key={value} type="button" aria-pressed={filter === value} onClick={() => setFilter(value)} className={`min-h-10 rounded-xl border px-3.5 py-2 text-[13px] font-extrabold transition-all ${filter === value ? "border-[#7050CA] bg-[#7356D8] text-white shadow-[0_7px_16px_rgba(115,86,216,.18)]" : "border-[#DDD2EB] bg-white text-[#5E536F] hover:border-[#C7B4EC] hover:bg-[#F8F5FF]"}`}>{label}</button>)}</div></div>
    </div>

    {loading && <div className="space-y-3">{[1, 2, 3].map(i => <div key={i} className="h-20 animate-pulse rounded-2xl border border-[#E3DBF0] bg-[#F4F0FC]" />)}</div>}
    {error && <p role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-[14px] font-semibold text-rose-800">{error}</p>}
    {!loading && !error && shown.length === 0 && <div className="rounded-[22px] border border-dashed border-[#D7CAEB] bg-white p-10 text-center"><p className="text-lg font-extrabold text-[#2B2240]">Chưa có buổi học phù hợp</p><p className="mt-2 text-[14px] text-[#5C526B]">Thử thay đổi từ khóa hoặc bộ lọc trạng thái.</p><button type="button" className="mm-btn-secondary mt-5" onClick={() => {setQuery("");setFilter("ALL");}}>Xóa bộ lọc</button></div>}
    {!loading && !error && shown.length > 0 && <div className="overflow-hidden rounded-[22px] border border-[#DDD2EE] bg-white shadow-[0_12px_30px_rgba(74,57,128,.08)]"><div className="overflow-x-auto"><table className="w-full min-w-[660px] text-left text-[14px]"><thead className="border-b border-[#E7DEF2] bg-[#F7F3FF]"><tr><th className="px-5 py-4 text-[12px] font-extrabold uppercase tracking-[.06em] text-[#5E4C7A]">Thời gian</th><th className="px-5 py-4 text-[12px] font-extrabold uppercase tracking-[.06em] text-[#5E4C7A]">Mentee</th>{role === "ADMIN" && <th className="px-5 py-4 text-[12px] font-extrabold uppercase tracking-[.06em] text-[#5E4C7A]">Mentor</th>}<th className="px-5 py-4 text-[12px] font-extrabold uppercase tracking-[.06em] text-[#5E4C7A]">Thời lượng</th><th className="px-5 py-4 text-[12px] font-extrabold uppercase tracking-[.06em] text-[#5E4C7A]">Trạng thái</th></tr></thead><tbody className="divide-y divide-[#EEE9F5]">{shown.map(b => <tr key={b.id} className="transition-colors hover:bg-[#FCFAFF]"><td className="px-5 py-4"><p className="font-extrabold text-[#2D2342]">{dateFmt(b.startAt)}</p><p className="mt-1 text-[13px] font-bold text-[#7559B9]">{timeFmt(b.startAt)}</p></td><td className="px-5 py-4 font-bold text-[#3E3251]">{b.mentee?.fullName ?? "—"}</td>{role === "ADMIN" && <td className="px-5 py-4 font-bold text-[#3E3251]">{b.mentor?.fullName ?? "—"}</td>}<td className="px-5 py-4 text-[#584F66]">{b.duration} phút</td><td className="px-5 py-4"><span className={`inline-flex whitespace-nowrap rounded-full border px-3 py-1.5 text-[12px] font-extrabold ${statusClass[b.status] ?? statusClass.EXPIRED}`}>{labels[b.status] ?? b.status}</span></td></tr>)}</tbody></table></div><div className="border-t border-[#EEE8F5] bg-[#FCFBFF] px-5 py-3 text-[12px] font-semibold text-[#6A5E7A]">Đang hiển thị {shown.length} trên {items.length} buổi học</div></div>}
  </section>;
}

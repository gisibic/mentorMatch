"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

type BookingStatus = "CONFIRMED" | "COMPLETED" | "CANCELLED" | "PENDING_PAYMENT" | "EXPIRED" | string;
type Session = {
  id: string;
  startAt: string;
  endAt: string;
  duration: number;
  status: BookingStatus;
  createdAt: string;
  updatedAt: string;
  mentee: {
    id: string;
    fullName: string;
    email: string;
    mentee: { currentLevel: string; learningGoal: string | null } | null;
  };
};

const TZ = "Asia/Ho_Chi_Minh";
const fmtDay = new Intl.DateTimeFormat("vi-VN", { timeZone: TZ, weekday: "long", day: "2-digit", month: "2-digit", year: "numeric" });
const fmtShort = new Intl.DateTimeFormat("vi-VN", { timeZone: TZ, day: "2-digit", month: "2-digit" });
const fmtHour = new Intl.DateTimeFormat("vi-VN", { timeZone: TZ, hour: "2-digit", minute: "2-digit", hour12: false });
const dateKey = (date: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(date);
const dateMs = (date: string) => new Date(`${date}T00:00:00+07:00`).getTime();
const shiftDate = (key: string, days: number) => dateKey(new Date(dateMs(key) + days * 86400000));
const startOfWeek = (key: string) => { const weekday = new Date(dateMs(key)).getUTCDay(); return shiftDate(key, -((weekday + 6) % 7)); };
const isActive = (status: string) => status === "CONFIRMED";
const statusMeta: Record<string, { label: string; classes: string }> = {
  CONFIRMED: { label: "Đã xác nhận", classes: "bg-emerald-50 text-emerald-700 ring-emerald-200" },
  COMPLETED: { label: "Hoàn thành", classes: "bg-blue-50 text-blue-700 ring-blue-200" },
  CANCELLED: { label: "Đã hủy", classes: "bg-rose-50 text-rose-700 ring-rose-200" },
  PENDING_PAYMENT: { label: "Lịch cũ – chưa xác nhận", classes: "bg-amber-50 text-amber-700 ring-amber-200" },
  EXPIRED: { label: "Hết hạn", classes: "bg-slate-100 text-slate-600 ring-slate-200" },
};
const dateOf = (value: string) => dateKey(new Date(value));
const nowDate = () => dateKey(new Date());
function Status({ value, startAt, endAt }: { value: string; startAt?: string; endAt?: string }) {
  const now = Date.now();
  const visualStatus = value === "CONFIRMED" && startAt && endAt && Date.parse(startAt) <= now
    ? (Date.parse(endAt) > now ? "IN_PROGRESS" : "AWAITING_COMPLETION") : value;
  const s = visualStatus === "IN_PROGRESS"
    ? { label: "Đang diễn ra", classes: "bg-violet-50 text-violet-700 ring-violet-200" }
    : visualStatus === "AWAITING_COMPLETION"
      ? { label: "Chờ xác nhận hoàn thành", classes: "bg-amber-50 text-amber-700 ring-amber-200" }
      : statusMeta[visualStatus] ?? { label: value, classes: "bg-slate-100 text-slate-600 ring-slate-200" };
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-[13px] font-semibold ring-1 ring-inset ${s.classes}`}>{s.label}</span>;
}
function Metric({ title, value, note }: { title: string; value: number; note: string }) {
  return <div className="rounded-2xl border border-[#DDD2EE] bg-white p-4 shadow-[0_10px_26px_rgba(74,57,128,.08)] sm:p-5"><p className="text-[15px] text-[#5B526C]">{title}</p><p className="mt-2 text-3xl font-bold tracking-tight text-[#251D37]">{value}</p><p className="mt-1 text-[13px] text-[#5B526C]">{note}</p></div>;
}
export function MentorSessionsDashboard() {
  const [items, setItems] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("ALL");
  const [search, setSearch] = useState("");
  const [view, setView] = useState<"week" | "list">("week");
  const [week, setWeek] = useState(() => startOfWeek(nowDate()));
  const [range, setRange] = useState<"all" | "upcoming" | "past">("all");
  const [selected, setSelected] = useState<Session | null>(null);
  const [page, setPage] = useState(1);
  const [actionBusy, setActionBusy] = useState(false);
  const [actionError, setActionError] = useState("");
  const [actionMessage, setActionMessage] = useState("");

  async function changeStatus(item: Session, action: "COMPLETE" | "CANCEL") {
    if (actionBusy) return;
    if (!window.confirm(action === "COMPLETE" ? `Xác nhận đã hoàn thành buổi học với ${item.mentee.fullName}?` : `Hủy buổi học với ${item.mentee.fullName}? Buổi học phải còn ít nhất 12 tiếng.`)) return;
    setActionBusy(true); setActionError(""); setActionMessage("");
    try {
      const response = await fetch(`/api/bookings/${item.id}/status`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action }) });
      const data: { error?: string; message?: string } = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Không thể cập nhật buổi học.");
      const newStatus = action === "COMPLETE" ? "COMPLETED" : "CANCELLED";
      setItems(current => current.map(s => s.id === item.id ? { ...s, status: newStatus } : s));
      setSelected(prev => prev?.id === item.id ? { ...prev, status: newStatus } : prev);
      setActionMessage(data.message ?? "Đã cập nhật buổi học.");
      void reload();
    } catch (e) { setActionError(e instanceof Error ? e.message : "Không thể cập nhật buổi học."); }
    finally { setActionBusy(false); }
  }

  const reload = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const response = await fetch("/api/mentor/sessions", { cache: "no-store" });
      const payload: { bookings?: Session[]; error?: string } = await response.json();
      if (!response.ok) throw new Error(payload.error || "Không thể tải lịch dạy");
      setItems(payload.bookings ?? []);
    } catch (e) { setError(e instanceof Error ? e.message : "Lỗi kết nối"); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { void reload(); }, [reload]);
  useEffect(() => { setPage(1); }, [status, search, range, view]);

  const today = nowDate();
  const metrics = useMemo(() => ({
    upcoming: items.filter(s => isActive(s.status) && new Date(s.startAt).getTime() >= Date.now()).length,
    today: items.filter(s => isActive(s.status) && dateOf(s.startAt) === today).length,
    completed: items.filter(s => s.status === "COMPLETED").length,
    total: items.length,
  }), [items, today]);
  const filtered = useMemo(() => items.filter(s => {
    const text = `${s.mentee.fullName} ${s.mentee.email} ${s.id}`.toLocaleLowerCase("vi");
    const t = new Date(s.startAt).getTime();
    return (status === "ALL" || s.status === status)
      && (!search || text.includes(search.trim().toLocaleLowerCase("vi")))
      && (range === "all" || (range === "upcoming" ? t >= Date.now() : t < Date.now()));
  }).sort((a, b) => new Date(a.startAt).getTime() - new Date(b.startAt).getTime()), [items, status, search, range]);
  const days = useMemo(() => Array.from({ length: 7 }, (_, n) => shiftDate(week, n)), [week]);
  const thisWeek = filtered.filter(s => dateOf(s.startAt) >= week && dateOf(s.startAt) <= days[6]);
  const pageSize = 12;
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const pageItems = filtered.slice((page - 1) * pageSize, page * pageSize);
  const todayAndWeek = days.map(d => ({ date: d, list: thisWeek.filter(s => dateOf(s.startAt) === d) }));

  return <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 text-[#251D37] sm:px-6 lg:py-9">
    <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
      <div><p className="text-[13px] font-bold uppercase tracking-[0.17em] text-[#7356D8]">MENTOR WORKSPACE</p><h1 className="mt-1 text-3xl font-bold tracking-tight">Lịch dạy của tôi</h1><p className="mt-2 text-[15px] text-slate-500">Theo dõi lịch học, học viên và trạng thái từng buổi — tất cả trên một trang.</p></div>
      <button type="button" onClick={() => void reload()} disabled={loading} className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-[15px] font-semibold shadow-sm hover:bg-slate-50 disabled:opacity-60">↻ {loading ? "Đang tải..." : "Làm mới lịch"}</button>
    </header>

    {actionMessage && <div role="status" className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 font-semibold text-emerald-800">{actionMessage}</div>}
    {error && <div role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-[15px] text-rose-700">{error}<button onClick={() => void reload()} className="ml-3 font-bold underline">Thử lại</button></div>}
    <section className="grid grid-cols-2 gap-3 lg:grid-cols-4" aria-label="Thống kê lịch dạy">
      <Metric title="Sắp diễn ra" value={metrics.upcoming} note="Buổi đã xác nhận từ hiện tại" />
      <Metric title="Hôm nay" value={metrics.today} note="Buổi đã xác nhận trong ngày" />
      <Metric title="Hoàn thành" value={metrics.completed} note="Buổi có trạng thái hoàn thành" />
      <Metric title="Tổng số buổi" value={metrics.total} note="Bao gồm mọi trạng thái" />
    </section>

    <section className="rounded-2xl border border-[#DDD2EE] bg-white p-4 shadow-[0_10px_26px_rgba(74,57,128,.08)] sm:p-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end">
        <div className="flex-1"><label htmlFor="session-search" className="mb-1.5 block text-[15px] font-medium">Tìm buổi học</label><input id="session-search" value={search} onChange={e => setSearch(e.target.value)} placeholder="Tên Mentee, email hoặc mã buổi..." className="min-h-11 w-full rounded-xl border border-slate-200 px-3 text-[15px] outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" /></div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:flex">
          <div><label htmlFor="session-status" className="mb-1.5 block text-[15px] font-medium">Trạng thái</label><select id="session-status" value={status} onChange={e => setStatus(e.target.value)} className="min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-[15px]"><option value="ALL">Tất cả</option><option value="CONFIRMED">Đã xác nhận</option><option value="COMPLETED">Hoàn thành</option><option value="CANCELLED">Đã hủy</option><option value="PENDING_PAYMENT">Lịch cũ chưa xác nhận</option><option value="EXPIRED">Hết hạn</option></select></div>
          <div><label htmlFor="session-time" className="mb-1.5 block text-[15px] font-medium">Thời gian</label><select id="session-time" value={range} onChange={e => setRange(e.target.value as typeof range)} className="min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-[15px]"><option value="all">Tất cả thời gian</option><option value="upcoming">Sắp tới</option><option value="past">Đã qua</option></select></div>
          <div className="col-span-2 flex items-end sm:col-span-1"><button type="button" onClick={() => { setStatus("ALL"); setRange("all"); setSearch(""); setWeek(startOfWeek(nowDate())); }} className="min-h-11 w-full rounded-xl border px-4 text-[15px] font-medium hover:bg-slate-50">Xóa bộ lọc</button></div>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t pt-4"><p className="text-[15px] text-slate-500">Tìm thấy <strong className="text-slate-900">{filtered.length}</strong> buổi học</p><div className="inline-flex rounded-xl bg-slate-100 p-1"><button type="button" onClick={() => setView("week")} className={`rounded-lg px-4 py-2 text-[15px] font-semibold ${view === "week" ? "bg-white shadow-sm" : "text-slate-600"}`}>Lịch tuần</button><button type="button" onClick={() => setView("list")} className={`rounded-lg px-4 py-2 text-[15px] font-semibold ${view === "list" ? "bg-white shadow-sm" : "text-slate-600"}`}>Danh sách</button></div></div>
    </section>

    {loading ? <div className="rounded-2xl border bg-white p-10 text-center text-slate-500">Đang đồng bộ lịch từ database...</div> : !error && view === "week" ? <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b p-4 sm:p-5"><div><h2 className="font-bold">Lịch dạy theo tuần</h2><p className="mt-1 text-[13px] text-slate-500">{fmtShort.format(new Date(dateMs(week)))} – {fmtDay.format(new Date(dateMs(days[6])))}</p></div><div className="flex items-center gap-2"><button type="button" aria-label="Tuần trước" onClick={() => setWeek(w => shiftDate(w, -7))} className="rounded-lg border px-3 py-2 hover:bg-slate-50">←</button><button type="button" onClick={() => setWeek(startOfWeek(nowDate()))} className="rounded-lg border px-3 py-2 text-[15px] hover:bg-slate-50">Tuần này</button><button type="button" aria-label="Tuần sau" onClick={() => setWeek(w => shiftDate(w, 7))} className="rounded-lg border px-3 py-2 hover:bg-slate-50">→</button></div></div>
      <div className="grid grid-cols-1 gap-px bg-slate-200 md:grid-cols-7">{todayAndWeek.map(({date, list}, index) => <div key={date} className="min-h-44 bg-white p-3"><div className={`mb-3 flex items-center justify-between rounded-lg px-2 py-1 text-[13px] font-bold ${date === today ? "bg-blue-600 text-white" : "bg-slate-50 text-slate-700"}`}><span>{["T2","T3","T4","T5","T6","T7","CN"][index]}</span><span>{fmtShort.format(new Date(dateMs(date)))}</span></div>{list.length === 0 ? <p className="pt-5 text-center text-[13px] text-slate-600">Không có lịch</p> : <div className="space-y-2">{list.map(s => <button type="button" key={s.id} onClick={() => setSelected(s)} className="w-full rounded-xl border border-blue-100 bg-blue-50 p-2.5 text-left hover:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-400"><p className="text-[13px] font-bold text-blue-900">{fmtHour.format(new Date(s.startAt))}–{fmtHour.format(new Date(s.endAt))}</p><p className="mt-1 truncate text-[13px] font-medium text-slate-800">{s.mentee.fullName}</p><p className="mt-1 text-[12px] text-slate-500">{(s.status === "CONFIRMED" && Date.parse(s.startAt) <= Date.now() ? (Date.parse(s.endAt) > Date.now() ? "Đang diễn ra" : "Chờ xác nhận") : statusMeta[s.status]?.label ?? s.status)}</p></button>)}</div>}</div>)}</div>
    </section> : !error && <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"><div className="border-b p-4 sm:p-5"><h2 className="font-bold">Danh sách buổi học</h2><p className="mt-1 text-[13px] text-slate-500">Sắp xếp từ buổi sớm nhất đến muộn nhất</p></div>{pageItems.length ? <><div className="divide-y divide-slate-100">{pageItems.map(s => <button type="button" key={s.id} onClick={() => setSelected(s)} className="flex w-full flex-col gap-3 p-4 text-left hover:bg-slate-50 sm:flex-row sm:items-center sm:justify-between sm:p-5"><div className="flex min-w-0 items-start gap-3"><div className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-xl bg-blue-50 text-[13px] font-bold text-blue-700"><span>{fmtShort.format(new Date(s.startAt)).split("/")[0]}</span><span>Tháng {fmtShort.format(new Date(s.startAt)).split("/")[1]}</span></div><div className="min-w-0"><p className="font-semibold">{s.mentee.fullName}</p><p className="mt-1 text-[15px] text-slate-600">{fmtDay.format(new Date(s.startAt))} · {fmtHour.format(new Date(s.startAt))} – {fmtHour.format(new Date(s.endAt))}</p><p className="mt-1 text-[13px] text-slate-500">{s.duration} phút · {s.mentee.email}</p></div></div><div className="flex items-center gap-3 pl-15 sm:pl-0"><Status value={s.status} startAt={s.startAt} endAt={s.endAt}/><span className="text-[13px] font-semibold text-blue-600">Chi tiết →</span></div></button>)}</div><div className="flex items-center justify-between border-t px-4 py-3 text-[15px]"><span className="text-slate-500">Trang {page}/{totalPages}</span><div className="flex gap-2"><button type="button" disabled={page === 1} onClick={() => setPage(p => p - 1)} className="rounded-lg border px-3 py-2 disabled:opacity-40">Trước</button><button type="button" disabled={page >= totalPages} onClick={() => setPage(p => p + 1)} className="rounded-lg border px-3 py-2 disabled:opacity-40">Sau</button></div></div></> : <div className="p-10 text-center text-[15px] text-slate-500">Không có buổi học khớp bộ lọc.</div>}</section>}

    {!loading && !error && view === "week" && thisWeek.length === 0 && <p className="text-center text-[15px] text-slate-500">Bạn có thể chuyển tuần khác hoặc chọn “Danh sách” để xem tất cả buổi học.</p>}
    <p className="text-[13px] text-slate-500">Giờ hiển thị theo múi giờ Việt Nam (UTC+7). Trạng thái được lấy từ Booking; hệ thống không tự chuyển “Đã xác nhận” thành “Hoàn thành” chỉ vì buổi học đã qua.</p>

    {selected && <div role="presentation" className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-3" onMouseDown={e => { if (e.target === e.currentTarget) setSelected(null); }}><section role="dialog" aria-modal="true" aria-labelledby="session-detail-title" className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl bg-white p-5 shadow-2xl sm:p-7"><div className="flex items-start justify-between gap-3"><div><p className="text-[13px] font-bold uppercase tracking-widest text-blue-600">Chi tiết buổi học</p><h2 id="session-detail-title" className="mt-1 text-2xl font-bold">{selected.mentee.fullName}</h2></div><button type="button" onClick={() => setSelected(null)} aria-label="Đóng chi tiết" className="rounded-lg border px-3 py-2 text-lg">×</button></div><div className="mt-4"><Status value={selected.status} startAt={selected.startAt} endAt={selected.endAt}/></div><dl className="mt-5 divide-y divide-slate-100 text-[15px]">{[
      ["Ngày học", fmtDay.format(new Date(selected.startAt))],
      ["Giờ bắt đầu", fmtHour.format(new Date(selected.startAt))],
      ["Giờ kết thúc", fmtHour.format(new Date(selected.endAt))],
      ["Thời lượng", `${selected.duration} phút`],
      ["Học viên", selected.mentee.fullName],
      ["Email học viên", selected.mentee.email],
      ["Trình độ học viên", selected.mentee.mentee?.currentLevel || "Chưa cập nhật"],
      ["Mục tiêu học tập", selected.mentee.mentee?.learningGoal || "Chưa cập nhật"],
      ["Mã buổi học", selected.id],
      ["Ngày đặt lịch", fmtDay.format(new Date(selected.createdAt))],
    ].map(([key,value]) => <div key={key} className="grid grid-cols-3 gap-3 py-3"><dt className="text-slate-500">{key}</dt><dd className="col-span-2 break-words font-medium text-[#251D37]">{value}</dd></div>)}</dl>
    {actionError && <div role="alert" className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-[14px] text-rose-700">{actionError}</div>}
    {selected.status === "CONFIRMED" && <div className="mt-5 flex flex-wrap gap-3 border-t border-[#E8E0F5] pt-5">
      {new Date(selected.endAt).getTime() <= Date.now() && <button type="button" disabled={actionBusy} onClick={() => void changeStatus(selected, "COMPLETE")} className="mm-btn-primary disabled:opacity-50">{actionBusy ? "Đang lưu..." : "✓ Xác nhận hoàn thành"}</button>}
      {new Date(selected.startAt).getTime() - Date.now() >= 12 * 60 * 60 * 1000 && <button type="button" disabled={actionBusy} onClick={() => void changeStatus(selected, "CANCEL")} className="min-h-11 rounded-xl border border-rose-300 bg-white px-5 text-[15px] font-bold text-rose-700 hover:bg-rose-50 disabled:opacity-50">Hủy buổi học</button>}
      {Date.now() >= new Date(selected.startAt).getTime() && Date.now() < new Date(selected.endAt).getTime() && <p className="text-[14px] font-semibold text-[#675489]">Buổi học đang diễn ra. Nút Hoàn thành xuất hiện khi đến giờ kết thúc.</p>}
    </div>}
    <div className="mt-5 rounded-xl bg-slate-50 p-3 text-[13px] text-slate-600">Thông tin lịch dạy lấy trực tiếp từ Booking và hồ sơ Mentee. Chưa có trường link phòng học hoặc ghi chú buổi học trong schema hiện tại.</div><button type="button" onClick={() => setSelected(null)} className="mt-5 w-full rounded-xl bg-[#7356D8] px-4 py-3 text-[15px] font-bold text-white">Đóng</button></section></div>}
  </main>;
}

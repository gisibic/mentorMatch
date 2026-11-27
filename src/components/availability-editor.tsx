"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

type AvailabilityWindow = { date: string; startMin: number; endMin: number };
type Period = "week" | "month" | "nextMonth" | "custom";
type Mode = "add" | "replace";

const fmt = (n: number) => `${String(Math.floor(n / 60)).padStart(2, "0")}:${String(n % 60).padStart(2, "0")}`;
const monthOf = (date: string) => date.slice(0, 7);
const shiftMonth = (month: string, n: number) => {
  const [year, m] = month.split("-").map(Number);
  return new Date(Date.UTC(year, m - 1 + n, 1)).toISOString().slice(0, 7);
};
const monthLast = (month: string) => {
  const [year, m] = month.split("-").map(Number);
  return new Date(Date.UTC(year, m, 0)).toISOString().slice(0, 10);
};
const addDays = (date: string, n: number) => {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};
const weekday = (date: string) => (new Date(`${date}T00:00:00Z`).getUTCDay() + 6) % 7;
const todayVN = () => {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Ho_Chi_Minh", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date());
  const part = (type: string) => parts.find(p => p.type === type)?.value ?? "";
  return `${part("year")}-${part("month")}-${part("day")}`;
};
const dayLabel = (date: string) => new Date(`${date}T12:00:00Z`).toLocaleDateString("vi-VN", { weekday: "long", day: "numeric", month: "numeric", year: "numeric", timeZone: "Asia/Ho_Chi_Minh" });
const shortDate = (date: string) => `${date.slice(8, 10)}/${date.slice(5, 7)}`;
const validDate = (date: string) => /^\d{4}-\d{2}-\d{2}$/.test(date) && !Number.isNaN(Date.parse(`${date}T00:00:00Z`));
const monthCells = (month: string) => {
  const firstDate = `${month}-01`;
  const count = Number(monthLast(month).slice(-2));
  return [...Array.from({ length: weekday(firstDate) }, () => ""), ...Array.from({ length: count }, (_, i) => `${month}-${String(i + 1).padStart(2, "0")}`)];
};
const inputClass = "mt-2 block min-h-12 w-full rounded-xl border border-[#CCBFE7] bg-white px-4 py-3 text-[15px] font-semibold text-[#282039] shadow-[inset_0_1px_3px_rgba(41,29,70,.035)] outline-none transition focus:border-[#7356D8] focus:ring-[3px] focus:ring-[#E9E1FF]";
const panelClass = "rounded-[22px] border border-[#DDD2EE] bg-white p-5 shadow-[0_12px_28px_rgba(65,44,107,.08),0_2px_7px_rgba(65,44,107,.035)] sm:p-6";
const weekdaysNames = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];

function MiniIcon({ name }: { name: "calendar" | "clock" | "check" | "spark" | "alert" | "chevron-left" | "chevron-right" | "refresh" }) {
  const props = { width: 19, height: 19, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.9, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true as const };
  if (name === "calendar") return <svg {...props}><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18"/></svg>;
  if (name === "clock") return <svg {...props}><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>;
  if (name === "check") return <svg {...props}><path d="m5 12 5 5L19 7"/></svg>;
  if (name === "spark") return <svg {...props}><path d="m12 2 2.1 7L21 11l-6.9 2L12 20l-2.1-7L3 11l6.9-2L12 2Z"/></svg>;
  if (name === "alert") return <svg {...props}><path d="M12 3 2 21h20L12 3Z"/><path d="M12 9v5m0 4h.01"/></svg>;
  if (name === "refresh") return <svg {...props}><path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7"/></svg>;
  return <svg {...props}><path d={name === "chevron-left" ? "m15 18-6-6 6-6" : "m9 18 6-6-6-6"}/></svg>;
}

export function AvailabilityEditor() {
  const [month, setMonth] = useState(() => monthOf(todayVN()));
  const [rows, setRows] = useState<AvailabilityWindow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [saving, setSaving] = useState(false);
  const [period, setPeriod] = useState<Period>("week");
  const [customStart, setCustomStart] = useState(() => todayVN());
  const [customEnd, setCustomEnd] = useState(() => addDays(todayVN(), 6));
  const [weekdays, setWeekdays] = useState<number[]>([0, 1, 2, 3, 4]);
  const [startHour, setStartHour] = useState(480);
  const [endHour, setEndHour] = useState(720);
  const [mode, setMode] = useState<Mode>("add");
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const from = `${month}-01`;
      const to = monthLast(month);
      const response = await fetch(`/api/mentor/availability?from=${from}&to=${to}`, { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Không tải được lịch rảnh.");
      setRows(Array.isArray(data.slots) ? data.slots : []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Không kết nối được với máy chủ.");
    } finally {
      setLoading(false);
    }
  }, [month]);
  useEffect(() => { void load(); }, [load]);

  const today = todayVN();
  const nextMonth = shiftMonth(monthOf(today), 1);
  const startOfPeriod = period === "week" || period === "month" ? today : period === "nextMonth" ? `${nextMonth}-01` : customStart;
  const endOfPeriod = period === "week" ? addDays(today, 6) : period === "month" ? monthLast(monthOf(today)) : period === "nextMonth" ? monthLast(nextMonth) : customEnd;
  const candidateDates = useMemo(() => {
    if (!validDate(startOfPeriod) || !validDate(endOfPeriod) || startOfPeriod > endOfPeriod) return [];
    const selected: string[] = [];
    const maxDate = addDays(todayVN(), 180);
    // Detect the API's 31-day limit before trying to save.
    for (let date = startOfPeriod; date <= endOfPeriod && selected.length < 32; date = addDays(date, 1)) {
      if (date >= todayVN() && date <= maxDate && weekdays.includes(weekday(date))) selected.push(date);
    }
    return selected;
  }, [startOfPeriod, endOfPeriod, weekdays]);
  const slotCount = startHour < endHour ? (endHour - startHour) / 30 : 0;
  const valid = candidateDates.length > 0 && candidateDates.length <= 31 && startHour < endHour && endHour - startHour <= 1080;
  const slotsByDay = useMemo(() => {
    const map = new Map<string, AvailabilityWindow[]>();
    for (const row of rows) map.set(row.date, [...(map.get(row.date) ?? []), row]);
    return map;
  }, [rows]);
  const totalOpenDays = slotsByDay.size;
  const totalTimeMinutes = rows.reduce((total, slot) => total + Math.max(0, slot.endMin - slot.startMin), 0);
  const visibleSelectedDate = selectedDate?.startsWith(month) ? selectedDate : null;
  const selectedDaySlots = visibleSelectedDate ? (slotsByDay.get(visibleSelectedDate) ?? []) : [];

  async function saveBulk() {
    if (!valid || saving) return;
    const verb = mode === "add" ? "THÊM" : "THAY TOÀN BỘ";
    if (!window.confirm(`${verb} khung giờ ${fmt(startHour)}–${fmt(endHour)} cho ${candidateDates.length} ngày đã chọn?${mode === "replace" ? "\nLịch cũ của các ngày này sẽ bị thay thế nếu không có Booking cản trở." : ""}`)) return;
    setSaving(true); setError(""); setNotice("");
    try {
      const response = await fetch("/api/mentor/availability/bulk", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dates: candidateDates, slots: [{ startMin: startHour, endMin: endHour }], mode }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Không thể lưu lịch.");
      setNotice(`Đã cập nhật ${data.datesUpdated ?? candidateDates.length} ngày thành công. Lịch đã mở được cập nhật bên dưới.`);
      setMonth(monthOf(candidateDates[0]));
      if (month === monthOf(candidateDates[0])) await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Có lỗi khi lưu lịch.");
    } finally { setSaving(false); }
  }

  return <div className="space-y-6 text-[#2B223E]">
    <div className="grid gap-3 sm:grid-cols-3">
      {[{ label: "Ngày đã mở trong tháng", value: loading ? "—" : `${totalOpenDays}`, description: "Ngày có ít nhất một khung giờ", icon: "calendar" as const }, { label: "Tổng giờ đã mở", value: loading ? "—" : `${Math.round(totalTimeMinutes / 60 * 10) / 10}`, description: "Tính trên tháng đang xem", icon: "clock" as const }, { label: "Sắp áp dụng", value: `${candidateDates.length > 31 ? "31+" : candidateDates.length}`, description: "Ngày đã chọn theo bộ lọc", icon: "spark" as const }].map(item =>
        <div key={item.label} className="rounded-[20px] border border-[#DCD0EF] bg-white p-5 shadow-[0_12px_28px_rgba(65,44,107,.08),0_2px_7px_rgba(65,44,107,.035)]">
          <div className="flex items-center justify-between gap-3"><p className="text-[14px] font-bold text-[#504462]">{item.label}</p><span className="grid size-11 place-items-center rounded-2xl border border-[#E1D5FC] bg-[#F3EFFF] text-[#684BC4] shadow-[0_6px_12px_rgba(115,86,216,.08)]"><MiniIcon name={item.icon}/></span></div>
          <p className="mt-3 text-[31px] font-extrabold tracking-tight text-[#251D36] tabular-nums">{item.value}</p><p className="mt-1 text-[13px] font-medium text-[#645970]">{item.description}</p>
        </div>) }
    </div>

    <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.5fr)_minmax(310px,1fr)]">
      <section className="space-y-5">
        <div className={panelClass}>
          <div className="mb-5 flex items-center gap-3"><span className="grid size-10 place-items-center rounded-xl border border-[#E2D7FD] bg-[#F2EDFF] text-[#694CC4]"><MiniIcon name="calendar"/></span><div><h2 className="text-[20px] font-extrabold text-[#251D37]">1. Chọn khoảng ngày</h2><p className="text-[13px] font-medium text-[#645970]">Áp dụng cho nhiều ngày trong một lượt</p></div></div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">{([["week", "7 ngày tới"], ["month", "Tháng này"], ["nextMonth", "Tháng sau"], ["custom", "Tùy chỉnh"]] as const).map(([value, label]) => <button key={value} type="button" onClick={() => setPeriod(value)} aria-pressed={period === value} className={`min-h-11 rounded-xl border px-3 py-2 text-[14px] font-bold transition-all ${period === value ? "border-[#7356D8] bg-[#F1EBFF] text-[#5035A7] shadow-[0_5px_14px_rgba(115,86,216,.13)] ring-1 ring-[#BDAAF3]" : "border-[#DAD1E8] bg-white text-[#514761] hover:border-[#BFADEB] hover:shadow-sm"}`}>{label}</button>)}</div>
          {period === "custom" && <div className="mt-4 grid gap-3 sm:grid-cols-2"><label className="text-[14px] font-bold text-[#3B314B]">Từ ngày<input className={inputClass} type="date" value={customStart} onChange={e => setCustomStart(e.target.value)} /></label><label className="text-[14px] font-bold text-[#3B314B]">Đến ngày<input className={inputClass} type="date" value={customEnd} onChange={e => setCustomEnd(e.target.value)} /></label></div>}
        </div>

        <div className={panelClass}>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-[20px] font-extrabold text-[#251D37]">2. Chọn các thứ trong tuần</h2><p className="mt-1 text-[13px] font-medium text-[#645970]">Có thể chọn hoặc bỏ chọn nhiều thứ</p></div><div className="flex gap-2"><button type="button" onClick={() => setWeekdays([0,1,2,3,4])} className="rounded-lg border border-[#DACCF6] bg-[#F8F5FF] px-3 py-2 text-[12px] font-bold text-[#6446B7] hover:bg-[#F0EBFF]">T2–T6</button><button type="button" onClick={() => setWeekdays([0,1,2,3,4,5,6])} className="rounded-lg border border-[#DACCF6] bg-[#F8F5FF] px-3 py-2 text-[12px] font-bold text-[#6446B7] hover:bg-[#F0EBFF]">Cả tuần</button></div></div>
          <div className="grid grid-cols-7 gap-1.5 sm:gap-2">{weekdaysNames.map((name, i) => <button key={name} type="button" aria-pressed={weekdays.includes(i)} onClick={() => setWeekdays(old => old.includes(i) ? old.filter(x => x !== i) : [...old, i])} className={`flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-xl border text-[13px] font-bold sm:text-[15px] ${weekdays.includes(i) ? "border-[#A58CF1] bg-[#F1EAFF] text-[#5235AA] shadow-[0_5px_12px_rgba(115,86,216,.10)]" : "border-[#DED5E9] bg-white text-[#63596E] hover:border-[#C2B1EC]"}`}>{name}{weekdays.includes(i) && <span className="text-[10px] text-[#7253CF]">✓</span>}</button>)}</div>
        </div>

        <div className={panelClass}>
          <div className="mb-5 flex items-center gap-3"><span className="grid size-10 place-items-center rounded-xl border border-[#E2D7FD] bg-[#F2EDFF] text-[#694CC4]"><MiniIcon name="clock"/></span><div><h2 className="text-[20px] font-extrabold text-[#251D37]">3. Chọn khung giờ liền nhau</h2><p className="text-[13px] font-medium text-[#645970]">Mỗi khung giờ được chia thành các ô 30 phút khi lưu</p></div></div>
          <div className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-4">{([[480,720,"Buổi sáng", "08–12"],[780,1020,"Buổi chiều", "13–17"],[1080,1320,"Buổi tối", "18–22"],[480,1020,"Cả ngày", "08–17"]] as const).map(([start,end,label,hours]) => <button key={label} type="button" onClick={() => { setStartHour(start); setEndHour(end); }} className={`rounded-xl border px-3 py-3 text-left transition-all ${startHour === start && endHour === end ? "border-[#A58CF1] bg-[#F2ECFF] shadow-[0_7px_16px_rgba(115,86,216,.12)]" : "border-[#DCD3EA] bg-white hover:border-[#BEA9F1]"}`}><span className="block text-[14px] font-extrabold text-[#342746]">{label}</span><span className="mt-1 block text-[12px] font-semibold text-[#645970]">{hours}</span></button>)}</div>
          <div className="grid grid-cols-2 gap-3"><label className="text-[14px] font-bold text-[#3B314B]">Giờ bắt đầu<select className={inputClass} value={startHour} onChange={e => setStartHour(Number(e.target.value))}>{Array.from({ length: 36 }, (_, i) => 360 + i * 30).map(t => <option key={t} value={t}>{fmt(t)}</option>)}</select></label><label className="text-[14px] font-bold text-[#3B314B]">Giờ kết thúc<select className={inputClass} value={endHour} onChange={e => setEndHour(Number(e.target.value))}>{Array.from({ length: 36 }, (_, i) => 390 + i * 30).map(t => <option key={t} value={t}>{fmt(t)}</option>)}</select></label></div>
        </div>

        <div className={panelClass}>
          <div className="mb-4"><h2 className="text-[20px] font-extrabold text-[#251D37]">4. Cách áp dụng</h2><p className="mt-1 text-[13px] font-medium text-[#645970]">Chọn cách xử lý lịch đã mở trước đó</p></div>
          <div className="grid gap-3 sm:grid-cols-2"><label className={`cursor-pointer rounded-2xl border p-4 transition-all ${mode === "add" ? "border-[#A58CF1] bg-[#F4EFFF] shadow-[0_8px_18px_rgba(115,86,216,.10)]" : "border-[#DCD3EA] bg-white"}`}><span className="flex items-center gap-2"><input type="radio" name="bulkMode" checked={mode === "add"} onChange={() => setMode("add")} className="accent-[#7356D8]"/><strong className="text-[14px] text-[#2E253F]">Thêm giờ vào lịch</strong></span><span className="mt-2 block pl-5 text-[13px] leading-5 text-[#5E536D]">Giữ lịch cũ và bổ sung giờ mới</span></label><label className={`cursor-pointer rounded-2xl border p-4 transition-all ${mode === "replace" ? "border-[#E9C17B] bg-[#FFFAEE] shadow-[0_8px_18px_rgba(171,117,33,.09)]" : "border-[#DCD3EA] bg-white"}`}><span className="flex items-center gap-2"><input type="radio" name="bulkMode" checked={mode === "replace"} onChange={() => setMode("replace")} className="accent-[#7356D8]"/><strong className="text-[14px] text-[#2E253F]">Thay giờ các ngày chọn</strong></span><span className="mt-2 block pl-5 text-[13px] leading-5 text-[#5E536D]">Hệ thống bảo vệ giờ đã có Booking</span></label></div>
        </div>
      </section>

      <aside className="xl:sticky xl:top-24">
        <div className="overflow-hidden rounded-[24px] border border-[#D9CBF1] bg-white shadow-[0_18px_40px_rgba(70,48,119,.11),0_3px_10px_rgba(70,48,119,.04)]">
          <div className="border-b border-[#DFD2FA] bg-gradient-to-br from-[#EEE7FF] via-[#F7F3FF] to-white px-5 py-5 sm:px-6"><div className="flex items-center gap-2"><MiniIcon name="spark"/><h2 className="text-[20px] font-extrabold text-[#241C38]">Xem trước lịch</h2></div><p className="mt-2 text-[13px] font-medium text-[#584D68]">Kiểm tra trước khi áp dụng cho Mentor</p></div>
          <div className="space-y-5 p-5 sm:p-6">
            <div className="grid grid-cols-2 gap-3"><div className="rounded-2xl border border-[#E2D9F3] bg-[#FBF9FF] p-4"><p className="text-[13px] font-bold text-[#635572]">Số ngày được chọn</p><p className="mt-2 text-[27px] font-extrabold text-[#6547BE] tabular-nums">{candidateDates.length > 31 ? "31+" : candidateDates.length}</p></div><div className="rounded-2xl border border-[#E2D9F3] bg-[#FBF9FF] p-4"><p className="text-[13px] font-bold text-[#635572]">Ô 30 phút/ngày</p><p className="mt-2 text-[27px] font-extrabold text-[#6547BE] tabular-nums">{slotCount}</p></div></div>
            <div className="space-y-3 text-[14px]"><div className="flex items-start justify-between gap-3"><span className="font-semibold text-[#64596F]">Ngày áp dụng</span><span className="text-right font-bold text-[#332846]">{shortDate(startOfPeriod)} – {shortDate(endOfPeriod)}</span></div><div className="flex items-start justify-between gap-3"><span className="font-semibold text-[#64596F]">Khung giờ</span><span className="font-extrabold text-[#4E34A1]">{fmt(startHour)} – {fmt(endHour)}</span></div><div className="flex items-start justify-between gap-3"><span className="font-semibold text-[#64596F]">Thao tác</span><span className="text-right font-bold text-[#332846]">{mode === "add" ? "Thêm giờ" : "Thay giờ"}</span></div></div>
            <div className="border-t border-[#EEE7F7] pt-4"><h3 className="mb-3 text-[14px] font-extrabold text-[#312641]">Các ngày sẽ mở</h3><div className="flex max-h-48 flex-wrap gap-2 overflow-y-auto">{candidateDates.map(date => <span key={date} className="rounded-lg border border-[#E1D6F7] bg-[#F7F3FF] px-2.5 py-1.5 text-[13px] font-bold text-[#6244B4]">{shortDate(date)}</span>)}</div>{candidateDates.length === 0 && <p className="text-[13px] leading-6 text-[#9C3939]">Không có ngày phù hợp. Hãy xem lại lựa chọn.</p>}</div>
            {candidateDates.length > 31 && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-[13px] font-bold text-rose-700">Mỗi lượt tối đa 31 ngày. Hãy thu hẹp phạm vi.</p>}
            {startHour >= endHour && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-[13px] font-bold text-rose-700">Giờ kết thúc phải sau giờ bắt đầu.</p>}
            {mode === "replace" && <p className="flex items-start gap-2 rounded-xl border border-[#F0DBB2] bg-[#FFFBF1] p-3 text-[13px] font-medium text-[#765526]"><MiniIcon name="alert"/>Giờ cũ của các ngày đã chọn sẽ được thay nếu không có Booking cản trở.</p>}
            <button type="button" onClick={() => void saveBulk()} disabled={!valid || loading || saving} className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-[#6749CC] bg-gradient-to-b from-[#7B5BE1] to-[#6E50D4] px-4 py-3 text-[15px] font-extrabold text-white shadow-[0_12px_26px_rgba(115,86,216,.27)] transition hover:from-[#7356D8] hover:to-[#6245C6] disabled:cursor-not-allowed disabled:opacity-45">{saving ? "Đang lưu..." : `Áp dụng lịch (${candidateDates.length} ngày)`}<MiniIcon name="check"/></button>
            <p className="text-center text-[12px] leading-5 text-[#635B72]">Lịch được lưu thật vào PostgreSQL và có thể xem lại bên dưới.</p>
          </div>
        </div>
      </aside>
    </div>

    {notice && <p role="status" className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-[14px] font-bold text-emerald-800 shadow-sm"><MiniIcon name="check"/>{notice}</p>}
    {error && <div role="alert" className="flex flex-wrap items-center gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-[14px] font-bold text-rose-800"><MiniIcon name="alert"/>{error}<button type="button" onClick={() => void load()} className="ml-auto underline">Thử lại</button></div>}

    <section className="rounded-[24px] border border-[#D8CDED] bg-white p-5 shadow-[0_16px_36px_rgba(65,44,107,.08),0_2px_7px_rgba(65,44,107,.035)] sm:p-7">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4"><div><p className="mb-1 text-[12px] font-extrabold uppercase tracking-[.14em] text-[#684BC4]">LỊCH ĐÃ LƯU</p><h2 className="text-[24px] font-extrabold text-[#231C35]">Lịch rảnh đã mở</h2><p className="mt-1 text-[14px] text-[#5C536D]">Nhấn vào ngày để xem khung giờ. Phần này chỉ để kiểm tra lịch đã lưu.</p></div><div className="flex items-center gap-2"><button type="button" onClick={() => setMonth(m => shiftMonth(m, -1))} className="grid size-11 place-items-center rounded-xl border border-[#D9CCF0] bg-white text-[#6146AC] shadow-[0_5px_12px_rgba(74,57,128,.05)] hover:bg-[#F6F1FF]" aria-label="Tháng trước"><MiniIcon name="chevron-left"/></button><span className="min-w-28 text-center text-[15px] font-extrabold text-[#302441]">Tháng {month.slice(5)}/{month.slice(0, 4)}</span><button type="button" onClick={() => setMonth(m => shiftMonth(m, 1))} className="grid size-11 place-items-center rounded-xl border border-[#D9CCF0] bg-white text-[#6146AC] shadow-[0_5px_12px_rgba(74,57,128,.05)] hover:bg-[#F6F1FF]" aria-label="Tháng sau"><MiniIcon name="chevron-right"/></button><button type="button" onClick={() => void load()} className="grid size-11 place-items-center rounded-xl border border-[#D9CCF0] bg-white text-[#6146AC] hover:bg-[#F6F1FF]" aria-label="Tải lại lịch"><MiniIcon name="refresh"/></button></div></div>
      {loading ? <p role="status" className="rounded-xl bg-[#F8F5FF] p-8 text-center text-[15px] font-semibold text-[#655B75]">Đang tải lịch...</p> : <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.45fr)_minmax(250px,1fr)]"><div><div className="mb-2 grid grid-cols-7 gap-1 text-center">{weekdaysNames.map(day => <div key={day} className="py-2 text-[12px] font-extrabold text-[#655870]">{day}</div>)}</div><div className="grid grid-cols-7 gap-1.5">{monthCells(month).map((date, i) => date ? <button key={date} type="button" onClick={() => setSelectedDate(date)} aria-pressed={visibleSelectedDate === date} title={slotsByDay.get(date)?.map(s => `${fmt(s.startMin)}–${fmt(s.endMin)}`).join(", ") || "Chưa mở lịch"} className={`flex aspect-square min-h-10 flex-col items-center justify-center rounded-xl border text-[14px] font-extrabold transition-all sm:text-[15px] ${visibleSelectedDate === date ? "border-[#7356D8] bg-[#7356D8] text-white shadow-[0_8px_18px_rgba(115,86,216,.22)]" : slotsByDay.has(date) ? "border-[#CEC0F4] bg-[#EFEAFF] text-[#6144B6] shadow-[0_4px_12px_rgba(115,86,216,.08)] hover:bg-[#E5DBFF]" : "border-[#F0EBF5] bg-[#FAF9FC] text-[#6A6279] hover:border-[#D9CDED] hover:bg-white"}`}>{Number(date.slice(-2))}{slotsByDay.has(date) && <span className={`mt-1 size-1.5 rounded-full ${visibleSelectedDate === date ? "bg-white" : "bg-[#7B5BE1]"}`} />}</button> : <div key={`empty-${i}`}/>)}</div><div className="mt-4 flex items-center gap-4 text-[12px] font-semibold text-[#5D536E]"><span className="flex items-center gap-2"><span className="size-3 rounded border border-[#C7B6ED] bg-[#EFEAFF]"/>Ngày đã mở</span><span className="flex items-center gap-2"><span className="size-3 rounded border border-[#E6DEEE] bg-[#FAF9FC]"/>Chưa mở</span></div></div>
      <div className="rounded-[18px] border border-[#E3D9F1] bg-[#FBF9FF] p-5 shadow-[0_6px_18px_rgba(65,44,107,.04)]"><h3 className="text-[18px] font-extrabold text-[#2B213C]">{visibleSelectedDate ? dayLabel(visibleSelectedDate) : "Chi tiết lịch trong tháng"}</h3><p className="mt-1 text-[13px] font-medium text-[#655A72]">{visibleSelectedDate ? "Các khung giờ đã mở trong ngày" : "Chọn một ngày trên lịch để xem chi tiết"}</p>{visibleSelectedDate ? selectedDaySlots.length ? <div className="mt-4 flex flex-wrap gap-2">{selectedDaySlots.map((slot, i) => <span key={`${slot.startMin}-${slot.endMin}-${i}`} className="inline-flex items-center gap-2 rounded-xl border border-[#D5C8F1] bg-white px-3 py-2 text-[14px] font-extrabold text-[#5B40AA] shadow-sm"><MiniIcon name="clock"/>{fmt(slot.startMin)} – {fmt(slot.endMin)}</span>)}</div> : <p className="mt-4 text-[14px] font-medium text-[#655A72]">Ngày này chưa được mở lịch.</p> : <div className="mt-4 space-y-2">{[...slotsByDay.keys()].sort().slice(0, 12).map(date => <button key={date} type="button" onClick={() => setSelectedDate(date)} className="flex w-full justify-between gap-2 rounded-xl border border-[#E9E1F5] bg-white px-3 py-2 text-left text-[13px] transition hover:border-[#BEABEB] hover:shadow-sm"><span className="font-bold text-[#382A4F]">{shortDate(date)}</span><span className="font-semibold text-[#674F9A]">{(slotsByDay.get(date) ?? []).map(s => `${fmt(s.startMin)}–${fmt(s.endMin)}`).join(", ")}</span></button>)}{slotsByDay.size === 0 && <p className="text-[14px] font-medium text-[#655A72]">Tháng này chưa có ngày rảnh được mở.</p>}</div>}</div></div>}
    </section>
  </div>;
}

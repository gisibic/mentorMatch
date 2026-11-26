"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

type AvailabilityWindow = { date: string; startMin: number; endMin: number };
type Period = "week" | "month" | "nextMonth" | "custom";
type Mode = "add" | "replace";

const fmt = (n: number) => `${String(Math.floor(n / 60)).padStart(2, "0")}:${String(n % 60).padStart(2, "0")}`;
const monthOf = (d: string) => d.slice(0, 7);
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
const validDate = (date: string) => /^\d{4}-\d{2}-\d{2}$/.test(date) && !Number.isNaN(Date.parse(`${date}T00:00:00Z`));
const monthCells = (month: string) => {
  const firstDate = `${month}-01`;
  const count = Number(monthLast(month).slice(-2));
  return [...Array.from({ length: weekday(firstDate) }, () => ""), ...Array.from({ length: count }, (_, i) => `${month}-${String(i + 1).padStart(2, "0")}`)];
};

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

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const from = `${month}-01`;
      const to = monthLast(month);
      const res = await fetch(`/api/mentor/availability?from=${from}&to=${to}`, { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Không tải được lịch rảnh.");
      setRows(Array.isArray(data.slots) ? data.slots : []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Không kết nối được với máy chủ.");
    } finally {
      setLoading(false);
    }
  }, [month]);

  useEffect(() => { void load(); }, [load]);
  const today = todayVN();
  const startOfPeriod = period === "week" || period === "month" ? today : period === "nextMonth" ? `${shiftMonth(monthOf(today), 1)}-01` : customStart;
  const endOfPeriod = period === "week" ? addDays(today, 6) : period === "month" ? monthLast(monthOf(today)) : period === "nextMonth" ? monthLast(shiftMonth(monthOf(today), 1)) : customEnd;

  const candidateDates = useMemo(() => {
    if (!validDate(startOfPeriod) || !validDate(endOfPeriod) || startOfPeriod > endOfPeriod) return [];
    const selected: string[] = [];
    const maxDate = addDays(todayVN(), 180);
    // Cap at 32 to detect the 31-day API limit before sending a request.
    for (let date = startOfPeriod; date <= endOfPeriod && selected.length < 32; date = addDays(date, 1)) {
      if (date >= todayVN() && date <= maxDate && weekdays.includes(weekday(date))) selected.push(date);
    }
    return selected;
  }, [startOfPeriod, endOfPeriod, weekdays]);

  const valid = candidateDates.length > 0 && candidateDates.length <= 31 && startHour < endHour && endHour - startHour <= 1080;
  const slotsByDay = useMemo(() => {
    const map = new Map<string, AvailabilityWindow[]>();
    for (const row of rows) map.set(row.date, [...(map.get(row.date) ?? []), row]);
    return map;
  }, [rows]);

  async function saveBulk() {
    if (!valid || saving) return;
    const verb = mode === "add" ? "THÊM" : "THAY TOÀN BỘ";
    if (!window.confirm(`${verb} khung giờ ${fmt(startHour)}–${fmt(endHour)} cho ${candidateDates.length} ngày đã chọn?${mode === "replace" ? "\nLịch cũ của các ngày này sẽ bị thay thế nếu không có Booking cản trở." : ""}`)) return;
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const res = await fetch("/api/mentor/availability/bulk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dates: candidateDates, slots: [{ startMin: startHour, endMin: endHour }], mode }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Không thể lưu lịch.");
      setNotice(`Đã cập nhật ${data.datesUpdated ?? candidateDates.length} ngày. Kiểm tra ở lịch tháng bên dưới.`);
      // Jump to the affected period so the user can verify the result.
      setMonth(monthOf(candidateDates[0]));
      // If current month already matches, refresh explicitly.
      if (month === monthOf(candidateDates[0])) await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Có lỗi khi lưu lịch.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6 text-slate-900">
      <section className="rounded-3xl border border-blue-100 bg-gradient-to-br from-blue-50 via-white to-indigo-50 p-5 shadow-sm sm:p-7">
        <div className="mb-6">
          <p className="text-[13px] font-bold uppercase tracking-widest text-blue-700">Mentor · Availability</p>
          <h2 className="mt-2 text-2xl font-extrabold tracking-tight">Xếp lịch rảnh nhanh</h2>
          <p className="mt-2 text-[15px] text-slate-600">Chọn nhiều ngày và một dải giờ liên tiếp để mở lịch chỉ trong một lần lưu. Mỗi ngày được lưu riêng, không tự lặp hằng tuần.</p>
        </div>

        <div className="space-y-6">
          <div>
            <p className="mb-3 text-[15px] font-bold">1. Khoảng thời gian</p>
            <div className="flex flex-wrap gap-2">
              {([ ["week", "7 ngày tới"], ["month", "Tháng này"], ["nextMonth", "Tháng sau"], ["custom", "Tùy chỉnh"] ] as const).map(([value, label]) => (
                <button key={value} type="button" onClick={() => setPeriod(value)} aria-pressed={period === value} className={`rounded-xl border px-4 py-2 text-[15px] font-semibold transition-colors ${period === value ? "border-blue-700 bg-blue-700 text-white" : "border-slate-200 bg-white hover:border-blue-400"}`}>{label}</button>
              ))}
            </div>
            {period === "custom" && (
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <label className="text-[15px] font-medium">Từ ngày<input className="mt-1 block w-full rounded-xl border border-slate-300 bg-white p-3" type="date" value={customStart} onChange={e => setCustomStart(e.target.value)} /></label>
                <label className="text-[15px] font-medium">Đến ngày<input className="mt-1 block w-full rounded-xl border border-slate-300 bg-white p-3" type="date" value={customEnd} onChange={e => setCustomEnd(e.target.value)} /></label>
              </div>
            )}
          </div>

          <div>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <p className="text-[15px] font-bold">2. Chọn thứ trong tuần</p>
              <div className="flex gap-3"><button type="button" className="text-[13px] font-bold text-blue-700 underline" onClick={() => setWeekdays([0, 1, 2, 3, 4])}>Thứ 2–6</button><button type="button" className="text-[13px] font-bold text-blue-700 underline" onClick={() => setWeekdays([0, 1, 2, 3, 4, 5, 6])}>Cả tuần</button></div>
            </div>
            <div className="grid grid-cols-7 gap-2">{["T2", "T3", "T4", "T5", "T6", "T7", "CN"].map((day, i) => (
              <button key={day} type="button" aria-pressed={weekdays.includes(i)} onClick={() => setWeekdays(old => old.includes(i) ? old.filter(x => x !== i) : [...old, i])} className={`rounded-xl border py-3 text-[13px] font-bold sm:text-[15px] ${weekdays.includes(i) ? "border-blue-600 bg-blue-100 text-blue-800" : "border-slate-200 bg-white text-slate-500"}`}>{day}{weekdays.includes(i) ? " ✓" : ""}</button>
            ))}</div>
          </div>

          <div>
            <p className="mb-3 text-[15px] font-bold">3. Chọn khung giờ liên tiếp</p>
            <div className="mb-3 flex flex-wrap gap-2">{([[480, 720, "Sáng 08–12"], [780, 1020, "Chiều 13–17"], [1080, 1320, "Tối 18–22"], [480, 1020, "08–17"]] as const).map(([start, end, label]) => (
              <button key={label} type="button" onClick={() => { setStartHour(start); setEndHour(end); }} className={`rounded-xl border px-3 py-2 text-[13px] font-semibold hover:border-blue-500 ${startHour === start && endHour === end ? "border-blue-500 bg-blue-100 text-blue-800" : "border-slate-200 bg-white"}`}>{label}</button>
            ))}</div>
            <div className="grid grid-cols-2 gap-3">
              <label className="text-[15px] font-medium">Bắt đầu<select className="mt-1 block w-full rounded-xl border border-slate-300 bg-white p-3" value={startHour} onChange={e => setStartHour(Number(e.target.value))}>{Array.from({ length: 36 }, (_, i) => 360 + i * 30).map(t => <option key={t} value={t}>{fmt(t)}</option>)}</select></label>
              <label className="text-[15px] font-medium">Kết thúc<select className="mt-1 block w-full rounded-xl border border-slate-300 bg-white p-3" value={endHour} onChange={e => setEndHour(Number(e.target.value))}>{Array.from({ length: 36 }, (_, i) => 390 + i * 30).map(t => <option key={t} value={t}>{fmt(t)}</option>)}</select></label>
            </div>
          </div>

          <div>
            <p className="mb-3 text-[15px] font-bold">4. Cách áp dụng</p>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className={`cursor-pointer rounded-xl border p-4 text-[15px] ${mode === "add" ? "border-blue-500 bg-blue-50" : "border-slate-200 bg-white"}`}><input type="radio" name="bulkMode" checked={mode === "add"} onChange={() => setMode("add")} className="mr-2" /><strong>Thêm vào lịch đang có</strong><span className="mt-1 block pl-5 text-[13px] text-slate-500">Giữ giờ cũ, bổ sung giờ mới</span></label>
              <label className={`cursor-pointer rounded-xl border p-4 text-[15px] ${mode === "replace" ? "border-amber-500 bg-amber-50" : "border-slate-200 bg-white"}`}><input type="radio" name="bulkMode" checked={mode === "replace"} onChange={() => setMode("replace")} className="mr-2" /><strong>Thay lịch các ngày đã chọn</strong><span className="mt-1 block pl-5 text-[13px] text-slate-500">API bảo vệ các giờ đã có Booking</span></label>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-2"><strong>Xem trước khi lưu</strong><span className="rounded-full bg-blue-100 px-3 py-1 text-[15px] font-bold text-blue-800">{candidateDates.length} ngày · {startHour < endHour ? (endHour - startHour) / 30 : 0} ô/ngày</span></div>
            <p className="mt-2 text-[15px] text-slate-600">{fmt(startHour)} – {fmt(endHour)} · {startOfPeriod} đến {endOfPeriod}</p>
            <div className="mt-3 flex max-h-32 flex-wrap gap-2 overflow-y-auto">{candidateDates.map(date => <span key={date} className="rounded-lg bg-slate-100 px-2 py-1 text-[13px]">{date.split("-").reverse().join("/")}</span>)}</div>
            {!candidateDates.length && <p className="mt-2 text-[15px] text-rose-600">Không có ngày phù hợp, hãy kiểm tra khoảng ngày và các thứ đã chọn.</p>}
            {candidateDates.length > 31 && <p className="mt-2 text-[15px] text-rose-600">Tối đa 31 ngày mỗi lượt. Hãy thu hẹp phạm vi.</p>}
            {startHour >= endHour && <p className="mt-2 text-[15px] text-rose-600">Giờ kết thúc phải sau giờ bắt đầu.</p>}
          </div>
          <button type="button" onClick={() => void saveBulk()} disabled={!valid || loading || saving} className="w-full rounded-xl bg-blue-700 px-6 py-3 text-[15px] font-bold text-white shadow-sm transition-colors hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-40">{saving ? "Đang lưu lịch..." : `Áp dụng lịch cho ${candidateDates.length} ngày`}</button>
        </div>
      </section>

      {notice && <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-[15px] text-emerald-800">{notice}</p>}
      {error && <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-[15px] text-rose-800">{error} <button type="button" onClick={() => void load()} className="ml-2 font-bold underline">Tải lại lịch</button></div>}

      <section className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div><h2 className="text-lg font-bold">Lịch đã mở</h2><p className="mt-1 text-[13px] text-slate-500">Chỉ để xem lại lịch đã lưu. Muốn thay đổi giờ, sử dụng Xếp lịch nhanh phía trên.</p></div>
          <div className="flex items-center gap-2"><button type="button" onClick={() => setMonth(m => shiftMonth(m, -1))} className="rounded-xl border px-4 py-2 hover:bg-slate-100" aria-label="Tháng trước">‹</button><span className="min-w-24 text-center text-[15px] font-bold">{month.slice(5)}/{month.slice(0, 4)}</span><button type="button" onClick={() => setMonth(m => shiftMonth(m, 1))} className="rounded-xl border px-4 py-2 hover:bg-slate-100" aria-label="Tháng sau">›</button></div>
        </div>
        {loading ? <p className="py-6 text-[15px] text-slate-500">Đang tải lịch...</p> : <>
          <div className="grid grid-cols-7 gap-1 text-center text-[13px] font-semibold text-slate-500">{["T2", "T3", "T4", "T5", "T6", "T7", "CN"].map(d => <div key={d} className="py-2">{d}</div>)}</div>
          <div className="grid grid-cols-7 gap-1">{monthCells(month).map((date, i) => date ? <div key={date} title={slotsByDay.get(date)?.map(s => `${fmt(s.startMin)}–${fmt(s.endMin)}`).join(", ") || "Chưa mở lịch"} className={`flex aspect-square min-h-10 flex-col items-center justify-center rounded-xl text-[15px] font-semibold ${slotsByDay.has(date) ? "bg-emerald-100 text-emerald-800" : "bg-slate-50 text-slate-500"}`}>{Number(date.slice(-2))}{slotsByDay.has(date) && <span className="mt-1 size-1 rounded-full bg-emerald-600" />}</div> : <div key={`empty-${i}`} />)}</div>
          <div className="mt-5 border-t border-slate-100 pt-4"><h3 className="mb-3 font-bold">Chi tiết các ngày có lịch</h3><div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{[...slotsByDay.keys()].sort().map(date => <div key={date} className="rounded-xl bg-slate-50 p-3"><p className="text-[15px] font-semibold">{dayLabel(date)}</p><p className="mt-1 text-[13px] text-slate-600">{slotsByDay.get(date)?.map(s => `${fmt(s.startMin)}–${fmt(s.endMin)}`).join(", ")}</p></div>)}{slotsByDay.size === 0 && <p className="text-[15px] text-slate-500">Chưa có ngày nào được mở trong tháng này.</p>}</div></div>
        </>}
      </section>
    </div>
  );
}

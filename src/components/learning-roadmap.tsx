"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";

type Week = {
  id: string; weekNumber: number; title: string; objective: string;
  activities: string[]; completedAt: string | null; bookingId: string | null;
};
type Roadmap = {
  id: string; title: string; overview: string; durationWeeks: number;
  source: "AI" | "PROFILE"; createdAt: string; updatedAt: string; weeks: Week[];
};
type Booking = {
  id: string; startAt: string; endAt: string; status: string; mentor: { fullName: string };
};
type ReadResponse = { roadmap: Roadmap | null; bookings: Booking[]; hasIntake: boolean; error?: string };
type Message = { text: string; error: boolean } | null;

const CHOICES = [4, 6, 8, 10, 12];
const dateFmt = (date: string) => new Date(date).toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "Asia/Ho_Chi_Minh" });
const timeFmt = (date: string) => new Date(date).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Ho_Chi_Minh" });

export function LearningRoadmap() {
  const [roadmap, setRoadmap] = useState<Roadmap | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [hasIntake, setHasIntake] = useState(true);
  const [duration, setDuration] = useState(8);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [busyWeek, setBusyWeek] = useState<string | null>(null);
  const [message, setMessage] = useState<Message>(null);
  const [openWeek, setOpenWeek] = useState<number | null>(1);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/mentee/roadmap", { cache: "no-store" });
      const data = await response.json() as ReadResponse;
      if (!response.ok) throw new Error(data.error || "Không tải được lộ trình.");
      setRoadmap(data.roadmap);
      setBookings(data.bookings ?? []);
      setHasIntake(data.hasIntake);
      if (data.roadmap) setDuration(data.roadmap.durationWeeks);
    } catch (error) {
      setMessage({ text: error instanceof Error ? error.message : "Đã có lỗi xảy ra.", error: true });
    } finally { setLoading(false); }
  }, []);
  useEffect(() => { void refresh(); }, [refresh]);

  const completed = useMemo(() => roadmap?.weeks.filter(w => w.completedAt).length ?? 0, [roadmap]);
  const percent = roadmap?.weeks.length ? Math.round(completed * 100 / roadmap.weeks.length) : 0;

  async function generate() {
    if (roadmap && !window.confirm("Tạo lại lộ trình sẽ thay thế toàn bộ các tuần, tiến độ hoàn thành và liên kết buổi học hiện tại. Bạn có muốn tiếp tục?")) return;
    setBusy(true); setMessage(null);
    try {
      const response = await fetch("/api/mentee/roadmap", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ durationWeeks: duration, replaceExisting: Boolean(roadmap) }),
      });
      const data = await response.json() as { roadmap?: Roadmap; error?: string };
      if (!response.ok || !data.roadmap) throw new Error(data.error || "Không tạo được lộ trình.");
      setRoadmap(data.roadmap); setOpenWeek(1);
      setMessage({
        text: data.roadmap.source === "AI" ? "Groq đã tạo và lưu lộ trình học của bạn." : "Đã lưu lộ trình tham khảo từ hồ sơ. Bạn có thể tạo lại khi AI khả dụng.",
        error: false,
      });
    } catch (error) {
      setMessage({ text: error instanceof Error ? error.message : "Có lỗi xảy ra.", error: true });
    } finally { setBusy(false); }
  }

  async function updateWeek(week: Week, action: "complete" | "linkBooking", value: boolean | string | null) {
    setBusyWeek(week.id); setMessage(null);
    try {
      const payload = action === "complete"
        ? { weekId: week.id, action, completed: value }
        : { weekId: week.id, action, bookingId: value };
      const response = await fetch("/api/mentee/roadmap", {
        method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload),
      });
      const data = await response.json() as { week?: Week; error?: string };
      if (!response.ok || !data.week) throw new Error(data.error || "Không cập nhật được tuần học.");
      setRoadmap(previous => previous ? {
        ...previous, weeks: previous.weeks.map(w => w.id === week.id ? data.week! : w),
      } : previous);
      setMessage({ text: "Đã lưu tiến độ học tập.", error: false });
    } catch (error) {
      setMessage({ text: error instanceof Error ? error.message : "Có lỗi khi lưu.", error: true });
    } finally { setBusyWeek(null); }
  }

  if (loading) return <div className="mm-card p-7 text-[#544A67]" role="status">Đang tải lộ trình học của bạn...</div>;

  return <div className="space-y-6 pb-12 text-[#2A223C]">
    <section className="relative overflow-hidden rounded-[26px] border border-[#DDD1F4] bg-gradient-to-r from-[#F0EAFF] via-[#F8F5FF] to-white p-6 shadow-[0_16px_38px_rgba(76,53,130,.09)] sm:p-9">
      <div className="pointer-events-none absolute -right-10 -top-24 size-60 rounded-full border-[24px] border-white/55" aria-hidden="true"/>
      <div className="relative flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="max-w-[710px]">
          <p className="text-[13px] font-extrabold uppercase tracking-[.14em] text-[#6547B5]">MENTORMATCH · KẾ HOẠCH CÁ NHÂN</p>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[#231B34] sm:text-4xl">Lộ trình học tiếng Anh</h1>
          <p className="mt-3 text-[15px] leading-7 text-[#514661]">Tạo kế hoạch theo mục tiêu của bạn, lưu tiến độ từng tuần và gắn với các buổi học thực tế cùng Mentor.</p>
        </div>
        <span className="inline-flex w-fit items-center gap-2 rounded-full border border-[#DACCF5] bg-white/90 px-4 py-2 text-[13px] font-bold text-[#6245AD] shadow-sm">✦ {roadmap?.source === "AI" ? "Lộ trình do AI đề xuất" : roadmap ? "Lộ trình từ dữ liệu hồ sơ" : "Cá nhân hóa theo hồ sơ"}</span>
      </div>
    </section>

    {message && <div role={message.error ? "alert" : "status"} className={`rounded-xl border px-4 py-3 text-[14px] ${message.error ? "border-rose-200 bg-rose-50 text-rose-800" : "border-[#D8CCF4] bg-[#F7F3FF] text-[#523C87]"}`}>{message.text}</div>}

    {!hasIntake ? <section className="mm-card space-y-4 p-6"><h2 className="text-xl font-extrabold text-[#281F3B]">Hoàn thành hồ sơ học tập trước nhé</h2><p className="text-[#514661]">Hệ thống cần biết trình độ hiện tại, mục tiêu và kỹ năng cần cải thiện trước khi tạo lộ trình.</p><Link href="/mentee/onboarding" className="mm-btn-primary">Hoàn thiện hồ sơ →</Link></section> : <>
      <section className="mm-card p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="space-y-2"><h2 className="text-lg font-extrabold text-[#281F3B]">{roadmap ? "Điều chỉnh thời lượng và tạo lại" : "Tạo lộ trình mới"}</h2><p className="text-[14px] leading-6 text-[#5A5069]">Lựa chọn số tuần phù hợp với kế hoạch học tập của bạn.</p></div>
          <div className="flex flex-wrap items-end gap-3">
            <label className="text-[14px] font-bold text-[#463A59]">Thời lượng
              <select className="mm-input mt-2 min-w-[150px]" value={duration} onChange={e => setDuration(Number(e.target.value))} disabled={busy}>
                {CHOICES.map(n => <option value={n} key={n}>{n} tuần</option>)}
              </select>
            </label>
            <button type="button" className="mm-btn-primary" onClick={generate} disabled={busy}>{busy ? "Đang xây dựng lộ trình..." : roadmap ? "✦ Tạo lại lộ trình" : "✦ Tạo lộ trình với AI"}</button>
          </div>
        </div>
        {roadmap && <p className="mt-3 text-[13px] text-[#786987]">Tạo lại sẽ thay thế các tuần, tiến độ và liên kết Booking cũ; hệ thống sẽ hỏi xác nhận trước khi thực hiện.</p>}
      </section>
    </>}

    {roadmap && <>
      <section className="mm-card space-y-4 p-5 sm:p-7">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
          <div className="max-w-3xl"><p className="text-[12px] font-extrabold uppercase tracking-widest text-[#7356D8]">LỘ TRÌNH ĐANG LƯU</p><h2 className="mt-2 text-2xl font-extrabold text-[#251D36]">{roadmap.title}</h2><p className="mt-3 text-[15px] leading-7 text-[#50465E]">{roadmap.overview}</p></div>
          <div className="shrink-0 rounded-2xl border border-[#DFD5F1] bg-[#F8F5FF] px-5 py-4 text-center shadow-sm"><p className="text-[12px] font-bold text-[#635276]">Đã hoàn thành</p><p className="mt-1 text-3xl font-extrabold text-[#6549B8]">{completed}/{roadmap.weeks.length}</p><p className="text-[12px] text-[#645875]">tuần học</p></div>
        </div>
        <div className="flex justify-between text-[14px] font-bold text-[#4C405E]"><span>Tiến độ hiện tại</span><span>{percent}%</span></div>
        <div className="h-3 overflow-hidden rounded-full bg-[#EAE3F6]"><div className="h-full rounded-full bg-gradient-to-r from-[#6E50CE] to-[#9C7DE4] transition-all" style={{ width: `${percent}%` }}/></div>
        <p className="text-[12px] text-[#776B87]">Lưu ngày {dateFmt(roadmap.createdAt)} · Đánh dấu hoàn thành theo tiến độ thực tế, không phải đánh giá trình độ tự động.</p>
      </section>

      <section className="space-y-4" aria-label="Các tuần trong lộ trình">
        {roadmap.weeks.map(week => {
          const expanded = openWeek === week.weekNumber;
          const linked = bookings.find(b => b.id === week.bookingId);
          return <article key={week.id} className={`overflow-hidden rounded-[20px] border bg-white shadow-[0_9px_28px_rgba(66,48,103,.07)] ${week.completedAt ? "border-[#BCDCCB]" : "border-[#DDD4ED]"}`}>
            <button type="button" onClick={() => setOpenWeek(expanded ? null : week.weekNumber)} aria-expanded={expanded} className="flex w-full items-center gap-4 px-5 py-5 text-left sm:px-6">
              <span className={`flex size-12 shrink-0 items-center justify-center rounded-2xl border text-[15px] font-extrabold ${week.completedAt ? "border-emerald-200 bg-emerald-50 text-emerald-700" : "border-[#DDCFFB] bg-[#F3EEFF] text-[#6446B9]"}`}>{week.completedAt ? "✓" : String(week.weekNumber).padStart(2, "0")}</span>
              <span className="min-w-0 flex-1"><span className="block text-[12px] font-extrabold uppercase tracking-[.09em] text-[#7356D8]">Tuần {week.weekNumber}</span><span className="mt-1 block text-[17px] font-extrabold leading-6 text-[#291F3C]">{week.title}</span><span className="mt-1 block text-[13px] text-[#5F556D]">{week.completedAt ? "Đã hoàn thành" : "Chưa hoàn thành"}{linked ? ` · Đã gắn lịch ${dateFmt(linked.startAt)}` : ""}</span></span>
              <span aria-hidden="true" className="font-bold text-[#6C51B9]">{expanded ? "−" : "+"}</span>
            </button>
            {expanded && <div className="space-y-5 border-t border-[#EEE7F7] px-5 pb-6 pt-5 sm:px-6">
              <div className="rounded-xl border border-[#E6DEF1] bg-[#FCFAFF] p-4"><p className="text-[12px] font-extrabold uppercase tracking-wider text-[#745B9F]">Mục tiêu tuần này</p><p className="mt-2 text-[15px] leading-7 text-[#352A45]">{week.objective}</p></div>
              <div><h3 className="mb-3 text-[15px] font-extrabold text-[#2E2540]">Hoạt động đề xuất</h3><ul className="space-y-2">{week.activities.map((item, i) => <li key={i} className="flex items-start gap-3 text-[15px] leading-6 text-[#4E455B]"><span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-[#EEE8FF] text-[12px] font-bold text-[#7251C5]">{i + 1}</span>{item}</li>)}</ul></div>
              <div className="flex flex-col items-start justify-between gap-4 rounded-xl border border-[#E5DDF2] bg-[#FBF9FF] p-4 sm:flex-row sm:items-end">
                <label className="w-full max-w-[480px] text-[14px] font-bold text-[#463B58]">Liên kết buổi học với mục tiêu tuần
                  <select className="mm-input mt-2" value={week.bookingId ?? ""} disabled={busyWeek !== null} onChange={e => void updateWeek(week, "linkBooking", e.target.value || null)}>
                    <option value="">Chưa liên kết buổi học</option>
                    {bookings.filter(b => b.id === week.bookingId || !roadmap.weeks.some(w => w.bookingId === b.id)).map(b => <option key={b.id} value={b.id}>{dateFmt(b.startAt)} · {timeFmt(b.startAt)} · {b.mentor.fullName}</option>)}
                  </select>
                  <span className="mt-1 block text-[12px] font-normal text-[#746A82]">Chỉ hiển thị Booking đã xác nhận hoặc hoàn thành của bạn. Mỗi Booking chỉ gắn với một tuần.</span>
                </label>
                <button type="button" disabled={busyWeek !== null} onClick={() => void updateWeek(week, "complete", !week.completedAt)} className={week.completedAt ? "mm-btn-secondary shrink-0" : "mm-btn-primary shrink-0"}>{busyWeek === week.id ? "Đang lưu..." : week.completedAt ? "↶ Đánh dấu chưa xong" : "✓ Hoàn thành tuần"}</button>
              </div>
            </div>}
          </article>;
        })}
      </section>
      <p className="text-[13px] leading-6 text-[#72667F]">Nội dung lộ trình mang tính tham khảo. Bạn nên trao đổi mục tiêu với Mentor để điều chỉnh cách học phù hợp.</p>
    </>}
  </div>;
}

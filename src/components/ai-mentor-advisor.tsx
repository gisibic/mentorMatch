"use client";
import { useEffect, useState } from "react";
import Link from "next/link";

type Mentor = { id: string; name: string; bio: string | null; experienceYears: number; topics: { name: string }[]; prices: { duration: number; amountVnd: number }[]; score: number; reasons: string[] };
type Explanation = { summary: string; reasons: string[]; caveats: string[] };
type Roadmap = { title: string; overview: string; weeks: { week: number; goal: string; activities: string[]; practiceMinutes: number }[] };
const money = (amount: number) => amount.toLocaleString("vi-VN") + "đ";
export function AiMentorAdvisor() {
  const [mentors, setMentors] = useState<Mentor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState("");
  const [busy, setBusy] = useState<"explain" | "roadmap" | null>(null);
  const [explain, setExplain] = useState<Explanation | null>(null);
  const [roadmap, setRoadmap] = useState<Roadmap | null>(null);
  const [notice, setNotice] = useState("");
  useEffect(() => {
    let active = true;
    fetch("/api/mentors/recommendations", { cache: "no-store" })
      .then(async response => { const data = await response.json(); if (!response.ok) throw new Error(data.error || "Lỗi tải gợi ý Mentor."); return data; })
      .then(data => { if (active) { const list = Array.isArray(data.mentors) ? data.mentors as Mentor[] : []; setMentors(list); setSelected(list[0]?.id ?? ""); } })
      .catch(e => { if (active) setError(e instanceof Error ? e.message : "Không thể tải Mentor."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);
  async function ask(action: "explain" | "roadmap") {
    if (!selected || busy) return;
    setBusy(action); setNotice("");
    try {
      const response = await fetch("/api/ai/mentor-advisor", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action, mentorId: selected }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "AI hiện chưa sẵn sàng.");
      if (action === "explain") setExplain(result as Explanation); else setRoadmap(result as Roadmap);
    } catch (e) { setNotice(e instanceof Error ? e.message : "Lỗi không xác định."); }
    finally { setBusy(null); }
  }
  const chosen = mentors.find(m => m.id === selected);
  return <div className="space-y-6">
    <section className="rounded-2xl bg-gradient-to-r from-blue-700 to-indigo-700 p-6 text-white shadow-sm">
      <p className="text-[13px] font-semibold uppercase tracking-widest text-blue-100">MentorMatch · AI Learning Advisor</p>
      <h1 className="mt-2 text-3xl font-bold">Tìm Mentor & lên kế hoạch học tiếng Anh</h1>
      <p className="mt-2 max-w-3xl text-[15px] text-blue-100">Matching xếp hạng Mentor dựa trên dữ liệu thật. AI giúp giải thích sự phù hợp và tạo lộ trình học tham khảo 4 tuần.</p>
    </section>
    {loading ? <p>Đang tải Top 5 Mentor...</p> : error ? <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">{error}</p> : mentors.length === 0 ? <div className="rounded-xl border bg-white p-6">Chưa có Mentor đủ điều kiện. Hãy hoàn thiện hồ sơ học tập và đảm bảo Mentor đã được duyệt, có bảng giá. <Link href="/mentee/discover" className="text-blue-700 underline">Khám phá Mentor</Link></div> : <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
      <section className="space-y-3"><h2 className="text-lg font-bold">Top {mentors.length} Mentor được gợi ý</h2>{mentors.map((m, idx) => <button key={m.id} type="button" aria-pressed={selected === m.id} onClick={() => { setSelected(m.id); setExplain(null); setRoadmap(null); setNotice(""); }} className={`block w-full rounded-xl border bg-white p-4 text-left transition hover:border-blue-400 ${selected === m.id ? "border-2 border-blue-600 shadow-md" : "border-slate-200"}`}>
        <div className="flex items-start justify-between gap-2"><div><p className="font-semibold">#{idx+1} {m.name}</p><p className="text-[13px] text-slate-500">{m.experienceYears} năm kinh nghiệm</p></div><span className="rounded-full bg-emerald-100 px-3 py-1 text-[13px] font-bold text-emerald-800">{m.score}/100</span></div>
        <p className="mt-2 text-[15px] text-slate-600">{m.topics.map(t => t.name).join(" · ") || "Chưa khai báo chủ đề"}</p><p className="mt-2 text-[15px] font-medium">{m.prices.length ? `Từ ${money(Math.min(...m.prices.map(p => p.amountVnd)))}/buổi` : "Chưa có giá"}</p>
        {selected === m.id && <p className="mt-2 text-[13px] font-semibold text-blue-700">✓ Đang chọn</p>}
      </button>)}</section>
      <section className="space-y-4"><div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-bold">{chosen?.name || "Chọn Mentor"}</h2><p className="mt-1 text-[15px] text-slate-600">{chosen?.bio || "Mentor chưa có giới thiệu."}</p>
        <p className="mt-3 text-[13px] text-slate-500">Điểm Matching là kết quả thuật toán của hệ thống, không phải điểm do AI tạo ra. Dữ liệu cấp độ hỗ trợ và lịch rảnh chưa nằm trong công thức điểm hiện tại.</p>
        {chosen && <Link href={`/mentors/${chosen.id}`} className="mt-4 inline-block rounded-lg border border-blue-600 px-4 py-2 text-[15px] font-semibold text-blue-700">Xem hồ sơ & đặt lịch →</Link>}
        <div className="mt-5 flex flex-wrap gap-2"><button disabled={!!busy || !selected} onClick={() => ask("explain")} className="rounded-lg bg-blue-700 px-4 py-2 text-[15px] font-semibold text-white disabled:opacity-50">{busy === "explain" ? "AI đang phân tích..." : "✨ AI giải thích độ phù hợp"}</button><button disabled={!!busy || !selected} onClick={() => ask("roadmap")} className="rounded-lg bg-indigo-700 px-4 py-2 text-[15px] font-semibold text-white disabled:opacity-50">{busy === "roadmap" ? "AI đang tạo..." : "✨ Tạo lộ trình 4 tuần"}</button></div>
        {notice && <p role="alert" className="mt-3 rounded-lg bg-amber-50 p-3 text-[15px] text-amber-800">{notice}</p>}
      </div>
      {explain && <div className="rounded-xl border bg-white p-5"><h3 className="font-bold">Vì sao nên cân nhắc Mentor này?</h3><p className="mt-2 text-[15px]">{explain.summary}</p><ul className="mt-3 list-disc space-y-1 pl-5 text-[15px]">{explain.reasons.map((r,i)=><li key={i}>{r}</li>)}</ul>{explain.caveats.length>0 && <p className="mt-3 text-[13px] text-amber-700">Lưu ý: {explain.caveats.join(" · ")}</p>}</div>}
      {roadmap && <div className="rounded-xl border bg-white p-5"><div className="flex items-start justify-between gap-2"><div><h3 className="text-lg font-bold">{roadmap.title}</h3><p className="mt-2 text-[15px] text-slate-600">{roadmap.overview}</p></div><span className="shrink-0 rounded-full bg-amber-100 px-2 py-1 text-[13px] text-amber-800">Bản nháp AI</span></div><div className="mt-4 space-y-3">{roadmap.weeks.map(w=><div key={w.week} className="rounded-lg bg-slate-50 p-3"><p className="font-semibold text-blue-800">Tuần {w.week}: {w.goal}</p><p className="mt-1 text-[13px] text-slate-500">Gợi ý luyện tập: {w.practiceMinutes} phút/tuần</p><ul className="mt-2 list-disc pl-5 text-[15px]">{w.activities.map((a,i)=><li key={i}>{a}</li>)}</ul></div>)}</div><p className="mt-3 text-[13px] text-slate-500">Lộ trình chỉ để tham khảo, chưa lưu database và chưa được Mentor phê duyệt.</p><button onClick={()=>window.print()} className="mt-3 rounded-lg border px-3 py-2 text-[15px] font-medium">In / lưu PDF từ trình duyệt</button></div>}
      </section></div>}
  </div>;
}

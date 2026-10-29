"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
type Mentor = { id: string; name: string; bio: string | null; experienceYears: number; topics: { id: string; name: string }[]; prices: { duration: number; amountVnd: number }[]; score?: number; reasons?: string[] };
type Topic = { id: string; name: string };
export function MentorDiscovery({ recommended = false }: { recommended?: boolean }) {
 const [q, setQ] = useState(""); const [topicId, setTopicId] = useState(""); const [maxPrice, setMaxPrice] = useState(""); const [level, setLevel] = useState("A1");
 const [topics, setTopics] = useState<Topic[]>([]); const [mentors, setMentors] = useState<Mentor[]>([]); const [loading, setLoading] = useState(true); const [error, setError] = useState("");
 useEffect(() => { fetch("/api/topics").then(r => r.json()).then(d => setTopics(Array.isArray(d.topics) ? d.topics : [])).catch(() => {}); }, []);
 useEffect(() => { let active = true; const params = new URLSearchParams(); if (q) params.set("q", q); if (topicId) params.set("topicId", topicId); if (maxPrice) params.set("maxPrice", maxPrice); params.set("level", level);
 const url = recommended ? "/api/mentors/recommendations" : "/api/mentors";
 setLoading(true); setError(""); fetch(`${url}?${params}`).then(async r => { const data = await r.json(); if (!r.ok) throw new Error(data.error ?? "Có lỗi tải danh sách."); return data; }).then(d => { if (active) setMentors(d.mentors ?? []); }).catch(e => { if (active) setError(e.message); }).finally(() => { if (active) setLoading(false); }); return () => { active = false; }; }, [q, topicId, maxPrice, level, recommended]);
 return <div className="space-y-6">
  <div className="grid gap-3 rounded-xl bg-white p-4 shadow-sm md:grid-cols-4">
   <input aria-label="Tìm tên Mentor" className="rounded-lg border border-slate-300 p-3" placeholder="Tìm tên Mentor..." value={q} onChange={e => setQ(e.target.value)} />
   <select aria-label="Chủ đề" className="rounded-lg border border-slate-300 p-3" value={topicId} onChange={e => setTopicId(e.target.value)}><option value="">Tất cả chủ đề</option>{topics.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}</select>
   <select aria-label="Trình độ" className="rounded-lg border border-slate-300 p-3" value={level} onChange={e => setLevel(e.target.value)}>{["A1", "A2", "B1"].map(x => <option key={x}>{x}</option>)}</select>
   <input aria-label="Ngân sách tối đa" className="rounded-lg border border-slate-300 p-3" type="number" min="0" placeholder="Giá tối đa (VND)" value={maxPrice} onChange={e => setMaxPrice(e.target.value)} />
  </div>
  <p className="text-sm text-slate-500">Điểm phù hợp dựa trên hồ sơ Matching. Thanh % hiển thị điểm quy đổi từ thang 100, không phải xác suất thành công.</p>
  {loading ? <p>Đang tải Mentor...</p> : error ? <p role="alert" className="text-red-700">{error}</p> : mentors.length === 0 ? <p className="rounded-xl bg-white p-6">Chưa có Mentor phù hợp. Hãy duyệt hồ sơ và bật bảng giá hoặc thay đổi bộ lọc.</p> : <div className="grid gap-5 md:grid-cols-2">{mentors.map(m => <article key={m.id} className="space-y-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-md">
  <div className="flex items-center justify-between gap-3"><div className="flex items-center gap-3"><span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-blue-100 text-xl font-black text-blue-700">{m.name.charAt(0)}</span><h2 className="text-xl font-bold">{m.name}</h2></div>{typeof m.score === "number"&&<span className="rounded-full bg-emerald-50 px-3 py-1.5 text-sm font-bold text-emerald-800">{m.score}/100 điểm</span>}</div>{typeof m.score==="number"&&<div className="rounded-2xl bg-slate-50 p-4"><div className="mb-2 flex items-center justify-between text-sm"><span className="font-semibold text-slate-600">Mức độ phù hợp</span><span className="font-extrabold text-emerald-700">{Math.max(0,Math.min(100,m.score))}%</span></div><div role="progressbar" aria-label={`Độ phù hợp của ${m.name}`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.max(0,Math.min(100,m.score))} className="h-3 overflow-hidden rounded-full bg-slate-200"><div style={{width:`${Math.max(0,Math.min(100,m.score))}%`}} className="h-full rounded-full bg-gradient-to-r from-blue-600 to-emerald-500 transition-all duration-500"/></div><p className="mt-2 text-xs text-slate-500">Phần trăm quy đổi từ điểm Matching, không phải kết quả AI.</p></div>}
  <p className="text-slate-600 text-sm">{m.experienceYears} năm kinh nghiệm</p><p className="line-clamp-3">{m.bio}</p><p className="text-sm text-slate-600">{m.topics.map(t => t.name).join(" · ")}</p>
  <p className="font-semibold">{m.prices.length ? `Từ ${Math.min(...m.prices.map(p => p.amountVnd)).toLocaleString("vi-VN")}đ/buổi` : "Chưa có giá"}</p>
  {m.reasons && <div className="rounded-xl bg-emerald-50 p-3 text-sm leading-6 text-emerald-800"><span className="font-semibold">Vì sao phù hợp? </span>{m.reasons.slice(0,3).join(" · ")}</div>}
  <Link className="inline-flex w-full items-center justify-center rounded-xl bg-blue-700 px-4 py-3 font-semibold text-white transition hover:bg-blue-800" href={`/mentors/${m.id}`}>Xem hồ sơ</Link>
 </article>)}</div>}
 </div>;
}

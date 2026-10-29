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
  <p className="text-sm text-slate-500">Lọc trình độ đang ở mức minh họa vì Mentor chưa khai báo cấp độ hỗ trợ. Bộ lọc tên, chủ đề và giá hoạt động với dữ liệu thật.</p>
  {loading ? <p>Đang tải Mentor...</p> : error ? <p role="alert" className="text-red-700">{error}</p> : mentors.length === 0 ? <p className="rounded-xl bg-white p-6">Chưa có Mentor phù hợp. Hãy duyệt hồ sơ và bật bảng giá hoặc thay đổi bộ lọc.</p> : <div className="grid gap-4 md:grid-cols-2">{mentors.map(m => <article key={m.id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
  <div className="flex items-start justify-between"><h2 className="text-xl font-bold">{m.name}</h2>{typeof m.score === "number" && <span className="rounded-full bg-green-100 px-3 py-1 text-sm font-semibold text-green-800">{m.score}/100</span>}</div>
  <p className="text-slate-600 text-sm">{m.experienceYears} năm kinh nghiệm</p><p className="line-clamp-3">{m.bio}</p><p className="text-sm text-slate-600">{m.topics.map(t => t.name).join(" · ")}</p>
  <p className="font-semibold">{m.prices.length ? `Từ ${Math.min(...m.prices.map(p => p.amountVnd)).toLocaleString("vi-VN")}đ/buổi` : "Chưa có giá"}</p>
  {m.reasons && <p className="text-sm text-green-800">{m.reasons.join(" · ")}</p>}
  <Link className="inline-block rounded-lg bg-blue-700 px-4 py-2 font-semibold text-white" href={`/mentors/${m.id}`}>Xem hồ sơ</Link>
 </article>)}</div>}
 </div>;
}

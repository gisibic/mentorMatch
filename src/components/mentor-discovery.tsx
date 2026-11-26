"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type Mentor = {
  id: string; name: string; bio: string; experienceYears: number;
  englishLevel?: string | null; skills?: string[]; focusAreas?: string[];
  teachingLevels?: string[]; topics?: { id: string; name: string }[];
  score?: number; reasons?: string[];
};
type Filters = { skills: string[]; focusAreas: string[]; teachingLevels: string[] };
type Directory = { mentors: Mentor[]; total: number; totalPages: number; filters: Filters };
const EMPTY_FILTERS: Filters = { skills: [], focusAreas: [], teachingLevels: [] };

export function MentorDiscovery({ recommended = false }: { recommended?: boolean }) {
  const [q, setQ] = useState("");
  const [skill, setSkill] = useState("");
  const [area, setArea] = useState("");
  const [teachingLevel, setTeachingLevel] = useState("");
  const [englishLevel, setEnglishLevel] = useState("");
  const [minExperience, setMinExperience] = useState("");
  const [page, setPage] = useState(1);
  const [mentors, setMentors] = useState<Mentor[]>([]);
  const [filterOptions, setFilterOptions] = useState<Filters>(EMPTY_FILTERS);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);

  const activeFilterCount = [q, skill, area, teachingLevel, englishLevel, minExperience].filter(Boolean).length;
  const clearFilters = () => {
    setQ(""); setSkill(""); setArea(""); setTeachingLevel("");
    setEnglishLevel(""); setMinExperience(""); setPage(1);
    setRefresh(n => n + 1);
  };

  useEffect(() => {
    const abort = new AbortController();
    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    if (skill) params.set("skill", skill);
    if (area) params.set("area", area);
    if (teachingLevel) params.set("teachingLevel", teachingLevel);
    if (englishLevel) params.set("englishLevel", englishLevel);
    if (minExperience) params.set("minExperience", minExperience);
    if (!recommended) params.set("page", String(page));
    // Matching Top 5 là màn khác. Trang 'Xem tất cả' luôn dùng /api/mentors.
    const path = recommended ? "/api/mentors/recommendations" : "/api/mentors";
    setLoading(true); setError("");
    fetch(`${path}?${params.toString()}`, { signal: abort.signal, cache: "no-store" })
      .then(async response => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Không tải được danh sách Mentor.");
        return data as Directory;
      })
      .then(data => {
        if (abort.signal.aborted) return;
        setMentors(Array.isArray(data.mentors) ? data.mentors : []);
        setTotal(typeof data.total === "number" ? data.total : data.mentors?.length ?? 0);
        setTotalPages(typeof data.totalPages === "number" ? data.totalPages : 1);
        if (data.filters) setFilterOptions(data.filters);
      })
      .catch(err => { if (!abort.signal.aborted) { setError(err instanceof Error ? err.message : "Lỗi không xác định"); setMentors([]); } })
      .finally(() => { if (!abort.signal.aborted) setLoading(false); });
    return () => abort.abort();
  }, [q, skill, area, teachingLevel, englishLevel, minExperience, page, recommended, refresh]);

  return <section className="space-y-5">
    <div className="mm-card space-y-5 p-5 sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-lg font-bold text-[#352C49]">{recommended ? "Tinh chỉnh gợi ý cho bạn" : "Bộ lọc Mentor"}</h2><p className="mt-1 text-[15px] text-[#756A83]">Dựa trên dữ liệu chuyên môn được Mentor cập nhật.</p></div><button type="button" onClick={clearFilters} className="mm-btn-secondary text-[15px]">Xóa bộ lọc{activeFilterCount ? ` (${activeFilterCount})` : ""}</button></div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <label className="space-y-2 text-[15px] font-semibold text-[#534564]">Tên hoặc giới thiệu<input className="mm-input font-normal" value={q} onChange={e=>{setQ(e.target.value);setPage(1)}} placeholder="Tìm tên Mentor..."/></label>
        <label className="space-y-2 text-[15px] font-semibold text-[#534564]">Kỹ năng giảng dạy<select className="mm-input font-normal" value={skill} onChange={e=>{setSkill(e.target.value);setPage(1)}}><option value="">Tất cả kỹ năng</option>{filterOptions.skills.map(v=><option key={v} value={v}>{v}</option>)}</select></label>
        <label className="space-y-2 text-[15px] font-semibold text-[#534564]">Lĩnh vực / mục tiêu<select className="mm-input font-normal" value={area} onChange={e=>{setArea(e.target.value);setPage(1)}}><option value="">Tất cả lĩnh vực</option>{filterOptions.focusAreas.map(v=><option key={v} value={v}>{v}</option>)}</select></label>
        <label className="space-y-2 text-[15px] font-semibold text-[#534564]">Trình độ có thể dạy<select className="mm-input font-normal" value={teachingLevel} onChange={e=>{setTeachingLevel(e.target.value);setPage(1)}}><option value="">Tất cả</option>{["A1","A2","B1","B2","C1","C2"].map(v=><option key={v}>{v}</option>)}</select></label>
        <label className="space-y-2 text-[15px] font-semibold text-[#534564]">Năng lực tiếng Anh Mentor<select className="mm-input font-normal" value={englishLevel} onChange={e=>{setEnglishLevel(e.target.value);setPage(1)}}><option value="">Tất cả</option>{["B2","C1","C2"].map(v=><option key={v}>{v}</option>)}</select></label>
        <label className="space-y-2 text-[15px] font-semibold text-[#534564]">Số năm kinh nghiệm<select className="mm-input font-normal" value={minExperience} onChange={e=>{setMinExperience(e.target.value);setPage(1)}}><option value="">Không giới hạn</option>{[1,2,3,5,10].map(v=><option key={v} value={v}>Từ {v} năm</option>)}</select></label>
      </div>
    </div>
    <div className="flex flex-wrap items-center justify-between gap-3"><p className="text-[15px] font-semibold text-[#6B5C82]">{loading?"Đang tải Mentor...":recommended?`${mentors.length} Mentor trong Top 5 gợi ý`:`${total} Mentor phù hợp bộ lọc`}</p><button type="button" onClick={()=>setRefresh(v=>v+1)} className="text-[15px] font-semibold text-[#7356D8] hover:underline">↻ Tải lại danh sách</button></div>
    {loading&&<div className="grid gap-4 md:grid-cols-2">{[1,2,3,4].map(i=><div key={i} className="mm-card h-56 animate-pulse bg-[#F7F4FE]"/>)}</div>}
    {error&&<div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-5 text-[15px] text-red-700">{error} <button type="button" className="ml-3 underline" onClick={()=>setRefresh(v=>v+1)}>Thử lại</button></div>}
    {!loading&&!error&&mentors.length===0&&<div className="mm-card space-y-3 p-10 text-center"><h3 className="text-lg font-bold">Chưa tìm thấy Mentor phù hợp</h3><p className="text-[15px] text-[#756A83]">Thử mở rộng bộ lọc hoặc xem toàn bộ Mentor đã duyệt.</p><button type="button" className="mm-btn-secondary text-[15px]" onClick={clearFilters}>Xóa bộ lọc</button></div>}
    {!loading&&!error&&<div className="grid gap-4 lg:grid-cols-2">{mentors.map(mentor=><article key={mentor.id} className="mm-card flex h-full flex-col gap-4 p-6 transition hover:-translate-y-0.5 hover:border-[#CFC1ED] hover:shadow-[0_18px_42px_rgba(71,45,135,.09)]">
      <div className="flex items-start justify-between gap-4"><div className="flex min-w-0 items-center gap-3"><div className="relative flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-[#EEE7FF] text-xl font-extrabold text-[#7356D8]">{mentor.name?.charAt(0).toUpperCase()||"M"}<img src={`/api/avatars/${mentor.id}`} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" onError={e => { e.currentTarget.style.display = "none"; }} /></div><div className="min-w-0"><h3 className="truncate text-lg font-bold text-[#342C46]">{mentor.name}</h3><p className="mt-1 text-[13px] text-[#766A86]">Mentor tiếng Anh · {mentor.experienceYears} năm kinh nghiệm</p></div></div><span className="shrink-0 rounded-full bg-[#EDF8F3] px-3 py-1.5 text-[13px] font-bold text-[#227E54]">✓ Đã duyệt</span></div>
      <div className="flex flex-wrap gap-2">{mentor.englishLevel&&<span className="rounded-full bg-[#EEE9FC] px-3 py-1.5 text-[13px] font-semibold text-[#6851AD]">CEFR {mentor.englishLevel}</span>}{mentor.teachingLevels?.slice(0,3).map(v=><span key={v} className="rounded-full border border-[#E9E3F3] px-3 py-1.5 text-[13px] text-[#766989]">Dạy {v}</span>)}</div>
      <p className="line-clamp-3 min-h-[58px] text-[15px] leading-6 text-[#716580]">{mentor.bio||"Mentor sẵn sàng đồng hành và hỗ trợ bạn cải thiện tiếng Anh."}</p>
      {(mentor.skills?.length??0)>0&&<div className="flex flex-wrap gap-2">{mentor.skills!.slice(0,5).map(v=><span key={v} className="rounded-lg bg-[#F7F4FD] px-2.5 py-1.5 text-[13px] font-medium text-[#655388]">{v}</span>)}</div>}
      {(mentor.focusAreas?.length??0)>0&&<p className="text-[13px] leading-5 text-[#766A86]">Lĩnh vực: {mentor.focusAreas!.slice(0,3).join(" · ")}</p>}
      {typeof mentor.score==="number"&&<div className="rounded-xl bg-[#F7F4FD] p-3"><div className="mb-2 flex justify-between text-[15px]"><span className="font-semibold text-[#61507D]">Điểm phù hợp</span><strong className="text-[#7356D8]">{mentor.score}/100</strong></div><div className="h-2 overflow-hidden rounded-full bg-[#E6DDFC]"><div className="h-full rounded-full bg-[#8B70E5]" style={{width:`${Math.max(0,Math.min(100,mentor.score))}%`}}/></div>{mentor.reasons?.length?<p className="mt-2 text-[13px] text-[#766A89]">{mentor.reasons.slice(0,2).join(" · ")}</p>:null}</div>}
      <div className="mt-auto grid gap-2 border-t border-[#F0EBF7] pt-4 sm:grid-cols-2"><Link href={`/mentors/${mentor.id}`} className="mm-btn-secondary text-center text-[15px]">Xem hồ sơ</Link><Link href={`/mentors/${mentor.id}#dat-lich`} className="mm-btn-primary text-center text-[15px]">Đặt lịch học →</Link></div>
    </article>)}</div>}
    {!recommended&&totalPages>1&&<nav aria-label="Phân trang Mentor" className="flex items-center justify-center gap-4 pt-4"><button type="button" className="mm-btn-secondary text-[15px] disabled:opacity-40" disabled={page<=1||loading} onClick={()=>setPage(p=>Math.max(1,p-1))}>← Trang trước</button><span className="text-[15px] font-medium text-[#736782]">Trang {page}/{totalPages}</span><button type="button" className="mm-btn-secondary text-[15px] disabled:opacity-40" disabled={page>=totalPages||loading} onClick={()=>setPage(p=>p+1)}>Trang sau →</button></nav>}
  </section>;
}

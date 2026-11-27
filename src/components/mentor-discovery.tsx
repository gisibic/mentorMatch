"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AIMatchingAnalysis } from "@/components/ai-matching-analysis";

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
    {loading&&<div className={`grid gap-4 ${recommended ? "grid-cols-1" : "md:grid-cols-2"}`}>{[1,2,3,4].map(i=><div key={i} className="mm-card h-56 animate-pulse bg-[#F7F4FE]"/>)}</div>}
    {error&&<div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-5 text-[15px] text-red-700">{error} <button type="button" className="ml-3 underline" onClick={()=>setRefresh(v=>v+1)}>Thử lại</button></div>}
    {!loading&&!error&&mentors.length===0&&<div className="mm-card space-y-3 p-10 text-center"><h3 className="text-lg font-bold">Chưa tìm thấy Mentor phù hợp</h3><p className="text-[15px] text-[#756A83]">Thử mở rộng bộ lọc hoặc xem toàn bộ Mentor đã duyệt.</p><button type="button" className="mm-btn-secondary text-[15px]" onClick={clearFilters}>Xóa bộ lọc</button></div>}
    {!loading&&!error&&<div className={`grid items-start gap-5 ${recommended ? "grid-cols-1" : "lg:grid-cols-2"}`}>
      {mentors.map((mentor, index) => (
        <article
          key={mentor.id}
          className="mm-card min-w-0 overflow-hidden rounded-[24px] border border-[#DFD5EF] bg-white shadow-[0_14px_36px_rgba(67,42,112,.08)] transition-shadow hover:border-[#CFBEEC] hover:shadow-[0_20px_44px_rgba(67,42,112,.12)]"
        >
          <div className="space-y-5 p-5 sm:p-6 lg:p-7">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex min-w-0 flex-1 items-center gap-4 sm:gap-5">
                <div className="relative flex size-[76px] shrink-0 items-center justify-center overflow-hidden rounded-[20px] border border-[#D9CBF2] bg-gradient-to-br from-[#E9E0FF] to-[#F8F4FF] text-2xl font-extrabold text-[#6345BC] shadow-[0_10px_22px_rgba(115,86,216,.13)] sm:size-[88px] sm:rounded-[24px]">
                  {mentor.name?.charAt(0).toUpperCase() || "M"}
                  <img src={`/api/avatars/${mentor.id}`} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" onError={e => { e.currentTarget.style.display = "none"; }} />
                </div>
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="min-w-0 break-words text-[20px] font-extrabold leading-tight tracking-[-.02em] text-[#211A34] sm:text-[23px]">{mentor.name}</h3>
                    {recommended && <span className="rounded-full border border-[#E1D6F6] bg-[#F6F1FF] px-2.5 py-1 text-[11px] font-extrabold text-[#6647B6]">TOP {index+1}</span>}
                  </div>
                  <p className="text-[14px] font-medium leading-6 text-[#5D536E]">Mentor tiếng Anh · Đồng hành học tập 1:1</p>
                  <div className="flex flex-wrap gap-2">
                    {mentor.englishLevel && <span className="inline-flex items-center rounded-lg border border-[#D6C5F6] bg-[#F0EAFF] px-2.5 py-1 text-[12px] font-extrabold text-[#5E40AD]">CEFR {mentor.englishLevel}</span>}
                    <span className="inline-flex items-center rounded-lg border border-[#D8E9DD] bg-[#F0FAF3] px-2.5 py-1 text-[12px] font-bold text-[#246C48]">✓ Đã được duyệt</span>
                  </div>
                </div>
              </div>
              {typeof mentor.score === "number" && (
                <div className="min-w-[126px] rounded-[17px] border border-[#DAD0F1] bg-gradient-to-br from-[#F3EEFF] to-white px-4 py-3 text-center shadow-[0_8px_20px_rgba(115,86,216,.08)]">
                  <p className="text-[11px] font-extrabold uppercase tracking-[.08em] text-[#67578A]">Phù hợp</p>
                  <p className="mt-0.5 text-[28px] font-black leading-tight tracking-tight text-[#6042B8] tabular-nums">{mentor.score}<span className="text-[14px] font-bold text-[#7C6C9D]">/100</span></p>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#E5DCF6]"><div className="h-full rounded-full bg-gradient-to-r from-[#7356D8] to-[#B18EF1]" style={{width:`${Math.max(0,Math.min(100,mentor.score))}%`}} /></div>
                </div>
              )}
            </div>

            <p className="text-[15px] leading-7 text-[#494056]">{mentor.bio || "Mentor sẵn sàng đồng hành và hỗ trợ bạn cải thiện tiếng Anh."}</p>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-[#E5DBF1] bg-[#FBF9FF] p-4">
                <p className="mb-2.5 flex items-center gap-2 text-[12px] font-extrabold uppercase tracking-[.06em] text-[#655481]"><span aria-hidden="true" className="text-lg text-[#7356D8]">✧</span> Kỹ năng nổi bật</p>
                <div className="flex flex-wrap gap-2">
                  {mentor.skills?.length ? mentor.skills.slice(0,6).map(v => <span key={v} className="inline-flex rounded-full border border-[#D9C9F4] bg-white px-3 py-1.5 text-[13px] font-bold text-[#6045A3] shadow-[0_3px_8px_rgba(115,86,216,.04)]">{v}</span>) : <span className="text-[13px] text-[#736A80]">Chưa cập nhật kỹ năng</span>}
                </div>
              </div>
              <div className="rounded-2xl border border-[#E5DBF1] bg-[#FBF9FF] p-4">
                <p className="mb-2.5 flex items-center gap-2 text-[12px] font-extrabold uppercase tracking-[.06em] text-[#655481]"><span aria-hidden="true" className="text-lg text-[#7356D8]">◷</span> Kinh nghiệm & trình độ</p>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-baseline gap-1 rounded-xl border border-[#E2D7F3] bg-white px-3 py-1.5 text-[13px] font-semibold text-[#55436F]"><strong className="text-lg font-extrabold text-[#4C347F]">{Math.max(0, mentor.experienceYears ?? 0)}</strong> năm kinh nghiệm</span>
                  {mentor.teachingLevels?.slice(0,4).map(v => <span key={v} className="rounded-lg border border-[#DBE5F2] bg-white px-2.5 py-1.5 text-[12px] font-bold text-[#4A607A]">Dạy {v}</span>)}
                </div>
              </div>
            </div>
            {!!mentor.focusAreas?.length && <div className="flex flex-wrap items-center gap-2 text-[13px] leading-6"><span className="font-extrabold text-[#514368]">Chủ đề thế mạnh:</span>{mentor.focusAreas.slice(0,4).map(v => <span key={v} className="rounded-lg border border-[#E5DEEF] bg-white px-2.5 py-1 font-medium text-[#57496D]">{v}</span>)}</div>}
            {recommended && !!mentor.reasons?.length && <div className="rounded-xl border border-[#E6DEF1] bg-[#FAF8FE] px-4 py-3 text-[13px] leading-6 text-[#655676]"><span className="font-bold text-[#503B7D]">Tiêu chí Matching: </span>{mentor.reasons.slice(0,3).join(" · ")}</div>}
          </div>

          {recommended && <div className="min-w-0 border-t border-[#EBE4F4] px-5 py-4 sm:px-6 lg:px-7"><AIMatchingAnalysis key={mentor.id} mentorId={mentor.id} mentorName={mentor.name} /></div>}
          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[#EBE4F4] bg-[#FCFBFF] px-5 py-4 sm:px-6 lg:px-7">
            <Link href={`/mentors/${mentor.id}`} className="mm-btn-secondary min-w-[136px] text-center text-[14px]">Xem hồ sơ</Link>
            <Link href={`/mentors/${mentor.id}#dat-lich`} className="mm-btn-primary min-w-[152px] text-center text-[14px]">Đặt lịch học →</Link>
          </div>
        </article>
      ))}
    </div>}
    {!recommended&&totalPages>1&&<nav aria-label="Phân trang Mentor" className="flex items-center justify-center gap-4 pt-4"><button type="button" className="mm-btn-secondary text-[15px] disabled:opacity-40" disabled={page<=1||loading} onClick={()=>setPage(p=>Math.max(1,p-1))}>← Trang trước</button><span className="text-[15px] font-medium text-[#736782]">Trang {page}/{totalPages}</span><button type="button" className="mm-btn-secondary text-[15px] disabled:opacity-40" disabled={page>=totalPages||loading} onClick={()=>setPage(p=>p+1)}>Trang sau →</button></nav>}
  </section>;
}

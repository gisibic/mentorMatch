"use client";

import { useCallback, useEffect, useState } from "react";

type Mentor = {
  id: string; bio: string | null; experienceYears: number; maxMentees: number;
  user: {
    fullName: string; email: string;
    mentorEvidence: { fileName: string; mimeType: string } | null;
    mentorIntake: {
      userId: string; englishLevel: string | null; englishEvidence: string | null;
      skills: string[]; focusAreas: string[]; teachingLevels: string[];
      teachingStyles: string[]; introduction: string; submittedAt: string;
    } | null;
  };
  topics: { topic: { name: string } }[];
};

function Tags({ values }: { values: string[] }) {
  return values.length ? <div className="mt-2 flex flex-wrap gap-2">{values.map(value => <span key={value} className="rounded-full border border-[#D9CBF0] bg-[#F7F3FF] px-3 py-1.5 text-[13px] font-bold text-[#6146A8]">{value}</span>)}</div> : <p className="mt-2 text-[14px] text-[#71677F]">Chưa khai báo</p>;
}
function Group({ title, values }: { title: string; values: string[] }) {
  return <div className="rounded-2xl border border-[#E5DDF1] bg-[#FCFBFF] p-4"><p className="text-[12px] font-extrabold uppercase tracking-[.07em] text-[#66518B]">{title}</p><Tags values={values} /></div>;
}

export function MentorApprovalList() {
  const [mentors, setMentors] = useState<Mentor[]>([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const reload = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/mentor-approvals", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || `Không thể tải hồ sơ (HTTP ${res.status}).`);
      setMentors(data.mentors ?? []);
      setMessage("");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Có lỗi kết nối.");
    } finally { setLoading(false); }
  }, []);
  useEffect(() => { void reload(); }, [reload]);

  async function decide(id: string, decision: "APPROVED" | "REJECTED") {
    if (!window.confirm(decision === "APPROVED" ? "Xác nhận duyệt hồ sơ Mentor?" : "Xác nhận từ chối hồ sơ Mentor?")) return;
    setBusyId(id); setMessage("");
    try {
      const response = await fetch(`/api/admin/mentor-approvals/${id}`, {
        method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ decision }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Không cập nhật được hồ sơ.");
      await reload();
      setMessage(decision === "APPROVED" ? "Đã phê duyệt hồ sơ." : "Đã từ chối hồ sơ.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Có lỗi.");
    } finally { setBusyId(""); }
  }

  return <section className="space-y-5">
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-[20px] border border-[#DDD3ED] bg-white p-5 shadow-[0_10px_26px_rgba(74,57,128,.07)]">
      <div><h2 className="text-[18px] font-extrabold text-[#2B2041]">Hồ sơ chờ xét duyệt</h2><p className="mt-1 text-[14px] leading-6 text-[#5E536D]">Chỉ hiển thị Mentor đã gửi hồ sơ hoàn chỉnh. Kiểm tra minh chứng trước khi duyệt.</p></div>
      <div className="flex items-center gap-3"><span className="rounded-full border border-[#E3D1AC] bg-amber-50 px-3 py-2 text-[13px] font-extrabold text-amber-800">{mentors.length} hồ sơ</span><button type="button" onClick={() => void reload()} disabled={loading || !!busyId} className="mm-btn-secondary disabled:opacity-50">{loading ? "Đang tải..." : "↻ Làm mới"}</button></div>
    </div>
    {message && <p role="status" className="rounded-xl border border-[#DCD0EE] bg-[#F9F6FF] px-4 py-3 text-[14px] font-semibold text-[#584177]">{message}</p>}
    {loading ? <div className="grid gap-4">{[1,2].map(i => <div key={i} className="h-48 animate-pulse rounded-2xl border border-[#E2D9F1] bg-[#F3EFFF]" />)}</div>
    : mentors.length === 0 ? <div className="rounded-[22px] border border-dashed border-[#D5C8EA] bg-white p-10 text-center shadow-[0_8px_20px_rgba(74,57,128,.05)]"><div className="mx-auto grid size-12 place-items-center rounded-2xl bg-[#F2ECFF] text-2xl text-[#6C50BD]">✓</div><h3 className="mt-4 text-lg font-extrabold text-[#2A203F]">Không có hồ sơ đang chờ duyệt</h3><p className="mt-2 text-[14px] text-[#62576D]">Danh sách sẽ cập nhật khi Mentor gửi hồ sơ mới hoặc chỉnh sửa hồ sơ chuyên môn.</p></div>
    : <div className="space-y-4">{mentors.map(mentor => {
      const intake = mentor.user.mentorIntake;
      const hasDescription = Boolean(intake?.englishEvidence?.trim());
      const hasEvidence = Boolean(mentor.user.mentorEvidence);
      const eligible = hasDescription && hasEvidence;
      const opened = expanded[mentor.id] ?? true;
      return <article key={mentor.id} className="overflow-hidden rounded-[22px] border border-[#DCD1ED] bg-white shadow-[0_14px_30px_rgba(65,43,112,.08)]">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#EAE2F4] bg-gradient-to-r from-[#FAF8FF] to-white px-5 py-5 sm:px-6">
          <div className="flex min-w-0 items-center gap-4"><div className="grid size-14 shrink-0 place-items-center rounded-2xl border border-[#DAD0EE] bg-[#EFEAFF] text-xl font-extrabold text-[#6747B8]">{mentor.user.fullName.slice(0,1).toLocaleUpperCase("vi-VN")}</div><div className="min-w-0"><h3 className="text-[19px] font-extrabold text-[#291F3E]">{mentor.user.fullName}</h3><p className="mt-0.5 break-all text-[14px] text-[#5E536B]">{mentor.user.email}</p><p className="mt-1 text-[13px] font-bold text-[#6247A5]">Trình độ {intake?.englishLevel ?? "Chưa cập nhật"} · {mentor.experienceYears} năm kinh nghiệm</p></div></div>
          <div className="flex flex-wrap items-center gap-2"><span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-[13px] font-extrabold text-amber-800">◷ Chờ duyệt</span><button type="button" onClick={() => setExpanded(p => ({ ...p, [mentor.id]: !opened }))} aria-expanded={opened} className="rounded-xl border border-[#D7C8EC] bg-white px-3.5 py-2 text-[13px] font-extrabold text-[#6447B0] hover:bg-[#F6F1FF]">{opened ? "Thu gọn ↑" : "Xem hồ sơ ↓"}</button></div>
        </div>
        {opened && <div className="space-y-5 px-5 py-5 sm:px-6">
          <div className="grid gap-3 md:grid-cols-2">
            <div className={`rounded-2xl border p-4 ${hasDescription ? "border-[#DAD0ED] bg-[#FCFBFF]" : "border-amber-200 bg-amber-50"}`}><p className="text-[12px] font-extrabold uppercase tracking-[.07em] text-[#695580]">Mô tả chứng chỉ hoặc kinh nghiệm</p><p className="mt-2 whitespace-pre-wrap text-[14px] leading-6 text-[#40354F]">{intake?.englishEvidence?.trim() || "Chưa bổ sung mô tả bắt buộc."}</p></div>
            <div className={`rounded-2xl border p-4 ${hasEvidence ? "border-[#DAD0ED] bg-[#FCFBFF]" : "border-amber-200 bg-amber-50"}`}><p className="text-[12px] font-extrabold uppercase tracking-[.07em] text-[#695580]">Minh chứng đính kèm</p>{hasEvidence ? <><p className="mt-2 break-all text-[14px] font-bold text-[#3D3155]">{mentor.user.mentorEvidence?.fileName}</p>{intake?.userId && <a href={`/api/admin/mentor-evidence/${intake.userId}`} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex min-h-9 items-center rounded-xl border border-[#D1C1EC] bg-white px-3.5 text-[13px] font-extrabold text-[#6345B6] shadow-[0_4px_12px_rgba(72,52,126,.06)] hover:bg-[#F6F1FF]">Xem tệp minh chứng ↗</a>}</> : <p className="mt-2 text-[14px] font-semibold text-amber-800">Chưa tải tệp minh chứng.</p>}</div>
          </div>
          <div className="grid gap-3 md:grid-cols-2"><Group title="Kỹ năng giảng dạy" values={intake?.skills ?? []} /><Group title="Chủ đề thế mạnh" values={intake?.focusAreas?.length ? intake.focusAreas : mentor.topics.map(t => t.topic.name)} /><Group title="Trình độ giảng dạy" values={intake?.teachingLevels ?? []} /><Group title="Phương pháp giảng dạy" values={intake?.teachingStyles ?? []} /></div>
          <div className="rounded-2xl border border-[#E4DCF0] bg-[#FCFBFF] p-4"><p className="text-[12px] font-extrabold uppercase tracking-[.07em] text-[#695580]">Giới thiệu chuyên môn</p><p className="mt-2 whitespace-pre-wrap text-[14px] leading-7 text-[#473C56]">{intake?.introduction || mentor.bio || "Chưa có"}</p></div>
          {!eligible && <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-[13px] font-bold text-amber-800">Hồ sơ chưa đủ mô tả hoặc tệp minh chứng; cần bổ sung trước khi duyệt.</p>}
          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[#EEE8F5] pt-5"><button type="button" disabled={!!busyId} onClick={() => void decide(mentor.id, "REJECTED")} className="inline-flex min-h-11 items-center justify-center rounded-xl border border-rose-200 bg-white px-5 text-[14px] font-extrabold text-rose-700 shadow-[0_4px_12px_rgba(126,41,56,.05)] hover:bg-rose-50 disabled:opacity-50">{busyId === mentor.id ? "Đang xử lý..." : "Từ chối"}</button><button type="button" disabled={!!busyId || !eligible} onClick={() => void decide(mentor.id, "APPROVED")} className="inline-flex min-h-11 items-center justify-center rounded-xl border border-[#684AC6] bg-[#7356D8] px-5 text-[14px] font-extrabold text-white shadow-[0_10px_22px_rgba(115,86,216,.22)] hover:bg-[#6345C0] disabled:cursor-not-allowed disabled:opacity-50">{busyId === mentor.id ? "Đang xử lý..." : "✓ Duyệt Mentor"}</button></div>
        </div>}
      </article>;
    })}</div>}
  </section>;
}

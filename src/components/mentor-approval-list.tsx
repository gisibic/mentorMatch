"use client";

import { useCallback, useEffect, useState } from "react";

type Mentor = {
  id: string;
  bio: string | null;
  experienceYears: number;
  maxMentees: number;
  user: {
    fullName: string;
    email: string;
    mentorEvidence: { fileName: string; mimeType: string } | null;
    mentorIntake: {
      userId: string;
      englishLevel: string | null;
      englishEvidence: string | null;
      skills: string[];
      focusAreas: string[];
      teachingLevels: string[];
      teachingStyles: string[];
      introduction: string;
      submittedAt: string;
    } | null;
  };
  topics: { topic: { name: string } }[];
};

function Tags({ values }: { values: string[] }) {
  return values.length ? (
    <div className="mt-2 flex flex-wrap gap-2">
      {values.map((value) => <span key={value} className="rounded-full bg-blue-50 px-3 py-1 text-[13px] font-semibold text-blue-800">{value}</span>)}
    </div>
  ) : <p className="mt-1 text-[15px] text-slate-500">Chưa khai báo</p>;
}

export function MentorApprovalList() {
  const [mentors, setMentors] = useState<Mentor[]>([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");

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
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void reload(); }, [reload]);

  async function decide(id: string, decision: "APPROVED" | "REJECTED") {
    if (!window.confirm(decision === "APPROVED" ? "Xác nhận duyệt hồ sơ Mentor?" : "Xác nhận từ chối hồ sơ Mentor?")) return;
    setBusyId(id);
    setMessage("");
    try {
      const response = await fetch(`/api/admin/mentor-approvals/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ decision }),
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
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <p className="text-[15px] font-medium text-slate-700">Hồ sơ Mentor đã hoàn thành onboarding và đang chờ duyệt</p>
        <p className="text-[13px] text-slate-500">Danh sách sẽ không gồm tài khoản mới đăng ký nhưng chưa gửi onboarding.</p>
      </div>
      <button type="button" onClick={() => void reload()} disabled={loading || !!busyId}
        className="rounded-xl border border-slate-200 px-4 py-2 text-[15px] font-semibold hover:bg-slate-50 disabled:opacity-50">{loading ? "Đang tải..." : "Làm mới"}</button>
    </div>
    {message && <p role="status" className="rounded-xl bg-slate-100 p-3 text-[15px] text-slate-700">{message}</p>}
    {loading ? <p className="rounded-xl bg-slate-50 p-5 text-[15px] text-slate-600">Đang tải danh sách hồ sơ...</p> :
      mentors.length === 0 ? <p className="rounded-xl border border-dashed border-slate-200 p-5 text-[15px] text-slate-600">Chưa có hồ sơ Mentor hoàn thành onboarding đang chờ duyệt.</p> :
      mentors.map((mentor) => {
        const intake = mentor.user.mentorIntake;
        return <article key={mentor.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div><h2 className="text-xl font-bold text-slate-900">{mentor.user.fullName}</h2>
              <p className="text-[15px] text-slate-500">{mentor.user.email}</p></div>
            <span className="rounded-full bg-amber-50 px-3 py-1 text-[13px] font-semibold text-amber-800">Chờ duyệt</span>
          </div>
          <p className="text-[15px] text-slate-800"><strong>Trình độ tiếng Anh:</strong> {intake?.englishLevel || "Chưa khai báo"}</p>
          {intake?.englishEvidence && <p className="text-[15px] text-[#50445E]"><strong>Mô tả minh chứng:</strong> {intake.englishEvidence}</p>}
          {mentor.user.mentorEvidence ? <a href={`/api/admin/mentor-evidence/${intake?.userId}`} target="_blank" rel="noopener noreferrer" className="inline-flex rounded-xl border border-[#DDD4F2] bg-[#F6F2FF] px-4 py-2.5 text-[15px] font-semibold text-[#7356D8] hover:bg-[#EEE8FF]">Xem tệp minh chứng: {mentor.user.mentorEvidence.fileName}</a> : <p className="rounded-xl bg-amber-50 p-3 text-[15px] text-amber-800">Mentor chưa tải tệp minh chứng, chưa thể duyệt.</p>}
          <div><p className="text-[15px] font-semibold text-slate-700">Kỹ năng hướng dẫn</p><Tags values={intake?.skills ?? []}/></div>
          <div><p className="text-[15px] font-semibold text-slate-700">Chủ đề</p><Tags values={intake?.focusAreas?.length ? intake.focusAreas : mentor.topics.map(t=>t.topic.name)}/></div>
          <div><p className="text-[15px] font-semibold text-slate-700">Trình độ học viên có thể hướng dẫn</p><Tags values={intake?.teachingLevels ?? []}/></div>
          <div><p className="text-[15px] font-semibold text-slate-700">Phương pháp giảng dạy</p><Tags values={intake?.teachingStyles ?? []}/></div>
          <p className="whitespace-pre-wrap text-[15px] text-slate-700"><strong>Giới thiệu:</strong> {intake?.introduction || mentor.bio || "Chưa có"}</p>
          <div className="flex flex-wrap gap-3 pt-2">
            <button type="button" disabled={!!busyId || !mentor.user.mentorEvidence} onClick={() => void decide(mentor.id, "APPROVED")}
              className="rounded-xl bg-green-700 px-5 py-2.5 text-[15px] font-semibold text-white hover:bg-green-800 disabled:opacity-50">Duyệt Mentor</button>
            <button type="button" disabled={!!busyId} onClick={() => void decide(mentor.id, "REJECTED")}
              className="rounded-xl bg-red-700 px-5 py-2.5 text-[15px] font-semibold text-white hover:bg-red-800 disabled:opacity-50">Từ chối</button>
          </div>
        </article>;
      })}
  </section>;
}

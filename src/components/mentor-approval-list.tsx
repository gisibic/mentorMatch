"use client";

import { useCallback, useEffect, useState } from "react";

type Mentor = {
  id: string;
  bio: string | null;
  experienceYears: number;
  maxMentees: number;
  user: { fullName: string; email: string };
  topics: { topic: { name: string } }[];
};

export function MentorApprovalList() {
  const [mentors, setMentors] = useState<Mentor[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const reload = useCallback(async () => {
    const response = await fetch("/api/admin/mentor-approvals", {
      cache: "no-store",
    });
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || "Không tải được danh sách Mentor.");
    }
    setMentors(Array.isArray(data.mentors) ? data.mentors : []);
  }, []);

  useEffect(() => {
    reload()
      .catch((err) => setError(err instanceof Error ? err.message : "Có lỗi khi tải hồ sơ."))
      .finally(() => setLoading(false));
  }, [reload]);

  async function decide(id: string, decision: "APPROVED" | "REJECTED") {
    const action = decision === "APPROVED" ? "duyệt" : "từ chối";
    if (!window.confirm(`Anh có chắc muốn ${action} hồ sơ Mentor này?`)) return;

    setBusyId(id);
    setError("");
    setSuccess("");

    try {
      const response = await fetch(`/api/admin/mentor-approvals/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ decision }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Không thể cập nhật hồ sơ.");
      }
      await reload();
      setSuccess(`Đã ${action} hồ sơ Mentor thành công.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Có lỗi không xác định.");
    } finally {
      setBusyId(null);
    }
  }

  if (loading) return <p className="py-5 text-slate-600">Đang tải danh sách Mentor...</p>;

  return (
    <section className="space-y-4">
      {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-red-700">{error}</p>}
      {success && <p role="status" className="rounded-lg bg-green-50 p-3 text-green-800">{success}</p>}
      {mentors.length === 0 && (
        <p className="rounded-lg bg-slate-100 p-4 text-slate-700">Không có hồ sơ Mentor đang chờ duyệt.</p>
      )}

      {mentors.map((mentor) => (
        <article key={mentor.id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-slate-900">{mentor.user.fullName}</h2>
              <p className="text-sm text-slate-500">{mentor.user.email}</p>
            </div>
            <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-900">Chờ duyệt</span>
          </div>
          <p className="mt-4 whitespace-pre-wrap break-words text-slate-800">{mentor.bio || "Chưa có giới thiệu"}</p>
          <p className="mt-3 text-sm text-slate-700">Kinh nghiệm: {mentor.experienceYears} năm · Nhận tối đa: {mentor.maxMentees} Mentee</p>
          <p className="mt-2 text-sm text-slate-700">Chủ đề: {mentor.topics.map((item) => item.topic.name).join(", ") || "Chưa chọn chủ đề"}</p>

          <div className="mt-6 flex flex-wrap gap-3 border-t border-slate-200 pt-4">
            <button
              type="button"
              disabled={busyId !== null}
              onClick={() => decide(mentor.id, "APPROVED")}
              style={{ display: "inline-block", backgroundColor: "#15803d", color: "#ffffff", opacity: busyId ? 0.6 : 1 }}
              className="min-w-32 cursor-pointer rounded-lg px-5 py-3 text-center text-sm font-bold shadow-sm disabled:cursor-not-allowed"
            >
              {busyId === mentor.id ? "Đang xử lý..." : "✓ Duyệt hồ sơ"}
            </button>
            <button
              type="button"
              disabled={busyId !== null}
              onClick={() => decide(mentor.id, "REJECTED")}
              style={{ display: "inline-block", backgroundColor: "#b91c1c", color: "#ffffff", opacity: busyId ? 0.6 : 1 }}
              className="min-w-32 cursor-pointer rounded-lg px-5 py-3 text-center text-sm font-bold shadow-sm disabled:cursor-not-allowed"
            >
              {busyId === mentor.id ? "Đang xử lý..." : "✕ Từ chối"}
            </button>
          </div>
        </article>
      ))}
    </section>
  );
}

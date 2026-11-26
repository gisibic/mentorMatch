"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

export type AdminDirectoryUser = {
  id: string;
  name: string;
  email: string;
  status: string;
  registeredAt: string;
  onboardingDone: boolean;
  approvalStatus?: string | null;
  englishLevel?: string | null;
  experienceYears?: number | null;
  currentLevel?: string | null;
  targetLevel?: string | null;
  goal?: string | null;
  skills: string[];
};

type Role = "MENTEE" | "MENTOR";

const labels: Record<string, string> = {
  ACTIVE: "Đang hoạt động",
  SUSPENDED: "Tạm khóa",
  PENDING: "Chờ duyệt",
  APPROVED: "Đã duyệt",
  REJECTED: "Từ chối",
};

function mentorState(user: AdminDirectoryUser): string {
  if (user.approvalStatus === "APPROVED") return "APPROVED";
  if (user.approvalStatus === "REJECTED") return "REJECTED";
  return user.onboardingDone ? "PENDING" : "INCOMPLETE";
}

export function AdminUserDirectory({ role, users }: { role: Role; users: AdminDirectoryUser[] }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("ALL");
  const [expanded, setExpanded] = useState<string | null>(null);
  const isMentor = role === "MENTOR";
  const filtered = useMemo(() => users.filter((user) => {
    const text = query.trim().toLocaleLowerCase("vi");
    const matchesText = `${user.name} ${user.email} ${user.englishLevel ?? ""}`.toLocaleLowerCase("vi").includes(text);
    const matchesStatus = filter === "ALL" || (isMentor ? mentorState(user) === filter : user.status === filter);
    return matchesText && matchesStatus;
  }), [users, query, filter, isMentor]);
  const submitted = isMentor ? users.filter(u => mentorState(u) === "PENDING").length : 0;
  return <section className="space-y-6">
    <div className="rounded-3xl bg-gradient-to-br from-slate-950 via-blue-950 to-blue-700 p-6 text-white shadow-lg sm:p-8">
      <p className="text-[13px] font-bold uppercase tracking-widest text-blue-200">ADMIN · QUẢN LÝ NGƯỜI DÙNG</p>
      <h1 className="mt-3 text-2xl font-extrabold sm:text-3xl">Tất cả {isMentor ? "Mentor" : "Mentee"}</h1>
      <p className="mt-2 text-[15px] text-blue-100">Theo dõi tài khoản, trạng thái và hồ sơ {isMentor ? "người hướng dẫn" : "người học"}.</p>
      <div className="mt-5 flex flex-wrap gap-2 text-[15px]">
        <span className="rounded-xl bg-white/15 px-3 py-2">Tổng số: <strong>{users.length}</strong></span>
        {isMentor && <span className="rounded-xl bg-white/15 px-3 py-2">Đã nộp chờ duyệt: <strong>{submitted}</strong></span>}
      </div>
    </div>
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      <div className="grid gap-3 sm:grid-cols-[1fr_200px]">
        <label className="block"><span className="mb-1.5 block text-[13px] font-semibold text-slate-600">Tìm theo tên hoặc email</span>
          <input aria-label="Tìm kiếm người dùng" value={query} onChange={e => setQuery(e.target.value)} placeholder="Nhập tên hoặc email..." className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-[15px] outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" />
        </label>
        <label className="block"><span className="mb-1.5 block text-[13px] font-semibold text-slate-600">Lọc trạng thái</span>
          <select value={filter} onChange={e => setFilter(e.target.value)} className="w-full rounded-xl border border-slate-300 bg-white px-3 py-3 text-[15px] outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100">
            <option value="ALL">Tất cả trạng thái</option>
            {isMentor ? <><option value="INCOMPLETE">Chưa onboarding</option><option value="PENDING">Chờ duyệt</option><option value="APPROVED">Đã duyệt</option><option value="REJECTED">Bị từ chối</option></> : <><option value="ACTIVE">Đang hoạt động</option><option value="SUSPENDED">Tạm khóa</option></>}
          </select>
        </label>
      </div>
      <p className="mt-3 text-[13px] text-slate-500">Hiển thị {filtered.length}/{users.length} tài khoản</p>
    </div>
    {filtered.length === 0 ? <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center"><p className="font-semibold text-slate-800">Không tìm thấy tài khoản phù hợp</p><p className="mt-1 text-[15px] text-slate-500">Anh thử thay đổi từ khóa hoặc bộ lọc.</p></div> :
      <div className="space-y-3">
        {filtered.map(user => {
          const state = isMentor ? mentorState(user) : user.status;
          const badge = state === "APPROVED" || state === "ACTIVE" ? "bg-emerald-50 text-emerald-700" : state === "PENDING" ? "bg-amber-50 text-amber-700" : state === "REJECTED" || state === "SUSPENDED" ? "bg-rose-50 text-rose-700" : "bg-slate-100 text-slate-600";
          return <article key={user.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="flex min-w-0 flex-1 items-center gap-3"><div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 font-bold text-blue-700">{user.name.slice(0, 1).toLocaleUpperCase("vi")}</div><div className="min-w-0"><h2 className="font-bold text-slate-950">{user.name}</h2><p className="break-all text-[15px] text-slate-500">{user.email}</p></div></div>
              <div className="flex flex-wrap items-center gap-2"><span className={`rounded-full px-3 py-1 text-[13px] font-semibold ${badge}`}>{state === "INCOMPLETE" ? "Chưa onboarding" : labels[state] ?? state}</span><button type="button" onClick={() => setExpanded(x => x === user.id ? null : user.id)} aria-expanded={expanded === user.id} className="rounded-xl border border-slate-200 px-3 py-2 text-[15px] font-semibold text-blue-700 transition hover:bg-blue-50">{expanded === user.id ? "Thu gọn" : "Xem chi tiết"}</button></div>
            </div>
            {expanded === user.id && <div className="mt-4 space-y-3 border-t border-slate-100 pt-4 text-[15px] text-slate-700">
              <div className="grid gap-3 sm:grid-cols-2"><p><span className="text-slate-500">Mã tài khoản:</span> <span className="break-all font-mono text-[13px]">{user.id}</span></p><p><span className="text-slate-500">Ngày đăng ký:</span> {new Date(user.registeredAt).toLocaleDateString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" })}</p><p><span className="text-slate-500">Onboarding:</span> {user.onboardingDone ? "Đã hoàn thành" : "Chưa hoàn thành"}</p>{isMentor ? <><p><span className="text-slate-500">Tiếng Anh:</span> {user.englishLevel ?? "Chưa khai"}</p><p><span className="text-slate-500">Kinh nghiệm:</span> {user.experienceYears ?? 0} năm</p></> : <><p><span className="text-slate-500">Trình độ hiện tại:</span> {user.currentLevel ?? "Chưa khai"}</p><p><span className="text-slate-500">Mục tiêu:</span> {user.targetLevel ?? "Chưa khai"}</p></>}</div>
              {user.skills.length > 0 && <div className="flex flex-wrap gap-2">{user.skills.map(skill => <span key={skill} className="rounded-lg bg-blue-50 px-2.5 py-1 text-[13px] text-blue-700">{skill}</span>)}</div>}
              {!isMentor && user.goal && <p className="rounded-xl bg-slate-50 p-3"><span className="font-semibold">Mục tiêu học: </span>{user.goal}</p>}
              {isMentor && state === "PENDING" && <Link href="/admin/mentor-approvals" className="inline-flex rounded-xl bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700">Đến trang xét duyệt Mentor →</Link>}
            </div>}
          </article>;
        })}
      </div>}
  </section>;
}

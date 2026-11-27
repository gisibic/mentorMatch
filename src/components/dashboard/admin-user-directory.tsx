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
  ACTIVE: "Đang hoạt động", SUSPENDED: "Tạm khóa", PENDING: "Chờ duyệt",
  APPROVED: "Đã duyệt", REJECTED: "Từ chối", INCOMPLETE: "Chưa hoàn thành hồ sơ",
};
const stateClass: Record<string, string> = {
  ACTIVE: "border-emerald-200 bg-emerald-50 text-emerald-800",
  APPROVED: "border-emerald-200 bg-emerald-50 text-emerald-800",
  PENDING: "border-amber-200 bg-amber-50 text-amber-800",
  REJECTED: "border-rose-200 bg-rose-50 text-rose-800",
  SUSPENDED: "border-rose-200 bg-rose-50 text-rose-800",
  INCOMPLETE: "border-[#E2DCEA] bg-[#F7F5FB] text-[#655975]",
};
function mentorState(user: AdminDirectoryUser): string {
  if (user.approvalStatus === "APPROVED") return "APPROVED";
  if (user.approvalStatus === "REJECTED") return "REJECTED";
  return user.onboardingDone ? "PENDING" : "INCOMPLETE";
}
function InitialAvatar({ user }: { user: AdminDirectoryUser }) {
  const [broken, setBroken] = useState(false);
  return <div className="relative flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-[#DAD0EF] bg-gradient-to-br from-[#EFEAFF] to-[#FBF9FF] text-xl font-extrabold text-[#6849B8] shadow-[0_5px_14px_rgba(82,61,138,.08)]">
    {user.name.trim().slice(0, 1).toLocaleUpperCase("vi-VN") || "M"}
    {!broken && <img src={`/api/avatars/${user.id}`} alt="" className="absolute inset-0 size-full object-cover" loading="lazy" onError={() => setBroken(true)} />}
  </div>;
}

export function AdminUserDirectory({ role, users }: { role: Role; users: AdminDirectoryUser[] }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("ALL");
  const [expanded, setExpanded] = useState<string | null>(null);
  const isMentor = role === "MENTOR";
  const getState = (user: AdminDirectoryUser) => isMentor ? mentorState(user) : user.status;
  const filtered = useMemo(() => users.filter(user => {
    const search = query.trim().toLocaleLowerCase("vi-VN");
    const matchesText = `${user.name} ${user.email} ${user.englishLevel ?? ""}`.toLocaleLowerCase("vi-VN").includes(search);
    return matchesText && (filter === "ALL" || (isMentor ? mentorState(user) : user.status) === filter);
  }), [users, query, filter, isMentor]);
  const active = users.filter(u => ["APPROVED", "ACTIVE"].includes(getState(u))).length;
  const pending = users.filter(u => getState(u) === (isMentor ? "PENDING" : "SUSPENDED")).length;
  const incomplete = users.filter(u => !u.onboardingDone).length;
  const filters = isMentor
    ? [["ALL", "Tất cả"], ["APPROVED", "Đã duyệt"], ["PENDING", "Chờ duyệt"], ["REJECTED", "Từ chối"], ["INCOMPLETE", "Chưa hoàn thành"]]
    : [["ALL", "Tất cả"], ["ACTIVE", "Đang hoạt động"], ["SUSPENDED", "Tạm khóa"]];

  return <section className="space-y-6 pb-8 text-[#2A213C]">
    <header className="relative overflow-hidden rounded-[26px] border border-[#DCCFF3] bg-gradient-to-r from-[#EEE8FF] via-[#F9F6FF] to-white px-6 py-7 shadow-[0_14px_34px_rgba(78,53,137,.10)] sm:px-8">
      <div aria-hidden="true" className="pointer-events-none absolute -right-14 -top-16 size-48 rounded-full border-[30px] border-white/45" />
      <div className="relative"><p className="text-[12px] font-extrabold uppercase tracking-[.15em] text-[#6C4FC1]">ADMIN · QUẢN LÝ TÀI KHOẢN</p>
        <h1 className="mt-2 text-[28px] font-extrabold tracking-tight text-[#251B3A] sm:text-[32px]">Tất cả {isMentor ? "Mentor" : "Mentee"}</h1>
        <p className="mt-2 max-w-2xl text-[15px] leading-7 text-[#51475F]">Theo dõi hồ sơ, trạng thái và thông tin {isMentor ? "người hướng dẫn" : "người học"} tại một nơi.</p>
      </div>
    </header>

    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {[
        { title: "Tổng tài khoản", value: users.length, color: "text-[#4F39A4]", icon: "◈" },
        { title: isMentor ? "Mentor đã duyệt" : "Đang hoạt động", value: active, color: "text-emerald-700", icon: "✓" },
        { title: isMentor ? "Chờ xét duyệt" : "Tạm khóa", value: pending, color: "text-amber-700", icon: "◷" },
        { title: "Chưa hoàn thành hồ sơ", value: incomplete, color: "text-[#655C77]", icon: "○" },
      ].map(item => <div key={item.title} className="rounded-[20px] border border-[#DED4ED] bg-white p-4 shadow-[0_10px_25px_rgba(74,57,128,.07)] sm:p-5">
        <div className="flex items-start justify-between gap-2"><p className="text-[13px] font-bold text-[#5A5068]">{item.title}</p><span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-xl border border-[#E6DDF5] bg-[#F7F3FF] font-extrabold text-[#7051C7]">{item.icon}</span></div>
        <p className={`mt-3 text-3xl font-extrabold tabular-nums ${item.color}`}>{item.value}</p>
      </div>)}
    </div>

    <div className="rounded-[22px] border border-[#DCD1EC] bg-white p-5 shadow-[0_10px_26px_rgba(74,57,128,.07)] sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="text-[18px] font-extrabold text-[#291F3F]">Danh sách tài khoản</h2><p className="mt-1 text-[14px] text-[#5C526B]">Tìm kiếm và lọc theo trạng thái hồ sơ.</p></div><span className="rounded-full border border-[#DBCEF5] bg-[#F4EFFF] px-3 py-1.5 text-[13px] font-extrabold text-[#6446B7]">{filtered.length}/{users.length} tài khoản</span></div>
      <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_230px]">
        <label className="block space-y-2"><span className="text-[14px] font-bold text-[#3E3158]">Tìm kiếm</span><input aria-label="Tìm kiếm người dùng" className="mm-input" value={query} onChange={e => setQuery(e.target.value)} placeholder="Nhập tên, email hoặc trình độ..." /></label>
        <label className="block space-y-2"><span className="text-[14px] font-bold text-[#3E3158]">Trạng thái</span><select className="mm-input" value={filter} onChange={e => setFilter(e.target.value)}>{filters.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
      </div>
    </div>

    {filtered.length === 0 ? <div className="rounded-[22px] border border-dashed border-[#D7CAEB] bg-white p-10 text-center shadow-[0_7px_20px_rgba(74,57,128,.04)]"><p className="text-lg font-extrabold text-[#2B2240]">Không tìm thấy tài khoản phù hợp</p><p className="mt-2 text-[15px] text-[#5C526B]">Thử đổi từ khóa hoặc trạng thái tìm kiếm.</p><button className="mm-btn-secondary mt-5" onClick={() => {setQuery("");setFilter("ALL");}}>Xóa bộ lọc</button></div> :
      <div className="space-y-3">{filtered.map(user => {
        const state = getState(user);
        return <article key={user.id} className="overflow-hidden rounded-[20px] border border-[#DDD4EC] bg-white shadow-[0_10px_24px_rgba(74,57,128,.07)] transition-shadow hover:shadow-[0_14px_28px_rgba(74,57,128,.10)]">
          <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:p-5">
            <div className="flex min-w-0 flex-1 items-center gap-4"><InitialAvatar user={user} /><div className="min-w-0"><h3 className="truncate text-[17px] font-extrabold text-[#2A203D]">{user.name}</h3><p className="mt-0.5 break-all text-[14px] text-[#62586D]">{user.email}</p><p className="mt-1 text-[12px] font-semibold text-[#74658C]">Tham gia {new Date(user.registeredAt).toLocaleDateString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" })}</p></div></div>
            <div className="flex flex-wrap items-center gap-2"><span className={`rounded-full border px-3 py-1.5 text-[13px] font-extrabold ${stateClass[state] ?? stateClass.INCOMPLETE}`}>{labels[state] ?? state}</span><button type="button" onClick={() => setExpanded(current => current === user.id ? null : user.id)} aria-expanded={expanded === user.id} className="inline-flex min-h-10 items-center justify-center rounded-xl border border-[#D4C5EB] bg-[#FBF9FF] px-4 text-[14px] font-extrabold text-[#6143B6] transition-colors hover:bg-[#F2EDFF]">{expanded === user.id ? "Thu gọn ↑" : "Xem chi tiết ↓"}</button></div>
          </div>
          {expanded === user.id && <div className="border-t border-[#E9E2F2] bg-[#FCFBFF] px-4 py-5 sm:px-5">
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{[
              ["Mã tài khoản", user.id], ["Onboarding", user.onboardingDone ? "Đã hoàn thành" : "Chưa hoàn thành"],
              ...(isMentor ? [["Tiếng Anh", user.englishLevel ?? "Chưa khai báo"], ["Kinh nghiệm", `${user.experienceYears ?? 0} năm`]] : [["Trình độ hiện tại", user.currentLevel ?? "Chưa khai báo"], ["Mục tiêu", user.targetLevel ?? "Chưa khai báo"]]),
            ].map(([label,value]) => <div key={label} className="min-w-0 rounded-xl border border-[#E8E0F3] bg-white px-4 py-3"><p className="text-[12px] font-extrabold uppercase tracking-[.05em] text-[#6B5B82]">{label}</p><p className="mt-1 break-all text-[14px] font-bold text-[#302640]">{value}</p></div>)}</div>
            {user.skills.length > 0 && <div className="mt-4"><p className="mb-2 text-[13px] font-extrabold text-[#514367]">{isMentor ? "Kỹ năng giảng dạy" : "Kỹ năng muốn cải thiện"}</p><div className="flex flex-wrap gap-2">{user.skills.map(skill => <span key={skill} className="rounded-full border border-[#DCD0EE] bg-[#F5F1FF] px-3 py-1 text-[13px] font-bold text-[#6247A2]">{skill}</span>)}</div></div>}
            {!isMentor && user.goal && <p className="mt-4 rounded-xl border border-[#E6DCF4] bg-white p-4 text-[14px] leading-6 text-[#4F465D]"><strong>Mục tiêu học: </strong>{user.goal}</p>}
            {isMentor && state === "PENDING" && <Link href="/admin/mentor-approvals" className="mt-4 inline-flex min-h-10 items-center rounded-xl border border-[#6C4DC8] bg-[#7356D8] px-4 text-[14px] font-extrabold text-white shadow-[0_8px_18px_rgba(115,86,216,.19)] hover:bg-[#6548C5]">Đến trang xét duyệt Mentor →</Link>}
          </div>}
        </article>;
      })}</div>}
  </section>;
}

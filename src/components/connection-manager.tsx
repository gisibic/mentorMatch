"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";

type Person = { fullName: string };
type Connection = {
  id: string;
  mentorId: string;
  menteeId: string;
  status: "PENDING" | "ACCEPTED" | "REJECTED" | "CANCELLED" | string;
  message: string | null;
  createdAt: string;
  mentor: Person;
  mentee: Person;
};
type Filter = "ALL" | "ACCEPTED" | "PENDING" | "OTHER";

const statusText: Record<string, string> = {
  ACCEPTED: "Đã kết nối",
  PENDING: "Chờ phản hồi",
  REJECTED: "Đã từ chối",
  CANCELLED: "Đã hủy",
};

function formatDate(date: string) {
  return new Date(date).toLocaleDateString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", day: "2-digit", month: "2-digit", year: "numeric" });
}

export function ConnectionManager({ role }: { role: "MENTEE" | "MENTOR" }) {
  const [rows, setRows] = useState<Connection[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("ALL");

  const load = useCallback(async (signal?: AbortSignal) => {
    try {
      setError("");
      const response = await fetch("/api/connections", { cache: "no-store", signal });
      const body: { requests?: Connection[]; error?: string } = await response.json();
      if (!response.ok) throw new Error(body.error || "Không tải được danh sách kết nối.");
      if (!signal?.aborted) setRows(Array.isArray(body.requests) ? body.requests : []);
    } catch (err) {
      if (!signal?.aborted) setError(err instanceof Error ? err.message : "Không kết nối được máy chủ.");
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void load(controller.signal);
    return () => controller.abort();
  }, [load]);

  async function update(id: string, status: "ACCEPTED" | "REJECTED" | "CANCELLED") {
    setBusyId(id);
    setNotice("");
    try {
      const response = await fetch(`/api/connections/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const result: { error?: string } = await response.json();
      if (!response.ok) throw new Error(result.error || "Không thể cập nhật kết nối.");
      setNotice(status === "ACCEPTED" ? "Đã chấp nhận kết nối." : status === "REJECTED" ? "Đã từ chối yêu cầu." : "Đã hủy yêu cầu.");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể cập nhật kết nối.");
    } finally {
      setBusyId(null);
    }
  }

  const counts = useMemo(() => ({
    all: rows.length,
    accepted: rows.filter(r => r.status === "ACCEPTED").length,
    pending: rows.filter(r => r.status === "PENDING").length,
    other: rows.filter(r => r.status !== "ACCEPTED" && r.status !== "PENDING").length,
  }), [rows]);

  const visible = useMemo(() => rows.filter(r => {
    if (filter === "ACCEPTED" && r.status !== "ACCEPTED") return false;
    if (filter === "PENDING" && r.status !== "PENDING") return false;
    if (filter === "OTHER" && (r.status === "ACCEPTED" || r.status === "PENDING")) return false;
    const name = role === "MENTEE" ? r.mentor?.fullName : r.mentee?.fullName;
    return `${name || ""} ${r.message || ""}`.toLocaleLowerCase("vi-VN").includes(search.trim().toLocaleLowerCase("vi-VN"));
  }), [rows, role, filter, search]);

  const filters: { value: Filter; label: string; count: number }[] = [
    { value: "ALL", label: "Tất cả", count: counts.all },
    { value: "ACCEPTED", label: "Đã kết nối", count: counts.accepted },
    { value: "PENDING", label: "Chờ phản hồi", count: counts.pending },
    { value: "OTHER", label: "Khác", count: counts.other },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#E9E3F3] bg-white p-5 shadow-sm"><p className="text-[15px] text-[#756A87]">Tổng kết nối</p><p className="mt-2 text-3xl font-bold text-[#342C46]">{counts.all}</p></div>
        <div className="rounded-2xl border border-emerald-100 bg-emerald-50 p-5"><p className="text-[15px] text-emerald-800">Đã kết nối</p><p className="mt-2 text-3xl font-bold text-emerald-950">{counts.accepted}</p></div>
        <div className="rounded-2xl border border-amber-100 bg-amber-50 p-5"><p className="text-[15px] text-amber-800">Đang chờ</p><p className="mt-2 text-3xl font-bold text-amber-950">{counts.pending}</p></div>
      </div>

      <section className="rounded-2xl border border-[#E9E3F3] bg-white p-4 shadow-sm sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <label className="flex-1"><span className="sr-only">Tìm người kết nối</span><input value={search} onChange={e => setSearch(e.target.value)} placeholder={role === "MENTEE" ? "Tìm theo tên Mentor..." : "Tìm theo tên Mentee..."} className="w-full rounded-xl border border-[#E1D8F0] bg-white px-4 py-3 text-[15px] text-[#342C46] outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" /></label>
          <button type="button" onClick={() => { setSearch(""); setFilter("ALL"); void load(); }} className="rounded-xl border border-[#E1D8F0] px-4 py-3 text-[15px] font-semibold text-[#665A7C] transition hover:bg-[#FBF9FF]">Xóa bộ lọc</button>
        </div>
        <div className="mt-4 flex flex-wrap gap-2" aria-label="Lọc theo trạng thái kết nối">
          {filters.map(f => <button type="button" key={f.value} onClick={() => setFilter(f.value)} aria-pressed={filter === f.value} className={`rounded-full px-4 py-2 text-[15px] font-medium transition ${filter === f.value ? "bg-[#7356D8] text-white" : "bg-[#F5F1FC] text-[#665A7C] hover:bg-slate-200"}`}>{f.label} <span className="ml-1 opacity-75">{f.count}</span></button>)}
        </div>
      </section>

      {notice && <p role="status" className="rounded-xl bg-emerald-50 p-4 text-[15px] text-emerald-800">{notice}</p>}
      {error && <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-[15px] text-red-800"><span>{error}</span><button type="button" onClick={() => void load()} className="font-semibold underline">Thử lại</button></div>}
      {loading ? <p className="rounded-xl border border-[#E9E3F3] bg-white p-8 text-center text-[#756A87]">Đang tải các kết nối...</p> : visible.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#E1D8F0] bg-white p-10 text-center">
          <p className="text-lg font-semibold text-[#342C46]">{rows.length ? "Không có kết nối phù hợp" : "Bạn chưa có kết nối nào"}</p>
          <p className="mt-2 text-[15px] text-[#756A87]">{rows.length ? "Thử xóa bộ lọc để xem tất cả." : role === "MENTEE" ? "Khám phá Mentor và gửi yêu cầu để bắt đầu học." : "Yêu cầu kết nối từ Mentee sẽ xuất hiện ở đây."}</p>
          {role === "MENTEE" && <Link href="/mentee/discover" className="mt-5 inline-flex rounded-xl bg-[#7356D8] px-5 py-3 text-[15px] font-semibold text-white hover:bg-[#6245C6]">Khám phá Mentor</Link>}
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {visible.map(r => {
            const name = (role === "MENTEE" ? r.mentor?.fullName : r.mentee?.fullName) || "Chưa cập nhật tên";
            return <article key={r.id} className="flex flex-col justify-between rounded-2xl border border-[#E9E3F3] bg-white p-5 shadow-sm transition hover:shadow-md">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3"><div aria-hidden="true" className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#EEE8FF] text-lg font-bold text-[#7356D8]">{name.charAt(0).toLocaleUpperCase("vi-VN")}</div><div className="min-w-0"><h2 className="truncate text-base font-bold text-[#342C46]">{name}</h2><p className="mt-1 text-[13px] text-[#756A87]">{role === "MENTEE" ? "Mentor tiếng Anh" : "Học viên"} · {formatDate(r.createdAt)}</p></div></div>
                  <span className={`shrink-0 rounded-full px-2.5 py-1 text-[13px] font-semibold ${r.status === "ACCEPTED" ? "bg-emerald-100 text-emerald-800" : r.status === "PENDING" ? "bg-amber-100 text-amber-800" : "bg-[#F5F1FC] text-[#746A86]"}`}>{statusText[r.status] || r.status}</span>
                </div>
                {r.message && <p className="mt-4 line-clamp-3 rounded-xl bg-[#F8F6FF] p-3 text-[15px] leading-relaxed text-[#746A86]">{r.message}</p>}
              </div>
              <div className="mt-5 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
                {role === "MENTEE" && r.mentorId && <Link href={`/mentors/${encodeURIComponent(r.mentorId)}`} className="inline-flex items-center justify-center rounded-xl border border-[#E1D8F0] px-4 py-2.5 text-[15px] font-semibold text-[#665A7C] hover:bg-[#FBF9FF]">Xem hồ sơ</Link>}
                {role === "MENTEE" && r.status === "ACCEPTED" && r.mentorId && <Link href={`/mentors/${encodeURIComponent(r.mentorId)}#dat-lich`} className="inline-flex flex-1 items-center justify-center rounded-xl bg-[#7356D8] px-4 py-2.5 text-[15px] font-bold text-white transition hover:bg-[#6245C6]">Đặt lịch học →</Link>}
                {role === "MENTEE" && r.status === "PENDING" && <span className="inline-flex items-center rounded-xl bg-amber-50 px-4 py-2.5 text-[15px] text-amber-900">Đợi Mentor chấp nhận để đặt lịch</span>}
                {r.status === "PENDING" && (role === "MENTOR" ? <><button type="button" disabled={busyId !== null} onClick={() => void update(r.id, "ACCEPTED")} className="rounded-xl bg-emerald-700 px-4 py-2.5 text-[15px] font-semibold text-white disabled:opacity-50">Chấp nhận</button><button type="button" disabled={busyId !== null} onClick={() => void update(r.id, "REJECTED")} className="rounded-xl border border-red-200 px-4 py-2.5 text-[15px] font-semibold text-red-700 disabled:opacity-50">Từ chối</button></> : <button type="button" disabled={busyId !== null} onClick={() => void update(r.id, "CANCELLED")} className="rounded-xl border border-[#E1D8F0] px-4 py-2.5 text-[15px] text-[#746A86] disabled:opacity-50">Hủy yêu cầu</button>)}
              </div>
            </article>;
          })}
        </div>
      )}
    </div>
  );
}

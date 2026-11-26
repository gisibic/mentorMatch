"use client";
import { useEffect, useState } from "react";
export function MenteeProfileForm() {
  const [currentLevel, setCurrentLevel] = useState("A1");
  const [weeklyHours, setWeeklyHours] = useState(3);
  const [learningGoal, setLearningGoal] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => { fetch("/api/mentee/profile").then(r => r.ok ? r.json() : Promise.reject()).then(({ profile }) => { if (profile) { setCurrentLevel(profile.currentLevel); setWeeklyHours(profile.weeklyHours); setLearningGoal(profile.learningGoal ?? ""); } }).catch(() => setMessage("Không tải được hồ sơ. Kiểm tra đăng nhập và database.")); }, []);
  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setMessage("");
    try { const r = await fetch("/api/mentee/profile", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ currentLevel, weeklyHours, learningGoal }) }); const data = await r.json(); setMessage(r.ok ? "Đã lưu hồ sơ Mentee thành công!" : (data.error ?? "Không thể lưu.")); }
    catch { setMessage("Mất kết nối đến server."); } finally { setBusy(false); }
  }
  return <form onSubmit={save} className="space-y-5">
    <label className="block font-medium">Trình độ hiện tại<select value={currentLevel} onChange={e=>setCurrentLevel(e.target.value)} className="mt-2 block w-full rounded-lg border p-3"><option value="A1">A1 - Cơ bản</option><option value="A2">A2 - Sơ cấp</option><option value="B1">B1 - Trung cấp</option></select></label>
    <label className="block font-medium">Số giờ học mỗi tuần<input type="number" min={1} max={40} value={weeklyHours} onChange={e=>setWeeklyHours(Number(e.target.value))} className="mt-2 block w-full rounded-lg border p-3" required /></label>
    <label className="block font-medium">Mục tiêu tiếng Anh giao tiếp<textarea value={learningGoal} onChange={e=>setLearningGoal(e.target.value)} minLength={10} maxLength={1000} required rows={4} placeholder="Ví dụ: Tôi muốn tự tin giao tiếp tiếng Anh khi đi phỏng vấn..." className="mt-2 block w-full rounded-lg border p-3" /></label>
    <button disabled={busy} className="rounded-lg bg-blue-700 px-5 py-3 font-semibold text-white disabled:opacity-50">{busy ? "Đang lưu..." : "Lưu hồ sơ"}</button>
    {message && <p role="status" className="text-[15px] text-slate-700">{message}</p>}
  </form>;
}

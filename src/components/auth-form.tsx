"use client";
import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [role, setRole] = useState("MENTEE");
  const [englishLevel, setEnglishLevel] = useState("");
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setError(""); setBusy(true);
    const data = new FormData(e.currentTarget);
    try {
      const response = await fetch(`/api/auth/${mode}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.fromEntries(data)) });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || "Có lỗi xảy ra.");
      router.replace(body.redirectTo); router.refresh();
    } catch (err) { setError(err instanceof Error ? err.message : "Có lỗi xảy ra."); }
    finally { setBusy(false); }
  }
  return <main className="min-h-screen bg-slate-50 flex items-center justify-center p-6 text-slate-900"><section className="w-full max-w-md rounded-2xl bg-white p-8 shadow-md border border-slate-200">
    <Link href="/" className="font-bold text-xl text-blue-700">MentorMatch</Link>
    <h1 className="text-2xl font-bold mt-6 mb-6">{mode === "login" ? "Đăng nhập" : "Tạo tài khoản"}</h1>
    <form onSubmit={submit} className="flex flex-col gap-4">
      {mode === "register" && <><label className="text-sm">Họ tên<input name="fullName" required minLength={2} maxLength={120} className="mt-1 w-full rounded-lg border p-3" /></label><label className="text-sm">Bạn muốn tham gia với vai trò<select name="role" value={role} onChange={e=>setRole(e.target.value)} className="mt-1 w-full rounded-lg border p-3"><option value="MENTEE">Mentee — Người học</option><option value="MENTOR">Mentor — Người hướng dẫn</option></select></label>{role === "MENTOR" && <label className="text-sm">Trình độ tiếng Anh hiện tại (CEFR)
        <select name="englishLevel" value={englishLevel} onChange={e=>setEnglishLevel(e.target.value)} required className="mt-1 w-full rounded-lg border p-3">
          <option value="">Chọn trình độ tiếng Anh</option>
          {(["A1","A2","B1","B2","C1","C2"] as const).map(level=><option key={level} value={level}>{level}</option>)}
        </select>
        {englishLevel && !["B2","C1","C2"].includes(englishLevel) && <span role="alert" className="mt-1 block text-xs text-amber-700">Mentor cần có năng lực tiếng Anh từ B2 trở lên. Bằng đại học không bắt buộc.</span>}
        <span className="mt-1 block text-xs text-slate-500">Trình độ tự khai sẽ được Admin xem xét, có thể yêu cầu chứng chỉ hoặc bài kiểm tra.</span>
      </label>}</>}
      <label className="text-sm">Email<input name="email" type="email" required className="mt-1 w-full rounded-lg border p-3" /></label>
      <label className="text-sm">Mật khẩu<input name="password" type="password" minLength={mode === "register" ? 8 : 1} required className="mt-1 w-full rounded-lg border p-3" /></label>
      {error && <p role="alert" className="text-red-700 text-sm">{error}</p>}
      <button disabled={busy || (mode === "register" && role === "MENTOR" && !["B2","C1","C2"].includes(englishLevel))} className="rounded-lg bg-blue-700 text-white py-3 font-semibold disabled:opacity-60">{busy ? "Đang xử lý..." : mode === "login" ? "Đăng nhập" : "Đăng ký"}</button>
    </form>
    <p className="mt-5 text-sm text-slate-600">{mode === "login" ? "Chưa có tài khoản?" : "Đã có tài khoản?"} <Link className="text-blue-700 underline" href={mode === "login" ? "/register" : "/login"}>{mode === "login" ? "Đăng ký" : "Đăng nhập"}</Link></p>
  </section></main>;
}

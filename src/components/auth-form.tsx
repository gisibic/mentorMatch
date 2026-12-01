"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { AvatarUploader } from "@/components/avatar-uploader";
import { useRouter } from "next/navigation";

type Role = "MENTEE" | "MENTOR";
type Mode = "login" | "register";

function IllustrationIcon({ name }: { name: "learn" | "mentor" | "spark" | "shield" }) {
  const p = { width: 22, height: 22, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true as const };
  if (name === "learn") return <svg {...p}><path d="m3 7 9-4 9 4-9 4-9-4Zm3 3v6c3 3 9 3 12 0v-6m3-3v9" /></svg>;
  if (name === "mentor") return <svg {...p}><circle cx="12" cy="7" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2H4"/><path d="m18 9 2 2 3-3"/></svg>;
  if (name === "shield") return <svg {...p}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/></svg>;
  return <svg {...p}><path d="m12 2 2.1 7 7 2.1-7 2.1L12 20l-2.1-6.8L3 11.1 9.9 9 12 2Z" /></svg>;
}

function Brand() {
  return <Link href="/" className="inline-flex items-center gap-3" aria-label="MentorMatch – Trang chủ">
    <span className="grid size-10 place-items-center rounded-[13px] bg-[#7356D8] text-xl font-bold text-white shadow-[0_12px_24px_rgba(115,86,216,.24)] ring-1 ring-white/15">M</span>
    <span className="text-xl font-extrabold tracking-[-.015em] text-[#271F39]">Mentor<span className="text-[#7356D8]">Match</span></span>
  </Link>;
}

function Field({ label, children, note }: { label: string; children: ReactNode; note?: string }) {
  return <label className="block space-y-2"><span className="block text-[15px] font-extrabold text-[#261F39] text-[#352C49]">{label}</span>{children}{note && <span className="block text-[13px] leading-5 text-[#5F5673]">{note}</span>}</label>;
}

const inputClass = "block h-12 w-full rounded-xl border border-[#CCBEE6] bg-white shadow-[inset_0_1px_2px_rgba(29,20,53,.02)] px-4 text-[15px] text-[#281F3A] placeholder:text-[#756A86] outline-none transition focus:border-[#9277E4] focus:ring-4 focus:ring-[#EDE9FE]";

export function AuthForm({ mode, initialRole = "MENTEE" }: { mode: Mode; initialRole?: Role }) {
  const router = useRouter();
  const [role, setRole] = useState<Role>(initialRole);
  const [englishLevel, setEnglishLevel] = useState("");
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const isRegister = mode === "register";
  const invalidMentorLevel = role === "MENTOR" && !["B2", "C1", "C2"].includes(englishLevel);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    setError(""); setBusy(true);
    const formData = new FormData(e.currentTarget);
    const payload = Object.fromEntries(formData);
    try {
      const response = await fetch(`/api/auth/${mode}`, {
        method: "POST",
        ...(isRegister ? { body: formData } : { headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) }),
      });
      const body: { redirectTo?: string; error?: string } = await response.json();
      if (!response.ok || !body.redirectTo) throw new Error(body.error ?? "Không thể xử lý yêu cầu. Vui lòng thử lại.");
      router.replace(body.redirectTo);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Đã có lỗi xảy ra. Vui lòng thử lại.");
    } finally { setBusy(false); }
  }

  return <main className="relative flex min-h-screen flex-1 items-center justify-center overflow-hidden bg-[#F8F7FF] px-4 py-8 text-[#281F3A] sm:px-6 sm:py-12">
    <div aria-hidden="true" className="pointer-events-none absolute -left-32 top-0 size-[480px] rounded-full bg-[#EAE2FF]/55 blur-[90px]"/>
    <div aria-hidden="true" className="pointer-events-none absolute -right-32 bottom-0 size-[420px] rounded-full bg-[#DFD6FF]/40 blur-[100px]"/>
    <div className="relative grid w-full max-w-[1080px] overflow-hidden rounded-[28px] border border-[#DFD4F2] bg-white shadow-[0_34px_95px_rgba(67,39,124,.12)] lg:grid-cols-[.87fr_1.13fr]">
      <aside className="relative hidden min-h-[680px] flex-col justify-between overflow-hidden bg-gradient-to-b from-[#F1ECFF] to-[#FBF9FF] p-11 lg:flex">
        <div aria-hidden="true" className="absolute -right-24 -top-20 size-80 rounded-full border-[48px] border-white/30" />
        <div aria-hidden="true" className="absolute -bottom-28 -left-32 size-[380px] rounded-full border-[65px] border-[#DCCDFB]/40" />
        <div className="relative"><Brand /><div className="mt-24"><span className="inline-flex items-center gap-2 rounded-full border border-[#D8CBFC] bg-white/90 px-3 py-2 text-[13px] font-extrabold text-[#694CC4] shadow-[0_8px_18px_rgba(115,86,216,.08)]"><IllustrationIcon name="spark"/> HỌC CÙNG NGƯỜI PHÙ HỢP</span>
          <h2 className="mt-7 max-w-sm text-[36px] font-extrabold leading-[1.28] text-[#261F39]">Một hành trình học tiếng Anh <span className="text-[#7356D8]">dành riêng cho bạn.</span></h2>
          <p className="mt-5 max-w-sm text-[15px] leading-7 text-[#544C64]">{isRegister ? "Tạo tài khoản, hoàn thiện hồ sơ và bắt đầu kết nối với người đồng hành phù hợp." : "Chào mừng quay trở lại. Tiếp tục khám phá Mentor và theo dõi những buổi học của bạn."}</p>
        </div></div>
        <div className="relative grid gap-3">
          <div className="flex items-center gap-3 rounded-2xl border border-[#E0D6F8] bg-white/92 p-4 shadow-[0_10px_22px_rgba(84,62,145,.08)]"><span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#F0EAFF] text-[#7356D8]"><IllustrationIcon name="learn"/></span><div><p className="text-[15px] font-bold">Học theo mục tiêu</p><p className="mt-0.5 text-[13px] text-[#5D556F]">Lộ trình phù hợp với nhu cầu</p></div></div>
          <div className="flex items-center gap-3 rounded-2xl border border-[#E0D6F8] bg-white/92 p-4 shadow-[0_10px_22px_rgba(84,62,145,.08)]"><span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#F0EAFF] text-[#7356D8]"><IllustrationIcon name="shield"/></span><div><p className="text-[15px] font-bold">Mentor được xét duyệt</p><p className="mt-0.5 text-[13px] text-[#5D556F]">Kết nối và đặt lịch rõ ràng</p></div></div>
        </div>
      </aside>
      <section className="flex items-center justify-center px-5 py-8 sm:px-10 sm:py-12 lg:px-14">
        <div className="w-full max-w-[440px]">
          <div className="mb-9 lg:hidden"><Brand /></div>
          <div className="mb-8"><p className="text-[13px] font-extrabold uppercase tracking-[.16em] text-[#694CC4]">{isRegister ? "BẮT ĐẦU VỚI MENTORMATCH" : "CHÀO MỪNG TRỞ LẠI"}</p>
            <h1 className="mt-3 text-[30px] font-extrabold leading-tight tracking-[-.015em] text-[#231C35] sm:text-[34px]">{isRegister ? "Tạo tài khoản" : "Đăng nhập"}</h1>
            <p className="mt-3 text-[15px] leading-6 text-[#59516A]">{isRegister ? "Chọn vai trò và điền thông tin để tạo tài khoản." : "Nhập email và mật khẩu để tiếp tục sử dụng MentorMatch."}</p>
          </div>
          <form onSubmit={submit} className="space-y-5">
            {isRegister && <>
              <div><p className="mb-3 text-[15px] font-bold text-[#352C49]">Bạn tham gia với vai trò nào?</p>
                <div className="grid grid-cols-2 gap-3" role="group" aria-label="Vai trò tài khoản">
                  {(["MENTEE", "MENTOR"] as const).map(item => <label key={item} className={`cursor-pointer rounded-2xl border p-4 transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[#7356D8] ${role === item ? "border-[#9277E4] bg-[#F5F1FF] shadow-[0_10px_22px_rgba(115,86,216,.10)]" : "border-[#DCCFEF] bg-white shadow-[0_6px_16px_rgba(84,62,145,.04)] hover:border-[#CFC2ED] hover:shadow-[0_12px_22px_rgba(84,62,145,.08)]"}`}>
                    <input type="radio" name="role" value={item} checked={role === item} onChange={() => { setRole(item); setEnglishLevel(""); }} className="sr-only" />
                    <span className={`mb-2 flex size-9 items-center justify-center rounded-xl ${role === item ? "bg-[#E6DEFF] text-[#7356D8]" : "bg-[#F6F3FA] text-[#756A83]"}`}><IllustrationIcon name={item === "MENTEE" ? "learn" : "mentor"}/></span>
                    <span className="block text-[15px] font-extrabold text-[#261F39]">{item === "MENTEE" ? "Mentee" : "Mentor"}</span>
                    <span className="mt-1 block text-[13px] text-[#5E566E]">{item === "MENTEE" ? "Tôi muốn học" : "Tôi muốn hướng dẫn"}</span>
                  </label>)}
                </div>
              </div>
              <AvatarUploader mode="register" />
              <Field label="Họ và tên"><input name="fullName" autoComplete="name" type="text" required minLength={2} maxLength={120} className={inputClass} placeholder="Nhập họ tên của bạn" /></Field>
              {role === "MENTOR" && <Field label="Trình độ tiếng Anh (CEFR)" note="Mentor cần tự khai trình độ B2 trở lên. Admin sẽ xét duyệt hồ sơ trước khi Mentor được nhận lịch.">
                <select name="englishLevel" value={englishLevel} onChange={e => setEnglishLevel(e.target.value)} required className={inputClass}>
                  <option value="">Chọn trình độ của bạn</option>
                  <option value="B2">B2 – Upper Intermediate</option><option value="C1">C1 – Advanced</option><option value="C2">C2 – Proficient</option>
                </select>
              </Field>}
            </>}
            <Field label="Email"><input name="email" type="email" autoComplete="email" spellCheck={false} required maxLength={255} className={inputClass} placeholder="you@example.com" /></Field>
            <Field label="Mật khẩu" note={isRegister ? "Từ 8 ký tự, không bắt buộc chữ hoa, số hoặc ký tự đặc biệt." : undefined}>
              <div className="relative"><input name="password" type={passwordVisible ? "text" : "password"} autoComplete={isRegister ? "new-password" : "current-password"} minLength={isRegister ? 8 : 1} maxLength={isRegister ? 72 : undefined} required className={`${inputClass} pr-24`} placeholder="Nhập mật khẩu" />
                <button type="button" onClick={() => setPasswordVisible(v => !v)} aria-label={passwordVisible ? "Ẩn mật khẩu" : "Hiện mật khẩu"} className="absolute inset-y-0 right-3 my-auto h-9 rounded-lg px-2 text-[13px] font-bold text-[#694CC4] hover:bg-[#F5F1FF]">{passwordVisible ? "Ẩn" : "Hiện"}</button>
              </div>
            </Field>
            {error && <p role="alert" className="rounded-xl border border-[#F0B8B8] bg-[#FFF7F7] shadow-[0_6px_14px_rgba(180,35,24,.05)] px-4 py-3 text-[15px] leading-6 text-[#B42318]">{error}</p>}
            <button disabled={busy || (isRegister && invalidMentorLevel)} type="submit" className="flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-[#6E50D3] bg-gradient-to-b from-[#7A5BE0] to-[#6E50D3] px-4 text-[15px] font-extrabold text-white shadow-[0_12px_24px_rgba(115,86,216,.24)] transition hover:from-[#7356D8] hover:to-[#6245C6] disabled:cursor-not-allowed disabled:opacity-55">
              {busy ? "Đang xử lý..." : isRegister ? `Tạo tài khoản ${role === "MENTOR" ? "Mentor" : "Mentee"}` : "Đăng nhập"}<span aria-hidden="true">→</span>
            </button>
          </form>
          <p className="mt-7 text-center text-[15px] text-[#5A526B]">{isRegister ? "Đã có tài khoản?" : "Chưa có tài khoản?"}{" "}<Link href={isRegister ? "/login" : "/register?role=MENTEE"} className="font-bold text-[#7356D8] underline-offset-4 hover:underline">{isRegister ? "Đăng nhập" : "Tạo tài khoản"}</Link></p>
          <p className="mt-8 border-t border-[#E9E1F4] pt-5 text-center text-[13px] leading-5 text-[#61586F]">Thông tin tài khoản được sử dụng để đăng nhập và quản lý việc kết nối, đặt lịch học.</p>
        </div>
      </section>
    </div>
  </main>;
}

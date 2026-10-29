import { Suspense } from "react";
import { requireRole } from "@/lib/auth";
import { MenteeProfileForm } from "@/components/mentee-profile-form";
export default function Page() { return <Suspense fallback={<p className="p-8">Đang tải...</p>}><Protected /></Suspense>; }
async function Protected() { await requireRole("MENTEE"); return <main className="min-h-screen bg-slate-50 p-6 text-slate-900"><div className="mx-auto max-w-2xl rounded-xl bg-white p-6 shadow-sm"><h1 className="text-2xl font-bold">Hồ sơ học tiếng Anh</h1><p className="my-3 text-slate-600">Thông tin này sẽ giúp MentorMatch gợi ý người hướng dẫn phù hợp.</p><MenteeProfileForm /></div></main>; }

import { Suspense } from "react";
import { requireRole } from "@/lib/auth";
import { MentorProfileForm } from "@/components/mentor-profile-form";
export default function Page() { return <Suspense fallback={<p className="p-8">Đang tải...</p>}><Protected /></Suspense>; }
async function Protected() { await requireRole("MENTOR"); return <main className="min-h-screen bg-slate-50 p-6 text-slate-900"><div className="mx-auto max-w-2xl rounded-xl bg-white p-6 shadow-sm"><h1 className="text-2xl font-bold">Hồ sơ Mentor</h1><p className="my-3 text-slate-600">Điền chuyên môn và chủ đề hướng dẫn. Sau khi lưu, hồ sơ phải được Admin duyệt.</p><MentorProfileForm /></div></main>; }

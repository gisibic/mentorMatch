import { Suspense } from "react";
import { requireRole } from "@/lib/auth";
import { MentorPricingForm } from "@/components/mentor-pricing-form";
export default function Page() { return <Suspense fallback={<p className="p-8">Đang kiểm tra tài khoản...</p>}><Content /></Suspense>; }
async function Content() { await requireRole("MENTOR"); return <main className="min-h-screen bg-slate-50 p-6 text-slate-900"><div className="mx-auto max-w-3xl rounded-2xl bg-white p-8 shadow-sm"><a className="text-blue-700 underline" href="/mentor/dashboard">← Mentor Dashboard</a><h1 className="my-5 text-3xl font-bold">Thiết lập giá buổi học</h1><MentorPricingForm /></div></main>; }

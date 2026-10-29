import { Suspense } from "react";
import { requireRole } from "@/lib/auth";
import { BookingsList } from "@/components/bookings-list";
export default function Page(){return <Suspense fallback={<p className="p-8">Đang tải...</p>}><Content/></Suspense>;}
async function Content(){await requireRole("MENTEE");return <main className="min-h-screen bg-slate-50 p-6 text-slate-900"><div className="mx-auto max-w-4xl rounded-2xl bg-white p-8 shadow"><a href="/mentee/discover" className="text-blue-700 underline">← Khám phá Mentor</a><h1 className="my-5 text-3xl font-bold">Lịch đặt học của tôi</h1><BookingsList/></div></main>;}

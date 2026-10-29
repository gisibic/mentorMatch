import { Suspense } from "react";
import { requireRole } from "@/lib/auth";
import { AvailabilityEditor } from "@/components/availability-editor";
export default function Page(){return <Suspense fallback={<p className="p-8">Đang tải...</p>}><Content/></Suspense>;}
async function Content(){await requireRole("MENTOR");return <main className="min-h-screen bg-slate-50 p-6 text-slate-900"><div className="mx-auto max-w-4xl rounded-2xl bg-white p-8 shadow"><a href="/mentor/dashboard" className="text-blue-700 underline">← Mentor Dashboard</a><h1 className="my-5 text-3xl font-bold">Lịch rảnh của Mentor</h1><AvailabilityEditor/></div></main>;}

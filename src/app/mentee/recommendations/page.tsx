import { Suspense } from "react";
import { requireRole } from "@/lib/auth";
import { MentorDiscovery } from "@/components/mentor-discovery";
export default function Page(){return <Suspense fallback={<div className="p-8 text-slate-500">Đang tải gợi ý...</div>}><Content/></Suspense>}
async function Content(){await requireRole("MENTEE");return <main className="mx-auto max-w-6xl space-y-6 pb-12"><div className="rounded-3xl bg-gradient-to-br from-slate-950 via-blue-900 to-indigo-700 p-6 text-white sm:p-9"><span className="text-xs font-bold uppercase tracking-widest text-blue-200">PERSONALIZED MATCHING</span><h1 className="mt-3 text-3xl font-extrabold">Mentor phù hợp với bạn</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-blue-100">Khám phá Top 5 Mentor theo điểm phù hợp. Hoàn thiện hồ sơ học tập để nhận đề xuất chính xác hơn.</p></div><MentorDiscovery recommended/></main>}

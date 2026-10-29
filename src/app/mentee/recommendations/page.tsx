import Link from "next/link";
import { Suspense } from "react";
import { requireRole } from "@/lib/auth";
import { MentorDiscovery } from "@/components/mentor-discovery";
export default function Page() { return <Suspense fallback={<p className="p-8">Đang tải...</p>}><Content /></Suspense>; }
async function Content() { await requireRole("MENTEE"); return <main className="min-h-screen bg-slate-50 p-6 text-slate-900"><div className="mx-auto max-w-6xl space-y-5"><div className="flex flex-wrap items-center justify-between gap-4"><div><h1 className="text-3xl font-bold">Mentor phù hợp với bạn</h1><p className="mt-2 text-sm text-slate-600">Top 5 theo Matching. Điểm xếp hạng dựa trên chủ đề, giá và kinh nghiệm Mentor.</p></div><Link href="/mentee/ai-advisor" className="rounded-xl bg-indigo-700 px-5 py-3 font-semibold text-white shadow-sm hover:bg-indigo-800">✨ AI Advisor – Giải thích & lộ trình học</Link></div><MentorDiscovery recommended /></div></main>; }

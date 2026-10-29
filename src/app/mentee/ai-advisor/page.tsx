import { Suspense } from "react";
import { requireRole } from "@/lib/auth";
import { AiMentorAdvisor } from "@/components/ai-mentor-advisor";
export default function Page() { return <Suspense fallback={<main className="p-8">Đang tải AI Advisor...</main>}><AdvisorPage /></Suspense>; }
async function AdvisorPage() { await requireRole("MENTEE"); return <main className="min-h-screen bg-slate-50 px-4 py-8 text-slate-900"><div className="mx-auto max-w-6xl"><div className="mb-4 flex gap-4 text-sm"><a className="text-blue-700 underline" href="/mentee/dashboard">← Dashboard</a><a className="text-blue-700 underline" href="/mentee/recommendations">Matching</a></div><AiMentorAdvisor /></div></main>; }

import { Suspense } from "react";
import { requireRole } from "@/lib/auth";
import { MentorDiscovery } from "@/components/mentor-discovery";
export default function Page() { return <Suspense fallback={<p className="p-8">Đang tải...</p>}><Content /></Suspense>; }
async function Content() { await requireRole("MENTEE"); return <main className="min-h-screen bg-slate-50 p-6 text-slate-900"><div className="mx-auto max-w-6xl space-y-5"><h1 className="text-3xl font-bold">Khám phá Mentor</h1><p>Chỉ hiển thị Mentor đã được duyệt và có giá buổi học.</p><a className="text-blue-700 underline" href="/mentee/recommendations">Xem gợi ý Mentor phù hợp →</a><MentorDiscovery /></div></main>; }

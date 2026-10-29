import { Suspense } from "react";
import { requireRole } from "@/lib/auth";
import { MentorDiscovery } from "@/components/mentor-discovery";
export default function Page() { return <Suspense fallback={<p className="p-8">Đang tải...</p>}><Content /></Suspense>; }
async function Content() { await requireRole("MENTEE"); return <main className="min-h-screen bg-slate-50 p-6 text-slate-900"><div className="mx-auto max-w-6xl space-y-5"><h1 className="text-3xl font-bold">Mentor phù hợp với bạn</h1><p>Top 5 gợi ý dựa trên hồ sơ, chủ đề và mức giá. Lịch rảnh sẽ được tính vào giai đoạn đặt lịch.</p><MentorDiscovery recommended /></div></main>; }

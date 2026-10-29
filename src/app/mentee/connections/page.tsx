import { Suspense } from "react";
import { requireRole } from "@/lib/auth";
import { ConnectionManager } from "@/components/connection-manager";
export default function Page() { return <Suspense fallback={<p className="p-8">Đang tải...</p>}><Content /></Suspense>; }
async function Content() { await requireRole("MENTEE"); return <main className="min-h-screen bg-slate-50 p-6 text-slate-900"><div className="mx-auto max-w-4xl space-y-5"><h1 className="text-3xl font-bold">Yêu cầu kết nối của tôi</h1><ConnectionManager role="MENTEE" /></div></main>; }

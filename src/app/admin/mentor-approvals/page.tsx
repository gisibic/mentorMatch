import { Suspense } from "react";
import { requireRole } from "@/lib/auth";
import { MentorApprovalList } from "@/components/mentor-approval-list";
export default function Page() { return <Suspense fallback={<p className="p-8">Đang tải...</p>}><Protected /></Suspense>; }
async function Protected() { await requireRole("ADMIN"); return <main className="min-h-screen bg-slate-50 p-6 text-slate-900"><div className="mx-auto max-w-4xl rounded-xl bg-white p-6 shadow-sm"><h1 className="text-2xl font-bold">Duyệt hồ sơ Mentor</h1><p className="my-3 text-slate-600">Chỉ Mentor đã hoàn thiện hồ sơ mới xuất hiện tại đây.</p><MentorApprovalList /></div></main>; }

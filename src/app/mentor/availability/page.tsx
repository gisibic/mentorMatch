import { Suspense } from "react";
import { requireRole } from "@/lib/auth";
import { AvailabilityEditor } from "@/components/availability-editor";
export default function Page(){return <Suspense fallback={<div className="p-8 text-slate-500">Đang tải lịch...</div>}><Content/></Suspense>}
async function Content(){await requireRole("MENTOR");return <main className="mx-auto max-w-6xl space-y-6 pb-12"><div className="rounded-3xl bg-gradient-to-br from-slate-950 to-blue-800 p-6 text-white sm:p-9"><span className="text-[13px] font-bold tracking-wider text-blue-200">MENTOR AVAILABILITY</span><h1 className="mt-3 text-3xl font-extrabold">Thiết lập lịch rảnh</h1><p className="mt-2 max-w-2xl text-[15px] text-blue-100">Chọn ngày trên lịch và tích các khung giờ bạn có thể hướng dẫn Mentee. Lưu lại để người học thấy lịch trống của bạn.</p></div><AvailabilityEditor/></main>}

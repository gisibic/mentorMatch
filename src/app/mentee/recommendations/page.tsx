import Link from "next/link";
import { Suspense } from "react";
import { requireCompletedMentee } from "@/lib/mentee-onboarding";
import { MentorDiscovery } from "@/components/mentor-discovery";
export default function Page() { return <Suspense fallback={<div className="mm-card p-8 text-[#776894]">Đang tải dữ liệu...</div>}><Content /></Suspense>; }
async function Content() { await requireCompletedMentee(); return <main className="mx-auto max-w-[1200px] space-y-6 pb-14 text-[#302742]">
  <header className="relative overflow-hidden rounded-[26px] border border-[#E7DFF7] bg-gradient-to-r from-[#F0EBFF] via-[#F8F6FF] to-white px-6 py-8 sm:px-9 sm:py-10">
    <div aria-hidden="true" className="absolute -right-16 -top-24 size-64 rounded-full border-[48px] border-[#E1D5FC]/50" />
    <div className="relative"><p className="text-[13px] font-bold uppercase tracking-[.14em] text-[#7356D8]">PERSONALIZED MATCHING</p><h1 className="mt-3 text-[28px] font-bold leading-snug sm:text-[36px]">Gợi ý Mentor phù hợp</h1><p className="mt-3 max-w-2xl text-[15px] leading-7 text-[#736582]">Top 5 Mentor được xếp hạng theo mức độ tương đồng giữa kỹ năng, mục tiêu, trình độ và phong cách học của bạn.</p></div>
  </header>
  <div className="flex flex-wrap items-center justify-between gap-3"><p className="text-[15px] text-[#746A86]">Điểm Matching là gợi ý tham khảo, không phải đánh giá chất lượng Mentor.</p><Link className="mm-btn-secondary text-[15px]" href="/mentee/onboarding">Cập nhật hồ sơ học tập</Link></div><MentorDiscovery recommended />
</main>; }

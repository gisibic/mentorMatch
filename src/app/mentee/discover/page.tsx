import Link from "next/link";
import { Suspense } from "react";
import { requireCompletedMentee } from "@/lib/mentee-onboarding";
import { MentorDiscovery } from "@/components/mentor-discovery";
export default function Page() { return <Suspense fallback={<div className="mm-card p-8 text-[#776894]">Đang tải dữ liệu...</div>}><Content /></Suspense>; }
async function Content() { await requireCompletedMentee(); return <main className="mx-auto max-w-[1200px] space-y-6 pb-14 text-[#302742]">
  <header className="relative overflow-hidden rounded-[26px] border border-[#E7DFF7] bg-gradient-to-r from-[#F0EBFF] via-[#F8F6FF] to-white px-6 py-8 sm:px-9 sm:py-10">
    <div aria-hidden="true" className="absolute -right-16 -top-24 size-64 rounded-full border-[48px] border-[#E1D5FC]/50" />
    <div className="relative"><p className="text-[13px] font-bold uppercase tracking-[.14em] text-[#7356D8]">MENTOR DIRECTORY</p><h1 className="mt-3 text-[28px] font-bold leading-snug sm:text-[36px]">Khám phá Mentor</h1><p className="mt-3 max-w-2xl text-[15px] leading-7 text-[#736582]">Tìm người hướng dẫn phù hợp theo kỹ năng, lĩnh vực, trình độ có thể dạy và kinh nghiệm. Chỉ hiển thị Mentor đã được phê duyệt.</p></div>
  </header>
  <div className="flex flex-wrap items-center justify-between gap-3"><p className="text-[15px] text-[#746A86]">Tìm theo hồ sơ chuyên môn · Không yêu cầu bảng giá</p><Link className="mm-btn-primary text-[15px]" href="/mentee/recommendations">Xem gợi ý phù hợp →</Link></div><MentorDiscovery />
</main>; }

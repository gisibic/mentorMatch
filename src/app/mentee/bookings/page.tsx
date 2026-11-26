import Link from "next/link";
import { Suspense } from "react";
import { requireCompletedMentee } from "@/lib/mentee-onboarding";
import { BookingsList } from "@/components/bookings-list";
export default function Page() { return <Suspense fallback={<div className="mm-card p-8 text-[#776894]">Đang tải dữ liệu...</div>}><Content /></Suspense>; }
async function Content() { await requireCompletedMentee(); return <main className="mx-auto max-w-[1200px] space-y-6 pb-14 text-[#302742]">
  <header className="relative overflow-hidden rounded-[26px] border border-[#E7DFF7] bg-gradient-to-r from-[#F0EBFF] via-[#F8F6FF] to-white px-6 py-8 sm:px-9 sm:py-10">
    <div aria-hidden="true" className="absolute -right-16 -top-24 size-64 rounded-full border-[48px] border-[#E1D5FC]/50" />
    <div className="relative"><p className="text-[13px] font-bold uppercase tracking-[.14em] text-[#7356D8]">LEARNING CALENDAR</p><h1 className="mt-3 text-[28px] font-bold leading-snug sm:text-[36px]">Lịch học của tôi</h1><p className="mt-3 max-w-2xl text-[15px] leading-7 text-[#736582]">Theo dõi các buổi học đã đặt, lịch sắp tới và lịch sử buổi học. Các thông tin cập nhật theo trạng thái Booking thực tế.</p><div className="mt-5"><Link href="/mentee/discover" className="mm-btn-primary text-[15px]">+ Đặt lịch học mới</Link></div></div>
  </header>
  <BookingsList />
</main>; }

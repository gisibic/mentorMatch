import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { BookingForm } from "@/components/booking-form";

export default function MentorDetails({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<main className="mx-auto max-w-5xl p-8 text-slate-600">Đang tải hồ sơ Mentor...</main>}>
      <MentorDetailsContent params={params} />
    </Suspense>
  );
}

async function MentorDetailsContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f]{8}-[0-9a-f-]{27,}$/i.test(id)) notFound();
  const mentor = await prisma.mentorProfile.findUnique({
    where: { userId: id },
    include: {
      user: { select: { fullName: true, status: true } },
      topics: { include: { topic: true } },
    },
  });
  if (!mentor || mentor.approvalStatus !== "APPROVED" || mentor.user.status !== "ACTIVE") notFound();

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 text-slate-900 sm:px-6">
      <div className="mx-auto max-w-5xl space-y-6">
        <Link href="/mentee/discover" className="inline-flex items-center gap-2 text-[15px] font-semibold text-blue-700 hover:underline">← Khám phá Mentor</Link>
        <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className="bg-gradient-to-r from-blue-950 via-blue-900 to-indigo-800 px-6 py-8 text-white sm:px-8">
            <div className="flex flex-wrap items-start gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white/15 text-3xl font-bold" aria-hidden="true">{mentor.user.fullName.charAt(0).toUpperCase()}</div>
              <div className="min-w-0 flex-1 space-y-2">
                <p className="text-[13px] font-semibold uppercase tracking-widest text-blue-200">Hồ sơ Mentor · Đã được duyệt</p>
                <h1 className="text-2xl font-bold sm:text-3xl">{mentor.user.fullName}</h1>
                <p className="text-[15px] text-blue-100">{mentor.experienceYears} năm kinh nghiệm hướng dẫn</p>
              </div>
              <a href="#dat-lich" className="rounded-xl bg-white px-5 py-3 text-[15px] font-bold text-blue-900 shadow-sm transition hover:bg-blue-50">Xem lịch và đặt học ↓</a>
            </div>
          </div>
          <div className="grid gap-6 p-6 sm:p-8 md:grid-cols-2">
            <div className="space-y-3">
              <h2 className="text-lg font-bold">Giới thiệu</h2>
              <p className="whitespace-pre-line text-[15px] leading-7 text-slate-600">{mentor.bio || "Mentor chưa cập nhật phần giới thiệu."}</p>
              <h3 className="pt-2 text-[15px] font-semibold">Chủ đề có thể hướng dẫn</h3>
              <div className="flex flex-wrap gap-2">
                {mentor.topics.length ? mentor.topics.map(t => <span key={t.topicId} className="rounded-full bg-blue-50 px-3 py-1.5 text-[13px] font-medium text-blue-800">{t.topic.name}</span>) : <span className="text-[15px] text-slate-500">Chưa cập nhật</span>}
              </div>
            </div>
            <div className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-5">
              <h2 className="text-lg font-bold">Đặt lịch học</h2>
              <p className="text-[15px] leading-6 text-slate-600">Chọn ngày, giờ học phù hợp và xác nhận trực tiếp. Không cần thanh toán trong phiên bản hiện tại.</p>
              <p className="text-[13px] leading-5 text-slate-500">Nếu chưa kết nối, hệ thống tự gửi lời mời tới Mentor. Sau khi Mentor chấp nhận, bạn có thể xác nhận các buổi học.</p>
            </div>
          </div>
        </section>
        <section id="dat-lich" className="scroll-mt-6 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
          <div className="mb-5 space-y-1">
            <h2 className="text-xl font-bold sm:text-2xl">Chọn lịch học với Mentor</h2>
            <p className="text-[15px] text-slate-600">Chọn các buổi phù hợp, tối đa 5 buổi mỗi lần đặt.</p>
          </div>
          <BookingForm mentorId={id} />
        </section>
      </div>
    </main>
  );
}
